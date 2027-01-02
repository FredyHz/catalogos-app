import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { getStatus, checkout, verify, webhook } from '../controllers/billing.controller';
import { billingLimiter } from '../middleware/rateLimit';

const router = Router();
router.post('/webhook', webhook); // sin sesion: lo llama Mercado Pago
router.get('/status', requireAuth, getStatus);
router.post('/checkout', requireAuth, billingLimiter, checkout);
router.post('/verify', requireAuth, billingLimiter, verify);
export default router;
