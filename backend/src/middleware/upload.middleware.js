import multer from 'multer';

// Store files in memory buffer
const storage = multer.memoryStorage();

// File filter to restrict uploads to image MIME types only
const imageFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    const error = new Error('Invalid file format. Only image files (JPEG, PNG, WebP, GIF, HEIC) are allowed.');
    error.statusCode = 400;
    cb(error, false);
  }
};

// Allowed document MIME types
const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
  'application/zip',
  'application/x-zip-compressed',
];

const documentFileFilter = (req, file, cb) => {
  if (ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error('Invalid file format. Allowed: PDF, Word, Excel, PowerPoint, TXT, CSV, ZIP.');
    error.statusCode = 400;
    cb(error, false);
  }
};

// Configure Multer for images
export const upload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 50, // Maximum 50 files per batch
  },
});

// Configure Multer for documents
export const uploadDocument = multer({
  storage,
  fileFilter: documentFileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit per document
    files: 10, // Maximum 10 documents per batch
  },
});
