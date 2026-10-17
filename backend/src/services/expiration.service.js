import prisma from '../config/db.js';
import cloudinary from '../config/cloudinary.js';

// Track scheduled timeouts so we can cancel and re-schedule on plan upgrades
const scheduledGalleries = new Set();
const scheduledTimeouts = new Map();

/**
 * Returns true if the gallery's expiresAt timestamp is in the past.
 * @param {{ expiresAt: Date }} gallery
 * @returns {boolean}
 */
export const isExpired = (gallery) => {
  return Date.now() >= new Date(gallery.expiresAt).getTime();
};

/**
 * Returns a breakdown of how much time remains before the gallery expires.
 * Call this only for galleries where isExpired() returns false.
 * @param {{ expiresAt: Date }} gallery
 * @returns {{ hours: number, minutes: number, seconds: number, totalSeconds: number }}
 */
export const getTimeRemaining = (gallery) => {
  const totalSeconds = Math.max(
    0,
    Math.floor((new Date(gallery.expiresAt).getTime() - Date.now()) / 1000)
  );

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { hours, minutes, seconds, totalSeconds };
};

/**
 * Purges an expired gallery:
 *  1. Deletes every photo from Cloudinary by publicId.
 *  2. Deletes every document from Cloudinary by publicId (resource_type: raw).
 *  3. Deletes all TextNote, Photo, Document records and the Gallery in a single Prisma transaction.
 *  4. Throws a 410 error so callers can surface the correct HTTP status.
 *
 * @param {{ id: string, photos: Array<{ publicId: string }>, documents: Array<{ publicId: string }> }} gallery
 * @throws {Error} 410 Gone
 */
export const purgeExpiredGallery = async (gallery) => {
  // 1. Remove images from Cloudinary (best-effort)
  for (const photo of (gallery.photos || [])) {
    try {
      await cloudinary.uploader.destroy(photo.publicId, { resource_type: 'image' });
    } catch (err) {
      console.error(`[Expiration] Failed to delete Cloudinary image ${photo.publicId}:`, err.message);
    }
  }

  // 2. Remove documents from Cloudinary (best-effort)
  for (const doc of (gallery.documents || [])) {
    try {
      await cloudinary.uploader.destroy(doc.publicId, { resource_type: 'raw' });
    } catch (err) {
      console.error(`[Expiration] Failed to delete Cloudinary document ${doc.publicId}:`, err.message);
    }
  }

  // 3. Delete DB records atomically (Cascade on Gallery handles related records,
  //    but explicit deletes ensure ordering with Prisma transactions)
  await prisma.$transaction([
    prisma.textNote.deleteMany({ where: { galleryId: gallery.id } }),
    prisma.document.deleteMany({ where: { galleryId: gallery.id } }),
    prisma.photo.deleteMany({ where: { galleryId: gallery.id } }),
    prisma.payment.deleteMany({ where: { galleryId: gallery.id } }),
    prisma.gallery.delete({ where: { id: gallery.id } }),
  ]);

  // 4. Surface the 410 to the caller.
  const error = new Error('Gallery has expired.');
  error.statusCode = 410;
  throw error;
};

/**
 * Cancels any existing scheduled cleanup timer for a gallery.
 * @param {string} galleryId
 */
export const cancelScheduledCleanup = (galleryId) => {
  if (scheduledTimeouts.has(galleryId)) {
    clearTimeout(scheduledTimeouts.get(galleryId));
    scheduledTimeouts.delete(galleryId);
  }
  scheduledGalleries.delete(galleryId);
};

/**
 * Schedules automatic cleanup for a single gallery via setTimeout.
 * The timeout fires exactly when the gallery's expiresAt is reached.
 * Safe to call multiple times — won't double-schedule the same gallery unless force: true.
 *
 * @param {{ id: string, code: string, expiresAt: Date }} gallery
 * @param {{ force?: boolean }} [options]
 */
export const scheduleGalleryCleanup = (gallery, { force = false } = {}) => {
  if (force) {
    cancelScheduledCleanup(gallery.id);
  } else if (scheduledGalleries.has(gallery.id)) {
    return; // already scheduled
  }

  const msUntilExpiry = new Date(gallery.expiresAt).getTime() - Date.now();

  if (msUntilExpiry <= 0) {
    // Already expired — clean up immediately in the background
    setImmediate(async () => {
      try {
        const full = await prisma.gallery.findUnique({
          where: { id: gallery.id },
          include: { photos: true, documents: true },
        });
        if (full) await purgeExpiredGallery(full);
      } catch (err) {
        if (err.statusCode !== 410) {
          console.error(`[Scheduler] Immediate cleanup failed for gallery ${gallery.id}:`, err.message);
        }
      } finally {
        scheduledGalleries.delete(gallery.id);
        scheduledTimeouts.delete(gallery.id);
      }
    });
    return;
  }

  scheduledGalleries.add(gallery.id);

  const minutesLeft = Math.round(msUntilExpiry / 1000 / 60);
  console.log(`[Scheduler] Gallery ${gallery.code} will be cleaned up in ${minutesLeft} minute(s).`);

  const timeoutId = setTimeout(async () => {
    scheduledGalleries.delete(gallery.id);
    scheduledTimeouts.delete(gallery.id);

    try {
      const full = await prisma.gallery.findUnique({
        where: { id: gallery.id },
        include: { photos: true, documents: true },
      });
      if (full && isExpired(full)) {
        await purgeExpiredGallery(full);
        console.log(`[Scheduler] Gallery ${gallery.code} cleaned up.`);
      }
    } catch (err) {
      if (err.statusCode !== 410) {
        console.error(`[Scheduler] Cleanup failed for gallery ${gallery.code}:`, err.message);
      }
    }
  }, msUntilExpiry);

  scheduledTimeouts.set(gallery.id, timeoutId);
};

/**
 * Re-schedules cleanup for all galleries that are still active.
 * Call this once on server startup to restore timeouts lost on restart.
 *
 * @returns {Promise<void>}
 */
export const rescheduleActiveGalleries = async () => {
  try {
    const active = await prisma.gallery.findMany({
      where: { expiresAt: { gt: new Date() } },
      select: { id: true, code: true, expiresAt: true },
    });
    for (const gallery of active) {
      scheduleGalleryCleanup(gallery);
    }
    if (active.length > 0) {
      console.log(`[Scheduler] Re-scheduled ${active.length} active gallery/galleries.`);
    }
  } catch (err) {
    console.error('[Scheduler] Failed to re-schedule active galleries:', err.message);
  }
};
