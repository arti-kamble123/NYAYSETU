/**
 * Centralized Mobile Number & Form Validation Utilities for NyaySetu
 * Strictly enforces 10-digit numeric format (Indian Mobile Standard: /^[6-9]\d{9}$/)
 */

/**
 * Cleans and sanitizes mobile number input:
 * - Strips all non-digit characters
 * - Strips leading +91 / 91 country code or 0 if user pastes full phone number
 * - Strictly limits output to max 10 digits
 */
export function sanitizeMobileInput(rawInput) {
  if (!rawInput) return '';
  let digits = String(rawInput).replace(/\D/g, '');

  // If user pasted 12 digits starting with 91 (e.g. +91 9820012345), strip the 91 prefix
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    // If user entered STD/0 prefix (e.g. 09820012345), strip leading 0
    digits = digits.slice(1);
  }

  // Strictly truncate to maximum 10 digits
  return digits.slice(0, 10);
}

/**
 * Validates whether the given string is a valid 10-digit Indian mobile number
 * @param {string} mobile - 10-digit mobile string
 * @returns {boolean}
 */
export function isValidMobileNumber(mobile) {
  if (!mobile) return false;
  const cleaned = String(mobile).replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(cleaned);
}

/**
 * Returns localized validation error message for a mobile number input
 * @param {string} mobile - input string
 * @param {string} locale - 'en' | 'mr' | 'hi'
 * @param {boolean} isRequired - whether field is mandatory
 * @returns {string|null} - error message or null if valid
 */
export function getMobileValidationError(mobile, locale = 'mr', isRequired = true) {
  const cleaned = String(mobile || '').replace(/\D/g, '');

  if (!cleaned) {
    if (!isRequired) return null;
    if (locale === 'mr') return 'मोबाईल नंबर प्रविष्ट करणे आवश्यक आहे';
    if (locale === 'hi') return 'मोबाइल नंबर दर्ज करना आवश्यक है';
    return 'Mobile number is required';
  }

  if (cleaned.length < 10) {
    if (locale === 'mr') return `मोबाईल नंबर बरोबर १० अंकांचा असावा (${cleaned.length}/१० अंक)`;
    if (locale === 'hi') return `मोबाइल नंबर पूरे १० अंकों का होना चाहिए (${cleaned.length}/१० अंक)`;
    return `Mobile number must be exactly 10 digits (${cleaned.length}/10 entered)`;
  }

  if (!/^[6-9]/.test(cleaned)) {
    if (locale === 'mr') return 'मोबाईल नंबरची सुरुवात ६, ७, ८ किंवा ९ ने असावी';
    if (locale === 'hi') return 'मोबाइल नंबर ६, ७, ८ या ९ से शुरू होना चाहिए';
    return 'Mobile number must start with 6, 7, 8, or 9';
  }

  return null;
}

/**
 * onKeyDown event handler for mobile inputs to block letters & special characters at keystroke level
 */
export function blockNonNumericKeys(e) {
  // Allow navigation & editing keys: Backspace, Tab, Enter, Escape, Delete, Arrows, Home, End
  const allowedSpecialKeys = [
    'Backspace', 'Tab', 'Enter', 'Escape', 'Delete',
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    'Home', 'End'
  ];

  if (allowedSpecialKeys.includes(e.key)) {
    return;
  }

  // Allow copy/paste/select-all shortcuts (Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X, Cmd+...)
  if (e.ctrlKey || e.metaKey) {
    return;
  }

  // If the key is not a digit 0-9, prevent typing
  if (!/^[0-9]$/.test(e.key)) {
    e.preventDefault();
  }
}
