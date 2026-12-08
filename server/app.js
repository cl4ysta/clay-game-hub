import path from 'node:path';
import express from 'express';
import { createAuth } from './auth.js';
import { HttpError } from './errors.js';
import { openStore } from './store.js';
import { SECTIONS, applySection, parseHub, sectionPayload } from './validate.js';

function wrap(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function createApp({ dataDir, databaseUrl = '', passphrase = '', apiToken, staticDir = null }) {
  if (!apiToken) {
    throw new Error('createApp requires an API token.');
  }

  const store = openStore({ dataDir, databaseUrl });
  const auth = createAuth(passphrase, apiToken);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.locals.store = store;

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });

  app.get('/robots.txt', (req, res) => {
    res.type('text/plain').send('User-agent: *\nDisallow: /\n');
  });

  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    const origin = req.headers.origin;
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  });

  app.use('/api', express.json({ limit: '512kb' }));

  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/session', auth.login);
  app.post('/api/logout', auth.logout);
  app.get('/api/session', auth.requireAuth, (req, res) => {
    res.json({ ok: true, open: !passphrase });
  });

  app.get('/api/hub', auth.requireAuth, wrap(async (req, res) => {
    res.json(await store.read());
  }));

  app.put('/api/hub', auth.requireAuth, wrap(async (req, res) => {
    const saved = await store.update(() => parseHub(req.body));
    res.json(saved);
  }));

  app.get('/api/hub/:section', auth.requireAuth, wrap(async (req, res) => {
    if (!SECTIONS.includes(req.params.section)) {
      return res.status(404).json({ error: 'Unknown section.' });
    }
    const payload = sectionPayload(await store.read(), req.params.section);
    return res.json(payload);
  }));

  app.put('/api/hub/:section', auth.requireAuth, wrap(async (req, res) => {
    if (!SECTIONS.includes(req.params.section)) {
      return res.status(404).json({ error: 'Unknown section.' });
    }
    const saved = await store.update((hub) => applySection(hub, req.params.section, req.body));
    return res.json(saved);
  }));

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  if (staticDir) {
    const indexFile = path.join(staticDir, 'index.html');
    app.use(express.static(staticDir, { index: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      if (req.path.startsWith('/api')) return next();
      return res.sendFile(indexFile);
    });
  }

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.message });
    }
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body must be JSON.' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong on the server.' });
  });

  return app;
}
