import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadEnv() {
  const file = path.join(root, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const splitAt = trimmed.indexOf('=');
    if (splitAt === -1) continue;
    const key = trimmed.slice(0, splitAt).trim();
    let value = trimmed.slice(splitAt + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

loadEnv();

const passphrase = process.env.PORTAL_PASSPHRASE || '';
const apiToken = process.env.PORTAL_API_TOKEN || '';
const databaseUrl = process.env.DATABASE_URL || '';

if (apiToken.length < 16) {
  fail(`The hub needs an API token before it will start.

  PORTAL_API_TOKEN    a long random token for the API (16+ characters)

PORTAL_PASSPHRASE is optional. Leave it unset and anyone with the URL can view and edit.
Generate a token with:
  node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"`);
}

if (passphrase && passphrase.length < 8) {
  fail('PORTAL_PASSPHRASE is set but shorter than 8 characters. Unset it for an open hub, or make it longer.');
}

if (passphrase && passphrase === apiToken) {
  fail('Use a different value for PORTAL_API_TOKEN and PORTAL_PASSPHRASE.');
}

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(root, 'data');

const production = process.env.NODE_ENV === 'production';
const staticDir = production ? path.join(root, 'dist') : null;
if (production && !fs.existsSync(path.join(staticDir, 'index.html'))) {
  fail('The site has not been built yet. Run: npm run build');
}

const port = Number(process.env.PORT || 3000);
const app = createApp({ dataDir, databaseUrl, passphrase, apiToken, staticDir });
const server = app.listen(port, '0.0.0.0', () => {
  const access = passphrase ? 'A passphrase is required to view and edit.' : 'No passphrase is set. Anyone with the URL can view and edit.';
  const saved = databaseUrl ? 'Postgres' : dataDir;
  console.log(`Project hub is running at http://localhost:${port}`);
  console.log(access);
  console.log(`Data: ${saved}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') fail(`Port ${port} is already in use.`);
  fail(error.message);
});

function shutdown() {
  server.close(() => {
    Promise.resolve(app.locals.store.close()).finally(() => process.exit(0));
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
