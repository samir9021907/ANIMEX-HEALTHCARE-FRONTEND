// Shared Input Sanitization & Form Validation Helpers for ANIMEX

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

/** Allow only letters (English/Unicode), spaces, and dots — blocks numbers & symbols */
export const sanitizeAlphaText = (value: string): string => {
  return value.replace(/[0-9!@#$%^&*()_+=[\]{};:"\\|<>/?~`]/g, '');
};

/** Allow strictly 0-9 digits up to 10 digits (Indian mobile, auto-stripping leading +91/0 on paste) */
export const sanitizePhoneDigits = (value: string): string => {
  let digits = value.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length > 10 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
};

/** Validate 10-digit Indian mobile number starting with 6, 7, 8, or 9 */
export const isValidIndianPhone = (value: string): boolean => {
  const digits = value.replace(/\D/g, '');
  const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(normalized);
};

/** Format 10 digits as +91 XXXXX XXXXX */
export const formatIndianPhone = (digits: string): string => {
  const clean = sanitizePhoneDigits(digits);
  return clean.length === 10 ? `+91 ${clean}` : clean;
};

/** Strict email validation (no spaces, valid local@domain.tld) */
export const sanitizeEmailInput = (value: string): string => {
  return value.replace(/\s+/g, '').toLowerCase();
};

export const isValidEmail = (email: string): boolean => {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim());
};

/** Check that a firm name / text has at least N letters */
export const hasMinLetters = (value: string, minLetters = 2): boolean => {
  const matches = value.match(/[a-zA-Z\u0900-\u097F]/g);
  return (matches ? matches.length : 0) >= minLetters;
};
