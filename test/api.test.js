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
    assert.equal(parsed.name, 'Black Draw');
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
    assert.equal(hub.name, 'Black Draw');
    assert.deepEqual(hub.workingLabels, []);
    assert.equal(hub.nameShortlist.items.length, 8);
    assert.equal(hub.nameShortlist.items[0].title, 'The Iron Levy');
    const picked = hub.nameShortlist.items.find((item) => item.picked);
    assert.equal(picked.title, 'The Black Draw');
    assert.equal(hub.nameShortlist.status, 'working title, subject to change');
    assert.equal(hub.nameShortlist.termRenames.length, 3);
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
    assert.equal(hub.questions.length, 11);
    const nameQuestion = hub.questions.find((question) => question.id === 'q-name');
    assert.equal(nameQuestion.resolved, true);
    assert.match(nameQuestion.text, /Black Draw/);
    assert.equal(hub.questions.filter((question) => question.id !== 'q-name').every((question) => question.resolved === false), true);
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
    assert.equal(hub.decisions.length, 24);
    assert.equal(hub.decisions.find((decision) => decision.id === 'dec-robrun-loop').date, '2026-12-07');
    assert.equal(hub.robrunLoop.steps.length, 26);
    assert.ok(hub.robrunLoop.steps.every((step) => /^https?:\/\//.test(step.sources) && step.description.length > 20));
    assert.deepEqual([...new Set(hub.robrunLoop.steps.map((step) => step.status))].sort(), ['adapt', 'replace', 'undecided']);
    assert.ok(hub.robrunLoop.steps.filter((step) => step.basis === 'recorded').every((step) => step.status !== 'undecided'));
    assert.ok(hub.robrunLoop.gaps.length >= 5);
    assert.ok(hub.robrunConflict.findings.length >= 10);
    assert.ok(hub.robrunConflict.findings.every((finding) => /^https?:\/\//.test(finding.sources)));
    assert.equal(hub.robrunConflict.sourceChecked, '2026-12-07');
    assert.ok(hub.robrunConflict.capitalAssault.recorded.includes('Named') || /named feature|not mechanically|not as a worked-out/i.test(hub.robrunConflict.capitalAssault.recorded + ' ' + hub.robrunConflict.capitalAssault.verdict));
    assert.equal(hub.robrunConflict.adaptNotes.length, 8);
    assert.ok(hub.robrunConflict.adaptNotes.every((note) => /proposal/i.test(note.proposal)));
    assert.ok(hub.robrunConflict.findings.some((finding) => finding.id === 'f-no-seize' && finding.confidence === 'official'));
    assert.equal(hub.decisions.find((decision) => decision.id === 'dec-housing').date, '2026-12-07');
    assert.equal(hub.housing.clayDistricts.length, 5);
    assert.ok(hub.housing.findings.length >= 10);
    assert.ok(hub.housing.findings.every((finding) => /^https?:\/\//.test(finding.sources)));
    assert.ok(hub.housing.clayRules.some((rule) => rule.basis === 'proposal'));
    assert.equal(hub.roadmap.phases.length, 10);
    assert.equal(hub.roadmap.weekly.length, 40);
    assert.equal(hub.roadmap.phases.reduce((sum, phase) => sum + phase.spend.total, 0), 4890);
    assert.ok(hub.roadmap.research.every((row) => /^https:\/\//.test(row.url)));
    assert.equal(hub.decisions.every((decision) => decision.date === '2026-12-07'), true);
    assert.match(hub.decisions[0].text, /ROB RUN conflict settings documented/);
    assert.equal(hub.decisions.find((decision) => decision.id === 'dec-robrun-conflict').date, '2026-12-07');
    assert.equal(hub.decisions[0].status, 'chosen');
    assert.ok(hub.decisions.some((decision) => decision.id === 'dec-freelance-polish'));
    assert.ok(hub.decisions.some((decision) => decision.id === 'dec-pace'));
    assert.ok(hub.decisions.some((decision) => decision.id === 'dec-name-lock'));
    assert.match(hub.budget.freelancers.find((row) => row.id === 'free-net').why, /Kept for polish only/);
    assert.match(hub.budget.freelancers.find((row) => row.id === 'free-shader').why, /Kept for polish only/);
    assert.match(hub.roadmap.pacing, /Locked at 10 to 12 hours a week/);
    assert.equal(hub.roadmap.risks.some((row) => /confirm or cut/.test(row.text)), false);
    assert.equal(hub.decisions.find((decision) => decision.text === 'Nudity of any kind').status, 'killed');
    assert.equal(hub.decisions.find((decision) => /roulette-style gambling/.test(decision.text)).status, 'chosen');
    assert.match(hub.contentPolicy.approach, /Mature Content Description only/);
    assert.equal(hub.contentPolicy.included.length, 4);
    assert.match(hub.contentPolicy.included.map((item) => item.text).join(' '), /Mild drug references/);
    assert.match(hub.contentPolicy.excluded.map((item) => item.text).join(' '), /partial nudity/);
    assert.match(hub.contentPolicy.gamblingNote, /non-purchasable/);
    assert.equal(JSON.stringify(hub.questions).includes('IARC'), false);
    assert.equal(JSON.stringify(hub.contentPolicy).includes('recommend excluding'), false);
    assert.equal(hub.contentPolicy.source, 'https://store.steampowered.com/app/4262460/');
    assert.equal(hub.contentPolicy.sourceChecked, '2026-12-07');
    assert.equal(hub.decisions.find((decision) => decision.text === 'No server wipes').status, 'killed');
    assert.equal(hub.decisions.find((decision) => decision.text === 'Vehicles').status, 'killed');
    assert.match(hub.wipes.model, /7-day/);
    assert.match(hub.wipes.openings, /8:00 PM ET/);
    assert.match(hub.wipes.wiped, /meta currency/);
    assert.match(hub.wipes.designChoice, /Open design choice/);
    assert.equal(hub.wipes.source, 'https://robrunwiki.org/game/servers-and-wipes/');
    assert.equal(hub.wipes.sourceChecked, '2026-11-13');
    assert.match(hub.questions.map((question) => question.text).join(' '), /survives a wipe/);
    const hired = hub.budget.freelancers.filter((row) => row.kind === 'hire').reduce((sum, row) => sum + row.cost, 0);
    assert.equal(hub.budget.freelancers.length, 7);
    assert.equal(hired, 1950);
    assert.equal(hub.budget.items.find((item) => item.label === 'Freelancers').amount, 1950);
    assert.equal(hub.budget.hirePhases[0].amount, 600);
    assert.equal(hub.budget.hirePhases[1].amount, 1350);
    assert.equal(hub.budget.hirePhases[2].amount, null);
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
    assert.equal(afterName.nameShortlist.items.length, 8, 'omitting shortlist on PUT must keep the existing shortlist');
    const named = await fetch(`${ctx.base}/api/hub/name`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    const nameSection = await named.json();
    assert.equal(nameSection.value, 'Night Market');
    assert.equal(nameSection.shortlist.items.length, 8);
    const shortlisted = await fetch(`${ctx.base}/api/hub/name`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        value: 'Night Market',
        workingLabels: ['Reaping Run'],
        shortlist: {
          drafted: '2026-12-07',
          status: 'Final pick pending Clay',
          note: 'Test note',
          items: [{ id: 'ns-test', title: 'Test Name', rationale: 'A rationale.', conflict: 'No clash found.' }],
          termRenames: [{ id: 'tr-test', from: 'plot', to: 'hex', note: 'Proposal only.' }],
        },
      }),
    });
    assert.equal(shortlisted.status, 200);
    const afterShortlist = await shortlisted.json();
    assert.equal(afterShortlist.nameShortlist.items.length, 1);
    assert.equal(afterShortlist.nameShortlist.items[0].title, 'Test Name');
    // restore the seeded shortlist shape is not required for later assertions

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

describe('open hub', () => {
  it('skips the passphrase and still requires a valid bearer token', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'district-hub-open-'));
    const app = createApp({ dataDir: dir, passphrase: '', apiToken: TOKEN, staticDir: null });
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}`;
    try {
      const health = await fetch(`${base}/api/health`);
      assert.equal(health.status, 200);
      const session = await fetch(`${base}/api/session`);
      assert.equal(session.status, 200);
      assert.equal((await session.json()).open, true);
      const hub = await fetch(`${base}/api/hub`);
      assert.equal(hub.status, 200);
      const bad = await fetch(`${base}/api/hub`, { headers: { Authorization: 'Bearer nope-nope-nope' } });
      assert.equal(bad.status, 401);
      const good = await fetch(`${base}/api/hub/wipes`, { headers: { Authorization: `Bearer ${TOKEN}` } });
      assert.equal(good.status, 200);
      assert.match((await good.json()).model, /7-day/);
    } finally {
      await app.locals.store.close();
      await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
