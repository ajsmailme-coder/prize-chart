// The app and the whole game are kept on the iPad, so everything opens and plays with no internet.
// Pages: fresh from the network when there is one (4 seconds at most), else the kept copy.
// Everything else (people, animals, music…): straight from the kept copy when it is the right version. offline.json lists the versions.
const PAGE = 'prize-page-2', FILES = 'prize-files-2', ROOT = self.registration.scope;
let list = null, filling = null;
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== PAGE && k !== FILES && /^prize-/.test(k)) await caches.delete(k); await self.clients.claim(); })()); });
const rel = (url) => { const u = new URL(url); return (u.origin + u.pathname).startsWith(ROOT) ? (u.origin + u.pathname).slice(ROOT.length) : null; };
const pageKey = (r) => ROOT + r.replace(/index\.html$/, '');
const fileKey = (r, h) => ROOT + r + '?h=' + h;
async function getList(fresh){
  if (fresh){ try { const r = await fetch(ROOT + 'offline.json', { cache: 'no-store' }); if (r.ok){ await (await caches.open(PAGE)).put(ROOT + 'offline.json', r.clone()); list = await r.json(); } } catch (e) {} }
  if (!list){ const c = await (await caches.open(PAGE)).match(ROOT + 'offline.json'); if (c) list = await c.json(); }
  return list;
}
async function page(req, r){
  const c = await caches.open(PAGE), kept = await c.match(pageKey(r));
  const net = fetch(req).then(async (x) => { if (x && x.ok && !x.redirected) await c.put(pageKey(r), x.clone()); return x; });
  if (!kept) return net;
  net.catch(() => {});
  return Promise.race([net.then((x) => (x && x.ok ? x : kept), () => kept), new Promise((res) => setTimeout(() => res(kept), 4000))]);
}
async function file(req, r){
  const L = await getList(false), h = L && L.files[r], c = await caches.open(FILES);
  if (h){ const k = await c.match(fileKey(r, h)); if (k) return k; }
  try { return await fetch(req); } catch (e) { const any = await c.match(ROOT + r, { ignoreSearch: true }); if (any) return any; throw e; }
}
self.addEventListener('fetch', (e) => {
  const r = rel(e.request.url);
  if (e.request.method !== 'GET' || r == null || e.request.headers.has('range')) return;
  if (r === '' || r.endsWith('/') || r.endsWith('.html')){ e.respondWith(page(e.request, r)); return; }
  if (r === 'offline.json' || r === 'sw.js') return;
  e.respondWith(file(e.request, r));
});
const sha = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join('');
async function tell(m){ for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(m); }
/* Bring everything on to the iPad, two at a time; what is already here is left alone, so it can stop and start. */
async function fill(where){
  const L = await getList(true); if (!L) return;
  const c = await caches.open(FILES), p = await caches.open(PAGE), have = new Set((await c.keys()).map((q) => q.url)), names = Object.keys(L.files), want = names.filter((n) => !have.has(fileKey(n, L.files[n])));
  let left = want.length, ok = true;
  if (!(await p.match(pageKey(where)))){ try { const r = await fetch(ROOT + where, { cache: 'no-store' }); if (r.ok) await p.put(pageKey(where), r); else ok = false; } catch (e) { ok = false; } }
  await tell({ k: 'offline', done: names.length - left, of: names.length, ready: ok && !left });
  const one = async () => { for (let n; (n = want.shift());){
    try { const r = await fetch(ROOT + n, { cache: 'no-cache' }); if (!r.ok) throw 0; const b = await r.arrayBuffer(); if (await sha(b) !== L.files[n]) throw 0;
      await c.put(fileKey(n, L.files[n]), new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } })); left--; } catch (e) { ok = false; }
    await tell({ k: 'offline', done: names.length - left, of: names.length, ready: ok && !left }); } };
  await Promise.all([one(), one()]);
  if (!left){ const good = new Set(names.map((n) => fileKey(n, L.files[n]))); for (const q of await c.keys()) if (!good.has(q.url)) await c.delete(q); }
}
self.addEventListener('message', (e) => { if (!e.data || e.data.k !== 'fill') return; const w = String(e.data.page || ''); if (!/^(friends\/)?$/.test(w)) return; if (!filling) filling = fill(w).catch(() => {}).then(() => { filling = null; }); e.waitUntil(filling); });
