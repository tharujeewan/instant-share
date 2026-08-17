import prisma from '../config/db.js';
import cloudinary from '../config/cloudinary.js';

/**
 * Finds all expired galleries, purges their Cloudinary assets, and removes
 * the records from the database using Prisma transactions.
 *
 * This function is intentionally self-contained: it does not reuse
 * purgeExpiredGallery() from expiration.service.js because it handles
 * batches and should never throw — errors are caught and logged so the
 * scheduler loop keeps running.
 */
const runCleanup = async () => {
  let expiredGalleries;

  try {
    expiredGalleries = await prisma.gallery.findMany({
      where: { expiresAt: { lte: new Date() } },
      include: {
        photos: { select: { publicId: true } },
        documents: { select: { publicId: true } },
      },
    });
  } catch (err) {
    console.error('[Cleanup] Failed to query expired galleries:', err.message);
    return;
  }

  if (expiredGalleries.length === 0) {
    return;
  }

  let deletedCount = 0;

  for (const gallery of expiredGalleries) {
    try {
      // 1. Delete photo assets from Cloudinary (best-effort).
      for (const photo of gallery.photos) {
        try {
          await cloudinary.uploader.destroy(photo.publicId, { resource_type: 'image' });
        } catch (err) {
          console.error(
            `[Cleanup] Failed to delete Cloudinary image ${photo.publicId}:`,
            err.message
          );
        }
      }

      // 2. Delete document assets from Cloudinary (best-effort).
      for (const doc of gallery.documents) {
        try {
          await cloudinary.uploader.destroy(doc.publicId, { resource_type: 'raw' });
        } catch (err) {
          console.error(
            `[Cleanup] Failed to delete Cloudinary document ${doc.publicId}:`,
            err.message
          );
        }
      }

      // 3. Remove all DB records atomically.
      await prisma.$transaction([
        prisma.textNote.deleteMany({ where: { galleryId: gallery.id } }),
        prisma.document.deleteMany({ where: { galleryId: gallery.id } }),
        prisma.photo.deleteMany({ where: { galleryId: gallery.id } }),
        prisma.gallery.delete({ where: { id: gallery.id } }),
      ]);

      deletedCount++;
    } catch (err) {
      console.error(`[Cleanup] Failed to delete gallery ${gallery.id}:`, err.message);
    }
  }

  if (deletedCount > 0) {
    console.log(`Deleted ${deletedCount} expired ${deletedCount === 1 ? 'gallery' : 'galleries'}.`);
  }
};

/**
 * Starts the background cleanup job.
 * Interval is read from CLEANUP_INTERVAL_MS env var (default: 1 hour).
 *
 * Returns the interval ID so callers can cancel it if needed (e.g. graceful shutdown).
 * @returns {NodeJS.Timeout}
 */
export const startCleanupJob = () => {
  const intervalMs = parseInt(process.env.CLEANUP_INTERVAL_MS, 10) || 60 * 60 * 1000; // 1 hour

  console.log(
    `[Cleanup] Scheduler started — running every ${intervalMs / 1000 / 60} minute(s).`
  );

  // Run once immediately on startup, then on each interval tick.
  runCleanup();

  return setInterval(runCleanup, intervalMs);
};
