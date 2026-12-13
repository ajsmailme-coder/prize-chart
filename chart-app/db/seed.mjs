// Turns the chart as it is on the Claude page into the first rows of the database, and makes the family code.
// Usage: node db/seed.mjs <file with the page's saved chart (the JSON between the snap tags)> [--check]
// Writes seed.sql (safe to run once) and .family-code (the join code: keep it out of the repository).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const here = path.dirname(new URL(import.meta.url).pathname);
const file = process.argv[2];
if (!file) { console.error('usage: node db/seed.mjs <state file> [--check]'); process.exit(1); }
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const pick = (n) => { const abc = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (const b of crypto.randomBytes(n * 2)) { if (b < 248 && s.length < n) s += abc[b % abc.length]; } return s; };
const codeFile = path.join(here, '..', '.family-code');
let code = fs.existsSync(codeFile) ? fs.readFileSync(codeFile, 'utf8').trim() : '';
if (!/^[a-z0-9]{6}-[a-z0-9]{22}$/.test(code)) { code = pick(6) + '-' + pick(22); fs.writeFileSync(codeFile, code + '\n', { mode: 0o600 }); }
const [slug, secret] = code.split('-');
const settings = { harry: { strong: (raw.harry && raw.harry.strong) || [2, 5, 10, 11, 20], facts: (raw.harry && raw.harry.facts) || {} }, effie: { facts: (raw.effie && raw.effie.facts) || {} }, prizes: raw.prizes || [], clubs: raw.clubs || [] };
for (const k of ['harry', 'effie']) if (raw[k] && raw[k].key) settings[k].key = raw[k].key;      // the children's secret pictures (a scrambled child lock) come across as they are
const entries = (raw.log || []).filter((e) => e && e.kind && e.id);
const q = (v) => "'" + String(v).replace(/'/g, "''") + "'";
const sql = `-- First rows for the family's chart. Run once.
insert into public.chart (slug, code_hash, settings)
values (${q(slug)}, ${q(crypto.createHash('sha256').update(secret).digest('hex'))}, ${q(JSON.stringify(settings))}::jsonb)
on conflict (slug) do nothing;
insert into public.entry (chart_id, id, body, by_grownup)
select c.id, e->>'id', e, true from public.chart c, jsonb_array_elements(${q(JSON.stringify(entries))}::jsonb) e where c.slug = ${q(slug)}
on conflict (chart_id, id) do nothing;
`;
fs.writeFileSync(path.join(here, 'seed.sql'), sql);
console.log('seed.sql written:', entries.length, 'diary lines,', settings.prizes.length, 'prizes,', settings.clubs.length, 'activities. Family code saved in .family-code (' + code.length + ' characters, not shown).');
if (process.argv.includes('--check')) {
  const { PGlite } = await import('@electric-sql/pglite');
  const { pgcrypto } = await import('@electric-sql/pglite/contrib/pgcrypto');
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec('create role anon nologin; create role authenticated nologin;');
  await db.exec(fs.readFileSync(path.join(here, 'schema.sql'), 'utf8'));
  await db.exec(sql); await db.exec(sql);                                   // twice: the second run must change nothing
  await db.exec('set role anon');
  const r = (await db.query('select public.chart_open(p_code => $1, p_rev => 0) as r', [code])).rows[0].r;
  const bad = (await db.query('select public.chart_open(p_code => $1, p_rev => 0) as r', [slug + '-' + 'x'.repeat(22)])).rows[0].r;
  const ok = r.ok && r.entries.length === entries.length && r.settings.prizes.length === settings.prizes.length && r.settings.clubs.length === settings.clubs.length && r.pin === false && bad.error === 'bad_code';
  console.log(ok ? 'check passed: the family code opens the seeded chart (' + r.entries.length + ' lines), and a wrong code does not' : 'CHECK FAILED ' + JSON.stringify(r).slice(0, 300));
  process.exit(ok ? 0 : 1);
}
