import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { generateImage } from '../controllers/ai.controller';
import { describeProducts, editDesign, getUsage } from '../controllers/aiAssist.controller';
import { aiLimiter } from '../middleware/rateLimit';

const router = Router();

router.post('/generate-image', requireAuth, generateImage);
router.get('/usage', requireAuth, getUsage);
router.post('/describe', requireAuth, aiLimiter, describeProducts);
router.post('/edit', requireAuth, aiLimiter, editDesign);

export default router;
