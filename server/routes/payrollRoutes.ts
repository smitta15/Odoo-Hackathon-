import { Router } from 'express';
import {
  getMyPayroll,
  getAllPayroll,
  updatePayroll
} from '../controllers/payrollController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Employee (Read-only)
router.get('/my', authenticateToken, getMyPayroll);

// Admin (Manage)
router.get('/', authenticateToken, requireRole(['admin']), getAllPayroll);
router.put('/:employeeId', authenticateToken, requireRole(['admin']), updatePayroll);

export default router;
