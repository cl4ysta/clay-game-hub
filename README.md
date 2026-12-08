# Project hub

A private one-page studio dashboard for Clay's game, Black Draw (working title, subject to change). Clay and the assistant open the same page, edit the same notes, and the changes are stored on the server. The page checks for updates every few seconds.

The writing is seeded from the Dec 7, 2026 design sheet and the project hub notes: name, concept, feature tiers, philosophy, open questions, budget, workflow, plus ideas, goals, plans, a spend ledger, the build timeline, and the decision log.

## Run it on your computer

You need [Node.js 22](https://nodejs.org/) or newer.

```bash
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. With `PORTAL_PASSPHRASE` left blank, the page opens straight into the hub.

Edit `.env` before the first run. The server will not start until `PORTAL_API_TOKEN` is set.

| Variable | Required | What it does |
| --- | --- | --- |
| `PORTAL_PASSPHRASE` | no | Leave unset or empty and anyone with the URL can view and edit. Set 8+ characters to bring the passphrase screen back. |
| `PORTAL_API_TOKEN` | yes | Bearer token for the JSON API. At least 16 characters. |
| `DATABASE_URL` | no | Postgres connection string. When set, the hub does not use a disk. |
| `PORT` | no | Port for `npm start`. Defaults to `3000`. Hosts usually set this. |
| `DATA_DIR` | no | SQLite folder, used only when `DATABASE_URL` is unset. Defaults to `./data`. |

Make a token with:

```bash
node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
```

`npm run dev` is the local site (page on port 5173, API on port 3000). `npm run build` then `npm start` serves the built site and the API together on port 3000.

## Where each part of the design sheet lives

| Design sheet | In the hub |
| --- | --- |
| 1. Name | Overview. Working labels sit under the title. |
| 2. Release plan | Plans, and again at the top of Design sheet. |
| 3. Concept, hook, pillars | Overview. |
| 4–9. Multiplayer, art, loops, world, tribute, death | Design sheet. |
| 10. P0 / P1 / P2 / cut | Design sheet, Scope tiers. |
| 11. Engine, anti-slop, phases | Workflow, Questions, Timeline. |
| 12. Budget | Budget. Planned lines, freelancer estimates, and an actual-spend ledger. |
| 13. Biggest risks | Questions, under the open questions. |
| 14. IP note | Design sheet. |
| 15. Open questions | Questions. Check one off when it is resolved. |
| Feature tiers and build philosophy | Features. |
| Fixed decisions | Decisions, newest first. Seeded 2026-12-07. The no-wipe decision is killed. |
| Wipe schedule | Wipe schedule. ROB RUN's 7-day cycle, marked as an open design choice. |
| Age rating | Content policy. Steam mature notice, what is in, and what is out. |

Ideas can be tagged and promoted into Need, Love, or Dream. Goals have a status: not started, in progress, or done. Timeline phases follow the build order, and Demo release is the milestone.

The budget total starts at $10,000. Planned lines add up to $6,120, so the reserve starts at $3,880 and is for server hosting and paid playtests. Hired freelancer estimates also total $1,950. If that hired total drifts from the Freelancers planned line, the page warns you. Left of the total is the whole budget minus every spend. Left of the reserve subtracts only the rows marked **Against: Reserve**.

## Keep the notes

With `DATABASE_URL` set, the hub lives in Postgres and does not need a disk. Without it, everything is one SQLite file: `DATA_DIR/hub.sqlite`. The first launch of an empty database fills it from the seed. Later launches keep your edits.

Copy the data folder, or dump the Postgres database, when you want a backup. Run a single copy of the server.

Setting `PORTAL_PASSPHRASE` signs the page. Clearing it opens the page to anyone with the URL. The API token is still required for `Authorization: Bearer`.

## Put it on the internet

This environment cannot sign in to Render, so there is no public URL yet. `render.yaml` is a starter web service plus a starter Postgres database. There is no disk. The hub row is one JSONB document. The first empty database is seeded on startup. Leave `PORTAL_PASSPHRASE` unset and the page has no passphrase screen. `/api/health` does not touch the database.

Render runs:

- Node `22` (`NODE_VERSION=22`, and `engines.node` is `>=22`)
- Build: `npm install && npm run build`
- Start: `npm start`
- Env: `NODE_ENV=production`, `DATABASE_URL` from the Postgres instance, `PORTAL_API_TOKEN`. `PORT` is set by Render. Do not set `PORTAL_PASSPHRASE` unless you want the gate back.

### Render

1. Put this project on a Git URL Render can clone without your Origin login. A private Origin URL is not that. A GitHub repo connected to Render is.
2. In Render, choose **New** → **Blueprint** and select that repo. It reads `render.yaml`.
3. When it asks, set `PORTAL_API_TOKEN`. Leave `PORTAL_PASSPHRASE` unset.
4. Deploy. Open the `onrender.com` URL.

### Railway

1. Push the project to GitHub.
2. Create a project on [railway.com](https://railway.com) and deploy that repo. Railway will run `npm run build` and `npm start` from Node 22.
3. Add a Postgres database and set `DATABASE_URL` to its connection string.
4. Set `NODE_ENV=production` and `PORTAL_API_TOKEN`. Leave `PORTAL_PASSPHRASE` unset.
5. Open the public URL Railway gives you.

### Docker, anywhere

```bash
docker build -t district-hub .
docker run --rm -p 3000:3000 \
  -e PORTAL_API_TOKEN='your long token' \
  -e DATABASE_URL='postgres://user:pass@host:5432/district_hub' \
  district-hub
```

Open http://localhost:3000. On a server, put HTTPS in front of it (Caddy, or the host's proxy). The login cookie is marked Secure when the request arrives over HTTPS.

## API

Scripts and the assistant call the API with the token. The website uses the passphrase instead, and keeps a cookie for 30 days.

```bash
curl -s https://YOUR-URL/api/hub \
  -H "Authorization: Bearer $PORTAL_API_TOKEN"
```

Send `Content-Type: application/json` on every PUT. A bad call returns `{ "error": "..." }` and does not change the saved hub.

| Method | Path | Auth | What it does |
| --- | --- | --- | --- |
| `GET` | `/api/health` | none | `{ "ok": true }` for the host's health check. |
| `POST` | `/api/session` | none | Body `{ "passphrase": "..." }`. Sets the browser cookie. |
| `POST` | `/api/logout` | none | Clears the cookie. |
| `GET` | `/api/session` | cookie or token | `{ "ok": true }` when the caller is allowed in. |
| `GET` | `/api/hub` | cookie or token | The whole hub. |
| `PUT` | `/api/hub` | cookie or token | Replace the whole hub. Every key listed below is required. |
| `GET` | `/api/hub/:section` | cookie or token | One section, in the same shape you PUT back. |
| `PUT` | `/api/hub/:section` | cookie or token | Replace that section. The response is the whole hub. |

Wrong passphrase, eight times in ten minutes from the same address, returns `429`.

### Whole document

`GET /api/hub` returns:

`name`, `workingLabels`, `concept`, `hook`, `pillars`, `features`, `philosophy`, `multiplayer`, `art`, `loops`, `world`, `tribute`, `death`, `scope`, `questions`, `risks`, `ipNote`, `budget`, `workflow`, `ideas`, `goals`, `plans`, `timeline`, `decisions`, `wipes`, `contentPolicy`, `updatedAt`.

`PUT /api/hub` takes that object. `updatedAt` is ignored and set by the server. The safe pattern is: GET, change, PUT the full object back.

### Sections

Array sections are a JSON array. Object sections are a JSON object. Item `id` values are optional. If you send one that matches `^[A-Za-z0-9_-]{1,40}$` and is unique in that list, it is kept. Otherwise the server assigns one. Keep ids when you can, so rows do not get new identities.

| Section | PUT body |
| --- | --- |
| `name` | `{ "value": "Black Draw", "workingLabels": [], "shortlist": { "...": "see seed" } }` |
| `concept` | `{ "value": "...", "hook": "...", "pillars": [{ "id": "pillar-base", "text": "..." }] }` |
| `features` | `{ "need": [], "love": [], "dream": [] }` |
| `philosophy` | `[{ "text": "..." }]` |
| `multiplayer`, `art`, `world`, `tribute`, `death`, `risks`, `plans` | `[{ "text": "..." }]` |
| `loops` | `{ "moment": "...", "session": "...", "cycle": "..." }` |
| `scope` | `{ "p0": [], "p1": [], "p2": [], "cut": [] }` |
| `questions` | `[{ "text": "...", "resolved": false }]` |
| `ip` | `{ "value": "..." }` |
| `ideas` | `[{ "text": "...", "tags": ["ai"], "promotedTier": null, "createdAt": "2026-12-07" }]` |
| `goals` | `[{ "text": "...", "status": "not_started" }]` |
| `budget` | `{ "total": 10000, "items": [], "reserveNote": "...", "steamNote": "...", "spends": [], "freelancers": [], "hirePhases": [] }` |
| `freelancers` | `{ "freelancers": [{ "role": "...", "kind": "hire", "why": "...", "cost": 600, "phase": "Phase 1." }], "hirePhases": [{ "title": "Phase 1", "detail": "...", "amount": 600 }] }` |
| `wipes` | `{ "model": "...", "openings": "...", "wiped": "...", "kept": "...", "designChoice": "...", "timers": "...", "source": "https://...", "sourceChecked": "2026-11-13" }` |
| `contentPolicy` | `{ "approach": "...", "included": [], "excluded": [], "gamblingNote": "...", "source": "https://store.steampowered.com/app/4262460/", "sourceChecked": "2026-12-07" }` |
| `workflow` | `{ "aiHandles": [], "clayHandles": [], "antiSlop": [], "buildOrder": [], "note": "..." }` |
| `timeline` | `{ "note": "...", "items": [{ "title": "...", "detail": "...", "targetDate": "", "status": "not_started", "kind": "phase" }] }` |
| `decisions` | `[{ "date": "2026-12-07", "text": "...", "status": "chosen", "reason": "...", "seq": 13 }]` |

`promotedTier` is `need`, `love`, `dream`, or `null`. A freelancer `kind` is `hire`, `ai`, or `later`. Goal and timeline `status` is `not_started`, `in_progress`, or `done`. Timeline `kind` is `phase` or `milestone`. Decision `status` is `chosen` or `killed`. A spend row is `{ "date", "item", "category", "amount", "against" }` and `against` is `reserve` or `planned`. Dates are `YYYY-MM-DD` or `""`.

Decisions are returned newest first (date, then `seq`).

### Examples

Rename the game:

```bash
curl -s -X PUT https://YOUR-URL/api/hub/name \
  -H "Authorization: Bearer $PORTAL_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"value":"Black Draw","workingLabels":[]}'
```

Read the feature tiers, then write them back:

```bash
curl -s https://YOUR-URL/api/hub/features \
  -H "Authorization: Bearer $PORTAL_API_TOKEN"
```

Log a real payment against the reserve:

```bash
curl -s https://YOUR-URL/api/hub/budget \
  -H "Authorization: Bearer $PORTAL_API_TOKEN" > /tmp/budget.json
```

Add a row to `spends`, keep every other field, and PUT `/tmp/budget.json` back to `/api/hub/budget`.

Add a decision at the top of the log:

```bash
curl -s -X PUT https://YOUR-URL/api/hub/decisions \
  -H "Authorization: Bearer $PORTAL_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '[{"date":"2026-12-08","text":"Engine is still open","status":"chosen","reason":"Waiting on a multiplayer test.","seq":13}]'
```

That example replaces the whole decision list. GET the list first and send the old rows back with the new one.

## Checks

```bash
npm test
npm run typecheck
npm run build
```
