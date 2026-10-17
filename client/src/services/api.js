import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Creates a new gallery with an optional title.
 * @param {Object} payload
 * @param {string} [payload.title]
 * @returns {Promise<Object>} Created gallery data { code, id, title }
 */
export const createGallery = async ({ title, plan = 'FREE', password } = {}) => {
  const response = await api.post('/gallery', { title, plan, password });
  return response.data;
};

/**
 * Fetches gallery metadata and photo list by gallery code.
 * @param {string} code - 6-character gallery code
 * @returns {Promise<Object>} Gallery with photos, textNotes, and documents arrays
 */
export const getGallery = async (code, password = '') => {
  const headers = {};
  if (password) {
    headers['x-gallery-password'] = password;
  }
  const response = await api.get(`/gallery/${code.toUpperCase()}`, { headers });
  return response.data;
};

/**
 * Uploads multiple image files to a gallery by code.
 * @param {string} code - Gallery code
 * @param {FileList|Array<File>} files - Image files
 * @param {Function} [onUploadProgress] - Callback for progress percentage
 * @returns {Promise<Object>} Upload response
 */
export const uploadPhotos = async (code, files, onUploadProgress) => {
  const formData = new FormData();
  for (let i = 0; i < files.length; i++) {
    formData.append('photos', files[i]);
  }

  const response = await api.post(`/gallery/${code.toUpperCase()}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(percentCompleted);
      }
    },
  });

  return response.data;
};

/**
 * Adds a text note to a gallery.
 * @param {string} code - Gallery code
 * @param {{ title?: string, content: string }} payload
 * @returns {Promise<Object>} Created text note record
 */
export const addTextNote = async (code, { title, content }) => {
  const response = await api.post(`/gallery/${code.toUpperCase()}/text`, { title, content });
  return response.data;
};

/**
 * Uploads document files to a gallery by code.
 * @param {string} code - Gallery code
 * @param {FileList|Array<File>} files - Document files
 * @param {Function} [onUploadProgress] - Callback for progress percentage
 * @returns {Promise<Object>} Upload response
 */
export const uploadDocuments = async (code, files, onUploadProgress) => {
  const formData = new FormData();
  for (let i = 0; i < files.length; i++) {
    formData.append('documents', files[i]);
  }

  const response = await api.post(`/gallery/${code.toUpperCase()}/documents`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(percentCompleted);
      }
    },
  });

  return response.data;
};

/**
 * Returns direct URL endpoint for downloading a single photo.
 * @param {string} id - Photo ID
 * @returns {string} Download URL
 */
export const getSinglePhotoDownloadUrl = (id) => {
  return `${API_BASE_URL}/photo/${id}/download`;
};

/**
 * Returns direct URL endpoint for downloading gallery ZIP archive.
 * @param {string} code - Gallery code
 * @returns {string} Download URL
 */
export const getGalleryZipDownloadUrl = (code) => {
  return `${API_BASE_URL}/gallery/${code.toUpperCase()}/download`;
};

/**
 * Fetches server payment configuration (pricing, Stripe mode).
 * @returns {Promise<Object>}
 */
export const getPaymentConfig = async () => {
  const response = await api.get('/payments/config');
  return response.data;
};

/**
 * Creates a Stripe checkout session for a gallery upgrade.
 * @param {string} galleryCode - Gallery code to upgrade
 * @returns {Promise<Object>} { url, sessionId, isMock }
 */
export const createCheckoutSession = async (galleryCode) => {
  const response = await api.post('/payments/create-checkout-session', {
    galleryCode: galleryCode.toUpperCase(),
  });
  return response.data;
};

/**
 * Verifies checkout session after redirect back to the client.
 * @param {string} sessionId - Checkout session ID
 * @param {string} galleryCode - Gallery code
 * @returns {Promise<Object>}
 */
export const verifyPaymentSession = async (sessionId, galleryCode) => {
  const response = await api.get('/payments/verify-session', {
    params: {
      sessionId,
      galleryCode: galleryCode?.toUpperCase(),
    },
  });
  return response.data;
};

export default api;

