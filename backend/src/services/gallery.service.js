import prisma from '../config/db.js';
import { generateCode } from '../utils/generateCode.js';
import { uploadStreamToCloudinary } from '../config/cloudinary.js';
import { isExpired, getTimeRemaining, purgeExpiredGallery, scheduleGalleryCleanup } from './expiration.service.js';
import { PLANS, FEATURES } from '../config/plans.js';
import archiver from 'archiver';
import axios from 'axios';
import bcrypt from 'bcrypt';

const GALLERY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Creates a new gallery with a unique 6-character code.
 * @param {Object} options
 * @param {string} [options.title]
 * @param {string} [options.plan] - 'FREE' or 'PREMIUM'
 * @param {string} [options.password] - Optional password for Premium
 * @returns {Promise<Object>} Created gallery record
 */
export const createGalleryService = async ({ title, plan = 'FREE', password } = {}) => {
  const selectedPlan = PLANS[plan] ? plan : 'FREE';
  const planConfig = PLANS[selectedPlan];
  const featuresConfig = FEATURES[selectedPlan];
  let code;
  let isUnique = false;
  let attempts = 0;
  const maxAttempts = 10;

  try {
    // Loop to ensure generated code is unique
    while (!isUnique && attempts < maxAttempts) {
      code = generateCode(6);
      const existing = await prisma.gallery.findUnique({
        where: { code },
      });
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      const error = new Error('Failed to generate unique gallery code after multiple attempts');
      error.statusCode = 500;
      throw error;
    }

    const expiresAt = new Date(Date.now() + planConfig.expiryHours * 60 * 60 * 1000);

    let passwordHash = null;
    if (featuresConfig.password && password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const gallery = await prisma.gallery.create({
      data: {
        code,
        title: title ? title.trim() : null,
        plan: selectedPlan,
        expiresAt,
        passwordHash,
      },
    });

    // Schedule automatic deletion exactly at expiration
    scheduleGalleryCleanup(gallery);

    return gallery;
  } catch (error) {
    if (error.code === 'P1001' || error.message?.includes("Can't reach database server")) {
      const dbErr = new Error('Database server unreachable. Please start your PostgreSQL server.');
      dbErr.statusCode = 503;
      throw dbErr;
    }
    throw error;
  }
};

/**
 * Uploads multiple photos to Cloudinary and saves metadata to PostgreSQL via Prisma.
 * @param {string} code - Gallery code
 * @param {Array<Express.Multer.File>} files - Uploaded files
 * @returns {Promise<Array<Object>>} Uploaded photo records
 */
export const uploadPhotosToGalleryService = async (code, files) => {
  if (!code || typeof code !== 'string') {
    const error = new Error('Gallery code is required');
    error.statusCode = 400;
    throw error;
  }

  if (!files || !Array.isArray(files) || files.length === 0) {
    const error = new Error('No image files provided for upload');
    error.statusCode = 400;
    throw error;
  }

  const gallery = await prisma.gallery.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      photos: {
        select: { id: true, publicId: true, size: true }
      }
    },
  });

  if (!gallery) {
    const error = new Error('Gallery has expired.');
    error.statusCode = 410;
    throw error;
  }

  if (isExpired(gallery)) {
    await purgeExpiredGallery(gallery); // always throws 410
  }

  const planConfig = PLANS[gallery.plan];
  
  // Validation: Photo Count limit
  const currentPhotoCount = gallery.photos.length;
  const newFilesCount = files.length;
  if (currentPhotoCount + newFilesCount > planConfig.maxPhotos) {
    const error = new Error(`Upload exceeds maximum limit of ${planConfig.maxPhotos} photos for ${gallery.plan} plan.`);
    error.statusCode = 400;
    throw error;
  }

  // Validation: Gallery Size limit
  const currentSize = gallery.photos.reduce((sum, p) => sum + (p.size || 0), 0);
  const uploadSize = files.reduce((sum, f) => sum + f.size, 0);
  if (currentSize + uploadSize > planConfig.maxGallerySize) {
    const error = new Error(`Upload exceeds maximum storage limit of ${planConfig.maxGallerySize / (1024 * 1024)}MB for ${gallery.plan} plan.`);
    error.statusCode = 400;
    throw error;
  }

  const uploadedPhotos = [];

  for (const file of files) {
    const cloudinaryResult = await uploadStreamToCloudinary(file.buffer, {
      folder: `photoshare/${gallery.code}`,
    });

    const photo = await prisma.photo.create({
      data: {
        galleryId: gallery.id,
        url: cloudinaryResult.secure_url,
        publicId: cloudinaryResult.public_id,
        filename: file.originalname || null,
        size: file.size || null,
      },
    });

    uploadedPhotos.push(photo);
  }

  return uploadedPhotos;
};

/**
 * Fetches gallery details and associated photos by code.
 * @param {string} code - Gallery code
 * @param {string} [password] - Password to verify
 * @returns {Promise<Object>} Gallery with photos array
 */
export const getGalleryByCodeService = async (code, password) => {
  if (!code || typeof code !== 'string') {
    const error = new Error('Gallery code is required');
    error.statusCode = 400;
    throw error;
  }

  const gallery = await prisma.gallery.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      photos: {
        orderBy: { createdAt: 'desc' },
      },
      textNotes: {
        orderBy: { createdAt: 'desc' },
      },
      documents: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!gallery) {
    const error = new Error('Gallery has expired.');
    error.statusCode = 410;
    throw error;
  }

  if (isExpired(gallery)) {
    await purgeExpiredGallery(gallery); // always throws 410
  }

  // Check password if enabled
  const featuresConfig = FEATURES[gallery.plan];
  if (featuresConfig.password && gallery.passwordHash) {
    if (!password) {
      const error = new Error('Password required to access this gallery.');
      error.statusCode = 401;
      error.requiresPassword = true;
      throw error;
    }
    const isMatch = await bcrypt.compare(password, gallery.passwordHash);
    if (!isMatch) {
      const error = new Error('Incorrect password.');
      error.statusCode = 403;
      error.requiresPassword = true;
      throw error;
    }
  }

  // Increment views
  await prisma.gallery.update({
    where: { id: gallery.id },
    data: { views: { increment: 1 } },
  });

  return {
    ...gallery,
    views: gallery.views + 1,
    timeRemaining: getTimeRemaining(gallery),
    textNotes: gallery.textNotes,
    documents: gallery.documents,
  };
};

/**
 * Downloads all photos in a gallery as a ZIP archive stream.
 * @param {string} code - Gallery code
 * @param {Object} res - Express response object
 */
export const downloadGalleryZipService = async (code, res) => {
  const gallery = await getGalleryByCodeService(code);

  const featuresConfig = FEATURES[gallery.plan];
  if (!featuresConfig.zipDownload) {
    const error = new Error(`ZIP download feature is not available on the ${gallery.plan} plan.`);
    error.statusCode = 403;
    throw error;
  }

  // Increment downloads
  await prisma.gallery.update({
    where: { id: gallery.id },
    data: { downloads: { increment: 1 } },
  });

  if (!gallery.photos || gallery.photos.length === 0) {
    const error = new Error('No photos available in this gallery to download');
    error.statusCode = 400;
    throw error;
  }

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="photoshare-${gallery.code}.zip"`);

  const archive = archiver('zip', {
    zlib: { level: 9 },
  });

  archive.on('error', (err) => {
    console.error(`ZIP archiver error for gallery ${code}:`, err);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Failed to create ZIP archive' });
    }
  });

  archive.pipe(res);

  for (let i = 0; i < gallery.photos.length; i++) {
    const photo = gallery.photos[i];
    try {
      const response = await axios({
        method: 'get',
        url: photo.url,
        responseType: 'arraybuffer',
      });

      const fileName = photo.filename || `photo-${i + 1}.jpg`;
      archive.append(Buffer.from(response.data), { name: fileName });
    } catch (err) {
      console.error(`Failed to fetch photo ${photo.id} for ZIP:`, err.message);
    }
  }

  await archive.finalize();
};

/**
 * Deletes a gallery by code.
 * @param {string} code 
 */
export const deleteGalleryService = async (code) => {
  const gallery = await prisma.gallery.findUnique({
    where: { code: code.toUpperCase() },
  });
  if (!gallery) return;

  await prisma.gallery.delete({
    where: { id: gallery.id },
  });
};

