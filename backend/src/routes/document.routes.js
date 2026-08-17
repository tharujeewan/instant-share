import { Router } from 'express';
import { uploadDocuments, deleteDocument } from '../controllers/document.controller.js';
import { uploadDocument } from '../middleware/upload.middleware.js';

const router = Router();

// POST /api/gallery/:code/documents -> Upload documents to a gallery
router.post('/:code/documents', uploadDocument.array('documents', 10), uploadDocuments);

// DELETE /api/document/:id -> Delete a document by ID
router.delete('/document/:id', deleteDocument);

export default router;
