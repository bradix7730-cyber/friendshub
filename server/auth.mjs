import crypto from 'node:crypto';

const KEYLEN = 64;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, KEYLEN).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(password, salt, KEYLEN);
  const expected = Buffer.from(hash, 'hex');
  return expected.length === test.length && crypto.timingSafeEqual(test, expected);
}

export const newToken = () => crypto.randomBytes(32).toString('base64url');

// Only a hash of the token is stored, so a leaked database cannot be used to log in
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const COLORS = ['#534AB7', '#D4537E', '#1D9E75', '#378ADD', '#EF9F27', '#7F77DD'];

const svgUri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

// Default avatar: the user's initials on a colored circle, so no external image service is needed
export function avatarFor(name) {
  const initials =
    name.split(/\s+/).map((w) => w[0] ?? '').join('').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || '?';
  const color = COLORS[name.length % COLORS.length];
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="${color}"/><text x="100" y="128" font-size="84" font-family="Arial, sans-serif" font-weight="700" text-anchor="middle" fill="#FFFFFF">${initials}</text></svg>`
  );
}

export const bannerFor = () =>
  svgUri(
    '<svg xmlns="http://www.w3.org/2000/svg" width="680" height="200"><rect width="680" height="200" fill="#26215C"/><circle cx="600" cy="30" r="110" fill="#3C3489" opacity="0.6"/><circle cx="80" cy="190" r="90" fill="#534AB7" opacity="0.5"/></svg>'
  );
