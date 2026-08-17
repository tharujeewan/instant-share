import prisma from '../config/db.js';
import axios from 'axios';

/**
 * Get photo by ID.
 * @param {string} id
 * @returns {Promise<Object>} Photo record
 */
export const getPhotoByIdService = async (id) => {
  if (!id) {
    const error = new Error('Photo ID is required');
    error.statusCode = 400;
    throw error;
  }

  const photo = await prisma.photo.findUnique({
    where: { id },
  });

  if (!photo) {
    const error = new Error(`Photo with ID "${id}" not found`);
    error.statusCode = 404;
    throw error;
  }

  return photo;
};

/**
 * Downloads a photo by fetching its stream from Cloudinary and setting Content-Disposition headers.
 * @param {string} id - Photo ID
 * @param {Object} res - Express response object
 */
export const downloadPhotoService = async (id, res) => {
  const photo = await getPhotoByIdService(id);

  const filename = photo.filename || `photo-${photo.id.slice(0, 8)}.jpg`;

  try {
    const response = await axios({
      method: 'get',
      url: photo.url,
      responseType: 'stream',
    });

    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
    if (response.headers['content-type']) {
      res.setHeader('Content-Type', response.headers['content-type']);
    }

    response.data.pipe(res);
  } catch (error) {
    console.error(`Failed to stream photo download for ID ${id}:`, error.message);
    if (!res.headersSent) {
      const err = new Error('Failed to download photo from storage');
      err.statusCode = 502;
      throw err;
    }
  }
};
