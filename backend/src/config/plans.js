export const PLANS = {
  FREE: {
    price: 0,
    currency: 'usd',
    expiryHours: 1,
    maxPhotos: 20,
    maxGallerySize: 50 * 1024 * 1024, // 50 MB
  },
  PREMIUM: {
    price: 300, // $3.00 USD in cents
    currency: 'usd',
    expiryHours: 24 * 7, // 7 days (168 hours)
    maxPhotos: 500,
    maxGallerySize: 5 * 1024 * 1024 * 1024, // 5 GB
  },
};

export const FEATURES = {
  FREE: {
    zipDownload: false,
    password: false,
    ads: true,
  },
  PREMIUM: {
    zipDownload: true,
    password: true,
    ads: false,
  },
};
