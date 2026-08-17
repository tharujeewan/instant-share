import { downloadPhotoService } from '../services/photo.service.js';

/**
 * Controller to download a single photo by ID.
 */
export const downloadPhoto = async (req, res, next) => {
  try {
    const { id } = req.params;
    await downloadPhotoService(id, res);
  } catch (error) {
    next(error);
  }
};
