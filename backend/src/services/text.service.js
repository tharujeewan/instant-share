import prisma from '../config/db.js';
import { isExpired, purgeExpiredGallery } from './expiration.service.js';

/**
 * Adds a text note to a gallery identified by its code.
 * @param {string} code - Gallery code
 * @param {string} content - Note content (required)
 * @param {string} [title] - Optional note title
 * @returns {Promise<Object>} Created TextNote record
 */
export const addTextNoteService = async (code, content, title) => {
  if (!code || typeof code !== 'string') {
    const error = new Error('Gallery code is required.');
    error.statusCode = 400;
    throw error;
  }

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    const error = new Error('Text content is required.');
    error.statusCode = 400;
    throw error;
  }

  if (content.trim().length > 10000) {
    const error = new Error('Text content must be 10,000 characters or fewer.');
    error.statusCode = 400;
    throw error;
  }

  const gallery = await prisma.gallery.findUnique({
    where: { code: code.toUpperCase() },
  });

  if (!gallery) {
    const error = new Error('Gallery has expired.');
    error.statusCode = 410;
    throw error;
  }

  if (isExpired(gallery)) {
    const fullGallery = await prisma.gallery.findUnique({
      where: { id: gallery.id },
      include: { photos: true, documents: true },
    });
    await purgeExpiredGallery(fullGallery);
  }

  const textNote = await prisma.textNote.create({
    data: {
      galleryId: gallery.id,
      content: content.trim(),
      title: title ? title.trim() : null,
    },
  });

  return textNote;
};

/**
 * Deletes a text note by its ID.
 * @param {string} id - TextNote ID
 * @returns {Promise<void>}
 */
export const deleteTextNoteService = async (id) => {
  if (!id) {
    const error = new Error('Text note ID is required.');
    error.statusCode = 400;
    throw error;
  }

  const note = await prisma.textNote.findUnique({ where: { id } });
  if (!note) {
    const error = new Error('Text note not found.');
    error.statusCode = 404;
    throw error;
  }

  await prisma.textNote.delete({ where: { id } });
};
