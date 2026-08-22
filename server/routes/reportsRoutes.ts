import { Router } from 'express';
import { getAnalyticsSummary } from '../controllers/reportsController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.get('/summary', authenticateToken, requireRole(['admin']), getAnalyticsSummary);

export default router;
