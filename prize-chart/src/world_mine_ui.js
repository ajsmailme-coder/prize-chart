  /* ---------- the runaway mine cart (Adam, 24 Dec 2026: "a goldmine in Texas where you can sit inside the wooden box on a track and
     decide which way to turn – if you go wrong way it tips you out and you have to start again") ----------
     Every island has one, dressed to suit: a gold mine in Texas, a crystal cave, an ice slide, a jungle log flume, a lava run. Step on
     the glowing square by the cart and you're off: down through the dark, leaning left and right to grab nuggets. At every fork a sum
     (or a spelling) hangs over the track, with an answer over each way. The right one carries on; the wrong one runs out of rail and
     tips you into the hay, and it's back to the start. Get through every fork and there's treasure at the bottom. */
  var MINES = {
    texas: { name: 'Gold Mine', icon: '⛏️', car: 'cart', rock: [[0.5, 0.33, 0.21], [0.42, 0.27, 0.17], [0.58, 0.4, 0.26]], floor: [0.34, 0.23, 0.15], lamp: [1, 0.72, 0.36], gem: [1, 0.78, 0.14], cry: [[1, 0.82, 0.22], [1, 0.68, 0.1]], dark: [0.035, 0.018, 0.008], hello: 'All aboard the runaway mine cart! Pick the right way at every fork!' },
    spain: { name: 'La Mina de Oro', icon: '⛏️', car: 'cart', rock: [[0.6, 0.5, 0.38], [0.52, 0.42, 0.3], [0.68, 0.57, 0.43]], floor: [0.42, 0.33, 0.24], lamp: [1, 0.76, 0.42], gem: [1, 0.78, 0.14], cry: [[1, 0.82, 0.22], [1, 0.5, 0.2]], dark: [0.035, 0.02, 0.01], hello: '¡Vamos! Pick the right way at every fork!' },
    star: { name: 'Crystal Cave', icon: '💎', car: 'cart', rock: [[0.4, 0.37, 0.6], [0.33, 0.31, 0.52], [0.47, 0.43, 0.68]], floor: [0.26, 0.24, 0.4], lamp: [0.62, 0.85, 1], gem: [0.3, 0.9, 1], cry: [[0.35, 0.92, 1], [1, 0.42, 0.85], [0.66, 0.5, 1]], dark: [0.012, 0.012, 0.045], hello: 'Welcome to the Crystal Cave! Pick the right way at every fork!' },
    ice: { name: 'Ice Slide', icon: '🛷', car: 'sled', dim: 0.36, rock: [[0.56, 0.78, 0.98], [0.46, 0.68, 0.94], [0.68, 0.86, 1]], floor: [0.7, 0.86, 1], lamp: [0.8, 0.93, 1], gem: [0.45, 0.85, 1], cry: [[0.55, 0.9, 1], [0.85, 0.95, 1]], dark: [0.02, 0.05, 0.1], hello: 'Hold tight on the ice slide! Pick the right way at every fork!' },
    jungle: { name: 'Log Flume', icon: '🪵', car: 'log', rock: [[0.26, 0.45, 0.22], [0.34, 0.34, 0.22], [0.2, 0.38, 0.2]], floor: [0.16, 0.58, 0.72], lamp: [0.8, 1, 0.55], gem: [0.4, 1, 0.45], cry: [[0.45, 1, 0.5], [1, 0.6, 0.85]], dark: [0.008, 0.03, 0.02], wet: true, hello: 'Splish splash! Pick the right way at every fork on the log flume!' },
    volcano: { name: 'Lava Run', icon: '🌋', car: 'cart', rock: [[0.33, 0.22, 0.2], [0.26, 0.17, 0.17], [0.4, 0.26, 0.22]], floor: [0.2, 0.13, 0.12], lamp: [1, 0.5, 0.2], gem: [1, 0.6, 0.12], cry: [[1, 0.32, 0.08], [1, 0.7, 0.15]], dark: [0.05, 0.012, 0.006], lava: true, hello: 'Mind the lava! Pick the right way at every fork!' }
  };
  function mineTheme(){ return MINES[IS.island] || MINES.star; }
  /* ---- where it stands on the island: a rocky mound with a timbered tunnel mouth, the cart waiting on its rails ---- */
  function mineInit(){
    var I = ISLE, g = IS.g, out = null, r, a, x, z, C = [I.MINE.x, I.MINE.z];
    I.setWalls(function(o){ return o.t === 'pine'; }, null);      /* trees make way for it (roomClear) */
    function ok(x, z){
      var dx, dz;
      if ((IS.rooms || []).some(function(R){ return Math.abs(R.x - x) < (R.big ? 24 : 16) && Math.abs(R.z - z) < (R.big ? 26 : 18); })) return false;
      if ((I.GOLD || []).concat(I.OAKS || []).some(function(q){ return Math.abs(q[0] - x) < 9 && q[1] - z > -11 && q[1] - z < 12; })) return false;
      if ((I.GEMS || []).concat(I.NPC_HOMES || []).some(function(q){ return Math.abs(q[0] - x) < 8 && q[1] - z > -10 && q[1] - z < 10; })) return false;
      if ((g.rides || []).some(function(q){ return Math.abs(q.x - x) < 9 && Math.abs(q.z - z) < 12; }) || (I.TEACHERS || []).some(function(q){ return Math.abs(q.x - x) < 10 && Math.abs(q.z - z) < 13; })) return false;
      if (I.inArea && I.inArea(x, z, 9)) return false;
      if (Math.abs(x) < 34 && Math.abs(z) < 34) return false;
      if ([I.FORGE, I.YARD].some(function(q){ return q && Math.abs(q.x - x) < 17 && Math.abs(q.z - z) < 22; })) return false;
      for (dx = -9; dx <= 9; dx += 2) for (dz = -8; dz <= 16; dz += 2){ if (I.groundAt(x + dx, z + dz) !== 1 || I.blockedAt(g, x + dx, z + dz, 1)) return false; if (I.spain && I.spain() && (I.onRoad(x + dx, z + dz, 2) || I.onRail(x + dx, z + dz, 3))) return false; }
      return true;
    }
    for (r = 0; r < 130 && !out; r += 3) for (a = 0; a < 40; a++){ x = Math.round(C[0] + Math.sin(a / 40 * 6.283) * r); z = Math.round(C[1] + Math.cos(a / 40 * 6.283) * r); if (Math.hypot(x, z) < 118 && ok(x, z)){ out = { x: x, z: z, y: 1 }; break; } }
    IS.mineAt = out; IS.mineCool = false; I.setWalls(null, null);
  }
  function mineWalls(A){
    var M = IS.mineAt; if (!M) return; var x = M.x, z = M.z, y = M.y;
    A.push([x - 6.6, x - 1.9, z - 7.5, z + 0.6, y, y + 7]); A.push([x + 1.9, x + 6.6, z - 7.5, z + 0.6, y, y + 7]); A.push([x - 1.9, x + 1.9, z - 7.5, z - 1, y, y + 8]);
    A.push([x - 0.7, x + 0.7, z + 2.2, z + 4.1, y, y + 1.15]); A.push([x + 3.05, x + 3.35, z + 2.6, z + 2.9, y, y + 3]); A.push([x - 0.9, x + 0.9, z + 6.1, z + 6.5, y, y + 0.9]);
  }
  function minePad(){ var M = IS.mineAt; return M ? { x: M.x - 2.3, z: M.z + 4.4 } : null; }
  function mineRock(x, y, z, sx, sy, sz, c, yaw){ igRock(x, y, z, sx, sy, sz, c, yaw); }
  function mineOutside(fx, fz){
    var M = IS.mineAt, T, x, y, z, t = IS.t, wood = [0.5, 0.33, 0.19], dk = [0.36, 0.23, 0.13], k, P;
    if (!M || Math.abs(M.x - fx) > 70 || Math.abs(M.z - fz) > 70) return;
    T = mineTheme(); x = M.x; y = M.y; z = M.z;
    [[-4.3, 1.6, -1.2, 6, 6.2, 5.2, 0], [4.3, 1.7, -1.3, 6.2, 6.6, 5.4, 1], [0, 5, -3, 8.4, 5, 7.6, 2], [-3, 3.6, -4.8, 7, 7, 6.6, 1], [3.2, 3.4, -5, 7.2, 7, 6.4, 0], [-6, 0.8, 0.6, 3, 2.6, 2.6, 2], [6.1, 0.8, 0.4, 3.2, 2.8, 2.8, 0], [0, 6.6, -3.6, 5, 3.4, 5, 0], [-5.4, 0.5, 2.1, 1.5, 1.3, 1.4, 1], [5.7, 0.4, 2, 1.3, 1.1, 1.2, 2]].forEach(function(q, n){ mineRock(x + q[0], y + q[1], z + q[2], q[3], q[4], q[5], T.rock[q[6]], n * 0.9); });
    igCube(x, y + 1.55, z - 0.2, 3.4, 3.1, 1.6, [0.02, 0.015, 0.015]);      /* the dark way in */
    [-1.75, 1.75].forEach(function(s){ igCube(x + s, y + 1.6, z + 0.7, 0.36, 3.3, 0.4, wood); igCube(x + s * 0.8, y + 2.95, z + 0.72, 0.22, 1, 0.24, dk); }); igCube(x, y + 3.35, z + 0.72, 4.3, 0.42, 0.46, wood);
    igCube(x, y + 4.35, z + 1, 4.9, 1.35, 0.18, [0.62, 0.42, 0.24]); igCube(x, y + 4.35, z + 1.03, 4.6, 1.08, 0.18, [0.96, 0.88, 0.7]); igLabel(x, y + 4.38, z + 1.16, 1.25, 'p:' + T.icon, 'p', false, 1);
    [-1.75, 1.75].forEach(function(s, n){ igCube(x + s, y + 2.75, z + 1.05, 0.26, 0.4, 0.26, T.lamp, 0.85 + Math.sin(t * 7 + n * 2) * 0.12); igCube(x + s, y + 3, z + 1.05, 0.32, 0.08, 0.32, [0.2, 0.2, 0.22]); });
    /* rails out to a buffer, with the cart on them */
    if (T.wet) igCube(x, y + 0.05, z + 3, 2, 0.08, 6.4, T.floor, 0.1); else { for (k = 0; k < 9; k++) igCube(x, y + 0.06, z + 0.2 + k * 0.75, 1.7, 0.12, 0.28, dk); [-0.55, 0.55].forEach(function(s){ igCube(x + s, y + 0.2, z + 3.1, 0.1, 0.14, 6.6, [0.62, 0.64, 0.7]); }); }
    igCube(x, y + 0.55, z + 6.3, 1.8, 0.34, 0.34, wood); [-0.6, 0.6].forEach(function(s){ igCube(x + s, y + 0.35, z + 6.3, 0.24, 0.8, 0.24, dk); });
    mineCar(T, x, y + 0.12, z + 3.2, 0, 0, 0, 0);
    T.cry.forEach(function(c, n){ [[-4.6, 2.3], [4.9, 2.6], [-6.4, 1.9]].forEach(function(q, m){ if ((n + m) % T.cry.length) return; igPush(); igT(x + q[0], y + 0.2, z + q[1]); igRZ((m - 1) * 0.3); igCone(0, 0.5, 0, 0.42, 1.1, 0.42, c, 0.35 + Math.sin(t * 2 + n + m) * 0.12); igPop(); }); });
    igCube(x + 3.2, y + 1.4, z + 2.75, 0.18, 2.8, 0.18, wood); igCube(x + 3.2, y + 2.4, z + 2.85, 1.5, 0.95, 0.12, [0.96, 0.88, 0.7]); igLabel(x + 3.2, y + 2.42, z + 2.95, 0.85, 'p:' + { cart: '🛒', sled: '🛷', log: '🪵' }[T.car], 'p', false, 1);
    /* the glowing square to step on */
    P = minePad(); igCube(P.x, y + 0.04, P.z, 2, 0.06, 2, [1, 0.8, 0.2], 0.45 + Math.sin(t * 3.4) * 0.3); for (k = 0; k < 5; k++){ var u = (t * 0.5 + k / 5) % 1; igSph(P.x + Math.sin(k * 2.4) * 0.8, y + 0.2 + u * 2.2, P.z + Math.cos(k * 2.4) * 0.8, 0.12 * (1 - u) + 0.03, 0.12 * (1 - u) + 0.03, 0.12 * (1 - u) + 0.03, [1, 0.9, 0.45], 0.9); }
  }
  /* What you sit in. roll: tipping over. */
  function mineCar(T, x, y, z, yaw, pit, roll, spin){
    var w1 = [0.58, 0.38, 0.21], w2 = [0.48, 0.31, 0.17], iron = [0.3, 0.31, 0.36], k;
    igPush(); igT(x, y, z); igRY(yaw); if (pit) igRX(-pit); if (roll) igRZ(roll);
    if (T.car === 'sled'){
      [-0.42, 0.42].forEach(function(s){ igCube(s, 0.12, 0, 0.09, 0.12, 2, [0.75, 0.2, 0.2]); igPush(); igT(s, 0.32, 1.08); igRX(0.9); igCube(0, 0, 0, 0.09, 0.1, 0.5, [0.75, 0.2, 0.2]); igPop(); [-0.6, 0.5].forEach(function(q){ igCube(s, 0.28, q, 0.08, 0.26, 0.08, iron); }); });
      for (k = 0; k < 4; k++) igCube(-0.36 + k * 0.24, 0.44, -0.05, 0.2, 0.08, 1.7, k % 2 ? w1 : w2); igCube(0, 0.75, -0.85, 1, 0.55, 0.1, [0.85, 0.25, 0.25]); igCube(0, 0.62, 0.78, 0.9, 0.3, 0.1, [0.85, 0.25, 0.25]);
    } else if (T.car === 'log'){
      igPush(); igT(0, 0.42, 0); igRX(Math.PI / 2); igCyl(0, 0, 0, 1.3, 2.7, 1.1, [0.5, 0.34, 0.2]); igPop(); [-1.36, 1.36].forEach(function(q){ igPush(); igT(0, 0.42, q); igRX(Math.PI / 2); igCyl(0, 0, 0, 1.16, 0.04, 0.96, [0.85, 0.68, 0.45]); igPop(); }); igCube(0, 0.9, 0, 0.86, 0.24, 1.7, [0.16, 0.1, 0.06]); [-0.52, 0.52].forEach(function(s){ igCube(s, 0.92, 0, 0.2, 0.34, 1.9, [0.55, 0.38, 0.22]); });
    } else {
      igCube(0, 0.34, 0, 1.1, 0.12, 1.6, w2);
      for (k = 0; k < 3; k++){ [-0.6, 0.6].forEach(function(s){ igCube(s * (1 + k * 0.05), 0.5 + k * 0.26, 0, 0.1, 0.24, 1.72 + k * 0.05, k % 2 ? w2 : w1); }); [-0.86, 0.86].forEach(function(s){ igCube(0, 0.5 + k * 0.26, s * (1 + k * 0.03), 1.2 + k * 0.05, 0.24, 0.1, k % 2 ? w1 : w2); }); }
      [-0.68, 0.68].forEach(function(s){ [-0.55, 0.55].forEach(function(q){ igCube(s, 0.76, q, 0.06, 0.82, 0.14, iron); }); }); igCube(0, 1.13, 0.92, 1.42, 0.09, 0.12, iron); igCube(0, 1.13, -0.92, 1.42, 0.09, 0.12, iron); [-0.7, 0.7].forEach(function(s){ igCube(s, 1.13, 0, 0.12, 0.09, 1.9, iron); });
      [[-0.55, 0.52], [0.55, 0.52], [-0.55, -0.52], [0.55, -0.52]].forEach(function(q){ igPush(); igT(q[0], 0.2, q[1]); igRX(spin || 0); igRZ(Math.PI / 2); igCyl(0, 0, 0, 0.44, 0.12, 0.44, iron); igCyl(0, 0, 0, 0.16, 0.15, 0.16, [0.62, 0.64, 0.7]); igPop(); });
      igCube(0, 0.86, 1, 0.3, 0.3, 0.14, [0.25, 0.25, 0.28]); igCube(0, 0.86, 1.08, 0.2, 0.2, 0.06, [1, 0.92, 0.65], 0.95);      /* the headlamp */
    }
    igPop();
  }
  /* ---- laying the track ---- */
  function mineLay(from, n, curve, drop){
    var out = [], i, u, x = from.x, z = from.z, yaw = from.yaw, y, py = from.y;
    for (i = 1; i <= n; i++){ u = i / n; yaw += curve(u, n); x += Math.sin(yaw); z += Math.cos(yaw); y = from.y + drop(u); out.push({ x: x, y: y, z: z, yaw: yaw, pit: Math.atan(y - py) }); py = y; }
    return out;
  }
  function mBend(a){ return function(u, n){ return a / n * Math.PI / 2 * Math.sin(Math.PI * u); }; }
  function mS(a){ return function(u, n){ return a / n * Math.PI * Math.sin(2 * Math.PI * u); }; }
  function mFlat(){ return 0; }
  function mDrop(d){ return function(u){ return d * u * u * (3 - 2 * u); }; }
  function mDip(d){ return function(u){ var s = Math.sin(Math.PI * u); return -d * s * s; }; }
  function mLast(a){ return a[a.length - 1]; }
  /* What is over the track at a fork: a sum or a spelling with one right and one wrong answer, short enough to read on the move. */
  function mineQ(p, i){
    var q, k, right, wrong, all, L = qLevel(), Y = yearOf(p);
    for (k = 0; k < 60; k++){
      try { q = i % 3 === 2 ? wordsQ(p) : Y >= 5 ? currMaths(p, L > 1) : L > 0 && rint(0, 1) ? currMaths(p, L > 1) : zoneQ(Y === 2 ? cpick(['mult', 'add', 'sub']) : cpick(['add', 'sub']), p); } catch (e) { continue; }
      if (!q || q.num == null) continue;
      right = String(q.num); wrong = (q.opts || chatOpts(q)).map(String).filter(function(o){ return o !== right; });
      if (!wrong.length || right.length > 11 || String(q.show).length > 34) continue; all = wrong.filter(function(o, n, A){ return o.length <= 11 && A.indexOf(o) === n; }); wrong = cpick(wrong); if (wrong.length > 11) continue;
      if (q.pic && q.pic.length > 44) continue;
      return { show: q.show, say: q.say || q.show, right: right, wrong: wrong, all: all, word: !!q.word || i % 3 === 2, pic: q.pic || '' };
    }
    var a = rint(2, 9); return { show: a + ' + ' + a, say: 'What is ' + a + ' add ' + a + '?', right: String(2 * a), wrong: String(2 * a + 1), all: [String(2 * a + 1), String(2 * a - 2)] };
  }
  /* The sum with its answer in place, to look at after a wrong turn. */
  function mineAnswer(q){ var s = String(q.show); if (q.word && !/[=+×÷−]/.test(s)) return q.right; if (/(^|[\s=])[?_]+(?=[\s.,]|$)/.test(s) && !/[a-z]{3}/i.test(s)) return s.replace(/[?_]+/, q.right); return /\?$/.test(s) ? s + ' ' + q.right : /=\s*$/.test(s) ? s + ' ' + q.right : s + ' = ' + q.right; }
  function mineSection(from, i, R){
    var S = { main: [], q: mineQ(R.p, i), good: Math.random() < 0.5 ? 'L' : 'R', pick: '', rocks: [], frames: [], nug: [], cry: [] }, e = from, need = -Math.max(-0.9, Math.min(0.9, from.yaw - R.yaw0)), n, k, kinds = ['dip', 'drop', 's', 'bend', 'hill'], seg;
    for (k = 0; k < 2; k++){
      n = 13 + rint(0, 4); seg = k === 0 ? (i % 2 ? 'dip' : 'drop') : cpick(kinds);
      var turn = k === 0 ? need * 0.8 : (Math.random() - 0.5) * 0.7;
      S.main = S.main.concat(mineLay(e, n, seg === 's' ? mS(cpick([-0.55, 0.55])) : mBend(turn), seg === 'dip' ? mDip(2.4 + Math.random() * 1.4) : seg === 'drop' ? mDrop(-3.4 - Math.random() * 1.6) : seg === 'hill' ? mDip(-1.5) : mDrop(-0.6))); e = mLast(S.main);
    }
    S.main = S.main.concat(mineLay(e, 9, mFlat, mFlat)); e = mLast(S.main); S.at = S.main.length;
    ['L', 'R'].forEach(function(s){ var a = mineLay(e, 11, mBend(s === 'L' ? 0.72 : -0.72), mFlat), b = s === S.good ? mineLay(mLast(a), 4, mFlat, mFlat) : mineLay(mLast(a), 7, mFlat, mDrop(-0.5)); S[s] = a.concat(b); });
    S.ext = mineLay(mLast(S[S.good === 'L' ? 'R' : 'L']), 9, mFlat, mDrop(-0.75));      /* the end of the wrong way: a little cave with a soft landing */
    /* nuggets: left, middle or right, so there's something to lean for */
    var side = 0; for (k = 5; k < S.at - 11; k += 3){ if (k % 9 < 3) side = cpick([-1, 0, 1]); S.nug.push({ i: k, o: side * 0.95, got: false }); }
    return S;
  }
  /* Rocks all round the track (never on it), timber frames with lanterns, and crystals. */
  function mineDress(S, R, extra){
    var T = R.T, all = S.main.concat(S.L || [], S.R || [], extra || []), lists = [S.main, S.L || [], S.R || [], S.ext || []], see = [], eye = S.at ? S.main[Math.max(0, S.at - 8)] : null;
    /* from where you wait at a fork, nothing may stand in front of either sign */
    if (eye) ['L', 'R'].forEach(function(sd){ var g = mineSignAt(S, sd), yw = mineSignYaw(S, g); [-1.55, 0, 1.55].forEach(function(o){ [2, 3.2].forEach(function(h){ see.push([g.x + Math.cos(yw) * o, g.y + h, g.z - Math.sin(yw) * o]); }); }); });
    function hides(x, y, z, r){ return see.some(function(q){ var ax = eye.x, ay = eye.y + 2.75, az = eye.z, dx = q[0] - ax, dy = q[1] - ay, dz = q[2] - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz))), ex = ax + dx * u - x, ey = ay + dy * u - y, ez = az + dz * u - z; return ex * ex + ey * ey + ez * ez < r * r; }); }
    lists.forEach(function(list, li){ list.forEach(function(p, i){
      if ((i + li) % 2) return;
      var rx = -Math.cos(p.yaw), rz = Math.sin(p.yaw), wide = S.cave ? 2.1 : S.at && li === 0 && i > list.length - 12 ? 1.5 : S.at && li < 3 && li > 0 && i < 5 ? 1.35 : 1;      /* the tunnel opens out before a fork, so both signs can be seen */
      [-1.78, -1.12, -0.52, 0.06, 0.6, 1.18, 1.8].forEach(function(a, n){
        var r = (4.25 + Math.random() * 0.7) * wide, sc = (3.1 + Math.random() * 1.1) * (S.cave ? 1.6 : wide > 1.2 ? 1.3 : 1), sx = Math.sin(a) * r, up = 1.15 + Math.cos(a) * r * (S.cave ? 0.8 : wide > 1.2 ? 0.86 : 1), x = p.x + rx * sx, z = p.z + rz * sx, y = p.y + up, k, q, dx, dy, dz, lim = sc * 0.5 + 1.75;
        for (k = 0; k < all.length; k++){ q = all[k]; dx = x - q.x; dz = z - q.z; if (Math.abs(dx) > 6 || Math.abs(dz) > 6) continue; dy = y - (q.y + 1.5); if (dy > 0) dy = Math.max(0, dy - 0.9); else dy = Math.min(0, dy + 0.9); if (dx * dx + dy * dy + dz * dz < lim * lim) return; }
        for (k = 0; k < 8 && see.length && hides(x, y, z, sc * 0.62 + 0.15); k++){ x += rx * (sx < 0 ? -0.6 : 0.6); z += rz * (sx < 0 ? -0.6 : 0.6); y += up > 3 ? 0.5 : 0; } if (k > 7) return;
        S.rocks.push([x, y, z, sc * (0.9 + Math.random() * 0.3), sc * (0.85 + Math.random() * 0.3), sc * (0.9 + Math.random() * 0.3), T.rock[(n + i) % 3], Math.random() * 6.28]);
      });
      if (li === 3){ if (i === list.length - 1) [[-2.4, 0.6], [0, 0.4], [2.4, 0.6], [-1.6, 3], [1.5, 3], [0, 4.9], [-3.4, 2.2], [3.4, 2.2]].forEach(function(q, n){ S.rocks.push([p.x + rx * q[0] + Math.sin(p.yaw) * 1.6, p.y + q[1], p.z + rz * q[0] + Math.cos(p.yaw) * 1.6, 3.8, 3.6, 3.6, T.rock[n % 3], n]); }); return; }
      if (li === 0 && i % 9 === 4 && !S.cave && i < list.length - 9) S.frames.push(i);      /* (none just before a fork, where it would hide the signs) */
      if (Math.random() < 0.34){ var sd = Math.random() < 0.5 ? -1 : 1, o = 2.15 + Math.random() * 0.5, cx = p.x + rx * sd * o, cz = p.z + rz * sd * o, clear = all.every(function(q){ return (q.x - cx) * (q.x - cx) + (q.z - cz) * (q.z - cz) > 3.4; }); if (clear) S.cry.push([cx, p.y - 0.05, cz, 0.35 + Math.random() * 0.35, 0.9 + Math.random() * 0.9, (Math.random() - 0.5) * 0.7, cpick(T.cry)]); }
    }); });
  }
  function mineStart(p){
    var T = mineTheme(), Y = yearOf(p), R = { p: p, T: T, st: 'go', t: 0, s: 5, v: 0, i: 0, n: (Y >= 5 ? 6 : Y === 2 ? 5 : 4) + (qLevel() > 1 ? 1 : 0), lean: 0, hold: 0, got: 0, coins: 0, path: [], secs: [], yaw0: 0, fade: 1, spin: 0, tip: 0, marks: [] }, e = { x: 0, y: 0, z: 0, yaw: 0, pit: 0 }, S;
    p.vx = p.vz = 0; p.ctl.mx = p.ctl.mz = 0;
    R.path = [e].concat(mineLay(e, 15, mFlat, mFlat));
    R.home = { main: R.path.slice(), rocks: [], frames: [3], nug: [], cry: [], start: 0 }; mineDress(R.home, R); R.home.frames = [4, 12];
    R.secs = [R.home]; IS.ridePlay = R; mineAdd(R);
    $('isle').classList.add('riding'); minePaint(); isleSfx('', [[300, 90, 0.5, 'sawtooth', 0.04], [120, 60, 0.6, 'triangle', 0.07, 0.1]]); speakOk(T.hello, 'guide');
    setTimeout(function(){ if (IS && IS.ridePlay === R && R.st === 'go') mineSay(R); }, 3400);
  }
  function mineSec(R){ return R.secs[R.secs.length - 1]; }
  function mineAdd(R){ var S = mineSection(mLast(R.path), R.i, R); S.start = R.path.length; mineDress(S, R, R.path.slice(-14)); R.secs.push(S); if (R.secs.length > 4) R.secs.shift(); R.path = R.path.concat(S.main); S.fork = R.path.length - 1; R.said = false; }
  /* The way down is done: a big cave with the treasure in it. */
  function mineEndCave(R){
    var e = mLast(R.path), S = { main: mineLay(e, 26, mFlat, mDrop(-1.2)), rocks: [], frames: [], nug: [], cry: [], cave: true }; S.start = R.path.length; mineDress(S, R, R.path.slice(-10)); var k; for (k = 0; k < 26; k++){ var a = Math.random() * 6.28, r = 3.2 + Math.random() * 3.4, c = S.main[14]; S.cry.push([c.x + Math.sin(a) * r, c.y, c.z + Math.cos(a) * r, 0.4 + Math.random() * 0.4, 1.2 + Math.random() * 1.6, (Math.random() - 0.5) * 0.6, cpick(R.T.cry)]); }
    R.secs.push(S); if (R.secs.length > 4) R.secs.shift(); R.path = R.path.concat(S.main); R.stop = S.start + 11; R.treasure = S.main[17]; R.last = true;
  }
  function mineSay(R){ var S = mineSec(R); if (R.said || !S.q || R.last) return; R.said = true; speakAs(spoken(S.q.say), 'guide'); }
  function minePick(side){
    var R = IS.ridePlay, S = R && mineSec(R); if (!R || R.st !== 'go' || R.last || !S.q || S.done) return;
    if (S.pick !== side){ S.pick = side; isleSfx('', [[220, 160, 0.05, 'square', 0.05], [520, 700, 0.07, 'triangle', 0.05, 0.05]]); minePaint(); }
  }
  /* a place along the ride, s metres from the start */
  function mineAtS(R, s){ var P = R.path, i, u, a, b; s = Math.max(0, Math.min(P.length - 1.001, s)); i = Math.floor(s); u = s - i; a = P[i]; b = P[i + 1]; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, yaw: a.yaw + (b.yaw - a.yaw) * u, pit: a.pit + (b.pit - a.pit) * u }; }
  function mineStep(dt){
    var R = IS.ridePlay, S, at, want, base, K = IS.keys || {}, lean, d, k, slow;
    if (!R) return;
    R.t += dt; R.fade += ((R.out ? 1 : 0) - R.fade) * Math.min(1, dt * (R.out ? 7 : 2.4)); if (R.out && R.fade > 0.94){ mineLeave(); return; }
    S = mineSec(R);
    lean = R.hold || ((K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0)); R.lean += (lean - R.lean) * Math.min(1, dt * 7);
    if (R.st === 'go'){
      at = mineAtS(R, R.s); base = qv(6.4, 7.6, 8.8) * (yearOf(R.p) === 1 ? 0.9 : 1); want = Math.max(4.6, Math.min(15, base * (1 - Math.sin(at.pit) * 2)));
      if (R.t < 1.2) want = 0;      /* a moment to look round before it rolls */
      if (R.last){ want = Math.min(want, Math.max(0, (R.stop - R.s) * 1.1)); if (R.stop - R.s < 0.25){ mineWin(R); return; } }
      else {
        d = S.fork - R.s;
        if (!S.pick && d < 13){ want = Math.min(want, Math.max(0, (d - 0.8) * 0.85)); if (want < 0.4 && !S.wait){ S.wait = true; isleSfx('', [[1700, 1200, 0.35, 'sawtooth', 0.012]]); minePaint(); mineSay(R); } }
        if (S.pick && d < 4 && !S.done){      /* over the points */
          S.done = true; k = S.pick === S.good; R.marks.push(k); isleSfx('', [[140, 90, 0.08, 'square', 0.05], [900, 600, 0.06, 'square', 0.02, 0.05]]);
          R.path = R.path.concat(S[S.pick]); if (k){ R.i++; earn(R.p, 2, 6); R.coins += coinsFor(2); isleSfx('yes'); R.cheer = R.t + 1.4; mission(R.p, S.q.word ? 'write' : 'sums'); if (R.i >= R.n) mineEndCave(R); else mineAdd(R); setTimeout(function(){ if (IS && IS.ridePlay === R) mineSay(R); }, 1500); } else { R.bad = S; R.crash = R.path.length - 1.6; isleSfx('', [[500, 140, 0.9, 'sawtooth', 0.03]]); }
          minePaint();
        }
      }
      slow = want < R.v; R.v += (want - R.v) * Math.min(1, dt * (slow ? 3.2 : 1.3)); R.s += R.v * dt; R.spin += R.v * dt * 4.5;
      if (R.bad && R.s >= R.crash){ mineTip(R); return; }
      R.clack = (R.clack || 0) + R.v * dt; if (R.clack > 1.15 && !R.T.wet && R.T.car !== 'sled'){ R.clack = 0; isleSfx('', [[170, 110, 0.03, 'square', 0.018], [150, 100, 0.03, 'square', 0.014, 0.07]]); }
      if (R.T.wet && Math.random() < dt * R.v * 1.2) minePuff(R, at.x + (Math.random() - 0.5), at.y + 0.3, at.z, [0.8, 0.95, 1], 2.4, 0.14);
      if (at.pit < -0.2 && !R.whee && R.v > 8){ R.whee = R.t; isleSfx('', [[500, 1300, 0.7, 'sine', 0.035]]); } if (at.pit > -0.05 && R.whee && R.t - R.whee > 1.5) R.whee = 0;
      R.secs.forEach(function(Q){ Q.nug.forEach(function(q){ if (q.got || Math.abs(Q.start + q.i - R.s) > 0.7) return; if (Math.abs(R.lean * 0.95 - q.o) < 0.62){ q.got = true; R.got++; var a = Q.main[q.i]; minePuff(R, a.x, a.y + 1.5, a.z, R.T.gem, 3, 0.12); minePuff(R, a.x, a.y + 1.5, a.z, [1, 1, 0.8], 2.5, 0.08); isleSfx('', [[880 + (R.got % 8) * 110, 1320 + (R.got % 8) * 150, 0.09, 'triangle', 0.05]]); var e = $('mine-got'); if (e) e.textContent = '✨ ' + R.got; } }); });
    } else if (R.st === 'tip'){ R.tip += dt; if (R.tip > 1.05 && !R.thud){ R.thud = true; isleSfx('', [[200, 50, 0.25, 'square', 0.09], [90, 40, 0.4, 'triangle', 0.1, 0.05]]); isleShakeHd(); for (k = 0; k < 16; k++) minePuff(R, R.land[0] + (Math.random() - 0.5) * 2, R.land[1] + 0.6, R.land[2] + (Math.random() - 0.5) * 2, [1, 0.85, 0.35], 3.4, 0.18); }
      if (R.tip > 2.1 && !R.panel){ R.panel = 'tip'; minePaint(); } }
    else if (R.st === 'win'){ R.wt += dt; if (R.wt > 0.3 && R.wt - (R.fw || 0) > 0.45 && R.wt < 5){ R.fw = R.wt; var c = R.treasure; minePuff(R, c.x + (Math.random() - 0.5) * 5, c.y + 1.4 + Math.random() * 2, c.z + (Math.random() - 0.5) * 3, cpick(CONF), 4.5, 0.18, 14); } if (R.wt > 1.6 && !R.panel){ R.panel = 'win'; minePaint(); } }
    /* sparks and splashes */
    for (k = (R.fx || []).length - 1; k >= 0; k--){ var f = R.fx[k]; f.l -= dt; if (f.l <= 0){ R.fx.splice(k, 1); continue; } f.vy -= 9 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; }
  }
  function isleShakeHd(){ isleShake(); var c = $('isle-hd'); if (c && !still()){ c.classList.remove('ishk'); void c.offsetWidth; c.classList.add('ishk'); } }
  function minePuff(R, x, y, z, c, up, s, n){ var k; R.fx = R.fx || []; for (k = 0; k < (n || 5) && R.fx.length < 150; k++){ var a = Math.random() * 6.28, v = 0.6 + Math.random() * 2; R.fx.push({ x: x, y: y, z: z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (0.4 + Math.random() * 0.8), l: 0.5 + Math.random() * 0.5, s: s, c: c }); } }
  function mineTip(R){
    var at = mineAtS(R, R.s), f = [Math.sin(at.yaw), Math.cos(at.yaw)]; R.st = 'tip'; R.tip = 0; R.v = 0; R.crashAt = at; R.land = [at.x + f[0] * 4.6, at.y - 0.7, at.z + f[1] * 4.6];
    isleSfx('hurt'); isleSfx('', [[700, 200, 0.7, 'sine', 0.06], [260, 80, 0.2, 'square', 0.06]]); minePaint();
    setTimeout(function(){ if (IS && IS.ridePlay === R) speakAs('Whoops! ' + spoken(R.bad.q.word ? 'The right one was ' + R.bad.q.right : String(R.bad.q.say).replace(/^What is /, '').replace(/\?$/, '') + ' is ' + R.bad.q.right) + '. Have another go!', 'guide'); }, 1700);
  }
  function mineWin(R){
    var c = R.n * 2 + 10 + Math.floor(R.got / 4); R.st = 'win'; R.wt = 0; R.v = 0; R.coins += coinsFor(c); earn(R.p, c, 40); growTask(R.p, 'mine'); jingle(true); isleSfx('boom'); minePaint();
    setTimeout(function(){ if (IS && IS.ridePlay === R) speakAs('You found the treasure! Every turn was right! Amazing!', 'guide'); }, 900);
  }
  function mineAgain(){ var R = IS.ridePlay; if (!R) return; IS.ridePlay = null; mineStart(R.p); }
  function mineOut(){ var R = IS.ridePlay; if (R) R.out = true; }
  function mineLeave(){
    var R = IS.ridePlay, el = $('isle-mine'), P = minePad(); if (!R) return; IS.ridePlay = null; IS.mineCool = true; if (el) el.remove(); $('isle').classList.remove('riding');
    if (P){ R.p.x = P.x; R.p.z = P.z + 1.9; R.p.yaw = 0; R.p.y = ISLE.groundAt(R.p.x, R.p.z); } IS.cam = null; IS.yaw = 0; IS.pitch = null; if (HD) hdMineOff(); HD && (HD.fade = 0); IS.quiet = IS.t + 20;
  }
  /* Stepping on the glowing square starts the ride; step off it before you can go again. */
  function mineNear(){
    var p = skyFocus(), P = minePad(), d; if (!P || !p || !p.local) return; d = Math.max(Math.abs(p.x - P.x), Math.abs(p.z - P.z)); if (d > 2.2) IS.mineCool = false;
    if (IS.ridePlay || IS.mineCool || d > 1.05 || p.dead > 0 || p.ride >= 0 || !p.ground || p.act || IS.chat || IS.qq || IS.inside || IS.zooUI || IS.title || IS.shopUI || IS.mapUI) return;
    mineStart(p);
  }
  /* ---- the words and buttons on top ---- */
  function minePaint(){
    var R = IS.ridePlay, el = $('isle-mine'), S = R && mineSec(R), root = $('isle'), kids = [];
    if (!R || !root) return;
    if (!el){
      el = h('div', { class: 'imine', id: 'isle-mine' });
      /* leaning: hold a finger on either side of the screen */
      var lean = function(ev){ var r = el.getBoundingClientRect(); if (IS && IS.ridePlay) IS.ridePlay.hold = ev.clientX - r.left > r.width / 2 ? 1 : -1; };
      el.addEventListener('pointerdown', function(ev){ var b = ev.target.closest && ev.target.closest('[data-m]'); if (b){ ev.preventDefault(); mineDo(b.getAttribute('data-m')); return; } if (ev.target.closest('[data-act]')) return; el._p = ev.pointerId; lean(ev); ev.preventDefault(); });
      el.addEventListener('pointermove', function(ev){ if (el._p === ev.pointerId) lean(ev); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(n){ el.addEventListener(n, function(ev){ if (el._p === ev.pointerId){ el._p = null; if (IS && IS.ridePlay) IS.ridePlay.hold = 0; } }); });
      root.appendChild(el);
    }
    el.textContent = '';
    kids.push(h('div', { class: 'imh' }, h('button', { type: 'button', class: 'imx', 'data-m': 'out', 'aria-label': 'Get out', text: '×' }), h('span', { class: 'imd', 'aria-label': R.i + ' of ' + R.n }, Array.apply(null, Array(R.n)).map(function(_, k){ return h('i', { class: k < R.i ? 'r' : k === R.i && !R.last ? 'now' : '' }); }), h('b', { text: '🏆' })), h('span', { class: 'img', id: 'mine-got', text: '✨ ' + R.got })));
    if (R.panel === 'tip'){ kids.push(h('div', { class: 'imp', id: 'mine-panel' }, h('p', { class: 'imb', text: '🙃' }), h('p', { class: 'imq2', text: mineAnswer(R.bad.q) }), h('div', { class: 'imr' }, h('button', { type: 'button', class: 'imgo', id: 'mine-again', 'data-m': 'again', text: '🔁 Again!' }), h('button', { type: 'button', class: 'imgo out', id: 'mine-out', 'data-m': 'out', text: '🚪' })))); }
    else if (R.panel === 'win'){ kids.push(h('div', { class: 'imp', id: 'mine-panel' }, h('p', { class: 'imb', text: '🏆' }), h('p', { class: 'imq2', text: '+' + R.coins + ' 🪙' }), h('div', { class: 'imr' }, h('button', { type: 'button', class: 'imgo', id: 'mine-again', 'data-m': 'again', text: '🔁 Again!' }), h('button', { type: 'button', class: 'imgo out', id: 'mine-out', 'data-m': 'out', text: '🚪' })))); }
    else if (R.st === 'go' && !R.last && S.q && !S.done){
      var L = S.good === 'L' ? S.q.right : S.q.wrong, Q = S.good === 'R' ? S.q.right : S.q.wrong;
      kids.push(h('p', { class: 'imq' + (String(S.q.show).length > 18 ? ' long' : ''), id: 'mine-q' }, S.q.pic ? h('span', { class: 'impic', text: S.q.pic }) : null, h('span', { text: S.q.show }), earBtn(S.q)));
      kids.push(h('div', { class: 'ims' + (S.wait && !S.pick ? ' wait' : '') }, h('button', { type: 'button', id: 'mine-L', 'data-m': 'L', 'aria-pressed': String(S.pick === 'L') }, h('i', { text: '⬅' }), h('b', { text: L })), h('button', { type: 'button', id: 'mine-R', 'data-m': 'R', 'aria-pressed': String(S.pick === 'R') }, h('b', { text: Q }), h('i', { text: '➡' }))));
    }
    add(el, kids);
  }
  function mineDo(v){ if (!IS || !IS.ridePlay) return; if (v === 'L' || v === 'R') minePick(v); else if (v === 'again'){ if (IS.ridePlay.panel) mineAgain(); } else if (v === 'out') mineOut(); }
  /* ---- drawing it ---- */
  function mineCam(dt){
    var R = IS.ridePlay, at = mineAtS(R, R.s), back = mineAtS(R, Math.max(0.2, R.s - 4.9)), ah = mineAtS(R, R.s + 7), C = IS.cam, asp = IG.w / IG.h, k = Math.min(1, dt * 7), rx = -Math.cos(at.yaw), rz = Math.sin(at.yaw), ey, lk;
    ey = [back.x + rx * R.lean * 0.35, back.y + 2.75, back.z + rz * R.lean * 0.35]; lk = [ah.x + rx * R.lean * 0.3, ah.y + 1.25, ah.z + rz * R.lean * 0.3];
    if (R.st === 'tip'){ var u = Math.min(1, R.tip / 1.4), f = [Math.sin(R.crashAt.yaw), Math.cos(R.crashAt.yaw)]; lk = [R.land[0], R.land[1] + 0.9 + (1 - u) * 0.8, R.land[2]]; ey = [R.crashAt.x - f[0] * (3.6 - u * 1.6) + rx * u * 0.7, R.crashAt.y + 2.7, R.crashAt.z - f[1] * (3.6 - u * 1.6) + rz * u * 0.7]; }
    if (R.st === 'win'){ lk = [R.treasure.x, R.treasure.y + 1.6, R.treasure.z]; ey = [ey[0], ey[1] + 0.35, ey[2]]; }
    if (!C || !C.mine){ C = IS.cam = { x: lk[0], y: lk[1], z: lk[2], d: 8, mine: true, e: ey.slice() }; k = 1; }
    C.x += (lk[0] - C.x) * k; C.y += (lk[1] - C.y) * k; C.z += (lk[2] - C.z) * k; [0, 1, 2].forEach(function(j){ C.e[j] += (ey[j] - C.e[j]) * Math.min(1, k * 1.5); });
    IS.lookUp = 0; IG.fx = at.x; IG.fz = at.z; IG.eye[0] = C.e[0]; IG.eye[1] = C.e[1]; IG.eye[2] = C.e[2]; IG.yawNow = Math.atan2(C.e[0] - C.x, C.e[2] - C.z);
    igLook(IG.V, IG.eye[0], IG.eye[1], IG.eye[2], C.x, C.y, C.z); igPersp(IG.P, IFOV, asp, 0.3, 120); igMul(IG.VP, IG.P, IG.V); IS.px = IG.ch / (2 * Math.tan(IFOV / 2)) / 7;
    igLook(IG.V, at.x + ISUN[0] * 80, at.y + ISUN[1] * 80, at.z + ISUN[2] * 80, at.x, at.y, at.z); igOrtho(IG.P, 24, 1, 170); igMul(IG.LVP, IG.P, IG.V);
  }
  function mineTrack(T, list, from, to, broken){
    var wood = [0.42, 0.28, 0.16], steel = [0.7, 0.72, 0.8], i, p, n = list.length;
    for (i = Math.max(0, from); i < Math.min(n, to); i++){
      p = list[i]; igPush(); igT(p.x, p.y, p.z); igRY(p.yaw); igRX(-p.pit);
      if (i % 2 === 0) igCube(0, -0.42, 0, 9.4, 0.5, 2.5, T.floor, T.wet ? 0.12 : 0);
      if (T.lava && i % 2 === 0) [-3.1, 3.1].forEach(function(s){ igCube(s, -0.14, 0, 1.9, 0.1, 2.4, [1, 0.32, 0.05], 0.75 + Math.sin(IS.t * 2 + i + s) * 0.2); });
      if (T.wet){ [-1.05, 1.05].forEach(function(s){ igCube(s, 0.02, 0, 0.16, 0.34, 1.04, [0.46, 0.34, 0.22]); }); if ((i + Math.floor(IS.t * 5)) % 3 === 0) igCube(Math.sin(i * 2.3) * 0.6, -0.14, 0, 0.5, 0.03, 0.6, [0.92, 0.98, 1], 0.2, 0.7); }
      else if (T.car === 'sled'){ [-1.15, 1.15].forEach(function(s){ igCube(s, 0.02, 0, 0.5, 0.4, 1.06, [0.72, 0.88, 1]); }); igCube(0, -0.12, 0, 1.9, 0.06, 1.04, [0.92, 0.97, 1]); }
      else if (!(broken && i > n - 4)){ igCube(0, -0.08, 0, 1.75, 0.12, 0.3, wood); [-0.55, 0.55].forEach(function(s){ igCube(s, 0.06, 0, 0.1, 0.14, 1.06, steel); }); }
      else if (i % 2){ igPush(); igRY((i % 3 - 1) * 0.5); igRX(0.2); igCube(0, -0.02, 0, 1.6, 0.12, 0.3, wood); igPop(); }
      igPop();
    }
  }
  function mineDraw(){
    var R = IS.ridePlay, T = R.T, s = R.s, at = mineAtS(R, s), ex = IG.eye[0], ez = IG.eye[2], fx = Math.sin(at.yaw), fz = Math.cos(at.yaw), t = IS.t, k, S = mineSec(R);
    function seen(x, z, far){ var dx = x - ex, dz = z - ez, a = dx * fx + dz * fz; return a > -5 && a < far && dx * dx + dz * dz < far * far; }
    R.secs.forEach(function(Q){
      Q.rocks.forEach(function(r){ if (seen(r[0], r[2], 46)) igRock(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7]); });
      Q.cry.forEach(function(c, n){ if (!seen(c[0], c[2], 40)) return; igPush(); igT(c[0], c[1], c[2]); igRZ(c[5]); igCone(0, c[4] / 2, 0, c[3], c[4], c[3], c[6], 0.42 + Math.sin(t * 2.2 + n) * 0.14); igPop(); if (n % 2) igCone(c[0] + c[3] * 0.7, c[1] + c[4] * 0.26, c[2], c[3] * 0.6, c[4] * 0.55, c[3] * 0.6, c[6], 0.35); });
      mineTrack(T, Q.main, Math.floor(s - Q.start - 9), Math.ceil(s - Q.start + 46), false);
      if (Q.L && Math.abs(Q.fork - s) < 52){ mineTrack(T, Q.L, 0, 99, Q.good === 'R'); mineTrack(T, Q.R, 0, 99, Q.good === 'L'); mineHeap(T, Q, Q.good === 'L' ? Q.R : Q.L); mineSigns(Q); }
      Q.frames.forEach(function(i){ var p = Q.main[i]; if (!p || !seen(p.x, p.z, 48)) return; var w = [0.5, 0.34, 0.2]; if (T.car === 'sled') w = [0.62, 0.8, 0.95]; if (T.wet) w = [0.4, 0.32, 0.18];
        igPush(); igT(p.x, p.y, p.z); igRY(p.yaw); [-1.95, 1.95].forEach(function(q){ igCube(q, 1.6, 0, 0.32, 3.5, 0.34, w); igPush(); igT(q * 0.8, 3, 0); igRZ(q > 0 ? 0.75 : -0.75); igCube(0, 0, 0, 0.2, 1, 0.22, w); igPop(); }); igCube(0, 3.4, 0, 4.5, 0.36, 0.38, w);
        [-1.2, 1.2].forEach(function(q){ igCube(q, 3.05, 0, 0.05, 0.4, 0.05, [0.2, 0.2, 0.2]); igCube(q, 2.72, 0, 0.26, 0.36, 0.26, T.lamp, 0.95); igCube(q, 2.94, 0, 0.34, 0.07, 0.34, [0.18, 0.18, 0.2]); }); igPop(); });
      Q.nug.forEach(function(q){ if (q.got) return; var p = Q.main[q.i], rx = -Math.cos(p.yaw) * q.o, rz = Math.sin(p.yaw) * q.o; if (!seen(p.x, p.z, 38)) return; igPush(); igT(p.x + rx, p.y + 1.55 + Math.sin(t * 3 + q.i) * 0.08, p.z + rz); igRY(t * 2.6 + q.i); igRZ(0.6); igCube(0, 0, 0, 0.3, 0.3, 0.3, T.gem, 0.55); igPop(); });
    });
    if (R.treasure) mineHoard(T, R.treasure, t);
    /* the cart and whoever is in it */
    var p = R.p, acc = wornOn(p) || [], name = heroOf(p.id), lx = -Math.cos(at.yaw) * R.lean * 0.28, lz = Math.sin(at.yaw) * R.lean * 0.28, rat = R.v > 1 ? Math.sin(R.s * 5.4) * 0.018 : 0, roll = -R.lean * 0.13, pose = null, hy = at.y + (T.car === 'sled' ? 0.42 : 0.4) + rat, anim = R.cheer > R.t || R.whee || R.st === 'win' ? 'Victory' : 'Idle';
    if (R.st !== 'tip'){
      mineCar(T, at.x, at.y + 0.08 + rat, at.z, at.yaw, at.pit, roll, R.spin);
      if (!growCart(p, at.x + lx, hy, at.z + lz, at.yaw, anim === 'Victory', { rz: roll * 1.6, h: 0 }) && !(HD && NEW3D && hdModel(name, at.x + lx, hy, at.z + lz, at.yaw, 1, anim, t, pose, acc.length ? acc : null, 0, { rz: roll * 1.6, h: 0 }))) mineKid(p, at.x + lx, hy, at.z + lz, at.yaw, anim === 'Victory');
    } else {
      var u = Math.min(1, R.tip / 0.55), v = Math.min(1, R.tip / 1.05), c = R.crashAt, f2 = [Math.sin(c.yaw), Math.cos(c.yaw)], arc = Math.sin(Math.PI * v) * 2.1;
      mineCar(T, c.x + f2[0] * u * 1.1, c.y + 0.1 + Math.sin(Math.PI * u) * 0.5, c.z + f2[1] * u * 1.1, c.yaw, -0.1 - u * 0.25, u * u * 1.75, R.spin + R.tip * 14 * Math.exp(-R.tip * 1.2));
      var hx = c.x + (R.land[0] - c.x) * v, hz = c.z + (R.land[2] - c.z) * v, hy2 = c.y + 0.4 + (R.land[1] + 0.55 - c.y - 0.4) * v + arc;
      if (!growCart(p, hx, hy2, hz, c.yaw + (v >= 1 ? Math.PI : 0), v < 1, v < 1 ? { rx: v * 6.283, h: 0.9 } : null) && !(HD && NEW3D && hdModel(name, hx, hy2, hz, c.yaw + (v >= 1 ? Math.PI : 0), 1, v < 1 ? 'Jump' : 'Idle', v < 1 ? 0.4 : t, null, acc.length ? acc : null, 0, v < 1 ? { rx: v * 6.283, h: 0.9 } : { rz: 0.16 + Math.sin(t * 5) * 0.05, h: 0 }))) mineKid(p, hx, hy2, hz, c.yaw, false);
      if (v >= 1) for (k = 0; k < 4; k++) igCube(R.land[0] + Math.sin(t * 4 + k * 1.57) * 0.55, R.land[1] + 2.75, R.land[2] + Math.cos(t * 4 + k * 1.57) * 0.55, 0.16, 0.16, 0.16, [1, 0.9, 0.3], 0.9);      /* seeing stars */
    }
    (R.fx || []).forEach(function(q){ var z = q.s * Math.min(1, q.l * 2.4); igCube(q.x, q.y, q.z, z, z, z, q.c, 0.7); });
    if (R.st === 'go' && T.car !== 'sled' && !T.wet && !T.lava && s > 20 && Math.sin(t * 0.7) > 0.4) for (k = 0; k < 3; k++){ var bp = mineAtS(R, s + 14 + k * 1.7), w2 = Math.sin(t * 22 + k) * 0.7; igPush(); igT(bp.x + Math.sin(t * 2 + k * 2) * 1.2, bp.y + 3 + Math.sin(t * 3 + k) * 0.3, bp.z); igRY(bp.yaw); igSph(0, 0, 0, 0.18, 0.2, 0.28, [0.2, 0.15, 0.2]); [-1, 1].forEach(function(sd){ igCone(sd * 0.06, 0.13, 0.03, 0.06, 0.12, 0.04, [0.2, 0.15, 0.2]); igSph(sd * 0.045, 0.03, -0.14, 0.035, 0.035, 0.03, [1, 0.8, 0.2], 0.8); igPush(); igRZ(sd * w2); igCube(sd * 0.19, 0, 0, 0.26, 0.03, 0.3, [0.25, 0.18, 0.24]); igT(sd * 0.32, 0, 0); igRZ(-sd * w2 * 1.5); igCube(sd * 0.13, 0, 0.02, 0.28, 0.03, 0.2, [0.2, 0.14, 0.2]); igPop(); }); igPop(); }      /* bats */
    void S;
  }
  /* What they land in: a soft heap (hay, snow, or a splash pool). */
  function mineHeap(T, Q, list){
    var e = mLast(list), f = [Math.sin(e.yaw), Math.cos(e.yaw)], x = e.x + f[0] * 3, z = e.z + f[1] * 3, y = e.y - 0.75, c = T.wet ? [0.3, 0.7, 0.9] : T.car === 'sled' ? [0.95, 0.98, 1] : [0.93, 0.76, 0.32], k;
    igSph(x, y, z, 4.6, 1.5, 4.2, c); igSph(x - 0.9, y + 0.25, z + 0.5, 2.4, 1.3, 2.2, c); igSph(x + 1, y + 0.2, z - 0.4, 2.2, 1.2, 2.4, [c[0] * 0.94, c[1] * 0.94, c[2] * 0.94]);
    if (!T.wet && T.car !== 'sled') for (k = 0; k < 12; k++){ igPush(); igT(x + Math.sin(k * 2.4) * (0.6 + k * 0.12), y + 0.72 - k * 0.03, z + Math.cos(k * 2.4) * (0.6 + k * 0.12)); igRY(k * 1.3); igRZ(0.3 + (k % 3) * 0.25); igCube(0, 0, 0, 0.9, 0.05, 0.05, [1, 0.88, 0.45]); igPop(); }
  }
  /* The gold at the bottom: a great heap of coins with an open chest and a crown on top. */
  function mineHoard(T, c, t){
    var g = [1, 0.78, 0.18], k; igSph(c.x, c.y - 0.2, c.z, 7, 2.8, 5.4, [0.86, 0.6, 0.12]); igSph(c.x - 1.8, c.y, c.z + 0.6, 3.6, 2.4, 3.2, [0.9, 0.64, 0.13]); igSph(c.x + 1.9, c.y - 0.1, c.z + 0.3, 3.4, 2.2, 3, [0.82, 0.56, 0.1]);
    for (k = 0; k < 70; k++){ var a = k * 2.399, r = 0.5 + Math.sqrt(k) * 0.42, h1 = c.y + 1.28 - r * r * 0.085; igPush(); igT(c.x + Math.sin(a) * r, h1, c.z + Math.cos(a) * r * 0.8 - 0.2); igRX(1.2 + Math.sin(k) * 0.5); igRZ(k); igCyl(0, 0, 0, 0.44, 0.08, 0.44, k % 3 ? g : [1, 0.88, 0.4], Math.sin(t * 2.4 + k * 1.7) > 0.86 ? 0.8 : 0.08); igPop(); }
    igCube(c.x, c.y + 1.7, c.z, 1.9, 0.9, 1.2, [0.5, 0.31, 0.16]); igCube(c.x, c.y + 2.16, c.z, 1.98, 0.12, 1.28, g, 0.2); igPush(); igT(c.x, c.y + 2.2, c.z + 0.6); igRX(1.1); igCube(0, 0.42, -0.05, 1.9, 0.84, 0.2, [0.55, 0.35, 0.18]); igPop(); igSph(c.x, c.y + 2.2, c.z, 1.6, 0.6, 0.9, [1, 0.86, 0.35], 0.75);
    T.cry.concat([[1, 0.3, 0.4], [0.3, 0.8, 1]]).forEach(function(q, n){ igPush(); igT(c.x - 1.4 + n * 0.8, c.y + 1.5 + (n % 2) * 0.2, c.z - 0.9); igRY(t + n); igRZ(0.6); igCube(0, 0, 0, 0.34, 0.34, 0.34, q, 0.6); igPop(); });
  }
  function mineSignAt(Q, sd){ var p = Q[sd][9], o = Q[sd === 'L' ? 'R' : 'L'][9], k = 0.11; return { x: p.x + (o.x - p.x) * k, y: p.y, z: p.z + (o.z - p.z) * k, yaw: p.yaw }; }      /* a touch towards the middle, out of the way of the rocks */
  function mineSignYaw(Q, p){ return p.yaw * 0.45 + mLast(Q.main).yaw * 0.55; }
  function mineSigns(Q){
    var a = Q.good === 'L' ? Q.q.right : Q.q.wrong, b = Q.good === 'R' ? Q.q.right : Q.q.wrong, w = [0.5, 0.34, 0.2];
    [['L', a], ['R', b]].forEach(function(q){ var p = mineSignAt(Q, q[0]); igPush(); igT(p.x, p.y, p.z); igRY(mineSignYaw(Q, p)); [-1.7, 1.7].forEach(function(s){ igCube(s, 1.6, 0, 0.26, 3.4, 0.28, w); }); igCube(0, 3.35, 0, 3.8, 0.3, 0.32, w); igCube(0, 2.62, 0, 3.05, 1.12, 0.12, [0.62, 0.42, 0.24]); if (Q.pick === q[0]) igCube(0, 2.62, -0.02, 3.25, 1.32, 0.1, [0.2, 0.95, 0.5], 0.7); if (!(HD && NEW3D)){ igPush(); igRY(Math.PI); igLabel(0, 2.62, 0.12, 1.1, 'p:' + q[1], 'p', false, 1); igPop(); } igPop(); });
  }
  function mineKid(p, x, y, z, yaw, up){ igPush(); igT(x, y, z); igRY(yaw); igCube(0, 0.75, 0, 0.55, 0.7, 0.4, [0.2, 0.4, 0.9]); igSph(0, 1.45, 0, 0.6, 0.6, 0.6, [0.95, 0.78, 0.62]); [-1, 1].forEach(function(s){ igPush(); igT(s * 0.36, 1, 0); igRZ(s * (up ? 2.6 : 0.5)); igCube(0, -0.25, 0, 0.16, 0.55, 0.18, [0.95, 0.78, 0.62]); igPop(); }); igPop(); }
  /* ---- the new look: the lights go down, a headlamp and a lantern light the way, and the signs have real lettering ---- */
  function hdMineOn(){
    var R = IS.ridePlay, T = R.T, H = HD.T, M = HD.mine, d = T.dark, at, i, best, S, sg;
    if (!M){
      M = HD.mine = { hid: [], L: [new H.PointLight(0xffffff, 30, 26, 1.6), new H.PointLight(0xffffff, 26, 20, 1.7)], signs: [] };
      hdOutside().forEach(function(o){ if (o && o.visible){ M.hid.push(o); o.visible = false; } });
      M.L.forEach(function(l){ HD.sc.add(l); });
      for (i = 0; i < 2; i++){ var cv = document.createElement('canvas'); cv.width = 512; cv.height = 176; var tx = new H.CanvasTexture(cv); tx.colorSpace = H.SRGBColorSpace; tx.anisotropy = 4; sg = new H.Mesh(new H.PlaneGeometry(2.86, 0.98), new H.MeshBasicMaterial({ map: tx })); sg.frustumCulled = false; HD.sc.add(sg); M.signs.push({ m: sg, cv: cv, tx: tx, text: null }); }
      var base = HD_LIGHT.day, dk = {}, key; for (key in base) dk[key] = base[key]; dk.sunI = 0.16; dk.hemI = 0.32; dk.env = 0.1; dk.hor = d; dk.sky = T.lamp; dk.gnd = T.rock[1]; dk.exp = 1.05; dk.glow = 0.5; M.was = HD.lightName || 'day'; hdLight(dk); HD.lightName = M.was; M.sh = HD.sun.castShadow; HD.sun.castShadow = false;
      M.bg = HD.sc.background; HD.sc.background = new H.Color(d[0], d[1], d[2]);
    }
    HD.sc.fog.near = 9; HD.sc.fog.far = 47; HD.sc.fog.color.setRGB(d[0], d[1], d[2]);
    at = mineAtS(R, R.s + 2.2); M.L[0].color.setRGB(T.lamp[0], T.lamp[1] * 0.96, T.lamp[2] * 0.85); M.L[0].position.set(at.x, at.y + (R.st === 'tip' ? 3.5 : 2.5), at.z); M.L[0].intensity = (R.st === 'tip' ? 15 : R.st === 'win' ? 18 : 30) * (T.dim || 1) + Math.sin(IS.t * 9) * 1.2 * (T.dim || 1);
    if (R.st === 'tip') M.L[0].position.set(R.crashAt.x - Math.sin(R.crashAt.yaw) * 1.4, R.crashAt.y + 3.6, R.crashAt.z - Math.cos(R.crashAt.yaw) * 1.4);
    best = null; R.secs.forEach(function(Q){ Q.frames.forEach(function(f){ var p = Q.main[f], s = Q.start + f; if (p && s > R.s + 4 && (!best || s < best.s)) best = { s: s, p: p }; }); }); if (R.treasure) best = { p: { x: R.treasure.x - 2.5, y: R.treasure.y + 3.4, z: R.treasure.z - 3 } }; if (R.st === 'tip') best = null;
    if (best){ M.L[1].position.lerp(new H.Vector3(best.p.x, best.p.y + 2.6, best.p.z), M.ready ? 0.14 : 1); M.ready = true; M.L[1].color.setRGB(T.lamp[0], T.lamp[1], T.lamp[2]); M.L[1].intensity = (R.treasure ? 34 : 28 + Math.sin(IS.t * 11 + 1) * 2) * (T.dim || 1); } else M.L[1].intensity = 0;
    S = null; R.secs.forEach(function(Q){ if (Q.q && Q.fork + 8 > R.s && (!S || Q.fork < S.fork)) S = Q; });
    ['L', 'R'].forEach(function(sd, n){ var G = M.signs[n], c, w, p, yw, txt; G.m.visible = !!S; if (!S) return; txt = S.good === sd ? S.q.right : S.q.wrong; p = mineSignAt(S, sd); yw = mineSignYaw(S, p); G.m.position.set(p.x - Math.sin(yw) * 0.09, p.y + 2.62, p.z - Math.cos(yw) * 0.09); G.m.rotation.set(0, yw + Math.PI, 0);
      if (G.text !== txt){ G.text = txt; c = G.cv.getContext('2d'); c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 512, 176); c.strokeStyle = '#7a4a1f'; c.lineWidth = 12; c.strokeRect(6, 6, 500, 164); c.fillStyle = '#0A1A5C'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 122px Fredoka, "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif'; w = c.measureText(txt).width; if (w > 456) c.font = '900 ' + Math.floor(122 * 456 / w) + 'px Fredoka, "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif'; c.fillText(txt, 256, 94); G.tx.needsUpdate = true; } });
    HD.fade = R.fade;
  }
/* everything that belongs out of doors */
  function hdOutside(){
    var L = [HD.land, HD.sea, HD.sky, HD.far, HD.paths && HD.paths.mesh], k;
    if (HD.trees) for (k in HD.trees.mesh) L.push(HD.trees.mesh[k]);
    if (HD.meadow) ['grass', 'flowers', 'bush', 'stones', 'fern'].forEach(function(n){ L.push(HD.meadow[n]); });
    if (HD.life) ['fly', 'bird', 'motes'].forEach(function(n){ L.push(HD.life[n]); });
    if (HD.cot) for (k in HD.cot) L.push(HD.cot[k]);
    if (HD.banner) L = L.concat(HD.banner.m);
    return L;
  }
  function hdMineOff(){
    var M = HD && HD.mine; if (!M) return; HD.mine = null; M.hid.forEach(function(o){ o.visible = true; }); M.L.forEach(function(l){ HD.sc.remove(l); }); M.signs.forEach(function(g){ HD.sc.remove(g.m); g.m.geometry.dispose(); g.tx.dispose(); g.m.material.dispose(); });
    HD.sc.background = M.bg || null; HD.sun.castShadow = M.sh; hdLight(M.was); HD.sc.fog.near = 45; HD.sc.fog.far = 170; HD.fade = 0;
  }
