import prisma from '../config/db.js';
import { stripe, isStripeConfigured, STRIPE_WEBHOOK_SECRET } from '../config/stripe.js';
import { PLANS } from '../config/plans.js';
import { scheduleGalleryCleanup } from './expiration.service.js';

/**
 * Upgrades a gallery to PREMIUM, resets expiry to 7 days, and reschedules cleanup.
 * @param {string} galleryId
 * @returns {Promise<Object>} Updated gallery
 */
export const upgradeGalleryRecord = async (galleryId) => {
  const expiresAt = new Date(Date.now() + PLANS.PREMIUM.expiryHours * 60 * 60 * 1000);

  const updatedGallery = await prisma.gallery.update({
    where: { id: galleryId },
    data: {
      plan: 'PREMIUM',
      expiresAt,
    },
    include: {
      photos: true,
      textNotes: true,
      documents: true,
    },
  });

  // Re-schedule cleanup with force to reset the timer from 1 hour to 7 days
  scheduleGalleryCleanup(updatedGallery, { force: true });
  console.log(`[Payment] Gallery ${updatedGallery.code} successfully upgraded to PREMIUM until ${expiresAt.toISOString()}`);

  return updatedGallery;
};

/**
 * Creates a Stripe Checkout Session or returns a simulated demo session.
 * @param {Object} options
 * @param {string} options.galleryCode
 * @param {string} options.clientOrigin
 * @returns {Promise<{ url: string, sessionId: string, isMock: boolean }>}
 */
export const createCheckoutSessionService = async ({ galleryCode, clientOrigin }) => {
  if (!galleryCode) {
    const error = new Error('Gallery code is required');
    error.statusCode = 400;
    throw error;
  }

  const gallery = await prisma.gallery.findUnique({
    where: { code: galleryCode.toUpperCase() },
  });

  if (!gallery) {
    const error = new Error('Gallery not found');
    error.statusCode = 404;
    throw error;
  }

  if (gallery.plan === 'PREMIUM') {
    const error = new Error('This gallery is already upgraded to Premium');
    error.statusCode = 400;
    throw error;
  }

  const baseOrigin = clientOrigin || 'http://localhost:3000';

  // If real Stripe is configured, create live/test Stripe Checkout session
  if (isStripeConfigured && stripe) {
    const payment = await prisma.payment.create({
      data: {
        galleryId: gallery.id,
        amount: PLANS.PREMIUM.price,
        currency: PLANS.PREMIUM.currency,
        status: 'PENDING',
        provider: 'stripe',
      },
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: PLANS.PREMIUM.currency,
            product_data: {
              name: `PhotoShare Premium Upgrade (${gallery.code})`,
              description: '7-day gallery expiration, up to 500 photos, 5GB storage, ZIP download, and ad-free experience.',
            },
            unit_amount: PLANS.PREMIUM.price,
          },
          quantity: 1,
        },
      ],
      client_reference_id: gallery.id,
      metadata: {
        galleryId: gallery.id,
        galleryCode: gallery.code,
        paymentId: payment.id,
      },
      success_url: `${baseOrigin}/g/${gallery.code}?upgraded=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseOrigin}/g/${gallery.code}?canceled=true`,
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: { stripeSessionId: session.id },
    });

    return {
      url: session.url,
      sessionId: session.id,
      isMock: false,
    };
  }

  // Fallback: Sandbox / Demo Mock Checkout (when Stripe API key is not yet configured in .env)
  const mockSessionId = `mock_sess_${Date.now()}`;
  await prisma.payment.create({
    data: {
      galleryId: gallery.id,
      stripeSessionId: mockSessionId,
      amount: PLANS.PREMIUM.price,
      currency: PLANS.PREMIUM.currency,
      status: 'PENDING',
      provider: 'mock_demo',
    },
  });

  return {
    url: `${baseOrigin}/g/${gallery.code}?upgraded=true&session_id=${mockSessionId}&is_mock=true`,
    sessionId: mockSessionId,
    isMock: true,
  };
};

/**
 * Verifies checkout session (Stripe or Mock) and upgrades gallery if valid.
 * @param {Object} options
 * @param {string} options.sessionId
 * @param {string} options.galleryCode
 * @returns {Promise<{ success: boolean, upgraded: boolean, gallery?: Object, message?: string }>}
 */
export const verifySessionAndUpgradeService = async ({ sessionId, galleryCode }) => {
  if (!sessionId) {
    const error = new Error('Session ID is required');
    error.statusCode = 400;
    throw error;
  }

  // Handle Mock/Demo session
  if (sessionId.startsWith('mock_sess_')) {
    const payment = await prisma.payment.findUnique({
      where: { stripeSessionId: sessionId },
      include: { gallery: true },
    });

    if (!payment) {
      // Check if gallery exists directly by code
      const gallery = await prisma.gallery.findUnique({
        where: { code: galleryCode?.toUpperCase() },
      });
      if (!gallery) {
        const error = new Error('Invalid session or gallery not found');
        error.statusCode = 404;
        throw error;
      }
      const updatedGallery = await upgradeGalleryRecord(gallery.id);
      return { success: true, upgraded: true, gallery: updatedGallery, isMock: true };
    }

    const updatedGallery = await upgradeGalleryRecord(payment.galleryId);
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'COMPLETED' },
    });

    return { success: true, upgraded: true, gallery: updatedGallery, isMock: true };
  }

  // Handle Real Stripe Session
  if (!isStripeConfigured || !stripe) {
    const error = new Error('Stripe is not configured on the server');
    error.statusCode = 500;
    throw error;
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status === 'paid') {
    const galleryId = session.metadata?.galleryId || session.client_reference_id;

    if (!galleryId) {
      const error = new Error('Gallery ID missing from Stripe session metadata');
      error.statusCode = 400;
      throw error;
    }

    const updatedGallery = await upgradeGalleryRecord(galleryId);

    // Update payment record
    if (session.metadata?.paymentId) {
      await prisma.payment.update({
        where: { id: session.metadata.paymentId },
        data: { status: 'COMPLETED' },
      }).catch(() => {});
    } else {
      await prisma.payment.updateMany({
        where: { stripeSessionId: sessionId },
        data: { status: 'COMPLETED' },
      }).catch(() => {});
    }

    return { success: true, upgraded: true, gallery: updatedGallery };
  }

  return {
    success: false,
    upgraded: false,
    message: `Payment status is ${session.payment_status}`,
  };
};

/**
 * Handles Stripe Webhook events.
 * @param {Buffer} rawBody
 * @param {string} signature
 * @returns {Promise<{ received: boolean }>}
 */
export const handleWebhookService = async ({ rawBody, signature }) => {
  if (!isStripeConfigured || !stripe) {
    const error = new Error('Stripe is not configured');
    error.statusCode = 500;
    throw error;
  }

  if (!STRIPE_WEBHOOK_SECRET) {
    const error = new Error('STRIPE_WEBHOOK_SECRET is not configured');
    error.statusCode = 500;
    throw error;
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error(`[Stripe Webhook] Verification error:`, err.message);
    const error = new Error(`Webhook Error: ${err.message}`);
    error.statusCode = 400;
    throw error;
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const galleryId = session.metadata?.galleryId || session.client_reference_id;

    if (galleryId) {
      await upgradeGalleryRecord(galleryId);

      if (session.metadata?.paymentId) {
        await prisma.payment.update({
          where: { id: session.metadata.paymentId },
          data: { status: 'COMPLETED' },
        }).catch(() => {});
      } else {
        await prisma.payment.updateMany({
          where: { stripeSessionId: session.id },
          data: { status: 'COMPLETED' },
        }).catch(() => {});
      }
    }
  }

  return { received: true };
};
