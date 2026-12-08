import { seedRobrunLoop } from './robrunLoopSeed.js';
import { seedRobrunConflict } from './robrunConflictSeed.js';
import { seedHousing } from './housingSeed.js';
import { seedRoadmap } from './roadmapSeed.js';
import { seedNameShortlist } from './nameShortlist.js';
import pg from 'pg';
import { seedHub } from './seed.js';
import { sortDecisions } from './validate.js';

function present(doc) {
  return { ...doc, housing: doc.housing || seedHousing(), roadmap: doc.roadmap || seedRoadmap(), robrunLoop: doc.robrunLoop || seedRobrunLoop(), robrunConflict: doc.robrunConflict || seedRobrunConflict(), nameShortlist: doc.nameShortlist || seedNameShortlist(), decisions: sortDecisions(doc.decisions || []) };
}

const { Pool } = pg;

function sslOption(databaseUrl) {
  if (/@(localhost|127\.0\.0\.1)(:|\/)/.test(databaseUrl)) return false;
  // External Render URLs include render.com and require TLS.
  // Internal URLs are a short host such as dpg-…-a and do not.
  // Honor an explicit sslmode as well, so a copied external string still verifies loosely.
  const external = /render\.com|onrender\.com/.test(databaseUrl);
  const requested = /[?&]sslmode=(require|verify-ca|verify-full|prefer)/.test(databaseUrl);
  if (external || requested) return { rejectUnauthorized: false };
  return false;
}

function asDoc(value) {
  const doc = typeof value === 'string' ? JSON.parse(value) : value;
  return present(doc);
}

export function openPostgres(databaseUrl) {
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: sslOption(databaseUrl),
    max: 3,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 10000,
  });

  let ready = null;

  async function ensure() {
    if (!ready) {
      ready = (async () => {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS hub (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            doc JSONB NOT NULL,
            updated_at TEXT NOT NULL
          );
        `);
        const existing = await pool.query('SELECT id FROM hub WHERE id = 1');
        if (existing.rowCount === 0) {
          const seeded = present(seedHub());
          try {
            await pool.query(
              'INSERT INTO hub (id, doc, updated_at) VALUES (1, $1::jsonb, $2)',
              [JSON.stringify(seeded), seeded.updatedAt],
            );
          } catch (error) {
            if (error.code !== '23505') throw error;
          }
        }
      })().catch((error) => {
        ready = null;
        throw error;
      });
    }
    return ready;
  }

  async function read() {
    await ensure();
    const result = await pool.query('SELECT doc FROM hub WHERE id = 1');
    return asDoc(result.rows[0].doc);
  }

  async function write(doc) {
    await ensure();
    const next = present({ ...doc, updatedAt: new Date().toISOString() });
    await pool.query('UPDATE hub SET doc = $1::jsonb, updated_at = $2 WHERE id = 1', [JSON.stringify(next), next.updatedAt]);
    return next;
  }

  async function update(mutator) {
    await ensure();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await client.query('SELECT doc FROM hub WHERE id = 1 FOR UPDATE');
      const current = asDoc(result.rows[0].doc);
      const next = present({ ...mutator(current), updatedAt: new Date().toISOString() });
      await client.query('UPDATE hub SET doc = $1::jsonb, updated_at = $2 WHERE id = 1', [JSON.stringify(next), next.updatedAt]);
      await client.query('COMMIT');
      return next;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // The connection is already unusable.
      }
      throw error;
    } finally {
      client.release();
    }
  }

  return {
    read,
    write,
    update,
    close: () => pool.end(),
  };
}
