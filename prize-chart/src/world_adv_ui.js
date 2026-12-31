  /* ================= The Trail: ten levels to play through, one after the other =================
     (Adam, 29 Dec 2026: "the most important thing is that they keep on track … they can't free roam"; tiles over the water, lily
     pads, monkey branches, mole tunnels, a hot air balloon, a train, the supercars, a boulder chase, a cheeky baddie to beat at
     the end of every level, letters to write, a little of another language, and a trail map that always knows where they are.)
     It is the same 3D world, heroes and giants, but the ground is a trail. Everything on it is measured along the trail (s) and
     across it (u), and the player only has those two numbers, both held between limits, so there is no way off it.
     V.adv[kid] = { l: the level they are on, s: which part of it, i: how far through that part, me/th: the baddie's score,
     m: slips this level, d: harder or easier, ok: clean parts in a row, st: { level: stars }, mem: the row of numbers or word }. */
  var ADV_ON = NEW3D && !/[?&](notitle|roam)/.test(location.search || '');
  var ADV_W = 2.75, ADV_X = 700, ADV_LINK = 26;
  var ADV = [
    { n: 'Sunny Meadow', i: '🌼', secs: ['tiles', 'goal', 'lily', 'mole', 'smash', 'write', 'balloon'], boss: 'balloon', v: 'goblin', t: [10, 2, 11, 5], trees: ['oak', 'blossom', 'birch', 'oak2'], gr: [[0.3, 0.56, 0.14], [0.46, 0.7, 0.2]], pa: [0.62, 0.6, 0.56], fl: [[1, 0.5, 0.7], [1, 0.9, 0.4], [1, 1, 1]] },
    { n: 'Golden Wood', i: '🍂', secs: ['monkey', 'ducks', 'tiles', 'train', 'boat', 'lang', 'lily'], boss: 'pies', v: 'fox', t: [2, 5, 10, 3], trees: ['autumn', 'gold', 'birch', 'autumn'], gr: [[0.5, 0.5, 0.14], [0.72, 0.6, 0.2]], pa: [0.6, 0.5, 0.42], fl: [[1, 0.55, 0.2], [1, 0.85, 0.3], [0.9, 0.3, 0.2]], sky: { hor: [0.86, 0.72, 0.52], sunC: [1, 0.84, 0.58] } },
    { n: 'Pirate Beach', i: '🏖️', secs: ['balloon', 'boat', 'tiles', 'car', 'goal', 'write', 'mole'], boss: 'tug', v: 'pirate', t: [3, 3, 11], trees: ['palm', 'palm', 'orange'], gr: [[0.86, 0.74, 0.46], [0.95, 0.86, 0.6]], pa: [0.72, 0.6, 0.42], fl: [[1, 0.45, 0.3], [1, 0.8, 0.2], [0.4, 0.8, 1]] },
    { n: 'Snowy Peaks', i: '❄️', secs: ['lily', 'ducks', 'train', 'monkey', 'smash', 'lang', 'car'], boss: 'climb', v: 'snow', t: [3, 3, 4, 10], trees: ['snowpine', 'snowpine', 'pine'], gr: [[0.86, 0.91, 0.98], [0.97, 0.98, 1]], pa: [0.7, 0.78, 0.88], fl: [[0.6, 0.8, 1], [0.8, 0.7, 1], [1, 1, 1]], snow: 1, sky: { hor: [0.78, 0.87, 0.95], mid: [0.5, 0.7, 0.95] } },
    { n: 'Monkey Jungle', i: '🐒', secs: ['monkey', 'smash', 'mole', 'tiles', 'boat', 'write', 'balloon'], boss: 'pies', v: 'chimp', t: [4, 4, 3, 5], trees: ['palm', 'oak2', 'oak', 'palm', 'oak2'], gr: [[0.12, 0.42, 0.14], [0.26, 0.6, 0.2]], pa: [0.52, 0.48, 0.38], fl: [[1, 0.3, 0.5], [1, 0.6, 0.1], [0.8, 0.4, 1]], thick: 1 },
    { n: 'Cactus Canyon', i: '🌵', secs: ['car', 'goal', 'tiles', 'train', 'ducks', 'lang', 'mole'], boss: 'tug', v: 'cactus', t: [3, 4, 6, 11], trees: ['cactus', 'cactus2', 'mesq', 'pinyon'], gr: [[0.82, 0.55, 0.32], [0.93, 0.7, 0.44]], pa: [0.76, 0.52, 0.36], fl: [[1, 0.4, 0.5], [1, 0.85, 0.3], [1, 0.6, 0.3]], sky: { hor: [0.95, 0.76, 0.56], sunC: [1, 0.88, 0.66] } },
    { n: 'Fiesta Hills', i: '🎉', secs: ['balloon', 'ducks', 'lily', 'monkey', 'goal', 'lang', 'tiles'], boss: 'balloon', v: 'don', t: [6, 6, 4], trees: ['orange', 'olive', 'cypress', 'orange'], gr: [[0.5, 0.56, 0.2], [0.7, 0.7, 0.32]], pa: [0.8, 0.66, 0.5], fl: [[1, 0.25, 0.25], [1, 0.8, 0.1], [1, 0.5, 0.1]] },
    { n: 'Volcano Valley', i: '🌋', secs: ['mole', 'boat', 'tiles', 'car', 'smash', 'write', 'monkey'], boss: 'climb', v: 'lava', t: [7, 3, 6, 11], trees: ['pinyon', 'mesq', 'autumn'], gr: [[0.32, 0.25, 0.27], [0.5, 0.38, 0.36]], pa: [0.4, 0.34, 0.36], fl: [[1, 0.5, 0.1], [1, 0.3, 0.1], [1, 0.75, 0.2]], sea: [[0.62, 0.07, 0.01], [1.1, 0.3, 0.03]], sky: { hor: [0.86, 0.45, 0.32], mid: [0.5, 0.34, 0.5], top: [0.18, 0.14, 0.4], sunC: [1, 0.72, 0.5] } },
    { n: 'Lost Temple', i: '🗿', secs: ['tiles', 'ducks', 'monkey', 'lang', 'boat', 'train', 'mole'], boss: 'boulder', v: 'mummy', t: [8, 7, 4], trees: ['palm', 'oak2', 'palm', 'olive'], gr: [[0.34, 0.5, 0.18], [0.6, 0.62, 0.3]], pa: [0.74, 0.64, 0.46], fl: [[1, 0.8, 0.2], [1, 0.4, 0.4], [1, 1, 0.8]], sky: { hor: [0.92, 0.78, 0.52], sunC: [1, 0.86, 0.6] } },
    { n: 'Rainbow Castle', i: '🏰', secs: ['car', 'goal', 'lily', 'write', 'smash', 'train', 'balloon'], boss: 'balloon', v: 'king', t: [9, 8, 7, 6], trees: ['lilac', 'blossom', 'lilac', 'blossom'], gr: [[0.42, 0.6, 0.42], [0.66, 0.78, 0.5]], pa: [0.76, 0.66, 0.86], fl: [[1, 0.5, 0.9], [0.6, 0.6, 1], [1, 0.9, 0.5]], sky: { hor: [0.95, 0.72, 0.84], mid: [0.6, 0.56, 0.96], top: [0.3, 0.26, 0.8] }, goal: 7 }
  ];
  var ADV_SEC = { tiles: ['🟦', 'Stepping tiles'], lily: ['🐸', 'Lily pads'], monkey: ['🐵', 'Monkey swing'], mole: ['🕳️', 'Mole tunnels'], balloon: ['🎈', 'Balloon ride'], train: ['🚂', 'Spelling train'], car: ['🏎️', 'Supercar gates'], boat: ['🚤', 'Speedboat'], goal: ['⚽', 'Penalties'], ducks: ['🦆', 'Fairground ducks'], smash: ['📦', 'Crate smash'], dash: ['🛹', 'Victory ride'], write: ['✏️', 'Writing'], lang: ['🗣️', 'New words'], boss: ['👹', 'The boss'] };
  var ADV_BAD = {
    goblin: ['Grumble', '👺', 'Nobody has a bigger balloon than me!'], fox: ['Slinky Fox', '🦊', 'Hee hee! You can’t catch me!'], pirate: ['Captain Crumbs', '🏴‍☠️', 'Arrr! This is MY beach!'], snow: ['Frosty Fibber', '⛄', 'I’m the best climber in the snow!'], chimp: ['Cheeky Charlie', '🐒', 'Ooh ooh! Fancy a banana?'],
    cactus: ['Sheriff Spike', '🌵', 'I’m the strongest in the canyon!'], don: ['Don Grumpo', '🎭', 'My balloon is magnifico!'], lava: ['Blister', '🔥', 'Too hot for you up here!'], mummy: ['Mummy Muddle', '🧟', 'Oops! I dropped my big rock!'], king: ['King Kerfuffle', '👑', 'Nobody has ever beaten the king!']
  };
  var ADV_PIC = { cat: '🐱', dog: '🐶', sun: '☀️', pig: '🐷', hat: '🎩', bed: '🛏️', fox: '🦊', bus: '🚌', hen: '🐔', bee: '🐝', ship: '🚢', frog: '🐸', duck: '🦆', fish: '🐟', moon: '🌙', star: '⭐', tree: '🌳', cake: '🎂', boat: '⛵', train: '🚂', rocket: '🚀', monkey: '🐒', winter: '❄️', castle: '🏰', water: '💧', tiger: '🐯', apple: '🍎', robot: '🤖', island: '🏝️', knight: '🛡️', thumb: '👍', muscle: '💪', volcano: '🌋', machine: '⚙️', dolphin: '🐬', guitar: '🎸', biscuit: '🍪', penguin: '🐧', parachute: '🪂', science: '🔬' };
  var ADV_WORDS = { 1: [['cat', 'dog', 'sun', 'pig', 'hat', 'bed', 'fox', 'bus', 'hen'], ['ship', 'frog', 'duck', 'fish', 'moon', 'star', 'tree', 'bee']], 2: [['frog', 'cake', 'boat', 'train', 'moon', 'star'], ['rocket', 'monkey', 'winter', 'castle', 'water', 'tiger', 'apple', 'robot']], 5: [['island', 'knight', 'thumb', 'guitar', 'castle', 'rocket'], ['muscle', 'volcano', 'machine', 'dolphin', 'biscuit', 'penguin', 'science']] };

  /* ---------- where everyone is up to ---------- */
  function advOf(kid){ V.adv = V.adv || {}; return V.adv[kid] || (V.adv[kid] = { l: 1, s: 0, i: 0, me: 0, th: 0, m: 0, d: 0, ok: 0, st: {}, mem: null, w: 2 }); }
  function advPrefs(o){      /* what was kept on this iPad, checked */
    var out = {}; function n(v, lo, hi){ v = Math.floor(+v); return v >= lo ? Math.min(hi, v) : lo; }
    if (o && typeof o === 'object') Object.keys(o).forEach(function(id){ var S = o[id], st = {}, m = null; if (!/^[a-z]{3,8}$/.test(id) || !S || typeof S !== 'object') return;
      if (S.st && typeof S.st === 'object') Object.keys(S.st).forEach(function(k){ if (/^(10|[1-9])$/.test(k)) st[k] = n(S.st[k], 1, 3); });
      if (S.mem && Array.isArray(S.mem.seq) && S.mem.seq.length < 12) m = { seq: S.mem.seq.map(function(q){ return String(q).slice(0, 12); }), show: String(S.mem.show || '').slice(0, 60), say: String(S.mem.say || '').slice(0, 90), w: String(S.mem.w || '').slice(0, 14) };
      out[id] = { l: n(S.l, 1, 10), top: n(S.top || S.l, 1, 10), s: S.w === 2 ? n(S.s, 0, 8) : [0, 2, 3, 5, 6, 7][n(S.s, 0, 5)], w: 2, i: n(S.i, 0, 12), me: n(S.me, 0, 8), th: n(S.th, 0, 8), m: n(S.m, 0, 999), d: Math.max(-1, Math.min(3, Math.floor(+S.d) || 0)), ok: n(S.ok, 0, 9), st: st, mem: m, done: S.done ? 1 : 0 }; });
    return out;
  }
  function advTop(A){ return Math.max(A.top || 1, A.l || 1); }
  function advSave(R){ var A = R.A; A.l = R.L; A.top = advTop(A); A.s = R.sec; A.i = R.i; A.me = R.me || 0; A.th = R.th || 0; IS.saveAt = 0; savePrefs(); }

  /* ---------- what they are asked, by age (the same school-year questions as the island) ---------- */
  function advKid(p){ var y = yearOf(p); return y >= 5 ? 5 : y; }
  function advLv(R){ return Math.max(1, Math.min(10, R.L + R.A.d)); }
  function advTable(R){ var L = ADV[advLv(R) - 1].t; return cpick(L); }
  function advMaths(R){
    var p = R.p, y = advKid(p), L = advLv(R), a, b, t, k = Math.random(), e;
    if (y === 5) return currMaths(p, L > 4);
    if (y === 2){
      if (k < 0.28) return currMaths(p, L > 5);
      t = advTable(R); a = rint(2, L < 3 ? 6 : 12);
      if (L >= 3 && k > 0.82) return cq(a * t + ' ÷ ' + t, 'What is ' + a * t + ' divided by ' + t + '?', a, [a + 1, a - 1, a + 2]);
      if (L >= 2 && k > 0.7) return cq('? × ' + t + ' = ' + a * t, 'What times ' + t + ' makes ' + a * t + '?', a, [a + 1, a - 1, a + 2]);
      return cq(a + ' × ' + t, 'What is ' + a + ' times ' + t + '?', a * t, [a * t + t, a * t - t, a * t + 1]);
    }
    /* Year 1: counting, adding and taking away, then what the four signs do */
    e = cpick(['🍎', '⭐', '🐟', '🍓', '🐥']);
    if (L <= 2 && k < 0.35){ a = rint(3, 6 + L * 2); return cq('How many? ' + rep(e, a), 'How many can you count?', a, [a + 1, a - 1, a + 2]); }
    if (L >= 3 && k < 0.3){ a = rint(2, 6); b = rint(1, a - 1); t = Math.random() < 0.5; return cq(t ? a + ' ? ' + b + ' = ' + (a + b) : a + ' ? ' + b + ' = ' + (a - b), t ? a + ' and ' + b + ' together makes ' + (a + b) + '. Add or take away?' : 'You have ' + a + ' and it goes down to ' + (a - b) + '. Add or take away?', t ? '+' : '−', t ? ['−', '×'] : ['+', '×']); }
    if (L >= 5 && k < 0.55){ a = rint(2, 4); b = cpick([2, 2, 5, 10]); return cq(a + ' lots of ' + b + (b < 6 && a * b < 13 ? '  ' + Array.apply(null, Array(a)).map(function(){ return rep(e, b); }).join(' ') : ''), 'What is ' + a + ' lots of ' + b + '?', a * b, [a * b + b, a + b, a * b + 1]); }
    if (L >= 7 && k < 0.7){ b = 2; a = rint(1, 5); return cq('Share ' + a * 2 + ' between 2', 'Share ' + a * 2 + ' between two friends. How many each?', a, [a + 1, a * 2, a + 2]); }
    if (L >= 2 && k > 0.62){ a = rint(3, 6 + L); b = rint(1, Math.min(5, a - 1)); return cq(a + ' − ' + b, 'What is ' + a + ' take away ' + b + '?', a - b, [a - b + 1, a - b - 1, a + b]); }
    a = rint(1, 4 + L); b = rint(1, 5); return cq(a + ' + ' + b, 'What is ' + a + ' add ' + b + '?', a + b, [a + b + 1, a + b - 1, a + b + 2]);
  }
  function advQ(R, words){
    var q, n = 0, bad; do { q = (words || (n < 20 && Math.random() < 0.25)) ? currWords(R.p) : advMaths(R); n++; bad = !q || !q.opts || q.opts.length < 3 || q.opts.some(function(o){ return String(o).length > 13; }) || String(q.show).length > 52 || (R.lastQ === q.show && n < 30); } while (bad && n < 60);
    if (bad) q = cq('5 + 5', 'What is 5 add 5?', 10, [9, 11]); R.lastQ = q.show; q.opts = cshuf(q.opts.slice(0, 3)); if (q.opts.indexOf(q.num) < 0) q.opts[rint(0, 2)] = q.num; q.good = q.opts.indexOf(q.num); return q;
  }
  function advNum(n){ return n < 0 ? '−' + Math.abs(n) : cdec(n); }
  function advWord(R, max){ var y = advKid(R.p), W = ADV_WORDS[y], L = W[advLv(R) > 4 ? 1 : 0].filter(function(w){ return w.length <= max; }); return cpick(L.length ? L : W[0]); }
  /* a row of numbers to step along, or a word to spell */
  function advSeq(R, n){
    var y = advKid(R.p), L = advLv(R), t, a, seq = [], i, w;
    if (Math.random() < (y === 1 ? 0.4 : 0.25)){ w = advWord(R, n + 1); return { seq: w.split(''), show: 'Spell ' + (ADV_PIC[w] || w), say: 'Spell ' + w, w: w }; }
    if (y === 1){ t = L < 2 ? 1 : L < 4 ? cpick([1, 2]) : L < 7 ? cpick([2, 10, 5]) : cpick([2, 5, 10, -1]); a = t === 1 ? rint(1, 12) : t === -1 ? rint(8, 20) : t; }
    else if (y === 2){ t = advTable(R); a = L > 5 && Math.random() < 0.3 ? t * rint(2, 5) : t; }
    else { t = cpick(L < 4 ? [6, 7, 8, 9, 12, 25] : [7, 8, 12, 25, 0.5, 0.25, -4, -7, 15]); a = t < 0 ? -t * 2 + rint(0, 3) : t < 1 ? t : t * rint(1, 3); }
    for (i = 0; i < n; i++) seq.push(advNum(Math.round((a + i * t) * 100) / 100));
    return { seq: seq, show: t < 0 ? 'Count back in ' + -t + 's' : 'Count in ' + cdec(t) + 's', say: (t < 0 ? 'Count back in ' + -t : 'Count in ' + cdec(t)) + 's, starting at ' + a, w: '' };
  }
  function advRow(R, mem, k){      /* the three tiles in row k: the right one and two that look possible */
    var g = mem.seq[k], num = !mem.w, o = [g], v, n = 0, d = num && mem.seq.length > 1 ? Math.abs(advVal(mem.seq[1]) - advVal(mem.seq[0])) || 1 : 1, x = num ? advVal(g) : 0;
    while (o.length < 3 && n++ < 60){ v = num ? advNum(Math.round((x + cpick([1, -1, 2, d, -d, d + 1, -2]) * (d < 1 ? d : 1)) * 100) / 100) : cpick('abcdefghijklmnoprstuw'.split('')); if (o.indexOf(v) < 0 && !(num && k > 0 && v === mem.seq[k - 1]) && !(num && advVal(v) < 0 && x >= 0)) o.push(v); }
    while (o.length < 3) o.push(num ? advNum(x + 10 + o.length) : 'z'); o = cshuf(o); return { opts: o, good: o.indexOf(g) };
  }
  function advVal(s){ return +String(s).replace('−', '-'); }

  /* ---------- laying the trail ---------- */
  var ADV_LEN = { tiles: 22, lily: 25, monkey: 31, mole: 72, balloon: 74, train: 74, car: 112, boat: 100, goal: 22, ducks: 20, smash: 20, dash: 106, write: 8, lang: 8, boss: 27, boulder: 190 };
  var ADV_N = { tiles: 7, lily: 4, monkey: 4, mole: 3, balloon: 4, car: 4, boat: 4, goal: 4, ducks: 4, smash: 4, dash: 0, write: 3, lang: 3, boulder: 6 };
  function advLay(T){
    var L = [], s = 21, kinds = T.secs.concat(['boss', 'dash']);
    kinds.forEach(function(k){ var ln = ADV_LEN[k === 'boss' && T.boss === 'boulder' ? 'boulder' : k]; L.push({ k: k, a: s, b: s + ln, coins: [] }); s += ln + ADV_LINK; });
    return L;
  }
  function advYaw(s, ph){ return 0.33 * Math.sin(s / 44 + ph) + 0.09 * Math.sin(s / 21 + ph * 2); }
  function advLine(len, ph){ var P = [], x = ADV_X, z = 0, i, y; for (i = 0; i <= len + 60; i++){ y = advYaw(i - 24, ph); P.push([x, z, y]); x += Math.sin(y); z += Math.cos(y); } return P; }
  function advAt(R, s){ var f = Math.max(0, Math.min(R.P.length - 1.001, s + 24)), i = Math.floor(f), k = f - i, a = R.P[i], b = R.P[i + 1]; return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, yaw: a[2] + (b[2] - a[2]) * k }; }
  function advPos(R, s, u, y){ var c = advAt(R, s); return { x: c.x - Math.cos(c.yaw) * u, y: y == null ? 1 : y, z: c.z + Math.sin(c.yaw) * u, yaw: c.yaw }; }
  function advWet(R, s){      /* 1 in the water, 0 on land, with sloping banks */
    var w = 0; R.S.forEach(function(S){ var k; if (!/^(tiles|lily|monkey|balloon|boat)$/.test(S.k)) return; k = Math.min((s - S.a + 0.2) / 1.6, (S.b - s + 0.2) / 1.6); w = Math.max(w, Math.min(1, k)); }); return Math.max(0, w); }
  function advN(x, z){ return Math.sin(x * 0.13 + 1.7) * Math.cos(z * 0.11) * 0.5 + Math.sin(x * 0.31 + z * 0.27) * 0.3 + Math.sin(x * 0.07 - z * 0.05) * 0.4; }
  function advHigh(R, s, u, w){ var a = Math.abs(u), c, h = 1, t, k; if (a > 3.3){ c = advPos(R, s, u); t = Math.min(1, (a - 3.3) / 9); t = t * t * (3 - 2 * t); h = 1 + t * (0.75 + 1.35 * advN(c.x, c.z)) + (R.T.v === 'snow' || R.T.v === 'lava' ? t * 1.2 : 0); k = Math.max(0, Math.min(1, (a - 19) / 13)); k = k * k * (3 - 2 * k); h += (-2.4 - h) * k; } if (w == null) w = advWet(R, s); return h + (-1.9 - h) * w; }

  /* ---------- starting, leaving and carrying on ---------- */
  function advStart(p, lv, fresh){
    var A = advOf(p.kid), T, R, S; if (!HD || !NEW3D) return false; if (IS.shopUI) return false;
    lv = Math.max(1, Math.min(10, lv || A.l)); if (lv !== A.l || fresh || A.done){ A.l = lv; A.s = 0; A.i = 0; A.me = 0; A.th = 0; A.m = 0; A.mem = null; A.done = 0; }
    T = ADV[lv - 1]; S = advLay(T); R = { adv: true, p: p, A: A, L: lv, T: T, S: S, sec: Math.min(S.length - 1, A.s), i: A.i, me: A.me, th: A.th, t: 0, s: 0, u: 0, y: 1, vy: 0, v: 0, yaw: 0, m: 'walk', fx: [], px: 0, pz: 0, got: 0, fade: 1, shown: {}, tg: [] };
    R.len = S[S.length - 1].b; R.P = advLine(R.len, lv * 1.9); S.forEach(function(q, n){ var c; if (n || true) for (c = 0; c < 5; c++) q.coins.push([q.a - 9.4 + c * 2, Math.sin(c * 1.1 + n) * 1.6, 0]); });
    p.ctl.mx = p.ctl.mz = 0; p.speed = 0; IS.hub = false; advMapHide(); IS.ridePlay = R; IS.cam = null; $('isle').classList.add('riding'); advBitsLay(R);
    S = R.S[R.sec]; R.s = R.sec === 0 && !R.i ? 0 : S.a - 3; R.lo = R.sec ? S.a - ADV_LINK : -3; if (R.sec && !R.i && !R.me && !R.th) R.s = S.a - 9;
    if (R.i > 0 || R.me || R.th) advEnter(R, true); else advPrep(R);
    advSave(R); advPaint(); isleSfx('yes'); advTitle(R, T.i + ' Level ' + lv, T.n); return true;
  }
  function advLeave(go){ var R = IS.ridePlay, el = $('isle-adv'); if (!R || !R.adv) return; advSave(R); IS.ridePlay = null; if (el) el.remove(); IS.cam = null; if (HD) advOff(); $('isle').classList.remove('riding'); if (!FR) bankCoins(); savePrefs(); IS.yaw = 0; if (go !== false) advHub(true); }
  function advTitle(R, a, b){ R.ttl = { a: a, b: b, t: 1.7 }; var el = $('adv-ttl'); if (!el) return; el.textContent = ''; add(el, [h('b', { text: a }), h('span', { text: b })]); el.className = 'avttl on' + (R.m === 'walk' ? ' low' : ''); }
  function advSec(R){ return R.S[R.sec]; }
  function advKind(R){ var S = advSec(R); return S.k === 'boss' && R.T.boss === 'boulder' ? 'boulder' : S.k; }
  function advTries(R){ return R.slip || 0; }

  /* ---------- the moves ---------- */
  function advHop(R, s, u, y, up, dur, cb, how){ R.hop = { s0: R.s, u0: R.u, y0: R.y, s1: s, u1: u, y1: y, up: up, d: dur, t: 0, cb: cb, how: how || 'Jump' }; R.auto = false; }
  function advPuff(R, x, y, z, c, up, s, n){ minePuff(R, x, y, z, c, up, s, n); }
  function advBurst(R){ var c = advPos(R, R.s, R.u, R.y + 1.4), k; for (k = 0; k < 16; k++) R.fx.push({ x: c.x, y: c.y, z: c.z, vx: (Math.random() - 0.5) * 5, vy: 3 + Math.random() * 3.5, vz: (Math.random() - 0.5) * 5, l: 0.6 + Math.random() * 0.5, s: 0.16, c: cpick([[1, 0.82, 0.2], [1, 0.95, 0.5], [0.4, 0.8, 1], [1, 0.5, 0.7]]) }); }
  function advRight(R, n){
    n = n || 2; R.cheer = R.t + 0.8; R.got += coinsFor(n); earn(R.p, n, 6); advBurst(R); isleSfx(n > 1 ? 'yes' : ''); growCount(R.p, 'a', 1); if (R.q && R.q.fix) R.q = null; advCoins(); advPop(R, '+' + coinsFor(n) + ' 🪙');
  }
  function advPop(R, t){ var el = $('isle-adv'), q; if (!el) return; q = h('span', { class: 'avpop', text: t }); el.appendChild(q); setTimeout(function(){ q.remove(); }, 900); }
  function advWrong(R, text){ R.A.m++; R.slip = (R.slip || 0) + 1; R.A.ok = 0; isleSfx('no'); R.hint = { text: text, t: 2.6 }; advPaint(); if (R.slip === 3) R.A.d = Math.max(-1, R.A.d - 1); }
  /* the next part's question and numbers, ready while they are still on the path so there is time to look (Adam, 29 Dec 2026) */
  function advPrep(R){
    var S = advSec(R), k = advKind(R), K = ADVK[k]; R.i = 0; R.me = R.th = 0; R.n = ADV_N[k] || 5; R.sink = null; R.free = false; R.goal = R.T.goal || 5; R.q = null; R.rest = false; R.act = R.press = null; R.beat = 0; R.hint = null;
    if (k === 'tiles' || k === 'train'){ if (!R.A.mem || (k === 'train') !== (R.A.mem.w && R.A.mem.tr ? true : false)) R.A.mem = k === 'tiles' ? advSeq(R, ADV_N.tiles) : advSpell(R); R.mem = R.A.mem; R.n = R.mem.seq.length; if (k === 'tiles'){ R.rowsOf = R.mem; R.rows = R.mem.seq.map(function(_, n){ return advRow(R, R.mem, n); }); } R.q = { show: R.mem.show, say: R.mem.say, seq: '', opts: [] }; }
    else if (!/^(write|lang|dash)$/.test(k)) R.q = advQ(R); R.pre = !!R.q; void S; void K;
  }
  function advSpell(R){ var w = advWord(R, 7); return { seq: w.split(''), show: 'Spell ' + (ADV_PIC[w] || w), say: 'Spell ' + w, w: w, tr: 1 }; }
  function advAsk(R, words){ if (R.pre && R.q && R.q.opts.length){ R.pre = false; R.pick = null; R.free = true; advPaint(); return; } R.pre = false; R.q = advQ(R, words); R.pick = null; R.free = true; advPaint(); }
  /* a part is finished: a moment of cheering, then on along the path to the next */
  function advDone(R){
    var S = advSec(R); S.done = true; R.q = null; R.mem = R.A.mem = null; R.free = false; R.bal = null; R.hint = null;
    if (!R.slip){ R.A.ok++; if (R.A.ok >= 3){ R.A.ok = 0; R.A.d = Math.min(3, R.A.d + 1); } } R.slip = 0;
    if (R.sec >= R.S.length - 1){ advWin(R); return; }
    R.m = 'walk'; R.i = 0; R.sec++; R.lo = S.b - 0.5; R.s = Math.max(R.s, R.lo); R.y = 1; R.vy = 0; R.v = 0; R.cheer = R.t + 1; isleSfx('', [[523, 523, 0.1, 'triangle', 0.05], [659, 659, 0.1, 'triangle', 0.05, 0.1], [784, 784, 0.1, 'triangle', 0.05, 0.2], [1047, 1047, 0.26, 'triangle', 0.06, 0.3]]); advPrep(R); advSave(R); advSecTitle(R); advPaint();
  }
  function advSecTitle(R){ var S = advSec(R); if (S.k !== 'boss') advTitle(R, ADV_SEC[S.k][0] + ' ' + ADV_SEC[S.k][1], ADVK[S.k].how || ''); }
  function advEnter(R, back){
    var k = advKind(R), K = ADVK[k], S = advSec(R); if (!back && !R.pre) advPrep(R); R.m = 'do'; R.auto = false; R.y = 1; R.vy = 0; R.v = 0; R.slip = 0; R.air = null; R.pf = null; R.rest = false; if (!back){ R.i = 0; R.me = R.th = 0; }
    if (S.k === 'boss') advTitle(R, ADV_BAD[R.T.v][1] + ' ' + ADV_BAD[R.T.v][0], '“' + ADV_BAD[R.T.v][2] + '”');
    if (S.k === 'boss') speakOk(ADV_BAD[R.T.v][2], 'guide'); K.enter(R, S, back); advSave(R); advPaint();
  }
  /* choosing: 0 left, 1 middle, 2 right */
  function advPick(j){ var R = IS.ridePlay, K; if (!R || !R.adv || R.m !== 'do' || R.hop || !R.free) return; K = ADVK[advKind(R)]; if (K.pick && j >= 0 && j <= 2) K.pick(R, advSec(R), j); }
  function advStep(dt){
    var R = IS.ridePlay, S = advSec(R), K = IS.keys || {}, mx = R.px, mz = R.pz, H = R.hop, u, sp, c, k = advKind(R), e, j, q; R.t += dt; dt = Math.min(dt, 0.05);
    R.fade = R.out ? Math.min(1, R.fade + dt * 3) : R.dark ? Math.min(1, R.fade + dt * 5) : Math.max(0, R.fade - dt * 2.4); if (R.out && R.fade >= 1){ advLeave(); return; }
    if (R.ttl && (R.ttl.t -= dt) <= 0){ R.ttl = null; e = $('adv-ttl'); if (e) e.className = 'avttl'; }
    if (R.hint && (R.hint.t -= dt) <= 0){ R.hint = null; advPaint(); }
    mx += (K.arrowright || K.d ? 1 : 0) - (K.arrowleft || K.a ? 1 : 0); mz += (K.arrowup || K.w ? 1 : 0) - (K.arrowdown || K.s ? 1 : 0);
    if (H){      /* hopping, swinging or being carried through the air */
      H.t += dt; u = Math.min(1, H.t / H.d); e = u * u * (3 - 2 * u); R.s = H.s0 + (H.s1 - H.s0) * e; R.u = H.u0 + (H.u1 - H.u0) * e; R.y = H.y0 + (H.y1 - H.y0) * e + Math.sin(u * Math.PI) * H.up; if (u >= 1){ R.hop = null; R.y = H.y1; if (H.cb) H.cb(R); }
    } else if (R.m === 'walk'){
      if (Math.abs(mx) + Math.abs(mz) > 0.25) R.auto = false; if (R.auto) mz = 1;
      sp = 6.6; q = R.s; R.v = Math.min(1, Math.hypot(mx, mz)) * sp; if (R.jump2){ R.jump = true; R.jump2 = false; } R.s = Math.max(R.lo, Math.min(S.a, R.s + mz * sp * dt)); R.u = Math.max(-ADV_W + 0.45, Math.min(ADV_W - 0.45, R.u + mx * sp * 0.8 * dt));
      if (R.auto) R.u += (0 - R.u) * Math.min(1, dt * 1.5); if (R.v > 0.3) R.face = Math.atan2(-mx, mz); R.vy -= 23 * dt; R.y += R.vy * dt; if (R.y <= 1){ R.y = 1; R.vy = 0; if (R.jump || R.jh){ if (ADVK[k].next && S.a - R.s < 2 && mz > 0.3){ advEnter(R); return; } R.vy = 8.3; isleSfx('jump'); } } R.jump = false; advBits(R, S, dt, q);
      S.coins.forEach(function(q){ if (!q[2] && Math.abs(q[0] - R.s) < 0.9 && Math.abs(q[1] - R.u) < 1.15 && R.y < 2.6){ q[2] = 1; R.got++; earn(R.p, 1, 1); isleSfx('gem'); advCoins(); } });
      if (R.s >= S.a - 0.05 && (R.y <= 1 || !ADVK[k].next)) advEnter(R);
    } else if (R.m === 'do'){
      if (ADVK[k].next) advFree(R, S, dt, mx, mz);
      else if (k === 'boss') advPads(R, S, dt, mx, mz);
      else if (ADVK[k].own){}
      else if (advJumps(R)){      /* hold a direction, press (or hold) Jump: no direction means straight on */
        R.aim = mx < -0.35 && -mx > mz * 0.45 ? 0 : mx > 0.35 && mx > mz * 0.45 ? 2 : mz > 0.3 ? 1 : -1; if ((R.jump || R.jh) && R.free) advPick(R.aim < 0 ? 1 : R.aim); }
      else { j = mx < -0.5 ? 0 : mx > 0.5 ? 2 : mz > 0.5 && k !== 'boulder' ? 1 : -1; if (j < 0) R.held = false; else if (!R.held && !R.stick){ R.held = true; advPick(j); } }
      if (ADVK[k].step) ADVK[k].step(R, S, dt, mx, mz); R.jump = false;
    } else if (R.m === 'win'){ R.wt += dt; if (Math.random() < dt * 5 && !still()) advPuff(R, R.box.x + (Math.random() - 0.5) * 5, R.box.y + 3, R.box.z + (Math.random() - 0.5) * 5, cpick([[1, 0.8, 0.2], [0.3, 0.8, 1], [1, 0.4, 0.7], [0.5, 1, 0.5]]), 4, 0.2, 8); }
    if (IS.ridePlay !== R) return;
    c = advPos(R, R.s, R.u, R.y); R.at = c; R.rs = (R.rs || 0) + (R.v || 0) * dt;
    for (j = R.fx.length - 1; j >= 0; j--){ e = R.fx[j]; e.l -= dt; if (e.l <= 0){ R.fx.splice(j, 1); continue; } e.vy -= 9 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; }
  }
  /* the jumping parts: a thumb on the direction and a Jump button, the same as walking about */
  function advJumps(R){ var k = advKind(R); return R.m === 'do' && (k === 'tiles' || k === 'lily' || k === 'monkey' || k === 'boss' || !!ADVK[k].own); }
  /* across the water: walk about on the tile you are on, hold a way to go and jump. The jump always lands on a tile, the one you are
     steering at; you can change your mind in the air. Holding Jump keeps hopping. */
  function advAim(N, u0, mx, mz){      /* which tile a direction means, from where you stand; -1 for none */
    var d, j, q, b = 1e9, a = -1; if (!(mz > 0.25 || (Math.abs(mx) > 0.4 && mz > -0.3))) return -1; d = mz > 0 && Math.abs(mx) < mz * 0.3 ? u0 : u0 + 3 * mx / Math.max(0.3, mz); for (j = 0; j < N.us.length; j++){ q = Math.abs(N.us[j] - d); if (q < b){ b = q; a = j; } } return a; }
  function advFree(R, S, dt, mx, mz){
    var K = ADVK[S.k], F = R.pf || { s: S.a - 1.6, u: 0, l: 1.55, w: ADV_W - 0.45, y: 1 }, A = R.air, N, w, j, u;
    if (!R.free){ R.v = 0; return; }
    if (!A){
      w = 4.4; R.v = Math.min(1, Math.hypot(mx, mz)) * w; R.s = Math.max(F.s - F.l, Math.min(F.s + F.l, R.s + mz * w * dt)); R.u = Math.max(F.u - F.w, Math.min(F.u + F.w, R.u + mx * w * dt)); R.y = F.y; if (R.v > 0.3) R.face = Math.atan2(-mx, mz); else R.face = (R.face || 0) * Math.max(0, 1 - dt * 6);
      if ((R.jump || R.jh || R.to != null) && R.t > (R.land || 0)){ R.air = A = { t: 0, d: 0.56, y0: R.y, u0: R.u, to: null, N: K.next(R, S) }; if (R.to != null){ A.to = Math.min(A.N.us.length - 1, R.to); A.fix = true; } R.to = null; isleSfx('jump'); } else { R.aim = advAim(K.next(R, S), R.u, mx, mz); return; }
    }
    N = A.N; A.t += dt; u = Math.min(1, A.t / A.d);
if (!A.fix && u < 0.6){ j = advAim(N, A.u0, mx, mz); if (j >= 0) A.to = j; } R.aim = A.to == null ? -1 : A.to;
    if (A.to != null){ w = Math.min(1, dt / Math.max(dt, A.d - A.t + dt)); R.s += (N.s - R.s) * w; R.u += (N.us[A.to] - R.u) * w; R.face = Math.atan2(-(N.us[A.to] - A.u0), 3); }
    R.v = 5; R.y = A.y0 + ((A.to != null ? N.y : A.y0) - A.y0) * u + Math.sin(u * Math.PI) * 1.35;
    if (u >= 1){ j = A.to; R.air = null; R.land = R.t + 0.12; if (j == null){ R.y = A.y0; return; } R.s = N.s; R.u = N.us[j]; R.y = N.y; R.pf = { s: N.s, u: R.u, l: N.l, w: N.w, y: N.y }; K.landed(R, S, j); }
  }
  /* the boss's three pumps: walk about in front of them and step on one, or jump and land on the one you are heading for (Adam, 31 Dec
     2026: "won't work when trying to pump balloon": Jump on its own used to do nothing) */
  function advPads(R, S, dt, mx, mz){
    var j, b = 1, w = 5; if (!R.free || R.beat){ R.v = 0; R.face = 0; R.aim = -1; return; }
    R.v = Math.min(1, Math.hypot(mx, mz)) * w; if (R.v > 0.3) R.face = Math.atan2(-mx, mz); R.s = Math.max(S.a + 2.4, Math.min(S.a + 8, R.s + mz * w * dt)); R.u = Math.max(-2.6, Math.min(2.6, R.u + mx * w * dt));
    for (j = 0; j < 3; j++) if (Math.abs(ADV_U[j] - R.u) < Math.abs(ADV_U[b] - R.u)) b = j; R.aim = mx < -0.5 && b > 0 && mz < 0.9 ? b - 1 : mx > 0.5 && b < 2 && mz < 0.9 ? b + 1 : b;
    if (R.jump || R.jh) advPick(R.aim); else if (R.s > S.a + 6.9) advPick(b);
  }
  function advWet2(R, S, back){      /* the wrong one: down it goes, a splash, and up again where you jumped from */
    advSplash(R); R.free = false; advHop(R, R.s, R.u, -1.6, 0, 0.35, function(){ R.s = back.s; R.u = back.u; advHop(R, back.s, back.u, back.y, 1.6, 0.5, function(){ R.sink = null; R.pf = back.pf; R.land = R.t + 0.3; R.free = true; advSave(R); advPaint(); }); });
  }
  function advWin(R){
    var A = R.A, st = A.m <= 3 ? 3 : A.m <= 8 ? 2 : 1, G = growOf(R.p.kid), c = 40, S = advSec(R), bank; R.m = 'win'; R.wt = 0; R.q = null; R.box = advPos(R, S.b - 3, 0, 1); R.stars = st; A.st[R.L] = Math.max(A.st[R.L] || 0, st);
    A.top = Math.max(advTop(A), Math.min(10, R.L + 1)); A.done = 1; R.got += coinsFor(c); earn(R.p, c, 80); R.grow = G.l < R.L; jingle(true); isleSfx('boom'); R.cheer = R.t + 99;
    bank = FR ? [] : bankCoins(); R.bank = bank.length ? (bank[0].match(/= (\d+) point/) || [])[1] : ''; savePrefs(); R.panel = 'win'; setTimeout(function(){ if (IS && IS.ridePlay === R) advPaint(); }, 1500);
  }
  function advNext(){      /* after a level: the giant grows, then the map */
    var R = IS.ridePlay, G = growOf(R.p.kid), M = growM(G), p = R.p, L = R.L, grow = R.grow; R.A.done = 1; advLeave(false);
    if (L < 10){ var A = advOf(p.kid); A.l = L + 1; A.s = A.i = A.me = A.th = A.m = 0; A.mem = null; A.done = 0; savePrefs(); }
    if (grow){ G.t = M[1]; G.a = M[2]; G.c = M[3]; IS.hubGrow = p; IS.hubMap = true; IS.cam = null; G.on = 1; growDone(p); } else advHub(true);
  }
  function advAgain(){ var R = IS.ridePlay, p = R.p, L = R.L; advLeave(false); advStart(p, L, true); }

  /* ---------- the parts of a level ---------- */
  var ADV_U = [-2.35, 0, 2.35];
  var ADVK = {
    tiles: { how: 'Hold a way to go and jump!',
      row: function(S, k){ return S.a + 1.9 + k * 3; },
      enter: function(R, S, back){ R.mem = R.A.mem || (R.A.mem = advSeq(R, ADV_N.tiles)); R.n = R.mem.seq.length; if (!back || R.i >= R.n) R.i = 0; if (back || !R.rows || R.rowsOf !== R.mem) R.rows = R.mem.seq.map(function(_, k){ return advRow(R, R.mem, k); }); R.sink = null; R.show = 0;
        if (R.i > 0){ R.s = this.row(S, R.i - 1); R.u = ADV_U[R.rows[R.i - 1].good]; R.y = 0.72; R.pf = { s: R.s, u: R.u, l: 0.75, w: 0.7, y: 0.72 }; } else if (R.s < S.a - 3 || R.s > S.a){ R.s = S.a - 0.4; R.u = 0; } R.pre = false; this.ask(R); },
      ask: function(R){ var M = R.mem; R.q = { show: M.show, say: M.say, seq: M.seq.slice(0, R.i).join(M.w ? '' : ', ') + (R.i < R.n ? (R.i && !M.w ? ', ?' : ' ?') : ''), opts: [] }; R.free = true; advPaint(); },
      next: function(R, S){ return R.i < R.n ? { s: this.row(S, R.i), us: ADV_U, y: 0.72, l: 0.75, w: 0.7 } : { s: S.b + 0.2, us: [0], y: 1, l: 0.5, w: 1 }; },
      pick: function(R, S, j){ if (!R.air) R.to = j; },
      landed: function(R, S, j){ var k = R.i; if (k >= R.n){ R.free = false; advDone(R); return; }
        if (R.rows[k].good === j){ R.i++; isleSfx('', [[330 + k * 45, 330 + k * 45, 0.16, 'triangle', 0.08]]); advRight(R, 1); advSave(R); if (R.i >= R.n && R.mem.w) speakOk(R.mem.w + '!', 'guide'); this.ask(R); return; }
        R.sink = { k: k, j: j, t: R.t }; advWrong(R, R.mem.seq.slice(0, k + 1).join(R.mem.w ? '' : ', ')); R.i = 0; R.show = R.t + 3.4; this.ask(R); advWet2(R, S, { s: S.a - 0.5, u: 0, y: 1, pf: null }); },
      draw: function(R, S){ var me = this, t = R.t; R.rows.forEach(function(W, k){ var s = me.row(S, k), j; for (j = 0; j < 3; j++){ var c = advPos(R, s, ADV_U[j], 0.42), done = k < R.i, good = W.good === j, y = c.y + Math.sin(t * 1.6 + k + j) * 0.035, col, gl = 0; if (R.sink && R.sink.k === k && R.sink.j === j) y -= Math.min(2.4, (t - R.sink.t) * 5);
            if (done && !good) y -= 0.35; col = done && good ? [0.2, 0.85, 0.45] : k === R.i ? [0.2, 0.5, 1] : [0.42, 0.62, 0.95]; if (k === R.i && R.free && R.m === 'do' && R.aim === j){ col = [0.45, 0.8, 1]; gl = 0.3; } if (good && (R.show > t && k < R.n ? Math.sin((R.show - t) * 4 - k * 0.8) > -0.2 : advTries(R) >= 2 && k === R.i)){ col = [1, 0.85, 0.2]; gl = 0.45; } if (done && good) gl = 0.25;
            igPush(); igT(c.x, y, c.z); igRY(c.yaw); igCube(0, 0, 0, 2.1, 0.5, 2.2, col, gl); igCube(0, 0.24, 0, 1.86, 0.1, 1.96, [Math.min(1, col[0] + 0.18), Math.min(1, col[1] + 0.18), Math.min(1, col[2] + 0.12)], gl); igPop();
            if (!done || good) advSign('t' + k + j, W.opts[j], c.x, y + 0.5, c.z, c.yaw, 0.92, 2, 1.5, done ? '' : '', '#ffffff'); } }); } },
    lily: { how: 'Hold a way to go and jump!', acc: 'x_frog',
      at: function(S, k){ return S.a + 1.6 + k * 5.2; },
      enter: function(R, S, back){ R.n = ADV_N.lily; R.rest = false; if (back && R.i > 0){ R.s = this.at(S, R.i) - 0.3; R.u = 0; R.y = 0.55; R.pf = this.pad(S, R.i); } else { R.i = 0; if (R.s < S.a - 3 || R.s > S.a){ R.s = S.a - 0.4; R.u = 0; } } R.sink = null; advAsk(R); },
      pad: function(S, k){ return { s: this.at(S, k) - 0.3, u: 0, l: 0.8, w: 0.8, y: 0.5 }; },
      next: function(R, S){ return R.rest ? (R.i >= R.n ? { s: S.b + 0.2, us: [0], y: 1, l: 0.5, w: 1 } : { s: this.at(S, R.i) - 0.3, us: [0], y: 0.5, l: 0.8, w: 0.8 }) : { s: this.at(S, R.i) + 2.8, us: ADV_U.map(function(q){ return q * 1.1; }), y: 0.45, l: 0.5, w: 0.5 }; },
      pick: function(R, S, j){ if (!R.air) R.to = j; },
      landed: function(R, S, j){ var Q = R.q, me = this; if (R.rest){ R.rest = false; if (R.i >= R.n){ R.free = false; advDone(R); } else advPaint(); return; }
        if (Q.good === j){ R.i++; R.rest = true; advRight(R); advSave(R); if (R.i < R.n) advAsk(R); else { R.q = null; advPaint(); } return; }
        R.sink = { j: j, t: R.t }; advWrong(R, mathsAns(Q)); advWet2(R, S, R.i ? { s: me.at(S, R.i) - 0.3, u: 0, y: 0.5, pf: me.pad(S, R.i) } : { s: S.a - 0.5, u: 0, y: 1, pf: null }); },
      draw: function(R, S){ var k, j, c, t = R.t, y; for (k = 0; k < R.n; k++){ if (k > 0){ c = advPos(R, this.at(S, k) - 0.3, 0, 0.36); advPad(c.x, c.y + Math.sin(t * 1.4 + k) * 0.03, c.z, 1.5, k); }
            if (k < R.i){ if (k === R.i - 1 && R.rest){ c = advPos(R, this.at(S, k) + 2.8, R.pf ? R.pf.u : 0, 0.3); if (R.pf) advPad(c.x, c.y, c.z, 1.18, k); } continue; }
            for (j = 0; j < 3; j++){ c = advPos(R, this.at(S, k) + 2.8, ADV_U[j] * 1.1, 0.3); y = c.y + Math.sin(t * 1.4 + k * 2 + j) * 0.04; if (k === R.i && R.sink && R.sink.j === j) y -= Math.min(2, (t - R.sink.t) * 5); advPad(c.x, y, c.z, 1.18, k * 3 + j, k === R.i && ((R.sink && R.q && R.q.good === j) || (advTries(R) >= 2 && R.q && R.q.good === j))); if (k === R.i && R.q) advSign('l' + j, R.q.opts[j], c.x, y + 1.25, c.z, c.yaw, 0.35, 2, 1.15, '#ffffff', '#0A1A5C'); } } } },
    monkey: { how: 'Hold a way to go and jump!', acc: 'x_monkey',
      at: function(S, k){ return S.a + 3 + k * 6.2; },
      enter: function(R, S, back){ R.n = ADV_N.monkey; if (back && R.i > 0){ R.s = this.at(S, R.i - 1); R.u = 0; R.y = 2.45; R.hang = true; } else { R.i = 0; R.s = S.a - 0.4; R.u = 0; R.y = 1; R.hang = false; } advAsk(R); },
      pick: function(R, S, j){ var me = this, Q = R.q, ok = Q.good === j, from = { s: R.s, u: R.u, y: R.y }; R.free = false; isleSfx('whoosh'); R.hang = true;
        advHop(R, me.at(S, R.i), ADV_U[j], 2.45, R.i ? -1.15 : 0.6, 0.75, function(){
          if (ok){ R.i++; advRight(R); advSave(R); if (R.i >= R.n) advHop(R, S.b + 0.2, 0, 1, 1.1, 0.7, function(){ R.hang = false; advDone(R); }); else advAsk(R); }
          else { advWrong(R, mathsAns(Q)); isleSfx('', [[500, 180, 0.4, 'sine', 0.06]]); R.hang = false; advHop(R, R.s, R.u, 0.4, 0, 0.35, function(){ isleSfx('pop'); advHop(R, from.s, from.u, from.y, 2, 0.75, function(){ R.hang = R.i > 0; advAsk(R); }); }); } }); },
      draw: function(R, S){ var k, j, c; for (k = Math.max(0, R.i - 1); k < R.n; k++){ c = advPos(R, this.at(S, k), 0, 0); hdModel('av:vines', c.x, 0, c.z, c.yaw, 1, '', 0); for (j = 0; j < 3; j++) if (k === R.i && R.q){ var good = R.q.good === j && (advTries(R) >= 2 || !!R.hint); c = advPos(R, this.at(S, k), ADV_U[j], 5.35); if (good) igCube(c.x, c.y, c.z, 0.2, 0.2, 0.2, [1, 0.9, 0.3], 1); advSign('m' + j, R.q.opts[j], c.x - Math.sin(c.yaw) * 0.6, c.y, c.z - Math.cos(c.yaw) * 0.6, c.yaw, 0, 2.2, 1.3, good ? '#ffe36b' : R.free && R.aim === j ? '#c9e6ff' : '#fff3d6', '#0A1A5C'); }
            c = advPos(R, this.at(S, k), 0, 0.12); igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); igCyl(0, 0.05, 0, 7.4, 0.12, 2.6, [0.95, 0.4, 0.45]); igCyl(0, 0.1, 0, 6.8, 0.1, 2.2, [0.25, 0.55, 0.95]); igPop(); } } },
    mole: { how: 'Dig down the right hole!', acc: 'x_mole',
      at: function(S, k){ return S.a + 9 + k * 24; }      /* well apart, so there is always room to see yourself between them */,
      enter: function(R, S, back){ R.n = ADV_N.mole; if (!back) R.i = 0; R.s = R.i ? this.at(S, R.i - 1) + 15 : S.a - 0.2; R.u = 0; R.y = 1; advAsk(R); },
      pick: function(R, S, j){ var me = this, Q = R.q, ok = Q.good === j, s0 = R.s, s1 = me.at(S, R.i) - 3.4; R.free = false; isleSfx('step'); R.run = true;
        advHop(R, s1 - 0.6, ADV_U[j] * 1.2, 1, 0, Math.max(0.3, (s1 - s0) / 9), function(){ R.dark = true; R.dig = R.t; isleSfx('', [[120, 60, 0.3, 'square', 0.05], [90, 140, 0.4, 'square', 0.05, 0.25]]);
          advHop(R, s1 + 1.6, ADV_U[j] * 1.2, 1, 0, 0.4, function(){
            if (ok){ R.s = me.at(S, R.i) + 4; R.i++; R.dark = false; IS.cam = null; advHop(R, me.at(S, R.i - 1) + 15, 0, 1, 1.3, 1.15, function(){ R.run = false; advRight(R); advSave(R); if (R.i >= R.n) advHop(R, S.b, 0, 1, 0, 0.5, function(){ advDone(R); }); else advAsk(R); }); }
            else { R.dark = false; isleSfx('boing'); advWrong(R, mathsAns(Q)); R.up = { j: j, t: R.t }; advHop(R, s0, 0, 1, 3.4, 0.95, function(){ R.run = false; R.up = null; advAsk(R); }); } }); }); },
      draw: function(R, S){ var k, j, c; for (k = 0; k < R.n; k++){ c = advPos(R, this.at(S, k), 0, 1); hdModel('av:hill', c.x, c.y - 0.05, c.z, c.yaw, 1, '', 0); if (k === R.i && R.q) for (j = 0; j < 3; j++){ var good = R.q.good === j && (advTries(R) >= 2 || !!R.hint); c = advPos(R, this.at(S, k) - 4.5, ADV_U[j] * 1.2, 4.05); advSign('h' + j, R.q.opts[j], c.x, c.y, c.z, c.yaw, 0, 2.4, 1.15, good ? '#ffe36b' : '#fff3d6', '#0A1A5C'); }
            if (R.up && k === R.i){ c = advPos(R, this.at(S, k) - 4.2, ADV_U[R.up.j] * 1.2, 1); var w = Math.min(1, (R.t - R.up.t) * 4); igSph(c.x, 0.7 + w * 1.2, c.z, 0.9, 1.7, 0.9, [0.32, 0.25, 0.28]); igSph(c.x - Math.sin(c.yaw) * 0.45, 1.2 + w * 1.25, c.z - Math.cos(c.yaw) * 0.45, 0.22, 0.18, 0.22, [1, 0.5, 0.6]); } } } },
    balloon: { how: 'Pick the right answer to fly higher!', acc: 'x_pilot',
      enter: function(R, S, back){ R.n = ADV_N.balloon; if (!back) R.i = 0; R.s = S.a + 3 + (S.b - S.a - 6) * R.i / R.n; R.u = 0; R.bal = { y: 3 + R.i * 1.2, w: 0 }; R.y = R.bal.y; if (R.i === 0) R.s = S.a + 0.6; advAsk(R); },
      pick: function(R, S, j){ var Q = R.q, ok = Q.good === j; R.free = false; R.pick = j;
        if (ok){ R.i++; advRight(R); advSave(R); R.bag = { t: R.t, s: R.s, y: R.y, j: j }; isleSfx('whoosh'); var last = R.i >= R.n; advHop(R, last ? S.b - 0.2 : S.a + 3 + (S.b - S.a - 6) * R.i / R.n, 0, last ? 1.3 : 3 + R.i * 1.2, last ? 1.5 : 1.2, 2.6, function(){ R.bag = null; if (last) advDone(R); else advAsk(R); }, 'fly'); }
        else { advWrong(R, mathsAns(Q)); isleSfx('', [[500, 200, 0.7, 'sine', 0.05]]); advHop(R, R.s, R.u, Math.max(1.6, R.y - 1), -0.5, 0.9, function(){ advHop(R, R.s, 0, 3 + R.i * 1.2, 0, 0.7, function(){ advAsk(R); }, 'fly'); }, 'fly'); } },
      step: function(R){ if (!R.hop) R.y = 3 + R.i * 1.2 + Math.sin(R.t * 1.3) * 0.15; },
      draw: function(R, S){ var c = advPos(R, R.s, R.u, R.y), j, k, sw = Math.sin(R.t * 1.1) * 0.03; hdModel('av:balloon', c.x, c.y - 0.12, c.z, c.yaw, 1, '', 0, null, null, 0, { rz: sw, h: 0 });
          if (R.free || R.hint) for (j = 0; j < 3; j++){ if (!R.q) break; var good = R.q.good === j && (advTries(R) >= 2 || !!R.hint); c = advPos(R, R.s + 6.5, ADV_U[j] * 1.45, R.y + 2.5 + Math.sin(R.t * 1.8 + j * 2) * 0.16); igSph(c.x, c.y, c.z, 2.3, 2.5, 2.3, [[1, 0.35, 0.4], [1, 0.78, 0.2], [0.3, 0.75, 0.95]][j], good ? 0.35 : 0.05); igCone(c.x, c.y - 1.35, c.z, 0.4, 0.4, 0.4, [[1, 0.35, 0.4], [1, 0.78, 0.2], [0.3, 0.75, 0.95]][j]); advSign('b' + j, R.q.opts[j], c.x - Math.sin(c.yaw) * 1.25, c.y, c.z - Math.cos(c.yaw) * 1.25, c.yaw, 0, 1.95, 1.1, good ? '#ffe36b' : '#ffffff', '#0A1A5C'); }
          if (R.bag){ k = R.t - R.bag.t; c = advPos(R, R.bag.s, 1.1, R.bag.y - 4.9 * k * k); if (c.y > -0.5) igSph(c.x, c.y, c.z, 0.6, 0.7, 0.6, [0.8, 0.66, 0.42]); }
          for (k = 0; k < 7; k++){ c = advPos(R, S.a + 8 + k * 9.6, (k % 2 ? 1 : -1) * (7 + (k * 37) % 9), 5.5 + (k * 13) % 5); [0, 1, 2].forEach(function(n){ igSph(c.x + (n - 1) * 1.4, c.y + (n === 1 ? 0.4 : 0), c.z + n * 0.3, 2.6 - Math.abs(n - 1) * 0.6, 1.5, 2, [0.64, 0.66, 0.69], 0.4); }); } } },
    train: { how: 'Pick the letters in order!', acc: 'x_driver', words: 1,
      at: function(R, S, k){ return S.a + 11 + k * ((S.b - S.a - 20) / Math.max(1, R.n)); },
      enter: function(R, S, back){ if (!R.A.mem || !R.A.mem.w) R.A.mem = advSpell(R); if (!back) R.i = 0; R.pre = false; R.mem = R.A.mem; R.n = R.mem.seq.length; R.s = this.at(R, S, R.i); R.u = 0; R.y = 1.62; speakOk('Spell ' + R.mem.w, 'guide'); this.ask(R); },
      ask: function(R){ var W = advRow(R, R.mem, R.i); R.q = { show: R.mem.show, say: R.mem.say, seq: R.mem.seq.slice(0, R.i).join('') + ' ' + rep('_ ', R.n - R.i), opts: W.opts, good: W.good, num: R.mem.seq[R.i] }; R.free = true; advPaint(); },
      pick: function(R, S, j){ var me = this, ok = R.q.good === j; R.free = false; R.pick = j;
        if (ok){ R.i++; advRight(R, 1); advSave(R); isleSfx('', [[330, 330, 0.12, 'square', 0.03], [440, 440, 0.25, 'square', 0.03, 0.14]]); var last = R.i >= R.n; if (last) speakOk(R.mem.w + '!', 'guide'); advHop(R, last ? S.b - 1 : me.at(R, S, R.i), 0, 1.62, 0, last ? 2.6 : 1.5, function(){ if (last){ advHop(R, S.b + 0.6, 0, 1, 1.2, 0.5, function(){ advDone(R); }); } else me.ask(R); }, 'ride'); }
        else { advWrong(R, R.mem.seq.slice(0, R.i + 1).join('') + '…'); isleSfx('', [[200, 150, 0.4, 'square', 0.04]]); setTimeout(function(){ if (IS && IS.ridePlay === R) me.ask(R); }, 900); } },
      draw: function(R, S){ var c = advPos(R, R.s + 0.3, 0, 1.06), k, j, t = R.t, mv = R.hop ? 1 : 0; hdModel('av:loco', c.x, c.y, c.z, c.yaw, 1, '', 0); for (k = 0; k < R.i; k++){ c = advPos(R, R.s - 3.1 - (R.i - 1 - k) * 0 - (k) * 2.7, 0, 1.06); hdModel('av:wagon' + k % 4, c.x, c.y, c.z, c.yaw, 1, '', 0); advSign('w' + k, R.mem.seq[k], c.x, c.y + 1.75, c.z, c.yaw, 0.2, 1.3, 1.15, '#ffffff', '#0A1A5C'); }
          if (mv && Math.random() < 0.3 && !still()){ c = advPos(R, R.s + 1.7, 0, 3.2); R.fx.push({ x: c.x, y: c.y, z: c.z, vx: 0, vy: 5, vz: 0, l: 0.8, s: 0.4, c: [0.95, 0.95, 0.97] }); }
          if (!mv && R.q && R.i < R.n) for (j = 0; j < 3; j++){ var good = R.q.good === j && (advTries(R) >= 2 || !!R.hint); c = advPos(R, R.s + 7, ADV_U[j] * 1.35, 1.06); hdModel('av:wagon' + (R.i + j) % 4, c.x, c.y, c.z, c.yaw, 1, '', 0); advSign('r' + j, R.q.opts[j], c.x, c.y + 2.1 + Math.sin(t * 2 + j) * 0.06, c.z, c.yaw, 0.1, 1.7, 1.5, good ? '#ffe36b' : '#ffffff', '#0A1A5C'); } } },
    car: { how: 'Drive through the right gate!', acc: 'x_racer',
      at: function(S, k){ return S.a + 26 + k * 26; },
      enter: function(R, S, back){ R.n = ADV_N.car; if (!back) R.i = 0; R.s = R.i ? this.at(S, R.i - 1) + 3 : S.a + 1; R.u = 0; R.y = 1; R.v = 0; R.lane = 1; R.pick = null; advAsk(R); isleSfx('', [[90, 300, 0.8, 'sawtooth', 0.04]]); },
      pick: function(R, S, j){ R.lane = R.pick = j; isleSfx('pop'); advPaint(); },
      step: function(R, S, dt){ var g = this.at(S, R.i), d = g - R.s, want, ok, Q = R.q; if (R.i >= R.n){ R.v += (13 - R.v) * dt * 2; R.s += R.v * dt; R.u += (0 - R.u) * dt * 3; if (R.s >= S.b){ R.v = 0; advDone(R); } return; }
          want = R.spin > R.t ? 0 : R.pick == null ? Math.max(0, Math.min(8, (d - 8) * 1.3)) : 17; R.v += (want - R.v) * Math.min(1, dt * 2.2); R.s += R.v * dt; R.u += (ADV_U[R.lane] * 1.05 - R.u) * Math.min(1, dt * 4.5);
          if (R.s >= g){ ok = Q.good === R.pick; if (ok){ R.i++; advRight(R); advSave(R); R.boost = R.t + 0.9; if (R.i < R.n) advAsk(R); else { R.q = null; advPaint(); } } else { R.spin = R.t + 1.1; R.spin0 = R.t; R.v = 0; isleSfx('hurt'); advWrong(R, mathsAns(Q)); R.free = false; R.back = R.s; setTimeout(function(){ if (IS && IS.ridePlay === R && R.m === 'do'){ R.s = Math.max(S.a + 1, g - 19); R.lane = 1; advAsk(R); } }, 1100); } } },
      draw: function(R, S){ var c = advPos(R, R.s, R.u, 1.05), k, j, sp = R.spin > R.t ? (R.t - R.spin0) * 11 : 0, col; hdModel('rv:' + ['zip', 'bolt', 'comet'][R.L % 3], c.x, c.y, c.z, c.yaw + sp - (ADV_U[R.lane] * 1.05 - R.u) * 0.12, 0.86, '', 0); HDM.list[HDM.n - 1].ex = { on: true, jet: R.boost > R.t, spin: R.rs * 2.4, steer: -(ADV_U[R.lane] - R.u) * 0.25 };
          for (k = R.i; k < Math.min(R.n, R.i + 2); k++) for (j = 0; j < 3; j++){ var good = k === R.i && R.q && R.q.good === j && (advTries(R) >= 2 || !!R.hint); c = advPos(R, this.at(S, k), ADV_U[j] * 1.05, 1); col = [[1, 0.3, 0.35], [1, 0.76, 0.12], [0.2, 0.62, 1]][j]; igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); [-1.12, 1.12].forEach(function(x){ igCube(x, 1.35, 0, 0.18, 2.7, 0.24, [0.97, 0.97, 0.98]); }); igCube(0, 2.75, 0, 2.42, 0.3, 0.3, col, k === R.i && R.pick === j ? 0.5 : 0.05); igPop(); if (k === R.i && R.q) advSign('c' + j, R.q.opts[j], c.x, c.y + 3.5, c.z, c.yaw, 0, 2.2, 1.15, good ? '#ffe36b' : '#ffffff', '#0A1A5C'); } } },
    write: { how: 'Follow the dots with your finger!',
      enter: function(R, S, back){ R.n = ADV_N.write; if (!back) R.i = 0; R.s = S.a + 2; R.u = 0; R.y = 1; if (advKid(R.p) === 5){ R.quiz = true; R.free = false; } advSheet(R); },
      draw: function(R, S){ var c = advPos(R, S.a + 6.5, 0, 1); igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); [-2.6, 2.6].forEach(function(x){ igCube(x, 1.6, 0, 0.26, 3.2, 0.26, [0.5, 0.34, 0.2]); }); igCube(0, 2.4, 0, 5.6, 2.7, 0.2, [0.5, 0.34, 0.2]); igCube(0, 2.4, -0.08, 5.2, 2.3, 0.12, [0.98, 0.98, 0.95]); igPop(); advSign('wr', advKid(R.p) === 5 ? '✏️ ABC' : 'Aa Gg Yy', c.x - Math.sin(c.yaw) * 0.17, c.y + 2.4, c.z - Math.cos(c.yaw) * 0.17, c.yaw, 0, 4.6, 2, '', '#0A1A5C'); } },
    lang: { how: 'Say it like they do!',
      enter: function(R, S, back){ R.n = ADV_N.lang; if (!back) R.i = 0; R.s = S.a + 2; R.u = -1.2; R.y = 1; R.lk = ['es', 'fr', 'de'][(R.L + (R.L > 5 ? 1 : 0)) % 3]; advTalk(R); },
      draw: function(R, S){ var c = advPos(R, S.a + 6, 1.1, 1), n = { es: 'Doctor_Female_Young', fr: 'Chef_Female', de: 'Worker_Male' }[R.lk || 'es']; hdModel(n, c.x, c.y, c.z, c.yaw + Math.PI, 1.1, R.cheer > R.t ? 'Victory' : 'Idle', R.t); c = advPos(R, S.a + 7.6, 0, 1); igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); [-2.4, 2.4].forEach(function(x){ igCube(x, 1.9, 0, 0.2, 3.8, 0.2, [0.95, 0.95, 0.97]); }); igPop(); advSign('fl', { es: '🇪🇸', fr: '🇫🇷', de: '🇩🇪' }[R.lk || 'es'] + ' ' + { es: 'Hola!', fr: 'Bonjour!', de: 'Hallo!' }[R.lk || 'es'], c.x, c.y + 3.6, c.z, c.yaw, 0, 5, 1.3, '#ffffff', '#0A1A5C'); } },
    boss: { how: '',
      enter: function(R, S, back){ R.goal = R.T.goal || 5; if (!back){ R.me = R.th = 0; } R.me = Math.min(R.me, R.goal - 1); R.th = Math.min(R.th, R.goal - 1); R.beat = 0; R.s = S.a + 4; R.u = 0; R.y = 1; R.n = R.goal; R.act = null; advAsk(R); },
      pick: function(R, S, j){ var me = this, Q = R.q, ok = Q.good === j; R.free = false; isleSfx('jump'); R.pick = j; R.face = 0;
        advHop(R, S.a + 8, ADV_U[j], 1.32, R.s > S.a + 6.8 ? 0.5 : 1.5, R.s > S.a + 6.8 ? 0.25 : 0.5, function(){ R.press = { j: j, ok: ok, t: R.t };
          if (ok){ R.me++; advRight(R, 3); } else { R.th++; advWrong(R, mathsAns(Q)); } R.act = { ok: ok, t: R.t }; isleSfx('', ok ? [[200, 700, 0.5, 'sine', 0.06]] : [[400, 150, 0.4, 'square', 0.04]]); advSave(R); advPaint();
          setTimeout(function(){ if (!IS || IS.ridePlay !== R) return; R.press = null;
            if (R.me >= R.goal){ R.beat = R.t; isleSfx('boom'); advBoom(R, S, false); setTimeout(function(){ if (IS && IS.ridePlay === R) advHop(R, S.b - 6.4, 0, 1, 1.4, 0.9, function(){ advDone(R); }); }, 1500); return; }
            if (R.th >= R.goal){ advBoom(R, S, true); advTitle(R, '😜 ' + ADV_BAD[R.T.v][0] + ' won that one!', 'Have another go!'); R.me = Math.max(0, R.me - 1); R.th = 0; advSave(R); }
            advHop(R, S.a + 4, 0, 1, 1.2, 0.45, function(){ advAsk(R); }); }, 1050); }); },
      draw: function(R, S){ var j, c, t = R.t, B = R.T.boss, g = R.goal || 5, a = R.act && t - R.act.t < 1 ? R.act : null, me = R.me - (a && a.ok ? 1 - Math.min(1, (t - a.t) * 2.2) : 0), th = R.th - (a && !a.ok ? 1 - Math.min(1, (t - a.t) * 2.2) : 0), v = { s: S.a + 16.5, u: 2.6, y: 1.5, mood: a ? (a.ok ? -1 : 1) : 0 }, beat = R.beat ? Math.min(1, (t - R.beat) * 1.2) : 0, k, w;
          c = advPos(R, S.a + 16.5, 0, 1); igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); igCyl(0, 0.12, 0, 11, 0.36, 6, [0.86, 0.34, 0.4]); igCyl(0, 0.26, 0, 10.3, 0.3, 5.5, [1, 0.86, 0.5]); igPop();
          for (j = 0; j < 3; j++){ c = advPos(R, S.a + 8, ADV_U[j], 1.1); w = R.press && R.press.j === j; var good = R.q && R.q.good === j && (advTries(R) >= 3 || (!!R.hint && R.press)); igCyl(c.x, c.y + (w ? -0.02 : 0.08), c.z, 2.05, 0.36, 2.05, w ? (R.press.ok ? [0.2, 0.9, 0.4] : [0.95, 0.3, 0.3]) : [[1, 0.35, 0.4], [1, 0.78, 0.2], [0.3, 0.65, 1]][j], w || good ? 0.5 : R.free && R.aim === j ? 0.4 : 0.08); if (R.q && !R.beat) advSign('o' + j, R.q.opts[j], c.x, c.y + (B === 'tug' && j === 1 ? 1.75 : 0.86), c.z, c.yaw, B === 'tug' && j === 1 ? 0.2 : 0.75, 1.95, 1.15, good ? '#ffe36b' : '#ffffff', '#0A1A5C'); }
          if (B === 'balloon'){ [[-2.7, me, [0.25, 0.6, 1]], [2.7, th, [0.95, 0.3, 0.35]]].forEach(function(q, n){ var r = 0.55 + q[1] * (R.goal > 5 ? 0.26 : 0.36), p2 = advPos(R, S.a + 15.6 + (n ? 0 : 0), q[0] * 1.35, 1.4); igCyl(p2.x, p2.y + 0.35, p2.z, 0.7, 0.7, 0.7, [0.35, 0.37, 0.45]); if (R.beat && !n) return; igCone(p2.x, p2.y + 0.82, p2.z, 0.36, 0.4, 0.36, q[2]); igSph(p2.x, p2.y + 0.95 + r, p2.z, r * 1.85, r * 2.1, r * 1.85, q[2], 0.08); igSph(p2.x - r * 0.35, p2.y + 1 + r * 1.45, p2.z - r * 0.62, r * 0.42, r * 0.5, r * 0.3, [1, 1, 1], 0.3, 0.75); }); v.u = 1.0; v.s = S.a + 17; }
          else if (B === 'pies'){ v.u = 0; if (a){ k = Math.min(1, (t - a.t) / 0.45); c = advPos(R, S.a + 8 + (a.ok ? k : 1 - k) * 8, 0, 2.2 + Math.sin(k * Math.PI) * 1.8); if (k < 1){ igCyl(c.x, c.y, c.z, 0.9, 0.24, 0.9, [0.85, 0.6, 0.3]); igSph(c.x, c.y + 0.16, c.z, 0.8, 0.5, 0.8, [1, 0.97, 0.92]); } else if (k >= 1 && a.ok && !a.hit){ a.hit = 1; isleSfx('thud'); c = advPos(R, S.a + 16, 0, 3.2); advPuff(R, c.x, c.y, c.z, [1, 0.97, 0.92], 3, 0.24, 14); } }
            for (k = 0; k < (R.beat ? 0 : R.me); k++){ c = advPos(R, S.a + 15.55, (k % 2 ? 0.45 : -0.4) * (0.4 + k * 0.16), 2.2 + (k * 0.47) % 1.7); igSph(c.x, c.y, c.z, 0.62, 0.55, 0.2, [1, 0.97, 0.92]); igSph(c.x - 0.1, c.y - 0.3, c.z, 0.2, 0.5, 0.16, [1, 0.97, 0.92]); } }
          else if (B === 'tug'){ w = (me - th) / g; v.u = 0; v.s = S.a + 17 - w * 3.6; k = advPos(R, S.a + 12.6, 0, 1.06); igCyl(k.x, k.y, k.z, 4.6, 0.12, 2.6, [0.42, 0.28, 0.17]); for (j = 0; j < 16; j++){ c = advPos(R, S.a + 5.4 + j / 15 * (v.s - S.a - 6.4), Math.sin(j) * 0.04, 2.15 - Math.sin(j / 15 * Math.PI) * 0.12); igSph(c.x, c.y, c.z, 0.2, 0.2, 0.75, [0.85, 0.68, 0.4]); } c = advPos(R, S.a + 12.6 - w * 3.2, 0, 2.1); igCube(c.x, c.y - 0.25, c.z, 0.4, 0.7, 0.08, [1, 0.25, 0.3], 0.2); if (beat){ v.s = S.a + 13; v.y = 1 - beat * 0.9; } }
          else if (B === 'climb'){ [[-2.9, me, 0], [2.9, th, 1]].forEach(function(q){ for (k = 0; k < Math.ceil(q[1] - 0.01); k++){ c = advPos(R, S.a + 16.6, q[0], 1.3 + Math.min(k, q[1] - 1) * 0.92 + 0.46); igPush(); igT(c.x, c.y, c.z); igRY(c.yaw + k * 0.12); igCube(0, 0, 0, 2.3 - k * 0.12, 0.88, 2.1, k < Math.round(q[1]) ? [1, 0.82, 0.25] : R.T.v === 'lava' ? [0.42, 0.3, 0.32] : [0.78, 0.88, 0.98], k < Math.round(q[1]) ? 0.12 : 0); igPop(); } c = advPos(R, S.a + 17, q[0] + (q[2] ? 1.45 : -1.45), 1.3 + g * 0.92); igCube(c.x, 1.2 + g * 0.5, c.z, 0.12, g * 1.02, 0.12, [0.97, 0.97, 0.98]); igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); igCube(0.36, 0, 0, 0.7, 0.45, 0.05, q[2] ? [0.95, 0.3, 0.3] : [0.25, 0.6, 1], 0.2); igPop(); }); v.u = 2.9; v.s = S.a + 16.6; v.y = 1.3 + th * 0.92; c = advPos(R, S.a + 16.6, -2.9, 1.3 + me * 0.92); advHero(R, c, { yaw: c.yaw + Math.PI, up: R.beat || (a && a.ok) ? 1 : 0, small: 1.9 }); }
          if (beat && B !== 'tug'){ v.y += Math.sin(beat * Math.PI) * 2; v.s += beat * 5; v.spin = beat * 9; }
          if (beat >= 1) return; c = advPos(R, v.s, v.u, v.y); hdModel('av:v-' + R.T.v, c.x, c.y, c.z, c.yaw + Math.PI + (v.spin || 0), 1.18, '', 0); HDM.list[HDM.n - 1].ex = { t: t, mood: R.beat ? -1 : v.mood, pull: B === 'tug' ? 1 : 0 }; } },
    boulder: { how: '', stick: 1,
      at: function(S, k){ return S.a + 30 + k * 26; },
      enter: function(R, S, back){ R.goal = R.n = ADV_N.boulder; if (!back) R.i = 0; R.me = R.i; R.th = 0; R.gap = 9; R.s = R.i ? this.at(S, R.i - 1) + 4 : S.a + 3; R.u = 0; R.y = 1; R.v = 0; R.lane = 1; R.pick = null; R.go = R.t + 1.6; R.run = true; advAsk(R); },
      pick: function(R, S, j){ R.lane = R.pick = j; isleSfx('pop'); advPaint(); },
      step: function(R, S, dt, mx, mz){ var g = this.at(S, R.i), Q = R.q, ok, slow = advKid(R.p) === 1 ? 4.2 : advKid(R.p) === 2 ? 4.9 : 5.6, lg; if (R.t < R.go) return; if (mz > 0.6) R.jump = true;
          R.v += ((R.pick != null || R.i >= R.n ? 9 : slow) - R.v) * Math.min(1, dt * 3); if (R.trip > R.t) R.v = 1.5; R.s += R.v * dt; R.u += (ADV_U[R.lane] - R.u) * Math.min(1, dt * 7); R.vy -= 23 * dt; R.y += R.vy * dt; if (R.y <= 1){ R.y = 1; R.vy = 0; if (R.jump){ R.vy = 7.8; isleSfx('jump'); } } R.jump = false;
          if (R.i < R.n){ lg = g - 13; if (R.s > lg - 0.3 && R.s < lg + 0.5 && R.y < 1.5 && R.log !== R.i){ R.log = R.i; R.trip = R.t + 0.5; R.gap -= 1.6; isleSfx('hurt'); } }
          R.gap = Math.min(10, R.gap + (R.pick != null ? 0.9 : -0.12) * dt); if (R.gap < 2.2){ R.gap = 9; R.flat = R.t + 1.5; advWrong(R, '🥞 Squashed!'); R.i = R.me = 0; R.s = S.a + 3; R.go = R.t + 1.6; R.log = -1; advSave(R); advAsk(R); return; }
          if (R.i < R.n && R.s >= g){ ok = Q.good === (R.pick == null ? R.lane : R.pick); if (ok){ R.i++; R.me = R.i; advRight(R, 3); advSave(R); R.lane = R.lane; if (R.i < R.n) advAsk(R); else { R.q = null; advPaint(); } } else { R.trip = R.t + 0.7; R.gap -= 2.6; advWrong(R, mathsAns(Q)); R.s = Math.max(S.a + 3, g - 11.5); R.log = R.i; advAsk(R); } }
          if (R.s >= S.b - 9){ R.v = 0; R.run = false; R.beat = R.t; advBoom(R, S, false); R.free = false; advHop(R, S.b - 6.4, 0, 1, 1.2, 0.6, function(){ advDone(R); }); } },
      draw: function(R, S){ var c = advPos(R, R.s - R.gap, 0, 1), k, j, r = 2.35, sp = R.s / r; if (!R.beat){ igPush(); igT(c.x, c.y + r, c.z); igRY(c.yaw); igRX(sp); igS(r * 2, r * 2, r * 2); igPrim(4, [0.6, 0.5, 0.4]); igPop(); c = advPos(R, R.s - R.gap - 0.4, 0, 1 + r * 2); hdModel('av:v-' + R.T.v, c.x, c.y, c.z, c.yaw, 0.85, '', 0); HDM.list[HDM.n - 1].ex = { t: R.t * 2.4, mood: 1, run: 1 }; }
          for (k = R.i; k < Math.min(R.n, R.i + 2); k++){ c = advPos(R, this.at(S, k) - 13, 0, 1.22); igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); igRZ(Math.PI / 2); igCyl(0, 0, 0, 0.5, 5.6, 0.5, [0.5, 0.33, 0.2]); igPop();
            for (j = 0; j < 3; j++){ var good = k === R.i && R.q && R.q.good === j && (advTries(R) >= 2 || !!R.hint); c = advPos(R, this.at(S, k), ADV_U[j], 1); igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); [-1.1, 1.1].forEach(function(x){ igCube(x, 1.5, 0, 0.36, 3, 0.5, [0.78, 0.68, 0.48]); }); igCube(0, 3.1, 0, 2.6, 0.45, 0.6, [0.86, 0.74, 0.5], R.pick === j && k === R.i ? 0.4 : 0); igPop(); if (k === R.i && R.q) advSign('d' + j, R.q.opts[j], c.x, c.y + 3.95, c.z, c.yaw, 0, 2.15, 1.15, good ? '#ffe36b' : '#fff3d6', '#0A1A5C'); } } } }
  };
  function mathsAns(q){ var s = String(q.show), a = String(q.num); if (q.fix) return String(q.fix); if (/\?/.test(s) && !/^[^a-z]*$/i.test(s)) return a; return /\?/.test(s) ? s.replace('?', a) : s.length < 16 ? s + ' = ' + a : a; }
  function advSplash(R){ var c = advPos(R, R.s, R.u, 0.1), k; isleSfx('', [[700, 200, 0.25, 'sine', 0.05], [300, 90, 0.3, 'triangle', 0.05, 0.05]]); for (k = 0; k < 18; k++) R.fx.push({ x: c.x, y: 0.1, z: c.z, vx: (Math.random() - 0.5) * 5, vy: 3 + Math.random() * 4, vz: (Math.random() - 0.5) * 5, l: 0.8, s: 0.2, c: R.T.sea ? [1, 0.5, 0.1] : [0.75, 0.92, 1] }); }
  function advBoom(R, S, them){ var c = advPos(R, S.a + 15.6, them ? 3.6 : -3.6, 4), k; isleSfx('pop'); isleSfx('boom'); for (k = 0; k < 60; k++) R.fx.push({ x: c.x, y: c.y, z: c.z, vx: (Math.random() - 0.5) * 13, vy: Math.random() * 9, vz: (Math.random() - 0.5) * 13, l: 1 + Math.random() * 0.8, s: 0.24, c: cpick([[1, 0.8, 0.2], [0.3, 0.75, 1], [1, 0.4, 0.6], [0.45, 0.95, 0.5], [0.75, 0.5, 1]]) }); if (!them) jingle(true); }
  function advPad(x, y, z, r, n, gold){ igPush(); igT(x, y, z); igRY(n * 1.7); igCyl(0, 0, 0, r * 2, 0.16, r * 2, gold ? [1, 0.85, 0.2] : [0.2, 0.62, 0.28], gold ? 0.5 : 0); igCyl(0, 0.06, 0, r * 1.8, 0.12, r * 1.8, gold ? [1, 0.93, 0.45] : [0.34, 0.76, 0.34], gold ? 0.4 : 0); if (n % 3 === 0){ igSph(r * 0.72, 0.26, 0, 0.42, 0.34, 0.42, [1, 0.6, 0.8]); igSph(r * 0.72, 0.4, 0, 0.2, 0.2, 0.2, [1, 0.88, 0.4]); } igPop(); }

  /* ---------- the hero on the trail: the same hero or giant, a size that fits the path ---------- */
  function advTall(R){ var L = growForm(R.p); return L ? 2.15 + L.l * 0.11 : 1.75; }
  function advHero(R, c, o){
    var p = R.p, L = growForm(p), k, s, ht, acc = (wornOn(p) || []).slice(), an, t, sp = o.v || 0; if (o.acc) acc = acc.filter(function(q){ var I = SHOP_BY[q]; return !I || !/^(head|ears|eyes|clip)$/.test(I[2]); }).concat([o.acc]);
    if (L && hdReady(k = giantName(L, shopOn(p).dye))){ ht = o.small ? Math.min(o.small, advTall(R)) : advTall(R); s = ht / 2; hdModel(k, c.x, c.y - (o.sit ? 0.25 * s : 0) - (o.hang ? ht - 1.9 : 0), c.z, o.yaw, s, '', 0, null, null, sp, o.tr); HDM.list[HDM.n - 1].ex = { k: L.k, acc: acc, u: L.u, ph: (R.rs || 0) * 2.9 / Math.pow(ht, 0.75), sw: Math.min(1, sp / 3), up: o.up || o.hang ? 1 : 0, air: !!o.air, roar: 0, time: IS.t, sit: o.sit ? 1 : 0, hold: o.sit || o.pull ? 1 : 0 }; return; }
    an = o.up || o.hang ? 'Victory' : o.air ? 'Jump' : sp > 0.6 ? 'Run' : 'Idle'; t = an === 'Jump' ? 0.35 : an === 'Run' ? (R.rs || 0) / 6 : o.hang ? 0.45 : IS.t; if (!hdModel(heroOf(p.id), c.x, c.y - (o.sit ? 0.35 : 0), c.z, o.yaw, 1.03, an, t, null, acc.length ? acc : null, sp, o.tr)) mineKid(p, c.x, c.y, c.z, o.yaw, !!o.up);
  }
  function advDraw(){
    var R = IS.ridePlay, S = advSec(R), k = advKind(R), c = R.at || (R.at = advPos(R, R.s, R.u, R.y)), H = R.hop, t = R.t, o, q, n; ADV_USED = {};
    /* the parts in sight: this one, the one just done and the next */
    if (R.m === 'do' || R.m === 'win' || (R.pre && /^(tiles|lily|monkey|mole|boss|boat|goal|ducks)$/.test(k))) ADVK[k].draw(R, S); else advPreview(R, S);
    if (R.sec > 0 && R.m === 'walk') advPrev(R, R.S[R.sec - 1]);
    if (R.m === 'do' && R.S[R.sec + 1] && S.b - R.s < 40) advPreview(R, R.S[R.sec + 1]);
    [S, R.S[R.sec + 1]].forEach(function(Q){ if (Q && (Q !== S || R.m === 'walk')) Q.coins.forEach(function(g, i){ if (g[2]) return; q = advPos(R, g[0], g[1], 1.75 + Math.sin(t * 3 + i) * 0.1); igPush(); igT(q.x, q.y, q.z); igRY(t * 3 + i); igRZ(Math.PI / 2); igCyl(0, 0, 0, 0.72, 0.13, 0.72, [1, 0.78, 0.15], 0.22); igPop(); }); });
    advBitsDraw(R, S); if (R.S[R.sec + 1] && S.b - R.s < 45) advBitsDraw(R, R.S[R.sec + 1]);
    advGate(R, S);
    if (R.m === 'win'){ q = R.box; n = Math.min(1, R.wt * 1.4); igPush(); igT(q.x, q.y, q.z); igRY(q.yaw); igCube(0, 0.6, 0, 2.3, 1.2, 1.5, [0.55, 0.34, 0.18]); [-0.8, 0.8].forEach(function(x){ igCube(x, 0.62, 0, 0.2, 1.26, 1.56, [1, 0.8, 0.25]); }); igPush(); igT(0, 1.2, 0.72); igRX(n * 1.7); igCube(0, 0.22, -0.72, 2.3, 0.46, 1.5, [0.62, 0.4, 0.22]); igPop(); if (n > 0.4){ igSph(0, 1.3, 0, 1.9, 0.9, 1.1, [1, 0.82, 0.2], 0.55); for (n = 0; n < 3; n++) if (n < R.stars) isleStar((n - 1) * 1.5, 3.3 + Math.sin(t * 2 + n) * 0.12 + (n === 1 ? 0.5 : 0), 0, 0.62, t * 1.4, [1, 0.86, 0.2], 0.6); } igPop(); }
    /* the hero */
    o = { yaw: c.yaw + (R.m === 'walk' || ADVK[k].next || k === 'boss' ? (R.face || 0) : 0), v: R.m === 'walk' || R.run || (R.m === 'do' && (ADVK[k].next || k === 'boss') && !R.air) ? (H ? 7 : R.v) : 0, up: R.cheer > t && !H ? 1 : 0, air: !!H || !!R.air || R.y > 1.06, acc: R.m === 'do' ? ADVK[k].acc : null };
    if (R.m === 'do' && /^(tiles|lily|balloon)$/.test(k)) o.small = 1.85;      /* a big giant would stand in front of the answers */
    if (R.m === 'do'){
      if (k === 'monkey' && R.hang){ o.hang = true; o.air = false; o.up = 0; if (H) o.tr = { rx: Math.sin(H.t / H.d * Math.PI * 2) * 0.5, h: 1.6 }; }
      if (k === 'balloon' || k === 'train' || k === 'car'){ o.air = false; o.v = 0; } if (k === 'car'){ o.sit = true; o.up = 0; c = advPos(R, R.s - 0.35, R.u + 0.33, 1.78 - 0.55); if (R.spin > t) o.yaw += (t - R.spin0) * 11; }
      if (k === 'mole' && R.run && H && !R.up){ o.air = false; } if (R.up) o.tr = { rx: (t - R.up.t) * 9, h: 0.9 };
      if (k === 'boss' && R.T.boss === 'tug' && !H) o.pull = 1; if (k === 'boulder'){ o.v = t < R.go ? 0 : R.v; o.air = R.y > 1.06; o.up = 0; if (R.trip > t) o.tr = { rx: 0.7, h: 0 }; }
    }
    if (R.m === 'do' && !R.hop && ADVK[k].hero){ ADVK[k].hero(R, o); c = advPos(R, R.s, R.u, R.y + (o.dy || 0)); } if (k === 'smash' && R.m === 'do' && !R.hop){ o.v = R.v; o.yaw = c.yaw + (R.face || 0); }
    if (R.m === 'win') o.yaw += Math.PI;
    if (R.y > -1.2 && !(R.dark && R.fade > 0.7)) advHero(R, c, o);
    R.fx.forEach(function(f){ var z = f.s * Math.min(1, f.l * 2.4); igCube(f.x, f.y, f.z, z, z, z, f.c, 0.6); });
  }
  /* a part you haven't got to yet, or have just done, seen from the path: enough to look forward to */
  function advPreview(R, S){ var k = S.k === 'boss' && R.T.boss === 'boulder' ? 'boulder' : S.k, c, j, n, K = ADVK[k];
    if (k === 'tiles') for (n = 0; n < 7; n++) for (j = 0; j < 3; j++){ c = advPos(R, K.row(S, n), ADV_U[j], 0.42); igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); igCube(0, 0, 0, 2, 0.5, 2.1, [0.42, 0.62, 0.95]); igCube(0, 0.24, 0, 1.76, 0.1, 1.86, [0.6, 0.78, 1]); igPop(); }
    else if (k === 'lily') for (n = 0; n < 4; n++){ if (n){ c = advPos(R, K.at(S, n) - 0.3, 0, 0.36); advPad(c.x, c.y, c.z, 1.5, n); } for (j = 0; j < 3; j++){ c = advPos(R, K.at(S, n) + 2.8, ADV_U[j] * 1.1, 0.3); advPad(c.x, c.y, c.z, 1.18, n * 3 + j); } }
    else if (k === 'monkey') for (n = 0; n < 4; n++){ c = advPos(R, K.at(S, n), 0, 0); hdModel('av:vines', c.x, 0, c.z, c.yaw, 1, '', 0); }
    else if (k === 'mole') for (n = 0; n < 3; n++){ c = advPos(R, K.at(S, n), 0, 1); hdModel('av:hill', c.x, 0.95, c.z, c.yaw, 1, '', 0); }
    else if (k === 'balloon'){ c = advPos(R, S.a + 0.6, 0, 0.95); hdModel('av:balloon', c.x, c.y, c.z, c.yaw, 1, '', 0); }
    else if (k === 'train'){ c = advPos(R, S.a + 11, 0, 1.06); hdModel('av:loco', c.x, c.y, c.z, c.yaw, 1, '', 0); }
    else if (k === 'car'){ c = advPos(R, S.a + 2.6, 0, 1.05); hdModel('rv:' + ['zip', 'bolt', 'comet'][R.L % 3], c.x, c.y, c.z, c.yaw, 0.86, '', 0); HDM.list[HDM.n - 1].ex = {}; }
    else if (/^(write|lang|dash|boat|goal|ducks)$/.test(k)){ n = [R.q, R.m]; R.q = null; R.m = 'walk'; try { K.draw(R, S); } finally { R.q = n[0]; R.m = n[1]; } }      /* always hand the question back, whatever happens in here */
    else if (k === 'boss' || k === 'boulder'){ c = advPos(R, S.a + 16.5, 0, 1.3); if (k === 'boss'){ igCyl(c.x, 1.12, c.z, 11, 0.36, 6, [0.86, 0.34, 0.4]); } hdModel('av:v-' + R.T.v, c.x, c.y, c.z, c.yaw + Math.PI, 1.18, '', 0); HDM.list[HDM.n - 1].ex = { t: R.t, mood: 0 }; } }
  function advPrev(R, S){ var c, n; if (R.s - S.b > 30) return; if (S.k === 'monkey') for (n = 0; n < 4; n++){ c = advPos(R, ADVK.monkey.at(S, n), 0, 0); hdModel('av:vines', c.x, 0, c.z, c.yaw, 1, '', 0); } else if (S.k === 'mole'){ c = advPos(R, ADVK.mole.at(S, 2), 0, 1); hdModel('av:hill', c.x, 0.95, c.z, c.yaw, 1, '', 0); } else if (S.k === 'balloon'){ c = advPos(R, S.b - 0.4, 3.4, 0.95); hdModel('av:balloon', c.x + 0, c.y, c.z, c.yaw, 1, '', 0); } }
  /* an arch over the path at the start of each part, with its picture on it; and the finish */
  function advGate(R, S){ if (R.m !== 'walk') return; var c = advPos(R, S.a - 7, 0, 1), b = S.k === 'boss', col = b ? [0.9, 0.2, 0.25] : [0.16, 0.36, 0.95]; igPush(); igT(c.x, c.y, c.z); igRY(c.yaw); [-3.35, 3.35].forEach(function(x){ igCyl(x, 2.1, 0, 0.42, 4.2, 0.42, [0.98, 0.98, 0.98]); igSph(x, 4.35, 0, 0.62, 0.62, 0.62, [1, 0.82, 0.2], 0.2); [0.9, 2.1, 3.3].forEach(function(y){ igCyl(x, y, 0, 0.46, 0.45, 0.46, col); }); }); igPop(); }
  function advCam(dt){
    var R = IS.ridePlay, k = R.m === 'do' ? advKind(R) : '', big = advTall(R) / 1.75, D = 7.4, H = 3.5, A = 5, lookY = 1.35, C = IS.cam, asp = IG.w / IG.h, e, l, near = R.m === 'walk' && advSec(R).a - R.s < 7.5 && /^(tiles|lily)$/.test(advKind(R)), y0 = Math.max(0.6, R.hop && R.y < 0.5 ? 0.6 : R.y), m, ss = R.s, uu = R.u * 0.45, kk = dt <= 0 ? 1 : Math.min(1, dt * 4.6);
    if (near) k = advKind(R);      /* rise up early, so the numbers can be read before the water */
    if (k === 'tiles'){ D = 6.6; H = 7.5; A = 5.6; lookY = -0.6; y0 = 1; uu = R.u * 0.3; } else if (k === 'lily'){ D = 7; H = 5.6; A = 5.6; lookY = 0.1; y0 = 1; uu = R.u * 0.3; } else if (k === 'monkey'){ D = 8; H = 1.5; A = 6; lookY = 1.8; y0 = R.i > 0 || R.hop ? 2.4 : 1.5; uu = R.u * 0.3;      /* under the leafy beam, so the next swing's answers are in clear view */ } else if (k === 'mole'){ D = 7.4; H = 4.6; A = 7; lookY = 0.7; y0 = 1; } else if (k === 'balloon'){ D = 10.5; H = 3.4; A = 6; lookY = 2.1; } else if (k === 'train'){ D = 9.4; H = 5; A = 6.5; lookY = 1; } else if (k === 'car'){ D = 8.6; H = 3.7; A = 8; lookY = 1.5; } else if (k === 'write' || k === 'lang'){ D = 5.6; H = 2.6; A = 5; lookY = 1.6; }
    else if (k === 'boss' || R.m === 'win'){ m = advSec(R).a; if (R.m === 'win'){ m = advSec(R).b; ss = m - 10.5; D = 5.4; H = 3.3; A = 9; lookY = 1.6; uu = 0; y0 = 1; } else { ss = m + 4; uu = 0; D = 7; H = 4.4; A = 11; lookY = 1.7; y0 = 1; } } else if (k === 'boulder'){ ss = R.s + 9.5; D = 0; H = 4.3; A = -8; lookY = 1.5; y0 = 1; }
    if (R.m === 'do' && ADVK[k].cam){ m = ADVK[k].cam(R); D = m.D; H = m.H; A = m.A; lookY = m.lookY; y0 = m.y0; uu = m.uu; if (m.ss != null) ss = m.ss; }
    if (k !== 'boulder'){ D *= 0.72 + big * 0.28; H *= 0.75 + big * 0.25; } if (asp < 1.2){ m = 1.2 / Math.max(0.45, asp); if (k === 'monkey') m = Math.min(m, 1.4); D *= m; H *= 0.7 + m * 0.4; }
    if (k === 'boulder' && R.t > R.go - 0.6){ D = 7.6 * (asp < 1.2 ? 1.4 : 1); H = 4; A = 8; lookY = 1.6; ss = R.s; }      /* first you see the rock coming, then you run */
    if (k === 'mole' && R.i > 0) D = Math.min(D, Math.max(2.5, ss - ADVK.mole.at(advSec(R), R.i - 1) - 5.4));      /* never inside the hill behind */
    e = advPos(R, ss - D, uu, y0 + H); l = advPos(R, ss + A, uu * 0.6, y0 + lookY);
    if (!C || !C.adv){ C = IS.cam = { x: l.x, y: l.y, z: l.z, d: 8, adv: true, e: [e.x, e.y, e.z] }; kk = 1; }
    C.x += (l.x - C.x) * kk; C.y += (l.y - C.y) * kk; C.z += (l.z - C.z) * kk; C.e[0] += (e.x - C.e[0]) * kk; C.e[1] += (e.y - C.e[1]) * kk; C.e[2] += (e.z - C.e[2]) * kk;
    IS.lookUp = 0; IG.fx = R.at ? R.at.x : C.x; IG.fz = R.at ? R.at.z : C.z; IG.eye[0] = C.e[0]; IG.eye[1] = C.e[1]; IG.eye[2] = C.e[2]; IG.yawNow = Math.atan2(C.e[0] - C.x, C.e[2] - C.z);
    igLook(IG.V, C.e[0], C.e[1], C.e[2], C.x, C.y, C.z); igPersp(IG.P, IFOV, asp, 0.3, 260); igMul(IG.VP, IG.P, IG.V); IS.px = IG.ch / (2 * Math.tan(IFOV / 2)) / 9;
  }
