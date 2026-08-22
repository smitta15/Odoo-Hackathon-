import { Router } from 'express';
import { signup, login, getMe, verifyEmail, resetData } from '../controllers/authController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', authenticateToken, getMe);
router.get('/verify-email', verifyEmail);
router.post('/reset-data', authenticateToken, requireRole(['admin']), resetData);

export default router;
