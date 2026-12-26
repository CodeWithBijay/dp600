// One owner, unlocked by a 6-digit PIN. The PIN is only stored as a salted hash.
const { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } = require('crypto');
const { neon } = require('@neondatabase/serverless');
const MAX_BYTES = 500000, DAYS = 30;

const hashPin = (pin, salt) => scryptSync(pin, salt, 32).toString('hex');
const sign = (secret, until) => createHmac('sha256', secret).update(String(until)).digest('hex');
const token = secret => { const until = Date.now() + DAYS * 864e5; return `${until}.${sign(secret, until)}`; };
const valid = (secret, t) => {
  const [until, mac] = String(t).split('.');
  if (!(+until > Date.now()) || !/^[0-9a-f]{64}$/.test(mac || '')) return false;
  return timingSafeEqual(Buffer.from(mac, 'hex'), Buffer.from(sign(secret, until), 'hex'));
};
const weak = pin => /^(\d)\1{5}$/.test(pin) || '01234567890'.includes(pin) || '09876543210'.includes(pin);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!process.env.DATABASE_URL) return res.status(503).json({ error: 'off' });
  try {
    const { action, pin, token: given, data, version } = req.body || {};
    const sql = neon(process.env.DATABASE_URL);
    const owner = async () => (await sql`SELECT secret FROM owner WHERE id = 1`)[0];

    if (action === 'status') return res.status(200).json({ set: !!(await owner()) });

    if (action === 'create' || action === 'unlock') {
      if (typeof pin !== 'string' || !/^\d{6}$/.test(pin)) return res.status(400).json({ error: 'pin' });
      if (action === 'create') {
        if (weak(pin)) return res.status(400).json({ error: 'weak' });
        const salt = randomBytes(16).toString('hex'), secret = randomBytes(32).toString('hex');
        const made = await sql`INSERT INTO owner (id, salt, hash, secret) VALUES (1, ${salt}, ${hashPin(pin, salt)}, ${secret})
          ON CONFLICT DO NOTHING RETURNING id`;
        if (!made.length) return res.status(409).json({ error: 'exists' });
        return res.status(200).json({ token: token(secret) });
      }
      // count the try first, so many requests at once cannot get around the lock
      const [o] = await sql`UPDATE owner SET fails = fails + 1,
          locked_until = CASE WHEN (fails + 1) % 5 = 0
            THEN now() + make_interval(mins => LEAST(60, 15 * ((fails + 1) / 5))) ELSE locked_until END
        WHERE id = 1 AND (locked_until IS NULL OR locked_until < now())
        RETURNING salt, hash, secret, fails`;
      if (!o) return res.status(429).json({ error: 'locked' });
      if (!timingSafeEqual(Buffer.from(hashPin(pin, o.salt), 'hex'), Buffer.from(o.hash, 'hex')))
        return res.status(401).json({ error: 'wrong', left: (5 - (o.fails % 5)) % 5 });
      await sql`UPDATE owner SET fails = 0, locked_until = NULL WHERE id = 1`;
      return res.status(200).json({ token: token(o.secret) });
    }

    // everything below needs a successful PIN first
    const me = await owner();
    if (!me || !valid(me.secret, given)) return res.status(401).json({ error: 'signin' });
    const id = createHash('sha256').update('owner').digest('hex');
    const read = async () => (await sql`SELECT version, data FROM progress WHERE code_hash = ${id}`)[0] || { version: 0, data: {} };
    if (data === undefined) return res.status(200).json(await read());

    const text = JSON.stringify(data);
    if (!data || typeof data !== 'object' || Array.isArray(data) || text.length > MAX_BYTES || !Number.isInteger(version))
      return res.status(400).json({ error: 'data' });
    const rows = version === 0
      ? await sql`INSERT INTO progress (code_hash, data) VALUES (${id}, ${text}::jsonb) ON CONFLICT DO NOTHING RETURNING version`
      : await sql`UPDATE progress SET data = ${text}::jsonb, version = version + 1, updated_at = now()
          WHERE code_hash = ${id} AND version = ${version} RETURNING version`;
    if (rows.length) return res.status(200).json({ version: rows[0].version });
    return res.status(409).json(await read()); // another device saved first: merge and retry
  } catch (e) {
    console.error(e.message);
    return res.status(500).json({ error: 'server' });
  }
};
