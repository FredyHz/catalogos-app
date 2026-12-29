import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import {
  createCatalog,
  getMyCatalogs,
  getCatalogById,
  getCatalogBySlug,
  registerOrder,
  getMyStats,
  updateCatalog,
  deleteCatalog,
} from '../controllers/catalog.controller';
import { exportCatalogToPDF } from '../controllers/pdf.controller';
import { pdfLimiter, orderLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/public/:slug', getCatalogBySlug);
router.post('/public/:slug/order', orderLimiter, registerOrder);

router.post('/', requireAuth, createCatalog);
router.get('/', requireAuth, getMyCatalogs);
router.post('/export-pdf', requireAuth, pdfLimiter, exportCatalogToPDF);
router.get('/stats/summary', requireAuth, getMyStats);
router.get('/:id', requireAuth, getCatalogById);
router.put('/:id', requireAuth, updateCatalog);
router.delete('/:id', requireAuth, deleteCatalog);

export default router;