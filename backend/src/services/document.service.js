import prisma from '../config/db.js';
import cloudinary, { uploadRawToCloudinary } from '../config/cloudinary.js';
import { isExpired, purgeExpiredGallery } from './expiration.service.js';
import { PLANS } from '../config/plans.js';

/**
 * Uploads documents to Cloudinary (resource_type: raw) and saves records to PostgreSQL.
 * @param {string} code - Gallery code
 * @param {Array<Express.Multer.File>} files - Uploaded document files
 * @returns {Promise<Array<Object>>} Uploaded document records
 */
export const uploadDocumentsToGalleryService = async (code, files) => {
  if (!code || typeof code !== 'string') {
    const error = new Error('Gallery code is required.');
    error.statusCode = 400;
    throw error;
  }

  if (!files || !Array.isArray(files) || files.length === 0) {
    const error = new Error('No document files provided for upload.');
    error.statusCode = 400;
    throw error;
  }

  const gallery = await prisma.gallery.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      documents: { select: { id: true, size: true } },
    },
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

  // Validate size limits (share the same maxGallerySize quota as photos)
  const planConfig = PLANS[gallery.plan];
  const currentDocSize = gallery.documents.reduce((sum, d) => sum + (d.size || 0), 0);
  const uploadSize = files.reduce((sum, f) => sum + f.size, 0);

  if (currentDocSize + uploadSize > planConfig.maxGallerySize) {
    const error = new Error(
      `Upload exceeds maximum storage limit of ${planConfig.maxGallerySize / (1024 * 1024)}MB for ${gallery.plan} plan.`
    );
    error.statusCode = 400;
    throw error;
  }

  const uploadedDocuments = [];

  for (const file of files) {
    const cloudinaryResult = await uploadRawToCloudinary(file.buffer, {
      folder: `photoshare/${gallery.code}/documents`,
      // Preserve original filename for display
      public_id: `${Date.now()}_${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`,
    });

    const document = await prisma.document.create({
      data: {
        galleryId: gallery.id,
        url: cloudinaryResult.secure_url,
        publicId: cloudinaryResult.public_id,
        filename: file.originalname || null,
        size: file.size || null,
        mimeType: file.mimetype || null,
      },
    });

    uploadedDocuments.push(document);
  }

  return uploadedDocuments;
};

/**
 * Deletes a document from Cloudinary and the database.
 * @param {string} id - Document ID
 * @returns {Promise<void>}
 */
export const deleteDocumentService = async (id) => {
  if (!id) {
    const error = new Error('Document ID is required.');
    error.statusCode = 400;
    throw error;
  }

  const document = await prisma.document.findUnique({ where: { id } });
  if (!document) {
    const error = new Error('Document not found.');
    error.statusCode = 404;
    throw error;
  }

  // Remove from Cloudinary (best-effort)
  try {
    await cloudinary.uploader.destroy(document.publicId, { resource_type: 'raw' });
  } catch (err) {
    console.error(`[DocumentService] Failed to delete Cloudinary asset ${document.publicId}:`, err.message);
  }

  await prisma.document.delete({ where: { id } });
};
