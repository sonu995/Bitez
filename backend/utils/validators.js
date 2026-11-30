// Standardized validation utilities for BITEZ Backend

/**
 * Validates Indian 10-digit mobile number
 */
function isValidPhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  return /^(?:0|91)?[6-9]\d{9}$/.test(cleaned);
}

/**
 * Strips phone to clean 10 digits
 */
function sanitizePhone(phone) {
  if (!phone || typeof phone !== 'string') return '';
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  if (cleaned.length === 10) return cleaned;
  if (cleaned.length === 12 && cleaned.startsWith('91')) return cleaned.slice(2);
  if (cleaned.length === 11 && cleaned.startsWith('0')) return cleaned.slice(1);
  return cleaned;
}

/**
 * Validates standard email address
 */
function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Validates string presence and length
 */
function isNonEmptyString(val, minLen = 1) {
  return typeof val === 'string' && val.trim().length >= minLen;
}

module.exports = {
  isValidPhone,
  sanitizePhone,
  isValidEmail,
  isNonEmptyString
};
