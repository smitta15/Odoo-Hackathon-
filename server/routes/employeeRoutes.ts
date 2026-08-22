import { Router } from 'express';
import {
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  createEmployee,
  deleteEmployee
} from '../controllers/employeeController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Admins can get all employees or create an employee
router.get('/', authenticateToken, requireRole(['admin']), getAllEmployees);
router.post('/', authenticateToken, requireRole(['admin']), createEmployee);

// Both Admin and self employee can get or update permitted profile data
router.get('/:id', authenticateToken, getEmployeeById);
router.put('/:id', authenticateToken, updateEmployee);
router.delete('/:id', authenticateToken, requireRole(['admin']), deleteEmployee);

export default router;
