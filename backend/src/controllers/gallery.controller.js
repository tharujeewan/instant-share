import {
  createGalleryService,
  uploadPhotosToGalleryService,
  getGalleryByCodeService,
  downloadGalleryZipService,
  deleteGalleryService,
} from '../services/gallery.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Controller to create a new gallery.
 */
export const createGallery = async (req, res, next) => {
  try {
    const { title, plan, password } = req.body || {};
    const gallery = await createGalleryService({ title, plan, password });

    return sendSuccess(res, 201, 'Gallery created successfully', {
      id: gallery.id,
      code: gallery.code,
      title: gallery.title,
      plan: gallery.plan,
      createdAt: gallery.createdAt,
      expiresAt: gallery.expiresAt,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to upload photos to a gallery by code.
 */
export const uploadPhotos = async (req, res, next) => {
  try {
    const { code } = req.params;
    const files = req.files;

    const photos = await uploadPhotosToGalleryService(code, files);

    return sendSuccess(res, 201, `${photos.length} photo(s) uploaded successfully`, photos);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch gallery details and photos by gallery code.
 */
export const getGallery = async (req, res, next) => {
  try {
    const { code } = req.params;
    const password = req.headers['x-gallery-password'] || req.query.password;
    const gallery = await getGalleryByCodeService(code, password);

    return sendSuccess(res, 200, 'Gallery fetched successfully', {
      id: gallery.id,
      code: gallery.code,
      title: gallery.title,
      plan: gallery.plan,
      createdAt: gallery.createdAt,
      expiresAt: gallery.expiresAt,
      timeRemaining: gallery.timeRemaining,
      views: gallery.views,
      downloads: gallery.downloads,
      hasPassword: !!gallery.passwordHash,
      photos: gallery.photos,
      textNotes: gallery.textNotes,
      documents: gallery.documents,
    });
  } catch (error) {
    // If it's a password error, shape it so the client knows it requires authentication.
    if (error.requiresPassword) {
      return res.status(error.statusCode || 401).json({
        success: false,
        message: error.message,
        requiresPassword: true,
      });
    }
    next(error);
  }
};

/**
 * Controller to download all photos in a gallery as a ZIP archive.
 */
export const downloadGalleryZip = async (req, res, next) => {
  try {
    const { code } = req.params;
    await downloadGalleryZipService(code, res);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to delete a gallery (used when cancelling modal setup).
 */
export const deleteGallery = async (req, res, next) => {
  try {
    const { code } = req.params;
    await deleteGalleryService(code);
    return sendSuccess(res, 200, 'Gallery deleted successfully');
  } catch (error) {
    next(error);
  }
};
