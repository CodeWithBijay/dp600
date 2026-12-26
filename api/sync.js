// Saves one progress document per sync code. The database address stays on the server.
const { createHash } = require('crypto');
const { neon } = require('@neondatabase/serverless');
const MAX_BYTES = 500000, MAX_CODES = 30;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!process.env.DATABASE_URL) return res.status(503).json({ error: 'off' });
  try {
    const { code, data, version } = req.body || {};
    if (typeof code !== 'string' || !/^[A-Z2-9]{24}$/.test(code)) return res.status(400).json({ error: 'code' });
    const id = createHash('sha256').update(code).digest('hex');
    const sql = neon(process.env.DATABASE_URL);
    const read = async () => (await sql`SELECT version, data FROM progress WHERE code_hash = ${id}`)[0] || { version: 0, data: {} };
    if (data === undefined) return res.status(200).json(await read());

    const text = JSON.stringify(data);
    if (!data || typeof data !== 'object' || Array.isArray(data) || text.length > MAX_BYTES || !Number.isInteger(version))
      return res.status(400).json({ error: 'data' });
    let rows;
    if (version === 0) {
      rows = await sql`INSERT INTO progress (code_hash, data) SELECT ${id}, ${text}::jsonb
        WHERE (SELECT count(*) FROM progress) < ${MAX_CODES} ON CONFLICT DO NOTHING RETURNING version`;
    } else {
      rows = await sql`UPDATE progress SET data = ${text}::jsonb, version = version + 1, updated_at = now()
        WHERE code_hash = ${id} AND version = ${version} RETURNING version`;
    }
    if (rows.length) return res.status(200).json({ version: rows[0].version });
    const now = await read();
    if (!now.version) return res.status(403).json({ error: 'full' });
    return res.status(409).json(now); // another device saved first: merge and retry
  } catch (e) {
    console.error(e.message);
    return res.status(500).json({ error: 'server' });
  }
};
