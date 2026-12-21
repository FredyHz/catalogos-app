import { Router } from 'express';
import { register, login } from '../controllers/auth.controller';
import { forgotPassword, resetPassword } from '../controllers/passwordReset.controller';
import { deleteAccount } from '../controllers/account.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { authLimiter, forgotLimiter } from '../middleware/rateLimit';

const router = Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/forgot-password', forgotLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);
router.delete('/account', authLimiter, requireAuth, deleteAccount);

export default router;