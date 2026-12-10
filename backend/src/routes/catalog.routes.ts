import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import {
  createCatalog,
  getMyCatalogs,
  getCatalogById,
  getCatalogBySlug,
  updateCatalog,
  deleteCatalog,
} from '../controllers/catalog.controller';
import { exportCatalogToPDF } from '../controllers/pdf.controller';
import { pdfLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/public/:slug', getCatalogBySlug);

router.post('/', requireAuth, createCatalog);
router.get('/', requireAuth, getMyCatalogs);
router.post('/export-pdf', requireAuth, pdfLimiter, exportCatalogToPDF);
router.get('/:id', requireAuth, getCatalogById);
router.put('/:id', requireAuth, updateCatalog);
router.delete('/:id', requireAuth, deleteCatalog);

export default router;