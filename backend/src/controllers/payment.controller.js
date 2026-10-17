import {
  createCheckoutSessionService,
  verifySessionAndUpgradeService,
  handleWebhookService,
} from '../services/payment.service.js';
import { isStripeConfigured } from '../config/stripe.js';
import { PLANS } from '../config/plans.js';

/**
 * Controller to fetch payment status and config (price, gateway mode).
 */
export const getPaymentConfig = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        isStripeConfigured,
        premiumPrice: PLANS.PREMIUM.price,
        currency: PLANS.PREMIUM.currency,
        plan: PLANS.PREMIUM,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to create a Stripe or mock checkout session.
 */
export const createCheckoutSession = async (req, res, next) => {
  try {
    const { galleryCode } = req.body;
    const clientOrigin = req.headers.origin || req.headers.referer?.replace(/\/$/, '') || 'http://localhost:3000';

    const result = await createCheckoutSessionService({
      galleryCode,
      clientOrigin,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to verify a checkout session and trigger gallery upgrade.
 */
export const verifySession = async (req, res, next) => {
  try {
    const { sessionId, galleryCode } = req.query;

    const result = await verifySessionAndUpgradeService({
      sessionId,
      galleryCode,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to handle incoming Stripe Webhooks.
 */
export const handleWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['stripe-signature'];
    const rawBody = req.rawBody || req.body;

    const result = await handleWebhookService({
      rawBody,
      signature,
    });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
