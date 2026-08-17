import crypto from 'crypto';

/**
 * Generates a random uppercase alphanumeric code of a specified length (default 6 characters).
 * @param {number} length
 * @returns {string}
 */
export const generateCode = (length = 6) => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  const randomBytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    result += characters[randomBytes[i] % characters.length];
  }
  return result;
};
