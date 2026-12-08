import { seedRobrunLoop } from './robrunLoopSeed.js';
import { seedRobrunConflict } from './robrunConflictSeed.js';
import { seedHousing } from './housingSeed.js';
import { seedRoadmap } from './roadmapSeed.js';
import { seedNameShortlist } from './nameShortlist.js';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { seedHub } from './seed.js';
import { sortDecisions } from './validate.js';
import { openPostgres } from './postgres.js';

export function present(doc) {
  return { ...doc, housing: doc.housing || seedHousing(), roadmap: doc.roadmap || seedRoadmap(), robrunLoop: doc.robrunLoop || seedRobrunLoop(), robrunConflict: doc.robrunConflict || seedRobrunConflict(), nameShortlist: doc.nameShortlist || seedNameShortlist(), decisions: sortDecisions(doc.decisions || []) };
}

function openSqlite(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, 'hub.sqlite'));
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 3000;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS hub (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const existing = db.prepare('SELECT json FROM hub WHERE id = 1').get();
  if (!existing) {
    const seeded = present(seedHub());
    db.prepare('INSERT INTO hub (id, json, updated_at) VALUES (1, ?, ?)').run(JSON.stringify(seeded), seeded.updatedAt);
  }

  function read() {
    const row = db.prepare('SELECT json FROM hub WHERE id = 1').get();
    return present(JSON.parse(row.json));
  }

  function write(doc) {
    const next = present({ ...doc, updatedAt: new Date().toISOString() });
    db.prepare('UPDATE hub SET json = ?, updated_at = ? WHERE id = 1').run(JSON.stringify(next), next.updatedAt);
    return next;
  }

  return {
    read: async () => read(),
    write: async (doc) => write(doc),
    update: async (mutator) => write(mutator(read())),
    close: async () => {
      try {
        db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
      } catch {
        // The file is still consistent if the checkpoint cannot run.
      }
      db.close();
    },
  };
}

export function openStore({ dataDir, databaseUrl }) {
  if (databaseUrl) return openPostgres(databaseUrl);
  return openSqlite(dataDir);
}
