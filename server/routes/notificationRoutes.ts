import { Router } from 'express';
import {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  createNotification
} from '../controllers/notificationController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getMyNotifications);
router.put('/:id/read', authenticateToken, markAsRead);
router.put('/read-all', authenticateToken, markAllAsRead);
router.post('/broadcast', authenticateToken, requireRole(['admin']), createNotification);

export default router;
