import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

const stripeSecretKey = process.env.STRIPE_SECRET_KEY?.trim();
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

export const isStripeConfigured = Boolean(
  stripeSecretKey &&
  !stripeSecretKey.includes('placeholder') &&
  !stripeSecretKey.includes('your_') &&
  stripeSecretKey.startsWith('sk_')
);

export const stripe = isStripeConfigured
  ? new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
    })
  : null;

export const STRIPE_WEBHOOK_SECRET = stripeWebhookSecret;
