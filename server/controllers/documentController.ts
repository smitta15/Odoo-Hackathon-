import fs from 'fs';
import path from 'path';
import { Request, Response } from 'express';
import multer from 'multer';
import { db, IDocument } from '../db/store';
import { AuthenticatedRequest } from '../middleware/auth';

const uploadDirectory = path.join(process.cwd(), 'data', 'uploads', 'documents');
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => {
    const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    callback(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`);
  }
});

export const uploadDocumentFile = multer({
  storage,
  fileFilter: (_req, file, callback) => {
    const isPdf = file.mimetype === 'application/pdf' && path.extname(file.originalname).toLowerCase() === '.pdf';
    if (!isPdf) {
      const reject = callback as unknown as (error: Error, acceptFile: boolean) => void;
      reject(new Error('Only PDF documents are allowed.'), false);
      return;
    }
    callback(null, true);
  }
});

function canAccessDocument(req: AuthenticatedRequest, document: IDocument) {
  return req.user?.role === 'admin' || document.userId === req.user?.id || document.employeeId === req.user?.employeeId;
}

export const getDocuments = (req: AuthenticatedRequest, res: Response) => {
  const documents = req.user?.role === 'admin'
    ? db.getDocuments()
    : db.getUserDocuments(req.user!.id);
  return res.json({ success: true, documents });
};

export const uploadDocument = (req: AuthenticatedRequest, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please select a PDF document.' });
  }

  const header = Buffer.alloc(4);
  const file = fs.openSync(req.file.path, 'r');
  fs.readSync(file, header, 0, 4, 0);
  fs.closeSync(file);
  if (header.toString('ascii') !== '%PDF') {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ success: false, message: 'Only PDF documents are allowed.' });
  }

  const { title, category } = req.body;
  const allowedCategories = ['Contract', 'Tax', 'Identification', 'Certificate', 'Policy', 'Benefits', 'Compliance', 'Payroll'];
  if (!title || typeof title !== 'string' || !title.trim()) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ success: false, message: 'Document title is required.' });
  }
  if (!allowedCategories.includes(category)) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ success: false, message: 'Please select a valid document category.' });
  }

  const document: IDocument = {
    id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId: req.user!.id,
    employeeId: req.user!.employeeId,
    title: title.trim(),
    category,
    fileName: req.file.originalname,
    fileSize: `${(req.file.size / (1024 * 1024)).toFixed(2)} MB`,
    filePath: req.file.path,
    uploadedAt: new Date().toISOString(),
    status: 'Pending Review'
  };

  db.addDocument(document);
  return res.status(201).json({ success: true, document });
};

export const downloadDocument = (req: AuthenticatedRequest, res: Response) => {
  const document = db.getDocuments().find(item => item.id === req.params.id);
  if (!document || !canAccessDocument(req, document)) {
    return res.status(404).json({ success: false, message: 'Document not found.' });
  }
  if (!fs.existsSync(document.filePath)) {
    return res.status(404).json({ success: false, message: 'Document file is unavailable.' });
  }
  return res.sendFile(path.resolve(document.filePath), {
    headers: { 'Content-Disposition': `inline; filename="${path.basename(document.fileName)}"` }
  });
};

export const deleteDocument = (req: AuthenticatedRequest, res: Response) => {
  const document = db.getDocuments().find(item => item.id === req.params.id);
  if (!document || !canAccessDocument(req, document)) {
    return res.status(404).json({ success: false, message: 'Document not found.' });
  }
  const deleted = db.deleteDocument(document.id);
  if (deleted?.filePath && fs.existsSync(deleted.filePath)) fs.unlinkSync(deleted.filePath);
  return res.json({ success: true, message: 'Document deleted successfully.' });
};
