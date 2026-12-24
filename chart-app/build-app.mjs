// Builds the family's own app from the chart's page: the same page, told where its database is,
// with its fonts, home-screen icon and offline start bundled in. Usage: node build-app.mjs <api url> <api key> [out dir]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const [url, key, outArg] = process.argv.slice(2);
if (!url || !key) { console.error('usage: node build-app.mjs <api url> <publishable key> [out dir]'); process.exit(1); }
if (/secret|service_role/i.test(key)) { console.error('That looks like a secret key. Only the publishable (anon) key may go in the page.'); process.exit(1); }
const here = path.dirname(new URL(import.meta.url).pathname), chart = path.join(here, '..', 'prize-chart'), out = outArg || path.join(here, 'site');
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
const empty = path.join(here, 'empty-state.json');
fs.writeFileSync(empty, '{"v":1}');
const tmp = path.join(here, '.page.html');
execFileSync('node', [path.join(chart, 'build.js'), empty, tmp], { stdio: 'pipe' });
let html = fs.readFileSync(tmp, 'utf8');
fs.unlinkSync(tmp);
// fonts from our own folder, not from Google
const fonts = [['Grandstander', 500, 'grandstander', 'g500'], ['Grandstander', 700, 'grandstander', 'g700'], ['Grandstander', 900, 'grandstander', 'g900'], ['Andika', 400, 'andika', 'a400'], ['Andika', 700, 'andika', 'a700']];
for (const f of fonts) { const own = path.join(here, 'fonts', f[3] + '.woff2'); fs.copyFileSync(fs.existsSync(own) ? own : path.join(chart, 'test/node_modules/@fontsource', f[2], 'files', `${f[2]}-latin-${f[1]}-normal.woff2`), path.join(out, 'fonts', f[3] + '.woff2')); }      // our own copies first, so the app can be built without installing anything
const before = html.length;
html = html.replace(/<link rel="preconnect"[^>]*>\n?/g, '').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>\n?/g, '');
if (/fonts\.googleapis|fonts\.gstatic/.test(html.slice(0, html.indexOf('</head>')))) throw new Error('the Google font links are still in the head');
const face = fonts.map((f) => `@font-face{font-family:'${f[0]}';font-style:normal;font-weight:${f[1]};font-display:swap;src:url(fonts/${f[3]}.woff2) format('woff2')}`).join('');
const head = [
  '<meta name="robots" content="noindex,nofollow">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Prize chart">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
  '<meta name="theme-color" content="#0A1A5C">',
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="apple-touch-icon" href="icon-180.png">',
  '<link rel="icon" type="image/png" href="icon-192.png">',
  `<style>${face}</style>`,
  `<script>window.CHART_API = ${JSON.stringify(process.env.OPEN_CODE ? { url, key, code: process.env.OPEN_CODE } : { url, key }).replace(/</g, '\\u003c')};</` + 'script>'
].join('\n');
const at = html.indexOf('</head>');            // the first one is the real end of the head; the page's own code mentions it again further down
if (at < 0 || at > 6000) throw new Error('the head was not where it was expected');
html = html.slice(0, at) + head + '\n' + html.slice(at);
fs.writeFileSync(path.join(out, 'index.html'), html);
// The friends' page: the same game, but with no family code in it at all. It only opens the game room, with a link key that runs out.
{
  let fh = html.replace(/<script>window\.CHART_API = [^\n]*<\/script>/, () => `<script>window.CHART_API = ${JSON.stringify({ url, key }).replace(/</g, '\\u003c')};</` + 'script>')
    .replace('<link rel="manifest" href="manifest.webmanifest">', '<link rel="manifest" href="friends.webmanifest">')
    .replace('content="Prize chart">', 'content="Star Island">');
  if (process.env.OPEN_CODE && fh.includes(process.env.OPEN_CODE)) throw new Error('the family code is in the friends page');
  fh = fh.replace('<head>', '<head>\n<base href="../">');
  fs.mkdirSync(path.join(out, 'friends'), { recursive: true });
  fs.writeFileSync(path.join(out, 'friends', 'index.html'), fh);
  fs.writeFileSync(path.join(out, 'friends.webmanifest'), JSON.stringify({ name: 'Star Island', short_name: 'Star Island', start_url: 'friends/', scope: './', display: 'standalone', orientation: 'any', background_color: '#F4F6FC', theme_color: '#0A1A5C',
    icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
}
fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({ name: 'Prize chart', short_name: 'Prize chart', scope: './', display: 'standalone', orientation: 'any', background_color: '#F4F6FC', theme_color: '#0A1A5C',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 1));
fs.writeFileSync(path.join(out, 'sw.js'), `// Keeps the last copy of the app so it still opens with no internet. Fresh from the network whenever there is one.
const KEEP = 'prize-chart-1';
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r && r.ok) { const copy = r.clone(); caches.open(KEEP).then((c) => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./'))));
});
`);
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
fs.mkdirSync(path.join(out, 'vendor'), { recursive: true }); fs.copyFileSync(path.join(chart, 'vendor', 'hd3.js'), path.join(out, 'vendor', 'hd3.js'));      // three.js (MIT), only loaded for the HD worlds
{ const md = path.join(chart, 'models'), mo = path.join(out, 'models'); if (fs.existsSync(md)){ fs.mkdirSync(mo, { recursive: true }); for (const f of ['Pirate_Male', 'Ninja_Female', 'Elf', 'Cowboy_Female', 'Cowboy_Male', 'Soldier_Female', 'Casual_Male', 'Wizard', 'Chef_Female', 'Knight_Male', 'Suit_Male', 'Doctor_Male_Old', 'Doctor_Female_Young', 'Casual3_Female', 'Ninja_Male', 'Worker_Male', 'Pirate_Female', 'Witch', 'Knight_Golden_Female', 'Soldier_Male', 'Wolf', 'Fox', 'Stag', 'Alpaca', 'Horse', 'Cow', 'Donkey', 'Husky', 'ShibaInu', 'Deer', 'Horse_White']) fs.copyFileSync(path.join(md, f + '.glb'), path.join(mo, f + '.glb')); fs.copyFileSync(path.join(md, 'LICENSES.txt'), path.join(mo, 'LICENSES.txt')); } }      // the new look's 3D people (Quaternius, CC0)
{ const mu = path.join(chart, 'music'), mo = path.join(out, 'music'); if (fs.existsSync(mu)){ fs.mkdirSync(mo, { recursive: true }); for (const f of ['star', 'snow', 'mega', 'woods']) fs.copyFileSync(path.join(mu, 'loop-' + f + '.mp3'), path.join(mo, f + '.mp3')); } }      // the game music (vidIQ, royalty-free), looped
fs.mkdirSync(path.join(out, 'sheets'), { recursive: true }); for (const f of fs.readdirSync(path.join(here, 'sheets'))) if (/^(H|E|HW|EW)[1-6]\.pdf$/.test(f)){ fs.copyFileSync(path.join(here, 'sheets', f), path.join(out, 'sheets', f)); execFileSync('pdftoppm', ['-jpeg', '-jpegopt', 'quality=85', '-r', '150', '-singlefile', path.join(here, 'sheets', f), path.join(out, 'sheets', f.replace(/\.pdf$/, ''))]); }      // the printable sheets, and a picture of each for printing from the iPad
for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png']) fs.copyFileSync(path.join(here, 'icons', f), path.join(out, f));      // the home-screen icon, in the sizes iPads and phones ask for
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('app built:', path.join(out, 'index.html'), html.length, 'chars (page was', before + ')');
