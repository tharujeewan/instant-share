import { Router } from 'express';
import {
  createGallery,
  uploadPhotos,
  getGallery,
  downloadGalleryZip,
  deleteGallery,
} from '../controllers/gallery.controller.js';
import { upload } from '../middleware/upload.middleware.js';

const router = Router();

// POST /api/gallery -> Create gallery + generate code
router.post('/', createGallery);

// POST /api/gallery/:code/upload -> Upload photos to Cloudinary and save URLs
router.post('/:code/upload', upload.array('photos', 50), uploadPhotos);

// GET /api/gallery/:code -> Get photos and gallery metadata
router.get('/:code', getGallery);

// GET /api/gallery/:code/download -> Download all photos as ZIP archive
router.get('/:code/download', downloadGalleryZip);

// DELETE /api/gallery/:code -> Delete an empty/cancelled gallery
router.delete('/:code', deleteGallery);


export default router;
