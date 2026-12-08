import pg from 'pg';
import { seedHub } from './seed.js';
import { sortDecisions } from './validate.js';

function present(doc) {
  return { ...doc, decisions: sortDecisions(doc.decisions || []) };
}

const { Pool } = pg;

function sslOption(databaseUrl) {
  if (/localhost|127\.0\.0\.1/.test(databaseUrl)) return false;
  return { rejectUnauthorized: false };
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
            json TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
        `);
        const existing = await pool.query('SELECT id FROM hub WHERE id = 1');
        if (existing.rowCount === 0) {
          const seeded = present(seedHub());
          try {
            await pool.query(
              'INSERT INTO hub (id, json, updated_at) VALUES (1, $1, $2)',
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
    const result = await pool.query('SELECT json FROM hub WHERE id = 1');
    return present(JSON.parse(result.rows[0].json));
  }

  async function write(doc) {
    await ensure();
    const next = present({ ...doc, updatedAt: new Date().toISOString() });
    await pool.query('UPDATE hub SET json = $1, updated_at = $2 WHERE id = 1', [JSON.stringify(next), next.updatedAt]);
    return next;
  }

  async function update(mutator) {
    await ensure();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await client.query('SELECT json FROM hub WHERE id = 1 FOR UPDATE');
      const current = present(JSON.parse(result.rows[0].json));
      const next = present({ ...mutator(current), updatedAt: new Date().toISOString() });
      await client.query('UPDATE hub SET json = $1, updated_at = $2 WHERE id = 1', [JSON.stringify(next), next.updatedAt]);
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
