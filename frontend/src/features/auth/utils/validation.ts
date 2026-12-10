/**
 * Institutional email and authentication form validation matching backend AuthService rules.
 */

export const UOM_DOMAIN = 'uom.lk';

const UOM_EMAIL_REGEX = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@uom\.lk$/i;

/**
 * Normalizes email address by trimming whitespace and converting to lowercase.
 */
export function normalizeEmail(email: string): string {
  if (!email) return '';
  return email.trim().toLowerCase();
}

/**
 * Validates whether an email conforms strictly to the official university domain (@uom.lk).
 * Rejects external providers, subdomains (e.g. @eng.uom.lk), and lookalikes (e.g. @uom.lk.com).
 */
export function isValidUomEmail(email: string): boolean {
  if (!email) return false;
  const trimmed = email.trim();
  if (!UOM_EMAIL_REGEX.test(trimmed)) {
    return false;
  }
  const localPart = trimmed.substring(0, trimmed.indexOf('@'));
  return !localPart.startsWith('.') && !localPart.endsWith('.') && !localPart.includes('..');
}

/**
 * Alias for strict @uom.lk email validation.
 */
export const isValidUniversityEmail = isValidUomEmail;
