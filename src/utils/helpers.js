import crypto from 'crypto';

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function generateReferenceCode(prefix = 'RAS') {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${datePart}-${randPart}`;
}

export function generateGallerySlugId(coupleHint = 'rajvadi') {
  const cleanHint = slugify(coupleHint).slice(0, 18) || 'rajvadi';
  const rand = crypto.randomBytes(5).toString('hex');
  return `${cleanHint}-${rand}`;
}
