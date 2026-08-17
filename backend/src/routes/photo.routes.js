import { Router } from 'express';
import { downloadPhoto } from '../controllers/photo.controller.js';

const router = Router();

// GET /api/photo/:id/download -> Download single photo
router.get('/:id/download', downloadPhoto);

export default router;
