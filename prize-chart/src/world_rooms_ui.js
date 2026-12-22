  /* ---------- houses to go inside: walk through the glowing door for a quick round of questions, then back out to play ----------
     Every island has two: one for sums and one for spelling. Inside, the island stops moving the child (the others still see
     them standing by the door), eight questions with a timer, coins for each right answer and a bonus for all eight. */
  var ROOM_KINDS = {
    sums: { name: 'Sum Shack', icon: '🔢', host: '🦉', hostName: 'Professor Hoot', wall: '#ffe7b0', floor: '#c98d55', props: '🧮  ⏰  🪴  📐', col: [0.95, 0.55, 0.2], door: [1, 0.85, 0.3], say: 'Welcome to the Sum Shack! Eight quick sums. Ready, steady, go!' },
    castle: { name: 'Star Castle', icon: '🏰', host: '🤴', hostName: 'King Count', wall: '#ece4d6', floor: '#9b8b74', props: '🛡️  👑  🗝️  🕯️', col: [0.78, 0.75, 0.7], door: [1, 0.82, 0.25], say: 'Welcome to my castle, brave explorer! Get through the gate, the tower and the treasure room to win my crown!' },
    words: { name: 'Word House', icon: '📖', host: '🦊', hostName: 'Fennel the Fox', wall: '#d9ecff', floor: '#8fa7c7', props: '📚  🖍️  🪴  ✏️', col: [0.35, 0.55, 0.95], door: [0.55, 1, 0.9], say: 'Welcome to the Word House! Find the word that is spelt right. Let’s go!' }
  };
  var ROOM_NAMES = { texas: { sums: 'Sums Saloon', words: 'Word Ranch', castle: 'Fort Lone Star' }, spain: { sums: 'Casa de Sumas', words: 'Casa de Palabras', castle: 'El Castillo' }, ice: { castle: 'Ice Palace' }, jungle: { castle: 'Jungle Temple' }, volcano: { castle: 'Dragon Castle' } };
  var CASTLE_STAGES = ['🚪 The Gate', '🗼 The Tall Tower', '💎 The Treasure Room'];
  var ROOM_SPOTS = [[20, -16], [-20, -16], [26, 8], [-26, 8], [12, 28], [-12, 28], [36, -12], [-36, -12], [0, 40], [44, 6], [-44, 6], [24, -30], [-24, -30], [60, 4], [-60, 4], [56, 24], [-56, 24], [64, -16], [-64, -16], [40, 44], [-40, 44]];
  function roomName(k){ var n = ROOM_NAMES[IS.island]; return (n && n[k]) || ROOM_KINDS[k].name; }
  function roomsInit(){
    var I = ISLE, out = [], used = [], kinds = ['sums', 'words'], g = IS.g;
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
    /* one big castle far from the middle, and treasure chests hidden all round the edges */
    var far = [], a, d, x, z, k2;
    for (d = 96; d >= 56; d -= 10) for (a = 0; a < 16; a++){ x = Math.round(Math.cos(a / 16 * 6.283 + d) * d); z = Math.round(Math.sin(a / 16 * 6.283 + d) * d); far.push([x, z]); }
    function okBig(x, z){ var dx, dz; if ((I.OAKS || []).some(function(q){ return Math.abs(q[0] - x) < 16 && Math.abs(q[1] - z) < 16; }) || (I.GOLD || []).some(function(q){ return Math.abs(q[0] - x) < 14 && Math.abs(q[1] - z) < 14; }) || (I.TX_PUMPS || []).some(function(q){ return I.texas && I.texas() && Math.abs(q[0] - x) < 14 && Math.abs(q[1] - z) < 14; })) return false; if ([I.FOREST, I.MINE, I.YARD, I.VILLAGE, I.PARK].some(function(o){ return o && Math.abs(o.x - x) < 26 && Math.abs(o.z - z) < 24; })) return false; for (dx = -9; dx <= 9; dx += 3) for (dz = -8; dz <= 12; dz += 3){ if (I.groundAt(x + dx, z + dz) !== 1) return false; if (I.blockedAt && I.blockedAt(g, x + dx, z + dz, 1)) return false; if (I.spain && I.spain() && I.onRoad && (I.onRoad(x + dx, z + dz, 2) || I.onRail(x + dx, z + dz, 2))) return false; } return true; }
    for (k2 = 0; k2 < far.length; k2++) if (okBig(far[k2][0], far[k2][1])){ out.push({ k: 'castle', x: far[k2][0], z: far[k2][1], y: I.groundAt(far[k2][0], far[k2][1]), dz: 10.5, big: true }); break; }
    IS.chests = []; var r = ISLE.lcg(IS.island.length * 97 + 11), tries = 0;
    while (IS.chests.length < 6 && tries++ < 4000){ d = 50 + r() * 64; a = r() * 6.283; x = Math.round(Math.cos(a) * d); z = Math.round(Math.sin(a) * d);
      if (I.groundAt(x, z) < 0.4 || (I.blockedAt && I.blockedAt(g, x, z, I.groundAt(x, z))) || (I.spain && I.spain() && I.onRoad && (I.onRoad(x, z, 1) || I.onRail(x, z, 1))) || out.some(function(o){ return Math.abs(o.x - x) < 12 && Math.abs(o.z - z) < 14; }) || IS.chests.some(function(c){ return Math.hypot(c.x - x, c.z - z) < 30; })) continue;
      IS.chests.push({ x: x, z: z, y: I.groundAt(x, z), open: false }); }
    IS.rooms = out; IS.inside = null; IS.roomCool = null;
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
  function roomClear(x, z){ return (IS.rooms || []).some(function(R){ return R.big ? (Math.abs(x - R.x) < 13 && z > R.z - 11 && z < R.z + 14) : (Math.abs(x - R.x) < 5.5 && z > R.z - 4.5 && z < R.z + 6); }); }
  function roomsDraw(fx, fz){
    (IS.chests || []).forEach(function(c){ if (Math.abs(c.x - fx) > 45 || Math.abs(c.z - fz) > 45) return; var y = c.y, w = [0.55, 0.34, 0.16], gd = [1, 0.8, 0.22];
      igCube(c.x, y + 0.45, c.z, 1.4, 0.9, 0.9, w); igCube(c.x, y + 0.92, c.z, 1.46, 0.12, 0.96, gd);
      if (c.open){ igPush(); igT(c.x, y + 0.95, c.z - 0.45); igRX(-1.1); igCube(0, 0.25, 0.45, 1.4, 0.5, 0.9, w); igPop(); }
      else { igCube(c.x, y + 1.15, c.z, 1.4, 0.45, 0.9, w); igCube(c.x, y + 0.85, c.z + 0.47, 0.25, 0.3, 0.06, gd, 0.6); igCube(c.x, y + 2.2 + Math.sin(IS.t * 3 + c.x) * 0.2, c.z, 0.35, 0.35, 0.35, [1, 0.9, 0.3], 0.8); } });
    (IS.rooms || []).forEach(function(R){
      if (Math.abs(R.x - fx) > (R.big ? 80 : 50) || Math.abs(R.z - fz) > (R.big ? 80 : 50)) return;
      if (R.big){ castleDraw(R); return; }
      var K = ROOM_KINDS[R.k], x = R.x, y = R.y, z = R.z, t = IS.t, gl = 0.6 + Math.sin(t * 3) * 0.3;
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
      isleToast('🧰 Treasure! +12 🪙  (' + n + ' of ' + IS.chests.length + ' found)', 3.2); speakAs(n === IS.chests.length ? 'You found all the treasure! Amazing explorer!' : 'Treasure! Keep exploring, there is more to find!', 'guide');
    });
  }
  function wordsQ(p){
    var pool = (FR && FR.hard) ? HARRY_WORDS.concat(TYPE_WORDS.harry) : TYPE_WORDS[p.kid] || TYPE_WORDS.effie, w, wrong = [], tries = 0, v, i;
    pool = pool.filter(function(x){ return /^[a-z]{3,10}$/.test(x); });
    w = pool[rint(0, pool.length - 1)];
    while (wrong.length < 2 && tries++ < 40){
      i = rint(0, w.length - 2); v = rint(0, 2) === 0 ? w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2) : rint(0, 1) ? w.slice(0, i + 1) + w[i] + w.slice(i + 1) : w.replace(/[aeiou]/, function(m){ return m === 'e' ? 'a' : m === 'a' ? 'u' : 'e'; });
      if (v !== w && wrong.indexOf(v) < 0) wrong.push(v);
    }
    return { show: 'Which one is spelt right?', say: 'Which one spells ' + w + '?', num: w, opts: [w].concat(wrong).sort(function(){ return Math.random() - 0.5; }), word: true };
  }
  function roomQ(){ var S = IS.inside; if (S.room.k === 'castle') return S.i % 3 === 2 ? wordsQ(S.p) : chatQ(S.p, S.i >= 4 || !!(FR && FR.hard)); return S.room.k === 'words' ? wordsQ(S.p) : chatQ(S.p, !!(FR && FR.hard)); }
  function roomEnter(p, R){
    var K = ROOM_KINDS[R.k];
    IS.inside = { room: R, p: p, i: 0, right: 0, n: R.big ? 12 : 8, t0: IS.t, left: R.big ? 150 : 90, full: R.big ? 150 : 90, q: null, opts: null, lock: false, coins: 0 };
    p.vx = p.vz = 0;
    isleSfx('', [[523, 523, 0.1, 'triangle', 0.06], [659, 659, 0.1, 'triangle', 0.06, 0.1], [784, 784, 0.16, 'triangle', 0.06, 0.2]]);
    speakAs(K.say, 'guide');
    roomNext();
  }
  function roomNext(){
    var S = IS.inside; if (!S) return;
    if (S.i >= S.n){ roomEnd(); return; }
    S.q = roomQ(); S.opts = S.q.opts ? S.q.opts.slice() : chatOpts(S.q); S.lock = false;
    if (S.i > 0) speakAs(S.q.say || S.q.show, 'guide');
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
        : h('div', { class: 'irboard' }, h('p', { class: 'irn', text: (S.room.big ? CASTLE_STAGES[Math.min(2, Math.floor(S.i / 4))] + ' · ' : '') + 'Question ' + (S.i + 1) + ' of ' + S.n }), S.q.pic ? h('p', { class: 'irpic', text: S.q.pic }) : null, h('p', { class: S.q.word ? 'irsub' : 'irq', text: S.q.show }),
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
    if (ok){ S.right++; S.coins += 3; earn(S.p, 3, 8); mission(S.p, S.room.k === 'words' ? 'write' : 'sums'); isleSfx('yes'); var rb = $('isle-room'); if (rb){ rb.classList.remove('ishk'); void rb.offsetWidth; rb.classList.add('ishk'); } }
    else isleSfx('no');
    roomPaint(ok ? pickNew(['Brilliant! ⭐', 'Yes! Well done!', 'Super! 🎉', 'Spot on!'], 'room') : 'Nearly! It was ' + S.q.num + '.', ok);
    setTimeout(function(){ if (IS && IS.inside === S){ S.i++; roomNext(); } }, ok ? 900 : 1700);
  }
  function roomEnd(){
    var S = IS.inside; if (!S) return;
    S.done = true;
    if (S.room.big && S.right >= 10){ S.coins += 30; earn(S.p, 30, 50); var LK = IS.look[S.p.id]; if (LK){ LK.wear = Object.assign({}, LK.wear, { hat: 'crown' }); IS.net.dirty = true; } jingle(true); isleSfx('boom'); }
    else if (!S.room.big && S.right === S.n){ S.coins += 10; earn(S.p, 10, 20); jingle(true); } else jingle(false);
    speakAs(S.right === S.n ? 'Amazing! All ' + S.n + ' right! Here is a bonus!' : 'Well done! You got ' + S.right + ' out of ' + S.n + '!', 'guide');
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
