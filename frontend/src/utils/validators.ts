// Centralized validation utilities for BITEZ Platform

/**
 * Validates whether a string is a valid 10-digit Indian mobile number
 * Supports prefixes +91, 91, or 0
 */
export function isValidIndianPhone(phone: string | undefined | null): boolean {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  // Matches 10 digits starting with 6, 7, 8, or 9 (with optional 91 or 0 prefix)
  const regex = /^(?:0|91)?[6-9]\d{9}$/;
  return regex.test(cleaned);
}

/**
 * Strips formatting and returns canonical 10-digit phone number
 */
export function sanitizePhone(phone: string | undefined | null): string {
  if (!phone) return '';
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  if (cleaned.length === 10) return cleaned;
  if (cleaned.length === 12 && cleaned.startsWith('91')) return cleaned.slice(2);
  if (cleaned.length === 11 && cleaned.startsWith('0')) return cleaned.slice(1);
  return cleaned;
}

/**
 * Validates standard email address syntax
 */
export function isValidEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email.trim());
}

/**
 * Validates hostel room number (alphanumeric, 1 to 6 characters, e.g., 204, B-12)
 */
export function isValidRoomNumber(room: string | undefined | null): boolean {
  if (!room) return false;
  return /^[a-zA-Z0-9\-\/]{1,8}$/.test(room.trim());
}

/**
 * Validates password strength (minimum 6 characters)
 */
export function isValidPassword(password: string | undefined | null): boolean {
  return typeof password === 'string' && password.length >= 6;
}

/**
 * Reusable required field validator
 */
export function validateRequired(value: any, fieldName: string = 'Field'): string | null {
  if (value === undefined || value === null) return `${fieldName} is required`;
  if (typeof value === 'string' && value.trim() === '') return `${fieldName} is required`;
  if (Array.isArray(value) && value.length === 0) return `${fieldName} cannot be empty`;
  return null;
}
