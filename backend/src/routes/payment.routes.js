import express from 'express';
import {
  getPaymentConfig,
  createCheckoutSession,
  verifySession,
  handleWebhook,
} from '../controllers/payment.controller.js';

const router = express.Router();

router.get('/config', getPaymentConfig);
router.post('/create-checkout-session', createCheckoutSession);
router.get('/verify-session', verifySession);
router.post('/webhook', handleWebhook);

export default router;
