import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'district_hub';
const MAX_AGE = 60 * 60 * 24 * 30;
const failures = new Map();

export function safeEqual(leftValue, rightValue) {
  const left = Buffer.from(String(leftValue));
  const right = Buffer.from(String(rightValue));
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function clientIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export function tooManyAttempts(ip) {
  const bucket = failures.get(ip);
  if (!bucket || bucket.reset < Date.now()) return false;
  return bucket.count >= 8;
}

export function recordFailure(ip) {
  const now = Date.now();
  const bucket = failures.get(ip);
  if (!bucket || bucket.reset < now) {
    failures.set(ip, { count: 1, reset: now + 10 * 60 * 1000 });
    return;
  }
  bucket.count += 1;
}

export function clearFailures(ip) {
  failures.delete(ip);
}

function sign(passphrase) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  const signature = createHmac('sha256', passphrase).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function validSession(token, passphrase) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const splitAt = token.lastIndexOf('.');
  const payload = token.slice(0, splitAt);
  const signature = token.slice(splitAt + 1);
  const expected = createHmac('sha256', passphrase).update(payload).digest('base64url');
  if (!safeEqual(signature, expected)) return false;
  try {
    const body = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return typeof body.exp === 'number' && body.exp > Date.now();
  } catch {
    return false;
  }
}

function readCookie(req, name) {
  const raw = req.headers.cookie;
  if (!raw) return '';
  for (const part of raw.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return '';
}

function writeCookie(value, { secure, maxAge }) {
  const parts = [
    `${COOKIE}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function secureRequest(req) {
  return Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
}

export function createAuth(passphrase, apiToken) {
  function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
      const token = header.slice('Bearer '.length).trim();
      if (safeEqual(token, apiToken)) return next();
      return res.status(401).json({ error: 'Invalid API token.' });
    }
    if (!passphrase) return next();
    if (validSession(readCookie(req, COOKIE), passphrase)) return next();
    return res.status(401).json({ error: 'Sign in required.' });
  }

  function login(req, res) {
    if (!passphrase) return res.json({ ok: true, open: true });
    const ip = clientIp(req);
    if (tooManyAttempts(ip)) {
      return res.status(429).json({ error: 'Too many attempts. Wait a few minutes and try again.' });
    }
    const given = req.body?.passphrase;
    if (typeof given !== 'string' || !safeEqual(given, passphrase)) {
      recordFailure(ip);
      return res.status(401).json({ error: 'Wrong passphrase.' });
    }
    clearFailures(ip);
    res.setHeader('Set-Cookie', writeCookie(sign(passphrase), { secure: secureRequest(req), maxAge: MAX_AGE }));
    return res.json({ ok: true });
  }

  function logout(req, res) {
    res.setHeader('Set-Cookie', writeCookie('', { secure: secureRequest(req), maxAge: 0 }));
    return res.json({ ok: true });
  }

  return { requireAuth, login, logout };
}
