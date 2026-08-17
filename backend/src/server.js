import dotenv from 'dotenv';
import app from './app.js';
import { rescheduleActiveGalleries } from './services/expiration.service.js';
import { startCleanupJob } from './jobs/cleanup.job.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`[PhotoShare Server] Running on port ${PORT}`);
  await rescheduleActiveGalleries();
  startCleanupJob(); // Hourly fallback to catch galleries missed during downtime
});


