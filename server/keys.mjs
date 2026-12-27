// Each user's own Gemini key is stored encrypted (AES-256-GCM). The key that encrypts them comes from APP_SECRET.
// Keep APP_SECRET the same after deployment. If it changes, saved keys cannot be read and users must enter them again.
import crypto from 'node:crypto';
import { HttpError } from './lib.mjs';

const secretKey = () => {
  const secret = process.env.APP_SECRET || '';
  if (secret.length < 16) {
    throw new HttpError(503, 'The server is missing its APP_SECRET setting, so keys cannot be saved yet.');
  }
  return crypto.createHash('sha256').update(secret).digest();
};

export function encryptKey(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', secretKey(), iv);
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString('base64')).join(':');
}

export function decryptKey(stored) {
  const [iv, tag, data] = stored.split(':').map((x) => Buffer.from(x, 'base64'));
  const decipher = crypto.createDecipheriv('aes-256-gcm', secretKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

// Google has used more than one key format (AIza... and AQ....). Google itself checks the key when it is saved.
export const looksLikeGeminiKey = (key) => typeof key === 'string' && /^[A-Za-z0-9_.-]{20,200}$/.test(key.trim());

// Fails early with a clear message if APP_SECRET is missing
export const assertSecretReady = () => secretKey();
