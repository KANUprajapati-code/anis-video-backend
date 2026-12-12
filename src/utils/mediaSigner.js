import crypto from 'crypto';
import env from '../config/env.js';

/**
 * Generates an expiring HMAC-SHA256 signature for serving private gallery images.
 * Tokens bind to (galleryId, photoId, action, expiresAtEpoch, galleryTokenSecret).
 */
export function signPrivateMediaToken({ galleryId, photoId, action = 'view', ttlSeconds, gallerySecret }) {
  const expiresAt = Math.floor(Date.now() / 1000) + (ttlSeconds || env.mediaUrlTtlSeconds);
  const payload = `${galleryId}:${photoId}:${action}:${expiresAt}`;
  const signingKey = `${env.mediaSigningSecret}:${gallerySecret || ''}`;
  const signature = crypto.createHmac('sha256', signingKey).update(payload).digest('hex');

  return {
    expiresAt,
    signature,
    queryString: `exp=${expiresAt}&act=${encodeURIComponent(action)}&sig=${signature}`,
  };
}

export function verifyPrivateMediaToken({ galleryId, photoId, action = 'view', exp, sig, gallerySecret }) {
  if (!exp || !sig || !galleryId || !photoId) {
    return { valid: false, reason: 'Missing media token parameters' };
  }

  const expiresAt = Number(exp);
  if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) {
    return { valid: false, reason: 'Media URL expired' };
  }

  const payload = `${galleryId}:${photoId}:${action}:${expiresAt}`;
  const signingKey = `${env.mediaSigningSecret}:${gallerySecret || ''}`;
  const expected = crypto.createHmac('sha256', signingKey).update(payload).digest('hex');

  const sigBuf = Buffer.from(String(sig));
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, reason: 'Invalid media signature' };
  }

  return { valid: true };
}
