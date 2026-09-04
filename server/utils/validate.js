// Shared validation helpers used in routes + middleware

const INDIAN_PHONE = /^[6-9]\d{9}$/;
const EMAIL_RE     = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Normalise phone: strip +91, spaces, dashes
function normalisePhone(raw = '') {
  let p = String(raw).replace(/[\s\-().]/g, '');
  if (p.startsWith('+91')) p = p.slice(3);
  if (p.startsWith('91') && p.length === 12) p = p.slice(2);
  return p;
}

function isValidPhone(raw) {
  return INDIAN_PHONE.test(normalisePhone(raw));
}

function isValidEmail(email = '') {
  return EMAIL_RE.test(String(email).toLowerCase().trim());
}

// Returns array of error strings (empty = valid)
function validateCredential(identifier) {
  if (!identifier || !identifier.trim()) return ['Email or phone is required'];
  const id = identifier.trim();
  // Could be email or phone
  const looksLikePhone = /^\+?[\d\s\-().]+$/.test(id);
  if (looksLikePhone) {
    if (!isValidPhone(id)) return ['Invalid Indian mobile number (must be 10 digits starting with 6-9)'];
  } else {
    if (!isValidEmail(id)) return ['Invalid email address'];
  }
  return [];
}

function validatePassword(pw = '') {
  const errs = [];
  if (!pw)              errs.push('Password is required');
  if (pw.length < 8)   errs.push('Password must be at least 8 characters');
  if (!/[A-Z]/.test(pw)) errs.push('Password must include at least one uppercase letter');
  if (!/[a-z]/.test(pw)) errs.push('Password must include at least one lowercase letter');
  if (!/\d/.test(pw))    errs.push('Password must include at least one number');
  return errs;
}

module.exports = { isValidPhone, isValidEmail, normalisePhone, validateCredential, validatePassword };
