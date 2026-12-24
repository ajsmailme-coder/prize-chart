  /* ---------- houses to go inside: walk through the glowing door for a quick round of questions, then back out to play ----------
     Every island has two: one for sums and one for spelling. Inside, the island stops moving the child (the others still see
     them standing by the door), eight questions with a timer, coins for each right answer and a bonus for all eight. */
  var ROOM_KINDS = {
    sums: { name: 'Sum Shack', voice: 'wobble', icon: '🔢', host: '🦉', hostName: 'Professor Hoot', wall: '#ffe7b0', floor: '#c98d55', props: '🧮  ⏰  🪴  📐', col: [0.95, 0.55, 0.2], door: [1, 0.85, 0.3], say: 'Welcome to the Sum Shack! Eight quick sums. Ready, steady, go!' },
    castle: { name: 'Star Castle', voice: 'counts', icon: '🏰', host: '🤴', hostName: 'King Count', wall: '#ece4d6', floor: '#9b8b74', props: '🛡️  👑  🗝️  🕯️', col: [0.78, 0.75, 0.7], door: [1, 0.82, 0.25], say: 'Welcome to my castle, brave explorer! Get through the gate, the tower and the treasure room to win my crown!' },
    words: { name: 'Word House', voice: 'fox', icon: '📖', host: '🦊', hostName: 'Fennel the Fox', wall: '#d9ecff', floor: '#8fa7c7', props: '📚  🖍️  🪴  ✏️', col: [0.35, 0.55, 0.95], door: [0.55, 1, 0.9], say: 'Welcome to the Word House! Find the word that is spelt right. Let’s go!' },
    sub: { name: 'Snowy Subtraction Hut', voice: 'panda', icon: '❄️', host: '⛄', hostName: 'Frosty', wall: '#e8f4ff', floor: '#b9d3ee', props: '❄️  🧣  ☕  🛷', col: [0.55, 0.75, 1], door: [0.75, 0.95, 1], say: 'Brrr, welcome in! Eight take-away sums. Ready, steady, go!', zone: 'snow' },
    mult: { name: 'Mega Times Tower', voice: 'sprocket', icon: '✖️', host: '🤖', hostName: 'Mega Max', wall: '#efe6ff', floor: '#8a74c9', props: '🚀  🪐  ⚡  🔭', col: [0.62, 0.45, 0.95], door: [1, 0.6, 1], say: 'Welcome to the Mega Times Tower! Eight times-table sums. Go!', zone: 'mega' },
    add: { name: 'Forest Sums Cabin', voice: 'bear', icon: '🌲', host: '🐻', hostName: 'Bramble Bear', wall: '#f3e7cf', floor: '#7f5a3a', props: '🍄  🌰  🪵  🦉', col: [0.45, 0.3, 0.18], door: [0.6, 1, 0.5], say: 'Hello, forest explorer! Eight adding sums. Off we go!', zone: 'forest' },
    wwords: { name: 'Woodland Word Lodge', voice: 'bunny', icon: '📚', host: '🦔', hostName: 'Hazel Hedgehog', wall: '#fff0d6', floor: '#b07a3a', props: '🍂  📖  🕯️  🍁', col: [0.85, 0.45, 0.15], door: [1, 0.8, 0.4], say: 'Welcome to the Word Lodge! Find the word that is spelt right.', zone: 'wood' }
  };
  var ROOM_NAMES = { texas: { sums: 'Sums Saloon', words: 'Word Ranch', castle: 'Fort Lone Star' }, spain: { sums: 'Casa de Sumas', words: 'Casa de Palabras', castle: 'El Castillo' }, ice: { castle: 'Ice Palace' }, jungle: { castle: 'Jungle Temple' }, volcano: { castle: 'Dragon Castle' } };
  var CASTLE_STAGES = ['🚪 The Gate', '🗼 The Tall Tower', '💎 The Treasure Room'];
  var ROOM_SPOTS = [[20, -16], [-20, -16], [26, 8], [-26, 8], [12, 28], [-12, 28], [36, -12], [-36, -12], [0, 40], [44, 6], [-44, 6], [24, -30], [-24, -30], [60, 4], [-60, 4], [56, 24], [-56, 24], [64, -16], [-64, -16], [40, 44], [-40, 44]];
  function roomName(k){ var n = ROOM_NAMES[IS.island]; return (n && n[k]) || ROOM_KINDS[k].name; }
  function roomsInit(){
    var I = ISLE, out = [], used = [], kinds = ['sums', 'words'], g = IS.g;
    if (I.setWalls) I.setWalls(null, null);
    function ok(x, z){
      var dx, dz;
      for (dx = -4; dx <= 4; dx += 2) for (dz = -3; dz <= 5; dz += 2){ if (I.groundAt(x + dx, z + dz) !== 1) return false; if (I.blockedAt && I.blockedAt(g, x + dx, z + dz, 1)) return false; }
      if ((g.rides || []).some(function(r){ return Math.abs(r.x - x) < 6 && Math.abs(r.z - z) < 6; })) return false;
      if (I.GEMS && I.GEMS.some(function(q){ return Math.abs(q[0] - x) < 5 && Math.abs(q[1] - z) < 5; })) return false;
      if (I.inArea && I.inArea(x, z, 3)) return false;
      if (I.spain && I.spain() && I.onRoad && (I.onRoad(x, z, 4) || I.onRail(x, z, 4))) return false;
      return !used.some(function(u){ return Math.abs(u[0] - x) < 14 && Math.abs(u[1] - z) < 14; });
    }
    ROOM_SPOTS.forEach(function(q){ if (out.length < 2 && ok(q[0], q[1])){ used.push(q); out.push({ k: kinds[out.length], x: q[0], z: q[1], y: I.groundAt(q[0], q[1]) }); } });
    /* three houses in each of the four lands, spread out so there is a walk between them */
    if (I.ZONES) I.ZONES.forEach(function(Z){
      var kk = { sub: 'sub', mult: 'mult', add: 'add', words: 'wwords' }[Z.q], put = 0;
      [[195, -0.18], [265, 0.2], [330, -0.05], [230, 0.42], [300, -0.4], [250, -0.3]].forEach(function(q){
        if (put >= 3) return;
        for (var t2 = 0; t2 < 12 && put < 3; t2++){ var aa = Z.a + q[1] + t2 * 0.03, rr = q[0] + t2 * 3, x2 = Math.round(Math.cos(aa) * rr), z2 = Math.round(Math.sin(aa) * rr);
          if (I.zoneOf(x2, z2) === Z && ok(x2, z2) && !used.some(function(u){ return Math.abs(u[0] - x2) < 40 && Math.abs(u[1] - z2) < 40; })){ used.push([x2, z2]); out.push({ k: kk, x: x2, z: z2, y: I.groundAt(x2, z2) }); put++; break; } }
      });
    });
    /* one big castle far from the middle, and treasure chests hidden all round the edges */
    var far = [], a, d, x, z, k2;
    for (d = 96; d >= 56; d -= 10) for (a = 0; a < 16; a++){ x = Math.round(Math.cos(a / 16 * 6.283 + d) * d); z = Math.round(Math.sin(a / 16 * 6.283 + d) * d); far.push([x, z]); }
    for (d = 98; d >= 50; d -= 4) for (a = 0; a < 40; a++) far.push([Math.round(Math.cos(a / 40 * 6.283) * d), Math.round(Math.sin(a / 40 * 6.283) * d)]);
    function okBig(x, z){ var dx, dz; if (I.inArea && I.inArea(x, z, 13)) return false; if ((I.TEACHERS || []).some(function(q){ return Math.abs(q.x - x) < 15 && Math.abs(q.z - z) < 16; }) || (I.NPC_HOMES || []).some(function(q){ return Math.abs(q[0] - x) < 13 && Math.abs(q[1] - z) < 14; }) || (g.rides || []).some(function(q){ return Math.abs(q.x - x) < 12 && Math.abs(q.z - z) < 15; }) || (I.GEMS || []).some(function(q){ return Math.abs(q[0] - x) < 11.5 && q[1] - z > -11 && q[1] - z < 12; })) return false; if ((I.OAKS || []).some(function(q){ return Math.abs(q[0] - x) < 16 && Math.abs(q[1] - z) < 16; }) || (I.GOLD || []).some(function(q){ return Math.abs(q[0] - x) < 14 && Math.abs(q[1] - z) < 14; }) || (I.TX_PUMPS || []).some(function(q){ return I.texas && I.texas() && Math.abs(q[0] - x) < 14 && Math.abs(q[1] - z) < 14; })) return false; if ([I.FOREST, I.MINE, I.YARD, I.VILLAGE, I.PARK].some(function(o){ return o && Math.abs(o.x - x) < 26 && Math.abs(o.z - z) < 24; })) return false; for (dx = -9; dx <= 9; dx += 3) for (dz = -8; dz <= 12; dz += 3){ if (I.groundAt(x + dx, z + dz) !== 1) return false; if (I.blockedAt && I.blockedAt(g, x + dx, z + dz, 1)) return false; if (I.spain && I.spain() && I.onRoad && (I.onRoad(x + dx, z + dz, 2) || I.onRail(x + dx, z + dz, 2))) return false; } return true; }
    for (k2 = 0; k2 < far.length; k2++) if (okBig(far[k2][0], far[k2][1])){ out.push({ k: 'castle', x: far[k2][0], z: far[k2][1], y: I.groundAt(far[k2][0], far[k2][1]), dz: 10.5, big: true }); break; }
    IS.chests = []; var r = ISLE.lcg(IS.island.length * 97 + 11), tries = 0;
    while (IS.chests.length < 6 && tries++ < 4000){ d = 50 + r() * 64; a = r() * 6.283; x = Math.round(Math.cos(a) * d); z = Math.round(Math.sin(a) * d);
      if (I.groundAt(x, z) < 0.4 || (I.blockedAt && I.blockedAt(g, x, z, I.groundAt(x, z))) || (I.spain && I.spain() && I.onRoad && (I.onRoad(x, z, 1) || I.onRail(x, z, 1))) || out.some(function(o){ return Math.abs(o.x - x) < 12 && Math.abs(o.z - z) < 14; }) || IS.chests.some(function(c){ return Math.hypot(c.x - x, c.z - z) < 30; })) continue;
      IS.chests.push({ x: x, z: z, y: I.groundAt(x, z), open: false }); }
    IS.rooms = out; IS.inside = null; IS.roomCool = null;
    mineInit(); rescueInit(); if (I.setWalls) wallsInit();
    unstick();
  }
  function castleDraw(R){
    var K = ROOM_KINDS.castle, x = R.x, y = R.y, z = R.z, t = IS.t, st = [0.82, 0.79, 0.74], dk = [0.66, 0.63, 0.6], roof = { ice: [0.5, 0.8, 1], volcano: [0.7, 0.15, 0.1], jungle: [0.3, 0.6, 0.3], texas: [0.6, 0.35, 0.2] }[IS.island] || [0.25, 0.35, 0.85], q, k;
    igCube(x, y + 3.5, z - 8, 18, 7, 1.4, st); igCube(x - 9, y + 3.5, z, 1.4, 7, 16, st); igCube(x + 9, y + 3.5, z, 1.4, 7, 16, st);
    igCube(x - 5.6, y + 3.5, z + 8, 6.8, 7, 1.4, st); igCube(x + 5.6, y + 3.5, z + 8, 6.8, 7, 1.4, st); igCube(x, y + 6.2, z + 8, 4.4, 1.6, 1.4, st);
    for (k = -8; k <= 8; k += 2){ igCube(x + k, y + 7.4, z - 8, 1, 0.8, 1.5, dk); igCube(x - 9, y + 7.4, z + k, 1.5, 0.8, 1, dk); igCube(x + 9, y + 7.4, z + k, 1.5, 0.8, 1, dk); }
    [[-9, -8], [9, -8], [-9, 8], [9, 8]].forEach(function(c){ igCyl(x + c[0], y + 5.5, z + c[1], 2.6, 11, 2.6, st); igCone(x + c[0], y + 12.6, z + c[1], 3.2, 3.4, 3.2, roof); igCube(x + c[0], y + 15.4, z + c[1], 0.1, 1.6, 0.1, [0.4, 0.4, 0.45]); igPush(); igT(x + c[0] + 0.6, y + 15.8, z + c[1]); igRY(Math.sin(t * 2 + c[0]) * 0.4); igCube(0, 0, 0, 1.2, 0.6, 0.06, [0.95, 0.2, 0.25]); igPop(); });
    igCyl(x, y + 8, z - 2, 4.2, 16, 4.2, st); igCone(x, y + 18.4, z - 2, 5, 4.8, 5, roof); igCube(x, y + 22, z - 2, 0.12, 2.4, 0.12, [0.4, 0.4, 0.45]); igCube(x + 0.9, y + 22.6, z - 2, 1.8, 0.9, 0.06, [1, 0.8, 0.2]);
    for (k = 0; k < 4; k++) igCube(x + Math.sin(k * 1.57) * 4.22, y + 10 + (k % 2) * 3, z - 2 + Math.cos(k * 1.57) * 4.22, 0.8, 1.4, 0.1, [0.3, 0.45, 0.7], 0.3);
    igCube(x, y + 2.3, z + 8.75, 3, 4.6, 0.1, K.door, 0.6 + Math.sin(t * 3) * 0.3); igCube(x, y + 0.03, z + 10.4, 4, 0.04, 3, K.door, 0.4 + Math.sin(t * 3) * 0.2);
    igLabel(x, y + 10.4, z + 9.2, 1.6, 'p:🏰 ' + roomName('castle'), 'p', false, 1);
  }
  function roomClear(x, z){ var w = HD && NEW3D ? 9 : 5.5, b = HD && NEW3D ? 8 : 4.5, f = HD && NEW3D ? 10 : 6; return (IS.rooms || []).some(function(R){ return R.big ? (Math.abs(x - R.x) < 13 && z > R.z - 11 && z < R.z + 14) : (Math.abs(x - R.x) < w && z > R.z - b && z < R.z + f); }) || !!(IS.mineAt && Math.abs(x - IS.mineAt.x) < 9 && z > IS.mineAt.z - 11 && z < IS.mineAt.z + 11) || rescueClear(x, z); }
  function roomsDraw(fx, fz){
    questDraw(fx, fz); zooDraw(fx, fz);
    (IS.chests || []).forEach(function(c){ if (Math.abs(c.x - fx) > 45 || Math.abs(c.z - fz) > 45) return; var y = c.y, w = [0.55, 0.34, 0.16], gd = [1, 0.8, 0.22];
      igCube(c.x, y + 0.45, c.z, 1.4, 0.9, 0.9, w); igCube(c.x, y + 0.92, c.z, 1.46, 0.12, 0.96, gd);
      if (c.open){ igPush(); igT(c.x, y + 0.95, c.z - 0.45); igRX(-1.1); igCube(0, 0.25, 0.45, 1.4, 0.5, 0.9, w); igPop(); }
      else { igCube(c.x, y + 1.15, c.z, 1.4, 0.45, 0.9, w); igCube(c.x, y + 0.85, c.z + 0.47, 0.25, 0.3, 0.06, gd, 0.6); igCube(c.x, y + 2.2 + Math.sin(IS.t * 3 + c.x) * 0.2, c.z, 0.35, 0.35, 0.35, [1, 0.9, 0.3], 0.8); } });
    (IS.rooms || []).forEach(function(R){
      if (Math.abs(R.x - fx) > (R.big ? 80 : 50) || Math.abs(R.z - fz) > (R.big ? 80 : 50)) return;
      if (R.big){ castleDraw(R); return; }
      var K = ROOM_KINDS[R.k], x = R.x, y = R.y, z = R.z, t = IS.t, gl = 0.6 + Math.sin(t * 3) * 0.3;
      if (HD && NEW3D){ igCube(x, y + 0.03, z + 3.6, 2.2, 0.04, 1.8, K.door, 0.4 + Math.sin(t * 3) * 0.2); igLabel(x, y + 7.9, z + 2.6, 1.1, 'p:' + K.icon, 'p', false, 1); return; }      /* the new look has a proper cottage (hdCottage) */
      igCube(x, y + 1.8, z, 6, 3.6, 5, [0.98, 0.95, 0.88]); igCube(x, y + 0.2, z, 6.3, 0.4, 5.3, [0.6, 0.55, 0.5]);
      igPush(); igT(x, y + 4.4, z); igRY(Math.PI / 4); igCone(0, 0, 0, 5.4, 2, 5.4, K.col); igPop();
      igCube(x + 1.8, y + 4.5, z - 1, 0.7, 1.6, 0.7, [0.7, 0.4, 0.3]);
      igCube(x, y + 1.3, z + 2.52, 1.5, 2.6, 0.08, K.door, gl); igCube(x, y + 2.75, z + 2.55, 1.9, 0.25, 0.08, K.col);
      [-2, 2].forEach(function(dx){ igCube(x + dx, y + 2.1, z + 2.52, 1, 1, 0.06, [0.6, 0.85, 1], 0.3); });
      igCube(x, y + 0.03, z + 3.6, 2.2, 0.04, 1.8, K.door, 0.4 + Math.sin(t * 3) * 0.2);
      igLabel(x, y + 6.6, z + 2.6, 1.3, 'p:' + K.icon + ' ' + roomName(R.k), 'p', false, 1);
    });
  }
  /* Walking into a door goes inside. You can only go in again after walking away from it. */
  function roomsStep(){
    var p = IS.g.players[0], near = null;
    if (!p || !p.local || IS.inside || p.dead > 0 || p.ride >= 0 || IS.chat || IS.qq) return;
    (IS.rooms || []).forEach(function(R){ var d = Math.hypot(p.x - R.x, p.z - (R.z + (R.dz || 3))); if (d < (R.big ? 2.4 : 1.6)) near = R; if (IS.roomCool === R && d > 5) IS.roomCool = null; });
    if (near && IS.roomCool !== near) roomEnter(p, near);
    (IS.chests || []).forEach(function(c, i){
      if (c.open || Math.abs(p.x - c.x) > 1.8 || Math.abs(p.z - c.z) > 1.8) return;
      c.open = true; earn(p, 12, 20); isleSfx('boom'); isleSfx('yes'); isleShake(); islePuff(c.x, c.y + 1, c.z, 24, [1, 0.85, 0.3], 4, 1, 0.2);
      var n = IS.chests.filter(function(q){ return q.open; }).length;
      isleToast('🧰 Treasure! +' + coinsFor(12) + ' 🪙  (' + n + ' of ' + IS.chests.length + ' found)', 3.2); speakAs(n === IS.chests.length ? 'You found all the treasure! Amazing explorer!' : 'Treasure! Keep exploring, there is more to find!', 'guide');
    });
  }
  function wordsQ(p){
    var Y = yearOf(p);
    if (Y >= 5 || (Y === 2 && p.kid !== 'effie' && rint(0, 1))) return currWords(p);      /* spelling, grammar and word work for their school year */
    var pool = (FR && FR.hard) ? HARRY_WORDS.concat(TYPE_WORDS.harry) : TYPE_WORDS[p.kid] || TYPE_WORDS.effie, w, wrong = [], tries = 0, v, i;
    pool = pool.filter(function(x){ return /^[a-z]{3,10}$/.test(x); });
    w = pool[rint(0, pool.length - 1)];
    while (wrong.length < 2 && tries++ < 40){
      i = rint(0, w.length - 2); v = rint(0, 2) === 0 ? w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2) : rint(0, 1) ? w.slice(0, i + 1) + w[i] + w.slice(i + 1) : w.replace(/[aeiou]/, function(m){ return m === 'e' ? 'a' : m === 'a' ? 'u' : 'e'; });
      if (v !== w && wrong.indexOf(v) < 0) wrong.push(v);
    }
    return { show: 'Which one is spelt right?', say: 'Which one spells ' + w + '?', num: w, opts: [w].concat(wrong).sort(function(){ return Math.random() - 0.5; }), word: true };
  }
  /* Questions for the four lands, at each child's level: Effie's, Harry's, or harder for Emily. */
  function zoneQ(kind, p){
    if (yearOf(p) >= 5) return currZone(kind);      /* the ten-year-olds: Year 5 adding, taking away and multiplying */
    var lv = p.kid === 'effie' ? 0 : (FR && FR.hard) ? 2 : 1, a, b, tb, e = ['❄️', '🍎', '⭐', '🐟', '🌰'][rint(0, 4)];
    if (kind === 'sub'){
      if (lv === 0){ a = rint(3, 10); b = rint(1, a - 1); return { show: a + ' − ' + b, pic: rep(e, a), say: 'You have ' + a + '. Take away ' + b + '. How many are left?', num: a - b }; }
      if (lv === 1){ a = rint(10, 30); b = rint(2, Math.min(12, a - 1)); return { show: a + ' − ' + b, say: 'What is ' + a + ' take away ' + b + '?', num: a - b }; }
      a = rint(30, 100); b = rint(5, 40); return { show: a + ' − ' + b, say: 'What is ' + a + ' take away ' + b + '?', num: a - b };
    }
    if (kind === 'mult'){
      if (lv === 0){ tb = [2, 5, 10][rint(0, 2)]; a = rint(1, 5); return { show: a + ' lots of ' + tb, pic: Array(a + 1).join('[' + rep(e, Math.min(tb, 5)) + '] ').trim(), say: 'What is ' + a + ' lots of ' + tb + '?', num: a * tb }; }
      if (lv === 1){ tb = (p.tables && p.tables.length ? p.tables : [2, 3, 4, 5, 10])[rint(0, (p.tables && p.tables.length ? p.tables.length : 5) - 1)]; a = rint(1, 12); return { show: a + ' × ' + tb, say: 'What is ' + a + ' times ' + tb + '?', num: a * tb }; }
      a = rint(3, 12); tb = rint(6, 12); return { show: a + ' × ' + tb, say: 'What is ' + a + ' times ' + tb + '?', num: a * tb };
    }
    if (lv === 0){ a = rint(1, 6); b = rint(1, 4); return { show: a + ' + ' + b, pic: rep(e, a) + ' ➕ ' + rep(e, b), say: 'What is ' + a + ' add ' + b + '?', num: a + b }; }
    if (lv === 1){ if (rint(0, 2) === 0){ a = rint(1, 19); return { show: a + ' + ? = 20', say: 'What goes with ' + a + ' to make twenty?', num: 20 - a }; } a = rint(5, 30); b = rint(3, 20); return { show: a + ' + ' + b, say: 'What is ' + a + ' add ' + b + '?', num: a + b }; }
    a = rint(20, 99); b = rint(10, 99); return { show: a + ' + ' + b, say: 'What is ' + a + ' add ' + b + '?', num: a + b };
  }
  /* Saying which land you've walked into. */
  function zoneStep(){
    questStep(); zooStep(IS.dtLast || 0.016); startSpot();
    var p = IS.g.players[0], Z;
    if (!p || !p.local || !ISLE.zoneOf) return;
    Z = ISLE.zoneOf(p.x, p.z); Z = Z && Z.id !== 'zoo' ? Z.id : '';
    if (Z === (IS.zoneIn || '')) return;
    IS.zoneIn = Z;
    if (!Z) return;
    var ZD = ISLE.ZONES.filter(function(q){ return q.id === Z; })[0];
    isleToast(ZD.icon + ' ' + ZD.name, 3.5); jingle(true);
    speakAs('Welcome to ' + ZD.name + '! Find the houses and answer the questions for coins!', 'guide');
  }
  function roomQ(){ var S = IS.inside; if (ROOM_KINDS[S.room.k].zone) return S.room.k === 'wwords' ? wordsQ(S.p) : zoneQ(S.room.k, S.p); if (S.room.k === 'castle') return S.i % 3 === 2 ? wordsQ(S.p) : chatQ(S.p, S.i >= 4 || !!(FR && FR.hard)); return S.room.k === 'words' ? wordsQ(S.p) : chatQ(S.p, !!(FR && FR.hard)); }
  function roomEnter(p, R){
    var K = ROOM_KINDS[R.k];
    IS.inside = { room: R, p: p, i: 0, right: 0, n: R.big ? 12 : 8, t0: IS.t, left: R.big ? 150 : 90, full: R.big ? 150 : 90, q: null, opts: null, lock: false, coins: 0 };
    p.vx = p.vz = 0;
    isleSfx('', [[523, 523, 0.1, 'triangle', 0.06], [659, 659, 0.1, 'triangle', 0.06, 0.1], [784, 784, 0.16, 'triangle', 0.06, 0.2]]);
    speakOk(K.say, K.voice || 'guide');      /* you have walked into a teacher's house: they say hello */
    roomNext();
  }
  function roomNext(){
    var S = IS.inside; if (!S) return;
    if (S.i >= S.n){ roomEnd(); return; }
    S.q = roomQ(); S.opts = S.q.opts ? S.q.opts.slice() : chatOpts(S.q); S.lock = false;
    /* the question shows in the box – not read out (Adam, 24 Dec 2026) */
    roomPaint();
  }
  function roomPaint(msg, good){
    var S = IS.inside, root = $('isle'), el = $('isle-room'), K;
    if (!S){ if (el) el.parentNode.removeChild(el); return; }
    K = ROOM_KINDS[S.room.k];
    if (!el){ el = h('div', { class: 'iroom', id: 'isle-room', role: 'dialog', 'aria-label': roomName(S.room.k) }); root.appendChild(el); }
    el.style.background = 'linear-gradient(180deg,' + K.wall + ' 0 64%,' + K.floor + ' 64% 100%)';
    el.textContent = '';
    add(el, [
      h('div', { class: 'irtop' }, h('b', { text: K.icon + ' ' + roomName(S.room.k) }), h('span', { class: 'irtime' }, h('i', { id: 'isle-room-time', style: { width: Math.max(0, S.left / S.full * 100) + '%' } })),
        h('button', { type: 'button', class: 'irout', id: 'isle-room-out', text: '🚪 Go outside' })),
      h('div', { class: 'irhost', 'aria-hidden': 'true' }, h('span', { text: K.host }), h('small', { text: K.hostName })),
      S.done ? h('div', { class: 'irboard', id: 'isle-room-end' }, h('p', { class: 'irq', text: S.right === S.n ? '🏆 All ' + S.n + ' right!' : S.right + ' out of ' + S.n + ' right!' }), h('p', { class: 'irsub', text: '+' + S.coins + ' coins 🪙' + (S.room.big ? (S.right >= 10 ? ' and the golden crown! 👑' : ' — get 10 right to win the crown!') : S.right === S.n ? ' — including a 10 coin bonus!' : '') }))
        : h('div', { class: 'irboard' }, h('p', { class: 'irn', text: (S.room.big ? CASTLE_STAGES[Math.min(2, Math.floor(S.i / 4))] + ' · ' : '') + 'Question ' + (S.i + 1) + ' of ' + S.n }), S.q.pic ? h('p', { class: 'irpic', text: S.q.pic }) : null, h('p', { class: (S.q.word ? 'irsub' : 'irq') + (S.q.show.length > 26 ? ' long' : ''), text: S.q.show }, earBtn(S.q)),
          msg ? h('p', { class: 'irmsg ' + (good ? 'ok' : 'no'), text: msg }) : null),
      S.done ? h('div', { class: 'irans' }, h('button', { type: 'button', class: 'iransb go', id: 'isle-room-again', text: '🔁 Play again' }), h('button', { type: 'button', class: 'iransb', id: 'isle-room-bye', text: '🚪 Back outside' }))
        : h('div', { class: 'irans' }, S.opts.map(function(o, j){ return h('button', { type: 'button', class: 'iransb', id: 'isle-room-a' + j, 'data-j': String(j), disabled: S.lock, text: String(o) }); })),
      h('p', { class: 'irprops', 'aria-hidden': 'true', text: K.props }),
      h('div', { class: 'irdots', 'aria-hidden': 'true' }, Array.apply(null, Array(S.n)).map(function(_, j){ return h('i', { class: j < S.i ? (S.marks && S.marks[j] ? 'r' : 'w') : '' }); }))
    ]);
    el.querySelectorAll('[data-j]').forEach(function(b){ b.addEventListener('click', function(){ roomAnswer(+b.getAttribute('data-j')); }); });
    var out = $('isle-room-out'); if (out) out.addEventListener('click', roomLeave);
    var bye = $('isle-room-bye'); if (bye) bye.addEventListener('click', roomLeave);
    var again = $('isle-room-again'); if (again) again.addEventListener('click', function(){ var R = S.room, p = S.p; IS.inside = null; roomEnter(p, R); });
  }
  function roomAnswer(j){
    var S = IS.inside; if (!S || S.lock || S.done) return;
    var pick = S.opts[j], ok = String(pick) === String(S.q.num);
    S.lock = true; S.marks = S.marks || []; S.marks[S.i] = ok;
    if (ok){ S.right++; S.coins += coinsFor(3); earn(S.p, 3, 8); mission(S.p, S.room.k === 'words' || S.room.k === 'wwords' ? 'write' : 'sums'); isleSfx('yes'); var rb = $('isle-room'); if (rb){ rb.classList.remove('ishk'); void rb.offsetWidth; rb.classList.add('ishk'); } }
    else isleSfx('no');
    roomPaint(ok ? pickNew(['Brilliant! ⭐', 'Yes! Well done!', 'Super! 🎉', 'Spot on!'], 'room') : 'Nearly! It was ' + S.q.num + '.', ok);
    setTimeout(function(){ if (IS && IS.inside === S){ S.i++; roomNext(); } }, ok ? 900 : 1700);
  }
  function roomEnd(){
    var S = IS.inside; if (!S) return;
    S.done = true;
    if (S.room.big && S.right >= 10){ S.coins += coinsFor(30); earn(S.p, 30, 50); var LK = IS.look[S.p.id]; if (LK){ LK.wear = Object.assign({}, LK.wear, { hat: 'crown' }); IS.net.dirty = true; } jingle(true); isleSfx('boom'); }
    else if (!S.room.big && S.right === S.n){ S.coins += coinsFor(10); earn(S.p, 10, 20); jingle(true); } else jingle(false);
    speakOk(S.right === S.n ? 'Amazing! All ' + S.n + ' right! Here is a bonus!' : 'Well done! You got ' + S.right + ' out of ' + S.n + '!', ROOM_KINDS[S.room.k].voice || 'guide');
    roomPaint();
  }
  function roomLeave(){
    var S = IS.inside; if (!S) return;
    IS.inside = null; IS.roomCool = S.room;
    S.p.x = S.room.x; S.p.z = S.room.z + 4.2; S.p.yaw = 0;
    roomPaint();
  }
  /* The timer runs while inside; when it runs out, the round ends with what was got right. */
  function roomTick(dt){
    var S = IS.inside, b;
    if (!S || S.done) return;
    S.left -= dt; b = $('isle-room-time'); if (b) b.style.width = Math.max(0, S.left / S.full * 100) + '%';
    if (S.left <= 0){ S.n = Math.max(1, S.i); roomEnd(); }
  }

  /* ---------- Quests: little routes to follow (Adam, Dec 2026: "make it to the castle to meet the Wizard", "jump across the tiles to Wonderland") ----------
     A character gives you a quest out loud; a trail of golden sparkles shows the way; at the end there's a cheer and coins. */
  function questList(){
    var R = IS.rooms || [], first = function(k){ return R.filter(function(q){ return q.k === k; })[0]; }, out = [], c = first('castle');
    if (ISLE.ZOO) out.push({ id: 'zoo', icon: '🦁', say: 'Can you find the Zoo? The animals need a zookeeper!', done: 'You found the Zoo! Go in and be the zookeeper!', via: [[-60, 0], [-178, 0], [-200, -90]], to: [-210, -138], coins: 20 });
    if (c) out.push({ id: 'castle', icon: '🏰', say: 'Can you make it to the Star Castle? I’ll meet you there!', done: 'You made it to the castle! Well done!', to: [c.x, c.z + 12], wiz: true });
    if (ISLE.WONDER) out.push({ id: 'tiles', icon: '🌈', say: 'Jump across the stepping tiles to Wonderland! Don’t fall in the water!', done: 'You made it to Wonderland! Amazing jumping!', via: [[90, 90], [97, 97]], to: [ISLE.WONDER.x, ISLE.WONDER.z], coins: 25 });
    [['sub', '⛄', 'Follow the sparkles to Frosty’s hut in the snow!', 'You found Frosty’s hut!'], ['add', '🐻', 'Can you find Bramble Bear’s cabin in the Maths Forest?', 'You found Bramble Bear’s cabin!'],
     ['mult', '🤖', 'Race to the Mega Times Tower in Megaland!', 'You reached the Mega Times Tower!'], ['wwords', '🦔', 'Walk to Hazel’s Word Lodge in the woods!', 'You found the Word Lodge!']].forEach(function(q){
      var h = first(q[0]); if (h){ var d = Math.hypot(h.x, h.z) || 1; out.push({ id: q[0], icon: q[1], say: q[2], done: q[3], via: [[h.x / d * 60, h.z / d * 60], [h.x / d * 175, h.z / d * 175]], to: [h.x, h.z + 6] }); } });
    return out;
  }
  function questStart(p, who){
    var L = questList(), done = IS.questsDone || (IS.questsDone = {}), Q = L.filter(function(q){ return !done[q.id]; })[0] || L[Math.floor(Math.random() * L.length)];
    if (!Q || !p) return;
    var pts = [[p.x, p.z]].concat(Q.via || []).concat([Q.to]);
    IS.quest = { q: Q, p: p, pts: pts, i: 1, t0: IS.t };
    speakOk(Q.say, who || talker('wiz').voice); isleToast(Q.icon + ' Follow the sparkles!', 3.5); jingle(true);
  }
  function questStep(){
    var S = IS.quest, p, tx, tz;
    if (!S || !S.p) return;
    p = S.p; tx = S.pts[S.i][0]; tz = S.pts[S.i][1];
    if ((p.x - tx) * (p.x - tx) + (p.z - tz) * (p.z - tz) < (S.i === S.pts.length - 1 ? 30 : 64)){
      if (S.i < S.pts.length - 1){ S.i++; isleSfx('coin'); return; }
      IS.quest = null; (IS.questsDone = IS.questsDone || {})[S.q.id] = true;
      if (S.q.wiz && IS.wiz){ IS.wiz.x = p.x + 2.2; IS.wiz.z = p.z + 1.5; IS.wiz.y = ISLE.groundAt(IS.wiz.x, IS.wiz.z); IS.wiz.st = 'idle'; IS.wiz.to = null; IS.wiz.roam = IS.t + 20; isleConfetti(IS.wiz.x, IS.wiz.y + 2, IS.wiz.z, 40); }
      isleConfetti(p.x, p.y + 2.5, p.z, 110); isleSfx('boom'); jingle(true); p.emo = { k: 'party', t: 0, icon: '🎉' };
      earn(p, S.q.coins || 15, 0, S.q.icon + ' Quest done'); isleToast(S.q.icon + ' Quest done! +' + coinsFor(S.q.coins || 15) + ' coins', 3.5);
      if (S.q.wiz) speakOk(S.q.done, talker('wiz').voice);      /* the Wizard is waiting for you there; other quests end with the banner */
    }
  }
  /* The trail: golden sparkles every few steps from you to the next stop, and a glowing ring at the end. */
  function questDraw(fx, fz){
    var S = IS.quest, t = IS.t, i, a, b, n, k, x, z, y, d, pts;
    if (S && S.p){
      pts = [[S.p.x, S.p.z]].concat(S.pts.slice(S.i));
      for (i = 0; i < pts.length - 1 && i < 3; i++){
        a = pts[i]; b = pts[i + 1]; d = Math.hypot(b[0] - a[0], b[1] - a[1]); n = Math.min(26, Math.floor(d / 2.6));
        for (k = 1; k <= n; k++){ x = a[0] + (b[0] - a[0]) * k / (n + 1); z = a[1] + (b[1] - a[1]) * k / (n + 1); if ((x - fx) * (x - fx) + (z - fz) * (z - fz) > 3600) continue;
          y = Math.max(ISLE.groundAt(x, z), 1) + 0.55 + Math.sin(t * 3 + k * 0.7) * 0.15; var s = 0.32 + 0.1 * Math.sin(t * 5 - k);
          igSph(x, y, z, s, s, s, [1, 0.84, 0.3], 1); }
      }
      b = S.pts[S.pts.length - 1]; y = Math.max(ISLE.groundAt(b[0], b[1]), 1);
      if ((b[0] - fx) * (b[0] - fx) + (b[1] - fz) * (b[1] - fz) < 6400) for (k = 0; k < 14; k++){ a = k / 14 * 6.283 + t * 0.8; igSph(b[0] + Math.cos(a) * 2.6, y + 0.4, b[1] + Math.sin(a) * 2.6, 0.34, 0.34, 0.34, [1, 0.9, 0.4], 1); }
    }
    /* Wonderland: a rainbow, giant spotty mushrooms and sparkles */
    var W = ISLE.WONDER; if (!W || (W.x - fx) * (W.x - fx) + (W.z - fz) * (W.z - fz) > 110 * 110) return;
    var gy = ISLE.groundAt(W.x, W.z), RB = [[1, 0.3, 0.3], [1, 0.6, 0.2], [1, 0.9, 0.3], [0.4, 0.85, 0.4], [0.3, 0.6, 1], [0.6, 0.4, 0.95]];
    RB.forEach(function(c, j){ var r = 11 - j * 0.9; for (k = 0; k <= 24; k++){ var an = k / 24 * Math.PI; igSph(W.x + Math.cos(an) * r, gy + Math.sin(an) * r, W.z - 6, 0.95, 0.95, 0.95, c, 0.25); } });
    [[-8, 4, 1.6, [0.95, 0.25, 0.3]], [7, 5, 2, [0.95, 0.45, 0.8]], [-4, -9, 1.3, [1, 0.6, 0.2]], [9, -6, 1.7, [0.55, 0.35, 0.95]], [0, 10, 1.2, [0.95, 0.25, 0.3]]].forEach(function(m){
      var mx = W.x + m[0], mz = W.z + m[1], my = ISLE.groundAt(mx, mz), s = m[2];
      igCyl(mx, my + 1.4 * s, mz, 0.8 * s, 2.8 * s, 0.8 * s, [0.98, 0.94, 0.86]); igSph(mx, my + 3 * s, mz, 3.4 * s, 1.7 * s, 3.4 * s, m[3]);
      for (k = 0; k < 6; k++){ var an2 = k * 1.05; igSph(mx + Math.cos(an2) * 1.2 * s, my + 3.55 * s, mz + Math.sin(an2) * 1.2 * s, 0.4 * s, 0.22 * s, 0.4 * s, [1, 1, 1]); } });
    for (k = 0; k < 20; k++){ var a3 = k * 2.4 + t * 0.4, r3 = 3 + (k % 5) * 2.4; igSph(W.x + Math.cos(a3) * r3, gy + 1 + ((k * 7 + t * 2) % 6), W.z + Math.sin(a3) * r3, 0.18, 0.18, 0.18, RB[k % 6], 1); }
  }
  /* Each game starts somewhere different (Adam, 24 Dec 2026: "so they don't get bored"). */
  var START_SPOTS = [[6, 8, '🌟 Star Island square'], [0, -195, '❄️ Snowy Subtractions'], [195, 0, '✖️ Megaland'], [0, 195, '🌲 Maths Forest'], [-195, 0, '📚 Woodland Words'], [-210, -132, '🦁 the Zoo gates'], [150, 150, '🌈 Wonderland']];
  function startSpot(){
    if (IS.spawned || !IS.g || IS.island !== 'star' && !ISLE.ZOO) return;
    IS.spawned = true;
    if (IS.g.players.some(function(q){ return !q.local; }) || Math.random() < 0.25) return;      /* playing with friends: start together */
    var S = START_SPOTS[1 + Math.floor(Math.random() * (START_SPOTS.length - 1))];
    if (!(ISLE.groundAt(S[0], S[1]) >= 0.9)) return;
    IS.g.players.forEach(function(q, k){ if (!q.local) return; q.x = S[0] + k * 1.6; q.z = S[1]; q.y = ISLE.groundAt(q.x, q.z); q.vx = q.vy = q.vz = 0; if (q.safe){ q.safe.x = q.x; q.safe.y = q.y; q.safe.z = q.z; } });
    if (IS.cam){ IS.cam.x = S[0]; IS.cam.z = S[1]; }
    setTimeout(function(){ isleToast('📍 You’re starting at ' + S[2] + '!', 3.5); }, 1200);
  }

