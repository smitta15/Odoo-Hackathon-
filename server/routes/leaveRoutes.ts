import { Router } from 'express';
import {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  cancelLeave
} from '../controllers/leaveController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Employee & Shared endpoints
router.post('/', authenticateToken, applyLeave);
router.get('/my', authenticateToken, getMyLeaves);
router.put('/:id/cancel', authenticateToken, cancelLeave);

// Admin endpoints
router.get('/', authenticateToken, requireRole(['admin']), getAllLeaves);
router.put('/:id/approve', authenticateToken, requireRole(['admin']), approveLeave);
router.put('/:id/reject', authenticateToken, requireRole(['admin']), rejectLeave);

export default router;
