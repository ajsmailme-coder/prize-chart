function APP(boot){
  'use strict';
  /* The whole page is rebuilt from this function whenever points are saved: compose() below writes the
     document again from HEAD, CSS, BODY, the saved state and this function's own source. */
  var HEAD = __HEAD__;
  var CSS = __CSS__;
  var BODY = __BODY__;
  var DEF_STRONG = [2, 5, 10, 11, 20];
  var TAIL = '{"tail":"#LOG-' + 'TAIL#"}';
  /* The friends' link (…/?friends): Star Island only, for Harry and Effie's friends far away. No chart, no points, nothing saved but on their own iPad. */
  var FRIEND_MODE = !!boot && typeof window !== 'undefined' && !!window.location && (/(^|[?&#])friends\b/.test(String(window.location.search || '')) || /\/friends\/?$/.test(String(window.location.pathname || '')));

  /* The new look (test, Dec 2026): a low camera behind the player, animated 3D people, long grass, flowers and mist, like Adam's
     picture. Only on a device that opened a link with ?new3d (remembered); ?old3d turns it off again. */
  var NEW3D = false;
  try { (function(){ var q = String(window.location.search || '') + String(window.location.hash || ''), k = 'prizecharts.new3d';
    if (/(^|[?&#])new3d\b/.test(q)) window.localStorage.setItem(k, '1'); else if (/(^|[?&#])old3d\b/.test(q)) window.localStorage.setItem(k, '0');
    NEW3D = window.localStorage.getItem(k) !== '0'; })(); } catch (e) { NEW3D = true; }      /* on for everyone now (Adam, 24 Dec 2026); Classic look in grown-up settings */

  /* ================= dates and small helpers ================= */
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function dayKey(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDay(k){ var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12, 0, 0); }
  function addDays(k, n){ var d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); }
  function weekStart(k){ return addDays(k, -((parseDay(k).getDay() + 6) % 7)); }
  function weekDays(k){ var s = weekStart(k), out = [], i; for (i = 0; i < 7; i++) out.push(addDays(s, i)); return out; }
  function isDay(k){ return typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k); }
  function isNum(n){ return typeof n === 'number' && isFinite(n); }
  function listAnd(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function hash(str){
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, ch;
    for (i = 0; i < str.length; i++){ ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  /* ================= scoring ================= */
  function isPractice(e){ return !!e && (e.kind === 'ttrs' || e.kind === 'skill' || e.kind === 'quick' || e.kind === 'game' || e.kind === 'lesson'); }
  function ttrsScore(f, strong){
    if (f.game !== 'jamming') return { points: 3, parts: [['A TT Rock Stars game', '3']] };
    var base = f.questions / 10, p = base, parts = [[f.questions + ' questions', String(base)]];
    if (f.op !== 'times'){ p = p * 2; parts.push(['Division too, so double it', '× 2']); }
    if ((f.tables || []).some(function(t){ return strong.indexOf(t) < 0; })){ p += 2; parts.push(['A table still being learned', '+ 2']); }
    return { points: p, parts: parts };
  }
  var SKILL_POINTS = { c10: 1, c5: 1, c2: 1, dbl: 1, grp: 1, bond: 1, hlf: 2, shr: 2, app: 2 };
  function quickScore(right){ return right >= 4 ? 2 : 1; }
  /* Lesson sheets: the printed sheets that Claude leads. The code in the corner (H1, E3) banks 3 points, once for each sheet. */
  var LESSONS = { H1: 'Elf boxes: meet the 3s', H2: 'Fair shares: dividing by 3', H3: 'Reindeer legs: meet the 4s', H4: 'Sleigh teams: dividing by 4', H5: 'Workshop mix-up',
    E1: 'Presents in tens', E2: 'Pairs of mittens', E3: 'Star points', E4: 'Doubles and halves', E5: 'Fair shares for the elves' };
  var LESSON_POINTS = 3;
  function sheetOf(e){ return String(e && e.sheet != null ? e.sheet : '').toUpperCase().replace(/[^0-9A-Z]/g, ''); }
  function lessonCode(text){
    var m = /^\s*([HE])\s*-?\s*0*([1-9]\d?)\s*$/i.exec(String(text == null ? '' : text)), sheet;
    if (!m) return null;
    sheet = m[1].toUpperCase() + m[2];
    return { sheet: sheet, kid: sheet.charAt(0) === 'H' ? 'harry' : 'effie', label: LESSONS[sheet] || '' };
  }
  function lessonEntryFields(l, state, todayKey){
    var f;
    if (!l) return { why: 'bad' };
    if ((state.log || []).some(function(e){ return e.kind === 'lesson' && e.kid === l.kid && sheetOf(e) === l.sheet; })) return { why: 'sheet', sheet: l.sheet, kid: l.kid };
    f = { kind: 'lesson', points: LESSON_POINTS, sheet: l.sheet };
    if (l.label) f.label = l.label;
    return { ok: true, lesson: true, kid: l.kid, day: todayKey, fields: f, score: { points: LESSON_POINTS, parts: [['A lesson sheet', String(LESSON_POINTS)]] }, capped: false };
  }

  /* ================= the voice ================= */
  /* Signed in to Claude, the chart speaks in a Claude voice. A screen that is not signed in, like the children's iPads, can only
     use a voice that lives on the device. This scores those: British first, a downloaded Premium or Enhanced voice above the
     plain one, and the novelty and robot voices last. */
  function voiceScore(v){
    var lang = String((v && v.lang) || '').replace('_', '-').toLowerCase(), name = String((v && v.name) || ''), s;
    if (lang === 'en-gb') s = 40; else if (lang === 'en' || lang.indexOf('en-') === 0) s = 10; else return -1;
    if (/premium/i.test(name)) s += 30; else if (/enhanced/i.test(name)) s += 20; else if (/natural|neural/i.test(name)) s += 15;
    if (/^(Daniel|Serena|Kate|Stephanie|Martha|Arthur|Oliver|Sonia|Libby|Google UK English)/i.test(name)) s += 4;
    if (/^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph)\b/i.test(name)) s -= 30;
    return s;
  }
  /* The voice to ask for by name, or null to leave the choice to the device. Only a clearly better British voice is asked for. */
  function bestVoice(list){
    var best = null, top = -1, i, s;
    for (i = 0; list && i < list.length; i++){ s = voiceScore(list[i]); if (s > top){ top = s; best = list[i]; } }
    return top >= 55 ? best : null;
  }

  /* ================= secret pictures: a child's own way in ================= */
  /* Three pictures in order, kept in the page only as a salted hash. Like the grown-up PIN this is a child lock:
     it keeps a brother or sister out, not somebody who can read the page's code. */
  var PICS = ['🦁', '🐶', '🐱', '🦄', '⚽', '🚀', '🍕', '🍦', '🌈', '⭐', '🚗', '🎈'];
  var PIC_NAMES = ['Lion', 'Dog', 'Cat', 'Unicorn', 'Football', 'Rocket', 'Pizza', 'Ice cream', 'Rainbow', 'Star', 'Car', 'Balloon'];
  function seqOk(seq){ return Array.isArray(seq) && seq.length === 3 && seq.every(function(n){ return typeof n === 'number' && n === Math.floor(n) && n >= 0 && n < PICS.length; }); }
  function keyHash(kid, salt, seq){ return hash('key|' + kid + '|' + salt + '|' + seq.join('.')); }
  function makeKey(kid, salt, seq){ return (seqOk(seq) && salt) ? { salt: String(salt), hash: keyHash(kid, String(salt), seq) } : null; }
  function normKey(k){
    if (!(k && typeof k === 'object' && typeof k.salt === 'string' && typeof k.hash === 'string' && k.salt && k.hash)) return null;
    var o = { salt: k.salt, hash: k.hash };
    if (k.num >= 4 && k.num <= 6 && k.num === Math.floor(k.num)) o.num = k.num;     /* a number code (4 to 6 numbers) instead of pictures */
    return o;
  }
  /* A child's number code, kept the same way as the pictures: the numbers 0-9 in order, salted and hashed. */
  function numSeq(code){ return /^[0-9]{4,6}$/.test(String(code)) ? String(code).split('').map(Number) : null; }
  function makeNumKey(kid, salt, code){ var q = numSeq(code), k = q && salt ? { salt: String(salt), hash: keyHash(kid, String(salt), q), num: q.length } : null; return k; }
  function keyLen(k){ return (k && k.num) || 3; }
  function keyOf(state, kid){ return (state && state[kid] && state[kid].key) || null; }
  function keyOk(state, kid, seq){
    var k = keyOf(state, kid);
    if (!k) return false;
    if (k.num) return Array.isArray(seq) && seq.length === k.num && seq.every(function(n){ return n >= 0 && n <= 9 && n === Math.floor(n); }) && keyHash(kid, k.salt, seq) === k.hash;
    return seqOk(seq) && keyHash(kid, k.salt, seq) === k.hash;
  }
  /* What a screen keeps once the right pictures have gone in. It changes when the pictures change, so every screen has to log in again. */
  function keyToken(kid, k){ return k ? hash('in|' + kid + '|' + k.salt + '|' + k.hash) : ''; }
  function pinToken(pin){ return (pin && pin.hash) ? hash('grown|' + pin.salt + '|' + pin.hash) : ''; }

  /* ================= activities: the clubs and sports of the week ================= */
  /* Each one is a line in the saved state: which child, its name and picture, its days (1 is Monday, 7 is Sunday), its points,
     and "off" while it is on a break. Going to one is a diary entry of kind "club", and it counts once for each day. */
  function dowOf(k){ return (parseDay(k).getDay() + 6) % 7 + 1; }
  function normClub(c, i){
    if (!c || typeof c !== 'object' || (c.kid !== 'harry' && c.kid !== 'effie')) return null;
    var days = [], p = Math.round(+c.points), o, note;
    (Array.isArray(c.days) ? c.days : []).forEach(function(d){ d = Math.round(+d); if (d >= 1 && d <= 7 && days.indexOf(d) < 0) days.push(d); });
    if (!days.length) return null;
    days.sort(function(a, b){ return a - b; });
    o = { id: String(c.id || ('c' + i)), kid: c.kid, name: String(c.name == null ? '' : c.name).trim().slice(0, 40) || 'Activity',
      icon: Array.from(String(c.icon == null ? '' : c.icon).trim()).slice(0, 8).join('') || '🏅', days: days, points: isFinite(p) && p >= 1 ? Math.min(p, 10) : 1 };
    if (c.off){ o.off = true; note = String(c.note == null ? '' : c.note).trim().slice(0, 40); if (note) o.note = note; }
    return o;
  }
  function clubsFor(state, kid){
    return (state.clubs || []).filter(function(c){ return c.kid === kid; }).map(function(c, i){ return [c, i]; })
      .sort(function(a, b){ return a[0].days[0] - b[0].days[0] || a[1] - b[1]; }).map(function(x){ return x[0]; });
  }
  function clubKey(e){ return String(e.club || e.label || e.id) + ' on ' + e.day; }
  /* Every time an activity falls between two days: which activity, which day, and whether it is in the diary yet. */
  function clubSlots(state, kid, entries, from, to){
    var done = {}, out = [], list = clubsFor(state, kid), d, n = 0;
    (entries || []).forEach(function(e){ if (e.kind === 'club') done[clubKey(e)] = 1; });
    function each(c){ if (c.days.indexOf(dowOf(d)) >= 0) out.push({ club: c, day: d, done: !!done[c.id + ' on ' + d], off: !!c.off }); }
    for (d = from; d <= to && n < 60; d = addDays(d, 1), n++) list.forEach(each);
    return out;
  }
  function clubFields(c){ return { kind: 'club', points: c.points, club: c.id, label: c.name, icon: c.icon }; }

  /* ================= asking a grown-up ================= */
  /* A child's own screen can put a line on the chart by itself, but only as a request: it carries wait:true and counts for nothing,
     anywhere, until a grown-up says yes. Then wait comes off and it is a diary line like any other. Saying no takes the line away. */
  function isWait(e){ return !!e && e.wait === true; }
  function reqsFor(state, kid){
    return (state.log || []).filter(function(e){ return isWait(e) && (!kid || e.kid === kid); })
      .sort(function(a, b){ return a.day < b.day ? -1 : a.day > b.day ? 1 : (a.at || 0) - (b.at || 0); });
  }
  /* What a child can say they did away from the screen. Each asks for 1 point, and the grown-up can change that when they say yes.
     Reading and handwriting tick the 6 week plan once they are agreed. */
  var REQS = [
    { id: 'read', icon: '📖', name: 'I read my book', label: 'Read a book' },
    { id: 'write', icon: '✏️', name: 'I did my handwriting', label: 'Handwriting' },
    { id: 'help', icon: '🧹', name: 'I helped at home', label: 'Helped at home' },
    { id: 'kind', icon: '💛', name: 'I was kind', label: 'Was kind to someone' },
    { id: 'other', icon: '⭐', name: 'Something else', label: 'Something else' }
  ];
  function reqById(id){ return REQS.filter(function(r){ return r.id === id; })[0] || null; }
  /* The Christmas holidays: reading is worth double. */
  var HOLS = ['2026-12-19', '2027-01-03'];
  function isHols(day){ return isDay(day) && day >= HOLS[0] && day <= HOLS[1]; }
  function reqFields(id, text, day){
    var r = reqById(id), t;
    if (!r) return null;
    t = id === 'other' ? String(text == null ? '' : text).replace(/\s+/g, ' ').trim().slice(0, 40) : '';
    return { kind: 'bonus', points: id === 'read' && isHols(day) ? 2 : 1, label: t || r.label, req: r.id, wait: true };
  }
  /* Advent: one door a day from 1 to 25 December, each with a little surprise to read and do. */
  var ADVENT = [
    ['⭐', 'Star jump!', 'Do 10 star jumps. Count them out loud!'],
    ['🦌', 'Reindeer fact', 'Reindeer can see light that people cannot see.'],
    ['🔢', 'Count back', 'Count back from 20 to 0 as fast as you can.'],
    ['🎨', 'Draw it', 'Draw a snowman with a funny hat.'],
    ['🐧', 'Penguin walk', 'Walk like a penguin to the door and back.'],
    ['📖', 'Story time', 'Read a page of a book to a grown-up.'],
    ['❄️', 'Snow fact', 'No two snowflakes are the same shape.'],
    ['🤗', 'Kind day', 'Say something kind to someone at home.'],
    ['🧮', 'Double it', 'What is double 5? What is double 10?'],
    ['🎵', 'Sing it', 'Sing Jingle Bells with your best voice.'],
    ['🍪', 'Count the cookies', '3 cookies on a plate, 2 more come. How many now?'],
    ['✏️', 'Neat letters', 'Write your name in your neatest letters.'],
    ['🎄', 'Tree spy', 'Count the baubles on your tree.'],
    ['🦉', 'Owl fact', 'Snowy owls have white feathers to hide in the snow.'],
    ['🏃', 'Race the clock', 'How many hops can you do in 10 seconds?'],
    ['🔤', 'Rhyme time', 'Find a word that rhymes with snow.'],
    ['🧦', 'Sock sort', 'Find 3 pairs of socks that match.'],
    ['🎁', 'Gift idea', 'Think of a present you could make for someone.'],
    ['🐻', 'Polar bear fact', 'Polar bears have black skin under white fur.'],
    ['➗', 'Share it', 'Share 6 sweets between 2 people. How many each?'],
    ['🌟', 'Wish', 'Tell a grown-up your Christmas wish.'],
    ['🕯️', 'Quiet time', 'Sit still and count 20 slow breaths.'],
    ['🎅', 'Santa fact', 'Santa has a long way to go. Can you find the North Pole on a map?'],
    ['🥕', 'Carrot for Rudolph', 'Get a carrot ready for the reindeer!'],
    ['🎉', 'Merry Christmas!', 'Give everyone a big hug!']
  ];
  function adventFor(day){ var m = /^\d{4}-12-(\d\d)$/.exec(day || ''), n = m ? +m[1] : 0; return n >= 1 && n <= 25 ? { n: n, icon: ADVENT[n - 1][0], title: ADVENT[n - 1][1], text: ADVENT[n - 1][2] } : null; }
  /* Which activities to ask a child about: yesterday's, and today's once it is late enough in the day to have been to
     (3 o'clock on a school day, 10 o'clock at the weekend). Left out: ones on a break, ones already in the diary or already asked for,
     and ones this screen has had an answer to. told is that memory: a key for each, holding the time until which not to ask again. */
  function toldKey(kid, what, day){ return kid + '|' + what + '|' + day; }
  function checkIns(state, kid, now, told){
    var d = new Date(now), t = dayKey(d), y = addDays(t, -1), late = d.getHours() >= (dowOf(t) >= 6 ? 10 : 15), have = {};
    (state.log || []).forEach(function(e){ if (e && e.kid === kid && e.kind === 'club') have[clubKey(e)] = 1; });
    return clubSlots(state, kid, [], y, t).filter(function(s){
      return !s.off && !have[s.club.id + ' on ' + s.day] && (s.day === y || late) && !((told || {})[toldKey(kid, 'club:' + s.club.id, s.day)] > now);
    });
  }
  /* A grown-up's yes: the request becomes a real line, with the points they chose, at the time they said yes, so that the child's
     own screen sees it as new and celebrates. Gives back the line, or null when nothing is waiting under that id. */
  function approveReq(state, id, points, now){
    var i, e, p = points == null ? NaN : Math.round(+points);      /* no number given: the points asked for stand */
    for (i = 0; i < state.log.length; i++) if (state.log[i].id === id && isWait(state.log[i])){
      e = clone(state.log[i]);
      delete e.wait;
      if (isFinite(p)) e.points = Math.max(0, Math.min(10, p));
      if (isNum(now)) e.at = now;
      state.log[i] = e;
      return e;
    }
    return null;
  }
  /* A grown-up's no. A line that is not a request is never touched. */
  function refuseReq(state, id){
    var n = state.log.length;
    state.log = state.log.filter(function(e){ return !(e.id === id && isWait(e)); });
    return state.log.length < n;
  }

  /* ================= the saved state, and the page built around it ================= */
  function normPrize(p, i){
    if (!p || typeof p !== 'object' || (p.kid !== 'harry' && p.kid !== 'effie')) return null;
    var cost = Math.round(+p.cost);
    if (!isFinite(cost) || cost < 1) return null;
    var icon = Array.from(String(p.icon == null ? '' : p.icon).trim()).slice(0, 8).join('') || '🎁';
    return { id: String(p.id || ('p' + i)), kid: p.kid, name: String(p.name == null ? '' : p.name).trim().slice(0, 60) || 'Prize', cost: Math.min(cost, 10000), icon: icon };
  }
  function parseState(text){
    var raw = JSON.parse(text);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('The saved chart is not readable');
    var s = { v: 1, at: isNum(raw.at) ? raw.at : 0, pin: { salt: '', hash: '' }, harry: { strong: DEF_STRONG.slice(), facts: {} }, effie: { facts: {} }, prizes: [], clubs: [], log: [] };
    if (raw.pin && typeof raw.pin.salt === 'string' && typeof raw.pin.hash === 'string') s.pin = { salt: raw.pin.salt, hash: raw.pin.hash };
    if (raw.harry && Array.isArray(raw.harry.strong)) s.harry.strong = raw.harry.strong.filter(isNum);
    ['harry', 'effie'].forEach(function(k){
      if (raw[k] && raw[k].facts && typeof raw[k].facts === 'object' && !Array.isArray(raw[k].facts)) s[k].facts = raw[k].facts;
      var key = raw[k] ? normKey(raw[k].key) : null;
      if (key) s[k].key = key;
    });
    if (Array.isArray(raw.prizes)) raw.prizes.forEach(function(p, i){ var n = normPrize(p, i); if (n) s.prizes.push(n); });
    if (Array.isArray(raw.clubs)) raw.clubs.forEach(function(c, i){ var n = normClub(c, i); if (n && !s.clubs.some(function(x){ return x.id === n.id; })) s.clubs.push(n); });
    if (Array.isArray(raw.log)) raw.log.forEach(function(e, i){
      if (!e || typeof e !== 'object' || typeof e.kind !== 'string' || (e.kid !== 'harry' && e.kid !== 'effie') || !isNum(e.points) || !isDay(e.day)) return;
      if (!e.id) e.id = 'e' + i;
      if (!isNum(e.at)) e.at = 0;
      s.log.push(e);
    });
    return s;
  }
  function jsonLine(v){ return JSON.stringify(v).replace(/</g, '\\u003c').split(String.fromCharCode(8232)).join('\\u2028').split(String.fromCharCode(8233)).join('\\u2029'); }
  /* One line per prize, per activity and per diary entry, and a fixed last line, so the chart can be read and added to line by line. */
  function stateText(s){
    var lines = ['{"v":1,', '"at":' + jsonLine(s.at || 0) + ',', '"pin":' + jsonLine(s.pin) + ',', '"harry":' + jsonLine(s.harry) + ',', '"effie":' + jsonLine(s.effie) + ',', '"prizes":['];
    s.prizes.forEach(function(p, i){ lines.push(jsonLine(p) + (i < s.prizes.length - 1 ? ',' : '')); });
    lines.push('],', '"clubs":[');
    (s.clubs || []).forEach(function(c, i){ lines.push(jsonLine(c) + (i < s.clubs.length - 1 ? ',' : '')); });
    lines.push('],', '"log":[');
    s.log.forEach(function(e){ lines.push(jsonLine(e) + ','); });
    lines.push(TAIL, ']}');
    return lines.join('\n');
  }
  function compose(state){
    return '<!DOCTYPE html>\n<html lang="en-GB">\n<head>\n' + HEAD + '\n<style>\n' + CSS + '\n</style>\n</head>\n<body data-kid="harry">\n' +
      '<scr' + 'ipt id="snap" type="application/json">\n' + stateText(state) + '\n</scr' + 'ipt>\n' + BODY + '\n' +
      '<scr' + 'ipt>\n' + APP.toString() + '\nAPP(true);\n</scr' + 'ipt>\n</body>\n</html>\n';
  }

  /* ================= working things out from the diary ================= */
  /* A child's entries, oldest first, plus the 5 point bonus for any week with practice on 4 different days.
     A lesson sheet that is in the diary twice only wins its points the first time, and so does an activity on one day. */
  function entriesFor(state, kid){
    var out = [], weeks = {}, sheets = {};
    (state.log || []).forEach(function(e){
      var sh, cp, key;
      if (!e || e.kid !== kid || isWait(e)) return;      /* a request counts for nothing until a grown-up says yes */
      if (e.kind === 'lesson' || e.kind === 'club'){
        sh = e.kind === 'club' ? 'club ' + clubKey(e) : (sheetOf(e) || ('id ' + e.id));
        if (sheets[sh]){ cp = {}; for (key in e) cp[key] = e[key]; if (cp.points > 0) cp.points = 0; cp.again = true; e = cp; }
        sheets[sh] = 1;
      }
      out.push(e);
      if (isPractice(e)){
        var ws = weekStart(e.day), w = weeks[ws] || (weeks[ws] = {});
        if (w[e.day] == null || (e.at || 0) < w[e.day]) w[e.day] = e.at || 0;
      }
    });
    Object.keys(weeks).forEach(function(ws){
      var days = Object.keys(weeks[ws]).sort();
      if (days.length >= 4) out.push({ id: 'week-' + ws, kid: kid, at: weeks[ws][days[3]] + 1, day: days[3], kind: 'week', points: 5, auto: true });
    });
    out.sort(function(a, b){ return a.day < b.day ? -1 : a.day > b.day ? 1 : (a.at || 0) - (b.at || 0); });
    return capDays(out);
  }
  /* No more than 15 points a day from 15 December 2026 (Adam). Anything over still shows in the diary, but counts as 0. */
  var DAY_CAP = 15, CAP_FROM = '2026-12-15';
  function capDays(list){
    var used = {};
    return list.map(function(e){
      var u, left, cp, k;
      if (!e || !(e.points > 0) || !isDay(e.day) || e.day < CAP_FROM) return e;
      u = used[e.day] || 0; left = Math.max(0, DAY_CAP - u);
      if (e.points <= left){ used[e.day] = u + e.points; return e; }
      cp = {}; for (k in e) cp[k] = e[k]; cp.points = left; cp.capped = e.points - left; used[e.day] = DAY_CAP;
      return cp;
    });
  }
  function pointsToday(kid){ var t = today(), n = 0; entriesFor(STATE, kid).forEach(function(e){ if (e.day === t && e.points > 0) n += e.points; }); return n; }
  function summarise(entries){
    var balance = 0, earned = 0, tables = {}, skills = {}, won = [];
    entries.forEach(function(e){
      balance += e.points;
      if (e.points > 0) earned += e.points;
      if (((e.kind === 'ttrs' && e.game === 'jamming') || e.kind === 'game') && Array.isArray(e.tables)) e.tables.forEach(function(t){
        var s = tables[t] || (tables[t] = { times: 0, divide: 0 });
        if (e.op !== 'divide') s.times++;
        if (e.op !== 'times') s.divide++;
      });
      if (e.kind === 'skill' && e.skill) skills[e.skill] = (skills[e.skill] || 0) + 1;
      if (e.kind === 'game' && Array.isArray(e.skills)) e.skills.forEach(function(s){ skills[s] = (skills[s] || 0) + 1; });
      if (e.kind === 'claim') won.push(e);
    });
    return { balance: balance, earned: earned, tables: tables, skills: skills, won: won };
  }
  function scaleFor(max){ var s = [1, 2, 5, 10, 20, 50, 100], i; for (i = 0; i < s.length; i++) if (max <= s[i] * 10) return s[i]; return Math.ceil(max / 10); }
  function weekView(entries, today){
    var days = weekDays(today), pts = [0, 0, 0, 0, 0, 0, 0], items = [[], [], [], [], [], [], []], prac = {}, bonus = false, total = 0, max = 0;
    entries.forEach(function(e){
      var i = days.indexOf(e.day);
      if (i < 0) return;
      if (e.points > 0){ pts[i] += e.points; items[i].push(e); }
      if (isPractice(e)) prac[e.day] = 1;
      if (e.kind === 'week') bonus = true;
    });
    pts.forEach(function(p){ total += p; if (p > max) max = p; });
    var scale = scaleFor(max);
    return { days: days, pts: pts, items: items, total: total, max: max, scale: scale, rows: Math.max(5, Math.ceil(max / scale)), practiceDays: Object.keys(prac).length, bonus: bonus };
  }

  /* ================= the star board ================= */
  var COLS = { 2: 2, 3: 3, 4: 2, 5: 5, 6: 3, 7: 7, 8: 4, 9: 3, 10: 5, 11: 11, 12: 4 };
  function boardModel(balance, goal, n){
    var have = Math.max(0, Math.floor(balance)), cells = Math.max(have, goal || 0, n * 2), tiles = [], i;
    cells = Math.ceil(cells / n) * n;
    var cap = Math.min(cells, 600 - (600 % n));
    for (i = 0; i < cap; i += n) tiles.push({ from: i, to: i + n, label: i + n });
    return { have: have, cells: cap, n: n, cols: COLS[n] || n, tiles: tiles, groups: Math.floor(have / n), left: have % n };
  }
  function boardSentence(m, kid){
    var have = m.have, n = m.n, g = m.groups, r = m.left, seq = [], i, gs;
    if (!have) return 'No points yet. The first one goes in the first square.';
    if (kid === 'effie'){
      if (!g) return 'Count them: ' + have + '. Not a full group of ' + n + ' yet.';
      for (i = 1; i <= g; i++) seq.push(i * n);
      if (seq.length > 8) seq = seq.slice(0, 3).concat(['…'], seq.slice(-2));
      return 'Count in ' + n + 's: ' + seq.join(', ') + '.' + (r ? ' Then ' + r + ' more makes ' + have + '.' : ' That is ' + have + ' points.');
    }
    if (!g) return have + (have === 1 ? ' point' : ' points') + '. Not a full group of ' + n + ' yet.';
    gs = g + (g === 1 ? ' group of ' : ' groups of ') + n;
    if (!r) return have + ' points makes ' + gs + ' exactly. ' + g + ' × ' + n + ' = ' + have + ' and ' + have + ' ÷ ' + n + ' = ' + g + '.';
    return have + ' points makes ' + gs + ', with ' + r + ' left over. ' + g + ' × ' + n + ' = ' + (g * n) + ', then ' + (g * n) + ' + ' + r + ' = ' + have + '.';
  }
  function graphQuestions(w, kid){
    var names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], act = [], best = [], qs = [], a, b, hi, lo;
    w.pts.forEach(function(p, i){ if (p > 0) act.push({ p: p, i: i }); });
    if (!act.length) return [{ q: 'No points on the graph yet this week. Which day will get the first one?', a: '' }];
    act.forEach(function(x){ if (x.p === w.max) best.push(names[x.i]); });
    qs.push({ q: 'Which day has the most points?', a: best.length === 1 ? best[0] + ', with ' + w.max + '.' : 'It is a tie. ' + listAnd(best) + (best.length === 2 ? ' both have ' : ' all have ') + w.max + '.' });
    b = act[act.length - 1];
    qs.push({ q: 'How many points on ' + names[b.i] + '?', a: String(b.p) });
    if (act.length >= 2){
      a = act[0];
      qs.push({ q: 'How many points on ' + names[a.i] + ' and ' + names[b.i] + ' altogether?', a: a.p + ' + ' + b.p + ' = ' + (a.p + b.p) });
      if (kid !== 'effie' && a.p !== b.p){
        hi = a.p > b.p ? a : b; lo = a.p > b.p ? b : a;
        qs.push({ q: 'How many more points on ' + names[hi.i] + ' than on ' + names[lo.i] + '?', a: hi.p + ' − ' + lo.p + ' = ' + (hi.p - lo.p) });
      }
    }
    if (kid !== 'effie'){
      qs.push({ q: 'How many points this week so far?', a: String(w.total) });
      if (w.scale > 1) qs.push({ q: 'Each square is worth ' + w.scale + ' points. How many points are 3 squares worth?', a: '3 × ' + w.scale + ' = ' + (3 * w.scale) });
    }
    return qs;
  }

  /* ================= both children on one chart ================= */
  /* Two bars for each day on one scale, and questions that read across both. a is Harry's week, b is Effie's. */
  function duoView(a, b){
    var max = Math.max(a.max, b.max), scale = scaleFor(max);
    return { max: max, scale: scale, rows: Math.max(5, Math.ceil(max / scale)), total: a.total + b.total };
  }
  function duoQuestions(a, b, na, nb){
    var names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], qs = [], days = [], top = [], max = Math.max(a.max, b.max), i, d, hi, lo;
    for (i = 0; i < 7; i++){
      if (a.pts[i] > 0 || b.pts[i] > 0) days.push(i);
      if (max > 0 && a.pts[i] === max) top.push(na + ' on ' + names[i]);
      if (max > 0 && b.pts[i] === max) top.push(nb + ' on ' + names[i]);
    }
    if (!days.length) return [{ q: 'No points on the graph yet this week. Who will get the first one?', a: '' }];
    qs.push({ q: 'How many points have ' + na + ' and ' + nb + ' got altogether this week?', a: a.total + ' + ' + b.total + ' = ' + (a.total + b.total) });
    d = days[days.length - 1];
    qs.push({ q: 'How many points did ' + na + ' and ' + nb + ' get altogether on ' + names[d] + '?', a: a.pts[d] + ' + ' + b.pts[d] + ' = ' + (a.pts[d] + b.pts[d]) });
    qs.push({ q: 'Whose bar is the tallest, and on which day?', a: top.length === 1 ? top[0] + ', with ' + max + '.' : 'It is a tie: ' + listAnd(top) + ', with ' + max + ' each.' });
    if (a.total !== b.total){
      hi = a.total > b.total ? [na, a.total] : [nb, b.total]; lo = a.total > b.total ? [nb, b.total] : [na, a.total];
      qs.push({ q: 'How many more points has ' + hi[0] + ' got than ' + lo[0] + ' this week?', a: hi[1] + ' − ' + lo[1] + ' = ' + (hi[1] - lo[1]) });
    } else qs.push({ q: 'Who has more points this week?', a: 'Nobody. It is a tie, with ' + a.total + ' each.' });
    return qs;
  }

  /* ================= the league: both children and eight pretend robot players ================= */
  /* The robots are made up. Their points come from the date alone, so every screen shows the same table with nothing saved.
     Each has a weekly total set near one child's level (four near Harry's last week, four near Effie's) and earns it a bit
     at a time, at its own hour each afternoon. */
  var BOTS = [
    { id: 'tilly', name: 'Turbo Tilly', icon: '🚀', like: 'harry', pace: 1.25 },
    { id: 'sevens', name: 'Captain Sevens', icon: '🦜', like: 'harry', pace: 1.05 },
    { id: 'counts', name: 'Sir Counts-a-Lot', icon: '🧮', like: 'harry', pace: 0.85 },
    { id: 'wobble', name: 'Professor Wobble', icon: '🦉', like: 'harry', pace: 0.6 },
    { id: 'betty', name: 'Beep-Boop Betty', icon: '🤖', like: 'effie', pace: 1.25 },
    { id: 'fizzy', name: 'Fizzy Fives', icon: '🥤', like: 'effie', pace: 1 },
    { id: 'dizzy', name: 'Dizzy Divider', icon: '🌀', like: 'effie', pace: 0.75 },
    { id: 'sprocket', name: 'Sleepy Sprocket', icon: '😴', like: 'effie', pace: 0.45 }
  ];
  function chance(text){ return parseInt(hash(text).slice(-6), 36) % 10000 / 10000; }      /* the same number from 0 to 1 on every screen */
  function botDay(bot, weekKey, i){
    var w = chance('day|' + weekKey + '|' + bot.id + '|' + i), hour = 15 + Math.floor(chance('hour|' + weekKey + '|' + bot.id + '|' + i) * 5);   /* between 3 and 7 in the afternoon */
    return { w: w < 0.22 ? 0 : w, hour: hour, at: parseDay(addDays(weekKey, i)).getTime() + (hour - 12) * 3600000 };
  }
  function botPoints(bot, weekKey, ref, now, from){
    var total = Math.max(1, Math.round(ref * bot.pace * (0.85 + 0.3 * chance('week|' + weekKey + '|' + bot.id)))), sum = 0, got = 0, i, d;
    for (i = 0; i < 7; i++){ d = botDay(bot, weekKey, i); sum += d.w; if (d.at <= now && d.at >= (from || 0)) got += d.w; }     /* nothing from before the chart began */
    if (!sum) return (parseDay(addDays(weekKey, 2)).getTime() + 4 * 3600000 <= now && !from) ? total : 0;
    return Math.round(total * got / sum);
  }
  /* The next robot due to play today, so there is a reason to look again later. */
  function botNext(weekKey, now){
    var t = dayKey(new Date(now)), best = null;
    BOTS.forEach(function(b){
      var i, d;
      for (i = 0; i < 7; i++){ d = botDay(b, weekKey, i); if (d.w && d.at > now && addDays(weekKey, i) === t && (!best || d.at < best.at)) best = { id: b.id, name: b.name, icon: b.icon, hour: d.hour, at: d.at }; }
    });
    return best;
  }
  function ordinal(n){ var t = n % 100, u = n % 10; return n + ((t >= 11 && t <= 13) ? 'th' : u === 1 ? 'st' : u === 2 ? 'nd' : u === 3 ? 'rd' : 'th'); }
  function leagueTable(weekKey, now, pts, refs, from){
    var out = [{ id: 'harry', name: 'Harry', kid: 'harry', pts: pts.harry }, { id: 'effie', name: 'Effie', kid: 'effie', pts: pts.effie }];
    BOTS.forEach(function(b){ out.push({ id: b.id, name: b.name, icon: b.icon, bot: true, pts: botPoints(b, weekKey, refs[b.like], now, from) }); });
    return out.map(function(r, i){ return [r, i]; }).sort(function(a, b){ return b[0].pts - a[0].pts || a[1] - b[1]; }).map(function(x, i){ x[0].place = i + 1; return x[0]; });
  }
  function firstDay(state){ var first = ''; (state.log || []).forEach(function(e){ if (!isWait(e) && isDay(e.day) && (!first || e.day < first)) first = e.day; }); return first; }
  /* The race table for the week starting on ws, as it stands at the time given. How fast the robots go is set by what each child won the week before by practising and going to activities: one-off bonuses are left out, and it is kept within sensible bounds. */
  function weekRace(E, ws, now, from){
    var pts = {}, refs = {};
    function earned(e, wk){ var end = addDays(wk, 6), n = 0; e.forEach(function(x){ if (x.day >= wk && x.day <= end && x.points > 0 && x.kind !== 'bonus') n += x.points; }); return n; }
    ['harry', 'effie'].forEach(function(k){
      var low = k === 'harry' ? 25 : 12, high = k === 'harry' ? 60 : 35;
      pts[k] = weekView(E[k], ws).total; refs[k] = Math.min(high, Math.max(low, earned(E[k], addDays(ws, -7))));
    });
    return leagueTable(ws, now, pts, refs, from);
  }
  /* Every finished week since the chart began, up to the last twelve: the top three, and where each child came. */
  function raceHistory(state, now, E){
    var first = firstDay(state), ws = weekStart(dayKey(new Date(now))), out = [], from, w, rows;
    if (!first) return out;
    E = E || { harry: entriesFor(state, 'harry'), effie: entriesFor(state, 'effie') };
    from = parseDay(first).getTime() - 12 * 3600000;
    function spot(k){ var i; for (i = 0; i < rows.length; i++) if (rows[i].kid === k) return { place: rows[i].place, pts: rows[i].pts }; return { place: rows.length, pts: 0 }; }
    w = weekStart(first);
    if (w < addDays(ws, -84)) w = addDays(ws, -84);
    for (; w < ws; w = addDays(w, 7)){
      rows = weekRace(E, w, parseDay(addDays(w, 6)).getTime() + 12 * 3600000, from);
      out.push({ week: w, top: rows.slice(0, 3).map(function(r){ return { id: r.id, name: r.name, icon: r.icon, kid: r.kid, pts: r.pts }; }), harry: spot('harry'), effie: spot('effie') });
    }
    return out;
  }
  function league(state, now){
    var ws = weekStart(dayKey(new Date(now))), first = firstDay(state), E = { harry: entriesFor(state, 'harry'), effie: entriesFor(state, 'effie') }, hist = raceHistory(state, now, E), lw = hist.length ? hist[hist.length - 1] : null;
    /* The robots start when the chart starts: they win nothing for days before the first line in the diary. */
    return { week: ws, rows: weekRace(E, ws, now, first ? parseDay(first).getTime() - 12 * 3600000 : now + 1), last: lw && lw.week === addDays(ws, -7) ? { harry: lw.harry.place, effie: lw.effie.place } : null, next: botNext(ws, now), history: hist };
  }
  /* Where a child is, and what it takes to move up one place. Level on points, a child goes above a robot. */
  function leagueSpot(lg, kid){
    var me = null, up, i;
    for (i = 0; i < lg.rows.length; i++) if (lg.rows[i].kid === kid) me = lg.rows[i];
    if (!me) return null;
    up = me.place > 1 ? lg.rows[me.place - 2] : null;
    return { place: me.place, pts: me.pts, of: lg.rows.length, up: up ? { name: up.name, need: Math.max(1, up.pts - me.pts + (up.kid ? 1 : 0)) } : null };
  }

  /* ================= Christmas, jokes, and the words the characters say ================= */
  /* The Christmas look runs from 1 December to 5 January. */
  function festive(now){ var d = new Date(now); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 5); }
  /* Sleeps until Christmas Day: 0 on the day itself, -1 when there is nothing to count. */
  function sleeps(now){ var d = new Date(now); return (d.getMonth() === 11 && d.getDate() <= 25) ? 25 - d.getDate() : -1; }
  /* Short jokes in words a 5 and a 7 year old can read. */
  var JOKES = [
    ['What do snowmen eat for breakfast?', 'Snowflakes!'],
    ['What do you call a snowman in summer?', 'A puddle!'],
    ['Why did the snowman look in the bag of carrots?', 'He was picking his nose!'],
    ['What do you get if you cross a snowman and a shark?', 'Frostbite!'],
    ['What do elves learn at school?', 'The elf-abet!'],
    ['What do reindeer say before they tell a joke?', 'This one will sleigh you!'],
    ['What is a penguin’s best dinner?', 'Ice-burg-ers!'],
    ['Why was 6 scared of 7?', 'Because 7 ate 9!'],
    ['What did zero say to eight?', 'Nice belt!'],
    ['What do you call a bear with no teeth?', 'A gummy bear!'],
    ['How does a snowman get to school?', 'By icicle!'],
    ['What falls but never gets hurt?', 'Snow!'],
    ['What do you call an old snowman?', 'Water!'],
    ['Why do birds fly south in winter?', 'It is too far to walk!'],
    ['Where do snowmen keep their money?', 'In a snow bank!'],
    ['What do you call a cat on the beach at Christmas?', 'Sandy Claws!'],
    ['Why did the two 4s skip lunch?', 'They already 8!'],
    ['What did one snowman say to the other?', 'Can you smell carrots?'],
    ['What do you get from a cow at the North Pole?', 'Ice cream!'],
    ['What do you call a train that sneezes?', 'Achoo-choo train!'],
    ['What has hands but cannot clap?', 'A clock!'],
    ['Why did the teddy say no to pudding?', 'He was stuffed!'],
    ['What is brown and sticky?', 'A stick!'],
    ['What do you call a sheep with no legs?', 'A cloud!'],
    ['Why did the robot go to bed?', 'He ran out of power!'],
    ['What goes up when the snow comes down?', 'An umbrella!']
  ];
  /* The characters start on a new joke each day: the date picks the place in the list. */
  function jokeFor(dayK, n){ return JOKES[(parseInt(hash('joke|' + dayK).slice(-5), 36) + (n || 0)) % JOKES.length]; }
  /* How a sum is read out loud. */
  function spoken(t){ return String(t).replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/=/g, ' is ').replace(/\s+/g, ' ').trim(); }
  /* Four answers to tap: the right one and three near misses. Times tables get the answers next door in the table. */
  function snowOptions(q, rnd){
    rnd = rnd || Math.random;
    var n = q.num, m = /^(\d+)x/.exec(q.id || ''), pool = shuffle([n + 1, n - 1, n + 2, n - 2, n + 10, n - 10, n + 5, n - 5, n * 2, n + 3], rnd), out = [n], seen = {}, i, v;
    if (m) pool = shuffle([n + (+m[1]), n - (+m[1])], rnd).concat(pool);
    seen[n] = 1;
    for (i = 0; i < pool.length && out.length < 4; i++){ v = pool[i]; if (v >= 0 && !seen[v]){ seen[v] = 1; out.push(v); } }
    return shuffle(out, rnd);
  }

  /* ================= levels: the more they do, the more their character can wear ================= */
  var LEVELS = [0, 5, 12, 20, 30, 42, 56, 72, 90, 110, 135, 165, 200, 240, 285];      /* points won, ever, to reach each level */
  function levelOf(earned){
    var n = 1, i;
    for (i = 1; i < LEVELS.length; i++) if (earned >= LEVELS[i]) n = i + 1;
    return { n: n, next: n < LEVELS.length ? n + 1 : 0, need: n < LEVELS.length ? LEVELS[n] - earned : 0, part: n < LEVELS.length ? (earned - LEVELS[n - 1]) / (LEVELS[n] - LEVELS[n - 1]) : 1 };
  }
  var SLOTS = ['neck', 'hand', 'pet', 'face', 'hat'];
  /* One new thing to wear at each level, in level order. */
  var ITEMS = [
    { id: 'santa', slot: 'hat', lv: 2, name: 'Santa hat' },
    { id: 'scarf', slot: 'neck', lv: 3, name: 'Scarf' },
    { id: 'shades', slot: 'face', lv: 4, name: 'Sunglasses' },
    { id: 'cane', slot: 'hand', lv: 5, name: 'Candy cane' },
    { id: 'penguin', slot: 'pet', lv: 6, name: 'Penguin' },
    { id: 'bobble', slot: 'hat', lv: 7, name: 'Bobble hat' },
    { id: 'bow', slot: 'neck', lv: 8, name: 'Bow tie' },
    { id: 'wand', slot: 'hand', lv: 9, name: 'Star wand' },
    { id: 'party', slot: 'hat', lv: 10, name: 'Party hat' },
    { id: 'puppy', slot: 'pet', lv: 11, name: 'Puppy' },
    { id: 'specs', slot: 'face', lv: 12, name: 'Pink glasses' },
    { id: 'crown', slot: 'hat', lv: 13, name: 'Crown' },
    { id: 'medal', slot: 'neck', lv: 14, name: 'Gold medal' },
    { id: 'unicorn', slot: 'pet', lv: 15, name: 'Unicorn' }
  ];
  /* What a character has on. For each place on the body: the child's own pick if they have won it, nothing if they took it off, or else the newest thing they have won. */
  function outfit(level, pick){
    var out = {};
    SLOTS.forEach(function(s){
      var mine = pick && typeof pick[s] === 'string' ? pick[s] : null, newest = '', ok = false;
      ITEMS.forEach(function(it){ if (it.slot === s && it.lv <= level){ newest = it.id; if (it.id === mine) ok = true; } });
      out[s] = mine === '' ? '' : ok ? mine : newest;
    });
    return out;
  }
  function itemsAt(from, to){ return ITEMS.filter(function(it){ return it.lv > from && it.lv <= to; }); }

  /* ================= the road to the Snow Giant: places the two of them open together ================= */
  var ROUTE = [
    { id: 'hill', at: 0, name: 'Snowball Hill', icon: '⛄', what: 'Sums', col: '#2f9bff' },
    { id: 'wood', at: 40, name: 'Word Woods', icon: '🌲', what: 'Reading', col: '#0e8560' },
    { id: 'tree', at: 60, name: 'Bauble Tree', icon: '🎄', what: 'Counting', col: '#0fa3b1' },
    { id: 'mix', at: 80, name: 'Mix-up Mountain', icon: '🏔️', what: 'Sums and reading', col: '#7650e0' },
    { id: 'farm', at: 100, name: 'Carrot Farm', icon: '🥕', what: 'Sharing', col: '#ff8a1f' },
    { id: 'giant', at: 120, name: 'The Snow Giant', icon: '☃️', what: 'The final boss', col: '#d9414f' }
  ];
  var PLACES = { hill: 'Snowball Splat', wood: 'Word Woods', tree: 'Bauble Tree', mix: 'Mix-up Mountain', farm: 'Carrot Farm', giant: 'Snow Giant' };
  function earnedBy(state, kid){ return summarise(entriesFor(state, kid)).earned; }
  /* Team points are every point the two of them have ever won, added together. */
  function routeView(team){
    var open = 0, next = null;
    ROUTE.forEach(function(r, i){ if (team >= r.at) open = i + 1; else if (!next) next = r; });
    return { team: team, open: open, next: next, need: next ? next.at - team : 0 };
  }
  /* The family tree: one decoration for every 10 points the two of them win between 1 and 25 December. */
  var TREE_SPOTS = 10;
  function treeView(state, now){
    var d = new Date(now), y = d.getFullYear() - (d.getMonth() === 0 ? 1 : 0), a = y + '-12-01', b = y + '-12-25', n = 0;
    ['harry', 'effie'].forEach(function(k){ entriesFor(state, k).forEach(function(e){ if (e.points > 0 && e.day >= a && e.day <= b) n += e.points; }); });
    return { points: n, got: Math.min(TREE_SPOTS, Math.floor(n / 10)), of: TREE_SPOTS, need: 10 - n % 10, full: n >= TREE_SPOTS * 10 };
  }

  /* ================= reading: words and pictures for Effie, sentences and spellings for Harry ================= */
  var WORDS = [['cat', '🐱'], ['dog', '🐶'], ['pig', '🐷'], ['hen', '🐔'], ['fox', '🦊'], ['sun', '☀️'], ['hat', '🎩'], ['bus', '🚌'], ['bed', '🛏️'], ['bat', '🦇'], ['bee', '🐝'], ['cow', '🐮'],
    ['car', '🚗'], ['egg', '🥚'], ['key', '🔑'], ['box', '📦'], ['fish', '🐟'], ['frog', '🐸'], ['duck', '🦆'], ['ship', '🚢'], ['moon', '🌙'], ['star', '⭐'], ['tree', '🌳'], ['book', '📖'],
    ['ring', '💍'], ['bell', '🔔'], ['drum', '🥁'], ['crab', '🦀'], ['snail', '🐌'], ['train', '🚆'], ['sheep', '🐑'], ['goat', '🐐'], ['boat', '⛵'], ['shell', '🐚'], ['chick', '🐥']];
  /* A sentence with a gap, the word that fits, then three that do not. */
  var GAPS = [
    ['The dog ran ___ the ball.', 'after', 'happy', 'green', 'sleep'],
    ['We ___ to the park on Sunday.', 'went', 'want', 'wet', 'when'],
    ['I ___ my teeth every night.', 'brush', 'bush', 'brick', 'bring'],
    ['The snow is ___ and white.', 'cold', 'gold', 'told', 'hold'],
    ['She has a ___ of water.', 'glass', 'grass', 'class', 'pass'],
    ['Father Christmas comes down the ___.', 'chimney', 'chicken', 'children', 'cheese'],
    ['The children ___ a snowman.', 'made', 'mad', 'maid', 'mud'],
    ['My hands are cold, so I wear ___.', 'gloves', 'globes', 'glues', 'loves'],
    ['The reindeer pull the ___.', 'sleigh', 'sleep', 'slide', 'slow'],
    ['We must ___ for the bus.', 'wait', 'wet', 'what', 'want'],
    ['The cat is ___ the table.', 'under', 'until', 'uncle', 'ugly'],
    ['I can ___ my name.', 'write', 'white', 'right', 'ride'],
    ['There are seven days in a ___.', 'week', 'weak', 'wick', 'work'],
    ['He ate the ___ cake.', 'whole', 'hole', 'hold', 'while'],
    ['I ___ a noise in the night.', 'heard', 'herd', 'hard', 'head'],
    ['It is ___ cold to play out.', 'too', 'two', 'to', 'toe'],
    ['The ___ shines in the day.', 'sun', 'son', 'sum', 'sand'],
    ['The elf wrapped the ___.', 'present', 'pleasant', 'parent', 'person'],
    ['Please ___ the door.', 'close', 'clothes', 'cloud', 'class'],
    ['A baby cat is called a ___.', 'kitten', 'kitchen', 'kite', 'mitten'],
    ['We eat soup with a ___.', 'spoon', 'spin', 'soon', 'moon'],
    ['The opposite of hot is ___.', 'cold', 'warm', 'sun', 'hat'],
    ['Birds can ___ in the sky.', 'fly', 'fry', 'flow', 'flag'],
    ['I was ___ because I won.', 'happy', 'hippo', 'heavy', 'hurry']
  ];
  /* The right spelling first, then three wrong ones. */
  var SPELL = [['because', 'becos', 'becuase', 'becaus'], ['people', 'peeple', 'pepole', 'peopel'], ['could', 'cud', 'coud', 'culd'], ['friend', 'frend', 'freind', 'frenid'], ['school', 'skool', 'shcool', 'scool'],
    ['said', 'sed', 'siad', 'sayed'], ['they', 'thay', 'thei', 'tehy'], ['beautiful', 'bewtiful', 'beutiful', 'beautifull'], ['children', 'childrun', 'chilren', 'childern'], ['water', 'worter', 'watter', 'wotar'],
    ['again', 'agen', 'agian', 'agane'], ['every', 'evry', 'everey', 'evrey'], ['Christmas', 'Crismas', 'Chrismas', 'Christmus'], ['would', 'wud', 'woud', 'wuold'], ['many', 'meny', 'manny', 'menny'],
    ['once', 'wunce', 'onse', 'wonce'], ['who', 'hoo', 'woh', 'whoo'], ['half', 'harf', 'haf', 'hafl'], ['money', 'munny', 'mony', 'monney'], ['busy', 'bizzy', 'buzy', 'bissy']];
  /* n reading questions, each with four things to tap. Effie reads a word and finds its picture, or finds the word for a picture. Harry fills a gap or picks the right spelling. */
  function readGame(kid, n, rnd){
    rnd = rnd || Math.random;
    var out = [], gaps, spells, i, g, s;
    if (kid === 'effie'){
      shuffle(WORDS.slice(), rnd).slice(0, n).forEach(function(w, ix){
        var others = shuffle(WORDS.filter(function(x){ return x[0] !== w[0]; }), rnd).slice(0, 3);
        out.push(ix % 5 < 3
          ? { id: 'rw:' + w[0], read: true, kind: 'pics', show: w[0], say: w[0], opts: shuffle([w[1]].concat(others.map(function(x){ return x[1]; })), rnd), ans: w[1], fix: 'The word is ' + w[0] + '. Tap the ' + w[1] + '.' }
          : { id: 'rp:' + w[0], read: true, kind: 'words', emoji: true, show: w[1], say: 'Find the word ' + w[0] + '.', opts: shuffle([w[0]].concat(others.map(function(x){ return x[0]; })), rnd), ans: w[0], fix: 'The word is ' + w[0] + '. Tap ' + w[0] + '.' });
      });
      return out;
    }
    gaps = shuffle(GAPS.slice(), rnd); spells = shuffle(SPELL.slice(), rnd);
    for (i = 0; i < n; i++){
      if (i % 5 < 3){ g = gaps[i % gaps.length]; out.push({ id: 'rg:' + g[1] + g[0].length, read: true, kind: 'words', long: true, show: g[0], say: g[0].replace('___', 'blank'), opts: shuffle(g.slice(1), rnd), ans: g[1], fix: g[0].replace('___', g[1]) + ' Tap ' + g[1] + '.' }); }
      else { s = spells[i % spells.length]; out.push({ id: 'rs:' + s[0], read: true, kind: 'words', long: true, show: 'Which is spelt right?', say: 'How do you spell ' + s[0] + '?', opts: shuffle(s.slice(), rnd), ans: s[0], fix: 'It is spelt ' + s[0] + '. Tap ' + s[0] + '.' }); }
    }
    return out;
  }
  /* The questions for one player in a team game. Sums get four answers to tap; in the mixed places reading and sums take turns. */
  function teamQuestions(kid, place, tables, rnd){
    rnd = rnd || Math.random;
    var n = kid === 'harry' ? 10 : 5, maths, reads, out = [], i;
    if (place === 'wood') return readGame(kid, n, rnd);
    maths = (kid === 'harry' ? harryGame({ tables: tables, op: 'both', questions: n }, rnd) : effieGame({ skills: [], questions: n }, rnd)).map(function(q){ q.kind = 'nums'; q.opts = snowOptions(q, rnd).map(String); q.ans = String(q.num); return q; });
    if (place === 'hill') return maths;
    reads = readGame(kid, n, rnd);
    for (i = 0; i < n; i++) out.push(i % 2 ? maths[i] : reads[i]);
    return out;
  }
  /* What goes into a team game's code: which place it was, and for Harry which tables. */
  function teamCode(kid, place, right, tables, dom){
    var hands = place === 'tree' || place === 'farm', g = { kid: kid, right: right, day: dom, nonce: 0 };
    if (kid === 'harry'){ g.qsel = 3; g.op = hands ? 3 : place === 'hill' ? 2 : place === 'wood' ? 0 : 1; g.fast = place === 'giant' || place === 'farm'; g.mask = (hands || place === 'wood') ? 0 : (tables || []).reduce(function(m, x){ return m | (1 << (x - 2)); }, 0); }
    else { g.qsel = 0; g.op = (place === 'hill' || place === 'tree') ? 1 : (place === 'wood' || place === 'farm') ? 2 : 3; g.fast = hands || place === 'giant'; g.mask = 255; }
    return g;
  }

  /* ================= hands-on games: counting baubles onto a tree, and sharing carrots between reindeer ================= */
  /* Five rounds for one child. Effie counts to 10 and shares between 2 or 3. Harry makes "lots of" for his times tables and shares between 3, 4, 5 or 6. */
  function handsRounds(kid, place, rnd, learn){
    rnd = rnd || Math.random;
    learn = (learn && learn.length) ? learn : [3, 4];        /* the tables Harry is working on: the 3s, then the 4s */
    var out = [], pool = [];
    if (place === 'tree'){
      if (kid === 'effie') shuffle([3, 4, 5, 6, 7, 8, 9, 10], rnd).slice(0, 5).forEach(function(n){ out.push({ n: n, show: 'Put ' + n + ' baubles on the tree.', yes: 'Yes! ' + n + ' baubles!' }); });
      else {
        learn.forEach(function(t){ var m; for (m = 2; m <= 6; m++) if (m * t <= 24) pool.push([m, t]); });
        if (pool.length < 5) pool = pool.concat([[2, 2], [3, 2], [4, 2], [2, 5], [3, 5], [4, 5]]);
        shuffle(pool, rnd).slice(0, 5).forEach(function(g){ out.push({ n: g[0] * g[1], show: 'Put ' + g[0] + ' lots of ' + g[1] + ' baubles on the tree.', yes: 'Yes! ' + g[0] + ' lots of ' + g[1] + ' is ' + (g[0] * g[1]) + '!' }); });
      }
      return out;
    }
    if (kid === 'effie') pool = [[4, 2], [6, 2], [8, 2], [10, 2], [12, 2], [6, 3], [9, 3]];
    else {
      learn.forEach(function(t){ var m; for (m = 2; m <= 6; m++) if (m * t <= 24) pool.push(t <= 6 ? [m * t, t] : [m * t, m]); });   /* never more than 6 reindeer */
      if (pool.length < 5) pool = pool.concat([[10, 5], [15, 5], [20, 5], [8, 2], [12, 2]]);
    }
    shuffle(pool, rnd).slice(0, 5).forEach(function(g){
      var each = g[0] / g[1];
      out.push({ total: g[0], k: g[1], each: each, show: 'Share ' + g[0] + ' carrots between ' + g[1] + ' reindeer.', yes: kid === 'effie' ? 'Yes! ' + each + ' carrots each!' : 'Yes! ' + g[0] + ' ÷ ' + g[1] + ' = ' + each + '.' });
    });
    return out;
  }
  /* What to say when the count on the tree is wrong. */
  function treeHint(have, need){
    var d = Math.abs(need - have);
    return 'You have ' + have + '. We need ' + need + '. ' + (have < need ? 'Put ' + d + ' more on.' : 'Take ' + d + ' off.');
  }

  /* ================= Snail Trail: tracing letters on the lines ================= */
  /* Each letter is drawn the way it is written: a stroke starts where the pencil starts and goes the way the pencil goes.
     Down the page: 0 is the sky line, 50 is the top of the grass, 100 is the ground line the letters sit on, 140 is as deep as a tail digs.
     A stroke is a list of parts: ['p', x, y, x, y ...] is straight lines, ['a', middle x, middle y, radius x, radius y, from, to] is a curve, in degrees. */
  var GLYPHS = {
    l: { w: 24, s: [[['p', 12, 0, 12, 100]]] },
    i: { w: 24, s: [[['p', 12, 50, 12, 100]], [['p', 12, 30, 12, 34]]] },
    t: { w: 46, s: [[['p', 16, 12, 16, 84], ['a', 30, 84, 14, 16, 180, 50]], [['p', 2, 50, 34, 50]]] },
    u: { w: 58, s: [[['p', 8, 50, 8, 78], ['a', 28, 78, 20, 22, 180, 0], ['p', 48, 78, 48, 50, 48, 100]]] },
    j: { w: 44, s: [[['p', 30, 50, 30, 118], ['a', 14, 118, 16, 22, 0, 140]], [['p', 30, 30, 30, 34]]] },
    y: { w: 58, s: [[['p', 8, 50, 8, 78], ['a', 28, 78, 20, 22, 180, 0], ['p', 48, 78, 48, 50, 48, 118], ['a', 28, 118, 20, 22, 0, 150]]] },
    c: { w: 54, s: [[['a', 27, 75, 23, 25, -40, -320]]] },
    a: { w: 62, s: [[['a', 27, 75, 23, 25, -30, -360], ['p', 50, 75, 50, 50, 50, 100]]] },
    d: { w: 62, s: [[['a', 27, 75, 23, 25, -30, -360], ['p', 50, 75, 50, 0, 50, 100]]] },
    o: { w: 54, s: [[['a', 27, 75, 23, 25, -90, -450]]] },
    g: { w: 62, s: [[['a', 27, 75, 23, 25, -30, -360], ['p', 50, 75, 50, 50, 50, 118], ['a', 28, 118, 22, 22, 0, 150]]] },
    q: { w: 66, s: [[['a', 27, 75, 23, 25, -30, -360], ['p', 50, 75, 50, 50, 50, 140, 60, 128]]] },
    e: { w: 54, s: [[['p', 5, 75, 50, 75], ['a', 27, 75, 23, 25, 0, -320]]] },
    s: { w: 54, s: [[['a', 27, 62.5, 17, 12.5, -30, -270], ['a', 27, 87.5, 18, 12.5, -90, 150]]] },
    f: { w: 46, s: [[['a', 30, 22, 16, 20, -20, -180], ['p', 14, 22, 14, 100]], [['p', 0, 50, 32, 50]]] },
    r: { w: 46, s: [[['p', 10, 50, 10, 100, 10, 69], ['a', 27, 69, 17, 19, 180, 310]]] },
    n: { w: 62, s: [[['p', 10, 50, 10, 100, 10, 70], ['a', 30, 70, 20, 20, 180, 360], ['p', 50, 70, 50, 100]]] },
    m: { w: 86, s: [[['p', 10, 50, 10, 100, 10, 68], ['a', 26, 68, 16, 18, 180, 360], ['p', 42, 68, 42, 100, 42, 68], ['a', 58, 68, 16, 18, 180, 360], ['p', 74, 68, 74, 100]]] },
    h: { w: 62, s: [[['p', 10, 0, 10, 100, 10, 70], ['a', 30, 70, 20, 20, 180, 360], ['p', 50, 70, 50, 100]]] },
    b: { w: 62, s: [[['p', 10, 0, 10, 100, 10, 75], ['a', 31, 75, 21, 25, 180, 480]]] },
    p: { w: 62, s: [[['p', 10, 50, 10, 140, 10, 75], ['a', 31, 75, 21, 25, 180, 480]]] },
    k: { w: 56, s: [[['p', 10, 0, 10, 100]], [['p', 44, 50, 10, 78, 46, 100]]] },
    v: { w: 52, s: [[['p', 4, 50, 26, 100, 48, 50]]] },
    w: { w: 72, s: [[['p', 4, 50, 20, 100, 36, 56, 52, 100, 68, 50]]] },
    x: { w: 52, s: [[['p', 6, 50, 46, 100]], [['p', 46, 50, 6, 100]]] },
    z: { w: 52, s: [[['p', 6, 50, 46, 50, 6, 100, 46, 100]]] },
    '0': { w: 60, s: [[['a', 30, 52, 24, 48, -90, -450]]] },
    '1': { w: 40, s: [[['p', 10, 22, 24, 4, 24, 100]]] },
    '2': { w: 60, s: [[['a', 30, 30, 24, 26, 190, 400], ['p', 48.4, 46.7, 6, 100, 54, 100]]] },
    '3': { w: 58, s: [[['a', 28, 27, 20, 23, 200, 450], ['a', 28, 75, 23, 25, 270, 520]]] },
    '4': { w: 62, s: [[['p', 24, 4, 6, 66, 56, 66]], [['p', 42, 30, 42, 100]]] },
    '5': { w: 60, s: [[['p', 14, 4, 14, 47], ['a', 27, 70, 23, 28, 235, 500]], [['p', 14, 4, 50, 4]]] },
    '6': { w: 60, s: [[['a', 36, 50, 28, 46, -70, -180], ['p', 8, 50, 8, 72], ['a', 30, 72, 22, 26, 180, -180]]] },
    '7': { w: 58, s: [[['p', 6, 4, 52, 4, 22, 100]]] },
    '8': { w: 60, s: [[['a', 30, 27, 19, 23, -40, -270], ['a', 30, 75, 23, 25, -90, 270], ['a', 30, 27, 19, 23, 90, -40]]] },
    '9': { w: 62, s: [[['a', 30, 30, 22, 26, 0, -360], ['p', 52, 30, 52, 100]]] },
    H: { w: 60, s: [[['p', 8, 0, 8, 100]], [['p', 52, 0, 52, 100]], [['p', 8, 50, 52, 50]]] },
    E: { w: 58, s: [[['p', 10, 0, 10, 100]], [['p', 10, 0, 48, 0]], [['p', 10, 50, 42, 50]], [['p', 10, 100, 48, 100]]] }
  };
  var TSTEP = 2.5, TLOOK = 10, TBACK = 8, TCACHE = {};
  /* The points along one stroke, a small even step apart, with every corner kept. */
  function strokePoints(parts){
    var raw = [], out, acc = 0, i, a, b, d, t;
    parts.forEach(function(sg){
      var j, n, a0, a1, u;
      if (sg[0] === 'p'){ for (j = 1; j < sg.length; j += 2) raw.push([sg[j], sg[j + 1], 1]); return; }
      a0 = sg[5] * Math.PI / 180; a1 = sg[6] * Math.PI / 180; n = Math.max(8, Math.ceil(Math.abs(sg[6] - sg[5]) / 5));
      for (j = 0; j <= n; j++){ u = a0 + (a1 - a0) * j / n; raw.push([sg[1] + sg[3] * Math.cos(u), sg[2] + sg[4] * Math.sin(u), (j === 0 || j === n) ? 1 : 0]); }
    });
    out = [raw[0]];
    for (i = 1; i < raw.length; i++){
      a = raw[i - 1]; b = raw[i]; d = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]));
      while (acc + d >= TSTEP){ t = (TSTEP - acc) / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); d = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])); acc = 0; }
      acc += d;
      if (b[2] && acc > 0.6){ out.push(b); acc = 0; }
    }
    if (acc > 0.6 || out.length < 2) out.push(raw[raw.length - 1]);
    return out.map(function(p){ return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]; });
  }
  function trailStrokes(ch){ if (!TCACHE[ch] && GLYPHS[ch]) TCACHE[ch] = GLYPHS[ch].s.map(strokePoints); return TCACHE[ch] || []; }
  /* Which lines a letter lives between. The dot on an i does not make it tall. */
  function glyphZone(ch){
    var lo = 999, hi = -999;
    if (/[0-9]/.test(ch)) return 'num';
    if (/[A-Z]/.test(ch)) return 'cap';
    trailStrokes(ch).forEach(function(st){ if (st.length > 3) st.forEach(function(p){ if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }); });
    return hi > 112 ? 'tail' : lo < 40 ? 'tall' : 'small';
  }
  /* One small move of the finger. k is how far the snail has got along the stroke. Gives the snail's new place, or -1 if the finger has left the trail.
     The snail only looks a little way ahead, so nobody can skip a part of the letter. It looks ahead before it looks back, so where a letter goes
     down a line and back up the same line, the snail keeps going the right way. */
  function trailStep(pts, k, x, y, R){
    var n = pts.length - 1, hi = Math.min(n, k + TLOOK), best = k, bd = Infinity, i, d;
    for (i = k; i <= hi; i++){ d = (pts[i][0] - x) * (pts[i][0] - x) + (pts[i][1] - y) * (pts[i][1] - y); if (d < bd){ bd = d; best = i; } }
    if (bd <= R * R) return (best >= n - 3 && (pts[n][0] - x) * (pts[n][0] - x) + (pts[n][1] - y) * (pts[n][1] - y) <= R * R) ? n : best;      /* close enough to the end counts as the end */
    for (i = Math.max(0, k - TBACK); i < k; i++) if ((pts[i][0] - x) * (pts[i][0] - x) + (pts[i][1] - y) * (pts[i][1] - y) <= R * R) return k;      /* gone back a bit: still on the trail */
    return -1;
  }
  function trailStars(slips){ return slips === 0 ? 3 : slips <= 2 ? 2 : 1; }
  /* What there is to trace. The letter families are the ones taught in Year 1; the words are ones children learn to spell in Year 1 (Effie) and Year 2 (Harry). */
  var TSETS = [
    { id: 'ladder', name: 'Ladder letters', g: 'litujy' },
    { id: 'curly', name: 'Curly letters', g: 'cadogqesf' },
    { id: 'robot', name: 'Robot letters', g: 'rnmhbp' },
    { id: 'zigzag', name: 'Zig-zag letters', g: 'vwxzk' },
    { id: 'numbers', name: 'Numbers', g: '0123456789' },
    { id: 'name', name: 'My name', g: '' },
    { id: 'words', name: 'Words', g: '' }
  ];
  var TWORDS = {
    harry: ['floor', 'child', 'climb', 'every', 'great', 'break', 'after', 'class', 'grass', 'plant', 'could', 'would', 'whole', 'sugar', 'water', 'again', 'money', 'find', 'kind', 'mind', 'most', 'only', 'both', 'cold', 'gold', 'told', 'even', 'fast', 'last', 'past', 'path', 'bath', 'hour', 'move', 'sure', 'many', 'busy', 'half', 'pretty', 'people'],
    effie: ['the', 'was', 'you', 'they', 'said', 'says', 'were', 'here', 'come', 'some', 'love', 'your', 'push', 'pull', 'full', 'once', 'one', 'ask', 'put', 'she', 'his', 'has', 'are', 'our', 'today', 'there', 'where', 'house']
  };
  function trailSet(id){ var i; for (i = 0; i < TSETS.length; i++) if (TSETS[i].id === id) return TSETS[i]; return TSETS[0]; }
  function trailGame(kid, setId, rnd){
    var st = trailSet(setId), word = '', g;
    if (st.id === 'name'){ word = kid === 'effie' ? 'Effie' : 'Harry'; g = word.split(''); }
    else if (st.id === 'words'){ word = pick(TWORDS[kid], rnd); g = word.split(''); }
    else g = shuffle(st.g.split(''), rnd).slice(0, 5);
    return { set: st.id, word: word, g: g.filter(function(c){ return !!GLYPHS[c]; }) };
  }
  /* What goes into a Snail Trail code: which set, how many letters, and how many got 3 stars. */
  function trailCode(kid, setId, n, right, dom){
    return { kid: kid, mask: TSETS.indexOf(trailSet(setId)) | (n << 3), op: 0, qsel: kid === 'harry' ? 3 : 0, right: right, fast: true, day: dom, nonce: 0 };
  }
  function trailDetail(g, d){
    var st = TSETS[g.mask & 7], n = g.mask >> 3;
    if (!st || n < 1 || g.mask > 127 || !(g.right >= 0) || g.right > n || !(g.day >= 1) || g.day > 31) return null;
    d.place = 'trace'; d.set = st.id; d.questions = n; d.fast = false;
    if (g.kid === 'harry'){ d.tables = []; d.op = 'write'; } else d.skills = [];
    return d;
  }

  /* ================= the 6 week plan: a focus and a few missions for each child, each week ================= */
  var PLAN_START = '2026-12-14';
  /* Each mission is a kind, what it is about, and how many times. sprint: games on a times table. div: the same with dividing in them.
     skill: Effie's practice with a grown-up, or her Star Sprint on that one thing. sheet: a lesson sheet. trace: Snail Trail. team: team games.
     read and write are done away from the screen and ticked by a grown-up. Each week also has a set of letters for Snail Trail. */
  var PLAN = {
    harry: [
      { name: 'Meet the 3s', trace: 'ladder', m: [['sprint', 3, 3], ['sheet', 'H1'], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Share by 3', trace: 'curly', m: [['div', 3, 2], ['sheet', 'H2'], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Meet the 4s', trace: 'robot', m: [['sprint', 4, 3], ['sheet', 'H3'], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Share by 4', trace: 'zigzag', m: [['div', 4, 3], ['sheet', 'H4'], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Mix them up', trace: 'numbers', m: [['sprint', [3, 4], 3], ['sheet', 'H5'], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Show what you know', trace: 'words', m: [['div', [3, 4], 3], ['team', 2], ['read', 3], ['trace', 2], ['write', 2]] }
    ],
    effie: [
      { name: 'Count in 10s', trace: 'ladder', m: [['skill', 'c10', 3], ['sheet', 'E1'], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Count in 2s', trace: 'curly', m: [['skill', 'c2', 3], ['sheet', 'E2'], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Count in 5s', trace: 'robot', m: [['skill', 'c5', 3], ['sheet', 'E3'], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Lots of', trace: 'zigzag', m: [['skill', 'grp', 3], ['skill', 'bond', 2], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Doubles and halves', trace: 'numbers', m: [['skill', ['dbl', 'hlf'], 4], ['sheet', 'E4'], ['read', 3], ['trace', 2], ['write', 2]] },
      { name: 'Fair shares', trace: 'words', m: [['skill', 'shr', 3], ['sheet', 'E5'], ['read', 3], ['trace', 2], ['write', 2]] }
    ]
  };
  var PLAN_SKILL = { c10: 'counting in 10s', c2: 'counting in 2s', c5: 'counting in 5s', grp: 'lots of', bond: 'number bonds', dbl: 'doubles', hlf: 'halves', shr: 'sharing' };
  function planList(v){ return Array.isArray(v) ? v : [v]; }
  function planText(m){
    var k = m[0], vs = planList(m[1]);
    return k === 'sprint' ? 'Play games on the ' + listAnd(vs.map(function(t){ return t + 's'; })) : k === 'div' ? 'Play games on the ' + listAnd(vs.map(function(t){ return t + 's'; })) + ' with ÷' : k === 'skill' ? 'Practise ' + listAnd(vs.map(function(s){ return PLAN_SKILL[s] || s; })) : k === 'sheet' ? 'Do sheet ' + m[1] + ' with a grown-up' : k === 'read' ? 'Read your book' : k === 'trace' ? 'Play Snail Trail' : k === 'write' ? 'Do your handwriting on paper' : 'Play team games';
  }
  /* How many times a mission has been done in the week starting on ws. A lesson sheet counts whenever it was done. */
  function planCount(m, entries, ws){
    var end = addDays(ws, 6), n = 0, k = m[0], vs = planList(m[1]);
    function any(list){ return Array.isArray(list) && vs.some(function(v){ return list.indexOf(v) >= 0; }); }
    entries.forEach(function(e){
      var tb = any(e.tables) && (e.kind === 'game' || (e.kind === 'ttrs' && e.game === 'jamming'));
      if (k === 'sheet'){ if (e.kind === 'lesson' && e.sheet === m[1]) n++; return; }
      if (!(e.day >= ws && e.day <= end)) return;
      if (k === 'sprint'){ if (tb) n++; }
      else if (k === 'div'){ if (tb && e.op !== 'times') n++; }
      else if (k === 'skill'){ if ((e.kind === 'skill' && vs.indexOf(e.skill) >= 0) || (e.kind === 'game' && !e.place && Array.isArray(e.skills) && e.skills.length <= 3 && any(e.skills))) n++; }
      else if (k === 'read'){ if (e.kind === 'bonus' && (e.req === 'read' || /\bread/i.test(e.label || ''))) n++; }
      else if (k === 'write'){ if (e.kind === 'bonus' && (e.req === 'write' || /writ/i.test(e.label || ''))) n++; }
      else if (k === 'trace'){ if (e.kind === 'game' && e.place === 'trace') n++; }
      else if (k === 'team'){ if (e.kind === 'game' && (e.snow || e.team)) n++; }
    });
    return n;
  }
  function planView(kid, entries, now){
    var t = dayKey(new Date(now)), cur = -1, weeks = PLAN[kid].map(function(w, i){
      var ws = addDays(PLAN_START, 7 * i), ms = w.m.map(function(m){
        var need = m[0] === 'sheet' ? 1 : m[m.length - 1], have = Math.min(need, planCount(m, entries, ws));
        return { kind: m[0], v: m.length > 2 || m[0] === 'sheet' ? m[1] : m[0] === 'trace' ? w.trace : '', text: planText(m), have: have, need: need, done: have >= need };
      });
      return { n: i + 1, name: w.name, trace: w.trace, start: ws, end: addDays(ws, 6), missions: ms, done: ms.every(function(x){ return x.done; }) };
    });
    weeks.forEach(function(w, i){ if (t >= w.start && t <= w.end) cur = i; });
    return { weeks: weeks, cur: cur, before: t < PLAN_START, after: t > weeks[weeks.length - 1].end, done: weeks.filter(function(w){ return w.done; }).length };
  }

  /* ================= celebrations: what is new on a chart since this screen last looked ================= */
  /* seen is what the screen remembers of a child: the points, the time of the newest diary line, the stickers and the league place.
     With nothing remembered there is nothing to compare, so a first look has no celebration. */
  function partyCards(entries, prizes, stickers, seen, place, more){
    var cards = [], sum = summarise(entries), have = Math.max(0, sum.balance), fresh, lines = [], st = [], top = null, swaps, i;
    if (!seen || !isNum(seen.pts) || !isNum(seen.at) || !Array.isArray(seen.st)) return cards;
    fresh = entries.filter(function(e){ return (e.at || 0) > seen.at; });
    if (have > seen.pts){
      fresh.forEach(function(e){ if (e.points > 0) lines.push(e); });
      cards.push({ type: 'points', n: have - seen.pts, lines: lines.slice(-4).reverse() });
    }
    stickers.forEach(function(x){ if (x.got && seen.st.indexOf(x.id) < 0) st.push(x); });
    for (i = 0; i < st.length && i < 3; i++) cards.push({ type: 'sticker', id: st[i].id, icon: st[i].icon, name: st[i].name, hint: st[i].hint });
    if (st.length > 3) cards.push({ type: 'more', n: st.length - 3 });
    prizes.forEach(function(p){ if (p.cost <= sum.balance && p.cost > seen.pts && (!top || p.cost > top.cost)) top = p; });
    if (top) cards.push({ type: 'prize', id: top.id, icon: top.icon, name: top.name, cost: top.cost });
    swaps = fresh.filter(function(e){ return e.kind === 'claim'; });
    if (swaps.length) cards.push({ type: 'swap', icon: swaps[swaps.length - 1].icon || '🎁', name: swaps[swaps.length - 1].label || 'your prize' });
    if (place && seen.place && seen.place.week === place.week && place.n < seen.place.n) cards.push({ type: 'league', n: place.n, was: seen.place.n });
    if (more){
      if (isNum(seen.lv) && more.lv > seen.lv) cards.push({ type: 'level', n: more.lv, items: itemsAt(seen.lv, more.lv).map(function(it){ return it.name; }) });
      if (isNum(seen.stops) && more.stops > seen.stops) cards.push({ type: 'stop', name: ROUTE[more.stops - 1].name, icon: ROUTE[more.stops - 1].icon });
      if (isNum(seen.tree) && more.tree > seen.tree) cards.push({ type: 'tree', n: more.tree });
      if (more.pod && typeof seen.pod === 'string' && seen.pod !== more.pod.week) cards.unshift({ type: 'podium', week: more.pod.week, place: more.pod.place, top: more.pod.top });
    }
    return cards;
  }

  /* ================= quick-fire questions ================= */
  function pick(arr, rnd){ return arr[Math.floor(rnd() * arr.length)]; }
  function shuffle(arr, rnd){ var i, j, t; for (i = arr.length - 1; i > 0; i--){ j = Math.floor(rnd() * (i + 1)); t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
  function weighted(items, weightOf, rnd){
    var total = 0, ws = items.map(function(it){ var w = Math.max(0, weightOf(it)); total += w; return w; }), r, i;
    if (total <= 0) return pick(items, rnd);
    r = rnd() * total;
    for (i = 0; i < items.length; i++){ r -= ws[i]; if (r < 0) return items[i]; }
    return items[items.length - 1];
  }
  function factStat(stats, id){ var s = stats && stats[id]; return { got: (s && +s.got) || 0, missed: (s && +s.missed) || 0 }; }
  function tableTotals(stats, t){
    var got = 0, missed = 0, b, a, d;
    for (b = 1; b <= 12; b++){ a = factStat(stats, t + 'x' + b); d = factStat(stats, (t * b) + 'd' + t); got += a.got + d.got; missed += a.missed + d.missed; }
    return { got: got, missed: missed };
  }
  function timesQ(t, b, rnd){
    var flip = rnd() < 0.5;
    var show = flip ? t + ' × ' + b : b + ' × ' + t;
    return { id: t + 'x' + b, show: show, say: 'What is ' + (flip ? t + ' times ' + b : b + ' times ' + t) + '?', answer: String(t * b), num: t * b, fix: show + ' = ' + (t * b) };
  }
  function divQ(t, b){ return { id: (t * b) + 'd' + t, show: (t * b) + ' ÷ ' + t, say: 'What is ' + (t * b) + ' divided by ' + t + '?', answer: String(b), num: b, fix: (t * b) + ' ÷ ' + t + ' = ' + b }; }
  /* Two questions from tables he knows, three from ones he is learning. A new table joins once the others are secure. */
  function harryRound(opts, rnd){
    rnd = rnd || Math.random;
    var order = [3, 4, 8, 6, 7, 9, 12, 2, 5, 10, 11], stats = opts.stats || {};
    var strong = (opts.strong || []).slice();
    var learning = (opts.started || []).filter(function(t){ return strong.indexOf(t) < 0; });
    var next = null, i, secure;
    for (i = 0; i < order.length; i++) if (strong.indexOf(order[i]) < 0 && learning.indexOf(order[i]) < 0){ next = order[i]; break; }
    secure = learning.every(function(t){ var x = tableTotals(stats, t); return x.got >= 10 && x.missed * 4 <= x.got; });
    if (next != null && (!learning.length || secure)) learning.push(next);
    if (!learning.length) learning = strong.slice();
    if (!strong.length) strong = learning.slice();
    if (!learning.length){ learning = [2, 5, 10]; strong = [2, 5, 10]; }
    var plan = [['s', 'm'], ['l', 'm'], ['s', 'd'], ['l', 'm'], ['l', rnd() < 0.5 ? 'd' : 'm']], used = {}, out = [];
    plan.forEach(function(step){
      var pool = step[0] === 's' ? strong : learning, q = null, tries, t, bs, b, fresh, cand;
      for (tries = 0; tries < 14 && !q; tries++){
        t = pick(pool, rnd); bs = [];
        for (b = (step[0] === 's' ? 2 : 1); b <= (t > 12 ? 10 : 12); b++) bs.push(b);
        fresh = step[0] === 'l' && (function(x){ return x.got + x.missed < 8; })(tableTotals(stats, t));
        b = weighted(bs, function(m){
          var s = factStat(stats, step[1] === 'm' ? t + 'x' + m : (t * m) + 'd' + t), w = 1;
          if (s.missed > s.got) w += 3;
          if (s.got + s.missed === 0) w += 1;
          if (fresh && (m === 1 || m === 2 || m === 3 || m === 5 || m === 10)) w *= 2;
          if (s.got >= 3 && s.missed === 0) w *= 0.5;
          return w;
        }, rnd);
        cand = step[1] === 'm' ? timesQ(t, b, rnd) : divQ(t, b);
        if (!used[cand.id]){ used[cand.id] = 1; q = cand; }
      }
      if (q) out.push(q);
    });
    for (i = 0; out.length < 5 && i < 60; i++){
      var extra = timesQ(pick([2, 5, 10], rnd), 2 + Math.floor(rnd() * 9), rnd);
      if (!used[extra.id]){ used[extra.id] = 1; out.push(extra); }
    }
    return out;
  }
  function seqQ(type, step, a){
    var s = [a * step, (a + 1) * step, (a + 2) * step];
    return { id: type + '-' + a, show: s.join(', ') + ', ?', say: 'Count in ' + step + 's. ' + s.join(', ') + '. What comes next?', answer: String((a + 3) * step), num: (a + 3) * step, fix: 'Counting in ' + step + 's, ' + ((a + 3) * step) + ' comes next' };
  }
  function effieQ(type, rnd){
    var n, d, k, g;
    if (type === 'c10') return seqQ('c10', 10, 1 + Math.floor(rnd() * 7));
    if (type === 'c5') return seqQ('c5', 5, 1 + Math.floor(rnd() * 7));
    if (type === 'c2') return seqQ('c2', 2, 1 + Math.floor(rnd() * 7));
    if (type === 'dbl'){ n = rnd() < 0.7 ? 1 + Math.floor(rnd() * 5) : 6 + Math.floor(rnd() * 5); return { id: 'dbl-' + n, show: 'Double ' + n, say: 'What is double ' + n + '?', answer: String(n * 2), num: n * 2, fix: 'Double ' + n + ' is ' + (n * 2), pic: { rows: [n, n] } }; }
    if (type === 'hlf'){ n = rnd() < 0.7 ? 1 + Math.floor(rnd() * 5) : 6 + Math.floor(rnd() * 5); return { id: 'hlf-' + (n * 2), show: 'Half of ' + (n * 2), say: 'What is half of ' + (n * 2) + '?', answer: String(n), num: n, fix: 'Half of ' + (n * 2) + ' is ' + n, pic: { rows: [n, n], split: true } }; }
    if (type === 'shr'){
      d = rnd() < 0.6 ? 2 : (rnd() < 0.5 ? 5 : 10); k = 1 + Math.floor(rnd() * (d === 2 ? 6 : 4)); n = d * k;
      return { id: 'shr-' + n + '-' + d, show: 'Share ' + n + ' sweets between ' + d + ' friends', say: 'Share ' + n + ' sweets between ' + d + ' friends. How many does each friend get?', answer: k + ' each', num: k, fix: n + ' shared between ' + d + ' is ' + k + ' each', pic: { grid: [d, n] } };
    }
    if (type === 'grp'){ g = pick([2, 5, 10], rnd); k = 1 + Math.floor(rnd() * 5); return { id: 'grp-' + k + '-' + g, show: k + (k === 1 ? ' group of ' : ' groups of ') + g, say: 'How many is ' + k + (k === 1 ? ' group of ' : ' groups of ') + g + '?', answer: String(k * g), num: k * g, fix: k + (k === 1 ? ' group of ' : ' groups of ') + g + ' is ' + (k * g), pic: { grid: [g, k * g] } }; }
    n = Math.floor(rnd() * 11);
    return { id: 'bond-' + n, show: n + ' and what makes 10?', say: n + ' and what makes 10?', answer: String(10 - n), num: 10 - n, fix: n + ' and ' + (10 - n) + ' makes 10', pic: { frame: n } };
  }
  /* Starts with counting, always has one halving or sharing question, then three other kinds. */
  function effieRound(opts, rnd){
    rnd = rnd || Math.random;
    var stats = (opts && opts.stats) || {}, first = pick(['c10', 'c5', 'c2'], rnd), div = pick(['hlf', 'shr'], rnd);
    var rest = shuffle(['c10', 'c5', 'c2', 'dbl', 'hlf', 'shr', 'grp', 'bond'].filter(function(t){ return t !== first && t !== div; }), rnd).slice(0, 3);
    var types = [first].concat(shuffle([div].concat(rest), rnd)), used = {};
    return types.map(function(type){
      var best = null, i, q, s, score;
      for (i = 0; i < 5; i++){
        q = effieQ(type, rnd);
        if (used[q.id]) continue;
        s = factStat(stats, q.id);
        score = (s.missed > s.got ? 3 : 0) + (s.got + s.missed === 0 ? 1 : 0) - (s.got >= 3 && s.missed === 0 ? 1 : 0) + rnd() * 0.5;
        if (!best || score > best.score) best = { q: q, score: score };
      }
      if (!best) best = { q: effieQ(type, rnd) };
      used[best.q.id] = 1;
      return best.q;
    });
  }

  /* ================= Star Sprint, the practice game on this page ================= */
  var B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var SKILL_BITS = ['c10', 'c5', 'c2', 'dbl', 'hlf', 'shr', 'grp', 'bond'];
  var OPS = ['times', 'divide', 'both'];
  function bin(n, w){ var s = (n >>> 0).toString(2); while (s.length < w) s = '0' + s; return s.slice(-w); }
  function codeCheck(bits){ return parseInt(hash('sprint|' + bits), 36) % 512; }
  /* What a finished game was: which tables or skills, how many questions, how many right first time. */
  function gameDetail(g){
    var d = { kid: g.kid, right: g.right, fast: !!g.fast }, i;
    if (g.kid === 'harry'){
      if (g.qsel === 3 && g.op === 0 && g.fast) return trailDetail(g, d);      /* Snail Trail */
      if (g.qsel === 3 && g.op === 2 && g.fast) return ISLE.detail(g, d);      /* Star Island */
      d.tables = [];
      for (i = 0; i < 11; i++) if (g.mask & (1 << i)) d.tables.push(i + 2);
      d.questions = [10, 20, 30, 10][g.qsel]; d.op = OPS[g.op];
      if (g.qsel === 3){                                  /* a team game: always 10 questions. The place is in the op bits, and the boss in the speed bit. */
        d.snow = true; d.place = g.op === 3 ? (g.fast ? 'farm' : 'tree') : g.fast ? (g.op === 1 ? 'giant' : '') : ['wood', 'mix', 'hill'][g.op]; d.fast = false;
        if (g.op === 3) d.questions = 5;                  /* the hands-on games have 5 rounds */
        if (!d.place || ((d.place === 'wood' || g.op === 3) ? g.mask !== 0 : !d.tables.length)) return null;
        d.op = d.place === 'wood' ? 'read' : g.op === 3 ? 'hands' : 'both';
      } else if (!d.tables.length || !d.questions || !d.op) return null;
    } else if (g.kid === 'effie'){
      if (g.op === 0 && g.fast) return trailDetail(g, d);                       /* Snail Trail */
      if (g.mask >= 1024) return ISLE.detail(g, d);                             /* Star Island */
      d.skills = [];
      for (i = 0; i < 8; i++) if (g.mask & (1 << i)) d.skills.push(SKILL_BITS[i]);
      d.questions = [5, 10][g.qsel];
      if (g.op >= 1){ d.snow = true; d.place = g.fast ? (g.op === 3 ? 'giant' : g.op === 1 ? 'tree' : 'farm') : ['hill', 'wood', 'mix'][g.op - 1]; d.fast = false; if (!d.place) return null; }      /* a team game */
      if (!d.skills.length || !d.questions || g.mask >= 256 || (g.fast && !d.snow)) return null;
    } else return null;
    if (!(g.right >= 0) || g.right > d.questions || !(g.day >= 1) || g.day > 31) return null;
    return d;
  }
  /* The 8-character code a child shows a grown-up. It carries the whole result and a check, so a typo is caught. */
  function encodeGame(g){
    var bits = bin(g.kid === 'effie' ? 1 : 0, 1) + bin(g.mask, 11) + bin(g.op, 2) + bin(g.qsel, 2) + bin(g.right, 5) + bin(g.fast ? 1 : 0, 1) + bin(g.day, 5) + bin(g.nonce, 4), out = '', i;
    bits += bin(codeCheck(bits), 9);
    for (i = 0; i < 40; i += 5) out += B32.charAt(parseInt(bits.slice(i, i + 5), 2));
    return out;
  }
  function decodeGame(text){
    var s = String(text == null ? '' : text).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0'), bits = '', i, v, g;
    if (s.length !== 8) return null;
    for (i = 0; i < 8; i++){ v = B32.indexOf(s.charAt(i)); if (v < 0) return null; bits += bin(v, 5); }
    if (codeCheck(bits.slice(0, 31)) !== parseInt(bits.slice(31), 2)) return null;
    g = { code: s, kid: bits.charAt(0) === '1' ? 'effie' : 'harry', mask: parseInt(bits.slice(1, 12), 2), op: parseInt(bits.slice(12, 14), 2), qsel: parseInt(bits.slice(14, 16), 2), right: parseInt(bits.slice(16, 21), 2), fast: bits.charAt(21) === '1', day: parseInt(bits.slice(22, 27), 2), nonce: parseInt(bits.slice(27, 31), 2) };
    return gameDetail(g) ? g : null;
  }
  function gameScore(d, strong){
    var p, parts;
    if (d.place === 'isle') return ISLE.score(d);       /* Star Island: stars won */
    if (d.place === 'trace'){                             /* Snail Trail: tracing letters */
      p = d.kid === 'harry' ? 2 : 1; parts = [[d.questions + (d.questions === 1 ? ' letter' : ' letters') + ' on the trail', String(p)]];
      if (d.right === d.questions){ p += 1; parts.push(['3 stars on every one', '+ 1']); }
      return { points: p, parts: parts };
    }
    if (d.place === 'tree' || d.place === 'farm'){        /* a hands-on game: 5 rounds */
      p = (d.place === 'farm' ? 2 : 1) + (d.kid === 'harry' ? 1 : 0); parts = [['5 rounds of ' + (d.place === 'farm' ? 'sharing' : 'counting'), String(p)]];
      if (d.right === d.questions){ p += 1; parts.push(['Every one right first time', '+ 1']); }
      return { points: p, parts: parts };
    }
    if (d.place && d.place !== 'hill'){                   /* a team game with reading in it */
      p = d.kid === 'harry' ? 3 : 2; parts = [[d.questions + ' questions with reading', String(p)]];
      if (d.place === 'giant'){ p += 1; parts.push(['Beat the Snow Giant', '+ 1']); }
      if (d.right === d.questions){ p += 1; parts.push(['Every one right first time', '+ 1']); }
      return { points: p, parts: parts };
    }
    if (d.kid === 'harry'){
      p = d.questions / 10; parts = [[d.questions + ' questions', String(p)]];
      if (d.op !== 'times'){ p = p * 2; parts.push(['Division too, so double it', '× 2']); }
      if (d.tables.some(function(t){ return strong.indexOf(t) < 0; })){ p += 2; parts.push(['A table still being learned', '+ 2']); }
    } else {
      p = d.questions / 5; parts = [[d.questions + ' questions', String(p)]];
      if (d.skills.indexOf('hlf') >= 0 || d.skills.indexOf('shr') >= 0){ p = p * 2; parts.push(['Halves or sharing in it, so double it', '× 2']); }
    }
    if (d.right === d.questions){ p += 1; parts.push(['Every one right first time', '+ 1']); }
    return { points: p, parts: parts };
  }
  function resolveDay(dom, todayKey){
    var i, k;
    for (i = 0; i < 8; i++){ k = addDays(todayKey, -i); if (parseDay(k).getDate() === dom) return k; }
    return null;
  }
  /* Turns a code into a diary entry. Only the first 3 games a day win points; later ones still count for stickers. */
  function gameEntryFields(g, state, todayKey){
    var d = g ? gameDetail(g) : null, day, sc, played, f;
    if (!d) return { why: 'bad' };
    day = resolveDay(g.day, todayKey);
    if (!day) return { why: 'old' };
    if ((state.log || []).some(function(e){ return e.code === g.code; })) return { why: 'used' };
    sc = gameScore(d, state.harry.strong);
    played = (state.log || []).filter(function(e){ return e.kid === d.kid && e.kind === 'game' && e.place !== 'coins' && e.day === day; }).length;
    f = { kind: 'game', points: played >= 3 ? 0 : sc.points, questions: d.questions, right: d.right };
    if (d.kid === 'harry'){ f.tables = d.tables; f.op = d.op; if (d.fast) f.fast = true; } else f.skills = d.skills;
    if (d.snow) f.snow = true;
    if (d.place && d.place !== 'hill') f.place = d.place;
    if (d.set) f.set = d.set;
    if (d.stars) f.stars = d.stars;
    if (d.team) f.team = true;
    f.code = g.code;
    return { ok: true, kid: d.kid, day: day, fields: f, score: sc, capped: played >= 3, detail: d };
  }
  /* Every fact from the chosen tables once before any comes round again. */
  function harryGame(opts, rnd){
    rnd = rnd || Math.random;
    var pool = [], out = [], bag = [], i = 0, f, b, q;
    opts.tables.forEach(function(t){
      for (b = 1; b <= 12; b++){ if (opts.op !== 'divide') pool.push(['m', t, b]); if (opts.op !== 'times') pool.push(['d', t, b]); }
    });
    while (out.length < opts.questions && pool.length){
      if (i >= bag.length){ bag = shuffle(pool.slice(), rnd); i = 0; }
      f = bag[i++];
      q = f[0] === 'm' ? timesQ(f[1], f[2], rnd) : divQ(f[1], f[2]);
      if (out.length && out[out.length - 1].id === q.id && pool.length > 1) continue;
      out.push(q);
    }
    return out;
  }
  function effieGame(opts, rnd){
    rnd = rnd || Math.random;
    var skills = (opts.skills && opts.skills.length) ? opts.skills.slice() : SKILL_BITS.slice(), out = [], used = {}, order = [], q, tries;
    while (out.length < opts.questions){
      if (!order.length) order = shuffle(skills.slice(), rnd);
      for (tries = 0, q = null; tries < 8; tries++){ q = effieQ(order[0], rnd); if (!used[q.id]) break; }
      order.shift();
      used[q.id] = 1;
      out.push(q);
    }
    return out;
  }
  /* Stickers are worked out from the diary, so they show on every device and cannot be lost. */
  function stickersFor(kid, entries){
    var planDone = planView(kid, entries, 0).done;
    var isles = 0, lits = 0, trails = 0, neat = 0, trees = 0, farms = 0, words = 0, giants = 0, snows = 0, games = 0, perfect = 0, divs = 0, big = 0, fast = 0, qs = 0, week = 0, ace = 0, lessons = 0, clubs = 0, tabs = {}, cnt = {}, dbl = 0, shr = 0, nt, nc;
    entries.forEach(function(e){
      var hasDiv = false, sk = e.skills || [];
      if (e.kind === 'game'){
        games++; qs += e.questions || 0;
        if (e.snow) snows++;
        if (e.place === 'wood') words++;
        if (e.place === 'giant') giants++;
        if (e.place === 'tree') trees++;
        if (e.place === 'farm') farms++;
        if (e.place === 'trace'){ trails++; if (e.questions && e.right === e.questions) neat++; }
        if (e.place === 'isle'){ isles++; if (e.stars >= 8) lits++; }
        if (e.questions && e.right === e.questions) perfect++;
        if (e.fast) fast++;
        if (kid === 'harry'){ if (e.questions >= 30) big++; (e.tables || []).forEach(function(t){ tabs[t] = 1; }); hasDiv = e.op !== 'times'; }
        else {
          if (e.questions >= 10) big++;
          sk.forEach(function(s){ cnt[s] = 1; });
          if (sk.indexOf('dbl') >= 0) dbl++;
          if (sk.indexOf('hlf') >= 0 || sk.indexOf('shr') >= 0) shr++;
        }
      } else if (e.kind === 'ttrs' && e.game === 'jamming'){
        qs += e.questions || 0;
        if (e.questions >= 30) big++;
        (e.tables || []).forEach(function(t){ tabs[t] = 1; });
        hasDiv = e.op !== 'times';
      } else if (e.kind === 'skill'){
        cnt[e.skill] = 1;
        if (e.skill === 'dbl') dbl++;
        if (e.skill === 'hlf' || e.skill === 'shr') shr++;
      } else if (e.kind === 'quick'){
        qs += e.outOf || 0;
        if (e.outOf && e.right === e.outOf) ace++;
      } else if (e.kind === 'week') week++;
      else if (e.kind === 'lesson' && !e.again) lessons++;
      else if (e.kind === 'club' && !e.again) clubs++;
      if (hasDiv) divs++;
    });
    nt = Object.keys(tabs).filter(function(t){ return +t >= 2 && +t <= 12; }).length;
    nc = (cnt.c10 ? 1 : 0) + (cnt.c5 ? 1 : 0) + (cnt.c2 ? 1 : 0);
    function st(id, icon, name, hint, n, of){ return { id: id, icon: icon, name: name, hint: hint, n: Math.min(n, of), of: of, got: n >= of }; }
    if (kid === 'harry') return [
      st('first', '🚀', 'Blast off', 'Play your first Star Sprint game', games, 1),
      st('div5', '➗', 'Divider', 'Do 5 practices with division in', divs, 5),
      st('div20', '👑', 'Division boss', 'Do 20 practices with division in', divs, 20),
      st('six', '🧭', 'Explorer', 'Practise 6 different tables', nt, 6),
      st('all', '🌍', 'All eleven', 'Practise every table from 2 to 12', nt, 11),
      st('perfect', '🎯', 'Perfect round', 'Get every answer right first time in a game', perfect, 1),
      st('hat', '🎩', 'Hat-trick', 'Play 3 perfect rounds', perfect, 3),
      st('big', '💪', 'Big thirty', 'Finish 30 questions in one go', big, 1),
      st('fast', '⚡', 'Lightning', 'Finish 20 questions at 4 seconds each or faster', fast, 1),
      st('q100', '💯', '100 club', 'Answer 100 questions', qs, 100),
      st('q500', '🏆', '500 club', 'Answer 500 questions', qs, 500),
      st('week', '📅', 'Four-day week', 'Practise on 4 different days in one week', week, 1),
      st('ace', '🔥', 'Quick-fire ace', 'Get 5 out of 5 in quick-fire', ace, 1),
      st('lesson', '📝', 'Lesson star', 'Finish a lesson sheet with Claude', lessons, 1),
      st('lesson5', '🎓', 'Top of the class', 'Finish 5 different lesson sheets', lessons, 5),
      st('sport5', '🏅', 'Good sport', 'Go to 5 of your activities', clubs, 5),
      st('sport25', '🥇', 'Super sport', 'Go to 25 of your activities', clubs, 25),
      st('snow', '⛄', 'Snowball star', 'Play Snowball Splat', snows, 1),
      st('snow5', '❄️', 'Snow hero', 'Play 5 team games', snows, 5),
      st('words', '🌲', 'Word wizard', 'Play Word Woods', words, 1),
      st('giant', '🏆', 'Giant beater', 'Beat the Snow Giant', giants, 1),
      st('tree', '🎄', 'Tree trimmer', 'Play Bauble Tree', trees, 1),
      st('farm', '🥕', 'Fair sharer', 'Play Carrot Farm', farms, 1),
      st('plan', '🗓️', 'Plan star', 'Finish a week of your plan', planDone, 1),
      st('plan3', '🌟', 'Halfway hero', 'Finish 3 weeks of your plan', planDone, 3),
      st('plan6', '🎓', 'Plan champion', 'Finish all 6 weeks of your plan', planDone, 6),
      st('trail', '🐌', 'Trail blazer', 'Play Snail Trail', trails, 1),
      st('neat', '✏️', 'Neat writer', 'Get 3 stars on every letter in a Snail Trail game', neat, 1),
      st('isle', '🏝️', 'Island explorer', 'Play Star Island', isles, 1),
      st('lit', '🌟', 'Tree lighter', 'Light the Star Tree on Star Island', lits, 1)];
    return [
      st('first', '🚀', 'Blast off', 'Play your first Star Sprint game', games, 1),
      st('count', '🔢', 'Counter', 'Practise counting in 2s, 5s and 10s', nc, 3),
      st('dbl5', '🧦', 'Doubler', 'Do 5 practices with doubles in', dbl, 5),
      st('shr5', '🍬', 'Fair sharer', 'Do 5 practices with halves or sharing in', shr, 5),
      st('perfect', '🎯', 'Perfect round', 'Get every answer right first time in a game', perfect, 1),
      st('hat', '🎩', 'Hat-trick', 'Play 3 perfect rounds', perfect, 3),
      st('big', '💪', 'Big ten', 'Finish 10 questions in one go', big, 1),
      st('q50', '⭐', '50 club', 'Answer 50 questions', qs, 50),
      st('q200', '🏆', '200 club', 'Answer 200 questions', qs, 200),
      st('week', '📅', 'Four-day week', 'Practise on 4 different days in one week', week, 1),
      st('ace', '🔥', 'Quick-fire ace', 'Get 5 out of 5 in quick-fire', ace, 1),
      st('lesson', '📝', 'Lesson star', 'Finish a lesson sheet with Claude', lessons, 1),
      st('lesson5', '🎓', 'Top of the class', 'Finish 5 different lesson sheets', lessons, 5),
      st('sport5', '🏅', 'Good sport', 'Go to 5 of your activities', clubs, 5),
      st('sport25', '🥇', 'Super sport', 'Go to 25 of your activities', clubs, 25),
      st('snow', '⛄', 'Snowball star', 'Play Snowball Splat', snows, 1),
      st('snow5', '❄️', 'Snow hero', 'Play 5 team games', snows, 5),
      st('words', '🌲', 'Word wizard', 'Play Word Woods', words, 1),
      st('giant', '🏆', 'Giant beater', 'Beat the Snow Giant', giants, 1),
      st('tree', '🎄', 'Tree trimmer', 'Play Bauble Tree', trees, 1),
      st('farm', '🥕', 'Fair sharer', 'Play Carrot Farm', farms, 1),
      st('plan', '🗓️', 'Plan star', 'Finish a week of your plan', planDone, 1),
      st('plan3', '🌟', 'Halfway hero', 'Finish 3 weeks of your plan', planDone, 3),
      st('plan6', '🎓', 'Plan champion', 'Finish all 6 weeks of your plan', planDone, 6),
      st('trail', '🐌', 'Trail blazer', 'Play Snail Trail', trails, 1),
      st('neat', '✏️', 'Neat writer', 'Get 3 stars on every letter in a Snail Trail game', neat, 1),
      st('isle', '🏝️', 'Island explorer', 'Play Star Island', isles, 1),
      st('lit', '🌟', 'Tree lighter', 'Light the Star Tree on Star Island', lits, 1)];
  }

  /*__ISLE_LOGIC__*/

  if (!boot) return { capDays: capDays, DAY_CAP: DAY_CAP, FACE: FACE, faceOf: faceOf, isHols: isHols, adventFor: adventFor, ADVENT: ADVENT, isWait: isWait, reqsFor: reqsFor, REQS: REQS, reqFields: reqFields, toldKey: toldKey, checkIns: checkIns, approveReq: approveReq, refuseReq: refuseReq, ISLE: ISLE, GLYPHS: GLYPHS, TSETS: TSETS, TWORDS: TWORDS, trailStrokes: trailStrokes, glyphZone: glyphZone, trailStep: trailStep, trailStars: trailStars, trailGame: trailGame, trailCode: trailCode, PLAN: PLAN, PLAN_START: PLAN_START, planView: planView, planCount: planCount, handsRounds: handsRounds, treeHint: treeHint, describe: describe, LEVELS: LEVELS, levelOf: levelOf, ITEMS: ITEMS, outfit: outfit, ROUTE: ROUTE, routeView: routeView, treeView: treeView, WORDS: WORDS, GAPS: GAPS, SPELL: SPELL, readGame: readGame, teamQuestions: teamQuestions, teamCode: teamCode, raceHistory: raceHistory, earnedBy: earnedBy, PLACES: PLACES, festive: festive, sleeps: sleeps, JOKES: JOKES, jokeFor: jokeFor, spoken: spoken, snowOptions: snowOptions, botDay: botDay, botNext: botNext, BOTS: BOTS, botPoints: botPoints, ordinal: ordinal, league: league, leagueSpot: leagueSpot, partyCards: partyCards, voiceScore: voiceScore, bestVoice: bestVoice, PICS: PICS, makeKey: makeKey, makeNumKey: makeNumKey, normKey: normKey, keyOf: keyOf, keyOk: keyOk, keyToken: keyToken, pinToken: pinToken, duoView: duoView, duoQuestions: duoQuestions, dowOf: dowOf, normClub: normClub, clubsFor: clubsFor, clubSlots: clubSlots, clubFields: clubFields, LESSONS: LESSONS, lessonCode: lessonCode, lessonEntryFields: lessonEntryFields, isPractice: isPractice, compose: compose, stateText: stateText, parseState: parseState, TAIL: TAIL, dayKey: dayKey, addDays: addDays, weekStart: weekStart, weekDays: weekDays, hash: hash, ttrsScore: ttrsScore, SKILL_POINTS: SKILL_POINTS, quickScore: quickScore, entriesFor: entriesFor, summarise: summarise, weekView: weekView, scaleFor: scaleFor, boardModel: boardModel, boardSentence: boardSentence, graphQuestions: graphQuestions, harryRound: harryRound, effieRound: effieRound, effieQ: effieQ, tableTotals: tableTotals, encodeGame: encodeGame, decodeGame: decodeGame, gameDetail: gameDetail, gameScore: gameScore, gameEntryFields: gameEntryFields, harryGame: harryGame, effieGame: effieGame, stickersFor: stickersFor, SKILL_BITS: SKILL_BITS };

  /* ================= the page ================= */
  var KIDS = { harry: { name: 'Harry', groups: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }, effie: { name: 'Effie', groups: [2, 5, 10] } };
  var TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  var SKILLS = [
    { id: 'c10', name: 'Count in 10s', how: 'Count together in tens up to 100. Then stop part way and ask what comes next.' },
    { id: 'c5', name: 'Count in 5s', how: 'Count in fives up to 50. Fingers, toes or 5p coins all help.' },
    { id: 'c2', name: 'Count in 2s', how: 'Count pairs of socks or shoes in twos, up to 20.' },
    { id: 'dbl', name: 'Doubles', how: 'Double numbers up to 5, then up to 10. Show the same number of fingers on both hands.' },
    { id: 'grp', name: 'Groups of', how: 'Make equal groups with toys or pasta. 3 groups of 2: how many altogether? This is times tables with real things.' },
    { id: 'bond', name: 'Number bonds', how: 'Pairs that make 10. Hold up some fingers and ask how many more make 10.' },
    { id: 'hlf', name: 'Halves', how: 'Split a pile into two equal halves. Half of 8 is 4. This is dividing by 2.' },
    { id: 'shr', name: 'Sharing', how: 'Share sweets or blocks fairly between teddies. How many does each one get? This is dividing.' },
    { id: 'app', name: 'Maths app', how: 'About five minutes on a number app such as NumBots or 1-Minute Maths.' }
  ];
  var WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var WDL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var RULES = {
    harry: [
      ['1', 'for every 10 questions in Star Sprint here, or in Jamming on TT Rock Stars'],
      ['× 2', 'Double points when you put division in too'],
      ['+ 2', 'Two extra for a table you are still learning'],
      ['+ 1', 'One extra for a perfect Star Sprint round'],
      ['⛄', 'Team games on the map win points too'],
      ['🐌', 'Snail Trail wins 2. One extra for 3 stars on every letter'],
      ['🏝️', 'Star Island wins 1 for every 2 stars. One extra for lighting the Star Tree'],
      ['📖', 'Bonus points when a grown-up ticks your reading or your handwriting'],
      ['3', 'for a game of Garage, or any other TT Rock Stars game'],
      ['1 – 2', 'Quick-fire five with a grown-up. Get 4 or 5 right to win 2'],
      ['3', 'for a lesson sheet with Claude. Each sheet wins its points once'],
      ['1', 'for every activity you go to, like football and jiu-jitsu'],
      ['+ 5', 'Bonus for practising on 4 different days in one week']
    ],
    effie: [
      ['1', 'for every 5 questions in Star Sprint'],
      ['× 2', 'Double points when halves or sharing are in the game'],
      ['+ 1', 'One extra for a perfect Star Sprint round'],
      ['⛄', 'Team games on the map win points too'],
      ['🐌', 'Snail Trail wins 1. One extra for 3 stars on every letter'],
      ['🏝️', 'Star Island wins 1 for every 2 stars. One extra for lighting the Star Tree'],
      ['📖', 'Bonus points when a grown-up ticks your reading or your handwriting'],
      ['1', 'Counting, doubles, groups or number bonds with a grown-up'],
      ['2', 'Halves or sharing with a grown-up, or time on your maths app'],
      ['1 – 2', 'Quick-fire five with a grown-up. Get 4 or 5 right to win 2'],
      ['3', 'for a lesson sheet with Claude. Each sheet wins its points once'],
      ['1', 'for every activity you go to, like dancing and swimming'],
      ['+ 5', 'Bonus for practising on 4 different days in one week']
    ]
  };
  var EG = {
    harry: 'Like this: 20 questions on the 3s with division. 2 points, doubled is 4, plus 2 for a table you are learning. That makes 6 points! After Star Sprint, show a grown-up your code. The first 3 games each day win points.',
    effie: 'Like this: 5 Star Sprint questions with sharing in is 1 point, doubled to 2. After the game, show a grown-up your code. The first 3 games each day win points.'
  };
  var PREFS = FRIEND_MODE ? 'prizecharts.friend.prefs' : 'prizecharts.prefs', STASH = 'prizecharts.stash', ASKED = 'prizecharts.asked', GROWN = 'prizecharts.grown';
  var READONLY = { not_writer: 1, not_granted: 1, not_declared: 1, consent_required: 1, capability_disabled: 1, capability_removed: 1 };
  var SVGNS = 'http://www.w3.org/2000/svg';

  var STATE, BAD = false;
  try { STATE = parseState(document.getElementById('snap').textContent); } catch (err) { STATE = parseState('{}'); BAD = true; }
  var V = { kid: 'harry', me: '', view: 'kid', seenAt: {}, seenSt: {}, place: {}, recKey: {}, party: null, skipParty: '', fun: true, look: {}, built: {}, seenLv: {}, seenTeam: {}, seenPod: {}, botN: {}, botTalk: null, chat: null, lgGo: 0, lgWas: false, keys: {}, grown: '', picFail: 0, picWait: 0, duoIx: 0, duoOpen: false, duoDay: null, group: { harry: 10, effie: 10 }, target: {}, seen: {}, shown: {}, selDay: null, selKid: null, askIx: 0, askOpen: false, more: {}, undoArm: null, undoTimer: 0, unlockedUntil: 0, writer: false, busy: false, pending: null, newPin: null, day0: '', waiting: [], sound: true, told: {}, toldN: 0, isleLv: {}, isleLast: '' };
  var G = null, CUR = null, ART = null, TTS = null, raf = 0, toastTimer = 0, sayOk = true;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(id){ return document.getElementById(id); }
  function add(el, c){
    if (c == null || c === false) return;
    if (Array.isArray(c)){ c.forEach(function(x){ add(el, x); }); return; }
    el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  function h(tag, attrs){
    var el = (tag === 'svg' || tag === 'use' || tag === 'path') ? document.createElementNS(SVGNS, tag) : document.createElement(tag), k, v, i;
    if (attrs) for (k in attrs){
      v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'text') el.textContent = v;
      else if (k === 'style'){ for (i in v) el.style.setProperty(i, v[i]); }
      else if (k === 'onclick') el.addEventListener('click', v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  /* Rebuilds a part of the page only when what it shows has changed. */
  function paint(el, sig, build){
    if (el._sig === sig) return false;
    el._sig = sig;
    var kids = build(el);
    el.textContent = '';
    add(el, kids);
    return true;
  }
  function icon(name, cls){ return h('svg', { class: cls || 'ic', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('use', { href: '#i-' + name })); }
  function pts(n){ return n + (n === 1 || n === -1 ? ' point' : ' points'); }
  function today(){ return dayKey(new Date()); }
  function newId(t){ return t.toString(36) + Math.random().toString(36).slice(2, 5); }
  function dayLabel(day, now){
    if (day === now) return 'Today';
    if (day === addDays(now, -1)) return 'Yesterday';
    var d = parseDay(day);
    return WD[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + MON[d.getMonth()];
  }
  function timeLabel(ms){ var d = new Date(ms), hr = d.getHours(); return ((hr % 12) || 12) + ':' + pad(d.getMinutes()) + (hr < 12 ? ' am' : ' pm'); }
  function skillById(id){ return SKILLS.filter(function(s){ return s.id === id; })[0] || null; }
  function describe(e){
    if (e.kind === 'ttrs'){
      if (e.game !== 'jamming' || !Array.isArray(e.tables)) return 'TT Rock Stars game';
      return 'TT Rock Stars: the ' + listAnd(e.tables.map(function(t){ return t + 's'; })) + ', ' + (e.op === 'both' ? '× and ÷' : e.op === 'divide' ? '÷' : '×') + ', ' + e.questions + ' questions';
    }
    if (e.kind === 'game' && e.place === 'coins') return 'Star Island coins: ' + (e.coins || 0) + ' coins';
    if (e.kind === 'game') return (e.place === 'isle' ? 'Star Island: ' : e.place === 'trace' ? 'Snail Trail: ' : e.snow ? (PLACES[e.place] || PLACES.hill) + ': ' : 'Star Sprint: ') + gameLine({ kid: e.kid, right: e.right, questions: e.questions, tables: e.tables || [], op: e.op, skills: e.skills || [], place: e.place, set: e.set, stars: e.stars });
    if (e.kind === 'skill'){ var s = skillById(e.skill); return s ? s.name : 'Practice'; }
    if (e.kind === 'quick') return 'Quick-fire five: ' + e.right + ' out of ' + e.outOf;
    if (e.kind === 'week') return 'Bonus for 4 practice days this week';
    if (e.kind === 'claim') return 'Swapped for ' + (e.icon ? e.icon + ' ' : '') + (e.label || 'a prize');
    if (e.kind === 'club') return (e.icon ? e.icon + ' ' : '') + String(e.label || 'Activity').slice(0, 60) + (e.again ? ' (already counted)' : '');
    if (e.kind === 'lesson'){
      var sh = sheetOf(e), nm = String(e.label || LESSONS[sh] || '').slice(0, 60);
      return 'Lesson sheet' + (sh ? ' ' + sh : '') + (nm ? ': ' + nm : '') + (e.again ? ' (done again)' : '');
    }
    return String(e.label || 'Bonus').slice(0, 80);
  }
  function strongOf(){ return STATE.harry.strong; }
  function prizesFor(kid){ return STATE.prizes.filter(function(p){ return p.kid === kid; }).sort(function(a, b){ return a.cost - b.cost || (a.name < b.name ? -1 : 1); }); }
  function targetFor(kid, bal, prizes){
    var i, t = V.target[kid];
    if (!prizes.length) return null;
    for (i = 0; i < prizes.length; i++) if (prizes[i].id === t) return prizes[i];
    for (i = 0; i < prizes.length; i++) if (prizes[i].cost > bal) return prizes[i];
    return prizes[prizes.length - 1];
  }
  function pinInfo(){ return V.newPin || (STATE.pin.hash ? STATE.pin : null); }
  function isUnlocked(){ return Date.now() < V.unlockedUntil && (!API || !!NET.pin); }      /* in the app the database checks the PIN, so this device must be holding it */
  function unlock(){ V.unlockedUntil = Date.now() + 10 * 60 * 1000; V.grown = pinToken(pinInfo()); ssSet(GROWN, V.grown); syncStash(); }
  /* Who may open a child's chart on this screen: anyone if it has no secret pictures, the child once the pictures have gone in,
     and a grown-up who has typed the PIN on this visit. */
  function grownOk(){ return isUnlocked() || (!API && !!V.grown && V.grown === pinToken(pinInfo())); }
  function canOpen(kid){ var k = keyOf(STATE, kid); return !k || grownOk() || V.keys[kid] === keyToken(kid, k); }
  function askPics(kid, then){ openSheet({ view: 'pics', pk: kid, pm: 'enter', seq: [], then: then || 'open' }); }
  function touch(){ if (isUnlocked()) V.unlockedUntil = Date.now() + 10 * 60 * 1000; }

  /* ---------- what this device remembers (never the points themselves) ---------- */
  function lsGet(k){ try { return JSON.parse(window.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v){ try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ssGet(k){ try { return JSON.parse(window.sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function ssSet(k, v){ try { window.sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  /* What the island keeps on this iPad for the family and for friends alike: each player's hero, the zoo they have built,
     and the things bought with coins. Only tidy values are let in. */
  function prefsGame(p){
    var k, o;
    if (p.hero && typeof p.hero === 'object'){ V.hero = {}; Object.keys(p.hero).forEach(function(k2){ var v = p.hero[k2]; if (/^[a-z]{3,8}$/.test(k2) && typeof v === 'string' && /^[A-Za-z_]{2,30}$/.test(v)) V.hero[k2] = v; }); }
    if (p.zoo && typeof p.zoo === 'object' && !Array.isArray(p.zoo)){
      V.zoo = { built: {}, extra: {} };
      o = p.zoo.built && typeof p.zoo.built === 'object' ? p.zoo.built : {}; for (k in o) if (/^\d$/.test(k) && typeof o[k] === 'string' && /^[a-z]{2,12}$/.test(o[k])) V.zoo.built[k] = o[k];
      o = p.zoo.extra && typeof p.zoo.extra === 'object' ? p.zoo.extra : {}; for (k in o) if (/^[a-z]{2,12}$/.test(k) && isNum(o[k]) && o[k] > 0) V.zoo.extra[k] = Math.min(6, Math.floor(o[k]));
    }
    if (p.grow) V.grow = growPrefs(p.grow);
    if (p.adv) V.adv = advPrefs(p.adv);
    if (p.carBest && typeof p.carBest === 'object'){ V.carBest = {}; Object.keys(p.carBest).forEach(function(k){ var n = +p.carBest[k]; if (/^[a-z]{3,8}$/.test(k) && n > 0 && n < 9999) V.carBest[k] = Math.round(n); }); }
    if (p.shop && typeof p.shop === 'object' && !Array.isArray(p.shop)){
      V.shop = {};
      Object.keys(p.shop).forEach(function(id){ var S = p.shop[id], own = {}, on = {};
        if (!/^[a-z]{3,8}$/.test(id) || !S || typeof S !== 'object') return;
        if (S.own && typeof S.own === 'object') Object.keys(S.own).forEach(function(it){ if (/^[a-z0-9_]{2,20}$/.test(it) && S.own[it]) own[it] = 1; });
        if (S.on && typeof S.on === 'object') Object.keys(S.on).forEach(function(slot){ if (/^[a-z]{2,8}$/.test(slot) && typeof S.on[slot] === 'string' && /^[a-z0-9_]{0,20}$/.test(S.on[slot])) on[slot] = S.on[slot]; });
        V.shop[id] = { own: own, on: on };
      });
    }
  }
  function savePrefs(){ var p = { kid: V.kid, me: V.me, keys: V.keys, group: V.group, target: V.target, seen: V.seen, seenAt: V.seenAt, seenSt: V.seenSt, place: V.place, fun: V.fun, look: V.look, hero: V.hero, built: V.built, seenLv: V.seenLv, seenTeam: V.seenTeam, seenPod: V.seenPod, waiting: V.waiting, sound: V.sound, told: V.told, isleLv: V.isleLv, isleLast: V.isleLast, isleSkin: V.isleSkin, coins: V.coins, xp: V.xp, wall: V.wall, coinBank: V.coinBank, houses: V.houses, zoo: V.zoo, shop: V.shop, grow: V.grow, adv: V.adv, carBest: V.carBest, stash: V.stash, missions: V.missions, sheetOk: V.sheetOk, worlds: V.worlds, seenCheer: V.seenCheer, pet: V.pet, fid: V.fid, fLook: V.fLook, stats: V.stats }; lsSet(PREFS, p); ssSet(PREFS, p); }
  function stashNow(){ return { ts: Date.now(), kid: V.kid, view: V.view, unlockedUntil: V.unlockedUntil, seen: V.seen, pending: V.pending }; }
  function syncStash(){ ssSet(STASH, stashNow()); }

  /* ---------- speaking ---------- */
  function friendPlayToken(){ if (!FRIEND_MODE) return ''; var t = lsGet('prizecharts.friend.token'); return typeof t === 'string' ? t : ''; }
  /* The friendly Google voices can be used (family code, or the friends' link). */
  function googleVoice(){ return !!(API && (NET.code || friendPlayToken()) && !GV.off && window.fetch && (window.AudioContext || window.webkitAudioContext)); }
  /* Something can speak: the Google voices, or the iPad's own voice if it has worked. One failed iPad voice no longer silences everything. */
  function canSay(){ return googleVoice() || (sayOk && (!!TTS || (!!window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function'))); }
  var VOICES = { deer: [0.8, 0.95], fairy: [1.5, 1.02], robot: [0.45, 0.85] };   /* pitch and speed for each character, when a device voice speaks */
  /* The friendly Google voice, through the family's own database. Falls back to the iPad's voice if it can't. */
  var GV = { off: false, cache: {}, src: null, n: 0 };
  function sayGoogle(text, who, fallback, done){
    var key = (who || 'guide') + '|' + text, n = ++GV.n;
    function play(buf){ if (n !== GV.n) return; try { if (GV.src) GV.src.stop(); } catch (e) {} try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} var s = AC.createBufferSource(); s.buffer = buf; s.connect(AC.destination); if (done) s.onended = function(){ done(); }; s.start(0); GV.src = s; }
    unlockAudio();
    if (!AC){ fallback(); return; }
    if (AC.state !== 'running'){ try { AC.resume(); } catch (e) {} }
    if (GV.cache[key]){ play(GV.cache[key]); return; }
    fetch(API.url + '/functions/v1/speak', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: API.key }, body: JSON.stringify({ code: NET.code || undefined, play: NET.code ? undefined : friendPlayToken(), text: text, who: /^[a-z]{2,12}$/.test(who || '') ? who : 'guide' }) })
      .then(function(r){ if (r.status === 503 || r.status === 403) GV.off = true; return r.ok ? r.json() : null; })
      .then(function(d){
        if (!d || !d.audio) throw new Error('no audio');
        var bin = atob(d.audio), u = new Uint8Array(bin.length), i; for (i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        return new Promise(function(res, rej){ AC.decodeAudioData(u.buffer, res, rej); });
      })
      .then(function(buf){ GV.cache[key] = buf; play(buf); })
      .catch(function(){ if (n === GV.n) fallback(); });
  }
  /* done (optional) runs when the speaking has finished, or about when it would have. */
  function say(text, who, done){
    var est = 700 + String(text).length * 62;
    function later(){ if (done) setTimeout(done, est); }
    if (googleVoice()){ sayGoogle(text, who, function(){ sayLocal(text, who); later(); }, done); return; }
    sayLocal(text, who); later();
  }
  function sayLocal(text, who){
    if (TTS){ TTS.speak(text, { language: 'en' }).catch(function(){}); return; }       /* a Claude voice: the viewer's own choice of it */
    try {
      var ss = window.speechSynthesis, u = new window.SpeechSynthesisUtterance(text), began = false, v = null, pr = VOICES[who] || null;
      try { v = bestVoice(ss.getVoices()); } catch (e2) {}
      if (v) u.voice = v;
      u.lang = (v && v.lang) ? String(v.lang).replace('_', '-') : 'en-GB'; u.rate = pr ? pr[1] : 0.95; if (pr) u.pitch = pr[0];
      u.onstart = function(){ began = true; };
      mediaPause(true); u.onend = u.onerror = function(){ mediaPause(false); }; setTimeout(function(){ mediaPause(false); }, 1200 + String(text).length * 90);
      ss.cancel(); ss.speak(u);
      setTimeout(function(){ if (!began && !ss.speaking && !ss.pending){ sayOk = false; refresh(); } }, 1500);
    } catch (e) { sayOk = false; refresh(); }
  }
  /* Print sheets: open the iPad's share menu with the sheet itself, so it can be printed, AirDropped, saved or sent.
     The sheets are fetched ahead of time, so the share menu opens straight from the tap (the iPad needs that). */
  var SHEET_FILES = {};
  function sheetFetch(id){
    if (SHEET_FILES[id] || !window.fetch) return Promise.resolve(SHEET_FILES[id] || null);
    return fetch('sheets/' + id + '.pdf').then(function(r){ if (!r.ok) throw new Error('no sheet'); return r.blob(); }).then(function(b){
      SHEET_FILES[id] = new File([b], id + ' sheet.pdf', { type: 'application/pdf' }); return SHEET_FILES[id];
    }).catch(function(){ return null; });
  }
  function sheetsAhead(){ var ids = []; ['H', 'E', 'HW', 'EW'].forEach(function(k){ for (var n = 1; n <= 6; n++) ids.push(k + n); }); ids.reduce(function(pr, id){ return pr.then(function(){ return sheetFetch(id); }); }, Promise.resolve()); }
  function sheetOpen(id){ try { window.open('sheets/' + id + '.pdf', '_blank'); } catch (e) {} toast('Opening ' + id + '. Tap Share, then Print.', 5000); }
  /* The sheet screen: a picture of the sheet with two big buttons. Print uses the iPad's own print menu (the picture is
     made for an A4 page). Share opens the share menu with the PDF, for printing from there, AirDrop or saving. */
  function sheetShare(id){
    var old = $('sheetov'), ov, img, shareBtn, printBtn;
    if (old) old.parentNode.removeChild(old);
    ov = h('div', { class: 'sheetov', id: 'sheetov', role: 'dialog', 'aria-label': 'Sheet ' + id },
      h('div', { class: 'sheetov-bar' },
        h('b', { text: '📄 Sheet ' + id }),
        h('button', { type: 'button', class: 'sheetov-x', id: 'sheetov-x', 'aria-label': 'Close', text: '×' })),
      h('div', { class: 'sheetov-btns' },
        printBtn = h('button', { type: 'button', class: 'btn go big', id: 'sheetov-print', text: '🖨 Print' }),
        shareBtn = h('button', { type: 'button', class: 'btn big', id: 'sheetov-share', text: '📤 Share' })),
      h('p', { class: 'sheetov-tip', text: 'Print opens the iPad’s print menu. Share lets you print, AirDrop or save it.' }),
      img = h('img', { class: 'sheetov-img', id: 'sheetov-img', src: 'sheets/' + id + '.jpg', alt: 'Sheet ' + id }));
    document.body.appendChild(ov); document.body.classList.add('sheet-printing');
    function close(){ document.body.classList.remove('sheet-printing'); if (ov.parentNode) ov.parentNode.removeChild(ov); }
    $('sheetov-x').addEventListener('click', close);
    img.addEventListener('error', function(){ img.hidden = true; });
    printBtn.addEventListener('click', function(){
      if (!img.complete || img.hidden){ toast('One moment, the sheet is still loading…', 2500); return; }
      try { window.print(); } catch (e) { toast('Printing didn’t open. Try Share, then Print.', 5000); }
    });
    shareBtn.addEventListener('click', function(){
      var f = SHEET_FILES[id];
      if (!f){ toast('Getting ' + id + ' ready… tap Share again in a moment.', 3000); sheetFetch(id); return; }
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Sheet ' + id }).catch(function(){});
      else { try { window.open('sheets/' + id + '.pdf', '_blank'); } catch (e) {} }
    });
    sheetFetch(id);
  }
  /* A "look what you did!" card: a photo a grown-up sent (a page of handwriting, a drawing) shown once to that child
     on this iPad, the next time they open their chart. The photos are kept with the chart, so only the family sees them. */
  function cheerCheck(){
    var kid = KIDS[V.me] ? V.me : (V.view !== 'both' && KIDS[V.kid] ? V.kid : null), list = (typeof NET !== 'undefined' && NET.cheers) || [], c, seen;
    if (!kid || IS || G || V.party || $('cheerov') || ($('party') && !$('party').hidden)){ if (kid && !$('cheerov')) setTimeout(cheerCheck, 4000); return; }
    V.seenCheer = V.seenCheer || {}; seen = V.seenCheer;
    c = list.filter(function(x){ return x && x.kid === kid && typeof x.id === 'string' && !seen[x.id] && typeof x.img === 'string' && /^data:image\/jpeg;base64,/.test(x.img); })[0];
    if (!c) return;
    var ov = h('div', { class: 'sheetov cheerov', id: 'cheerov', role: 'dialog', 'aria-label': 'Well done' },
      h('p', { class: 'cheer-star', 'aria-hidden': 'true', text: '🌟' }),
      h('h2', { id: 'cheer-title', text: String(c.title || 'Look what you did, ' + KIDS[kid].name + '!').slice(0, 80) }),
      h('img', { class: 'cheer-img', id: 'cheer-img', src: c.img, alt: 'Your work' }),
      h('p', { class: 'cheer-text', id: 'cheer-text', text: String(c.text || '').slice(0, 200) }),
      c.points ? h('p', { class: 'cheer-pts', id: 'cheer-pts', text: '+' + (+c.points) + ' points on your chart!' }) : null,
      h('button', { type: 'button', class: 'btn go big', id: 'cheer-ok', text: 'Yay! 🎉' }));
    document.body.appendChild(ov);
    try { burst(120); jingle(true); } catch (e) {}
    if (V.sound && c.say) say(String(c.say).slice(0, 200), 'guide');
    $('cheer-ok').addEventListener('click', function(){ seen[c.id] = Date.now(); savePrefs(); if (ov.parentNode) ov.parentNode.removeChild(ov); setTimeout(cheerCheck, 600); });
  }
  function toast(text, ms){
    var el = $('toast');
    clearTimeout(toastTimer);
    el.textContent = text;
    el.hidden = false;
    toastTimer = setTimeout(function(){ el.hidden = true; }, ms || 4500);
  }

  /* ---------- painting the chart ---------- */
  function refresh(){ if (raf) return; raf = setTimeout(function(){ raf = 0; render(); }, 16); }
  function render(){
    if (V.view === 'kid' && !canOpen(V.kid)) V.view = 'both';        /* never show a chart that is behind its pictures */
    var kid = V.kid, t = today(), both = V.view === 'both';
    $('tab-harry').setAttribute('data-locked', canOpen('harry') ? '0' : '1');
    $('tab-effie').setAttribute('data-locked', canOpen('effie') ? '0' : '1');
    V.day0 = t;
    document.body.setAttribute('data-kid', kid);
    document.body.setAttribute('data-view', both ? 'both' : 'kid');
    $('tab-harry').setAttribute('aria-pressed', String(!both && kid === 'harry'));
    $('tab-effie').setAttribute('aria-pressed', String(!both && kid === 'effie'));
    $('tab-both').setAttribute('aria-pressed', String(both));
    var entries = entriesFor(STATE, kid), sum = summarise(entries), seen = V.seen[kid], prev = seen, have = Math.max(0, sum.balance);
    if (!isNum(prev)){ prev = have; entries.forEach(function(e){ if (e.points > 0 && Date.now() - (e.at || 0) < 3 * 3600000) prev -= e.points; }); }
    var D = { kid: kid, entries: entries, sum: sum, have: have, today: t, prizes: prizesFor(kid), week: weekView(entries, t), lastWeek: weekView(entries, addDays(t, -7)) };
    D.target = targetFor(kid, sum.balance, D.prizes);
    D.from = prev < have ? Math.max(0, prev) : have;
    PRO = progress();
    D.league = league(STATE, Date.now()); D.spot = leagueSpot(D.league, kid);
    CUR = D;
    if (V.chat && !both && V.chat.kid !== kid) V.chat = null;
    paintMe(); paintScene(both, kid); paintChat();
    if (both){ if (!V.lgWas) V.lgGo = Date.now(); V.lgWas = true; V.party = null; paintParty(); paintStatus(); paintAdvent(null); paintTell(null); paintApproveBar(); paintRoute(); paintTree(); paintShelf(D.league); paintBoth(t, D.league); paintFab(); return; }
    V.lgWas = false;   /* a child's new stars wait until their own chart is looked at */
    var stick = stickersFor(kid, entries), newest = 0, got = [], cards, rec, pod, more;
    entries.forEach(function(e){ if ((e.at || 0) > newest) newest = e.at || 0; });
    stick.forEach(function(x){ if (x.got) got.push(x.id); });
    pod = D.league.history.length ? D.league.history[D.league.history.length - 1] : null;
    more = { lv: PRO[kid].lv.n, stops: PRO.route.open, tree: festive(Date.now()) ? PRO.tree.got : 0, pod: pod ? { week: pod.week, place: pod[kid].place, top: pod.top } : null };
    /* Something new since this screen last looked: a celebration first. The chart keeps still behind it, and nothing counts as seen until it has been watched. */
    if (V.party && V.party.kid !== kid) V.party = null;
    if (!V.party && V.fun && !G && !S && !T && !IS && !BAD && V.skipParty !== kid){
      cards = partyCards(entries, D.prizes, stick, isNum(seen) ? { pts: seen, at: V.seenAt[kid], st: V.seenSt[kid], place: V.place[kid], lv: V.seenLv[kid], stops: V.seenTeam.stops, tree: V.seenTeam.tree, pod: V.seenPod[kid] } : null, { week: D.league.week, n: D.spot.place }, more);
      if (cards.length) V.party = { kid: kid, cards: cards, i: -1 };
    }
    if (V.party) D.from = have;
    paintStatus(); paintAdvent(D); paintTell(D); greetOnce(D); paintApproveBar(); paintHero(D); paintPlan(kid, entries); paintBoard(D); paintTickets(D); paintWeek(D); paintClubs(D); paintLeagueStrip(D); paintSkills(D); paintStickers(D); paintRules(D); paintDiary(D); paintFab(); paintParty();
    if (V.party) return;
    rec = [have, newest, got.join(','), D.league.week, D.spot.place, more.lv, more.stops, more.tree, pod ? pod.week : ''].join('|');
    if (seen !== have || V.recKey[kid] !== rec){
      V.seen[kid] = have; V.seenAt[kid] = newest; V.seenSt[kid] = got; V.place[kid] = { week: D.league.week, n: D.spot.place }; V.recKey[kid] = rec;
      V.seenLv[kid] = more.lv; V.seenTeam = { stops: more.stops, tree: more.tree }; V.seenPod[kid] = pod ? pod.week : '';
      savePrefs();
    }
  }
  /* ---------- the characters: one for each child, the top picture, and a chat by tapping ---------- */
  var MASC = { harry: { icon: '🦌', name: 'Rocket', kind: 'the reindeer', voice: 'deer' }, effie: { icon: '🧚', name: 'Twinkle', kind: 'the snow fairy', voice: 'fairy' } };
  var BOT_LINES = {
    tilly: ['Zoom! Zoom! Can you catch me?', 'I had rocket fuel for breakfast!', 'Whoosh! I am so fast!'],
    sevens: ['Squawk! I love the 7s!', 'Polly wants a times table!', 'Seven, fourteen, twenty-one. Squawk!'],
    counts: ['One, two, three... oh no, I lost count!', 'I count my socks every day.', 'Shall we count the stars?'],
    wobble: ['Twit twoo! Two and two is... er...', 'Oops! I fell off my branch.', 'Who took my glasses?'],
    betty: ['Beep boop! Five, ten, fifteen, twenty!', 'Beep! I am a robot. Boop!', 'Does not compute. Only joking!'],
    fizzy: ['Fizz! Pop! Five, ten, fifteen... burp!', 'I am full of bubbles!', 'Pop! Pardon me!'],
    dizzy: ['Round and round I go!', 'Half of ten is five. I think. I am dizzy!', 'Whee! Which way is up?'],
    sprocket: ['Yawn. I will play after my nap.', 'Zzz... Is it bedtime yet?', 'Five more minutes, please...']
  };
  /* A sound button for when the words are hard. It waits a few seconds first, so they have a go at reading. */
  function hear(id, wait, words, attr){
    var a = { class: 'hear', type: 'button', id: id, 'data-say': spoken(words), style: { '--wait': wait + 's' }, 'aria-label': 'Hear it' };
    if (!canSay()) return null;
    a[attr || 'data-act'] = 'hear';
    return h('button', a, icon('say'), h('span', { text: 'Hear it' }));
  }
  function paintScene(both, kid){
    var now = Date.now(), fest = festive(now), n = sleeps(now), who = both ? ['harry', 'effie'] : [kid], fall = $('snowfall'), rv = PRO.route, i;
    document.body.classList.toggle('xmas', fest);
    if (fest && !fall.firstChild) for (i = 0; i < 10; i++) fall.appendChild(h('i', { class: 'flake', style: { left: ((i * 10.7 + 3) % 100).toFixed(1) + '%', 'animation-duration': (11 + (i * 37 % 60) / 10) + 's', 'animation-delay': '-' + (i * 53 % 110) / 10 + 's', 'font-size': (11 + i * 5 % 8) + 'px' }, text: '❄' }));
    paint($('scene'), [fest ? 1 : 0, n, who.join('+'), V.chat ? V.chat.kid : '', lookSig(), JSON.stringify(V.built)].join('|'), function(){
      var flakes = [], words;
      if (fest) for (i = 0; i < 14; i++) flakes.push(h('i', { class: 'flake', style: { left: ((i * 7.3 + 2) % 100).toFixed(1) + '%', 'animation-duration': (5 + (i * 37 % 50) / 10) + 's', 'animation-delay': '-' + (i * 53 % 70) / 10 + 's', 'font-size': (10 + i * 5 % 9) + 'px' }, text: '❄' }));
      words = !fest ? [both ? 'Hello, ' + KIDS.harry.name + ' and ' + KIDS.effie.name + '!' : 'Hello, ' + KIDS[kid].name + '!']
        : n > 1 ? [h('b', { text: String(n) }), ' sleeps to Christmas'] : n === 1 ? [h('b', { text: '1' }), ' sleep to Christmas!'] : n === 0 ? ['Merry Christmas!'] : ['Happy holidays!'];
      return [flakes,
        fest ? [h('span', { class: 'tree t1', 'aria-hidden': 'true', text: '🎄' }), h('span', { class: 'tree t2', 'aria-hidden': 'true', text: '🎄' })] : null,
        h('p', { class: 'sleeps', id: 'sleeps' }, words),
        who.map(function(k, ix){
          var M = MASC[k], on = !!V.chat && V.chat.kid === k;
          return h('button', { class: 'masc', type: 'button', id: 'masc-' + k, 'data-act': 'masc', 'data-kid': k, 'data-on': on ? '1' : '0', style: { left: who.length > 1 ? (ix ? '68%' : '32%') : '50%' }, 'aria-label': (V.built[k] ? 'Talk to ' : 'Build ') + M.name + ' ' + M.kind },
            h('span', { class: 'mlv', id: 'lv-' + k, text: 'Level ' + PRO[k].lv.n }), dollEl(k, 'mi'), h('span', { class: 'mtag', text: on ? M.name : V.built[k] ? 'Tap me!' : 'Build me!' }));
        }),
        both ? null : h('button', { class: 'dressgo', type: 'button', id: 'dress-go', 'data-act': 'dress', text: 'Dress up' })];
    });
    $('snow-card-say').textContent = rv.next ? rv.need + (rv.need === 1 ? ' more team point' : ' more team points') + ' to open ' + rv.next.name + '.' : 'Every place is open. Beat the Snow Giant!';
  }
  function paintChat(){
    var el = $('chat'), c = V.chat, M;
    if (!c || !c.view){ if (!el.hidden){ el.hidden = true; el.textContent = ''; el._sig = null; } return; }
    M = MASC[c.kid];
    el.hidden = false; el.setAttribute('data-kid', c.kid);
    paint(el, c.kid + '|' + c.n, function(){
      return [h('p', { class: 'bubble', id: 'chat-say' }, h('b', { text: M.name + ': ' }), c.view.text),
        h('div', { class: 'replies', id: 'chat-opts' },
          c.view.opts.map(function(o){ return h('button', { class: 'chip', type: 'button', id: 'chat-' + o[0], 'data-act': 'chat', 'data-v': o[0], text: o[1] }); }),
          canSay() ? h('button', { class: 'chip hearchip', type: 'button', id: 'chat-again', 'data-act': 'chat-again', 'aria-label': 'Say it again' }, icon('say')) : null)];
    });
  }
  /* What the character suggests next: the first thing on this week's plan that is not done yet. */
  /* On a child's own iPad, their character says hello once a day with what to do next. */
  function greetOnce(D){
    var kid = D && D.kid, t = today();
    if (!kid || V.view !== 'kid' || V.me !== kid || !V.built[kid] || V.party || G || V.chat || (IS && IS.step) || V.greeted === t + kid) return;
    V.greeted = t + kid;
    setTimeout(function(){ if (V.view === 'kid' && V.kid === kid && !V.party && !G && !V.chat){ V.chat = { kid: kid, n: 0, j: null }; chatGo('hi'); } }, 1600);
  }
  function guideNext(kid){
    var pv = planView(kid, entriesFor(STATE, kid), Date.now()), w = pv.cur >= 0 ? pv.weeks[pv.cur] : null, m = w ? w.missions.filter(function(x){ return !x.done; })[0] : null, nm = KIDS[kid].name, ask = canTell(), isle = pick(['star', 'ice', 'jungle', 'volcano'], Math.random);
    if (!m){
      if (w) return { text: 'Wow, ' + nm + '! You have done all of this week’s plan! Shall we play on the islands?', act: 'isle', btn: 'Islands!' };
      return { text: 'Shall we play on the islands, ' + nm + '?', act: 'isle', btn: 'Islands!' };
    }
    if (m.kind === 'write') return API ? { text: nm + ', let’s go and do our handwriting! Ask a grown-up to print your sheet.', act: 'print', arg: (kid === 'harry' ? 'HW' : 'EW') + w.n, btn: '🖨 Print my sheet' } : { text: nm + ', let’s go and do our handwriting! Ask a grown-up for paper.' };
    if (m.kind === 'read') return ask ? { text: nm + ', let’s read a book together! Then tell a grown-up.', act: 'tell-open', btn: 'I read it!' } : { text: nm + ', let’s read a book! Then tell a grown-up.' };
    if (m.kind === 'trace') return { text: nm + ', let’s go and trace some letters with the snail!', act: 'trail', btn: 'Snail Trail!' };
    if (m.kind === 'sheet') return API ? { text: nm + ', let’s do your lesson sheet, ' + m.v + '! Ask a grown-up to print it.', act: 'print', arg: String(m.v), btn: '🖨 Print ' + m.v } : { text: nm + ', ask a grown-up for your lesson sheet, ' + m.v + '!' };
    if (m.kind === 'sprint' || m.kind === 'div') return { text: nm + ', let’s ' + m.text.charAt(0).toLowerCase() + m.text.slice(1) + '! You need ' + (m.need - m.have) + ' more.', act: 'play', btn: 'Play!' };
    return { text: nm + ', let’s ' + m.text.charAt(0).toLowerCase() + m.text.slice(1) + '!', act: 'isle', btn: 'Let’s go!' };
  }
  /* The chat is a few short turns. The character says each one out loud, and the child taps a reply. */
  function chatGo(step){
    var c = V.chat, kid, K, M, t, sp, o = [], q, sum, have, next, spot;
    if (!c) return;
    kid = c.kid; K = KIDS[kid]; M = MASC[kid];
    if (/^a\d+$/.test(step) && c.q){
      q = c.q;
      if (+step.slice(1) === q.num){ t = 'Yes! ' + q.fix + '. ' + pick(['You are a star!', 'Top job!', 'Wow!'], Math.random); burst(50); jingle(false); }
      else { t = 'Not quite. ' + q.fix + '.'; beep(false); }
      o = [['sum', 'One more!'], ['hi', 'Back']];
    } else if (step === 'joke'){
      c.j = c.j == null ? 0 : c.j + 1; c.joke = jokeFor(today(), c.j);
      t = c.joke[0]; o = [['punch', 'Tell me!']];
    } else if (step === 'punch' && c.joke){
      t = c.joke[1] + ' Ha ha!'; o = [['joke', 'One more!'], ['hi', 'Back']]; burst(30);
    } else if (step === 'sum'){
      q = kid === 'harry' ? harryGame({ tables: strongOf().concat([nextTable()]), op: 'times', questions: 1 })[0] : effieQ(pick(['dbl', 'bond', 'c10', 'c5', 'c2', 'grp'], Math.random), Math.random);
      c.q = q; t = kid === 'harry' ? 'What is ' + q.show + '?' : q.say; sp = q.say;
      o = shuffle([q.num].concat(snowOptions(q).filter(function(n){ return n !== q.num; }).slice(0, 2)), Math.random).map(function(n){ return ['a' + n, String(n)]; });
    } else if (step === 'how'){
      sum = summarise(entriesFor(STATE, kid)); have = Math.max(0, sum.balance); next = null;
      prizesFor(kid).forEach(function(p){ if (p.cost > have && (!next || p.cost < next.cost)) next = p; });
      spot = leagueSpot(league(STATE, Date.now()), kid);
      t = 'You have ' + pts(have) + '. ' + (next ? 'Get ' + (next.cost - have) + ' more for ' + next.name + '. ' : 'You can get a prize! ') + 'You are ' + ordinal(spot.place) + ' in the race.';
      o = [['hi', 'Back'], ['bye', 'Bye!']];
    } else if (step === 'next'){
      c.go = guideNext(kid); t = c.go.text; o = c.go.act ? [['go', c.go.btn || 'Let’s go!'], ['hi', 'Something else']] : [['hi', 'OK!'], ['bye', 'Bye!']];
    } else if (step === 'go' && c.go && c.go.act){
      V.chat = null; render(); if (ACTS[c.go.act]) ACTS[c.go.act]({ getAttribute: function(){ return c.go.arg || null; } }); return;
    } else if (step === 'bye'){
      t = 'Bye ' + K.name + '! See you soon!';
      setTimeout(function(){ if (V.chat === c && c.step === 'bye'){ V.chat = null; render(); } }, 2400);
    } else {
      step = 'hi';
      c.go = guideNext(kid);
      t = 'Hi ' + K.name + '! ' + c.go.text;
      o = [c.go.act ? ['go', c.go.btn || 'Let’s go!'] : null, ['joke', 'Tell me a joke'], ['sum', 'Ask me a sum'], ['how', 'How am I doing?'], ['wear', 'Dress me up'], ['bye', 'Bye!']];
    }
    o = o.filter(function(x){ return !!x; });
    c.step = step; c.n++; c.view = { text: t, speak: spoken(sp || t), opts: o };
    render();
    if (V.sound && canSay()) say(c.view.speak, M.voice);
  }

  /* ---------- the characters as pictures: drawn here, so hats and scarves sit right on any screen ---------- */
  var PRO = null;
  var INK = '#17264a';
  var COLS = { harry: [['Brown', '#b9773f'], ['Gold', '#e0a23d'], ['Grey', '#9aa3ad'], ['Snowy', '#f4efe6'], ['Red', '#d9414f'], ['Blue', '#2f8fe0'], ['Green', '#1f9d6b'], ['Purple', '#7650e0'], ['Black', '#3b3b46'], ['Orange', '#ff8a1f']],
    effie: [['Purple', '#7650e0', '#c7b3f8'], ['Pink', '#e25598', '#f7b3d2'], ['Blue', '#2f8fe0', '#a9d5f8'], ['Green', '#1f9d6b', '#aae3c8'], ['Gold', '#e0a23d', '#ffe08a'], ['Red', '#d9414f', '#ffb3bb'], ['Teal', '#0fa3b1', '#a6ecef'], ['Orange', '#ff8a1f', '#ffd0a1'], ['Rainbow', '#e25598', '#ffe08a'], ['Silver', '#7d8a99', '#e3e9ef']] };
  /* Free from the start: eyes, mouth, cheeks, a pattern and where they stand. */
  var FACE = {
    eyes: [['dots', 'Dots'], ['happy', 'Happy'], ['wink', 'Wink'], ['stars', 'Stars'], ['hearts', 'Hearts'], ['sleepy', 'Sleepy']],
    mouth: [['smile', 'Smile'], ['grin', 'Big grin'], ['tongue', 'Silly'], ['oh', 'Oh!'], ['teeth', 'Toothy']],
    cheek: [['none', 'None'], ['pink', 'Pink'], ['freckles', 'Freckles']],
    pattern: [['none', 'None'], ['spots', 'Spots'], ['stripes', 'Stripes'], ['stars', 'Stars']],
    stage: [['home', 'Home'], ['snow', 'Snow'], ['space', 'Space'], ['beach', 'Beach'], ['jungle', 'Jungle'], ['disco', 'Disco']]
  };
  var FACEDEF = { eyes: 'dots', mouth: 'smile', cheek: 'none', pattern: 'none', stage: 'home' };
  function faceOf(l){ var o = {}; Object.keys(FACE).forEach(function(k){ var v = l && l[k]; o[k] = FACE[k].some(function(x){ return x[0] === v; }) ? v : (k === 'cheek' && l && l.kid === 'effie' ? 'pink' : FACEDEF[k]); }); return o; }
  function eyesArt(kind, ex, ey, r){
    var out = '', i, x;
    for (i = 0; i < 2; i++){
      x = ex[i];
      if (kind === 'happy') out += '<path d="M' + (x - r - 1) + ' ' + (ey + 1) + 'q' + (r + 1) + ' -' + (r * 2) + ' ' + (r * 2 + 2) + ' 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
      else if (kind === 'wink' && i === 1) out += '<path d="M' + (x - r) + ' ' + ey + 'h' + (r * 2) + '" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
      else if (kind === 'sleepy') out += '<path d="M' + (x - r - 1) + ' ' + (ey - 1) + 'q' + (r + 1) + ' ' + (r * 1.6) + ' ' + (r * 2 + 2) + ' 0" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>';
      else if (kind === 'stars') out += '<path d="M' + x + ' ' + (ey - r - 2) + 'l1.9 4 4.4.5-3.3 3 .9 4.4-3.9-2.2-3.9 2.2.9-4.4-3.3-3 4.4-.5z" fill="#ffc41f" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round" transform="translate(0 1.5)"/>';
      else if (kind === 'hearts') out += '<path d="M' + x + ' ' + (ey + r + 1) + 'l-' + (r + 1.5) + ' -' + (r + 1) + 'a2.6 2.6 0 0 1 ' + (r + 1.5) + ' -' + (r + 0.5) + 'a2.6 2.6 0 0 1 ' + (r + 1.5) + ' ' + (r + 0.5) + 'z" fill="#ff5d73" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/>';
      else out += '<circle cx="' + x + '" cy="' + ey + '" r="' + r + '" fill="' + INK + '"/><circle cx="' + (x + 1.5) + '" cy="' + (ey - 1.5) + '" r="1.5" fill="#fff"/>';
    }
    return out;
  }
  function mouthArt(kind, mx, my, w){
    var st = ' stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
    if (kind === 'grin') return '<path d="M' + (mx - w - 1) + ' ' + (my - 1) + 'q' + (w + 1) + ' ' + (w + 3) + ' ' + (w * 2 + 2) + ' 0z" fill="#8a1f2b"' + st + '/>';
    if (kind === 'tongue') return '<path d="M' + (mx - w) + ' ' + my + 'q' + w + ' ' + (w * 0.8) + ' ' + (w * 2) + ' 0" fill="none"' + st + '/><path d="M' + (mx - 3) + ' ' + (my + 2) + 'q3 7 6 0" fill="#ff7a93"' + st + '/>';
    if (kind === 'oh') return '<ellipse cx="' + mx + '" cy="' + (my + 2) + '" rx="3.6" ry="4.4" fill="#8a1f2b"' + st + '/>';
    if (kind === 'teeth') return '<path d="M' + (mx - w - 1) + ' ' + (my - 1) + 'q' + (w + 1) + ' ' + (w + 3) + ' ' + (w * 2 + 2) + ' 0z" fill="#fff"' + st + '/><path d="M' + mx + ' ' + (my - 1) + 'v' + (w * 0.6) + '"' + st + '/>';
    return '<path d="M' + (mx - w) + ' ' + my + 'q' + w + ' ' + (w * 0.75) + ' ' + (w * 2) + ' 0" fill="none"' + st + '/>';
  }
  function cheekArt(kind, cx, cy){
    if (kind === 'pink') return '<circle cx="' + cx[0] + '" cy="' + cy + '" r="4.5" fill="#ff9dc0" opacity=".75"/><circle cx="' + cx[1] + '" cy="' + cy + '" r="4.5" fill="#ff9dc0" opacity=".75"/>';
    if (kind === 'freckles') return [cx[0], cx[1]].map(function(x){ return '<circle cx="' + (x - 3) + '" cy="' + cy + '" r="1.2" fill="#8a5a2b"/><circle cx="' + (x + 1) + '" cy="' + (cy - 2) + '" r="1.2" fill="#8a5a2b"/><circle cx="' + (x + 3) + '" cy="' + (cy + 2) + '" r="1.2" fill="#8a5a2b"/>'; }).join('');
    return '';
  }
  function patternArt(kind, kid){
    var pts = kid === 'effie' ? [[52, 98], [68, 108], [58, 118], [72, 94]] : [[46, 90], [74, 92], [47, 114], [73, 114]];
    if (kind === 'spots') return pts.map(function(q){ return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.2" fill="rgba(255,255,255,.7)"/>'; }).join('');
    if (kind === 'stars') return pts.map(function(q){ return '<path d="M' + q[0] + ' ' + (q[1] - 4) + 'l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" fill="#ffe08a"/>'; }).join('');
    if (kind === 'stripes') return kid === 'effie' ? '<path d="M44 96h32M40 106h40M36 116h48" stroke="rgba(255,255,255,.6)" stroke-width="3.5"/>' : '<path d="M40 88h40M39 98h42M40 108h40" stroke="rgba(255,255,255,.55)" stroke-width="3.5"/>';
    return '';
  }
  var PETS = { penguin: '🐧', puppy: '🐶', unicorn: '🦄' };
  function itemArt(id, kid){
    var dy = kid === 'effie' ? 11 : 0, kc = kid === 'effie' ? '#7650e0' : '#0e8560', o = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"';
    if (PETS[id]) return '<text x="-10" y="146" font-size="38">' + PETS[id] + '</text>';
    if (id === 'santa') return '<path d="M36 30L58-10q4-5 8 0l18 40z" fill="#d9414f"' + o + '/><rect x="30" y="23" width="60" height="13" rx="6.5" fill="#fff"' + o + '/><circle cx="62" cy="-13" r="7" fill="#fff"' + o + '/>';
    if (id === 'bobble') return '<path d="M33 30Q33-2 60-2t27 32z" fill="#2f9bff"' + o + '/><path d="M37 13h46" stroke="#fff" stroke-width="4"/><rect x="30" y="23" width="60" height="12" rx="6" fill="#1668c9"' + o + '/><circle cx="60" cy="-6" r="7" fill="#fff"' + o + '/>';
    if (id === 'party') return '<path d="M42 31L60-14l18 45z" fill="#ffc41f"' + o + '/><path d="M51 9h18M47 20h26" stroke="#ff5d73" stroke-width="4"/><circle cx="60" cy="-15" r="5.5" fill="#ff5d73"' + o + '/>';
    if (id === 'crown') return '<path d="M34 32V6l13 12L60 0l13 18L86 6v26z" fill="#ffc41f"' + o + '/><circle cx="47" cy="25" r="3" fill="#d9414f"/><circle cx="60" cy="25" r="3" fill="#2f9bff"/><circle cx="73" cy="25" r="3" fill="#0e8560"/>';
    if (id === 'shades') return '<g transform="translate(0 ' + dy + ')"><rect x="36" y="40" width="20" height="13" rx="5" fill="' + INK + '"/><rect x="64" y="40" width="20" height="13" rx="5" fill="' + INK + '"/><path d="M56 45h8M36 45l-8-3M84 45l8-3" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/></g>';
    if (id === 'specs') return '<g transform="translate(0 ' + dy + ')" fill="rgba(255,255,255,.45)" stroke="#ff5d73" stroke-width="3.5"><circle cx="47" cy="47" r="9.5"/><circle cx="73" cy="47" r="9.5"/><path d="M56.5 47h7" fill="none"/></g>';
    if (id === 'scarf') return '<path d="M38 79q22 10 44 0v9q-22 10-44 0z" fill="' + kc + '"' + o + '/><rect x="69" y="86" width="12" height="25" rx="4" fill="' + kc + '"' + o + '/>';
    if (id === 'bow') return '<path d="M60 87L44 78v18zM60 87l16-9v18z" fill="#d9414f"' + o + '/><circle cx="60" cy="87" r="4.5" fill="#d9414f"' + o + '/>';
    if (id === 'medal') return '<path d="M50 80l10 18 10-18" fill="none" stroke="#2f9bff" stroke-width="5" stroke-linejoin="round"/><circle cx="60" cy="103" r="9" fill="#ffc41f"' + o + '/><text x="60" y="107.5" text-anchor="middle" font-size="12" font-weight="900" fill="' + INK + '">1</text>';
    if (id === 'cane') return '<path d="M93 128V100q0-12 9-12t9 11" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/><path d="M93 128V100q0-12 9-12t9 11" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/><path d="M93 128V100q0-12 9-12t9 11" fill="none" stroke="#d9414f" stroke-width="5.5" stroke-dasharray="5 7"/>';
    if (id === 'wand') return '<path d="M91 114l12-30" fill="none" stroke="#7a4a21" stroke-width="4" stroke-linecap="round"/><path d="M104 62l4.4 9 9.9 1.4-7.2 7 1.7 9.8-8.8-4.6-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z" fill="#ffc41f" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
    return '';
  }
  function dollSvg(kid, look){
    var F = faceOf(look), c = COLS[kid][look.col] || COLS[kid][0], w = look.wear || {}, o = ' stroke="' + INK + '" stroke-width="3"', eye = ' fill="' + INK + '"', s = '<svg class="doll" viewBox="-12 -24 144 176" aria-hidden="true" focusable="false">';
    if (kid === 'harry') s += '<path d="M42 31Q35 14 24 9M37 20q-7 3-15 1M78 31q7-17 18-22M83 20q7 3 15 1" fill="none" stroke="#7a4a21" stroke-width="5.5" stroke-linecap="round"/>' +
      '<ellipse cx="27" cy="46" rx="11" ry="7" transform="rotate(-25 27 46)" fill="' + c[1] + '"' + o + '/><ellipse cx="93" cy="46" rx="11" ry="7" transform="rotate(25 93 46)" fill="' + c[1] + '"' + o + '/>' +
      '<path d="M42 94q-13 5-15 16M78 94q13 5 15 16" fill="none" stroke="' + INK + '" stroke-width="13" stroke-linecap="round"/><path d="M42 94q-13 5-15 16M78 94q13 5 15 16" fill="none" stroke="' + c[1] + '" stroke-width="7.5" stroke-linecap="round"/>' +
      '<rect x="43" y="116" width="13" height="16" rx="5" fill="#4a2c12"' + o + '/><rect x="64" y="116" width="13" height="16" rx="5" fill="#4a2c12"' + o + '/>' +
      '<rect x="38" y="80" width="44" height="44" rx="18" fill="' + c[1] + '"' + o + '/>' + patternArt(F.pattern, 'harry') + '<ellipse cx="60" cy="105" rx="13" ry="14" fill="#f6dfc2"/>' +
      '<ellipse cx="60" cy="54" rx="31" ry="27" fill="' + c[1] + '"' + o + '/><ellipse cx="60" cy="66" rx="17" ry="12" fill="#f6dfc2"/>' +
      '<circle cx="60" cy="60" r="7.5" fill="#e3342f" stroke="' + INK + '" stroke-width="2.5"/><circle cx="57.5" cy="57.5" r="2" fill="#fff"/>' +
      eyesArt(F.eyes, [47, 73], 47, 4.4) + cheekArt(F.cheek, [36, 84], 58) + mouthArt(F.mouth, 60, 72, 8);
    else s += '<ellipse cx="29" cy="94" rx="21" ry="13" transform="rotate(-32 29 94)" fill="#d6ecff"' + o + '/><ellipse cx="91" cy="94" rx="21" ry="13" transform="rotate(32 91 94)" fill="#d6ecff"' + o + '/>' +
      '<path d="M28 60Q22 22 60 21q38 1 32 39q2 18-8 25H36q-10-7-8-25z" fill="' + c[2] + '"' + o + ' stroke-linejoin="round"/>' +
      '<path d="M46 92q-12 5-15 15M74 92q12 5 15 15" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="M46 92q-12 5-15 15M74 92q12 5 15 15" fill="none" stroke="#eef6ff" stroke-width="6.5" stroke-linecap="round"/>' +
      '<rect x="48" y="121" width="9" height="14" rx="4" fill="#eef6ff"' + o + '/><rect x="63" y="121" width="9" height="14" rx="4" fill="#eef6ff"' + o + '/>' +
      '<path d="M49 82h22l17 42q-28 9-56 0z" fill="' + c[1] + '"' + o + ' stroke-linejoin="round"/>' + (F.pattern === 'none' ? '<circle cx="51" cy="110" r="2.6" fill="#fff"/><circle cx="66" cy="101" r="2.6" fill="#fff"/><circle cx="72" cy="116" r="2.6" fill="#fff"/>' : patternArt(F.pattern, 'effie')) +
      '<circle cx="60" cy="56" r="25" fill="#eef6ff"' + o + '/><path d="M35 54q2-25 25-25t25 25q-11-13-25-11t-25 11z" fill="' + c[2] + '"' + o + ' stroke-linejoin="round"/>' +
      eyesArt(F.eyes, [50, 70], 58, 4) + cheekArt(F.cheek, [42, 78], 66) + mouthArt(F.mouth, 60, 68, 7);
    SLOTS.forEach(function(sl){ if (w[sl]) s += itemArt(w[sl], kid); });
    return s + '</svg>';
  }
  /* Colour and outfit are remembered on each screen. The level, and so what has been won, comes from the chart and is the same everywhere. */
  function lookOf(kid){ var l = V.look[kid] || {}, f = faceOf(Object.assign({ kid: kid }, l)); return { col: l.col || 0, wear: outfit(PRO ? PRO[kid].lv.n : 1, l.pick), eyes: f.eyes, mouth: f.mouth, cheek: f.cheek, pattern: f.pattern, kid: kid }; }
  function lookSig(){ return JSON.stringify(V.look) + (PRO ? PRO.harry.lv.n + '.' + PRO.effie.lv.n : ''); }
  function dollEl(kid, cls){ var el = h('span', { class: 'fig ' + (cls || ''), 'aria-hidden': 'true' }); el.innerHTML = dollSvg(kid, lookOf(kid)); return el; }
  function figure(r, cls){ return r.kid ? dollEl(r.kid, cls) : h('span', { class: 'fig bot ' + (cls || ''), 'aria-hidden': 'true', text: r.icon }); }
  function progress(){
    var out = {}, team = 0;
    ['harry', 'effie'].forEach(function(k){ var e = earnedBy(STATE, k); out[k] = { earned: e, lv: levelOf(e) }; team += e; });
    out.route = routeView(team); out.tree = treeView(STATE, Date.now());
    return out;
  }
  /* ---------- building a character ---------- */
  function itemPreview(it){
    var box = it.slot === 'hat' ? '22 -24 76 64' : it.slot === 'face' ? '24 28 72 38' : it.slot === 'neck' ? '30 70 60 46' : '74 54 50 80';
    return PETS[it.id] ? '<span class="ipet" aria-hidden="true">' + PETS[it.id] + '</span>' : '<svg class="iart" viewBox="' + box + '" aria-hidden="true" focusable="false">' + itemArt(it.id, 'harry') + '</svg>';
  }
  function viewDress(){
    var kid = G.kid, M = MASC[kid], lv = PRO[kid].lv, look = V.look[kid] || (V.look[kid] = { col: 0, pick: {} }), wear = outfit(lv.n, look.pick), nx = ITEMS.filter(function(it){ return it.lv === lv.n + 1; })[0];
    return [head('Build ' + M.name),
      h('div', { class: 'dseg', role: 'group', 'aria-label': 'Which character' }, ['harry', 'effie'].map(function(k){ return h('button', { class: 'chip', type: 'button', id: 'dress-' + k, 'data-act': 'dress-kid', 'data-v': k, 'aria-pressed': String(k === kid), text: MASC[k].name }); })),
      h('div', { class: 'dstage', 'data-kid': kid, 'data-stage': faceOf(look).stage }, dollEl(kid, 'big dance1'), h('p', { class: 'dlv', id: 'dress-lv', text: 'Level ' + lv.n })),
      h('p', { class: 'dnext', id: 'dress-next', text: lv.next ? lv.need + (lv.need === 1 ? ' more point' : ' more points') + ' to Level ' + lv.next + (nx ? ': ' + nx.name + '.' : '.') : 'Top level! You have it all.' }),
      h('p', { class: 'dh', text: 'Colour' }),
      h('div', { class: 'dcols' }, COLS[kid].map(function(c, i){ return h('button', { class: 'dcol', type: 'button', id: 'dcol-' + i, 'data-act': 'dress-col', 'data-v': String(i), 'aria-pressed': String((look.col || 0) === i), 'aria-label': c[0], style: { background: c[1] } }); })),
      [['eyes', 'Eyes'], ['mouth', 'Mouth'], ['cheek', 'Cheeks'], ['pattern', 'Pattern'], ['stage', 'Where to stand']].map(function(g){
        var cur = faceOf(Object.assign({ kid: kid }, look))[g[0]];
        return [h('p', { class: 'dh', text: g[1] }), h('div', { class: 'dpills' }, FACE[g[0]].map(function(o){ return h('button', { class: 'chip', type: 'button', id: 'dface-' + g[0] + '-' + o[0], 'data-act': 'dress-face', 'data-k': g[0], 'data-v': o[0], 'aria-pressed': String(cur === o[0]), text: o[1] }); }))];
      }),
      h('button', { class: 'btn', type: 'button', id: 'dress-random', 'data-act': 'dress-random', text: '🎲 Surprise me!' }),
      h('p', { class: 'dh', text: 'Things to wear' }),
      h('div', { class: 'ditems' }, ITEMS.map(function(it){
        var open = it.lv <= lv.n, on = wear[it.slot] === it.id, b = h('button', { class: 'ditem', type: 'button', id: 'ditem-' + it.id, 'data-act': 'dress-item', 'data-v': it.id, 'data-open': open ? '1' : '0', 'aria-pressed': String(on) });
        b.innerHTML = itemPreview(it);
        add(b, [h('b', { text: it.name }), h('small', { text: open ? (on ? 'On' : 'Tap to wear') : 'Level ' + it.lv })]);
        return b;
      })),
      h('button', { class: 'btn go big', type: 'button', id: 'dress-done', 'data-act': 'close', text: 'Done' })];
  }
  function openDress(kid){
    if (!KIDS[kid]) kid = V.kid;
    V.chat = null;
    if (!V.built[kid]){ V.built[kid] = true; savePrefs(); }
    openSheet({ view: 'dress', kid: kid });
    render();
  }
  /* ---------- the road to the Snow Giant ---------- */
  function paintRoute(){
    var rv = PRO.route;
    paint($('route'), [rv.team, rv.open, JSON.stringify(V.built), lookSig()].join('|'), function(){
      var rows = [h('div', { class: 'rstop', id: 'rstop-make', 'data-open': '1' },
        h('button', { class: 'rbtn', type: 'button', id: 'route-make', 'data-act': 'route-make', 'aria-label': 'Build your characters', style: { background: '#ffc41f' } }, h('span', { 'aria-hidden': 'true', text: (V.built.harry && V.built.effie) ? '✅' : '🪄' })),
        h('div', { class: 'rtxt' }, h('b', { text: 'Build your characters' }), h('span', { text: 'Make Rocket and Twinkle yours.' })))];
      ROUTE.forEach(function(r, i){
        var open = i < rv.open, here = i === rv.open - 1;
        rows.push(h('div', { class: 'rstop', id: 'rstop-' + r.id, 'data-open': open ? '1' : '0', 'data-here': here ? '1' : '0' },
          h('button', { class: 'rbtn', type: 'button', id: 'route-' + r.id, 'data-act': 'route-go', 'data-v': r.id, 'aria-label': r.name + (open ? '. Play.' : '. Locked.'), style: { background: open ? r.col : '#93a0bd' } }, h('span', { 'aria-hidden': 'true', text: open ? r.icon : '🔒' })),
          h('div', { class: 'rtxt' }, h('b', { text: (i + 1) + '. ' + r.name }), h('span', { text: open ? r.what : (r.at - rv.team) + ' more team points' })),
          here ? h('span', { class: 'rteam', 'aria-hidden': 'true' }, dollEl('harry', 'sm'), dollEl('effie', 'sm')) : null));
      });
      return rows;
    });
    $('route-say').textContent = 'Team points: ' + rv.team + '. ' + (rv.next ? rv.need + ' more to open ' + rv.next.name + '!' : 'Every place is open. Go and beat the Snow Giant!');
  }
  /* ---------- the family tree ---------- */
  function treeSvg(got, full){
    var spots = [[60, 34], [48, 52], [72, 54], [60, 70], [40, 78], [80, 80], [52, 94], [70, 98], [34, 104], [88, 106]], cols = ['#d9414f', '#ffc41f', '#2f9bff', '#c9a6ff', '#ff8a1f'], o = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"';
    var s = '<svg class="ftree" viewBox="0 0 120 136" role="img" aria-label="' + got + ' decorations on the tree"><rect x="53" y="112" width="14" height="20" fill="#7a4a21"' + o + '/><path d="M60 62l44 54H16z" fill="#0e8560"' + o + '/><path d="M60 36l36 48H24z" fill="#12a074"' + o + '/><path d="M60 12l28 40H32z" fill="#17b685"' + o + '/>';
    spots.forEach(function(p, i){ s += i < got ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="' + cols[i % cols.length] + '" stroke="' + INK + '" stroke-width="2.5"/>' : '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="none" stroke="#d6f5e8" stroke-width="2" stroke-dasharray="3 3"/>'; });
    return s + '<path d="M60 0l3.5 7.2 7.9 1.1-5.7 5.6 1.3 7.9-7-3.7-7 3.7 1.3-7.9-5.7-5.6 7.9-1.1z" fill="' + (full ? '#ffc41f' : '#fff') + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  }
  function paintTree(){
    var tv = PRO.tree, el = $('ftree'), fest = festive(Date.now());
    $('ftree-h').hidden = el.hidden = $('ftree-say').hidden = !fest;
    if (!fest) return;
    paint(el, tv.got + '|' + tv.full, function(){ var w = h('div', { class: 'ftwrap' }); w.innerHTML = treeSvg(tv.got, tv.full); return w; });
    $('ftree-say').textContent = tv.full ? 'The tree is full! Treat time for everyone!' : tv.got + ' of ' + tv.of + ' on the tree. ' + tv.need + (tv.need === 1 ? ' more point' : ' more points') + ' for the next one.';
  }
  /* ---------- the podium and the trophy shelf ---------- */
  function podiumEl(top, id){
    var order = [top[1], top[0], top[2]], cls = ['p2', 'p1', 'p3'], num = [2, 1, 3];
    return h('div', { class: 'podium', id: id || null }, order.map(function(r, i){
      return r ? h('div', { class: 'pcol ' + cls[i], 'data-kid': r.kid || null }, figure(r), h('b', { class: 'pn', text: r.name }),
        h('span', { class: 'pb' }, h('i', { text: String(num[i]) }), h('small', { text: r.pts + (r.pts === 1 ? ' point' : ' points') }))) : null;
    }));
  }
  function paintShelf(lg){
    paint($('shelf'), lg.history.map(function(w){ return w.week + ':' + w.harry.place + ':' + w.effie.place; }).join('|'), function(){
      if (!lg.history.length) return h('p', { class: 'shelf0', id: 'shelf-none', text: 'The race ends on Sunday night. Then the medals go here!' });
      return ['harry', 'effie'].map(function(k){
        return h('div', { class: 'shrow', 'data-kid': k }, h('b', { text: KIDS[k].name }), h('div', { class: 'shcups' }, lg.history.slice().reverse().map(function(w){
          var pl = w[k].place;
          return h('span', { class: 'cup', 'data-p': String(Math.min(pl, 4)) }, h('i', { 'aria-hidden': 'true', text: pl === 1 ? '🥇' : pl === 2 ? '🥈' : pl === 3 ? '🥉' : '🎗️' }), h('small', { text: ordinal(pl) }));
        })));
      });
    });
  }

  /* ---------- the 6 week plan on each child's chart ---------- */
  function paintPlan(kid, entries){
    var pv = planView(kid, entries, Date.now()), i = pv.before ? 0 : pv.after ? pv.weeks.length - 1 : pv.cur, w = pv.weeks[i], live = pv.cur >= 0;
    paint($('plan'), [kid, i, live ? 1 : 0, pv.weeks.map(function(x){ return x.done ? 1 : 0; }).join(''), w.missions.map(function(m){ return m.have; }).join(',')].join('|'), function(){
      return [h('div', { class: 'pweeks', id: 'plan-weeks', role: 'img', 'aria-label': 'Week ' + (i + 1) + ' of 6. ' + pv.done + ' weeks finished.' }, pv.weeks.map(function(x, ix){ return h('i', { class: x.done ? 'done' : (ix === i && live) ? 'now' : '', text: x.done ? '★' : String(ix + 1) }); })),
        h('p', { class: 'pwk', id: 'plan-week', text: pv.before ? 'Your plan starts on Monday!' : pv.after ? 'The 6 weeks are up. Well done!' : 'Week ' + w.n + ' of 6' }),
        h('p', { class: 'pfocus', id: 'plan-focus', text: (pv.before ? 'First up: ' : '') + w.name }),
        h('ul', { class: 'pmis', id: 'plan-list' }, w.missions.map(function(m, ix){
          var go = live && !m.done && (m.kind === 'sprint' || m.kind === 'div' || m.kind === 'skill' || m.kind === 'team' || m.kind === 'trace'), pr = !m.done && API ? (m.kind === 'sheet' ? String(m.v) : m.kind === 'write' ? (kid === 'harry' ? 'HW' : 'EW') + w.n : '') : '';
          return h('li', { class: 'pm', id: 'pm-' + ix, 'data-done': m.done ? '1' : '0', 'data-kind': m.kind },
            h('span', { class: 'ptick', 'aria-hidden': 'true', text: m.done ? '✓' : '' }),
            h('span', { class: 'ptxt' }, m.text, h('small', { text: m.need > 1 ? m.have + ' of ' + m.need : m.done ? 'Done' : 'To do' })),
            go ? h('button', { class: 'btn sm', type: 'button', id: 'pm-go-' + ix, 'data-act': 'plan-go', 'data-k': m.kind, 'data-v': String(m.v), text: 'Go' }) : pr ? h('button', { class: 'btn sm', type: 'button', id: 'pm-print-' + ix, 'data-act': 'print', 'data-v': pr, text: '🖨 Print' }) : null);
        })),
        w.done ? h('p', { class: 'pdone', id: 'plan-done', text: 'Week ' + w.n + ' done! You are a star!' }) : null,
        h('button', { class: 'btn sm pall', type: 'button', id: 'plan-all', 'data-act': 'plan-all', text: 'See all 6 weeks' })];
    });
  }

  /* ---------- Snail Trail: trace the letters with one finger, and stay on the trail ---------- */
  var T = null;
  var TRW = { harry: 6.5, effie: 9 };      /* half the width of the trail. Harry's is thinner. */
  var TZONE = { tall: 'Tall letter. Reach up to the sky!', small: 'Small letter. Stay in the grass!', tail: 'Tail letter. Dig under the ground!', num: 'Numbers are tall. Reach up to the sky!', cap: 'Capital letter. Reach up to the sky!' };
  function trailWeekSet(kid){ var pv = planView(kid, [], Date.now()); return PLAN[kid][pv.cur >= 0 ? pv.cur : pv.after ? PLAN[kid].length - 1 : 0].trace; }
  function trailOpen(setId){
    var kid = KIDS[V.kid] ? V.kid : 'harry';
    unlockAudio();
    if (G) closeSheet();
    if (V.party){ V.party = null; paintParty(); }
    T = { step: 'setup', kid: kid, set: trailSet(setId || trailWeekSet(kid)).id };
    $('trail').hidden = false;
    document.body.classList.add('lock');
    trailBuild();
  }
  function trailClose(){
    var el = $('trail');
    T = null;
    el.hidden = true; el.textContent = '';
    document.body.classList.remove('lock');
    render();
    setTimeout(autoBank, 250);
  }
  function trailStart(){
    var gm = trailGame(T.kid, T.set, Math.random);
    T = { step: 'play', kid: T.kid, set: gm.set, word: gm.word, g: gm.g, i: 0, stars: [], code: '' };
    trailGlyph();
  }
  /* Sets up the next letter: its strokes, with the snail at the start of the first one. */
  function trailGlyph(){
    T.ch = T.g[T.i]; T.st = trailStrokes(T.ch); T.si = 0; T.k = 0; T.slips = 0; T.on = false; T.armed = false; T.pd = false; T.done = false; T.msg = ''; T.last = null;
    trailBuild();
  }
  function trailBar(){
    return h('div', { class: 'sbar' }, h('b', { id: 'trail-name', text: 'Snail Trail' }),
      T.step === 'play' ? h('span', { class: 'cnt', id: 'trail-count', text: (T.i + 1) + ' of ' + T.g.length }) : null,
      h('button', { class: 'sbtn', type: 'button', id: 'trail-sound', 'data-act': 'trail-sound', 'aria-label': 'Sound', 'aria-pressed': String(!!V.sound) }, icon('say')),
      h('button', { class: 'sbtn', type: 'button', id: 'trail-x', 'data-act': 'trail-close', 'aria-label': 'Stop the game', text: '×' }));
  }
  function trailSvg(){
    var gl = GLYPHS[T.ch], ox = (150 - gl.w) / 2, oy = 22, R = TRW[T.kid], sr = Math.max(7, R), s;
    T.ox = ox; T.oy = oy;
    T.pp = T.st.map(function(st){ return st.map(function(p){ return (p[0] + ox).toFixed(1) + ',' + (p[1] + oy).toFixed(1); }); });
    s = '<svg id="tr-svg" viewBox="0 0 150 184" role="img" aria-label="Trace ' + (/[0-9]/.test(T.ch) ? 'the number ' : 'the letter ') + T.ch + '">' +
      '<rect class="tsky" x="0" y="0" width="150" height="72"/><rect class="tgrass" x="0" y="72" width="150" height="50"/><rect class="tsoil" x="0" y="122" width="150" height="62"/>' +
      '<path class="tln" d="M0 22H150"/><path class="tln mid" d="M0 72H150"/><path class="tln base" d="M0 122H150"/><path class="tln" d="M0 162H150"/>';
    T.pp.forEach(function(p, i){ s += '<polyline class="trb" id="tr-b' + i + '" points="' + p.join(' ') + '" style="stroke-width:' + (2 * R + 3) + '"/>'; });
    T.pp.forEach(function(p, i){ s += '<polyline class="trr" id="tr-r' + i + '" points="' + p.join(' ') + '" style="stroke-width:' + (2 * R) + '"/>'; });
    T.pp.forEach(function(p, i){ s += '<polyline class="trd" id="tr-d' + i + '" points="" style="stroke-width:' + (2 * R) + '"/>'; });
    return s + '<polyline class="trg" id="tr-guide" points=""/><g id="tr-inks"></g><g id="tr-nums"></g><path class="tarr" id="tr-arrow" d="M-4.5 -4.5L4.5 0L-4.5 4.5Z"/>' +
      '<g id="tr-snail"><circle r="' + sr + '"/><text y="' + (sr * 0.52).toFixed(1) + '" text-anchor="middle" font-size="' + (sr * 1.4).toFixed(1) + '">🐌</text></g></svg>';
  }
  /* Moves the snail and colours in the part of the trail it has done. */
  function trailSnail(){
    var pts = T.st[T.si], p = pts[T.k], sn = $('tr-snail'), ar = $('tr-arrow'), q, a;
    $('tr-d' + T.si).setAttribute('points', T.done ? T.pp[T.si].join(' ') : T.pp[T.si].slice(0, T.k + 1).join(' '));
    sn.setAttribute('transform', 'translate(' + (p[0] + T.ox).toFixed(1) + ' ' + (p[1] + T.oy).toFixed(1) + ')');
    sn.style.display = T.done ? 'none' : '';
    if (!T.done && T.k === 0 && pts.length > 7){
      q = pts[5]; a = pts[3];
      ar.setAttribute('transform', 'translate(' + (q[0] + T.ox).toFixed(1) + ' ' + (q[1] + T.oy).toFixed(1) + ') rotate(' + (Math.atan2(q[1] - a[1], q[0] - a[0]) * 180 / Math.PI).toFixed(0) + ')');
      ar.style.display = '';
    } else ar.style.display = 'none';
  }
  function trailPaint(){
    var n = T.st.length, nums = '', i, p;
    if (!$('tr-svg')) return;
    for (i = 0; i < n; i++){
      $('tr-b' + i).setAttribute('class', 'trb' + (!T.done && i > T.si ? ' later' : ''));
      $('tr-r' + i).setAttribute('class', 'trr' + (!T.done && i > T.si ? ' later' : ''));
      if (i !== T.si) $('tr-d' + i).setAttribute('points', (T.done || i < T.si) ? T.pp[i].join(' ') : '');
      if (!T.done && i > T.si){ p = T.st[i][0]; nums += '<g transform="translate(' + (p[0] + T.ox).toFixed(1) + ' ' + (p[1] + T.oy).toFixed(1) + ')"><circle class="tnum" r="5.4"/><text class="tnumt" y="2.7" text-anchor="middle">' + (i + 1) + '</text></g>'; }
    }
    $('tr-nums').innerHTML = nums;
    $('tr-guide').setAttribute('points', T.done ? '' : T.pp[T.si].join(' '));
    trailSnail();
  }
  function trailFoot(){
    var f = $('trail-foot'), st;
    if (!f) return;
    f.textContent = '';
    if (!T.done){ add(f, h('p', { class: 'tmsg', id: 'trail-msg', text: T.msg || (T.si ? 'Now the next bit. Start on the snail.' : 'Start on the snail. Go slow!') })); return; }
    st = T.stars[T.i];
    add(f, [h('p', { class: 'tstars', id: 'trail-stars', role: 'img', 'aria-label': st + ' out of 3 stars' }, [0, 1, 2].map(function(i){ return h('span', { class: i < st ? 'on' : '', text: '★' }); })),
      h('p', { class: 'tmsg', id: 'trail-msg', text: st === 3 ? 'You stayed on the trail!' : st === 2 ? 'Good! Nearly all on the trail.' : 'Well done. Go slow next time.' }),
      h('div', { class: 'two' },
        h('button', { class: 'btn big', type: 'button', id: 'trail-again', 'data-act': 'trail-again', text: 'Again' }),
        h('button', { class: 'btn go big', type: 'button', id: 'trail-next', 'data-act': 'trail-next', text: T.i === T.g.length - 1 ? 'Finish' : 'Next' }))]);
  }
  /* Makes the board as big as the screen allows, keeping its shape, so a finger maps straight onto the letter. */
  function trailFit(){
    var w = $('trail-wrap'), b = $('trail-board'), sc;
    if (!w || !b) return;
    sc = Math.min((w.clientWidth - 10) / 150, (w.clientHeight - 10) / 184);
    if (!(sc > 1)) sc = 1;
    b.style.width = Math.floor(150 * sc) + 'px'; b.style.height = Math.floor(184 * sc) + 'px';
  }
  function trailBuild(){
    var root = $('trail'), board, zone, worth, how = 'Trace the letters with your finger. Go slow. Stay on the trail!';
    root.textContent = '';
    if (T.step === 'setup'){
      add(root, [trailBar(), h('div', { class: 'scard', id: 'trail-setup' },
        h('p', { class: 'sbig', 'aria-hidden': 'true', text: '🐌' }),
        h('h2', { id: 'trail-title', text: 'Help the snail!' }),
        h('p', { class: 'sub', id: 'trail-how', text: how }),
        hear('trail-hear', 4, how),
        h('div', { class: 'opts tsets', role: 'group', 'aria-label': 'What to trace' }, TSETS.map(function(s){ return h('button', { class: 'chip', type: 'button', id: 'trail-set-' + s.id, 'data-act': 'trail-set', 'data-v': s.id, 'aria-pressed': String(T.set === s.id), text: s.name }); })),
        h('button', { class: 'btn go big', type: 'button', id: 'trail-go', 'data-act': 'trail-go', text: 'Go!' }))]);
      return;
    }
    if (T.step === 'done'){
      worth = gameWorth(T.kid, T.code);
      add(root, [trailBar(), h('div', { class: 'scard', id: 'trail-end' },
        h('p', { class: 'sbig', 'aria-hidden': 'true', text: '🐌' }),
        h('h2', { id: 'trail-title', text: 'The snail is home!' }),
        h('p', { class: 'tsum', id: 'trail-sum' }, T.g.map(function(c, i){ return h('span', null, h('b', { text: c }), h('i', { text: '★★★'.slice(0, T.stars[i] || 0) })); })),
        h('div', { class: 'sres', id: 'trail-res', 'data-kid': T.kid },
          h('b', { text: KIDS[T.kid].name + ': ' + T.right + ' out of ' + T.g.length + ' with 3 stars' }),
          h('span', { text: worth ? 'You win ' + pts(worth) + '!' : 'No points this time. 3 games a day win points.' }),
          V.writer ? null : h('span', { class: 'codebig', id: 'trail-code', text: fmtCode(T.code) })),
        h('p', { class: 'sub', id: 'trail-end-how', text: V.writer ? 'Tap Finish to save the points.' : 'Show a grown-up the code to get the points.' }),
        h('div', { class: 'two' },
          h('button', { class: 'btn big', type: 'button', id: 'trail-done', 'data-act': 'trail-close', text: 'Finish' }),
          h('button', { class: 'btn go big', type: 'button', id: 'trail-more', 'data-act': 'trail-new', text: 'Play again' })))]);
      return;
    }
    zone = glyphZone(T.ch);
    board = h('div', { class: 'tboard', id: 'trail-board' });
    add(root, [trailBar(),
      T.word ? h('p', { class: 'tword', id: 'trail-word', 'aria-label': 'The word is ' + T.word }, T.g.map(function(c, ix){ return h('span', { class: ix < T.i ? 'got' : ix === T.i ? 'now' : '', text: c }); })) : null,
      h('div', { class: 'tsay' }, h('p', { id: 'trail-say', text: TZONE[zone] }), hear('trail-hear', 5, TZONE[zone])),
      h('div', { class: 'twrap', id: 'trail-wrap' }, board),
      h('div', { class: 'tfoot', id: 'trail-foot' })]);
    board.innerHTML = trailSvg();
    trailFit(); trailPaint(); trailFoot();
  }
  function trailXY(ev){ var r = $('tr-svg').getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 150 - T.ox, (ev.clientY - r.top) / r.height * 184 - T.oy]; }
  /* The child's own line, so they can see how well they stayed in the lines. */
  function trailInk(p){
    var el = document.createElementNS(SVGNS, 'polyline');
    el.setAttribute('class', 'tri'); $('tr-inks').appendChild(el);
    T.ink = el; T.inkp = []; trailInkTo(p);
  }
  function trailInkTo(p){ T.inkp.push((p[0] + T.ox).toFixed(1) + ',' + (p[1] + T.oy).toFixed(1)); T.ink.setAttribute('points', T.inkp.join(' ')); }
  function trailFlash(cls){ var b = $('trail-board'); if (!b) return; b.classList.add(cls); setTimeout(function(){ b.classList.remove(cls); }, 500); }
  /* The finger has to start on the snail. */
  function trailEngage(p, first){
    var pts = T.st[T.si], R = TRW[T.kid], q = pts[T.k], d = Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]));
    if (d > Math.max(R * 1.8, 12)){ if (first){ T.msg = 'Start on the snail.'; trailFoot(); trailFlash('nudge'); } return; }
    T.on = true; T.armed = false;
    trailInk(p);
    if (pts.length <= 3){ T.k = pts.length - 1; trailStrokeDone(); return; }      /* a dot: one tap does it */
    trailMoveTo(p);
  }
  /* One small step of the finger: the snail moves on, or a slip off the trail is counted. */
  function trailMoveTo(p){
    var pts = T.st[T.si], R = TRW[T.kid], r = trailStep(pts, T.k, p[0], p[1], R * 1.25), q = pts[T.k];
    trailInkTo(p);
    if (r >= 0){
      T.armed = true;
      if (r !== T.k){ T.k = r; if (r >= pts.length - 1) trailStrokeDone(); else trailSnail(); }
      return;
    }
    if (T.armed){
      T.on = false; T.slips++; T.msg = 'Oops! Go back to the snail.';
      T.ink.setAttribute('class', 'tri off');
      trailFoot(); trailFlash('bad'); beep(false);
    } else if (Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])) > Math.max(R * 1.8, 12) * 1.5) T.on = false;
  }
  function trailStrokeDone(){
    T.on = false; T.armed = false;
    if (T.si < T.st.length - 1){ T.si++; T.k = 0; T.msg = ''; sfx('pop'); trailPaint(); trailFoot(); return; }
    T.done = true; T.pd = false;
    T.stars[T.i] = Math.max(T.stars[T.i] || 0, trailStars(T.slips));
    trailPaint(); trailFoot();
    beep(true, T.stars[T.i] * 2);
    if (T.stars[T.i] === 3) burst(36, true);
  }
  function trailDown(ev){
    var svg = $('tr-svg'), p;
    if (!T || T.step !== 'play' || T.done || !svg || !ev.target || !svg.contains(ev.target)) return;
    if ((ev.pointerType === 'mouse' && ev.button !== 0) || (T.pd && ev.pointerId !== T.pid)) return;
    ev.preventDefault();
    try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
    T.pd = true; T.pid = ev.pointerId;
    p = trailXY(ev); T.last = p;
    trailEngage(p, true);
  }
  function trailMove(ev){
    var p, n, j, a;
    if (!T || T.step !== 'play' || !T.pd || T.done || ev.pointerId !== T.pid) return;
    ev.preventDefault();
    p = trailXY(ev); a = T.last || p; T.last = p;
    if (!T.on){ trailEngage(p, false); return; }
    n = Math.max(1, Math.ceil(Math.sqrt((p[0] - a[0]) * (p[0] - a[0]) + (p[1] - a[1]) * (p[1] - a[1])) / 2));
    for (j = 1; j <= n && T.on && !T.done; j++) trailMoveTo([a[0] + (p[0] - a[0]) * j / n, a[1] + (p[1] - a[1]) * j / n]);
  }
  function trailUp(ev){ if (T && ev.pointerId === T.pid){ T.pd = false; T.on = false; T.armed = false; } }
  function trailFinish(){
    T.right = T.stars.filter(function(s){ return s === 3; }).length;
    T.code = freshCode(trailCode(T.kid, T.set, T.g.length, T.right, new Date().getDate()));
    V.waiting.push({ code: T.code, kid: T.kid, at: Date.now() });
    V.waiting = V.waiting.slice(-12);
    savePrefs();
    T.step = 'done';
    trailBuild();
    burst(160); jingle(true);
  }

  /*__NET__*/

  /*__ISLE_UI__*/

  /* ---------- the big race: both children and the robots ---------- */
  function spotLine(name, sp){
    return sp.place === 1 ? name + ' is 1st! Top of the race!' : name + ' is ' + ordinal(sp.place) + '. Get ' + sp.up.need + ' more to pass ' + sp.up.name + '.';
  }
  function paintLeagueStrip(D){
    var sp = D.spot, K = KIDS[D.kid];
    paint($('lg-strip'), [D.kid, sp.place, sp.pts, sp.up ? sp.up.name + sp.up.need : ''].join('|'), function(){
      return [h('span', { id: 'lg-line' }, h('b', { text: 'The big race: ' }), spotLine(K.name, sp)),
        h('button', { class: 'btn sm', type: 'button', id: 'lg-go', 'data-act': 'league', text: 'See the race' })];
    });
  }
  function paintLeague(lg){
    var top = Math.max(1, lg.rows[0].pts), talk = V.botTalk, list = $('league'), wrap = $('podium-wrap'), go = Date.now() - (V.lgGo || 0) < 2500, sig = lg.rows.map(function(r){ return r.id + ':' + r.pts; }).join(',') + '|' + V.me + '|' + lookSig();
    list.classList.toggle('go', go); wrap.classList.toggle('go', go);
    paint(wrap, sig, function(){ return podiumEl(lg.rows.slice(0, 3), 'podium'); });
    paint(list, sig + '|' + (talk ? talk.id + talk.n : ''), function(){
      return lg.rows.map(function(r, i){
        var on = !!talk && talk.id === r.id;
        return h('li', { class: 'lrow', id: 'lg-' + r.id, 'data-p': String(r.place), 'data-kid': r.kid || null, 'data-bot': r.bot ? '1' : null, 'data-talk': on ? '1' : null },
          h('span', { class: 'lp', text: String(r.place) }),
          h('button', { class: 'lgo', type: 'button', id: 'lgo-' + r.id, 'data-act': 'bot', 'data-id': r.id, 'aria-label': r.name + '. Tap to hear.' },
            h('span', { class: 'ln' }, r.name + (r.kid && V.me === r.kid ? ' (you)' : ''), r.bot ? h('small', { text: ' robot' }) : null),
            h('span', { class: 'ltrack', 'aria-hidden': 'true' }, h('span', { class: 'lrun', style: { left: (6 + 86 * r.pts / top).toFixed(1) + '%', '--i': String(i) } }, figure(r, 'sm'))),
            on ? h('span', { class: 'lbub', id: 'lg-bub', text: talk.text }) : null),
          h('span', { class: 'lv', text: String(r.pts) }));
      });
    });
    $('league-say').textContent = spotLine(KIDS.harry.name, leagueSpot(lg, 'harry')) + ' ' + spotLine(KIDS.effie.name, leagueSpot(lg, 'effie'));
    $('league-note').textContent = 'The robots are pretend. They play after school. ' + (lg.next ? lg.next.name + ' plays at ' + (lg.next.hour - 12) + ' o’clock!' : 'They have all played today.') + (new Date().getDay() === 0 ? ' The race ends tonight!' : '');
  }

  /* ---------- Snowball Splat: one or two players on one screen. A right answer makes a snowball. Tap a snowman to throw it. ---------- */
  var S = null;
  var SPLATS = ['SPLAT!', 'POW!', 'SPLOSH!', 'WHUMP!', 'BOOF!'];
  var SNOWMAN = '<svg viewBox="0 0 80 104" aria-hidden="true" focusable="false"><g class="bd"><path class="arm" d="M17 68L3 54M63 68l14-14"/><circle cx="40" cy="74" r="26"/><circle class="dot" cx="40" cy="66" r="2.6"/><circle class="dot" cx="40" cy="78" r="2.6"/></g>' +
    '<g class="hd"><circle cx="40" cy="36" r="17"/><path class="scarf" d="M24 46q16 10 32 0v8q-16 9-32 0z"/><rect class="hat" x="27" y="3" width="26" height="18" rx="2"/><rect class="hat" x="19" y="19" width="42" height="5" rx="2.5"/>' +
    '<circle class="dot" cx="33.5" cy="33" r="2.4"/><circle class="dot" cx="46.5" cy="33" r="2.4"/><path class="nose" d="M40 37l14 3-14 3z"/><path class="mouth" d="M33 43q7 5 14 0"/></g></svg>';
  function sfx(kind){
    if (!V.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended' && AC.resume) AC.resume();
      var t = AC.currentTime, o, g, b, d, i, src, f;
      if (kind === 'splat'){
        b = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.16), AC.sampleRate); d = b.getChannelData(0);
        for (i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
        src = AC.createBufferSource(); src.buffer = b; f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
        g = AC.createGain(); g.gain.value = 0.5; src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t);
        return;
      }
      o = AC.createOscillator(); g = AC.createGain(); o.type = 'sine';
      if (kind === 'throw'){ o.frequency.setValueAtTime(760, t); o.frequency.exponentialRampToValueAtTime(240, t + 0.2); }
      else { o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.1); }
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.25);
    } catch (e) {}
  }
  /* What a finished game will be worth when it is banked: nothing after the third game of the day. */
  function gameWorth(kid, code){
    var t = today(), info = gameEntryFields(decodeGame(code), STATE, t), others;
    if (!info.ok) return 0;
    others = waitingFor(kid).filter(function(w){ return w.code !== code && dayKey(new Date(w.at)) === t; }).length;
    return (info.capped || STATE.log.filter(function(e){ return e.kid === kid && e.kind === 'game' && e.day === t; }).length + others >= 3) ? 0 : info.score.points;
  }
  var GIANT = SNOWMAN.replace('<path class="mouth" d="M33 43q7 5 14 0"/>', '<path class="brow" d="M27 25l11 5M53 25l-11 5"/><path class="mouth" d="M33 46q7-6 14 0"/>');
  function snowPlayer(kid, place){
    var s = strongOf(), nt = nextTable(), easy = s.filter(function(t){ return t !== nt; }), tables = kid === 'harry' ? [nt].concat(easy.length ? [pick(easy, Math.random)] : []) : null;
    return { kid: kid, tables: tables, qs: teamQuestions(kid, place, tables, Math.random), i: 0, tries: 0, right: 0, hits: 0, st: 'ask', bad: [], busy: false, code: '', men: [0, 1, 2].map(function(){ return { st: 'up', gold: false }; }) };
  }
  /* Sound on an iPad has to be started by a whole tap. After that the game can make its noises on any touch. */
  /* iPhones and iPads: play sound even when the silent switch is on (Safari 17+), and wake the audio on the first touch. */
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  /* Older iPads (before iOS 17) mute Web Audio when the silent switch is on or the volume buttons are set to "ringer".
     Playing a tiny silent <audio> clip from a touch moves the page into "media playback", so the game music, sounds
     and voices play like a video would. Every touch also wakes the audio if iOS paused it (phone call, screen locked). */
  var MEDIA_EL = null;
  function mediaPause(on){ try { if (!MEDIA_EL) return; if (on) MEDIA_EL.pause(); else if (MEDIA_EL.paused) { var p = MEDIA_EL.play(); if (p && p.catch) p.catch(function(){}); } } catch (e) {} }
  var SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=', MEDIA_ON = false;
  function mediaPlayback(){
    if (MEDIA_ON) return;
    try { var a = MEDIA_EL = new window.Audio(SILENT_WAV); a.setAttribute('playsinline', ''); a.loop = true; a.volume = 0.01; var p = a.play(); MEDIA_ON = true; if (p && p.catch) p.catch(function(){ MEDIA_ON = false; }); } catch (e) {}
  }
  function unlockAudio(){
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e0) {}
    mediaPlayback();
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running' && AC.resume) AC.resume(); } catch (e) {}
  }
  /* iPhone: a double tap or a pinch zoomed the whole page in, with no way back out. Stop the page zooming; the game has its own zoom. */
  try {
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function(ev){ document.addEventListener(ev, function(e){ e.preventDefault(); }, { passive: false }); });
    ['selectstart', 'contextmenu'].forEach(function(ev){ document.addEventListener(ev, function(e){ var t = e.target; if (t && t.closest && t.closest('#isle') && !/INPUT|TEXTAREA/.test(t.tagName)) e.preventDefault(); }); });      /* no Copy/Select box in the game */
    document.addEventListener('dblclick', function(e){ e.preventDefault(); }, { passive: false });
  } catch (e) {}
  try {
    ['touchend', 'pointerdown', 'keydown'].forEach(function(ev){ document.addEventListener(ev, function(){ if (!AC || AC.state !== 'running' || !MEDIA_ON) unlockAudio(); }, true); });
    document.addEventListener('visibilitychange', function(){ if (!document.hidden && AC && AC.state !== 'running' && AC.resume) try { AC.resume(); } catch (e) {} });
  } catch (e) {}
  function placeOpen(id){ var i; for (i = 0; i < PRO.route.open; i++) if (ROUTE[i].id === id) return true; return false; }
  function placeOf(id){ var i; for (i = 0; i < ROUTE.length; i++) if (ROUTE[i].id === id) return ROUTE[i]; return ROUTE[0]; }
  function snowOpen(place){
    unlockAudio();
    if (G) closeSheet();
    if (V.party){ V.party = null; paintParty(); }
    S = { step: 'setup', place: placeOpen(place) ? place : ROUTE[Math.max(0, PRO.route.open - 1)].id };
    $('snow').hidden = false;
    document.body.classList.add('lock');
    snowBuild();
  }
  function snowClose(){
    var el = $('snow');
    if (S && S.timer) clearInterval(S.timer);
    S = null;
    el.hidden = true; el.textContent = '';
    document.body.classList.remove('lock');
    render();
    setTimeout(autoBank, 250);
  }
  function snowStart(who){
    var place = S.place;
    S = { step: 'play', place: place, who: who, P: {}, total: 0, arm: 0, hp: 0, max: 0, timer: 0 };
    who.forEach(function(k){ S.P[k] = snowPlayer(k, place); S.max += S.P[k].qs.length; });
    S.hp = S.max;
    snowBuild();
    if (place === 'giant' && !still()) S.timer = setInterval(giantThrowsBack, 9000);
  }
  function snowBar(){
    return h('div', { class: 'sbar' }, h('b', { id: 'snow-name', text: S.place === 'hill' ? 'Snowball Splat' : placeOf(S.place).name }),
      (S.step === 'play' && !S.hands) ? h('span', { class: 'cnt', id: 'snow-count', text: 'Hit: 0' }) : null,
      h('button', { class: 'sbtn', type: 'button', id: 'snow-sound', 'data-s': 'sound', 'aria-label': 'Sound', 'aria-pressed': String(!!V.sound) }, icon('say')),
      h('button', { class: 'sbtn', type: 'button', id: 'snow-x', 'data-s': 'quit', 'aria-label': 'Stop the game', text: '×' }));
  }
  function snowBuild(){
    var root = $('snow'), flakes = [], R = placeOf(S.place), giant = S.place === 'giant', i;
    root.textContent = '';
    root.setAttribute('data-step', S.step); root.setAttribute('data-place', S.place);
    for (i = 0; i < 12; i++) flakes.push(h('i', { class: 'flake', style: { left: ((i * 8.6 + 3) % 100).toFixed(1) + '%', 'animation-duration': (6 + (i * 37 % 50) / 10) + 's', 'animation-delay': '-' + (i * 53 % 80) / 10 + 's', 'font-size': (11 + i * 5 % 9) + 'px' }, text: '❄' }));
    if (S.step === 'setup'){
      add(root, [flakes, snowBar(), h('div', { class: 'scard', id: 'snow-setup' },
        h('p', { class: 'sbig', 'aria-hidden': 'true', text: R.icon }),
        PRO.route.open > 1 ? h('div', { class: 'splaces', role: 'group', 'aria-label': 'Where to play' }, ROUTE.slice(0, PRO.route.open).map(function(r){
          return h('button', { class: 'chip', type: 'button', id: 'snow-place-' + r.id, 'data-s': 'place', 'data-v': r.id, 'aria-pressed': String(r.id === S.place), text: r.icon + ' ' + r.name });
        })) : null,
        h('h2', { id: 'snow-title', text: 'Who is playing?' }),
        h('button', { class: 'btn big', type: 'button', id: 'snow-who-harry', 'data-s': 'who', 'data-v': 'harry', text: KIDS.harry.name }),
        h('button', { class: 'btn big', type: 'button', id: 'snow-who-effie', 'data-s': 'who', 'data-v': 'effie', text: KIDS.effie.name }),
        h('button', { class: 'btn gold big', type: 'button', id: 'snow-who-both', 'data-s': 'who', 'data-v': 'both', text: KIDS.harry.name + ' and ' + KIDS.effie.name }),
        h('p', { class: 'sub', id: 'snow-what', text: S.place === 'tree' ? 'Count the baubles onto the tree. Two players take turns.' : S.place === 'farm' ? 'Share the carrots. Be fair to every reindeer! Two players take turns.' : giant ? 'Work as a team. Every right answer is a snowball for the Snow Giant!' : S.place === 'wood' ? 'Read the words to make a snowball. Then tap a snowman to throw it!' : S.place === 'mix' ? 'Sums and reading take turns. Then tap a snowman!' : 'Get a sum right to make a snowball. Then tap a snowman to throw it!' }))]);
      return;
    }
    if (S.step === 'done'){
      add(root, [flakes, snowBar(), h('div', { class: 'scard', id: 'snow-end' },
        h('p', { class: 'sbig', 'aria-hidden': 'true', text: giant ? '🏆' : S.place === 'tree' ? '🎄' : S.place === 'farm' ? '🥕' : '⛄' }),
        h('h2', { id: 'snow-title', text: giant ? 'You beat the Snow Giant!' : S.place === 'tree' ? 'The tree looks great!' : S.place === 'farm' ? 'The reindeer are full!' : 'You hit ' + S.total + ' snowmen!' }),
        S.who.map(function(k){
          var p = S.P[k], worth = gameWorth(k, p.code);
          return h('div', { class: 'sres', id: 'snow-res-' + k, 'data-kid': k },
            h('b', { text: KIDS[k].name + ': ' + p.right + ' out of ' + p.qs.length }),
            h('span', { text: worth ? 'You win ' + pts(worth) + '!' : 'No points this time. 3 games a day win points.' }),
            V.writer ? null : h('span', { class: 'codebig', id: 'snow-code-' + k, text: fmtCode(p.code) }));
        }),
        h('p', { class: 'sub', id: 'snow-how', text: V.writer ? 'Tap Finish to save the points.' : 'Show a grown-up the code to get the points.' }),
        h('div', { class: 'two' },
          h('button', { class: 'btn big', type: 'button', id: 'snow-done', 'data-s': 'close', text: 'Finish' }),
          h('button', { class: 'btn go big', type: 'button', id: 'snow-again', 'data-s': 'again', text: 'Play again' })))]);
      return;
    }
    if (S.hands){ handsBuild(root); return; }
    add(root, [snowBar(),
      h('div', { class: 'sfield', id: 'snow-field', 'data-place': S.place }, flakes, h('span', { class: 'smoon', 'aria-hidden': 'true', text: '🌙' }),
        giant ? giantEl() : S.who.map(function(k){
          return h('div', { class: 'sside', id: 'snow-side-' + k, 'data-kid': k, 'data-name': S.who.length > 1 ? KIDS[k].name : null, 'data-aim': '0' }, S.P[k].men.map(function(m, ix){
            var b = h('button', { class: 'sman', type: 'button', id: 'sm-' + k + '-' + ix, 'data-s': 'man', 'data-kid': k, 'data-i': String(ix), 'data-st': 'up', 'data-gold': '0', style: { '--d': '-' + (ix * 0.7) + 's' }, 'aria-label': 'Snowman' });
            b.innerHTML = SNOWMAN;
            return b;
          }));
        })),
      h('div', { class: 'spanels', style: { '--n': String(S.who.length) } }, S.who.map(function(k){ return h('div', { class: 'spanel', id: 'snow-p-' + k, 'data-kid': k }); }))]);
    S.who.forEach(snowPanel);
  }
  function giantEl(){
    var b = h('button', { class: 'sman sgiant', type: 'button', id: 'snow-giant', 'data-s': 'giant', 'data-mood': '3', 'aria-label': 'The Snow Giant. Tap to throw.' });
    b.innerHTML = GIANT;
    return [h('div', { class: 'ghp', id: 'snow-hp', role: 'img', 'aria-label': 'Snow Giant: ' + S.hp + ' left' }, h('b', { text: 'Snow Giant' }), h('span', { class: 'gbar' }, h('i', { id: 'snow-hp-bar', style: { width: '100%' } }))), b];
  }
  function snowPanel(kid){
    var p = S.P[kid], el = $('snow-p-' + kid), side = $('snow-side-' + kid), q = p.qs[Math.min(p.i, p.qs.length - 1)], K = KIDS[kid], giant = S.place === 'giant', top, wait;
    if (!el) return;
    top = h('div', { class: 'sphead' }, h('b', { text: K.name }),
      h('div', { class: 'spips', id: 'snow-pips-' + kid, role: 'img', 'aria-label': p.hits + ' of ' + p.qs.length + ' hit' }, p.qs.map(function(x, i){ return h('i', { class: i < p.hits ? 'on' : '' }); })));
    el.setAttribute('data-st', p.st);
    if (side) side.setAttribute('data-aim', (p.st === 'ball' || p.st === 'done') ? '1' : '0');
    el.textContent = '';
    if (p.st === 'ask' || p.st === 'fix'){
      wait = p.st === 'fix' ? 0 : q.read ? (kid === 'effie' ? 6 : 12) : (kid === 'effie' ? 4 : 9);
      add(el, [top,
        h('p', { class: 'sq' + (q.kind === 'pics' ? ' word' : q.emoji ? ' pict' : (q.long || q.show.length > 12) ? ' long' : ''), id: 'snow-q-' + kid, text: q.show }),
        (!q.read && el.clientWidth >= 300) ? picture(q.pic) : null,
        p.st === 'fix' ? h('p', { class: 'sfix', id: 'snow-fix-' + kid, role: 'alert', text: 'Not quite. ' + (q.read ? q.fix : q.fix + '. Tap ' + q.ans + '.') }) : null,
        h('div', { class: 'sopts ' + q.kind }, q.opts.map(function(t, i){
          var ok = t === q.ans;
          return h('button', { class: 'sopt' + (p.st === 'fix' && ok ? ' hint' : ''), type: 'button', id: 'so-' + kid + '-' + i, 'data-s': 'ans', 'data-kid': kid, 'data-v': String(i), disabled: p.bad.indexOf(i) >= 0 || (p.st === 'fix' && !ok), text: t });
        })),
        hear('snow-say-' + kid, wait, p.st === 'fix' ? q.fix : q.say, 'data-s')]);
    } else if (p.st === 'ball' || p.st === 'fly') add(el, [top,
      giant ? h('button', { class: 'sball0', type: 'button', id: 'snow-ball-' + kid, 'data-s': 'throw', 'data-kid': kid, 'aria-label': 'Throw the snowball' }) : h('div', { class: 'sball0', id: 'snow-ball-' + kid, 'aria-hidden': 'true' }),
      h('p', { class: 'sgo', id: 'snow-go-' + kid, text: p.st === 'ball' ? (giant ? 'Snowball! Tap it to throw!' : 'Snowball! Tap a snowman!') : 'Wheee!' })]);
    else add(el, [top,
      h('p', { class: 'sbig', 'aria-hidden': 'true', text: '🎉' }),
      h('p', { class: 'sgo', id: 'snow-done-' + kid, text: 'All done! Well done, ' + K.name + '!' }),
      S.who.some(function(k){ return S.P[k].st !== 'done'; }) ? h('p', { class: 'sub', text: giant ? 'Cheer for your team!' : 'Tap your snowmen for fun!' }) : null]);
  }
  function snowAnswer(kid, i){
    var p = S.P && S.P[kid], q = p && p.qs[p.i];
    if (!q || (p.st !== 'ask' && p.st !== 'fix') || !(i >= 0) || i >= q.opts.length) return;
    if (q.opts[i] === q.ans){
      if (p.st === 'ask' && !p.tries) p.right++;
      p.st = 'ball'; sfx('pop');
    } else {
      p.tries++; p.bad.push(i); p.st = 'fix'; beep(false);
    }
    snowPanel(kid);
  }
  function centre(el){ var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function snowWord(pt, text, gold){
    var el = h('div', { class: 'splat' + (gold ? ' gold' : ''), 'aria-hidden': 'true', style: { left: pt[0].toFixed(0) + 'px', top: pt[1].toFixed(0) + 'px' }, text: text });
    $('snow').appendChild(el);
    setTimeout(function(){ if (el.parentNode) el.parentNode.removeChild(el); }, 760);
  }
  function snowFly(a, b, dur){
    var ball;
    function tr(p, s){ return 'translate(' + p[0].toFixed(0) + 'px,' + p[1].toFixed(0) + 'px) scale(' + s + ')'; }
    if (!dur) return;
    ball = h('div', { class: 'sfly', 'aria-hidden': 'true', style: { transform: tr(a, 1.3) } });
    $('snow').appendChild(ball);
    try { ball.animate([{ transform: tr(a, 1.3), easing: 'ease-out' }, { transform: tr([(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 110], 1), easing: 'ease-in' }, { transform: tr(b, 0.6) }], { duration: dur, fill: 'forwards' }); }
    catch (e) { ball.style.transform = tr(b, 0.6); }
    setTimeout(function(){ if (ball.parentNode) ball.parentNode.removeChild(ball); }, dur + 30);
  }
  /* After a hit that counts: the next question, or this player is done. */
  function snowNext(kid){
    var p = S.P[kid], c = $('snow-count');
    p.hits++; S.total++;
    if (c) c.textContent = 'Hit: ' + S.total;
    p.i++; p.tries = 0; p.bad = [];
    if (p.i >= p.qs.length){ p.st = 'done'; S.who.forEach(snowPanel); }
    else { p.st = 'ask'; snowPanel(kid); }
  }
  function snowThrow(kid, i){
    var p = S.P && S.P[kid], m = p && p.men[i], man = $('sm-' + kid + '-' + i), free, a, b, dur;
    if (!m || !man || m.st !== 'up' || p.busy) return;
    free = p.st === 'done';
    if (p.st !== 'ball' && !free){ if (p.st === 'ask' || p.st === 'fix') snowWord(centre(man), S.place === 'hill' ? 'Sum first!' : 'Not yet!'); return; }
    a = centre($('snow-ball-' + kid) || $('snow-p-' + kid)); b = centre(man); b[1] -= man.getBoundingClientRect().height * 0.17;
    dur = still() ? 0 : 520;
    p.busy = true;
    if (!free){ p.st = 'fly'; snowPanel(kid); }
    sfx('throw'); snowFly(a, b, dur);
    setTimeout(function(){ if (S && S.P && S.P[kid] === p) snowHit(kid, i, free, b); }, dur);
  }
  function snowHit(kid, i, free, pt){
    var p = S.P[kid], m = p.men[i], man = $('sm-' + kid + '-' + i);
    p.busy = false;
    m.st = 'hit';
    if (man) man.setAttribute('data-st', 'hit');
    snowWord(pt, m.gold ? 'GOLD!' : pick(SPLATS, Math.random), m.gold);
    sfx('splat');
    if (m.gold){ burst(70); jingle(false); }
    setTimeout(function(){
      var el = $('sm-' + kid + '-' + i);
      if (!S || !S.P || S.P[kid] !== p) return;
      m.st = 'up'; m.gold = Math.random() < 0.18;
      if (el){ el.setAttribute('data-gold', m.gold ? '1' : '0'); el.setAttribute('data-st', 'pop'); setTimeout(function(){ if (el.getAttribute('data-st') === 'pop') el.setAttribute('data-st', 'up'); }, 460); }
    }, 1000);
    if (free) return;
    snowNext(kid);
    if (S.who.every(function(k){ return S.P[k].st === 'done'; })) setTimeout(function(){ if (S && S.step === 'play' && S.P[kid] === p) snowFinish(); }, 1100);
  }
  /* The Snow Giant: one big target for the whole team. Every question answered is one hit, so he falls when everyone has finished. */
  function giantThrow(kid){
    var p = S.P && S.P[kid], g = $('snow-giant'), free, a, b, dur;
    if (!p || !g || p.busy) return false;
    free = p.st === 'done';
    if (p.st !== 'ball' && !free) return false;
    a = centre($('snow-ball-' + kid) || $('snow-p-' + kid)); b = centre(g); b[1] -= g.getBoundingClientRect().height * 0.2; b[0] += (Math.random() - 0.5) * 50;
    dur = still() ? 0 : 560;
    p.busy = true;
    if (!free){ p.st = 'fly'; snowPanel(kid); }
    sfx('throw'); snowFly(a, b, dur);
    setTimeout(function(){ if (S && S.P && S.P[kid] === p) giantHit(kid, free, b); }, dur);
    return true;
  }
  function giantHit(kid, free, pt){
    var p = S.P[kid], g = $('snow-giant'), bar = $('snow-hp-bar'), hp = $('snow-hp');
    p.busy = false;
    snowWord(pt, pick(SPLATS, Math.random));
    sfx('splat');
    if (g){ g.setAttribute('data-ouch', '0'); void g.offsetWidth; g.setAttribute('data-ouch', '1'); }
    if (free) return;
    S.hp = Math.max(0, S.hp - 1);
    if (bar) bar.style.width = (100 * S.hp / S.max).toFixed(1) + '%';
    if (hp) hp.setAttribute('aria-label', 'Snow Giant: ' + S.hp + ' left');
    if (g) g.setAttribute('data-mood', S.hp === 0 ? '0' : S.hp <= S.max / 3 ? '1' : S.hp <= S.max * 2 / 3 ? '2' : '3');
    snowNext(kid);
    if (S.hp === 0){
      if (S.timer){ clearInterval(S.timer); S.timer = 0; }
      burst(120); jingle(true);
      setTimeout(function(){ if (S && S.step === 'play' && S.P[kid] === p) snowFinish(); }, 1600);
    }
  }
  /* Now and then the giant lobs a soft snowball back. It only makes a splash: nothing is lost. */
  function giantThrowsBack(){
    var g = $('snow-giant'), live, kid, el, b;
    if (!S || S.step !== 'play' || !g || S.hp <= 0) return;
    live = S.who.filter(function(k){ return S.P[k].st === 'ask'; });
    if (!live.length) return;
    kid = pick(live, Math.random); el = $('snow-p-' + kid);
    b = [centre(el)[0], el.getBoundingClientRect().top + 26];
    snowFly(centre(g), b, 620); sfx('throw');
    setTimeout(function(){ if (!S || !el.parentNode) return; snowWord(b, 'Brr!'); sfx('splat'); el.setAttribute('data-brr', '0'); void el.offsetWidth; el.setAttribute('data-brr', '1'); }, 620);
  }
  /* Each player's result becomes a game code, the same kind Star Sprint makes, so it is banked and counted the same way. */
  function snowFinish(){
    var dom = new Date().getDate();
    if (S.timer){ clearInterval(S.timer); S.timer = 0; }
    S.who.forEach(function(k){
      var p = S.P[k];
      p.code = freshCode(teamCode(k, S.place, p.right, p.tables, dom));
      V.waiting.push({ code: p.code, kid: k, at: Date.now() });
    });
    V.waiting = V.waiting.slice(-12);
    savePrefs();
    S.step = 'done';
    snowBuild();
    burst(160); jingle(true);
  }
  /* Answers and throws go on the finger going down, so two children can tap at once. Everything else waits for a whole tap. */
  function snowTap(ev){
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-s]') : null, a, kid, v, quick, click = ev.type === 'click', any = false;
    if (!b || b.disabled || !S) return;
    a = b.getAttribute('data-s'); kid = b.getAttribute('data-kid'); v = b.getAttribute('data-v');
    quick = a === 'ans' || a === 'man' || a === 'giant' || a === 'throw';
    if (click ? (quick && ev.detail !== 0) : !quick) return;      /* a quick one was already done when the finger went down */
    ev.preventDefault();
    if (a === 'who'){ unlockAudio(); (S.place === 'tree' || S.place === 'farm' ? handsStart : snowStart)(v === 'both' ? ['harry', 'effie'] : KIDS[v] ? [v] : ['harry']); }
    else if (a === 'place'){ if (placeOpen(v)){ S.place = v; snowBuild(); } }
    else if (a === 'ans') snowAnswer(kid, +v);
    else if (a === 'man') snowThrow(kid, +b.getAttribute('data-i'));
    else if (a === 'throw') giantThrow(kid);
    else if (a === 'giant'){
      if (!S.P) return;
      S.who.forEach(function(k){ if (giantThrow(k)) any = true; });
      if (!any) snowWord(centre(b), 'Not yet!');
    }
    else if (a === 'hb-add'){ if (Date.now() - (S.dragAt || 0) > 500) handsAdd(); }
    else if (a === 'hb-off'){ if (S.cur && S.cur.placed && !S.cur.ok && !S.cur.counting){ S.cur.placed.splice(+b.getAttribute('data-i'), 1); S.cur.msg = ''; snowBuild(); } }
    else if (a === 'h-done') handsDone();
    else if (a === 'h-next') handsNext();
    else if (a === 'feed') farmFeed(+b.getAttribute('data-i'), false);
    else if (a === 'unfeed') farmFeed(+b.getAttribute('data-i'), true);
    else if (a === 'h-ans') farmAnswer(+v);
    else if (a === 'hear') say(b.getAttribute('data-say'));
    else if (a === 'sound'){ V.sound = !V.sound; savePrefs(); b.setAttribute('aria-pressed', String(!!V.sound)); }
    else if (a === 'close') snowClose();
    else if (a === 'again'){ if (S.timer) clearInterval(S.timer); S = { step: 'setup', place: S.place }; snowBuild(); }
    else if (a === 'quit'){
      if (S.step !== 'play' || !S.total || Date.now() - S.arm < 3000){ snowClose(); return; }
      S.arm = Date.now(); b.textContent = 'Stop?';
      setTimeout(function(){ if (S && b.parentNode && Date.now() - S.arm >= 2900) b.textContent = '×'; }, 3000);
    }
  }

  /* ---------- hands-on games: Bauble Tree and Carrot Farm. One child plays at a time; two take turns. ---------- */
  var HB_COLS = ['#d9414f', '#ffc41f', '#2f9bff', '#c9a6ff', '#ff8a1f'];
  /* Places on the tree for baubles that are tapped on: seven rows that follow the shape of the tree, spaced so that no two touch. */
  var HB_SPOTS = (function(){ var rows = [[29, 2], [37, 3], [47, 3], [57, 4], [67, 3], [75.5, 4], [84.5, 6]], out = []; rows.forEach(function(r){ var i; for (i = 0; i < r[1]; i++) out.push([50 + 11.5 * (i - (r[1] - 1) / 2), r[0]]); }); return out; })();
  function handsStart(who){
    var place = S.place, seq = [], r;
    S = { step: 'play', hands: true, place: place, who: who, P: {}, total: 0, arm: 0, seq: seq, turn: 0, cur: null, timer: 0, dragAt: 0 };
    var order = [3, 4, 8, 6, 7, 9, 12], strong = strongOf(), learn = order.filter(function(t){ return strong.indexOf(t) < 0; }).slice(0, 2);   /* the next two tables Harry has not got yet */
    who.forEach(function(k){ S.P[k] = { kid: k, qs: handsRounds(k, place, Math.random, learn), i: 0, right: 0, code: '' }; });
    for (r = 0; r < 5; r++) who.forEach(function(k){ seq.push(k); });
    handsRound();
  }
  function handsRound(){
    var kid = S.seq[S.turn], p = S.P[kid], q = p.qs[p.i], plates = [], i;
    if (S.place === 'tree') S.cur = { kid: kid, q: q, placed: [], tray: Math.min(HB_SPOTS.length, Math.max(12, q.n + 4)), n: 0, msg: '', ok: false, tries: 0, counting: false };
    else { for (i = 0; i < q.k; i++) plates.push(0); S.cur = { kid: kid, q: q, pile: q.total, plates: plates, ask: false, opts: [], bad: [], msg: '', ok: false, tries: 0 }; }
    snowBuild();
  }
  function bigTree(ok){
    var o = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"';
    return '<svg class="hsvg" viewBox="0 0 120 136" aria-hidden="true" focusable="false"><rect x="53" y="112" width="14" height="20" fill="#7a4a21"' + o + '/><path d="M60 62l44 54H16z" fill="#0e8560"' + o + '/><path d="M60 36l36 48H24z" fill="#12a074"' + o + '/><path d="M60 12l28 40H32z" fill="#17b685"' + o + '/>' +
      '<path d="M60 0l3.5 7.2 7.9 1.1-5.7 5.6 1.3 7.9-7-3.7-7 3.7 1.3-7.9-5.7-5.6 7.9-1.1z" fill="' + (ok ? '#ffc41f' : '#fff') + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  }
  function treeArea(c){
    var box = h('div', { class: 'htree', id: 'hands-tree', 'data-ok': c.ok ? '1' : '0' }), left = c.tray - c.placed.length, tray = [], i;
    box.innerHTML = bigTree(c.ok);
    c.placed.forEach(function(b, ix){
      box.appendChild(h('button', { class: 'hb' + (c.counting ? ' cnt' : '') + (b.fresh ? ' new' : ''), type: 'button', id: 'hb-' + ix, 'data-s': 'hb-off', 'data-i': String(ix), 'aria-label': 'Bauble ' + (ix + 1) + '. Tap to take it off.', style: { left: b.x.toFixed(1) + '%', top: b.y.toFixed(1) + '%', background: HB_COLS[b.c % HB_COLS.length], '--i': String(ix) } }, h('i', { text: String(ix + 1) })));
      b.fresh = false;
    });
    for (i = 0; i < left; i++) tray.push(h('button', { class: 'hbt', type: 'button', id: 'hbt-' + i, 'data-s': 'hb-add', 'aria-label': 'Bauble. Tap to put it on the tree.', style: { background: HB_COLS[(c.n + 1 + i) % HB_COLS.length] } }));
    return [box, h('div', { class: 'htray', id: 'hands-tray' }, tray)];
  }
  function farmArea(c){
    var pile = [], i;
    for (i = 0; i < c.pile; i++) pile.push(h('span', { 'aria-hidden': 'true', text: '🥕' }));
    return [h('div', { class: 'hpile', id: 'hands-pile', role: 'img', 'aria-label': c.pile + ' carrots left to share' }, pile.length ? pile : h('small', { text: 'All shared out!' })),
      h('div', { class: 'hfarm', style: { '--n': String(c.plates.length) } }, c.plates.map(function(n, ix){
        var car = [], j;
        for (j = 0; j < n; j++) car.push(h('span', { 'aria-hidden': 'true', text: '🥕' }));
        return h('div', { class: 'hdeer', id: 'hdeer-' + ix },
          h('button', { class: 'hfeed', type: 'button', id: 'hfeed-' + ix, 'data-s': 'feed', 'data-i': String(ix), disabled: c.ok || c.ask || !c.pile, 'aria-label': 'Give reindeer ' + (ix + 1) + ' a carrot' }, h('span', { 'aria-hidden': 'true', text: '🦌' })),
          h('div', { class: 'hplate', id: 'hplate-' + ix, role: 'img', 'aria-label': n + ' carrots' }, car),
          h('button', { class: 'hback', type: 'button', id: 'hback-' + ix, 'data-s': 'unfeed', 'data-i': String(ix), disabled: c.ok || !n, text: 'Take 1 back' }));
      })),
      (c.ask && !c.ok) ? h('div', { class: 'hask' }, h('p', { class: 'sgo', id: 'hands-ask', text: 'How many carrots each?' }),
        h('div', { class: 'hopts' }, c.opts.map(function(v){ return h('button', { class: 'sopt', type: 'button', id: 'hans-' + v, 'data-s': 'h-ans', 'data-v': String(v), disabled: c.bad.indexOf(v) >= 0, text: String(v) }); }))) : null];
  }
  function handsBuild(root){
    var c = S.cur, kid = c.kid, K = KIDS[kid], p = S.P[kid], tree = S.place === 'tree';
    add(root, [snowBar(), h('div', { class: 'hplay', id: 'hands', 'data-kid': kid },
      h('div', { class: 'sphead' }, h('b', { id: 'hands-turn', text: S.who.length > 1 ? K.name + '’s turn' : K.name }),
        h('div', { class: 'spips', role: 'img', 'aria-label': 'Round ' + (p.i + 1) + ' of ' + p.qs.length }, p.qs.map(function(x, i){ return h('i', { class: i < p.i ? 'on' : '' }); }))),
      h('p', { class: 'sq long', id: 'hands-q', text: c.q.show }),
      c.ok ? null : hear('hands-say', kid === 'effie' ? 4 : 9, c.q.show, 'data-s'),
      tree ? treeArea(c) : farmArea(c),
      c.msg ? h('p', { class: c.ok ? 'hyes' : 'sfix', id: 'hands-msg', role: 'alert', text: c.msg }) : null,
      c.ok ? h('button', { class: 'btn go big', type: 'button', id: 'hands-next', 'data-s': 'h-next', text: 'Next' })
        : tree ? h('button', { class: 'btn gold big', type: 'button', id: 'hands-done', 'data-s': 'h-done', disabled: c.counting, text: 'Done' }) : null)]);
  }
  function handsAdd(x, y){
    var c = S.cur, used = {}, i, s = -1;
    if (!c || !c.placed || c.ok || c.counting || c.placed.length >= c.tray) return;
    if (x == null){
      c.placed.forEach(function(b){ if (b.s >= 0) used[b.s] = 1; });
      for (i = 0; i < HB_SPOTS.length; i++) if (!used[i]){ s = i; break; }
      if (s < 0) return;
      x = HB_SPOTS[s][0]; y = HB_SPOTS[s][1];
    }
    c.n++;
    c.placed.push({ x: x, y: y, c: c.n, s: s, fresh: true });
    c.msg = ''; sfx('pop'); snowBuild();
  }
  function handsYes(){
    var c = S.cur, p = S.P[c.kid];
    c.ok = true; c.msg = c.q.yes;
    if (!c.tries) p.right++;
    snowBuild(); burst(70); jingle(false);
    if (V.sound && canSay()) say(spoken(c.q.yes), MASC[c.kid].voice);
  }
  /* Done on the tree: the baubles are counted out one by one, then the answer. */
  function handsDone(){
    var c = S.cur, n = c.placed.length, words = [], i;
    if (c.ok || c.counting) return;
    if (!n){ c.msg = 'Tap a bauble to put it on the tree.'; snowBuild(); return; }
    c.counting = true; c.msg = ''; snowBuild();
    for (i = 1; i <= n; i++) words.push(String(i));
    if (V.sound && canSay()) say(words.join(', '), MASC[c.kid].voice);
    setTimeout(function(){
      if (!S || S.cur !== c) return;
      c.counting = false;
      if (n === c.q.n){ handsYes(); return; }
      c.tries++; c.msg = treeHint(n, c.q.n); beep(false); snowBuild();
    }, still() ? 300 : n * 140 + 500);
  }
  function farmFeed(i, back){
    var c = S.cur, each, opts;
    if (!c || !c.plates || c.ok || !(i >= 0) || i >= c.plates.length) return;
    if (back){ if (!c.plates[i]) return; c.plates[i]--; c.pile++; c.ask = false; c.bad = []; }
    else { if (!c.pile || c.ask) return; c.pile--; c.plates[i]++; sfx('pop'); }
    c.msg = '';
    if (!c.pile){
      if (c.plates.every(function(n){ return n === c.plates[0]; })){
        each = c.q.each; opts = [each, each + 1, each > 1 ? each - 1 : each + 2];
        c.ask = true; c.opts = shuffle(opts, Math.random);
      } else c.msg = 'Not fair yet! Make them all the same.';
    }
    snowBuild();
  }
  function farmAnswer(v){
    var c = S.cur;
    if (!c || !c.ask || c.ok) return;
    if (v === c.q.each){ handsYes(); return; }
    c.tries++; c.bad.push(v); c.msg = 'Not quite. Count the carrots on one plate.'; beep(false); snowBuild();
  }
  function handsNext(){
    var c = S.cur, p = S.P[c.kid];
    if (!c.ok) return;
    p.i++; S.total++; S.turn++;
    if (S.turn >= S.seq.length) snowFinish(); else handsRound();
  }
  /* A bauble can be tapped onto the tree, or dragged to the very spot. */
  function handsDown(ev){
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-s="hb-add"]') : null, c = (S && S.hands && S.step === 'play') ? S.cur : null, x0, y0, ghost = null, col;
    if (!t || !c || !c.placed || c.ok || c.counting || ev.pointerId == null) return;
    x0 = ev.clientX; y0 = ev.clientY; col = t.style.background;
    function move(e){
      if (e.pointerId !== ev.pointerId) return;
      if (!ghost && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12){ ghost = h('div', { class: 'hghost', 'aria-hidden': 'true', style: { background: col } }); $('snow').appendChild(ghost); }
      if (ghost) ghost.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    }
    function up(e){
      var box, r, x, y, hw;
      if (e.pointerId !== ev.pointerId) return;
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      if (!ghost) return;                                   /* a plain tap: the click that follows puts it on the next free spot */
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      if (S) S.dragAt = Date.now();
      box = $('hands-tree');
      if (!box || !S || S.cur !== c || e.type === 'pointercancel') return;
      r = box.getBoundingClientRect(); x = 100 * (e.clientX - r.left) / r.width; y = 100 * (e.clientY - r.top) / r.height;
      if (x < -5 || x > 105 || y < 2 || y > 100) return;    /* let go away from the tree: it stays in the tray */
      y = Math.max(16, Math.min(88, y)); hw = (y - 8) * 0.42; x = Math.max(50 - hw, Math.min(50 + hw, x));
      handsAdd(x, y);
    }
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  }

  /* ---------- celebrations ---------- */
  var FX = { parts: [], raf: 0 };
  function still(){ try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  /* Paper confetti and stars thrown up from the middle of the screen. */
  function burst(n, quick){
    var cv = $('fx'), ctx, W, H, dpr, i, cols = ['#ffc41f', '#0e8560', '#7650e0', '#ff5d73', '#2f9bff', '#ffffff'];
    if (still() || !cv || !cv.getContext) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx = cv.getContext('2d');
    for (i = 0; i < (n || 90); i++) FX.parts.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.36, y: H * 0.46, vx: (Math.random() - 0.5) * W * 0.035, vy: -(0.012 + Math.random() * 0.02) * H,
      r: 5 + Math.random() * 7, c: cols[i % cols.length], a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.5, star: quick || i % 4 === 0, t: 0, max: quick ? 50 : 260 });
    FX.parts = FX.parts.slice(-400);
    function star(p){
      var k, rr;
      ctx.beginPath();
      for (k = 0; k < 10; k++){ rr = k % 2 ? p.r * 0.5 : p.r * 1.15; ctx.lineTo(Math.cos(k * Math.PI / 5) * rr, Math.sin(k * Math.PI / 5) * rr); }
      ctx.closePath(); ctx.fill();
    }
    function step(){
      var live = [], g = H * 0.0007;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      FX.parts.forEach(function(p){
        p.t++; p.vy += g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        if (p.y > H + 40 || p.t > p.max) return;
        live.push(p);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = p.t > p.max * 0.75 ? (p.max - p.t) / (p.max * 0.25) : 1; ctx.fillStyle = p.c;
        if (p.star) star(p); else ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
        ctx.restore();
      });
      FX.parts = live;
      if (live.length) FX.raf = window.requestAnimationFrame(step); else { FX.raf = 0; ctx.clearRect(0, 0, W, H); }
    }
    if (!FX.raf) FX.raf = window.requestAnimationFrame(step);
  }
  /* A short rising tune. It can only play after a tap, which is one reason the present has to be opened. */
  function jingle(big){
    if (!V.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended' && AC.resume) AC.resume();
      (big ? [523, 659, 784, 1047, 1319] : [659, 784, 1047]).forEach(function(f, i){
        var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * 0.11;
        o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.34);
      });
    } catch (e) {}
  }
  function partyView(P){
    var K = KIDS[P.kid], c = P.cards[P.i], lastOne = P.i >= P.cards.length - 1, body, dots = [], i;
    if (P.i < 0) return [
      h('button', { class: 'gift', type: 'button', id: 'party-open', 'data-act': 'party-next', 'aria-label': 'Open the present' }, h('span', { class: 'gi', 'aria-hidden': 'true', text: '🎁' })),
      h('h2', { id: 'party-title', text: K.name + '! A present for you!' }),
      h('p', { class: 'psub', text: 'Tap the present.' }),
      h('button', { class: 'btn sm', type: 'button', id: 'party-skip', 'data-act': 'party-skip', text: 'Skip' })];
    if (c.type === 'points') body = [dollEl(P.kid, 'pdoll dance'), h('p', { class: 'pbig', id: 'party-big', text: '+' + c.n }), h('h2', { id: 'party-title', text: c.n === 1 ? '1 new point!' : c.n + ' new points!' }),
      c.lines.length ? h('ul', { class: 'plines' }, c.lines.map(function(e){ return h('li', {}, h('span', { text: describe(e) }), h('b', { text: '+' + e.points })); })) : null];
    else if (c.type === 'sticker') body = [h('p', { class: 'pstick', 'aria-hidden': 'true', text: c.icon }), h('h2', { id: 'party-title', text: 'New sticker!' }), h('p', { class: 'pname', text: c.name }), h('p', { class: 'psub', text: c.hint })];
    else if (c.type === 'more') body = [h('p', { class: 'pstick', 'aria-hidden': 'true', text: '🌟' }), h('h2', { id: 'party-title', text: c.n === 1 ? 'And 1 more sticker!' : 'And ' + c.n + ' more stickers!' }), h('p', { class: 'psub', text: 'Look on your chart.' })];
    else if (c.type === 'prize') body = [h('p', { class: 'pstick', 'aria-hidden': 'true', text: c.icon }), h('h2', { id: 'party-title', text: 'You can get a prize!' }), h('p', { class: 'pname', text: c.name }), h('p', { class: 'psub', text: 'Ask a grown-up to swap ' + pts(c.cost) + '.' })];
    else if (c.type === 'swap') body = [h('p', { class: 'pstick', 'aria-hidden': 'true', text: c.icon }), h('h2', { id: 'party-title', text: 'Enjoy your prize!' }), h('p', { class: 'pname', text: c.name })];
    else if (c.type === 'level') body = [dollEl(P.kid, 'pdoll'), h('h2', { id: 'party-title', text: 'Level ' + c.n + '!' }), c.items.length ? h('p', { class: 'pname', text: 'New: ' + listAnd(c.items) }) : null, h('p', { class: 'psub', text: 'Tap ' + MASC[P.kid].name + ' to dress up.' })];
    else if (c.type === 'stop') body = [h('p', { class: 'pstick', 'aria-hidden': 'true', text: c.icon }), h('h2', { id: 'party-title', text: 'A new place!' }), h('p', { class: 'pname', text: c.name }), h('p', { class: 'psub', text: 'Find it on the map.' })];
    else if (c.type === 'tree') body = [h('p', { class: 'pstick', 'aria-hidden': 'true', text: '🎄' }), h('h2', { id: 'party-title', text: 'A new bauble on the tree!' }), h('p', { class: 'psub', text: c.n + ' of ' + TREE_SPOTS + ' now.' })];
    else if (c.type === 'podium') body = [podiumEl(c.top), h('h2', { id: 'party-title', text: 'Last week you were ' + ordinal(c.place) + '!' }), h('p', { class: 'psub', text: 'A new race starts now. Go!' })];
    else body = [h('p', { class: 'pstick', 'aria-hidden': 'true', text: '🏆' }), h('h2', { id: 'party-title', text: 'You are ' + ordinal(c.n) + ' now!' }), h('p', { class: 'psub', text: 'You were ' + ordinal(c.was) + '.' })];
    for (i = 0; i < P.cards.length; i++) dots.push(h('i', { class: i <= P.i ? 'on' : '' }));
    return [body, P.cards.length > 1 ? h('div', { class: 'pdots', role: 'img', 'aria-label': (P.i + 1) + ' of ' + P.cards.length }, dots) : null,
      h('button', { class: 'btn go big', type: 'button', id: 'party-next', 'data-act': 'party-next', text: lastOne ? 'Hooray!' : 'Next' })];
  }
  function paintParty(){
    var el = $('party'), P = V.party, card = $('party-card'), b;
    if (!P){ if (!el.hidden){ el.hidden = true; card.textContent = ''; card._sig = null; if (!G) document.body.classList.remove('lock'); } return; }
    el.hidden = false; document.body.classList.add('lock');
    paint(card, [P.kid, P.i, P.cards.length].join('|'), function(root){
      root.setAttribute('data-type', P.i < 0 ? 'gift' : P.cards[P.i].type);
      root.style.animation = 'none'; void root.offsetWidth; root.style.animation = '';          /* each card pops in afresh */
      return partyView(P);
    });
    b = $(P.i < 0 ? 'party-open' : 'party-next');
    if (b && document.activeElement !== b){ try { b.focus({ preventScroll: true }); } catch (e) {} }
  }
  function endParty(){
    var kid = V.party ? V.party.kid : '';
    V.party = null; V.skipParty = kid;
    render();                                   /* now the new stars pop in and count up, and everything is marked as seen */
    V.skipParty = '';
    setTimeout(autoBank, 400);
  }

  /* ---------- both children on one chart ---------- */
  function kidData(kid, t){
    var entries = entriesFor(STATE, kid), sum = summarise(entries), wk = weekView(entries, t);
    var slots = clubSlots(STATE, kid, entries, wk.days[0], wk.days[6]).filter(function(s){ return s.done || !s.off; });
    return { kid: kid, sum: sum, have: Math.max(0, sum.balance), week: wk, target: targetFor(kid, sum.balance, prizesFor(kid)),
      clubsDone: slots.filter(function(s){ return s.done; }).length, clubsAll: slots.length, stickers: stickersFor(kid, entries).filter(function(s){ return s.got; }).length };
  }
  function paintBoth(t, lg){
    paintLeague(lg);
    var A = kidData('harry', t), B = kidData('effie', t), wa = A.week, wb = B.week, duo = duoView(wa, wb), r = duo.rows, ti = wa.days.indexOf(t), sel = V.duoDay;
    var na = KIDS.harry.name, nb = KIDS.effie.name;
    function u(x){ return 'calc(var(--gsq) * ' + x + ')'; }
    paint($('duo'), [A, B].map(function(d){ return [d.have, d.sum.balance, d.target ? [d.target.id, d.target.cost, d.target.name, d.target.icon].join('~') : '', d.week.practiceDays, d.clubsDone, d.clubsAll, d.stickers, canOpen(d.kid) ? 1 : 0].join(':'); }).join('|'), function(){
      return [A, B].map(function(d){
        var K = KIDS[d.kid], T = d.target, need = T ? Math.max(0, T.cost - d.sum.balance) : 0, pc = T ? Math.max(0, Math.min(100, Math.round(100 * d.sum.balance / T.cost))) : 0, dots = [], i;
        for (i = 0; i < 4; i++) dots.push(h('i', { class: i < d.week.practiceDays ? 'on' : '' }));
        return h('div', { class: 'who', id: 'who-' + d.kid, 'data-kid': d.kid },
          h('h2', { text: K.name }),
          h('p', { class: 'wn' }, h('span', { class: 'big', id: 'who-num-' + d.kid, text: String(d.have) }), h('span', { class: 'wu', text: d.have === 1 ? 'point' : 'points' })),
          T ? h('div', { class: 'wbar', role: 'img', 'aria-label': pc + ' percent of the way to ' + T.name }, h('i', { style: { width: pc + '%' } })) : null,
          T ? h('p', { class: 'wt', text: need > 0 ? need + ' more for ' + T.icon + ' ' + T.name : 'Enough for ' + T.icon + ' ' + T.name + '!' }) : null,
          h('p', { class: 'wl' }, h('span', { text: 'Practice days' }), h('span', { class: 'dots', role: 'img', 'aria-label': Math.min(4, d.week.practiceDays) + ' of 4' }, dots)),
          d.clubsAll ? h('p', { class: 'wl' }, h('span', { text: 'Activities' }), h('b', { text: d.clubsDone + ' of ' + d.clubsAll })) : null,
          h('p', { class: 'wl' }, h('span', { text: 'Stickers' }), h('b', { text: String(d.stickers) })),
          h('button', { class: 'btn sm go', type: 'button', id: 'open-' + d.kid, 'data-act': 'kid', 'data-kid': d.kid, text: (canOpen(d.kid) ? '' : '🔒 ') + 'Open ' + K.name + '’s chart' }));
      });
    });
    $('duo-cap').textContent = duo.total ? 'This week ' + na + ' has ' + pts(wa.total) + ' and ' + nb + ' has ' + pts(wb.total) + '.' : 'No points yet this week.';
    paint($('graph2'), [wa.pts.join(','), wb.pts.join(','), duo.scale, r, ti, sel].join('|'), function(root){
      root.style.height = 'calc(var(--gsq) * ' + (r + 1) + ' + 34px)';   /* room for the day names however small the squares are */
      root.setAttribute('aria-label', 'This week on one graph. ' + na + ': ' + pts(wa.total) + '. ' + nb + ': ' + pts(wb.total) + '.');
      var out = [], i, j;
      function bar(v, x, cls){
        var full = Math.floor(v / duo.scale), part = (v % duo.scale) / duo.scale, k;
        for (k = 0; k < full && k < r; k++) out.push(h('i', { class: 'blk ' + cls, style: { left: u(x), top: u(r - k), height: u(1) } }));
        if (part > 0 && full < r) out.push(h('i', { class: 'blk ' + cls, style: { left: u(x), top: u(r - full + 1 - part), height: u(part) } }));
      }
      for (i = 0; i < 7; i++) out.push(h('button', { class: 'col', type: 'button', id: 'dcol-' + i, 'data-act': 'duo-day', 'data-i': String(i), 'aria-pressed': String(sel === i), 'aria-label': WDL[i] + ': ' + na + ' ' + pts(wa.pts[i]) + ', ' + nb + ' ' + pts(wb.pts[i]), style: { left: u(2 + i * 3) } }));
      for (j = 0; j <= r; j++) out.push(h('span', { class: 'yl', text: String(j * duo.scale), style: { top: u(1 + r - j) } }));
      out.push(h('i', { class: 'ax', style: { left: u(2), top: u(1), width: '2.5px', height: u(r) } }));
      out.push(h('i', { class: 'ax', style: { left: u(2), top: u(1 + r), width: u(21.5), height: '2.5px' } }));
      for (i = 0; i < 7; i++){
        bar(wa.pts[i], 2.5 + i * 3, 'h'); bar(wb.pts[i], 3.5 + i * 3, 'e');
        out.push(h('span', { class: 'xl' + (i === ti ? ' today' : ''), text: WD[i], style: { left: u(2 + i * 3), top: 'calc(var(--gsq) * ' + (1 + r) + ' + 8px)' } }));
      }
      return out;
    });
    paint($('duo-key'), String(duo.scale), function(){
      return [h('span', {}, h('i', { class: 'h' }), na), h('span', {}, h('i', { class: 'e' }), nb), h('span', { text: 'Each square is ' + pts(duo.scale) + '. Tap a day to see the numbers.' })];
    });
    var det = $('duo-detail');
    det.hidden = sel == null;
    det.textContent = sel == null ? '' : WDL[sel] + ': ' + na + ' ' + pts(wa.pts[sel]) + ', ' + nb + ' ' + pts(wb.pts[sel]) + '.';
    var qs = duoQuestions(wa, wb, na, nb), q = qs[V.duoIx % qs.length];
    paint($('duo-ask'), [q.q, q.a, V.duoOpen, qs.length].join('|'), function(){
      return [h('p', { class: 'qq', text: 'Graph question: ' + q.q }),
        (V.duoOpen && q.a) ? h('p', { class: 'aa', text: 'Answer: ' + q.a }) : null,
        h('div', { class: 'linkrow' },
          (q.a && !V.duoOpen) ? h('button', { class: 'btn sm', type: 'button', id: 'duo-show', 'data-act': 'duo-show', text: 'Show the answer' }) : null,
          qs.length > 1 ? h('button', { class: 'btn sm', type: 'button', id: 'duo-next', 'data-act': 'duo-next', text: 'Another question' }) : null)];
    });
    paint($('duo-sum'), A.have + '+' + B.have, function(){
      return [h('span', { class: 'h', text: String(A.have) }), h('span', { text: '+' }), h('span', { class: 'e', text: String(B.have) }), h('span', { text: '=' }), h('span', { id: 'duo-total', text: String(A.have + B.have) }),
        h('small', { text: na + '’s points and ' + nb + '’s points make ' + pts(A.have + B.have) + ' altogether.' })];
    });
  }
  /* Whose screen this is. Tapping a name the first time is all the logging in there is. */
  function paintMe(){
    var me = V.me, held = !!(me || V.keys.harry || V.keys.effie || V.grown);
    paint($('me-line'), [me || 'none', held ? 1 : 0, V.fun ? 1 : 0].join('|'), function(){
      return [h('span', { text: KIDS[me] ? 'Hello ' + KIDS[me].name + '! This screen opens on your chart.' : me === 'grown' ? 'This screen opens on both charts.' : 'Nobody has picked a name on this screen yet.' }),
        h('button', { class: 'btn sm', type: 'button', id: 'me-change', 'data-act': 'who', text: KIDS[me] ? 'Not ' + KIDS[me].name + '?' : me ? 'Change' : 'Pick a name' }),
        held ? h('button', { class: 'btn sm', type: 'button', id: 'me-out', 'data-act': 'logout', text: 'Log out' }) : null,
        h('button', { class: 'btn sm', type: 'button', id: 'fun-toggle', 'data-act': 'fun', 'aria-pressed': String(V.fun), text: V.fun ? 'Celebrations: on' : 'Celebrations: off' })];
    });
  }
  function paintStatus(){
    var el = $('status');
    el.hidden = !BAD && !(API && NET.down && NET.code);
    if (API && NET.down && NET.code && !BAD) el.textContent = NET.queue.length ? 'No internet. Games are being kept on this iPad and will go up later.' : 'No internet. This is the chart from the last time it was checked.';
    if (BAD) el.textContent = 'The saved points on this page can’t be read, so nothing can be added right now. Ask Claude to repair the chart.';
  }
  function countTo(el, kid, n, from0){
    var same = el.getAttribute('data-k') === kid, from = same ? V.shown[kid] : from0;
    if (same && from === n) return;
    V.shown[kid] = n;
    el.setAttribute('data-k', kid);
    if (el._t){ clearInterval(el._t); el._t = 0; }
    if (reduced || !isNum(from) || from >= n){ el.textContent = String(n); return; }
    var t0 = Date.now(), dur = Math.min(1600, 500 + (n - from) * 60);
    el.textContent = String(from);
    el._t = setInterval(function(){
      var k = Math.min(1, (Date.now() - t0) / dur);
      el.textContent = String(Math.round(from + (n - from) * (1 - Math.pow(1 - k, 3))));
      if (k >= 1){ clearInterval(el._t); el._t = 0; }
    }, 40);
  }
  function paintHero(D){
    var K = KIDS[D.kid], T = D.target, bal = D.sum.balance;
    $('hero-kicker').textContent = K.name + '’s prize chart';
    countTo($('hero-num'), D.kid, bal, bal < 0 ? bal : D.from);
    $('hero-unit').textContent = bal === 1 ? 'point' : 'points';
    $('say-btn').hidden = !canSay();
    paint($('hero-goal'), [D.kid, bal, T ? T.id + '/' + T.cost + '/' + T.name + '/' + T.icon : ''].join('|'), function(){
      if (!T) return 'No prizes on the chart yet.';
      var nm = h('b', { text: T.icon + ' ' + T.name });
      if (bal >= T.cost) return ['You have enough for ', nm, '! Ask a grown-up to swap your points.'];
      return [h('span', { class: 'need', text: String(T.cost - bal) }), ' more to go for ', nm, '.'];
    });
  }
  function paintBoard(D){
    var kid = D.kid, n = V.group[kid], goal = D.target ? D.target.cost : 0, m = boardModel(D.have, goal, n), from = D.from;
    var avail = Math.min(window.innerWidth || 360, 760) - 38;
    var base = m.cells <= 60 ? 28 : m.cells <= 150 ? 24 : m.cells <= 300 ? 20 : 16;
    var per = Math.max(1, Math.floor((avail / base - 1) / (m.cols + 1) + 0.35));
    var sq = Math.max(12, Math.min(base, Math.floor(avail / (per * (m.cols + 1) + 1)))), marks = {};
    D.prizes.forEach(function(p){ if (p.cost <= m.cells && !marks[p.cost - 1]) marks[p.cost - 1] = p; });
    var sig = [kid, m.have, m.cells, n, sq, D.prizes.map(function(p){ return p.id + '/' + p.cost + '/' + p.icon; }).join('~')].join('|');
    paint($('board'), sig, function(root){
      root.style.setProperty('--sq', sq + 'px');
      var step = Math.min(90, 1800 / Math.max(1, m.have - from));
      return m.tiles.map(function(t){
        var state = t.to <= m.have ? 'full' : t.from < m.have ? 'now' : 'todo';
        var tile = h('div', { class: 'tile', style: { '--cols': String(m.cols) } }), i, p, s;
        for (i = t.from; i < t.to; i++){
          p = marks[i];
          if (p){
            s = h('div', { class: 'cell prize' + (i < m.have ? ' got' : '') + (i >= from && i < m.have && !reduced ? ' pop' : ''), title: p.name }, h('span', { class: 'em', text: p.icon }));
            if (i >= from && i < m.have) s.style.animationDelay = Math.round(300 + (i - from) * step) + 'ms';
            add(tile, s);
          }
          else if (i < m.have){
            s = icon('star', 'st' + (i >= from && !reduced ? ' pop' : ''));
            s.style.setProperty('--r', (((i * 37) % 13) - 6) + 'deg');
            if (i >= from) s.style.animationDelay = Math.round(300 + (i - from) * step) + 'ms';
            add(tile, h('div', { class: 'cell' }, s));
          } else add(tile, h('div', { class: 'cell' }, icon('star-o', 'st')));
        }
        return h('div', { class: 'tw ' + state }, tile, h('div', { class: 'tn', text: String(t.label) }));
      });
    });
    var chips = $('group-chips'), on;
    if (paint(chips, kid + '|' + n, function(){
      return KIDS[kid].groups.map(function(g){ return h('button', { class: 'chip', type: 'button', id: 'grp-' + g, 'data-act': 'group', 'data-n': String(g), 'aria-pressed': String(g === n), text: g + 's' }); });
    })){
      on = $('grp-' + n);
      if (on) chips.scrollLeft = Math.max(0, on.offsetLeft - chips.offsetLeft - (chips.clientWidth - on.offsetWidth) / 2);
    }
    $('board-says').textContent = boardSentence(m, kid);
  }
  function paintTickets(D){
    var kid = D.kid, bal = D.sum.balance, open = isUnlocked() && V.writer && !V.busy, T = D.target;
    var sig = [kid, bal, open, T ? T.id : '', D.prizes.map(function(p){ return [p.id, p.cost, p.icon, p.name].join('/'); }).join('~')].join('|');
    paint($('tickets'), sig, function(){
      if (!D.prizes.length) return h('p', { class: 'empty', text: 'No prizes yet. A grown-up can add some.' });
      return D.prizes.map(function(p){
        var ready = bal >= p.cost, isT = !!T && T.id === p.id, acts = [];
        if (ready && open) acts.push(h('button', { class: 'btn gold', type: 'button', id: 'swap-' + p.id, 'data-act': 'claim', 'data-id': p.id, text: 'Swap ' + p.cost + ' points' }));
        if (!ready && !isT) acts.push(h('button', { class: 'btn sm', type: 'button', id: 'aim-' + p.id, 'data-act': 'target', 'data-id': p.id, text: 'Save up for this' }));
        return h('article', { class: 'ticket', 'data-state': ready ? 'ready' : isT ? 'target' : 'idle' },
          h('div', { class: 'stub' }, h('b', { text: String(p.cost) }), h('span', { text: 'points' })),
          h('div', { class: 'tb' },
            h('h3', { class: 'tname' }, h('span', { class: 'em', text: p.icon }), h('span', { text: p.name })),
            h('div', { class: 'bar', role: 'img', 'aria-label': Math.max(0, Math.min(bal, p.cost)) + ' of ' + p.cost + ' points' }, h('i', { style: { width: Math.max(0, Math.min(100, Math.round(bal / p.cost * 100))) + '%' } })),
            h('p', { class: 'tnote' }, (isT && !ready) ? h('span', { class: 'tag', text: 'Saving for this' }) : null, ready ? 'Ready! Ask a grown-up to swap your points.' : (p.cost - bal) + ' more to go'),
            acts.length ? h('div', { class: 'tacts' }, acts) : null));
      });
    });
    var wonEl = $('won'), won = {}, keys;
    D.sum.won.forEach(function(e){ var k = (e.icon ? e.icon + ' ' : '') + (e.label || 'Prize'); won[k] = (won[k] || 0) + 1; });
    keys = Object.keys(won);
    wonEl.hidden = !keys.length;
    wonEl.textContent = keys.length ? 'Prizes won so far: ' + keys.map(function(k){ return k + (won[k] > 1 ? ' × ' + won[k] : ''); }).join(', ') + '.' : '';
  }
  /* This week's activities, one chip for each time: a star once it is in the diary, dashed while it is on a break. */
  function paintClubs(D){
    var box = $('clubs'), kid = D.kid, slots = clubSlots(STATE, kid, D.entries, D.week.days[0], D.week.days[6]), asked = {};
    reqsFor(STATE, kid).forEach(function(e){ if (e.kind === 'club') asked[clubKey(e)] = 1; });
    slots.forEach(function(s){ s.asked = !s.done && !!asked[s.club.id + ' on ' + s.day]; });
    var on = slots.filter(function(s){ return s.done || !s.off; }), n = on.filter(function(s){ return s.done; }).length, same = slots.every(function(s){ return s.club.points === slots[0].club.points; });
    box.hidden = !slots.length;
    paint(box, [kid, D.today, slots.map(function(s){ return [s.club.id, s.day, s.done ? 1 : 0, s.off ? 1 : 0, s.asked ? 1 : 0, s.club.name, s.club.icon, s.club.note || '', s.club.points].join(':'); }).join(',')].join('|'), function(){
      if (!slots.length) return null;
      return [h('p', { class: 'cc', id: 'clubs-cap', text: 'My activities this week: ' + (on.length ? n + ' of ' + on.length + ' done.' : 'all on a break.') + (same && on.length ? ' Each one wins ' + pts(slots[0].club.points) + '.' : '') }),
        h('div', { class: 'clublist', role: 'list' }, slots.map(function(s){
          var st = s.done ? 'done' : s.asked ? 'asked' : s.off ? 'off' : s.day === D.today ? 'today' : 'todo', dn = WD[dowOf(s.day) - 1], dl = WDL[dowOf(s.day) - 1];
          return h('span', { class: 'club', role: 'listitem', id: 'cl-' + s.club.id + '-' + dowOf(s.day), 'data-s': st, 'aria-label': s.club.name + ', ' + dl + ', ' + (s.done ? 'done' : s.asked ? 'waiting for a grown-up' : s.off ? 'on a break' : 'not yet') },
            h('span', { class: 'ci', text: s.club.icon }), h('span', { class: 'cn', text: s.club.name }),
            s.done ? icon('star') : null,
            h('span', { class: 'cd', text: s.done ? dn : s.asked ? 'Asked' : s.off ? (s.club.note || 'On a break') : s.day === D.today ? 'Today' : dn }));
        }))];
    });
  }
  function paintWeek(D){
    var w = D.week, kid = D.kid, ti = w.days.indexOf(D.today), sel = V.selKid === kid ? V.selDay : null, r = w.rows;
    var cap = pts(w.total) + ' so far this week.';
    if (D.lastWeek.total > 0) cap += ' Last week: ' + D.lastWeek.total + '.';
    if (D.lastWeek.total > 0 && w.total > D.lastWeek.total) cap += ' That is ' + (w.total - D.lastWeek.total) + ' more than last week!';
    $('week-cap').textContent = cap;
    function u(x){ return 'calc(var(--gsq) * ' + x + ')'; }
    paint($('graph'), [kid, w.pts.join(','), w.scale, r, ti, sel].join('|'), function(root){
      root.style.height = u(r + 2.3);
      var out = [], i, j, full, part;
      for (i = 0; i < 7; i++) out.push(h('button', { class: 'col', type: 'button', id: 'col-' + i, 'data-act': 'day', 'data-i': String(i), 'aria-pressed': String(sel === i), 'aria-label': WDL[i] + ': ' + pts(w.pts[i]), style: { left: u(2.5 + i * 2) } }));
      for (j = 0; j <= r; j++) out.push(h('span', { class: 'yl', text: String(j * w.scale), style: { top: u(1 + r - j) } }));
      out.push(h('i', { class: 'ax', style: { left: u(2), top: u(1), width: '2.5px', height: u(r) } }));
      out.push(h('i', { class: 'ax', style: { left: u(2), top: u(1 + r), width: u(14.5), height: '2.5px' } }));
      for (i = 0; i < 7; i++){
        full = Math.floor(w.pts[i] / w.scale); part = (w.pts[i] % w.scale) / w.scale;
        for (j = 0; j < full && j < r; j++) out.push(h('i', { class: 'blk', style: { left: u(3 + i * 2), top: u(r - j), height: u(1) } }));
        if (part > 0 && full < r) out.push(h('i', { class: 'blk', style: { left: u(3 + i * 2), top: u(r - full + 1 - part), height: u(part) } }));
        out.push(h('span', { class: 'xl' + (i === ti ? ' today' : ''), text: WD[i], style: { left: u(2.5 + i * 2), top: 'calc(var(--gsq) * ' + (1 + r) + ' + 8px)' } }));
      }
      return out;
    });
    $('graph-key').textContent = 'Each square is ' + pts(w.scale) + '. Tap a day to see what it was for.';
    var det = $('day-detail');
    det.hidden = sel == null;
    det.textContent = sel == null ? '' : WDL[sel] + ': ' + pts(w.pts[sel]) + '.' + (w.items[sel].length ? ' ' + w.items[sel].map(function(e){ return describe(e) + ' (' + e.points + ')'; }).join('; ') + '.' : '');
    paint($('days4'), [kid, w.practiceDays, w.bonus].join('|'), function(){
      var out = [h('span', { text: 'Practice days this week:' })], i;
      for (i = 0; i < 4; i++) out.push(h('i', { class: i < w.practiceDays ? 'on' : '' }));
      out.push(h('span', { text: w.bonus ? 'Bonus won! 5 extra points.' : '4 days wins 5 bonus points.' }));
      return out;
    });
    var qs = graphQuestions(w, kid), q = qs[V.askIx % qs.length];
    paint($('ask'), [kid, q.q, q.a, V.askOpen, qs.length].join('|'), function(){
      return [h('p', { class: 'qq', text: 'Graph question: ' + q.q }),
        (V.askOpen && q.a) ? h('p', { class: 'aa', text: 'Answer: ' + q.a }) : null,
        h('div', { class: 'linkrow' },
          (q.a && !V.askOpen) ? h('button', { class: 'btn sm', type: 'button', id: 'ask-show', 'data-act': 'ask-show', text: 'Show the answer' }) : null,
          qs.length > 1 ? h('button', { class: 'btn sm', type: 'button', id: 'ask-next', 'data-act': 'ask-next', text: 'Another question' }) : null)];
    });
  }
  function tally(n){
    if (!n) return h('span', { class: 'zero', text: '0' });
    if (n > 10) return h('span', { text: String(n) });
    var parts = [], w = 0, g, i, k, x0, x;
    for (g = 0; g * 5 < n; g++){
      k = Math.min(5, n - g * 5); x0 = g * 30 + 2;
      for (i = 0; i < Math.min(4, k); i++){ x = x0 + i * 6; parts.push('M' + x + ' 2.5L' + (x + 0.8) + ' 15.5'); }
      if (k === 5) parts.push('M' + (x0 - 2) + ' 13L' + (x0 + 21) + ' 4.5');
      w = x0 + 24;
    }
    return h('svg', { class: 'tally', viewBox: '0 0 ' + w + ' 18', width: String(w), height: '18', role: 'img', 'aria-label': String(n) },
      h('path', { d: parts.join(''), style: { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' } }));
  }
  function paintSkills(D){
    var kid = D.kid, strong, list;
    $('skills-title').textContent = kid === 'harry' ? 'My times tables' : 'My number skills';
    paint($('legend'), kid, function(){
      if (kid !== 'harry') return h('span', { text: 'The tally marks count each practice. Tap one for ideas.' });
      return [h('span', null, h('i', { class: 's' }), 'Strong already'), h('span', null, h('i', { class: 'g' }), 'Practising'), h('span', null, h('i', { class: 'n' }), 'Not tried yet'), h('span', { text: 'Tap one to see the whole table.' })];
    });
    if (kid === 'harry'){
      strong = strongOf(); list = TABLES.slice();
      strong.forEach(function(t){ if (list.indexOf(t) < 0) list.push(t); });
      list.sort(function(a, b){ return a - b; });
      paint($('skills'), ['h', strong.join(','), JSON.stringify(D.sum.tables)].join('|'), function(){
        return list.map(function(t){
          var s = D.sum.tables[t] || { times: 0, divide: 0 }, state = strong.indexOf(t) >= 0 ? 'strong' : (s.times + s.divide > 0 ? 'going' : 'new');
          return h('button', { class: 'sticker', type: 'button', id: 'tb-' + t, 'data-state': state, 'data-act': 'table', 'data-t': String(t), 'aria-label': 'The ' + t + ' times table' },
            state === 'strong' ? icon('star', 'corner') : null,
            h('span', { class: 'big', text: t + 's' }),
            h('span', { class: 'row' }, h('span', { text: '×' }), tally(s.times)),
            h('span', { class: 'row' }, h('span', { text: '÷' }), tally(s.divide)));
        });
      });
    } else {
      paint($('skills'), ['e', JSON.stringify(D.sum.skills)].join('|'), function(){
        return SKILLS.map(function(s){
          var n = D.sum.skills[s.id] || 0;
          return h('button', { class: 'sticker', type: 'button', id: 'sk-' + s.id, 'data-state': n ? 'going' : 'new', 'data-act': 'skill', 'data-id': s.id },
            h('span', { class: 'nm', text: s.name }),
            h('span', { class: 'row' }, tally(n)),
            h('span', { class: 'plus', text: '+ ' + SKILL_POINTS[s.id] }));
        });
      });
    }
  }
  function paintRules(D){
    paint($('rules'), D.kid, function(){ return RULES[D.kid].map(function(r){ return h('li', null, h('span', { class: 'v', text: r[0] }), h('span', { text: r[1] })); }); });
    $('eg').textContent = EG[D.kid];
  }
  function paintDiary(D){
    var kid = D.kid, open = isUnlocked() && V.writer && !V.busy, list = D.entries.slice().reverse(), shown = list.slice(0, V.more[kid] ? 80 : 12), newest = STATE.at || 0;
    var sig = [kid, open, V.undoArm, D.today, list.length, shown.map(function(e){ return e.id + ':' + e.points; }).join(',')].join('|');
    paint($('diary'), sig, function(){
      if (!list.length) return h('p', { class: 'empty', text: 'Nothing here yet. The first points will show up in this diary.' });
      var lastDay = null;
      return shown.map(function(e){
        var first = e.day !== lastDay, what = describe(e);
        lastDay = e.day;
        return h('div', { class: 'drow' },
          h('div', { class: 'mg', text: first ? dayLabel(e.day, D.today) : '' }),
          h('div', { class: 'tx', text: what }),
          h('div', { class: 'pt' + (e.points < 0 ? ' neg' : '') }, (e.points > 0 ? '+' : e.points < 0 ? '−' : '') + Math.abs(e.points),
            (open && !e.auto) ? h('button', { class: 'undo', type: 'button', id: 'undo-' + e.id, 'data-act': 'undo', 'data-id': e.id, 'aria-label': (V.undoArm === e.id ? 'Yes, remove: ' : 'Remove: ') + what, text: V.undoArm === e.id ? 'Sure?' : 'Undo' }) : null));
      });
    });
    var more = $('diary-more');
    more.hidden = list.length <= shown.length;
    paint(more, String(more.hidden), function(){ return more.hidden ? null : h('button', { class: 'btn sm more', type: 'button', id: 'more-btn', 'data-act': 'more', text: 'Show older ones' }); });
    STATE.log.forEach(function(e){ if (e.at > newest) newest = e.at; });
    $('stamp').textContent = newest ? 'Chart last changed ' + dayLabel(dayKey(new Date(newest)), D.today).toLowerCase() + ' at ' + timeLabel(newest) + '.' : 'No points added yet.';
  }
  /* ---------- asking a grown-up: a child's own screen checks in after a class, and can say what else they did ---------- */
  /* Only where the screen can save by itself (the app, joined to the family's chart) and belongs to a child. */
  function canTell(){ return !!(API && NET.code && V.writer && !BAD && KIDS[V.me]); }
  function toldToday(kid, id, t){
    return V.told[toldKey(kid, 'req:' + id, t)] > Date.now() || STATE.log.some(function(e){ return e.kid === kid && e.day === t && e.req === id; });
  }
  /* The request goes on the chart with no PIN, because it counts for nothing until a grown-up says yes. */
  function tellSend(kid, fields, day, what){
    var now = Date.now(), e = { id: newId(now), kid: kid, at: now, day: day }, key = toldKey(kid, what, day), k;
    if (!canTell() || V.busy || !fields) return false;
    for (k in fields) e[k] = fields[k];
    e.wait = true;
    closeSheet();
    V.told[key] = now + 3 * 86400000; V.toldN++;
    if (!save(function(s){ s.log.push(e); }, 'Sent! A grown-up will check.')){ delete V.told[key]; V.toldN--; render(); return false; }
    savePrefs();
    return true;
  }
  /* The advent door on a child's own chart: opens once a day, kept on this iPad. */
  function paintAdvent(D){
    var box = $('advent-card'), a = D && V.view === 'kid' ? adventFor(D.today) : null, kid, open;
    box.hidden = !a;
    if (!a){ if (box._sig !== ''){ box._sig = ''; box.textContent = ''; } return; }
    kid = D.kid; open = V.told[toldKey(kid, 'advent', D.today)] > Date.now();
    paint(box, [kid, a.n, open ? 1 : 0, canSay() ? 1 : 0].join('|'), function(){
      if (!open) return [h('span', { class: 'ti', 'aria-hidden': 'true', text: '🎁' }),
        h('p', {}, h('b', { text: 'Door ' + a.n }), ' is ready!'),
        h('button', { class: 'btn gold', type: 'button', id: 'advent-open', 'data-act': 'advent-open', text: 'Open it' })];
      return [h('span', { class: 'ti', 'aria-hidden': 'true', text: a.icon }),
        h('p', {}, h('b', { text: 'Door ' + a.n + ': ' + a.title }), h('br'), h('span', { id: 'advent-text', text: a.text })),
        canSay() ? h('button', { class: 'say sm', type: 'button', id: 'advent-hear', 'data-act': 'hear', 'data-say': a.title + '. ' + a.text, 'aria-label': 'Read it to me' }, icon('say')) : null];
    });
  }
  function paintTell(D){
    var box = $('tell-card'), on = !!D && V.view === 'kid' && canTell(), kid, ins, waits, c;
    box.hidden = !on;
    if (!on){ if (box._sig !== ''){ box._sig = ''; box.textContent = ''; } return; }
    kid = D.kid; ins = checkIns(STATE, kid, Date.now(), V.told); waits = reqsFor(STATE, kid); c = ins[0];
    paint(box, [kid, V.busy ? 1 : 0, c ? c.club.id + '@' + c.day : '', c ? c.club.name + c.club.icon : '', ins.length, V.toldN ? 1 : 0, canSay() ? 1 : 0, waits.map(function(e){ return e.id + ':' + describe(e); }).join(',')].join('|'), function(){
      var out = [], when, ask;
      if (c){
        when = c.day === D.today ? 'today' : 'yesterday';
        ask = 'Did you go to ' + c.club.name + ' ' + when + '?';
        out.push(h('div', { class: 'tq' },
          h('span', { class: 'ti', 'aria-hidden': 'true', text: c.club.icon }),
          h('p', { id: 'tell-q' }, 'Did you go to ', h('b', { text: c.club.name }), ' ' + when + '?'),
          canSay() ? h('button', { class: 'say sm', type: 'button', id: 'tell-hear', 'data-act': 'hear', 'data-say': ask, 'aria-label': 'Read it to me' }, icon('say')) : null));
        out.push(h('div', { class: 'tb' },
          h('button', { class: 'btn go', type: 'button', id: 'tell-yes', 'data-act': 'tell-yes', disabled: V.busy, text: 'Yes!' }),
          c.day === D.today ? h('button', { class: 'btn', type: 'button', id: 'tell-later', 'data-act': 'tell-later', text: 'Not yet' }) : null,
          h('button', { class: 'btn', type: 'button', id: 'tell-no', 'data-act': 'tell-no', text: 'No' })));
        if (ins.length > 1) out.push(h('p', { class: 'tn', id: 'tell-more', text: ins.length === 2 ? 'Then 1 more to ask.' : 'Then ' + (ins.length - 1) + ' more to ask.' }));
      } else {
        out.push(h('div', { class: 'tq' },
          h('span', { class: 'ti', 'aria-hidden': 'true', text: '✋' }),
          h('p', { id: 'tell-q', text: V.toldN ? 'Anything else?' : 'Done something good?' }),
          h('button', { class: 'btn gold', type: 'button', id: 'tell-open', 'data-act': 'tell-open', disabled: V.busy, text: 'Tell a grown-up' })));
      }
      if (waits.length) out.push(h('p', { class: 'tw', id: 'tell-wait' }, h('span', { text: 'Waiting for a grown-up:' }), waits.map(function(e){ return h('span', { class: 'twc', text: describe(e) }); })));
      return out;
    });
  }
  /* On a grown-up's screen, or one nobody has picked a name on: what the children have asked for. */
  function paintApproveBar(){
    var bar = $('approve-bar'), list = (V.writer && !BAD && !KIDS[V.me]) ? reqsFor(STATE) : [], by = { harry: 0, effie: 0 }, who = [];
    list.forEach(function(e){ by[e.kid]++; });
    ['harry', 'effie'].forEach(function(k){ if (by[k]) who.push(KIDS[k].name + ' ' + by[k]); });
    bar.hidden = !list.length;
    paint(bar, list.length + '|' + who.join(','), function(){
      if (!list.length) return null;
      return [h('span', { id: 'approve-say', text: (list.length === 1 ? '1 thing' : list.length + ' things') + ' to approve: ' + who.join(', ') + '.' }),
        h('button', { class: 'btn sm', type: 'button', id: 'approve-go', 'data-act': 'approve', text: 'Have a look' })];
    });
  }
  /* The child's sheet: big pictures to tap, one of each a day. */
  function viewSheetOk(){
    var A = V.sheetAsk, ph = A && (V.sheetPhoto || {})[A.kid];
    if (!A || !ph) return [head('Check the sheet'), h('p', { class: 'sub', text: 'There is no photo to check.' })];
    return [head('Check ' + KIDS[A.kid].name + '’s sheet'),
      h('p', { class: 'sub', text: 'Sheet ' + A.id + '. Is it finished properly? Saying yes opens the other islands for today.' }),
      h('img', { class: 'sheetimg', id: 'sheetok-img', src: ph.img, alt: 'Photo of the sheet' }),
      h('div', { class: 'two' },
        h('button', { class: 'btn big', type: 'button', id: 'sheetok-no', 'data-act': 'sheet-no', text: 'Not yet' }),
        h('button', { class: 'btn go big', type: 'button', id: 'sheetok-yes', 'data-act': 'sheet-yes', disabled: V.busy, text: '✅ Yes, well done' }))];
  }
  function viewTell(){
    var kid = V.kid, t = today();
    if (G.step === 'other') return [head('Something else'),
      h('p', { class: 'sub', text: 'What did you do? Type it here. Or just tap Send, and tell a grown-up.' }),
      h('input', { class: 'inp', type: 'text', id: 'tell-text', maxlength: '40', autocomplete: 'off', placeholder: 'I …', 'aria-label': 'What you did', 'data-bind': 'f.label', value: G.f.label }),
      h('div', { class: 'two' },
        h('button', { class: 'btn big', type: 'button', id: 'tell-back', 'data-act': 'tell-back', text: 'Back' }),
        h('button', { class: 'btn go big', type: 'button', id: 'tell-send', 'data-act': 'tell-send', disabled: V.busy, text: 'Send' }))];
    return [head('What did you do, ' + KIDS[kid].name + '?'),
      h('p', { class: 'sub', text: 'Tap one. A grown-up will check it. Then you get your points.' }),
      canSay() ? h('div', { class: 'linkrow' }, h('button', { class: 'btn sm', type: 'button', id: 'tell-hear-all', 'data-act': 'hear', 'data-say': REQS.map(function(r){ return r.name; }).join('. ') + '.', text: 'Read them to me' })) : null,
      h('div', { class: 'tells' }, REQS.map(function(r){
        var sent = toldToday(kid, r.id, t);
        return h('button', { class: 'tellb', type: 'button', id: 'tellb-' + r.id, 'data-act': 'tell-pick', 'data-v': r.id, disabled: sent || V.busy },
          h('span', { class: 'ti', 'aria-hidden': 'true', text: r.icon }), h('span', { text: r.name }), r.id === 'read' && isHols(t) && !sent ? h('small', { text: 'Double points!' }) : null, sent ? h('small', { text: 'Sent today' }) : null);
      }))];
  }
  /* The grown-up's list: yes, no, or change the points first. */
  function apPts(e){ var ap = (G && G.ap) || {}; return isNum(ap[e.id]) ? ap[e.id] : e.points; }
  function viewApprove(){
    var list = reqsFor(STATE), t = today(), total = 0;
    list.forEach(function(e){ total += apPts(e); });
    return [head('To approve'),
      list.length ? h('p', { class: 'sub', id: 'ap-how', text: 'The children asked for these. Nothing counts until you say yes. Change the points first if you like.' })
        : h('p', { id: 'ap-none', text: 'Nothing is waiting. All done!' }),
      list.map(function(e){
        var p = apPts(e);
        return h('div', { class: 'aprow', id: 'ap-' + e.id, 'data-kid': e.kid },
          h('div', { class: 'apw' }, h('b', { class: 'apk', text: KIDS[e.kid].name }), h('span', { class: 'apt', text: describe(e) }), h('small', { text: dayLabel(e.day, t) })),
          h('div', { class: 'apc' },
            h('div', { class: 'step' },
              h('button', { class: 'btn sm', type: 'button', id: 'ap-down-' + e.id, 'data-act': 'ap-step', 'data-id': e.id, 'data-v': '-1', 'aria-label': 'One fewer', disabled: V.busy || p <= 0, text: '−' }),
              h('b', { id: 'ap-pts-' + e.id, text: String(p) }),
              h('button', { class: 'btn sm', type: 'button', id: 'ap-up-' + e.id, 'data-act': 'ap-step', 'data-id': e.id, 'data-v': '1', 'aria-label': 'One more', disabled: V.busy || p >= 10, text: '+' })),
            h('button', { class: 'btn sm', type: 'button', id: 'ap-no-' + e.id, 'data-act': 'ap-no', 'data-id': e.id, disabled: V.busy, text: 'No' }),
            h('button', { class: 'btn sm go', type: 'button', id: 'ap-yes-' + e.id, 'data-act': 'ap-yes', 'data-id': e.id, disabled: V.busy, text: 'Yes, ' + pts(p) })));
      }),
      list.length > 1 ? h('button', { class: 'btn gold big', type: 'button', id: 'ap-all', 'data-act': 'ap-all', disabled: V.busy, text: 'Yes to all: ' + pts(total) }) : null,
      h('div', { class: 'foot' },
        h('button', { class: 'btn sm', type: 'button', id: 'ap-back', 'data-act': 'back', text: 'Add points' }),
        h('button', { class: 'btn sm', type: 'button', id: 'go-lock', 'data-act': 'lock', text: 'Lock' }))];
  }
  function apAnswer(ids, yes){
    var ap = (G && G.ap) || {}, now = Date.now(), total = 0, names = [], hit = [];
    if (!isUnlocked() || !V.writer || V.busy) return;
    reqsFor(STATE).forEach(function(e){
      if (ids.indexOf(e.id) < 0) return;
      hit.push(e.id);
      if (names.indexOf(KIDS[e.kid].name) < 0) names.push(KIDS[e.kid].name);
      total += isNum(ap[e.id]) ? ap[e.id] : e.points;
    });
    if (!hit.length) return;
    save(function(s){ hit.forEach(function(id, i){ if (yes) approveReq(s, id, isNum(ap[id]) ? ap[id] : null, now + i); else refuseReq(s, id); }); },
      yes ? pts(total) + ' for ' + listAnd(names) + '.' : 'Taken off. No points for that one.');
    if (G && G.view === 'approve') renderSheet();
  }

  function paintFab(){
    var fab = $('fab'), un = isUnlocked(), n = reqsFor(STATE).length;
    fab.hidden = !V.writer || BAD;
    if (V.busy) fab.setAttribute('disabled', ''); else fab.removeAttribute('disabled');
    paint(fab, (un ? 'u' : 'l') + (V.busy ? 'b' : '') + n, function(){ return [icon(un ? 'open' : 'lock'), h('span', { text: V.busy ? 'Saving…' : 'Add points' }), n ? h('b', { class: 'fabn', id: 'fab-n', role: 'img', 'aria-label': n + ' to approve', text: String(n) }) : null]; });
  }

  /* ---------- saving: the page publishes a new copy of itself with the new points inside ---------- */
  function save(mutate, text){
    if (API) return netSave(mutate, text);
    if (!ART || V.busy || BAD) return false;
    var next = clone(STATE), html, back;
    mutate(next);
    if (V.newPin) next.pin = V.newPin;
    next.at = Date.now();
    try {
      html = compose(next);
      back = parseState(html.slice(html.indexOf('type="application/json">') + 24, html.indexOf('</scr' + 'ipt>')));
      if (html.indexOf('<!DOCTYPE html>') !== 0 || back.log.length !== next.log.length || back.prizes.length !== next.prizes.length || back.clubs.length !== (next.clubs || []).length || html.split('function AP' + 'P(boot)').length !== 2) throw new Error('check failed');
    } catch (e) { toast('Something went wrong putting the chart together, so nothing was changed.'); return false; }
    V.busy = true;
    V.pending = { at: next.at, text: text || 'Saved.' };
    touch(); syncStash(); render();
    toast('Saving…', 20000);
    var guard = setTimeout(function(){ if (V.busy){ V.busy = false; V.pending = null; syncStash(); render(); toast('That didn’t save. Check the internet and try again.'); } }, 25000);
    ART.publish(html).then(function(){
      /* The page normally reloads itself with the new points before this timer runs. */
      setTimeout(function(){ clearTimeout(guard); STATE = next; V.busy = false; V.pending = null; syncStash(); render(); toast(text || 'Saved.'); }, 2500);
    }, function(err){
      var code = err && err.code;
      if (code === 'conflict') return;
      clearTimeout(guard);
      V.busy = false; V.pending = null; syncStash();
      if (READONLY[code]){ V.writer = false; toast('This device can only look at the chart. Tell Claude what to add and it will update it.', 7000); }
      else if (code === 'rate_limited') toast('Too many changes at once. Wait a minute and try again.');
      else if (code === 'too_large') toast('The chart has grown too big to save. Ask Claude to tidy up the old diary.', 7000);
      else toast('That didn’t save. Check the internet and try again.');
      render();
    });
    return true;
  }
  function commit(kid, fields, daysAgo, facts, text, dayOn){
    var now = Date.now(), day = dayOn || addDays(today(), -(daysAgo || 0)), e = { id: newId(now), kid: kid, at: now, day: day }, k, probe, wid = 'week-' + weekStart(day), msg;
    for (k in fields) e[k] = fields[k];
    function hasBonus(st){ return entriesFor(st, kid).some(function(x){ return x.id === wid; }); }
    probe = clone(STATE); probe.log.push(e);
    msg = text || (pts(e.points) + ' for ' + KIDS[kid].name + '.');
    if (hasBonus(probe) && !hasBonus(STATE)) msg += ' Plus 5 bonus points for 4 practice days!';
    closeSheet();
    save(function(s){
      s.log.push(e);
      if (facts) Object.keys(facts).forEach(function(id){ s[kid].facts[id] = facts[id]; });
    }, msg);
  }

  function commitMany(kid, items, text){
    var now = Date.now(), total = 0, list = items.map(function(it, i){
      var e = { id: newId(now + i), kid: kid, at: now + i, day: it.day }, k;
      for (k in it.fields) e[k] = it.fields[k];
      total += e.points;
      return e;
    });
    if (!list.length) return;
    closeSheet();
    save(function(s){ list.forEach(function(e){ s.log.push(e); }); }, text || (pts(total) + ' for ' + KIDS[kid].name + '.'));
  }

  /* ---------- the grown-up sheet ---------- */
  function blankForm(){ return { game: 'jamming', tables: [], op: 'times', q: 20, when: 0, skill: '', label: '', pts: 2, code: '', clubs: null }; }
  function openSheet(g){
    if (V.party){ V.party = null; paintParty(); }
    G = g; G.buf = ''; G.msg = ''; G.f = blankForm();
    $('wrap').hidden = false;
    document.body.classList.add('lock');
    renderSheet();
    var s = $('sheet');
    s.scrollTop = 0;
    try { s.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeSheet(){
    if (!G) return;
    if (API && !NET.code && G.view === 'join') return;       /* nothing to go back to until this device has joined a chart */
    G = null;
    $('wrap').hidden = true;
    document.body.classList.remove('lock');
    $('sheet-body').textContent = '';
    setTimeout(autoBank, 250);
  }
  /* On a screen that can save, which means one signed in to Claude as the chart's owner, finished games bank themselves:
     no code to type and no PIN, because the game has already checked every answer. Three games a day still count, as ever. */
  function autoBank(){
    if (FR || !V.writer || V.busy || G || S || T || IS || BAD || V.party || (!V.waiting.length && !(V.coinBank || []).length)) return;
    var t = today(), tmp = clone(STATE), list = [], now = Date.now(), total = 0;
    (V.coinBank || []).forEach(function(c, i){ if (!c || !KIDS[c.kid] || !(c.pts >= 1)) return; var e = { id: newId(now + 50 + i), kid: c.kid, at: now + 50 + i, day: t, kind: 'game', place: 'coins', points: Math.min(8, Math.round(c.pts)), coins: Math.round(c.pts) * 25 }; list.push(e); total += e.points; });
    V.coinBank = []; savePrefs();
    V.waiting.forEach(function(w, i){
      var g = (w && typeof w.code === 'string') ? decodeGame(w.code) : null, info, e, k;
      if (!g) return;
      info = gameEntryFields(g, tmp, t);
      if (!info.ok) return;
      e = { id: newId(now + i), kid: info.kid, at: now + i, day: info.day };
      for (k in info.fields) e[k] = info.fields[k];
      tmp.log.push(e); list.push(e); total += e.points;
    });
    if (!list.length) return;
    save(function(s){ list.forEach(function(e){ s.log.push(e); }); }, (list.length === 1 ? 'Game saved: ' : list.length + ' games saved: ') + pts(total) + '.');
  }
  function renderSheet(){
    if (!G) return;
    var body = $('sheet-body'), act = document.activeElement, fid = (act && body.contains(act)) ? act.id : '', el;
    var view = G.view === 'sheetok' ? viewSheetOk() : G.view === 'tell' ? viewTell() : G.view === 'approve' ? viewApprove() : G.view === 'join' ? viewJoin() : G.view === 'family' ? viewFamily() : G.view === 'pin' ? viewPin() : G.view === 'add' ? viewAdd() : G.view === 'claim' ? viewClaim() : G.view === 'settings' ? viewSettings() : G.view === 'game' ? viewGame() : G.view === 'who' ? viewWho() : G.view === 'pics' ? viewPics() : G.view === 'dress' ? viewDress() : viewCard();
    body.textContent = '';
    add(body, view);
    if (fid){ el = $(fid); if (el && body.contains(el)){ try { el.focus({ preventScroll: true }); } catch (e) {} } }
  }
  function head(title){ return h('div', { class: 'shead' }, h('h2', { id: 'sheet-title', text: title }), h('button', { class: 'x', type: 'button', id: 'sheet-x', 'data-act': 'close', 'aria-label': 'Close', text: '×' })); }
  function kidSeg(){
    return h('div', { class: 'seg', role: 'group', 'aria-label': 'Which child' }, ['harry', 'effie'].map(function(k){
      return h('button', { type: 'button', id: 'seg-' + k, 'data-act': 'kid', 'data-kid': k, 'aria-pressed': String(V.kid === k), text: KIDS[k].name });
    }));
  }
  function q(text){ return h('p', { class: 'q', text: text }); }
  function choice(name, options, cur, multi){
    return h('div', { class: 'opts', role: 'group' }, options.map(function(o){
      var on = multi ? cur.indexOf(o[0]) >= 0 : cur === o[0];
      return h('button', { class: 'chip', type: 'button', id: 'f-' + name + '-' + o[0], 'data-act': 'set', 'data-f': name, 'data-v': String(o[0]), 'aria-pressed': String(on) }, o[1], o[2] ? h('small', { text: o[2] }) : null);
    }));
  }
  function sumBox(sc, wait){
    if (!sc) return h('div', { class: 'sum' }, h('span', { text: wait }));
    return h('div', { class: 'sum' }, sc.parts.map(function(p){ return h('div', { class: 'ln' }, h('span', { text: p[0] }), h('b', { text: p[1] })); }), h('div', { class: 'ln tot' }, h('span', { text: 'Points' }), h('span', { text: String(sc.points) })));
  }
  function viewWho(){
    return [head('Who are you?'),
      h('p', { class: 'sub', text: 'Tap your name. This screen will remember you and open on your chart.' }),
      h('div', { class: 'whopick' }, ['harry', 'effie'].map(function(k){
        return h('button', { class: 'pick', type: 'button', id: 'me-' + k, 'data-act': 'me', 'data-v': k, 'data-kid': k }, growFace(k, 'pi') || h('span', { class: 'pi', 'aria-hidden': 'true', text: KIDS[k].name.charAt(0) }), h('span', { text: KIDS[k].name }),
          canOpen(k) ? null : h('span', { class: 'pl', role: 'img', 'aria-label': 'needs secret pictures', text: '🔒' }));
      })),
      h('button', { class: 'btn', type: 'button', id: 'me-grown', 'data-act': 'me', 'data-v': 'grown', text: 'I’m a grown-up' })];
  }
  /* The picture pad: to get into a chart (enter), or for a grown-up and child to choose the pictures (new, then confirm). */
  function viewPics(){
    var kid = G.pk, K = KIDS[kid], mode = G.pm, wait = Date.now() < V.picWait, seq = G.seq || [], nk = keyOf(STATE, kid);
    if (mode === 'enter' && nk && nk.num) return [head('Hi ' + K.name + '!'), h('p', { class: 'sub', text: 'Type your secret numbers.' }), G.msg ? h('p', { class: 'warn', id: 'pic-msg', role: 'alert', text: G.msg }) : null,
      h('div', { class: 'dots', id: 'num-dots', role: 'img', 'aria-label': seq.length + ' of ' + nk.num + ' numbers typed' }, Array.apply(null, Array(nk.num)).map(function(x, i){ return h('i', { class: i < seq.length ? 'on' : '' }); })),
      h('div', { class: 'keys' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map(function(k){
        if (k === '') return h('span');
        return h('button', { class: 'key', type: 'button', id: 'nk-' + k, 'data-act': 'pic', 'data-k': k, 'aria-label': k === 'del' ? 'Delete' : k, disabled: wait, text: k === 'del' ? '⌫' : k });
      })),
      h('div', { class: 'linkrow' }, pinInfo() ? h('button', { class: 'btn sm', type: 'button', id: 'pics-pin', 'data-act': 'pics-pin', text: 'I’m a grown-up' }) : null)];
    var title = mode === 'enter' ? K.name + '’s secret pictures' : mode === 'new' ? 'Pick ' + K.name + '’s secret pictures' : 'Tap them once more';
    var sub = mode === 'enter' ? 'Tap your 3 secret pictures, in order.'
      : mode === 'new' ? 'Let ' + K.name + ' tap 3 pictures, in an order ' + (kid === 'harry' ? 'he' : 'she') + ' will remember. The same picture can be used more than once.'
      : 'The same 3 pictures, in the same order.';
    return [head(title), h('p', { class: 'sub', text: sub }), G.msg ? h('p', { class: 'warn', id: 'pic-msg', role: 'alert', text: G.msg }) : null,
      h('div', { class: 'slots', role: 'img', 'aria-label': seq.length + ' of 3 pictures tapped' }, [0, 1, 2].map(function(i){ return h('span', { class: 'slot' + (i < seq.length ? ' on' : ''), text: i < seq.length ? PICS[seq[i]] : '' }); })),
      h('div', { class: 'pics' }, PICS.map(function(p, i){ return h('button', { class: 'pic', type: 'button', id: 'pic-' + i, 'data-act': 'pic', 'data-k': String(i), 'aria-label': PIC_NAMES[i], disabled: wait, text: p }); })),
      h('div', { class: 'linkrow' },
        h('button', { class: 'btn sm', type: 'button', id: 'pic-del', 'data-act': 'pic', 'data-k': 'del', disabled: !seq.length, text: 'Rub out' }),
        mode === 'enter' ? (pinInfo() ? h('button', { class: 'btn sm', type: 'button', id: 'pics-pin', 'data-act': 'pics-pin', text: 'I’m a grown-up' }) : null)
          : h('button', { class: 'btn sm', type: 'button', id: 'pics-back', 'data-act': 'pics-back', text: 'Back' }))];
  }
  function pressPic(k){
    if (!G || G.view !== 'pics' || Date.now() < V.picWait) return;
    if (k === 'del'){ G.seq = G.seq.slice(0, -1); G.msg = ''; renderSheet(); return; }
    k = +k;
    var need = G.pm === 'enter' ? keyLen(keyOf(STATE, G.pk)) : 3, top = need === 3 ? PICS.length : 10;
    if (!(k >= 0 && k < top) || G.seq.length >= need) return;
    G.seq = G.seq.concat([k]); G.msg = '';
    renderSheet();
    if (G.seq.length < need) return;
    var seq = G.seq, kid = G.pk, then = G.then;
    setTimeout(function(){                               /* the third picture shows for a moment before it is checked */
      if (!G || G.view !== 'pics' || G.seq !== seq) return;
      G.seq = [];
      if (G.pm === 'enter'){
        if (keyOk(STATE, kid, seq)){
          V.picFail = 0; V.keys = {}; V.keys[kid] = keyToken(kid, keyOf(STATE, kid));      /* one child at a time on a screen */
          if (then === 'me') V.me = kid;
          savePrefs(); closeSheet(); setKid(kid);
          toast(then === 'me' ? 'Hello ' + KIDS[kid].name + '!' : KIDS[kid].name + '’s chart is open.', 2600);
          return;
        }
        V.picFail++;
        if (V.picFail >= 5){
          V.picFail = 0; V.picWait = Date.now() + 20000; G.msg = 'Too many tries. Wait a little, then have another go.';
          setTimeout(function(){ if (G && G.view === 'pics'){ G.msg = ''; renderSheet(); } }, 20300);
        } else G.msg = keyLen(keyOf(STATE, kid)) === 3 ? 'Not those ones. Have another go.' : 'Not those numbers. Have another go.';
      } else if (G.pm === 'new'){ G.first = seq; G.pm = 'confirm'; }
      else if (G.first && seq.join() === G.first.join()){
        G.keyNew = makeKey(kid, newId(Date.now()), seq); G.keyDel = false; G.view = 'settings'; G.pm = null; G.first = null;
      } else { G.pm = 'new'; G.first = null; G.msg = 'Those two didn’t match. Start again.'; }
      renderSheet();
    }, 350);
  }
  function viewPin(){
    if (!G.stage) G.stage = pinInfo() ? 'enter' : 'new';
    var t = G.stage === 'enter' ? 'Grown-ups only' : G.stage === 'new' ? 'Choose a grown-up PIN' : 'Type it once more';
    var sub = G.stage === 'enter' ? 'Type the PIN to add points or swap prizes.' : G.stage === 'new' ? 'Four numbers, so little fingers can’t add their own points. Don’t reuse a bank card or phone PIN. This one is only a child lock.' : 'Just to make sure it’s right.';
    return [head(t), h('p', { class: 'sub', text: sub }), G.msg ? h('p', { class: 'warn', role: 'alert', text: G.msg }) : null,
      h('div', { class: 'dots', role: 'img', 'aria-label': G.buf.length + ' of 4 numbers typed' }, [0, 1, 2, 3].map(function(i){ return h('i', { class: i < G.buf.length ? 'on' : '' }); })),
      h('div', { class: 'keys' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map(function(k){
        if (k === '') return h('span');
        return h('button', { class: 'key', type: 'button', id: 'key-' + k, 'data-act': 'key', 'data-k': k, 'aria-label': k === 'del' ? 'Delete' : k, text: k === 'del' ? '⌫' : k });
      }))];
  }
  /* The right PIN was typed: carry on to whatever the grown-up was doing. Says true when the sheet has moved on by itself. */
  function pinOpened(){
    unlock();
    if (G.after === 'open'){ var pk = G.pk; closeSheet(); setKid(pk); toast('Open for this visit. Log out at the bottom when you have finished.', 5000); return true; }
    if (G.after === 'bank'){ render(); ACTS['add-code'](); return true; }
    G.view = G.after || 'add'; G.stage = null; render();
    return false;
  }
  function pressKey(k){
    if (!G || G.view !== 'pin' || G.wait) return;
    if (k === 'del') G.buf = G.buf.slice(0, -1); else if (G.buf.length < 4) G.buf += k;
    G.msg = '';
    if (G.buf.length === 4){
      var pin = G.buf, info = pinInfo(), salt;
      G.buf = '';
      if (G.stage === 'enter'){
        if (API){ netPin(pin); return; }
        if (info && hash(info.salt + '|' + pin) === info.hash){ if (pinOpened()) return; }
        else G.msg = 'That PIN isn’t right. Have another go.';
      } else if (G.stage === 'new'){ G.first = pin; G.stage = 'confirm'; }
      else if (pin === G.first){
        if (API){ netNewPin(pin); return; }
        salt = newId(Date.now());
        V.newPin = { salt: salt, hash: hash(salt + '|' + pin) };
        unlock();
        if (G.changing){ closeSheet(); save(function(){}, 'New PIN saved.'); render(); return; }
        if (G.after === 'bank'){ render(); ACTS['add-code'](); return; }
        G.view = G.after || 'add'; G.stage = null; render();
      } else { G.stage = 'new'; G.first = ''; G.msg = 'Those two didn’t match. Start again.'; }
    }
    renderSheet();
  }
  function viewAdd(){
    var kid = V.kid, nreq = reqsFor(STATE).length, tabs = [['code', 'Game code'], kid === 'harry' ? ['ttrs', 'TT Rock Stars'] : ['skill', 'Practice'], ['quick', 'Quick-fire five'], ['clubs', 'Activities'], ['bonus', 'Bonus']];
    if (!tabs.some(function(t){ return t[0] === G.tab; })) G.tab = tabs[0][0];
    return [head('Add points'),
      nreq ? h('button', { class: 'btn gold', type: 'button', id: 'go-approve', 'data-act': 'approve-go', text: '✋ To approve (' + nreq + ')' }) : null,
      kidSeg(),
      h('div', { class: 'two', id: 'quick-row' },
        h('button', { class: 'btn go', type: 'button', id: 'quick-read', 'data-act': 'quick-plan', 'data-v': 'read', disabled: V.busy, text: '📖 Read a book tonight' }),
        h('button', { class: 'btn go', type: 'button', id: 'quick-write', 'data-act': 'quick-plan', 'data-v': 'write', disabled: V.busy, text: '✏️ Handwriting done' })),
      h('p', { class: 'sub', id: 'cap-line', text: KIDS[kid].name + ' has ' + pts(pointsToday(kid)) + ' today. Most in a day: ' + DAY_CAP + '.' }),
      h('div', { class: 'opts', role: 'group', 'aria-label': 'What for' }, tabs.map(function(t){ return h('button', { class: 'chip', type: 'button', id: 'tab-' + t[0], 'data-act': 'tab', 'data-v': t[0], 'aria-pressed': String(G.tab === t[0]), text: t[1] }); })),
      G.tab === 'code' ? formCode() : G.tab === 'ttrs' ? formTtrs() : G.tab === 'skill' ? formSkill() : G.tab === 'quick' ? formQuick() : G.tab === 'clubs' ? formClubs() : formBonus(),
      h('div', { class: 'foot' },
        h('button', { class: 'btn sm', type: 'button', id: 'go-settings', 'data-act': 'settings', text: 'Prizes and settings' }),
        h('button', { class: 'btn sm', type: 'button', id: 'go-lock', 'data-act': 'lock', text: 'Lock' }))];
  }
  function whenRow(){ return [q('When?'), choice('when', [[0, 'Today'], [1, 'Yesterday']], G.f.when)]; }
  function formTtrs(){
    var f = G.f, strong = strongOf(), ok = f.game !== 'jamming' || f.tables.length > 0;
    var sc = ttrsScore({ game: f.game, tables: f.tables, op: f.op, questions: f.q }, strong);
    return [q('Which game?'), choice('game', [['jamming', 'Jamming'], ['other', 'Garage or another game']], f.game),
      f.game === 'jamming' ? [
        q('Which tables did he pick?'), choice('tables', TABLES.map(function(t){ return [t, String(t), strong.indexOf(t) < 0 ? '+2' : null]; }), f.tables, true),
        q('Times or divide?'), choice('op', [['times', '× only'], ['divide', '÷ only'], ['both', '× and ÷']], f.op),
        q('How many questions?'), choice('q', [[10, '10'], [20, '20'], [30, '30']], f.q)] : null,
      whenRow(), sumBox(ok ? sc : null, 'Pick the tables first.'),
      h('button', { class: 'btn go big', type: 'button', id: 'add-go', 'data-act': 'add-ttrs', disabled: !ok, text: ok ? 'Add ' + pts(sc.points) : 'Add points' })];
  }
  function formSkill(){
    var f = G.f, s = skillById(f.skill), p = s ? SKILL_POINTS[s.id] : 0;
    return [q('What did she practise?'), choice('skill', SKILLS.map(function(x){ return [x.id, x.name, '+' + SKILL_POINTS[x.id]]; }), f.skill),
      s ? h('p', { class: 'sub', text: s.how }) : null,
      whenRow(),
      h('button', { class: 'btn go big', type: 'button', id: 'add-go', 'data-act': 'add-skill', disabled: !s, text: s ? 'Add ' + pts(p) : 'Pick one first' })];
  }
  /* The last 7 days of activities, today first. Ones on a break are left out unless they are already in the diary. */
  function dueClubs(kid){
    var t = today(), asked = {};
    reqsFor(STATE, kid).forEach(function(e){ if (e.kind === 'club') asked[clubKey(e)] = e.id; });      /* ones the child has asked for: ticking them here says yes */
    return clubSlots(STATE, kid, entriesFor(STATE, kid), addDays(t, -6), t).filter(function(s){ s.asked = s.done ? '' : (asked[s.club.id + ' on ' + s.day] || ''); return s.done || s.asked || !s.off; }).map(function(s, i){ return [s, i]; })
      .sort(function(a, b){ return a[0].day < b[0].day ? 1 : a[0].day > b[0].day ? -1 : a[1] - b[1]; }).map(function(x){ return x[0]; });
  }
  function slotKey(s){ return s.club.id + '|' + s.day; }
  function formClubs(){
    var kid = V.kid, t = today(), slots = dueClubs(kid), f = G.f, n = 0, p = 0;
    if (!clubsFor(STATE, kid).length) return [h('p', { text: KIDS[kid].name + ' has no activities on the chart yet. Tell Claude which ones to add.' })];
    if (!f.clubs){ f.clubs = {}; slots.forEach(function(s){ if ((s.day === t || s.asked) && !s.done) f.clubs[slotKey(s)] = true; }); }
    slots.forEach(function(s){ if (!s.done && f.clubs[slotKey(s)]){ n++; p += s.club.points; } });
    return [q(kid === 'harry' ? 'Which activities has he been to?' : 'Which activities has she been to?'),
      slots.length ? h('div', { class: 'opts', role: 'group', 'aria-label': 'Activities in the last 7 days' }, slots.map(function(s){
        var k = slotKey(s);
        return h('button', { class: 'chip', type: 'button', id: 'club-' + s.club.id + '-' + s.day, 'data-act': 'club', 'data-v': k, 'aria-pressed': String(s.done || !!f.clubs[k]), disabled: s.done },
          s.club.icon + ' ' + s.club.name, h('small', { text: s.done ? 'On the chart' : (s.asked ? 'Asked · ' : '') + dayLabel(s.day, t) }));
      })) : h('p', { class: 'sub', id: 'club-none', text: 'Nothing in the last 7 days, because every activity is on a break.' }),
      h('p', { class: 'sub', text: 'These are the last 7 days. An activity on a break is left out. Put one on a break, or back on, under Prizes and settings.' }),
      h('button', { class: 'btn go big', type: 'button', id: 'add-go', 'data-act': 'add-clubs', disabled: !n, text: n ? 'Add ' + pts(p) : 'Pick one first' })];
  }
  function formBonus(){
    var f = G.f;
    return [q('What is it for?'),
      h('div', { class: 'opts' }, ['Did it without being asked', 'Brilliant effort', 'Helped someone else learn', 'Read a book', 'Handwriting'].map(function(t, i){ return h('button', { class: 'chip', type: 'button', id: 'preset-' + i, 'data-act': 'preset', 'data-v': t, 'aria-pressed': String(f.label === t), text: t }); })),
      h('input', { class: 'inp', type: 'text', id: 'bonus-label', maxlength: '60', placeholder: 'Or type your own', 'aria-label': 'What the bonus is for', 'data-bind': 'f.label', value: f.label }),
      q('How many points?'),
      h('div', { class: 'step' },
        h('button', { class: 'btn', type: 'button', id: 'pts-down', 'data-act': 'step', 'data-v': '-1', 'aria-label': 'One fewer', text: '−' }),
        h('b', { id: 'pts-now', text: String(f.pts) }),
        h('button', { class: 'btn', type: 'button', id: 'pts-up', 'data-act': 'step', 'data-v': '1', 'aria-label': 'One more', text: '+' })),
      whenRow(),
      h('button', { class: 'btn go big', type: 'button', id: 'add-go', 'data-act': 'add-bonus', text: 'Add ' + pts(f.pts) })];
  }
  function formQuick(){
    var qf = G.qf, cur, right;
    if (!qf) return [h('p', { text: 'Five quick questions to ask out loud. Tap Got it or Not yet after each one.' }),
      h('p', { class: 'sub', text: '1 point for finishing, 2 points for getting 4 or 5 right. Ones that are missed come round again another day.' }),
      h('button', { class: 'btn go big', type: 'button', id: 'quick-start', 'data-act': 'quick-start', text: 'Start' })];
    var dots = h('div', { class: 'prog', role: 'img', 'aria-label': 'Question ' + Math.min(qf.i + 1, qf.qs.length) + ' of ' + qf.qs.length }, qf.qs.map(function(x, i){ return h('i', { class: i < qf.res.length ? (qf.res[i] ? 'y' : 'n') : (i === qf.i ? 'cur' : '') }); }));
    if (qf.i < qf.qs.length){
      cur = qf.qs[qf.i];
      return [dots, h('p', { class: 'qbig', id: 'quick-q', text: cur.show }),
        qf.peek ? h('p', { class: 'sub', text: 'Answer: ' + cur.answer }) : null,
        h('div', { class: 'linkrow' },
          h('button', { class: 'btn sm', type: 'button', id: 'quick-peek', 'data-act': 'quick-peek', text: qf.peek ? 'Hide the answer' : 'Show the answer' }),
          canSay() ? h('button', { class: 'btn sm', type: 'button', id: 'quick-say', 'data-act': 'quick-say', text: 'Read it out' }) : null),
        h('div', { class: 'two' },
          h('button', { class: 'btn big', type: 'button', id: 'quick-no', 'data-act': 'quick-mark', 'data-v': '0', text: 'Not yet' }),
          h('button', { class: 'btn go big', type: 'button', id: 'quick-yes', 'data-act': 'quick-mark', 'data-v': '1', text: 'Got it' }))];
    }
    right = qf.res.filter(Boolean).length;
    return [dots, h('p', { class: 'qbig', text: right + ' out of ' + qf.qs.length }),
      right < qf.qs.length ? h('p', { class: 'sub', text: 'Worth another look: ' + qf.qs.filter(function(x, i){ return !qf.res[i]; }).map(function(x){ return x.show.replace(', ?', '') + ' (' + x.answer + ')'; }).join('; ') + '.' }) : h('p', { class: 'sub', text: 'All of them right!' }),
      h('button', { class: 'btn go big', type: 'button', id: 'add-go', 'data-act': 'quick-save', text: 'Add ' + pts(quickScore(right)) })];
  }
  function viewClaim(){
    var kid = V.kid, p = prizesFor(kid).filter(function(x){ return x.id === G.prize; })[0], bal = summarise(entriesFor(STATE, kid)).balance;
    if (!p || bal < p.cost) return [head('Swap points'), h('p', { text: 'There aren’t enough points for that prize yet.' }), h('button', { class: 'btn', type: 'button', id: 'claim-no', 'data-act': 'close', text: 'Close' })];
    return [head('Swap points for a prize'), h('p', { class: 'qbig', text: p.icon + ' ' + p.name }),
      h('p', { text: KIDS[kid].name + ' swaps ' + p.cost + ' points and will have ' + (bal - p.cost) + ' left.' }),
      h('div', { class: 'two' },
        h('button', { class: 'btn big', type: 'button', id: 'claim-no', 'data-act': 'close', text: 'Not now' }),
        h('button', { class: 'btn gold big', type: 'button', id: 'claim-yes', 'data-act': 'claim-yes', text: 'Yes, swap' }))];
  }
  function viewSettings(){
    var kid = V.kid, K = KIDS[kid];
    if (!G.rows) G.rows = prizesFor(kid).map(function(p){ return { id: p.id, icon: p.icon, name: p.name, cost: String(p.cost) }; });
    if (!G.strong) G.strong = strongOf().slice();
    if (!G.cl){ G.cl = {}; clubsFor(STATE, kid).forEach(function(c){ G.cl[c.id] = !!c.off; }); }
    return [head('Prizes and settings'), kidSeg(),
      h('h3', { text: K.name + '’s prizes' }),
      h('p', { class: 'sub', text: 'Picture, name and how many points it costs.' }),
      G.rows.map(function(r, i){
        return h('div', { class: 'prow' },
          h('input', { class: 'inp', type: 'text', id: 'pz-icon-' + i, maxlength: '8', 'aria-label': 'Picture for prize ' + (i + 1), 'data-bind': 'rows.' + i + '.icon', value: r.icon }),
          h('input', { class: 'inp', type: 'text', id: 'pz-name-' + i, maxlength: '60', 'aria-label': 'Name of prize ' + (i + 1), 'data-bind': 'rows.' + i + '.name', value: r.name }),
          h('input', { class: 'inp', type: 'text', inputmode: 'numeric', id: 'pz-cost-' + i, maxlength: '4', 'aria-label': 'Points for prize ' + (i + 1), 'data-bind': 'rows.' + i + '.cost', value: r.cost }),
          h('button', { class: 'x', type: 'button', id: 'pz-del-' + i, 'data-act': 'prize-del', 'data-i': String(i), 'aria-label': 'Remove prize ' + (i + 1), text: '×' }));
      }),
      h('div', { class: 'linkrow' }, h('button', { class: 'btn sm', type: 'button', id: 'pz-add', 'data-act': 'prize-add', text: 'Add a prize' })),
      clubsFor(STATE, kid).length ? [h('h3', { text: K.name + '’s activities' }),
        h('p', { class: 'sub', text: 'Tap one to put it on a break, for holidays. Tap it again when it starts back. To add, remove or change an activity, tell Claude.' }),
        h('div', { class: 'opts', role: 'group', 'aria-label': 'Activities that are running' }, clubsFor(STATE, kid).map(function(c){
          return h('button', { class: 'chip', type: 'button', id: 'clb-' + c.id, 'data-act': 'club-off', 'data-id': c.id, 'aria-pressed': String(!G.cl[c.id]) },
            c.icon + ' ' + c.name, h('small', { text: G.cl[c.id] ? 'On a break' : c.days.map(function(d){ return WD[d - 1]; }).join(', ') }));
        }))] : null,
      [h('h3', { text: K.name + '’s secret pictures' }),
        h('p', { class: 'sub', id: 'key-state', text: G.keyNew ? 'New pictures picked. They start working when you tap Save changes.' : G.keyDel ? 'The pictures come off when you tap Save changes.'
          : keyOf(STATE, kid) ? 'On. ' + K.name + ' taps 3 pictures to open this chart on any screen.' : 'Off. Anyone can open ' + K.name + '’s chart.' }),
        h('div', { class: 'linkrow' },
          h('button', { class: 'btn sm', type: 'button', id: 'key-new', 'data-act': 'key-new', text: (G.keyNew || (keyOf(STATE, kid) && !G.keyDel)) ? 'Change the pictures' : 'Pick the pictures' }),
          (G.keyNew || (keyOf(STATE, kid) && !G.keyDel)) ? h('button', { class: 'btn sm', type: 'button', id: 'key-off', 'data-act': 'key-off', text: 'Take them off' }) : null),
        h('p', { class: 'sub', text: 'This keeps a brother or sister out of ' + K.name + '’s chart. Like the PIN it is a child lock, not a real password, and the PIN opens every chart.' })],
      kid === 'harry' ? [h('h3', { text: 'Tables Harry is strong at' }),
        h('p', { class: 'sub', text: 'Other tables win the 2 extra points. Tick one here once he has it.' }),
        h('div', { class: 'opts', role: 'group' }, TABLES.concat([20]).map(function(t){ return h('button', { class: 'chip', type: 'button', id: 'strong-' + t, 'data-act': 'strong', 'data-v': String(t), 'aria-pressed': String(G.strong.indexOf(t) >= 0), text: String(t) }); }))] : null,
      API ? friendsLinkBox() : null,
      h('div', { class: 'flinkbox' }, h('p', { text: '🌳 Game look on this iPad: ' + (NEW3D ? 'NEW (3D people, grass and trees)' : 'Classic') }),
        h('button', { type: 'button', class: 'btn sm', id: 'new-look', 'data-act': 'new-look', text: NEW3D ? 'Use the classic look on this iPad' : 'Use the new look' })),
      G.msg ? h('p', { class: 'warn', role: 'alert', text: G.msg }) : null,
      h('button', { class: 'btn go big', type: 'button', id: 'settings-save', 'data-act': 'settings-save', text: 'Save changes' }),
      h('div', { class: 'foot' },
        h('button', { class: 'btn sm', type: 'button', id: 'go-add', 'data-act': 'back', text: 'Back to adding points' }),
        h('button', { class: 'btn sm', type: 'button', id: 'pin-change', 'data-act': 'pin-change', text: 'Change the PIN' }),
        API ? h('button', { class: 'btn sm', type: 'button', id: 'go-family', 'data-act': 'family', text: 'Add another iPad or phone' }) : null)];
  }
  /* The friends' link: Marni, Josie, Alfie and Emily play on Star Island with it. It only opens the game room, never the chart.
     It runs out after 2 weeks; making a new one stops the old one at once (and moves the game room), so a link that got passed on is no use. */
  function friendsLinkBox(){
    var exp = NET.play && NET.play.expires ? new Date(NET.play.expires) : null, ok = exp && exp.getTime() > Date.now();
    return h('div', { class: 'flinkbox', id: 'friends-link' },
      h('h3', { text: 'Friends’ link 🏝️' }),
      h('p', { class: 'sub', id: 'friends-link-when', text: 'For ' + Object.keys(FRIENDS).map(function(k){ return FRIENDS[k].name; }).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' to play on Star Island. It never shows the chart. ' + (exp ? (ok ? 'This link works until ' : 'The last link ran out on ') + exp.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '.' : 'No link made yet.') }),
      G.flink ? h('p', { class: 'flinkurl', id: 'friends-link-url', text: G.flink }) : null,
      G.flink ? h('button', { class: 'btn go', type: 'button', id: 'friends-share', 'data-act': 'friends-share', text: '📤 Send it to the friends' }) : null,
      h('button', { class: 'btn sm', type: 'button', id: 'friends-new', 'data-act': 'friends-new', text: G.flink ? '🔄 Make another new one' : '🔄 Make a new link (the old one stops working)' }));
  }
  function viewCard(){
    var c = G.card, t, b, rows = [], s, max;
    if (c.type === 'plan'){
      t = planView(V.kid, entriesFor(STATE, V.kid), Date.now());
      return [head('My 6 week plan'), h('p', { class: 'sub', id: 'plan-all-say', text: 'A new goal every week. Do them all to win a week star.' }),
        t.weeks.map(function(w, i){
          var d1 = parseDay(w.start), d2 = parseDay(w.end), counted = i <= t.cur || t.after;
          return h('div', { class: 'pwcard', id: 'pw-' + w.n, 'data-now': i === t.cur ? '1' : '0', 'data-done': w.done ? '1' : '0' },
            h('b', { text: 'Week ' + w.n + ': ' + w.name + (w.done ? ' ★' : '') }),
            h('small', { text: d1.getDate() + ' ' + MON[d1.getMonth()] + ' to ' + d2.getDate() + ' ' + MON[d2.getMonth()] + '. Snail Trail: ' + trailSet(w.trace).name.toLowerCase() + '. Handwriting sheet ' + (V.kid === 'effie' ? 'E' : 'H') + 'W' + w.n + '.' }),
            h('ul', null, w.missions.map(function(m){ return h('li', { 'data-done': m.done ? '1' : '0', text: m.text + (m.need > 1 ? ', ' + m.need + ' times' : '') + (m.done ? ' ✓' : counted && m.need > 1 && m.have ? ' (' + m.have + ' so far)' : '') }); })));
        }),
        h('p', { class: 'sub', id: 'plan-all-how', text: 'Grown-ups: tick reading and handwriting in Add points, under Bonus. A lesson sheet ticks when its code goes in. The handwriting sheets to print are with the lesson sheets.' })];
    }
    if (c.type === 'badge'){
      s = stickersFor(V.kid, entriesFor(STATE, V.kid)).filter(function(x){ return x.id === c.id; })[0];
      return [head(s.icon + ' ' + s.name), h('p', { text: s.hint + '.' }), h('p', { class: 'sub', text: s.got ? 'You have won this one!' : (s.of > 1 ? 'So far: ' + s.n + ' of ' + s.of + '.' : 'Not won yet.') })];
    }
    if (c.type === 'table'){
      t = c.t; max = t > 12 ? 10 : 12;
      for (b = 1; b <= max; b++){ rows.push(h('span', { text: b + ' × ' + t + ' = ' + (b * t) })); rows.push(h('span', { text: (b * t) + ' ÷ ' + t + ' = ' + b })); }
      return [head('The ' + t + ' times table'), h('p', { class: 'sub', text: 'Times on the left. The matching divide is on the right.' }), h('div', { class: 'facts' }, rows)];
    }
    s = skillById(c.id);
    return [head(s.name), h('p', { text: s.how }),
      c.samples.length ? [h('h3', { text: 'Try asking' }), c.samples.map(function(x){ return h('p', null, x.show.replace(', ?', ', then what?') + ' ', h('span', { class: 'sub', text: '(' + x.answer + ')' })); })] : null];
  }
  function factsOf(kid){ return STATE[kid].facts || {}; }
  function startedTables(){
    var out = Object.keys(summarise(entriesFor(STATE, 'harry')).tables).map(Number);
    Object.keys(factsOf('harry')).forEach(function(id){
      var m = /^(\d+)x\d+$/.exec(id) || /^\d+d(\d+)$/.exec(id);
      if (m && out.indexOf(+m[1]) < 0) out.push(+m[1]);
    });
    return out;
  }
  function setView(v, quiet){
    V.view = v === 'both' ? 'both' : 'kid'; V.duoDay = null; V.duoOpen = false; V.botTalk = null;
    syncStash();
    if (!quiet){ try { var hs = V.view === 'both' ? 'both' : V.kid; if (location.hash !== '#' + hs) location.hash = hs; } catch (e) {} }
    render();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function setKid(kid, quiet){
    if (!KIDS[kid]) return;
    var was = V.view;
    V.view = 'kid';
    if (was === 'both'){ syncStash(); if (!G){ try { window.scrollTo(0, 0); } catch (e) {} } }
    if (kid !== V.kid){
      V.kid = kid; V.selDay = null; V.askOpen = false; V.undoArm = null;
      savePrefs(); syncStash();
      if (G){ var keep = G.f ? G.f.code : ''; G.rows = null; G.cl = null; G.keyNew = null; G.keyDel = false; G.qf = null; G.msg = ''; G.f = blankForm(); G.f.code = keep || ''; }
    }
    if (!quiet){ try { if (location.hash !== '#' + kid) location.hash = kid; } catch (e) {} }
    render();
    if (G) renderSheet();
  }

  /* ---------- Star Sprint: the practice game screens ---------- */
  var AC = null;
  function beep(ok, n){
    if (!V.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime, f = ok ? 660 * Math.pow(2, Math.min(n || 0, 7) / 6) : 220;   /* a little higher for each answer in a row */
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      if (ok) o.frequency.setValueAtTime(f * 4 / 3, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.24 : 0.3));
      o.connect(g); g.connect(AC.destination);
      o.start(t); o.stop(t + 0.34);
    } catch (e) {}
  }
  function fmtCode(c){ return c.slice(0, 4) + '-' + c.slice(4); }
  function fmtSecs(s){ var m = Math.floor(s / 60), r = s % 60; return m ? m + ' min ' + r + ' s' : r + ' seconds'; }
  function skillName(id){ var s = skillById(id); return s ? s.name.toLowerCase() : id; }
  function gameLine(d){
    if (d.place === 'isle') return (d.stars || 0) + ((d.stars || 0) === 1 ? ' star, ' : ' stars, ') + d.right + ' out of ' + d.questions + ' right first time';
    if (d.place === 'trace') return d.right + ' out of ' + d.questions + ' with 3 stars on ' + trailSet(d.set).name.toLowerCase();
    if (d.place && d.place !== 'hill') return d.right + ' out of ' + d.questions + (d.place === 'wood' ? ' on reading' : d.place === 'tree' ? ' on counting' : d.place === 'farm' ? ' on sharing' : ' on sums and reading');
    if (d.kid === 'harry') return d.right + ' out of ' + d.questions + ' on the ' + listAnd(d.tables.map(function(t){ return t + 's'; })) + ', ' + (d.op === 'both' ? '× and ÷' : d.op === 'divide' ? '÷' : '×');
    return d.right + ' out of ' + d.questions + ' on ' + (d.skills.length === 8 ? 'a mix' : listAnd(d.skills.map(skillName)));
  }
  function nextTable(){ var order = [3, 4, 8, 6, 7, 9, 12], s = strongOf(), i; for (i = 0; i < order.length; i++) if (s.indexOf(order[i]) < 0) return order[i]; return 12; }
  function newGame(kid){ return kid === 'harry' ? { step: 'setup', kid: kid, tables: [nextTable()], op: 'both', q: 20 } : { step: 'setup', kid: kid, skills: [], q: 5 }; }
  function banked(code){ return STATE.log.some(function(e){ return e.code === code; }); }
  /* A new code must not match one already made for the same score today, or the second game would be turned away as banked already. */
  function freshCode(g){
    var start = Math.floor(Math.random() * 16), i, code = '';
    for (i = 0; i < 16; i++){
      g.nonce = (start + i) % 16; code = encodeGame(g);
      if (!banked(code) && !V.waiting.some(function(w){ return w.code === code; })) break;
    }
    return code;
  }
  function waitingFor(kid){ return V.waiting.filter(function(w){ return w.kid === kid && !banked(w.code); }); }
  function tidyWaiting(){
    var cut = Date.now() - 8 * 86400000, n = V.waiting.length;
    V.waiting = V.waiting.filter(function(w){ return w && typeof w.code === 'string' && isNum(w.at) && w.at > cut && !banked(w.code); }).slice(-12);
    if (V.waiting.length !== n) savePrefs();
  }
  function gchoice(name, options, cur, multi){
    return h('div', { class: 'opts', role: 'group' }, options.map(function(o){
      var on = multi ? cur.indexOf(o[0]) >= 0 : cur === o[0];
      return h('button', { class: 'chip', type: 'button', id: 'g-' + name + '-' + o[0], 'data-act': 'gset', 'data-f': name, 'data-v': String(o[0]), 'aria-pressed': String(on) }, o[1], o[2] ? h('small', { text: o[2] }) : null);
    }));
  }
  function viewGame(){ var gm = G.game; return gm.step === 'setup' ? gameSetup(gm) : gm.step === 'play' ? gamePlay(gm) : gameDone(gm); }
  function gameSetup(gm){
    var kid = gm.kid, strong = strongOf(), ok = true, top, body, wait = waitingFor(kid);
    if (kid === 'harry'){
      ok = gm.tables.length > 0;
      top = ok ? gameScore({ kid: kid, tables: gm.tables, op: gm.op, questions: gm.q, right: gm.q }, strong) : null;
      body = [q('Which tables?'), gchoice('tables', TABLES.map(function(t){ return [t, String(t), strong.indexOf(t) < 0 ? '+2' : null]; }), gm.tables, true),
        q('Times, divide or both?'), gchoice('op', [['both', '× and ÷'], ['times', '× only'], ['divide', '÷ only']], gm.op),
        q('How many questions?'), gchoice('q', [[10, '10'], [20, '20'], [30, '30']], gm.q)];
    } else {
      top = gameScore({ kid: kid, skills: gm.skills.length ? gm.skills : SKILL_BITS, questions: gm.q, right: gm.q }, strong);
      body = [q('What shall we practise?'),
        h('div', { class: 'opts', role: 'group' }, [['mix', 'A mix']].concat(SKILL_BITS.map(function(s){ return [s, skillById(s).name]; })).map(function(o){
          var on = o[0] === 'mix' ? !gm.skills.length : gm.skills.indexOf(o[0]) >= 0;
          return h('button', { class: 'chip', type: 'button', id: 'g-skills-' + o[0], 'data-act': 'gset', 'data-f': 'skills', 'data-v': o[0], 'aria-pressed': String(on), text: o[1] });
        })),
        q('How many questions?'), gchoice('q', [[5, '5'], [10, '10']], gm.q)];
    }
    return [head('Star Sprint'), body,
      h('p', { class: 'sub', text: ok ? 'Worth up to ' + pts(top.points) + ' when a grown-up banks it. The first 3 games each day win points.' : 'Pick at least one table.' }),
      h('button', { class: 'btn go big', type: 'button', id: 'game-start', 'data-act': 'game-start', disabled: !ok, text: 'Start' }),
      wait.length ? h('p', { class: 'sub', id: 'game-wait', text: 'Waiting for a grown-up to bank: ' + wait.slice(-3).map(function(w){ return fmtCode(w.code); }).join(', ') + '.' }) : null];
  }
  function picture(pic){
    var out = [], i;
    function dot(on){ return h('i', { class: on ? 'dot' : 'dot o' }); }
    if (!pic) return null;
    if (pic.rows) return h('div', { class: 'pic rows' + (pic.split ? ' split' : ''), 'aria-hidden': 'true' }, pic.rows.map(function(n){ var r = [], j; for (j = 0; j < n; j++) r.push(dot(true)); return h('div', { class: 'prow2' }, r); }));
    if (pic.grid){
      for (i = 0; i < pic.grid[1]; i++) out.push(dot(true));
      return h('div', { class: 'pic grid', 'aria-hidden': 'true', style: { 'grid-template-columns': 'repeat(' + pic.grid[0] + ', 18px)' } }, out);
    }
    for (i = 0; i < 10; i++) out.push(dot(i < pic.frame));
    return h('div', { class: 'pic frame', 'aria-hidden': 'true' }, out);
  }
  function gamePlay(gm){
    var item = gm.fix || gm.queue[0], cur = item.q, done = gm.marks.length, again = !gm.fix && item.tries > 0;
    return [h('div', { class: 'shead' },
        h('h2', { id: 'sheet-title', text: again ? 'Another go at this one' : 'Question ' + Math.min(gm.fix ? done : done + 1, gm.q) + ' of ' + gm.q }),
        h('button', { class: 'x', type: 'button', id: 'game-sound', 'data-act': 'game-sound', 'aria-label': 'Sound', 'aria-pressed': String(!!V.sound) }, icon('say')),
        h('button', { class: 'x', type: 'button', id: 'sheet-x', 'data-act': 'close', 'aria-label': 'Stop the game', text: '×' })),
      h('div', { class: 'prog sm', role: 'img', 'aria-label': done + ' of ' + gm.q + ' answered' }, gm.qs.map(function(x, i){ return h('i', { class: i < done ? (gm.marks[i] ? 'y' : 'n') : '' }); })),
      h('div', { class: 'runner', 'aria-hidden': 'true' }, h('span', { style: { left: (5 + 90 * done / gm.q).toFixed(1) + '%', '--from': (5 + 90 * Math.max(0, done - 1) / gm.q).toFixed(1) + '%' }, text: festive(Date.now()) ? '🛷' : '🚀' })),
      (gm.streak >= 2 && !gm.fix) ? h('p', { class: 'streak', id: 'game-streak', text: gm.streak + ' in a row!' }) : null,
      h('p', { class: 'qbig', id: 'game-q', text: cur.show }),
      picture(cur.pic),
      hear('game-say', gm.fix ? 0 : (gm.kid === 'effie' ? 4 : 9), gm.fix ? cur.fix : cur.say),
      gm.fix ? [h('p', { class: 'fixit', id: 'game-fix', role: 'alert', text: 'Not quite. ' + cur.fix + '.' }),
          h('button', { class: 'btn go big', type: 'button', id: 'game-next', 'data-act': 'game-next', text: 'Got it, carry on' })]
        : [h('div', { class: 'ans', id: 'game-ans', 'aria-live': 'polite', text: gm.buf || '?' }),
          h('div', { class: 'keys' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(function(k){
            return h('button', { class: 'key' + (k === 'ok' ? ' ok' : ''), type: 'button', id: 'gk-' + k, 'data-act': 'gkey', 'data-k': k, 'aria-label': k === 'del' ? 'Rub out' : k === 'ok' ? 'Check my answer' : k, text: k === 'del' ? '⌫' : k === 'ok' ? '✓' : k });
          }))]];
  }
  function gameDone(gm){
    var kid = gm.kid, t = today(), info = gameEntryFields(decodeGame(gm.code), STATE, t), entries = entriesFor(STATE, kid), fresh = [], before, after, est = 0, others;
    if (info.ok){
      others = waitingFor(kid).filter(function(w){ return w.code !== gm.code && dayKey(new Date(w.at)) === t; }).length;
      est = (info.capped || STATE.log.filter(function(e){ return e.kid === kid && e.kind === 'game' && e.day === t; }).length + others >= 3) ? 0 : info.score.points;
      before = stickersFor(kid, entries);
      after = stickersFor(kid, entries.concat([Object.assign({ id: 'now', kid: kid, at: Date.now(), day: t }, info.fields)]));
      after.forEach(function(s, i){ if (s.got && !before[i].got) fresh.push(s); });
    }
    return [head(gm.right === gm.q ? 'Perfect round!' : 'Finished!'),
      h('p', { class: 'qbig', id: 'game-score', text: gm.right + ' out of ' + gm.q }),
      h('p', { class: 'sub', text: 'right first time, in ' + fmtSecs(gm.secs) + '.' }),
      fresh.length ? h('p', { class: 'newst', id: 'game-new', text: 'New sticker' + (fresh.length > 1 ? 's' : '') + ': ' + fresh.map(function(s){ return s.icon + ' ' + s.name; }).join(', ') }) : null,
      (V.writer && info.ok) ? h('p', { class: 'newst', id: 'game-auto', text: est ? 'This game is worth ' + pts(est) + '. It saves itself when you tap Finish.' : 'Three games have already counted today, so this one wins stickers but no points. It saves itself when you tap Finish.' })
        : h('div', { class: 'codebox' },
          h('p', { text: est ? 'This game is worth ' + pts(est) + '. Show a grown-up this code to bank it.' : 'Three games have already counted today, so this one wins stickers but no points. Show a grown-up this code to bank it.' }),
          h('p', { class: 'codebig', id: 'game-code', text: fmtCode(gm.code) })),
      h('div', { class: 'two' },
        h('button', { class: 'btn big', type: 'button', id: 'game-done', 'data-act': 'close', text: 'Finish' }),
        h('button', { class: 'btn go big', type: 'button', id: 'game-again', 'data-act': 'game-again', text: 'Play again' }))];
  }
  /* Questions are not read out by themselves: the child reads first, and a Hear it button comes up after a few seconds. */
  function speakQ(){}
  function gameStart(){
    var gm = G.game;
    if (gm.kid === 'harry' && !gm.tables.length) return;
    gm.qs = gm.kid === 'harry' ? harryGame({ tables: gm.tables, op: gm.op, questions: gm.q }) : effieGame({ skills: gm.skills, questions: gm.q });
    gm.queue = gm.qs.map(function(x){ return { q: x, tries: 0 }; });
    gm.marks = []; gm.right = 0; gm.streak = 0; gm.buf = ''; gm.fix = null; gm.t0 = Date.now(); gm.step = 'play';
    renderSheet();
    $('sheet').scrollTop = 0;
    speakQ();
  }
  function gameFinish(){
    var gm = G.game, g = { kid: gm.kid, right: gm.right, day: new Date().getDate(), nonce: Math.floor(Math.random() * 16), op: 0, fast: false };
    gm.secs = Math.max(1, Math.round((Date.now() - gm.t0) / 1000));
    if (gm.kid === 'harry'){
      g.mask = gm.tables.reduce(function(m, t){ return m | (1 << (t - 2)); }, 0);
      g.op = OPS.indexOf(gm.op); g.qsel = [10, 20, 30].indexOf(gm.q);
      g.fast = gm.q >= 20 && gm.secs / gm.q <= 4 && gm.right >= gm.q - 2;
    } else {
      g.mask = (gm.skills.length ? gm.skills : SKILL_BITS).reduce(function(m, s){ return m | (1 << SKILL_BITS.indexOf(s)); }, 0);
      g.qsel = [5, 10].indexOf(gm.q);
    }
    gm.code = freshCode(g);
    gm.step = 'done';
    V.waiting.push({ code: gm.code, kid: gm.kid, at: Date.now() });
    V.waiting = V.waiting.slice(-12);
    savePrefs();
    renderSheet();
    $('sheet').scrollTop = 0;
    if (gm.right === gm.q){ burst(150); jingle(true); } else if (gm.right >= gm.q * 0.8){ burst(70); jingle(false); }
  }
  function gameCheck(){
    var gm = G.game, item = gm.queue[0];
    if (!item || !gm.buf) return;
    if (+gm.buf === item.q.num){
      if (!item.tries){ gm.right++; gm.marks.push(true); gm.streak = (gm.streak || 0) + 1; } else gm.streak = 0;
      gm.queue.shift(); gm.buf = '';
      beep(true, gm.streak);
      if (!gm.queue.length){ gameFinish(); return; }
      if (gm.streak && gm.streak % 5 === 0) burst(70); else burst(10, true);
      renderSheet(); speakQ();
    } else {
      if (!item.tries) gm.marks.push(false);
      gm.fix = item; gm.buf = ''; gm.streak = 0;
      beep(false);
      renderSheet();
    }
  }
  function gameNext(){
    var gm = G.game, item = gm.fix;
    if (!item) return;
    gm.fix = null; gm.queue.shift();
    if (!item.tries){ item.tries = 1; gm.queue.push(item); }
    if (!gm.queue.length){ gameFinish(); return; }
    renderSheet(); speakQ();
  }
  function gameKey(k){
    var gm = G && G.game, a;
    if (!gm || gm.step !== 'play') return;
    if (gm.fix){ if (k === 'ok') gameNext(); return; }
    if (k === 'ok'){ gameCheck(); return; }
    if (k === 'del') gm.buf = gm.buf.slice(0, -1); else if (gm.buf.length < 3) gm.buf += k;
    a = $('game-ans');
    if (a) a.textContent = gm.buf || '?';
  }
  /* ---------- banking a game with its code ---------- */
  function codeInfo(){
    var l = lessonCode(G.f.code), g;
    if (l) return lessonEntryFields(l, STATE, today());
    g = decodeGame(G.f.code);
    return g ? gameEntryFields(g, STATE, today()) : { why: String(G.f.code || '').replace(/[^0-9a-zA-Z]/g, '').length >= 8 ? 'bad' : 'short' };
  }
  function codeSummary(){
    var c = codeInfo();
    if (c.why === 'short') return h('p', { class: 'sub', text: 'A game code has 8 letters and numbers. A lesson sheet code is short, like H1 or E3. Capitals or small letters both work.' });
    if (c.why === 'sheet') return h('p', { class: 'warn', role: 'alert', text: 'Sheet ' + c.sheet + ' is already on ' + KIDS[c.kid].name + '’s chart. Each sheet wins its points once.' });
    if (c.lesson) return [h('p', { id: 'code-what', text: KIDS[c.kid].name + ': lesson sheet ' + c.fields.sheet + (c.fields.label ? ', ' + c.fields.label : '') + '.' }), sumBox(c.score)];
    if (c.why === 'bad') return h('p', { class: 'warn', role: 'alert', text: 'That code doesn’t look right. Check it against the screen.' });
    if (c.why === 'old') return h('p', { class: 'warn', role: 'alert', text: 'That code is more than a week old, so it can’t be banked.' });
    if (c.why === 'used') return h('p', { class: 'warn', role: 'alert', text: 'That game has been banked already.' });
    return [h('p', { id: 'code-what', text: KIDS[c.kid].name + ': ' + gameLine(c.detail) + '.' }),
      sumBox(c.capped ? { points: 0, parts: [['3 games had already counted that day. This one still counts for stickers', '0']] } : c.score)];
  }
  function formCode(){
    var c = codeInfo();
    return [q('Type the code from the end of a game, or from a lesson sheet'),
      h('input', { class: 'inp code', type: 'text', id: 'code-in', maxlength: '9', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'XXXX-XXXX', 'aria-label': 'Game code', 'data-bind': 'f.code', value: G.f.code || '' }),
      h('div', { class: 'form', id: 'code-out' }, codeSummary()),
      h('button', { class: 'btn go big', type: 'button', id: 'add-go', 'data-act': 'add-code', disabled: !c.ok, text: c.ok ? 'Add ' + pts(c.fields.points) : 'Add points' })];
  }
  function patchCode(){
    var out = $('code-out'), go = $('add-go'), c = codeInfo();
    if (out){ out.textContent = ''; add(out, codeSummary()); }
    if (go){
      if (c.ok) go.removeAttribute('disabled'); else go.setAttribute('disabled', '');
      go.textContent = c.ok ? 'Add ' + pts(c.fields.points) : 'Add points';
    }
  }
  function paintStickers(D){
    var list = stickersFor(D.kid, D.entries), got = list.filter(function(s){ return s.got; }).length;
    $('stick-cap').textContent = got + ' of ' + list.length + ' won. Play Star Sprint and keep practising to win the rest.';
    paint($('badges'), D.kid + '|' + list.map(function(s){ return s.n; }).join(','), function(){
      return list.map(function(s){
        return h('button', { class: 'badge', type: 'button', id: 'bd-' + s.id, 'data-act': 'badge', 'data-id': s.id, 'data-got': s.got ? '1' : '0' },
          h('span', { class: 'disc', text: s.icon }), h('span', { class: 'bn', text: s.name }),
          s.got ? null : h('span', { class: 'bp', text: s.of > 1 ? s.n + ' of ' + s.of : 'Not yet' }));
      });
    });
  }

  var ACTS = {
    kid: function(b){ var k = b.getAttribute('data-kid'); if (!KIDS[k]) return; if (canOpen(k)) setKid(k); else askPics(k, 'open'); },
    both: function(){ setView('both'); },
    who: function(){ openSheet({ view: 'who' }); },
    me: function(b){
      var v = b.getAttribute('data-v');
      if (KIDS[v] && !canOpen(v)){ askPics(v, 'me'); return; }
      V.me = (KIDS[v] || v === 'grown') ? v : '';
      savePrefs(); closeSheet();
      if (KIDS[v]){ setKid(v); toast('Hello ' + KIDS[v].name + '!', 2600); } else setView('both');
    },
    logout: function(){
      V.me = ''; V.keys = {}; V.grown = ''; V.unlockedUntil = 0; ssSet(GROWN, ''); savePrefs(); syncStash();
      closeSheet(); setView('both'); toast('Logged out on this screen.');
    },
    pic: function(b){ pressPic(b.getAttribute('data-k')); },
    'pics-pin': function(){ G.view = 'pin'; G.stage = 'enter'; G.after = 'open'; G.buf = ''; G.msg = ''; renderSheet(); },
    'pics-back': function(){ G.view = 'settings'; G.pm = null; G.first = null; G.seq = []; G.msg = ''; renderSheet(); },
    'key-new': function(){ G.view = 'pics'; G.pm = 'new'; G.pk = V.kid; G.seq = []; G.first = null; G.msg = ''; renderSheet(); $('sheet').scrollTop = 0; },
    'key-off': function(){ G.keyDel = !!keyOf(STATE, V.kid); G.keyNew = null; renderSheet(); },
    'party-next': function(){
      var P = V.party;
      if (!P) return;
      P.i++;
      if (P.i >= P.cards.length){ endParty(); return; }
      paintParty();
      burst(P.cards[P.i].type === 'points' ? 130 : 100); jingle(P.i === 0);
      if (P.i === 0 && P.cards[0].type === 'points' && V.sound && canSay()) say('Well done, ' + KIDS[P.kid].name + '! ' + (P.cards[0].n === 1 ? '1 new point!' : P.cards[0].n + ' new points!'), MASC[P.kid].voice);
    },
    'party-skip': function(){ if (V.party) endParty(); },
    fun: function(){ V.fun = !V.fun; savePrefs(); render(); toast(V.fun ? 'Celebrations are on for this screen.' : 'Celebrations are off for this screen.'); },
    league: function(){ setView('both'); setTimeout(function(){ var el = $('lg-h'); if (el && el.scrollIntoView) el.scrollIntoView(); }, 60); },
    hear: function(b){ say(b.getAttribute('data-say')); },
    'quick-plan': function(b){
      var v = b.getAttribute('data-v'), kid = V.kid, f = v === 'read' ? { kind: 'bonus', points: 1, label: 'Read a book', req: 'read' } : { kind: 'bonus', points: 1, label: 'Handwriting', req: 'write' };
      if (!G || !isUnlocked() || V.busy) return;
      commitMany(kid, [{ day: today(), fields: f }]);
    },
    print: function(b){
      var id = String(b.getAttribute('data-v') || '');
      if (!/^(H|E|HW|EW)[1-6]$/.test(id)) return;
      sheetShare(id);
    },
    'plan-go': function(b){
      var k = b.getAttribute('data-k'), vs = String(b.getAttribute('data-v') || '').split(','), gm;
      if (k === 'team'){ snowOpen(); return; }
      if (k === 'trace'){ trailOpen(vs[0]); return; }
      gm = newGame(V.kid);
      if (V.kid === 'harry' && (k === 'sprint' || k === 'div')){ gm.tables = vs.map(Number); gm.op = k === 'div' ? 'both' : 'times'; gm.q = 10; }
      else if (V.kid === 'effie' && k === 'skill') gm.skills = vs;
      openSheet({ view: 'game', game: gm });
    },
    trail: function(){ trailOpen(); },
    join: function(){ if (API) netJoin(); },
    family: function(){ if (API && isUnlocked()) openSheet({ view: 'family' }); },
    'family-copy': function(){
      var el = $('family-link');
      try { el.focus(); el.select(); el.setSelectionRange(0, 999); } catch (e) {}
      if (window.navigator.clipboard && window.navigator.clipboard.writeText) window.navigator.clipboard.writeText(netLink()).then(function(){ toast('Link copied.'); }, function(){ toast('Press and hold the link to copy it.'); });
      else { try { toast(document.execCommand('copy') ? 'Link copied.' : 'Press and hold the link to copy it.'); } catch (e2) { toast('Press and hold the link to copy it.'); } }
    },
    'family-share': function(){ try { window.navigator.share({ title: 'Our prize chart', url: netLink() }).catch(function(){}); } catch (e) {} },
    'family-leave': function(){ if (API && isUnlocked()) netLeave(); },
    'advent-open': function(){
      var t = today();
      if (!adventFor(t)) return;
      V.told[toldKey(V.kid, 'advent', t)] = new Date(2027, 0, 31).getTime();
      savePrefs(); sfx('pop'); burst(60, true); render();
    },
    'tell-yes': function(){
      var kid = V.kid, c = canTell() ? checkIns(STATE, kid, Date.now(), V.told)[0] : null;
      if (!c || V.busy) return;
      if (tellSend(kid, clubFields(c.club), c.day, 'club:' + c.club.id)){ sfx('pop'); burst(36, true); }
    },
    'tell-later': function(){
      var kid = V.kid, c = canTell() ? checkIns(STATE, kid, Date.now(), V.told)[0] : null;
      if (!c) return;
      V.told[toldKey(kid, 'club:' + c.club.id, c.day)] = Date.now() + 90 * 60000;
      savePrefs(); render(); toast('OK. I will ask you again later.', 2800);
    },
    'tell-no': function(){
      var kid = V.kid, c = canTell() ? checkIns(STATE, kid, Date.now(), V.told)[0] : null;
      if (!c) return;
      V.told[toldKey(kid, 'club:' + c.club.id, c.day)] = Date.now() + 3 * 86400000; V.toldN++;
      savePrefs(); render(); toast('OK. Thank you for telling me.', 2800);
    },
    'tell-open': function(){ if (canTell() && !V.busy) openSheet({ view: 'tell' }); },
    'tell-pick': function(b){
      var id = b.getAttribute('data-v'), kid = V.kid, el;
      if (!G || G.view !== 'tell' || !canTell() || toldToday(kid, id, today())) return;
      if (id === 'other'){ G.step = 'other'; G.f.label = ''; renderSheet(); el = $('tell-text'); if (el){ try { el.focus(); } catch (e) {} } return; }
      if (tellSend(kid, reqFields(id, null, today()), today(), 'req:' + id)){ sfx('pop'); burst(36, true); }
    },
    'tell-send': function(){
      var kid = V.kid;
      if (!G || G.view !== 'tell' || !canTell() || toldToday(kid, 'other', today())) return;
      if (tellSend(kid, reqFields('other', G.f.label, today()), today(), 'req:other')){ sfx('pop'); burst(36, true); }
    },
    'tell-back': function(){ if (G && G.view === 'tell'){ G.step = null; renderSheet(); } },
    approve: function(){ if (!V.writer || V.busy) return; if (isUnlocked()) openSheet({ view: 'approve' }); else openSheet({ view: 'pin', after: 'approve' }); },
    'approve-go': function(){ if (!G || !isUnlocked()) return; G.view = 'approve'; G.ap = {}; G.msg = ''; renderSheet(); $('sheet').scrollTop = 0; },
    'ap-step': function(b){
      var id = b.getAttribute('data-id'), e = reqsFor(STATE).filter(function(x){ return x.id === id; })[0];
      if (!G || G.view !== 'approve' || !e) return;
      G.ap = G.ap || {};
      G.ap[id] = Math.max(0, Math.min(10, apPts(e) + (+b.getAttribute('data-v') || 0)));
      renderSheet();
    },
    'ap-yes': function(b){ apAnswer([b.getAttribute('data-id')], true); },
    'ap-no': function(b){ apAnswer([b.getAttribute('data-id')], false); },
    'ap-all': function(){ apAnswer(reqsFor(STATE).map(function(e){ return e.id; }), true); },
    isle: function(){ isleOpen(); },
    'isle-hero': function(b){ var k = b.getAttribute('data-k'), v = b.getAttribute('data-v') || ''; if (!IS || IS.step !== 'setup' || !/^[a-z]{3,8}$/.test(k) || !HEROES.some(function(q){ return q[0] === v; })) return; V.hero = V.hero || {}; V.hero[k] = v; savePrefs(); isleBuild(); },
    'isle-skin': function(b){ var k = b.getAttribute('data-k'), v = b.getAttribute('data-v') || ''; if (!IS || IS.step !== 'setup' || !KIDS[k] || (v && !ANIMALS[v])) return; V.isleSkin = V.isleSkin || {}; V.isleSkin[k] = v; savePrefs(); isleBuild(); },
    'isle-do': function(b){ isleDo(+b.getAttribute('data-slot') || 0, b.getAttribute('data-v')); },
    'isle-arm': function(){ isleArm(); },
    'isle-ans': function(b){ isleAns(+b.getAttribute('data-slot') || 0, +b.getAttribute('data-j') || 0); },
    'isle-who': function(b){ if (IS && IS.step === 'setup'){ var w = String(b.getAttribute('data-v') || '').split(',').filter(function(k){ return !!KIDS[k]; }), other = w.filter(function(k){ return KIDS[V.me] && k !== V.me && IS.who.indexOf(k) < 0; })[0];      /* playing as someone else on this iPad: their own login (name and age) */
      function go(){ IS.who = w.length ? w : ['harry']; isleBuild(); }
      if (other) ageCheck(other, function(ok){ if (ok) go(); else isleBuild(); }); else go(); } },
    'isle-pick': function(b){ var v = b.getAttribute('data-v'); if (IS && IS.step === 'setup' && ISLANDS[v] && (v !== 'spain' || spainOpen())){ IS.island = v; V.isleLast = v; savePrefs(); isleBuild(); } },
    'isle-key': function(){ spainKey(); },
    'isle-go': function(b){ if (IS && IS.step === 'setup' && !sheetLocked(IS.island, IS.who)){ unlockAudio(); IS.free = !!b && b.getAttribute('data-v') === 'free'; if (ADV_ON){ IS.free = false; IS.wantTitle = true; IS.island = 'star'; } isleStart(); } },
    'sheet-ask': function(b){
      var k = b.getAttribute('data-k'), ph = (V.sheetPhoto || {})[k], isl = IS && IS.island;
      if (!KIDS[k] || !ph || ph.day !== today()) return;
      V.sheetAsk = { kid: k, id: ph.id, island: isl || 'star' };
      if (IS) isleClose();
      if (isUnlocked()) openSheet({ view: 'sheetok' }); else openSheet({ view: 'pin', after: 'sheetok' });
    },
    'sheet-yes': function(){
      var A = V.sheetAsk, isl;
      if (!A || !G || !isUnlocked()) return;
      V.sheetOk = V.sheetOk || {}; V.sheetOk[A.kid] = { day: today(), id: A.id }; savePrefs();
      if (/^(HW|EW)/.test(A.id) && V.writer && !V.busy) commitMany(A.kid, [{ day: today(), fields: { kind: 'bonus', points: 1, label: 'Handwriting', req: 'write' } }]);
      isl = A.island; V.sheetAsk = null; closeSheet();
      toast('✅ Well done, ' + KIDS[A.kid].name + '! The islands are open today.' + (/^(H|E)\d/.test(A.id) && !/^(HW|EW)/.test(A.id) ? ' Put the code from the sheet in Add points for its 3 points.' : ''), 7000);
      isleOpen(); if (IS && IS.step === 'setup'){ if (IS.who.length > 1 && !IS.who.every(sheetOk)) IS.who = [A.kid]; if (ISLANDS[isl]) IS.island = isl; isleBuild(); }
    },
    'sheet-no': function(){ var A = V.sheetAsk; if (A && V.sheetPhoto) delete V.sheetPhoto[A.kid]; V.sheetAsk = null; closeSheet(); if (A) toast('Not quite finished yet, ' + KIDS[A.kid].name + '. Finish it and take a new photo.', 6000); },
    'isle-new': function(){ if (IS){ isleStop(); IS = { step: 'setup', who: IS.who }; isleBuild(); } },
    'isle-inv': function(b){ isleInvite(b.getAttribute('data-k') || '', b.getAttribute('data-v') === 'yes'); },
    'isle-close': function(){ if (IS) isleClose(); },
    'new-look': function(){ try { window.localStorage.setItem('prizecharts.new3d', NEW3D ? '0' : '1'); } catch (e) {} window.location.reload(); },
    'isle-quit': function(){ if (!IS) return; if (IS.step === 'play' && IS.g.got > 0) isleFinish(); else isleClose(); },
    'isle-sound': function(b){ V.sound = !V.sound; savePrefs(); b.setAttribute('aria-pressed', String(!!V.sound)); isleMusic(!!V.sound); },
    'isle-book': function(b){ isleBook(b.getAttribute('data-v')); },
    'isle-zoom': function(b){ if (IS) IS.zoom = Math.max(0.35, Math.min(2.4, (IS.zoom || 1) * (b.getAttribute('data-v') === 'in' ? 0.75 : 1.33))); },
    'isle-type': function(b){ isleTypeOpen(+b.getAttribute('data-slot') || 0); },
    'isle-lib': function(b){ isleLibOpen(+b.getAttribute('data-slot') || 0); },
    'isle-wall': function(b){ isleWallOpen(+b.getAttribute('data-slot') || 0); },
    'isle-chat': function(b){ isleChat(+b.getAttribute('data-slot') || 0, b.getAttribute('data-v')); },
    'isle-call': function(b){ var k = b.getAttribute('data-k') || ''; if (!IS || IS.step !== 'play' || !k) return; IS.callKey = k; IS.okKey = k; IS.byeKey = ''; IS.chatEnd = 0; isleSfx('pop'); },
    'isle-emo': function(b){ isleEmote(+b.getAttribute('data-slot') || 0, b.getAttribute('data-v')); },
    'isle-ride': function(b){ var g = IS && IS.g, p = g && g.players[+b.getAttribute('data-slot') || 0]; if (!p || !p.local) return; if (b.getAttribute('data-v') === 'off'){ if (!ISLE.getOff(g, p) && p.ride >= 0) isleToast(g.rides[p.ride].k === 'boat' ? 'Drive to the beach to get off! 🚤' : 'Slow down to land first! ✈️', 2.4); } else isleRideOn(g, p); },
    'trail-set': function(b){ if (T && T.step === 'setup'){ T.set = trailSet(b.getAttribute('data-v')).id; trailBuild(); } },
    'trail-go': function(){ if (T && T.step === 'setup'){ unlockAudio(); trailStart(); } },
    'trail-next': function(){ if (!T || T.step !== 'play' || !T.done) return; if (T.i < T.g.length - 1){ T.i++; trailGlyph(); } else trailFinish(); },
    'trail-again': function(){ if (T && T.step === 'play') trailGlyph(); },
    'trail-new': function(){ if (T){ T = { step: 'setup', kid: T.kid, set: T.set }; trailBuild(); } },
    'trail-close': function(){ if (T) trailClose(); },
    'trail-sound': function(b){ V.sound = !V.sound; savePrefs(); b.setAttribute('aria-pressed', String(!!V.sound)); },
    dress: function(){ openDress(V.kid); },
    'dress-kid': function(b){ var k = b.getAttribute('data-v'); if (G && KIDS[k]){ G.kid = k; V.built[k] = true; savePrefs(); renderSheet(); render(); } },
    'dress-col': function(b){ if (!G) return; (V.look[G.kid] || (V.look[G.kid] = { col: 0, pick: {} })).col = +b.getAttribute('data-v') || 0; savePrefs(); renderSheet(); render(); },
    'dress-face': function(b){
      var k = b.getAttribute('data-k'), v = b.getAttribute('data-v'), look;
      if (!G || !FACE[k] || !FACE[k].some(function(x){ return x[0] === v; })) return;
      look = V.look[G.kid] || (V.look[G.kid] = { col: 0, pick: {} }); look[k] = v;
      savePrefs(); sfx('pop'); renderSheet(); render();
    },
    'dress-random': function(){
      var look, r = function(a){ return a[Math.floor(Math.random() * a.length)]; };
      if (!G) return;
      look = V.look[G.kid] || (V.look[G.kid] = { col: 0, pick: {} });
      Object.keys(FACE).forEach(function(k){ look[k] = r(FACE[k])[0]; });
      look.col = Math.floor(Math.random() * COLS[G.kid].length);
      savePrefs(); sfx('pop'); burst(30, true); renderSheet(); render();
    },
    'dress-item': function(b){
      var id = b.getAttribute('data-v'), it = ITEMS.filter(function(x){ return x.id === id; })[0], look, wear;
      if (!G || !it) return;
      if (it.lv > PRO[G.kid].lv.n){ toast('Level ' + it.lv + ' opens the ' + it.name.toLowerCase() + '.'); return; }
      look = V.look[G.kid] || (V.look[G.kid] = { col: 0, pick: {} }); look.pick = look.pick || {};
      wear = outfit(PRO[G.kid].lv.n, look.pick);
      look.pick[it.slot] = wear[it.slot] === it.id ? '' : it.id;
      savePrefs(); sfx('pop'); renderSheet(); render();
    },
    route: function(){ setView('both'); setTimeout(function(){ var el = $('route-h'); if (el && el.scrollIntoView) el.scrollIntoView(); }, 60); },
    'route-make': function(){ openDress(KIDS[V.me] ? V.me : V.kid); },
    'route-go': function(b){
      var r = placeOf(b.getAttribute('data-v'));
      if (!placeOpen(r.id)){ toast((r.at - PRO.route.team) + ' more team points to open ' + r.name + '.'); return; }
      snowOpen(r.id);
    },
    snow: function(){ snowOpen(); },
    masc: function(b){
      var k = b.getAttribute('data-kid');
      if (!KIDS[k]) return;
      if (!V.built[k]){ openDress(k); return; }                  /* the first tap builds the character */
      if (V.chat && V.chat.kid === k){ V.chat = null; render(); return; }
      V.chat = { kid: k, n: 0, j: null };
      chatGo('hi');
    },
    chat: function(b){ var v = b.getAttribute('data-v'), k = V.chat && V.chat.kid; if (!V.chat) return; if (v === 'wear'){ openDress(k); return; } chatGo(v); },
    'chat-again': function(){ if (V.chat && V.chat.view) say(V.chat.view.speak, MASC[V.chat.kid].voice); },
    bot: function(b){
      var id = b.getAttribute('data-id'), kid = KIDS[id] ? id : '', lines = kid ? ['Go, ' + KIDS[kid].name + ', go!', 'You can do it!', 'Keep going! You are great!'] : (BOT_LINES[id] || []), n;
      if (!lines.length) return;
      n = V.botN[id] = ((V.botN[id] == null ? -1 : V.botN[id]) + 1) % lines.length;
      V.botTalk = { id: id, text: lines[n], n: Date.now() };
      render();
      sfx('pop');
      if (V.sound && canSay()) say(lines[n], kid ? MASC[kid].voice : 'robot');
    },
    'duo-day': function(b){ var i = +b.getAttribute('data-i'); V.duoDay = V.duoDay === i ? null : i; render(); },
    'duo-show': function(){ V.duoOpen = true; render(); },
    'duo-next': function(){ V.duoIx++; V.duoOpen = false; render(); },
    group: function(b){ V.group[V.kid] = +b.getAttribute('data-n'); savePrefs(); render(); },
    day: function(b){ var i = +b.getAttribute('data-i'); if (V.selKid === V.kid && V.selDay === i) V.selDay = null; else { V.selDay = i; V.selKid = V.kid; } render(); },
    'ask-show': function(){ V.askOpen = true; render(); },
    'ask-next': function(){ V.askIx++; V.askOpen = false; render(); },
    table: function(b){ openSheet({ view: 'card', card: { type: 'table', t: +b.getAttribute('data-t') } }); },
    skill: function(b){
      var id = b.getAttribute('data-id'), samples = [], seen = {}, i, x;
      for (i = 0; id !== 'app' && samples.length < 3 && i < 20; i++){ x = effieQ(id, Math.random); if (!seen[x.id]){ seen[x.id] = 1; samples.push(x); } }
      openSheet({ view: 'card', card: { type: 'skill', id: id, samples: samples } });
    },
    target: function(b){ V.target[V.kid] = b.getAttribute('data-id'); savePrefs(); render(); },
    say: function(){
      var D = CUR, K = KIDS[D.kid], bal = D.sum.balance, T = D.target, s = K.name + ', you have ' + pts(bal) + '. ';
      if (T) s += bal >= T.cost ? 'That is enough for ' + T.name + '! Ask a grown-up to swap your points.' : (T.cost - bal) + ' more to go for ' + T.name + '.';
      say(s);
    },
    grown: function(){ var to = reqsFor(STATE).length ? 'approve' : 'add'; if (!V.writer || V.busy) return; if (isUnlocked()) openSheet({ view: to }); else openSheet({ view: 'pin', after: to }); },      /* anything the children asked for comes first */
    close: function(b){ if (G && G.view === 'game' && G.game.step === 'play' && b && b.className === 'scrim') return; closeSheet(); },
    claim: function(b){ if (isUnlocked() && V.writer) openSheet({ view: 'claim', prize: b.getAttribute('data-id') }); },
    'claim-yes': function(){
      var kid = V.kid, p = prizesFor(kid).filter(function(x){ return x.id === G.prize; })[0];
      if (!p){ closeSheet(); return; }
      if (V.target[kid] === p.id){ delete V.target[kid]; savePrefs(); }
      commit(kid, { kind: 'claim', points: -p.cost, prize: p.id, label: p.name, icon: p.icon }, 0, null, 'Swapped! Enjoy it, ' + KIDS[kid].name + '.');
    },
    undo: function(b){
      var id = b.getAttribute('data-id');
      if (V.undoArm !== id){
        V.undoArm = id;
        clearTimeout(V.undoTimer);
        V.undoTimer = setTimeout(function(){ V.undoArm = null; render(); }, 4000);
        render();
        return;
      }
      V.undoArm = null;
      save(function(s){ s.log = s.log.filter(function(x){ return x.id !== id; }); }, 'Removed from the diary.');
    },
    more: function(){ V.more[V.kid] = true; render(); },
    key: function(b){ pressKey(b.getAttribute('data-k')); },
    tab: function(b){ G.tab = b.getAttribute('data-v'); G.qf = null; renderSheet(); },
    set: function(b){
      var f = b.getAttribute('data-f'), v = b.getAttribute('data-v'), i;
      if (f === 'tables'){ v = +v; i = G.f.tables.indexOf(v); if (i >= 0) G.f.tables.splice(i, 1); else G.f.tables.push(v); G.f.tables.sort(function(a, c){ return a - c; }); }
      else if (f === 'q' || f === 'when') G.f[f] = +v;
      else G.f[f] = v;
      renderSheet();
    },
    preset: function(b){ G.f.label = b.getAttribute('data-v'); if (G.f.label === 'Read a book' || G.f.label === 'Handwriting') G.f.pts = 1; renderSheet(); },
    'plan-all': function(){ openSheet({ view: 'card', card: { type: 'plan' } }); },
    step: function(b){ G.f.pts = Math.max(1, Math.min(10, G.f.pts + (+b.getAttribute('data-v')))); renderSheet(); },
    'add-ttrs': function(){
      var f = G.f, sc, e;
      if (f.game === 'jamming' && !f.tables.length) return;
      sc = ttrsScore({ game: f.game, tables: f.tables, op: f.op, questions: f.q }, strongOf());
      e = { kind: 'ttrs', points: sc.points, game: f.game };
      if (f.game === 'jamming'){ e.tables = f.tables.slice(); e.op = f.op; e.questions = f.q; }
      commit(V.kid, e, f.when);
    },
    'add-skill': function(){ var s = skillById(G.f.skill); if (s) commit(V.kid, { kind: 'skill', points: SKILL_POINTS[s.id], skill: s.id }, G.f.when); },
    club: function(b){ var k = b.getAttribute('data-v'); if (!G.f.clubs) G.f.clubs = {}; if (G.f.clubs[k]) delete G.f.clubs[k]; else G.f.clubs[k] = true; renderSheet(); },
    'add-clubs': function(){
      var kid = V.kid, f = G.f, items = [], yes = [], now = Date.now(), total = 0;
      dueClubs(kid).forEach(function(s){
        if (s.done || !f.clubs || !f.clubs[slotKey(s)]) return;
        total += s.club.points;
        if (s.asked) yes.push(s.asked); else items.unshift({ day: s.day, fields: clubFields(s.club) });
      });
      if (!yes.length){ commitMany(kid, items); return; }
      closeSheet();
      save(function(s){
        yes.forEach(function(id, i){ approveReq(s, id, null, now + i); });
        items.forEach(function(it, i){ var e = { id: newId(now + 50 + i), kid: kid, at: now + 50 + i, day: it.day }, k; for (k in it.fields) e[k] = it.fields[k]; s.log.push(e); });
      }, pts(total) + ' for ' + KIDS[kid].name + '.');
    },
    'club-off': function(b){ var id = b.getAttribute('data-id'); if (G.cl){ G.cl[id] = !G.cl[id]; renderSheet(); } },
    'add-bonus': function(){ commit(V.kid, { kind: 'bonus', points: G.f.pts, label: String(G.f.label || '').trim().slice(0, 60) || 'Bonus' }, G.f.when); },
    'quick-start': function(){
      var kid = V.kid;
      G.qf = { qs: kid === 'harry' ? harryRound({ strong: strongOf(), started: startedTables(), stats: factsOf(kid) }) : effieRound({ stats: factsOf(kid) }), i: 0, res: [], peek: false };
      renderSheet();
    },
    'quick-mark': function(b){ var qf = G.qf; if (!qf || qf.i >= qf.qs.length) return; qf.res.push(b.getAttribute('data-v') === '1'); qf.i++; qf.peek = false; renderSheet(); },
    'quick-peek': function(){ if (G.qf){ G.qf.peek = !G.qf.peek; renderSheet(); } },
    'quick-say': function(){ var qf = G.qf; if (qf && qf.qs[qf.i]) say(qf.qs[qf.i].say); },
    'quick-save': function(){
      var qf = G.qf, kid = V.kid, stats = factsOf(kid), ch = {}, right;
      if (!qf) return;
      right = qf.res.filter(Boolean).length;
      qf.qs.forEach(function(x, i){ var s = factStat(stats, x.id); ch[x.id] = { got: s.got + (qf.res[i] ? 1 : 0), missed: s.missed + (qf.res[i] ? 0 : 1) }; });
      commit(kid, { kind: 'quick', points: quickScore(right), right: right, outOf: qf.qs.length }, 0, ch);
    },
    settings: function(){ G.view = 'settings'; G.rows = null; G.strong = null; G.cl = null; G.keyNew = null; G.keyDel = false; G.msg = ''; renderSheet(); $('sheet').scrollTop = 0; },
    back: function(){ G.view = 'add'; G.msg = ''; renderSheet(); $('sheet').scrollTop = 0; },
    'friends-new': function(){
      if (!G || !API || !NET.code) return;
      if (!isUnlocked() || !NET.pin){ G.msg = 'Type the grown-up PIN first.'; renderSheet(); return; }
      G.msg = 'Making a new link…'; renderSheet();
      netCall('play_new', { p_code: NET.code, p_pin: NET.pin, p_days: 14 }).then(function(r){
        if (!G) return;
        if (r && r.ok && typeof r.token === 'string'){
          G.flink = String(location.href).split('#')[0].split('?')[0].replace(/[^\/]*$/, '') + 'friends/#play-' + r.token;
          NET.play = { expires: r.expires, made: new Date().toISOString() }; NET.room = ''; G.msg = ''; renderSheet(); netPoll(true);
          toast('New friends’ link made. The old one has stopped working.', 5000);
        } else { G.msg = (r && r.error === 'pin') ? 'Type the grown-up PIN again, then try again.' : 'That didn’t work. Try again.'; renderSheet(); }
      }, function(){ if (G){ G.msg = 'No internet. Try again in a moment.'; renderSheet(); } });
    },
    'friends-share': function(){
      var u = G && G.flink; if (!u) return;
      try { if (navigator.share){ navigator.share({ title: 'Star Island', text: 'Come and play on Star Island with Harry and Effie! 🏝️', url: u }).catch(function(){}); return; } } catch (e) {}
      try { navigator.clipboard.writeText(u).then(function(){ toast('Link copied.'); }); } catch (e2) { toast('Copy the link above.'); }
    },
    lock: function(){ NET.pin = ''; V.unlockedUntil = 0; V.grown = ''; ssSet(GROWN, ''); syncStash(); closeSheet(); render(); toast('Locked.'); },
    'prize-add': function(){ G.rows.push({ id: '', icon: '🎁', name: '', cost: '' }); renderSheet(); var el = $('pz-name-' + (G.rows.length - 1)); if (el) el.focus(); },
    'prize-del': function(b){ G.rows.splice(+b.getAttribute('data-i'), 1); renderSheet(); },
    strong: function(b){ var t = +b.getAttribute('data-v'), i = G.strong.indexOf(t); if (i >= 0) G.strong.splice(i, 1); else G.strong.push(t); G.strong.sort(function(a, c){ return a - c; }); renderSheet(); },
    'settings-save': function(){
      var kid = V.kid, out = [], bad = '', strong = G.strong.slice(), cl = G.cl ? clone(G.cl) : null, keyNew = normKey(G.keyNew), keyDel = !!G.keyDel;
      G.rows.forEach(function(r, i){
        var name = String(r.name || '').trim(), cost = Math.round(+String(r.cost).trim());
        if (!name) bad = 'Give every prize a name, or remove the empty one.';
        else if (!isFinite(cost) || cost < 1 || cost > 10000) bad = 'Each prize needs a number of points from 1 to 10000.';
        else out.push(normPrize({ id: r.id || ('p' + newId(Date.now() + i)), kid: kid, name: name, cost: cost, icon: r.icon }, i));
      });
      if (bad){ G.msg = bad; renderSheet(); return; }
      closeSheet();
      save(function(s){
        s.prizes = s.prizes.filter(function(p){ return p.kid !== kid; }).concat(out); s.harry.strong = strong;
        if (keyNew) s[kid].key = keyNew; else if (keyDel) delete s[kid].key;
        if (cl) s.clubs = (s.clubs || []).map(function(c, i){
          var raw;
          if (c.kid !== kid || cl[c.id] == null) return c;
          raw = clone(c); raw.off = !!cl[c.id]; if (!raw.off) delete raw.note;
          return normClub(raw, i) || c;
        });
      }, 'Saved.');
    },
    play: function(){ openSheet({ view: 'game', game: newGame(V.kid) }); },
    gset: function(b){
      var gm = G.game, f = b.getAttribute('data-f'), v = b.getAttribute('data-v'), i;
      if (f === 'tables'){ v = +v; i = gm.tables.indexOf(v); if (i >= 0) gm.tables.splice(i, 1); else gm.tables.push(v); gm.tables.sort(function(a, c){ return a - c; }); }
      else if (f === 'skills'){
        if (v === 'mix') gm.skills = [];
        else { i = gm.skills.indexOf(v); if (i >= 0) gm.skills.splice(i, 1); else gm.skills.push(v); if (gm.skills.length === 8) gm.skills = []; }
      }
      else if (f === 'q') gm.q = +v;
      else gm[f] = v;
      renderSheet();
    },
    'game-start': function(){ gameStart(); },
    gkey: function(b){ gameKey(b.getAttribute('data-k')); },
    'game-next': function(){ gameNext(); },
    'game-say': function(){ var gm = G.game, it = gm && (gm.fix || gm.queue[0]); if (it) say(it.q.say); },
    'game-sound': function(){ V.sound = !V.sound; savePrefs(); renderSheet(); },
    'game-again': function(){
      var old = G.game, gm = newGame(old.kid);
      if (old.kid === 'harry'){ gm.tables = old.tables.slice(); gm.op = old.op; } else gm.skills = old.skills.slice();
      gm.q = old.q;
      G.game = gm;
      renderSheet();
      $('sheet').scrollTop = 0;
    },
    'game-bank': function(){
      if (!V.writer || V.busy) return;
      G.f.code = G.game.code;
      if (!isUnlocked()){ G.view = 'pin'; G.stage = null; G.after = 'bank'; G.buf = ''; G.msg = ''; renderSheet(); return; }
      ACTS['add-code']();
    },
    'add-code': function(){
      var c = codeInfo();
      if (!c.ok) return;
      if (c.kid !== V.kid) setKid(c.kid);
      commit(c.kid, c.fields, 0, null, c.capped ? 'Banked for stickers. No points, because 3 games had already counted that day.' : null, c.day);
    },
    badge: function(b){ openSheet({ view: 'card', card: { type: 'badge', id: b.getAttribute('data-id') } }); },
    'pin-change': function(){ G.view = 'pin'; G.stage = 'new'; G.after = 'settings'; G.changing = true; G.buf = ''; G.msg = ''; renderSheet(); }
  };

  function bind(){
    document.addEventListener('click', function(ev){
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null, act;
      if (!b || b.disabled) return;
      act = ACTS[b.getAttribute('data-act')];
      if (act){ ev.preventDefault(); touch(); act(b); }
    });
    (function(el){
      var down = window.PointerEvent ? 'pointerdown' : ('ontouchstart' in window ? 'touchstart' : 'mousedown');
      el.addEventListener(down, snowTap);
      el.addEventListener('click', snowTap);
      if (window.PointerEvent) el.addEventListener('pointerdown', handsDown);
    })($('snow'));
    (function(el){
      if (!window.PointerEvent) return;
      el.addEventListener('pointerdown', trailDown);
      el.addEventListener('pointermove', trailMove);
      el.addEventListener('pointerup', trailUp);
      el.addEventListener('pointercancel', trailUp);
    })($('trail'));
    (function(el){
      /* an older iPad has no pointer events: each finger of a touch is passed on in the same shape */
      function each(fn){ return function(ev){ var i, t; for (i = 0; i < ev.changedTouches.length; i++){ t = ev.changedTouches[i]; fn({ target: t.target, clientX: t.clientX, clientY: t.clientY, pointerId: 't' + t.identifier, preventDefault: function(){ ev.preventDefault(); } }); } }; }
      document.addEventListener('keyup', function(ev){ if (IS) isleKey(ev, false); });
      if (window.PointerEvent){
        el.addEventListener('pointerdown', isleDown);
        el.addEventListener('pointermove', isleMove);
        el.addEventListener('pointerup', isleUp);
        el.addEventListener('pointercancel', isleUp);
      } else if ('ontouchstart' in window){
        el.addEventListener('touchstart', each(isleDown), false);
        el.addEventListener('touchmove', each(isleMove), false);
        el.addEventListener('touchend', each(isleUp), false);
        el.addEventListener('touchcancel', each(isleUp), false);
      }
    })($('isle'));
    document.addEventListener('input', function(ev){
      var el = ev.target, bnd = el && el.getAttribute ? el.getAttribute('data-bind') : null, p;
      if (!bnd || !G) return;
      p = bnd.split('.');
      if (p[0] === 'f'){ G.f[p[1]] = el.value; if (p[1] === 'code') patchCode(); }
      else if (p[0] === 'rows' && G.rows && G.rows[+p[1]]) G.rows[+p[1]][p[2]] = el.value;
      touch();
    });
    document.addEventListener('keydown', function(ev){
      if (IS){ if (ev.target && /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) return; if (ev.key === 'Escape'){ if (IS.mapUI) mapClose(); else ACTS['isle-quit'](); } else if (isleKey(ev, true)) ev.preventDefault(); return; }
      if (T && ev.key === 'Escape'){ trailClose(); return; }
      if (S && ev.key === 'Escape'){ snowClose(); return; }
      if (!G) return;
      if (ev.key === 'Escape'){ closeSheet(); return; }
      if (G.view === 'pin'){
        if (/^[0-9]$/.test(ev.key)){ ev.preventDefault(); pressKey(ev.key); }
        else if (ev.key === 'Backspace'){ ev.preventDefault(); pressKey('del'); }
      }
      if (G && G.view === 'game' && G.game.step === 'play'){
        if (/^[0-9]$/.test(ev.key)){ ev.preventDefault(); gameKey(ev.key); }
        else if (ev.key === 'Backspace'){ ev.preventDefault(); gameKey('del'); }
        else if (ev.key === 'Enter'){ ev.preventDefault(); gameKey('ok'); }
      }
    });
    window.addEventListener('hashchange', function(){
      var k = String(location.hash || '').replace('#', '');
      if (k === 'both'){ if (V.view !== 'both') setView('both', true); }
      else if (KIDS[k] && (k !== V.kid || V.view === 'both')){
        if (canOpen(k)) setKid(k, true);
        else { try { history.replaceState(null, '', '#' + (V.view === 'both' ? 'both' : V.kid)); } catch (e) {} askPics(k, 'open'); }
      }
    });
    var rz = 0;
    window.addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(function(){ render(); if (T && T.step === 'play'){ trailFit(); } }, 150); });
    setInterval(function(){ if (today() !== V.day0 || (V.unlockedUntil && !isUnlocked())){ if (!isUnlocked()){ V.unlockedUntil = 0; NET.pin = ''; } render(); } else if (V.view === 'kid' && CUR && !V.party) paintTell(CUR); }, 20000);      /* a check-in can come due while the chart is open */
  }
  function connect(){
    var c = window.claude, art = null;
    if (BAD || !c || typeof c.use !== 'function') return;
    Promise.resolve().then(function(){ return c.use('artifact'); })
      .then(function(a){ art = a; return a ? c.use('user') : null; })
      .then(function(u){ return (art && u && typeof u.canEdit === 'function') ? u.canEdit() : false; })
      .then(function(can){ if (art && can === true){ ART = art; V.writer = true; refresh(); setTimeout(autoBank, 700); } }, function(){});
    Promise.resolve().then(function(){ return c.use('tts'); }).then(function(t){ if (t){ TTS = t; sayOk = true; refresh(); } }, function(){});
  }
  var started = false;
  function start(hotData){
    if (started) return;
    started = true;
    if (FRIEND_MODE){ friendStart(); return; }      /* the friends' link: Star Island only, no chart */
    var p = lsGet(PREFS) || ssGet(PREFS) || {}, st = ssGet(STASH), hk;
    if (API){ netBoot(); setTimeout(sheetsAhead, 5000); }
    if (KIDS[p.me] || p.me === 'grown') V.me = p.me;
    if (p.keys && typeof p.keys === 'object') ['harry', 'effie'].forEach(function(k){ if (typeof p.keys[k] === 'string' && p.keys[k]) V.keys[k] = p.keys[k]; });
    var gr = ssGet(GROWN);
    if (typeof gr === 'string') V.grown = gr;
    if (KIDS[V.me]) V.kid = V.me; else if (KIDS[p.kid]) V.kid = p.kid;
    if (V.me === 'grown') V.view = 'both';
    if (p.group) ['harry', 'effie'].forEach(function(k){ if (KIDS[k].groups.indexOf(p.group[k]) >= 0) V.group[k] = p.group[k]; });
    if (p.target && typeof p.target === 'object') V.target = p.target;
    if (p.seen && typeof p.seen === 'object') V.seen = p.seen;
    if (p.seenAt && typeof p.seenAt === 'object') V.seenAt = p.seenAt;
    if (p.seenSt && typeof p.seenSt === 'object') V.seenSt = p.seenSt;
    if (p.place && typeof p.place === 'object') V.place = p.place;
    if (p.fun === false) V.fun = false;
    ['look', 'built', 'seenLv', 'seenTeam', 'seenPod'].forEach(function(k){ if (p[k] && typeof p[k] === 'object' && !Array.isArray(p[k])) V[k] = p[k]; });
    if (Array.isArray(p.waiting)) V.waiting = p.waiting;
    if (p.sound === false) V.sound = false;
    if (p.isleLv && typeof p.isleLv === 'object') Object.keys(p.isleLv).forEach(function(k){ if (/^(harry|effie)\|(ice|jungle|volcano)$/.test(k) && isNum(p.isleLv[k])) V.isleLv[k] = Math.max(1, Math.min(9, Math.round(p.isleLv[k]))); });
    if (typeof p.isleLast === 'string') V.isleLast = p.isleLast;
    ['coins', 'xp'].forEach(function(f){ if (p[f] && typeof p[f] === 'object'){ V[f] = {}; ['harry', 'effie'].forEach(function(k){ if (isNum(p[f][k]) && p[f][k] >= 0) V[f][k] = Math.min(1e6, Math.floor(p[f][k])); }); } });
    if (Array.isArray(p.wall)) V.wall = p.wall.filter(function(w){ return w && KIDS[w.kid] && Array.isArray(w.s); }).slice(-8);
    if (Array.isArray(p.coinBank)) V.coinBank = p.coinBank.filter(function(c){ return c && KIDS[c.kid] && isNum(c.pts); }).slice(-10);
    if (Array.isArray(p.houses)) V.houses = p.houses.filter(function(x){ return x && KIDS[x.kid]; }).slice(-8);
    if (p.stash && typeof p.stash === 'object') V.stash = p.stash;
    if (p.pet && typeof p.pet === 'object') V.pet = p.pet;
    if (p.missions && typeof p.missions === 'object' && !Array.isArray(p.missions)) V.missions = p.missions;
    if (p.sheetOk && typeof p.sheetOk === 'object' && !Array.isArray(p.sheetOk)) V.sheetOk = p.sheetOk;
    if (p.worlds && typeof p.worlds === 'object' && !Array.isArray(p.worlds)) V.worlds = { spain: p.worlds.spain === true };
    if (p.seenCheer && typeof p.seenCheer === 'object' && !Array.isArray(p.seenCheer)) V.seenCheer = p.seenCheer;
    if (p.stats && typeof p.stats === 'object' && !Array.isArray(p.stats)) V.stats = p.stats;
    prefsGame(p);
    if (p.isleSkin && typeof p.isleSkin === 'object'){ V.isleSkin = {}; ['harry', 'effie'].forEach(function(k){ var v = p.isleSkin[k]; if (typeof v === 'string' && /^[a-z]{0,10}$/.test(v)) V.isleSkin[k] = v; }); }
    if (p.told && typeof p.told === 'object' && !Array.isArray(p.told)) Object.keys(p.told).forEach(function(k){ if (isNum(p.told[k]) && p.told[k] > Date.now()) V.told[k] = p.told[k]; });      /* answers to check-ins: forgotten once they are out of date */
    tidyWaiting();
    if (hotData && isNum(hotData.ts) && (!st || !isNum(st.ts) || hotData.ts > st.ts)) st = hotData;
    if (st && isNum(st.ts) && Date.now() - st.ts < 15 * 60 * 1000){
      if (KIDS[st.kid]) V.kid = st.kid;
      if (st.view === 'both' || st.view === 'kid') V.view = st.view;
      if (isNum(st.unlockedUntil) && st.unlockedUntil > Date.now()) V.unlockedUntil = st.unlockedUntil;
      if (st.seen && typeof st.seen === 'object' && !Object.keys(V.seen).length) V.seen = st.seen;
      if (st.pending && isNum(st.pending.at)){
        var ok = STATE.at === st.pending.at, text = ok ? (st.pending.text || 'Saved.') : 'That didn’t save, because the chart changed somewhere else. Please do it again.';
        setTimeout(function(){ toast(text, ok ? 4500 : 8000); }, 500);
      }
    }
    hk = String(location.hash || '').replace('#', '');
    if (hk === 'both') V.view = 'both'; else if (KIDS[hk]){ V.kid = hk; V.view = 'kid'; }
    /* A screen nobody has picked a name on asks who it belongs to, once each visit, unless the link already says.
       The shared chart waits behind the question, so nobody's new stars are used up before they look. */
    var ask = !V.me && !KIDS[hk] && hk !== 'both' && !ssGet(ASKED) && !(API && !NET.code);
    /* If the chart this screen would open on is behind its pictures: a link that names a child asks for that child's pictures.
       Otherwise the screen falls back to its own child's chart, and asks for that child's pictures if they are needed. */
    var shut = '';
    if (!ask && V.view === 'kid' && !canOpen(V.kid)){
      if (KIDS[hk] || !KIDS[V.me]) shut = V.kid;
      else if (canOpen(V.me)) V.kid = V.me;
      else { shut = V.me; V.kid = V.me; }
    }
    if (ask || shut) V.view = 'both';
    syncStash();
    bind(); render(); connect();
    try { if (window.speechSynthesis) window.speechSynthesis.getVoices(); } catch (e) {}      /* some browsers only load their voices once asked */
    if (shut) setTimeout(function(){ if (!G) askPics(shut, 'open'); }, 450);
    else if (ask) setTimeout(function(){ if (!G && !V.me){ ssSet(ASKED, 1); openSheet({ view: 'who' }); } }, 450);
    if (API) netStart();
  }
  var hot = window.claude && window.claude.hot;
  try { if (hot && typeof hot.snapshot === 'function') hot.snapshot(stashNow); } catch (e) {}
  if (hot && typeof hot.ready === 'function'){
    try { hot.ready(function(d){ start(d && typeof d === 'object' ? d : {}); }); } catch (e) {}
    setTimeout(function(){ start({}); }, 1500);   /* never leave the chart blank if that call does not come back */
  } else start((hot && hot.data) || {});
}
