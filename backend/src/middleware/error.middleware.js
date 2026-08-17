import { sendError } from '../utils/apiResponse.js';

export const errorHandler = (err, req, res, next) => {
  console.error('[Error Handler]', err);

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal Server Error';
  const errors = err.errors || [];

  return sendError(res, statusCode, message, errors);
};

export const notFoundHandler = (req, res) => {
  return sendError(res, 404, `Route not found: ${req.originalUrl}`);
};
