import { Router } from 'express';
import multer from 'multer';
import {
  deleteDocument,
  downloadDocument,
  getDocuments,
  uploadDocument,
  uploadDocumentFile
} from '../controllers/documentController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getDocuments);
router.post('/', authenticateToken, (req, res, next) => {
  uploadDocumentFile.single('file')(req, res, (error) => {
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ success: false, message: 'File size must be less than 10 MB.' });
    }
    if (error) {
      return res.status(400).json({ success: false, message: error.message || 'Only PDF documents are allowed.' });
    }
    return next();
  });
}, uploadDocument);
router.get('/:id/file', authenticateToken, downloadDocument);
router.delete('/:id', authenticateToken, deleteDocument);

export default router;
