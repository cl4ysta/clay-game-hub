import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../server/app.js';
import { parseHub } from '../server/validate.js';
import { seedHub } from '../server/seed.js';

const PASSPHRASE = 'test-passphrase';
const TOKEN = 'test-token-value-123';

function cookieFrom(response) {
  const cookies = response.headers.getSetCookie();
  const line = cookies.find((entry) => entry.startsWith('district_hub='));
  assert.ok(line, 'expected a session cookie');
  return line.split(';')[0];
}

async function listen(dataDir) {
  const app = createApp({
    dataDir,
    passphrase: PASSPHRASE,
    apiToken: TOKEN,
    staticDir: null,
  });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  return {
    app,
    base: `http://127.0.0.1:${address.port}`,
    close: async () => {
      app.locals.store.close();
      await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    },
  };
}

describe('district hub API', () => {
  let ctx;
  let dir;
  let cookie;

  before(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'district-hub-'));
    ctx = await listen(dir);
    const login = await fetch(`${ctx.base}/api/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: PASSPHRASE }),
    });
    assert.equal(login.status, 200);
    cookie = cookieFrom(login);
  });

  after(async () => {
    await ctx.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('rejects the seed through the same checks the API uses', () => {
    const parsed = parseHub(seedHub());
    assert.equal(parsed.name, 'TBA');
    assert.equal(parsed.budget.total, 10000);
  });

  it('keeps the hub private until someone signs in or sends the token', async () => {
    const health = await fetch(`${ctx.base}/api/health`);
    assert.equal(health.status, 200);
    const hidden = await fetch(`${ctx.base}/api/hub`);
    assert.equal(hidden.status, 401);
    const body = await hidden.text();
    assert.equal(body.includes('ROB RUN'), false);
    assert.equal(body.includes(PASSPHRASE), false);

    const wrong = await fetch(`${ctx.base}/api/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: 'not-the-phrase' }),
    });
    assert.equal(wrong.status, 401);

    const badToken = await fetch(`${ctx.base}/api/hub`, {
      headers: { Authorization: 'Bearer nope-nope-nope' },
    });
    assert.equal(badToken.status, 401);
  });

  it('seeds the design sheet and the hub', async () => {
    const response = await fetch(`${ctx.base}/api/hub`, { headers: { cookie } });
    assert.equal(response.status, 200);
    const hub = await response.json();
    assert.equal(hub.name, 'TBA');
    assert.deepEqual(hub.workingLabels, ['Reaping Run', 'District Holdout']);
    assert.match(hub.concept, /ROB RUN/);
    assert.match(hub.concept, /rentable templated settlements/i);
    assert.match(hub.concept, /spectator/i);
    assert.match(hub.concept, /sponsor/i);
    assert.match(hub.concept, /capital-assault/i);
    assert.match(hub.hook, /Tributes are drawn/);
    assert.equal(hub.features.need.length, 7);
    assert.match(hub.features.need[0].text, /settlements/);
    assert.match(hub.features.need.map((item) => item.text).join(' '), /Spectator viewing/);
    assert.match(hub.features.love.map((item) => item.text).join(' '), /Sponsor drops/);
    assert.match(hub.features.love.map((item) => item.text).join(' '), /Raid, pillage and capital-assault/);
    assert.match(hub.features.dream.map((item) => item.text).join(' '), /Quarter Quell/);
    assert.equal(hub.philosophy.length, 3);
    assert.equal(hub.questions.length, 10);
    assert.equal(hub.questions.every((question) => question.resolved === false), true);
    assert.match(hub.questions.map((question) => question.text).join(' '), /offline/i);
    assert.match(hub.questions.map((question) => question.text).join(' '), /Godot 4 or Unity/);
    assert.match(hub.questions.map((question) => question.text).join(' '), /industries/);
    assert.match(hub.ipNote, /Cornucopia/);
    assert.equal(hub.scope.cut.some((item) => item.text === 'Vehicles'), true);
    assert.equal(hub.ideas.length, 4);
    assert.equal(hub.ideas[0].tags.includes('multiplayer'), true);
    assert.equal(hub.goals.length, 6);
    assert.equal(hub.goals.every((goal) => goal.status === 'not_started'), true);
    assert.equal(hub.plans.length, 4);
    assert.equal(hub.timeline.items.length, 7);
    assert.deepEqual(hub.timeline.items.slice(0, 6).map((item) => item.title), [
      'Networking and movement',
      'Loot and survival',
      'District, sectors and plots',
      'Arena instance and spectating',
      'Reaping and death reset',
      'Load testing',
    ]);
    assert.equal(hub.timeline.items.at(-1).kind, 'milestone');
    assert.equal(hub.timeline.items.at(-1).title, 'Demo release');
    assert.equal(hub.decisions.length, 12);
    assert.equal(hub.decisions.every((decision) => decision.date === '2026-12-07'), true);
    assert.equal(hub.decisions[0].text, 'Quarter Quell voting moved to the dream tier');
    assert.equal(hub.decisions.find((decision) => decision.text === 'Vehicles').status, 'killed');
    const planned = hub.budget.items.reduce((sum, item) => sum + item.amount, 0);
    assert.equal(hub.budget.total, 10000);
    assert.equal(planned, 6120);
    assert.equal(hub.budget.total - planned, 3880);
    assert.equal(hub.budget.spends.length, 0);
    assert.match(hub.budget.reserveNote, /server hosting/i);
    assert.match(hub.budget.steamNote, /30%/);
    assert.equal(JSON.stringify(hub).includes(PASSPHRASE), false);
    assert.equal(JSON.stringify(hub).includes(TOKEN), false);
  });

  it('updates one section and the whole document with the API token', async () => {
    const headers = {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    };
    const renamed = await fetch(`${ctx.base}/api/hub/name`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ value: 'Night Market', workingLabels: ['Reaping Run'] }),
    });
    assert.equal(renamed.status, 200);
    const afterName = await renamed.json();
    assert.equal(afterName.name, 'Night Market');
    assert.deepEqual(afterName.workingLabels, ['Reaping Run']);

    const featuresResponse = await fetch(`${ctx.base}/api/hub/features`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    const features = await featuresResponse.json();
    features.love.push({ text: 'Future sponsors can fund a living tribute' });
    const savedFeatures = await fetch(`${ctx.base}/api/hub/features`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(features),
    });
    assert.equal(savedFeatures.status, 200);
    const withFeature = await savedFeatures.json();
    assert.equal(
      withFeature.features.love.some((item) => item.text === 'Future sponsors can fund a living tribute'),
      true,
    );

    const badGoal = await fetch(`${ctx.base}/api/hub/goals`, {
      method: 'PUT',
      headers,
      body: JSON.stringify([{ text: 'Ship it', status: 'later' }]),
    });
    assert.equal(badGoal.status, 400);
    const goals = await (await fetch(`${ctx.base}/api/hub/goals`, { headers: { Authorization: `Bearer ${TOKEN}` } })).json();
    assert.equal(goals.some((goal) => goal.text === 'Ship a demo build, not a full release.'), true);

    const budget = afterName.budget;
    budget.spends.push({
      date: '2026-12-08',
      item: 'First month of a small server',
      category: 'Server hosting',
      amount: 40,
      against: 'reserve',
    });
    const savedBudget = await fetch(`${ctx.base}/api/hub/budget`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(budget),
    });
    assert.equal(savedBudget.status, 200);
    const withSpend = await savedBudget.json();
    assert.equal(withSpend.budget.spends.length, 1);
    assert.equal(withSpend.budget.spends[0].amount, 40);
    assert.ok(withSpend.budget.spends[0].id);

    const missing = await fetch(`${ctx.base}/api/hub`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ name: 'Only a name' }),
    });
    assert.equal(missing.status, 400);

    const broken = await fetch(`${ctx.base}/api/hub/name`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: '{nope',
    });
    assert.equal(broken.status, 400);

    const unknown = await fetch(`${ctx.base}/api/hub/nope`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    assert.equal(unknown.status, 404);
  });

  it('keeps edits after a restart and forgets the session on logout', async () => {
    await ctx.close();
    ctx = await listen(dir);
    const headers = { Authorization: `Bearer ${TOKEN}` };
    const hub = await (await fetch(`${ctx.base}/api/hub`, { headers })).json();
    assert.equal(hub.name, 'Night Market');
    assert.equal(hub.budget.spends[0].item, 'First month of a small server');

    const login = await fetch(`${ctx.base}/api/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: PASSPHRASE }),
    });
    const nextCookie = cookieFrom(login);
    const authed = await fetch(`${ctx.base}/api/session`, { headers: { cookie: nextCookie } });
    assert.equal(authed.status, 200);
    const logout = await fetch(`${ctx.base}/api/logout`, { method: 'POST' });
    const cleared = cookieFrom(logout);
    const after = await fetch(`${ctx.base}/api/hub`, { headers: { cookie: cleared } });
    assert.equal(after.status, 401);
  });
});
