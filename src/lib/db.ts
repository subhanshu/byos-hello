import { Pool } from 'pg';

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 5000,
    });
  }
  return pool;
}

export async function testConnection(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  const start = Date.now();
  try {
    const client = await getPool().connect();
    await client.query('SELECT 1');
    client.release();
    return { ok: true, latencyMs: Date.now() - start };
  } catch (err) {
    return { ok: false, latencyMs: Date.now() - start, error: String(err) };
  }
}

export async function ensureTable(): Promise<void> {
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS visits (
      id SERIAL PRIMARY KEY,
      visited_at TIMESTAMPTZ DEFAULT NOW(),
      user_agent TEXT
    )
  `);
}

export async function recordVisit(userAgent: string): Promise<void> {
  await ensureTable();
  await getPool().query('INSERT INTO visits (user_agent) VALUES ($1)', [userAgent]);
}

export async function getVisitCount(): Promise<number> {
  await ensureTable();
  const result = await getPool().query('SELECT COUNT(*) AS cnt FROM visits');
  return Number(result.rows[0].cnt);
}
