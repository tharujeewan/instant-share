import express from 'express';
import cors from 'cors';
import galleryRoutes from './routes/gallery.routes.js';
import photoRoutes from './routes/photo.routes.js';
import textRoutes from './routes/text.routes.js';
import documentRoutes from './routes/document.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

const app = express();

// Middlewares
app.use(cors());
app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/gallery', galleryRoutes);
app.use('/api/gallery', textRoutes);
app.use('/api/gallery', documentRoutes);
app.use('/api/photo', photoRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/payment', paymentRoutes);


// Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
