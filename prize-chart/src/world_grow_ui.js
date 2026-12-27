  /* ---------- grow into a friendly giant (Adam, 27 Dec 2026: "more of a mission accomplished game… they get to grow… friendly giants…
     fun tasks with small amounts of learning… a choice to who they want to upgrade to… 10 different levels of upgrade") ----------
     Ten levels. Each is one mission: something fun to do, a few right answers and some coins. Mission accomplished: they pick (first which
     giant to be, then one of three upgrades at every level) and grow. V.grow[kid] = { l level, t a c how far on this mission, k giant,
     on 1 = be the giant, 0 = be me, u { level: 0–2 }, m missions after level ten }. Getting on a ride or going indoors: they are
     themselves again for a while. Friends see it too (look.grow). */
  var GIANTS = {
    fluff: { icon: '🟣', name: 'Fluff', a: [0.56, 0.3, 0.86], b: [0.78, 0.5, 1], c: [1, 0.86, 0.5] },
    rocky: { icon: '🪨', name: 'Rocky', a: [0.47, 0.52, 0.6], b: [0.66, 0.7, 0.76], c: [0.4, 0.68, 0.26] },
    stomp: { icon: '🦖', name: 'Stomper', a: [0.2, 0.66, 0.3], b: [0.42, 0.82, 0.38], c: [1, 0.9, 0.58] },
    yeti: { icon: '❄️', name: 'Yeti', a: [0.8, 0.9, 0.98], b: [1, 1, 1], c: [0.42, 0.66, 0.9] },
    robo: { icon: '🤖', name: 'Robo', a: [0.95, 0.46, 0.14], b: [1, 0.68, 0.26], c: [0.86, 0.9, 0.95] },
    big: { icon: '🧔', name: 'Big Ben', a: [0.2, 0.52, 0.34], b: [0.34, 0.68, 0.42], c: [0.86, 0.42, 0.14] }
  };
  var GIANT_IDS = Object.keys(GIANTS);
  var GROW_H = [1.7, 2, 2.3, 2.6, 3, 3.4, 3.8, 4.3, 4.8, 5.3, 6];
  /* what each level's upgrade can be: three to pick from */
  var GROW_UP = {
    2: ['Colour', ['🔴', 'Red'], ['🔵', 'Blue'], ['🩷', 'Pink']], 3: ['Head', ['🐂', 'Horns'], ['🐰', 'Bunny ears'], ['📡', 'Wobblers']], 4: ['Feet', ['🥾', 'Big boots'], ['👟', 'Trainers'], ['🧦', 'Stripy socks']],
    5: ['Back', ['🦋', 'Wings'], ['🦸', 'Cape'], ['🚀', 'Rocket']], 6: ['Neck', ['🧣', 'Scarf'], ['🎀', 'Bow tie'], ['🏅', 'Medal']], 7: ['Hand', ['🍭', 'Lolly'], ['🔨', 'Hammer'], ['🌻', 'Flower']],
    8: ['Hat', ['👑', 'Crown'], ['🎩', 'Top hat'], ['🥳', 'Party hat']], 9: ['Trail', ['⭐', 'Stars'], ['🌈', 'Rainbow'], ['💗', 'Hearts']], 10: ['Mega', ['🏆', 'Gold'], ['💎', 'Diamond'], ['🌌', 'Space']]
  };
  /* The missions: [the fun thing, how many, right answers, coins to win]. The last one comes round again and again. */
  var GROW_M = [['flip', 3, 3, 10], ['ride', 1, 4, 15], ['fire', 1, 5, 20], ['mine', 1, 6, 30], ['amb', 1, 8, 40], ['stomp', 10, 8, 50], ['pol', 1, 10, 60], ['warp', 3, 10, 70], ['roar', 10, 12, 80], ['rescue', 3, 15, 100], ['rescue', 1, 10, 60]];
  var GROW_T = { flip: ['🤸', 'Do 3 somersaults', 'Tap Jump twice!'], ride: ['🚲', 'Go for a ride'], fire: ['🚒', 'Put out a fire'], mine: ['🛒', 'Finish the cart ride'], amb: ['🚑', 'Help someone who’s hurt'], stomp: ['🦶', 'Do 10 giant stomps', 'Jump and land!'], pol: ['🚓', 'Catch the cheeky fox'], warp: ['🗺️', 'Visit 3 places on the map'], roar: ['📣', 'Do 10 big roars', 'Tap Roar!'], rescue: ['🚨', 'Go on 3 rescues'] };
  function growOf(kid){ V.grow = V.grow || {}; return V.grow[kid] || (V.grow[kid] = { l: 0, t: 0, a: 0, c: 0, k: '', on: 1, u: {}, m: 0 }); }
  function growM(G){ return GROW_M[Math.min(10, G.l)]; }
  function growReady(G){ var M = growM(G); return G.t >= M[1] && G.a >= M[2] && G.c >= M[3]; }
  function growBusy(){ return !!(IS && IS.growUI); }
  /* Tidy what came from another iPad or from this one's store. */
  function growIn(x){ var u = {}, i, v; if (!x || typeof x !== 'object' || !GIANTS[x.k]) return null; for (i = 2; i <= 10; i++){ v = x.u && x.u[i]; if (v === 0 || v === 1 || v === 2) u[i] = v; } return { k: x.k, l: Math.max(1, Math.min(10, Math.floor(+x.l) || 1)), u: u }; }
  function growPrefs(o){ var out = {}; if (o && typeof o === 'object') Object.keys(o).forEach(function(id){ var S = o[id], G; function n(v, hi){ return Math.max(0, Math.min(hi, Math.floor(+v) || 0)); } if (!/^[a-z]{3,8}$/.test(id) || !S || typeof S !== 'object') return; G = growIn(S); out[id] = { l: n(S.l, 10), t: n(S.t, 99), a: n(S.a, 999), c: n(S.c, 9999), k: G ? G.k : '', on: S.on === 0 ? 0 : 1, u: G ? G.u : {}, m: n(S.m, 9999) }; if (!G) out[id].l = 0; }); return out; }
  function growLook(p){      /* the giant they are just now, or null */
    var G; if (!p || !IS || rideOf(p) || p.mount || p.ride >= 0) return null;
    if (!p.local) return (IS.look[p.id] && IS.look[p.id].grow) || null;
    if (IS.shopUI || IS.inside) return null; G = growOf(p.kid); return G.on && GIANTS[G.k] && G.l > 0 ? G : null;
  }
  function growSend(p){ var G = growOf(p.kid); return G.on && GIANTS[G.k] && G.l > 0 ? { k: G.k, l: G.l, u: G.u } : null; }
  function growNow(p){ var h = IS && IS.gh && IS.gh[p.id]; return h || 1.7; }
  function growOver(p){ return Math.max(0, growNow(p) - 1.7); }      /* how much taller than a child: names and bubbles go up by this */
  function growCount(p, k, n){ var G, M, was; if (!p || !p.local || !(n > 0)) return; G = growOf(p.kid); M = growM(G); was = growReady(G); G[k] = Math.min(M[k === 'a' ? 2 : 3], G[k] + n); IS.saveAt = IS.saveAt || IS.t + 2; if (!was) growPill(); }
  function growTask(p, k){
    var G, M, T; if (!p || !p.local) return; G = growOf(p.kid); M = growM(G); if (M[0] !== k || G.t >= M[1]) return;
    G.t++; IS.saveAt = IS.t + 2; growPill(); T = GROW_T[k];
    if (G.t >= M[1]){ if (!growReady(G)) isleToast('✅ ' + T[0] + ' Done!', 2.6); isleSfx('yes'); } else if (M[1] > 1) isleToast(T[0] + ' ' + G.t + ' of ' + M[1], 1.3);
  }
  /* ---- every step ---- */
  function growFree(p){
    var g = IS.g, k, R = IS.rescue; if (IS.step !== 'play' || IS.title || IS.chat || IS.inside || IS.qq || IS.zooUI || IS.shopUI || IS.mapUI || IS.typing || IS.book || IS.ridePlay || IS.team || p.race || p.act || p.task || p.dead > 0) return false;
    if (IS.fired && IS.t < (IS.endAt || 0)) return false;
    if (p.ride >= 0){ k = g.rides[p.ride].k; if (R && R.p === p && !(R.st === 'free' || R.st === 'won' && R.t > 2.4) || (k === 'plane' && p.alt > 0.6) || k === 'boat'){ if (!IS.growTold && !(R && R.st !== 'free')){ IS.growTold = 1; isleToast('🎯 Mission accomplished! Get off to grow!', 3.5); } return false; } ISLE.getOff(g, p, true); return false; }
    if (p.mount){ p.mount = ''; shopHud(); }
    return !!p.ground;
  }
  function growStep(dt){
    var U = IS.growUI, root = $('isle'), me = null; IS.gh = IS.gh || {};
    IS.g.players.forEach(function(p){
      var L = growLook(p), h = L ? GROW_H[L.l] : 1.7, c = IS.gh[p.id] || h, big, w; if (U && U.p === p && U.mode === 'grow') h = growPulse(U);
      IS.gh[p.id] = c = Math.abs(h - c) < 0.01 || (U && U.p === p) ? h : c + (h - c) * Math.min(1, dt * 7);
      if (!p.local) return; if (!me) me = p; big = !!L && c > 1.9; p.big = big ? Math.min(0.85, c * 0.19) : 0; if (big && (IS.rooms || []).some(function(R){ return Math.abs(R.x - p.x) < 11 && Math.abs(R.z + (R.dz || 3) - p.z) < 11; })) p.big = 0.3;      /* they squeeze up to get to a door */
      p.fast = big ? 1 + Math.min(0.22, (c - 1.7) * 0.055) : 1; p.hop = big ? 1 + Math.min(0.2, (c - 1.7) * 0.05) : 1;
      w = big ? '1' : ''; if (IS.growBtn !== w && p === me){ IS.growBtn = w; if (root) root.classList.toggle('giant', big); }
      if (big && L.l >= 9 && L.u[9] != null && (p.speed || 0) > 2 && (IS.trailT || 0) < IS.t){ IS.trailT = IS.t + 0.09; w = L.u[9] === 0 ? [1, 0.85, 0.25] : L.u[9] === 2 ? [1, 0.45, 0.7] : isleHue(IS.t * 0.5); islePuff(p.x - Math.sin(p.yaw) * c * 0.2, p.y + c * (0.1 + Math.random() * 0.4), p.z - Math.cos(p.yaw) * c * 0.2, 2, w, 1.4, 0.9, 0.06 * c); }
      if (big && p.ground && (p.speed || 0) > 1 && c > 2.9){ var st = Math.floor((IS.gph && IS.gph[p.id] || 0) / Math.PI); if (IS.growFoot !== st){ IS.growFoot = st; isleSfx('', [[70, 42, 0.09, 'sine', Math.min(0.09, 0.02 * c)]]); islePuff(p.x, p.y + 0.1, p.z, 4, [0.85, 0.82, 0.72], 0.9, 0, 0.05 * c); } }
      if (!U && growReady(growOf(p.kid)) && growFree(p)) growDone(p);
    });
    U = IS.growUI; if (!U) return; U.t += dt; U.p.vx = U.p.vz = 0; U.p.ctl.jump = U.p.ctl.jump2 = false;
    if (U.mode === 'grow'){
      if (!U.boom && U.t > 1.5){ U.boom = 1; isleShakeHd(); isleSfx('boom'); jingle(true); isleConfetti(U.p.x, U.p.y + U.to * 0.8, U.p.z, 110); islePuff(U.p.x, U.p.y + 0.1, U.p.z, 16, [1, 0.95, 0.8], 1.2, 0.4, 0.13); U.p.roar = IS.t; growVoice(U.to); growPaint(); }
      if (U.t > 4.1) growClose();
    }
  }
  function isleHue(t){ function f(n){ return 0.55 + 0.45 * Math.cos(6.283 * (t + n)); } return [f(0), f(0.33), f(0.66)]; }
  function growPulse(U){ var t = U.t, k; if (t > 1.5) return U.to * (1 + Math.max(0, 0.16 - (t - 1.5) * 0.4) * Math.sin((t - 1.5) * 16)); k = Math.floor(t * 7) % 2; return U.from + (U.to - U.from) * (k ? Math.min(1, 0.25 + t * 0.5) : t * 0.2); }
  function growVoice(h){ var f = Math.max(0.42, 1.15 - h * 0.12); isleSfx('', [[330 * f, 210 * f, 0.18, 'sawtooth', 0.05], [230 * f, 120 * f, 0.55, 'sawtooth', 0.075, 0.14], [118 * f, 66 * f, 0.6, 'square', 0.03, 0.14], [470 * f, 640 * f, 0.12, 'triangle', 0.05, 0.75]]); }
  function growRoar(p){
    if (!p || !growLook(p) || IS.t - (p.roar || -9) < 0.75 || growBusy()) return; p.roar = IS.t; growVoice(growNow(p)); if (growNow(p) > 2.9) isleShakeHd(); growTask(p, 'roar');
    var h = growNow(p), k; for (k = 0; k < 14; k++){ var a = p.yaw + (k / 13 - 0.5) * 1.3; islePuff(p.x + Math.sin(a) * h * 0.35, p.y + h * 0.7, p.z + Math.cos(a) * h * 0.35, 1, [1, 0.95, 0.6], 1.6, 0.5, 0.05 * h); }
    IS.g.npcs.forEach(function(n){ if (Math.hypot(n.x - p.x, n.z - p.z) < 12) n.talk = IS.t + 1.6; });
  }
  function growLand(p, air){ var h; if (!p.local || !growLook(p)) return; h = growNow(p); growTask(p, 'stomp'); isleSfx('', [[95, 38, 0.24, 'sine', 0.12]]); if (h > 2.4) isleShakeHd(); islePuff(p.x, p.y + 0.15, p.z, 16, [0.9, 0.85, 0.72], 1.6 + h * 0.5, 0, 0.06 * h); void air; }
  /* ---- mission accomplished, pick, grow ---- */
  function growOpenUI(p, mode){ var root = $('isle'); IS.growUI = { p: p, mode: mode, t: 0, at: Date.now() }; p.ctl.mx = p.ctl.mz = 0; growAim(IS.growUI); if (root) root.classList.add('growing'); growPaint(); }
  function growDone(p){
    var G = growOf(p.kid); IS.growTold = 0; jingle(true); isleConfetti(p.x, p.y + growNow(p) + 0.6, p.z, 70); IS.cheer[p.id] = IS.t + 2.2;
    if (G.l >= 10){ G.t = G.a = G.c = 0; G.m++; earn(p, 50, 60); isleToast('🎯 Mission accomplished! +' + coinsFor(50) + ' 🪙', 4); speakOk('Mission accomplished!', 'guide'); savePrefs(); growPill(); return; }
    growOpenUI(p, 'pick'); speakOk('Mission accomplished! ' + (G.l ? 'Pick your upgrade!' : 'Pick your giant!'), 'guide');
  }
  function growPick(v){
    var U = IS.growUI, p, G, from; if (!U || U.mode !== 'pick' || Date.now() - U.at < 700) return; p = U.p; G = growOf(p.kid); from = growLook(p) ? GROW_H[G.l] : 1.7;
    if (!G.l){ if (!GIANTS[v]) return; G.k = v; } else { v = +v; if (!(v >= 0 && v <= 2)) return; if (G.l >= 1) G.u[G.l + 1] = v; }
    G.l++; G.on = 1; G.t = G.a = G.c = 0; U.mode = 'grow'; U.t = 0; U.boom = 0; U.from = from; U.to = GROW_H[G.l]; IS.net.dirty = true; savePrefs();
    isleSfx('', [[260, 520, 0.2, 'triangle', 0.07], [330, 660, 0.2, 'triangle', 0.07, 0.28], [390, 780, 0.2, 'triangle', 0.07, 0.56], [520, 1040, 0.4, 'triangle', 0.08, 0.84]]); growPaint(); growPill();
  }
  function growClose(){ var el = $('isle-grow'), root = $('isle'); if (el) el.remove(); if (root) root.classList.remove('growing'); if (!IS || !IS.growUI) return; IS.growUI = null; growPill(); IS.net.dirty = true; IS.saveAt = IS.t + 0.5; }
  function growPanel(p){ if (!IS || IS.step !== 'play' || IS.title || IS.growUI || !growFreeUI(p)) return; isleSfx('pop'); growOpenUI(p, 'panel'); }
  function growFreeUI(p){ return !(IS.inside || IS.zooUI || IS.shopUI || IS.mapUI || IS.typing || IS.book || IS.ridePlay || IS.qq || rescueScene()) && !!p; }
  function growGo(){      /* off to where the mission is */
    var U = IS.growUI, k, M = IS.mineAt, S = IS.station, p, r, best = null, bd = 1e9; if (!U) return; p = U.p; k = growM(growOf(p.kid))[0]; growClose();
    if (k === 'mine' && M) mapGo({ icon: '🛒', name: mineTheme().name, x: M.x - 2.3, z: M.z + 8.5 });
    else if (/fire|amb|pol|rescue/.test(k) && S){ if (p.ride >= 0) return; mapGo({ icon: '🚨', name: 'Rescue Station', x: S.x + 2.2, z: S.z + 14.4 }); }
    else if (k === 'ride'){ (IS.g.rides || []).forEach(function(q){ var d = Math.hypot(q.x - p.x, q.z - p.z); if (q.by || RESCUE[q.k] || q.k === 'boat' || q.k === 'plane') return; if (d < bd){ bd = d; best = q; } }); r = best; if (r) mapGo({ icon: '🚲', name: 'Hop on', x: r.x + 1.2, z: r.z + 1 }); }
    else if (k === 'warp') mapOpen(); else if (GROW_T[k][2]) isleToast(GROW_T[k][0] + ' ' + GROW_T[k][2], 3);
  }
  /* ---- on the screen ---- */
  function growPill(){
    var el = $('isle-miss'), p = IS && IS.g && IS.g.players.filter(function(q){ return q.local; })[0], G, M, T; if (!el || !p) return; G = growOf(p.kid); M = growM(G); T = GROW_T[M[0]];
    el.textContent = ''; el.setAttribute('data-done', growReady(G) ? '1' : '0'); el.setAttribute('aria-label', 'Mission: ' + T[1]);
    add(el, [h('span', { class: 'gpl', text: '🎯' }), h('i', { class: G.t >= M[1] ? 'ok' : '', text: T[0] }), h('i', { class: G.a >= M[2] ? 'ok' : '', text: '🧠' }), h('i', { class: G.c >= M[3] ? 'ok' : '', text: '🪙' })]);
  }
  function growPaint(){
    var U = IS.growUI, root = $('isle'), el = $('isle-grow'), p, G, M, T, kids = [], loc, i, row; if (!U || !root) return; p = U.p; G = growOf(p.kid); M = growM(G); T = GROW_T[M[0]];
    if (!el){ el = h('div', { class: 'igr', id: 'isle-grow', role: 'dialog', 'aria-label': 'My giant' }); el.addEventListener('click', growClick); root.appendChild(el); }
    el.textContent = ''; el.setAttribute('data-mode', U.mode);
    function step(ic, text, n, of){ var ok = n >= of; return h('div', { class: 'igs' + (ok ? ' ok' : '') }, h('span', { class: 'igi', text: ok ? '✅' : ic }), h('span', { class: 'igt' }, h('b', { text: text }), h('span', { class: 'igb' }, h('i', { style: { width: Math.round(Math.min(1, n / of) * 100) + '%' } }))), h('em', { text: n + '/' + of })); }
    function card(v, ic, name, on, cls){ return h('button', { type: 'button', class: cls || 'igc', id: 'grow-' + String(v).replace(':', '-'), 'data-g': String(v), 'aria-pressed': String(!!on), 'aria-label': name }, h('span', { text: ic }), cls ? null : h('b', { text: name })); }
    if (U.mode === 'pick'){
      kids.push(h('div', { class: 'igw' }, h('b', { text: 'Mission accomplished!' })));
      kids.push(h('div', { class: 'igk' }, h('p', { class: 'igh', text: G.l ? 'Pick your upgrade' : 'Who will you grow into?' }), h('div', { class: 'igcs' + (G.l ? '' : ' six') }, G.l ? [0, 1, 2].map(function(n){ var o = GROW_UP[G.l + 1][n + 1]; return card(n, o[0], o[1]); }) : GIANT_IDS.map(function(k){ return card(k, GIANTS[k].icon, GIANTS[k].name); }))));
    } else if (U.mode === 'grow'){ if (U.boom) kids.push(h('div', { class: 'igw' }, h('b', { text: 'Level ' + G.l + '!' }), h('span', { text: G.l >= 10 ? 'You’re a MEGA giant!' : 'You grew!' }))); }
    else {
      loc = IS.g.players.filter(function(q){ return q.local; });
      kids.push(h('div', { class: 'igk' }, h('div', { class: 'igtop' }, h('p', { class: 'igh', text: (loc.length > 1 ? nameOf(p) + ' · ' : '') + (G.l >= 10 ? '🏆 Mega giant' : 'Mission ' + (G.l + 1) + ' of 10') }), loc.length > 1 ? h('button', { type: 'button', class: 'igo', 'data-g': 'who', text: nameOf(loc[loc[0] === p ? 1 : 0]) }) : null, h('button', { type: 'button', class: 'igx', id: 'grow-x', 'data-g': 'x', 'aria-label': 'Close', text: '×' })),
        h('div', { class: 'igm' }, step(T[0], T[1].replace('3 rescues', M[1] > 1 ? '3 rescues' : 'a rescue'), G.t, M[1]), step('🧠', 'Right answers', G.a, M[2]), step('🪙', 'Win coins', G.c, M[3])),
        G.t < M[1] ? h('button', { type: 'button', class: 'igo big', id: 'grow-go', 'data-g': 'go', text: 'Go! ➜' }) : null,
        G.l ? h('div', { class: 'igr1' }, card('me', '🧒', 'Me', !G.on, 'igd'), GIANT_IDS.map(function(k){ return card('k:' + k, GIANTS[k].icon, GIANTS[k].name, G.on && G.k === k, 'igd'); })) : null,
        G.l > 1 && G.on ? h('div', { class: 'igr1 ups' }, (function(){ row = []; for (i = 2; i <= G.l; i++) row.push(h('span', { class: 'igu' }, [0, 1, 2].map(function(n){ return card('u:' + i + '_' + n, GROW_UP[i][n + 1][0], GROW_UP[i][n + 1][1], G.u[i] === n, 'igd'); }))); return row; })()) : null));
    }
    add(el, kids); el.querySelectorAll && [].forEach.call(el.querySelectorAll('.igr1'), function(q, n){ if (U.sc && U.sc[n]) q.scrollLeft = U.sc[n]; });
  }
  function growClick(ev){
    var b = ev.target.closest && ev.target.closest('[data-g]'), U = IS && IS.growUI, v, G, m, loc; if (!b || !U) return; ev.stopPropagation(); v = b.getAttribute('data-g');
    if (U.mode === 'pick'){ growPick(v); return; } if (U.mode !== 'panel' || Date.now() - U.at < 260) return; G = growOf(U.p.kid);
    if (v === 'x'){ growClose(); return; } if (v === 'go'){ growGo(); return; }
    U.sc = [].map.call($('isle-grow').querySelectorAll('.igr1'), function(q){ return q.scrollLeft; });
    if (v === 'who'){ loc = IS.g.players.filter(function(q){ return q.local; }); U.p = loc[loc[0] === U.p ? 1 : 0]; }
    else if (v === 'me'){ G.on = 0; } else if ((m = /^k:(\w+)$/.exec(v)) && GIANTS[m[1]] && G.l){ G.k = m[1]; G.on = 1; } else if ((m = /^u:(\d+)_([012])$/.exec(v)) && +m[1] <= G.l) G.u[m[1]] = +m[2];
    isleSfx('pop'); IS.net.dirty = true; IS.saveAt = IS.t + 0.5; growPaint();
  }
  /* Which way round to look from: the side with no wall, tree or block in the way. */
  function growAim(U){
    var p = U.p, G = growOf(p.kid), ht = U.mode === 'panel' ? growNow(p) : GROW_H[Math.min(10, G.l + 1)], d = (ht * 2.75 + 1.6) * (IG.w < IG.h * 1.15 ? 1.15 / Math.max(0.5, IG.w / IG.h) : 1), bs = 1e9, tr = ISLE.decor().filter(function(o){ return o.t === 'pine' && Math.abs(o.x - p.x) < 40 && Math.abs(o.z - p.z) < 40; });
    [0.42, -0.42, 0.9, -0.9, 1.4, -1.4, 2, -2, 2.6, 3.1].forEach(function(a, n){ var s = n * 0.35, k, u, x, z, y; for (k = 1; k <= 14; k++){ u = k / 14; x = p.x + Math.sin(p.yaw + a) * d * u; z = p.z + Math.cos(p.yaw + a) * d * u; y = p.y + ht * 0.2 + u * d * 0.12; if (ISLE.blockedAt(null, x, z, y - 0.3) || ISLE.groundAt(x, z) > y) s += 2; tr.forEach(function(o){ if (Math.hypot(o.x - x, o.z - z) < 2.6) s += 2; }); } if (s < bs){ bs = s; U.side = a; } });
    if (bs > 3) U.high = 1;
  }
  /* round to the front to see them grow; the sheet is along the bottom, so they stand in the top part */
  function growCam(){ var U = IS && IS.growUI, p, ht; if (!U) return null; p = U.p; ht = U.mode === 'grow' ? Math.max(U.from, U.to) : growNow(p); return { x: p.x, y: p.y, z: p.z, d: ht * (U.mode === 'grow' ? 2.1 : 2.75) + 1.6, yaw: p.yaw + (U.side == null ? 0.42 : U.side), pitch: U.high ? 0.55 : 0.12, up: ht * (U.mode === 'grow' ? 0.55 : 0.2) }; }
  function growView(){ var m = 1.7; if (IS && IS.g) IS.g.players.forEach(function(p){ if (p.local) m = Math.max(m, growNow(p)); }); return m / 1.7; }
  /* ---------- the giants themselves, built here: two units tall, facing +z ---------- */
  function giantPal(k, L){ var G = GIANTS[k], a = G.a, b = G.b, c = G.c, u = L.u, q; if (u[2] != null){ q = [[[0.84, 0.16, 0.15], [1, 0.4, 0.3]], [[0.12, 0.36, 0.86], [0.34, 0.62, 1]], [[0.95, 0.36, 0.64], [1, 0.62, 0.8]]][u[2]]; a = q[0]; b = q[1]; } if (u[10] === 0){ a = [0.95, 0.66, 0.08]; b = [1, 0.86, 0.3]; c = [1, 0.95, 0.65]; } else if (u[10] === 1){ a = [0.42, 0.84, 0.95]; b = [0.8, 0.97, 1]; c = [0.95, 1, 1]; } else if (u[10] === 2){ a = [0.13, 0.09, 0.36]; b = [0.42, 0.2, 0.66]; c = [0.95, 0.5, 0.85]; } return { a: a, b: b, c: c }; }
  function giantMake(k, L){ return function(T){
    var G = new T.Group(), Q = {}, N = {}, C = giantPal(k, L), u = L.u, dark = [0.1, 0.08, 0.12], white = [1, 1, 1], hipY = 0.5, i, a, g, sd, skin = [0.98, 0.76, 0.6];
    var glow = u[10] != null, M = new T.MeshStandardMaterial({ vertexColors: true, roughness: u[10] === 1 ? 0.15 : u[10] === 0 ? 0.3 : 0.82, metalness: 0 }), MG = new T.MeshBasicMaterial({ vertexColors: true }); if (glow) M.emissive = new T.Color().setRGB(C.a[0] * 0.22, C.a[1] * 0.2, C.a[2] * 0.22);
    function node(n, par, x, y, z){ var o = new T.Group(); o.name = n; o.position.set(x, y, z); (par ? N[par] : G).add(o); N[n] = o; Q[n] = []; Q[n + '*'] = []; return o; }
    function put(n, g, c, top){ g.computeBoundingBox(); Q[n].push({ g: g, c: c, top: top || c, lo: g.boundingBox.min.y, hi: g.boundingBox.max.y }); return g; }
    function sph(n, x, y, z, rx, ry, rz, c, top, det){ var q = new T.SphereGeometry(1, det || 20, det ? Math.max(6, det - 4) : 14); q.scale(rx, ry, rz); q.translate(x, y, z); return put(n, q, c, top); }
    function cyl(n, x, y, z, r1, r2, hh, c, top, rx, rz, seg){ var q = new T.CylinderGeometry(r1, r2, hh, seg || 16); if (rx) q.rotateX(rx); if (rz) q.rotateZ(rz); q.translate(x, y, z); return put(n, q, c, top); }
    function cone(n, x, y, z, r, hh, c, top, rx, rz){ return cyl(n, x, y, z, 0.001, r, hh, c, top, rx, rz, 12); }
    function box(n, w, hh, l, x, y, z, c, top, bev){ return put(n, rvBox(T, w, hh, l, x, y, z, bev == null ? 0.05 : bev), c, top); }
    function rock(n, x, y, z, rx, ry, rz, c, top, seed){ var q = new T.IcosahedronGeometry(1, 1), at, v = new T.Vector3(), j, m; q = q.index ? q.toNonIndexed() : q; at = q.getAttribute('position'); for (j = 0; j < at.count; j++){ v.fromBufferAttribute(at, j); m = 1 + 0.13 * Math.sin(v.x * 9.1 + seed) * Math.cos(v.y * 7.3 + seed * 2) + 0.07 * Math.sin(v.z * 11 + seed * 3); at.setXYZ(j, v.x * m * rx + x, v.y * m * ry + y, v.z * m * rz + z); } q.computeVertexNormals(); return put(n, q, c, top); }
    var V0 = new T.Vector3(0, 1, 0);
    function fur(n, x, y, z, rx, ry, rz, cnt, len, c, tip, skip){ var j, t, yy, r, d = new T.Vector3(), w = new T.Vector3(), q, qn = new T.Quaternion(); for (j = 0; j < cnt; j++){ yy = 1 - (j + 0.5) / cnt * 2; r = Math.sqrt(1 - yy * yy); t = j * 2.39996; d.set(Math.cos(t) * r, yy, Math.sin(t) * r); if (skip && skip(d)) continue; w.set(d.x, d.y * 0.8 - 0.62, d.z).normalize(); q = new T.ConeGeometry(len * 0.4, len * (0.85 + (j % 5) * 0.09), 5, 1, true); q.translate(0, len * 0.3, 0); qn.setFromUnitVectors(V0, w); q.applyQuaternion(qn); q.translate(x + d.x * rx, y + d.y * ry, z + d.z * rz); var K = (j % 3) * 0.05; Q[n].push({ g: q, c: [c[0] * (1 - K), c[1] * (1 - K), c[2] * (1 - K)], top: tip, lo: y - ry, hi: y + ry }); } }
    function eye(x, y, z, r, iris, big){ sph('Eyes', x, y, z, r, r * 1.08, r * 0.6, white); sph('Eyes', x * 0.96, y - r * 0.04, z + r * 0.42, r * 0.58, r * 0.62, r * 0.3, iris); sph('Eyes', x * 0.95, y - r * 0.04, z + r * 0.6, r * 0.34, r * 0.38, r * 0.2, dark); sph('Eyes*', x * 0.95 + r * 0.2, y + r * 0.22, z + r * 0.74, r * 0.13, r * 0.13, r * 0.08, white, white, 8); void big; }
    function smile(y, z, r){ var q = new T.SphereGeometry(1, 18, 8, 0, 6.2832, Math.PI / 2, Math.PI / 2); q.scale(r * 1.15, r * 0.78, 0.07); q.translate(0, r * 0.2, 0); put('Mouth', q, [0.4, 0.05, 0.12]); q = new T.TorusGeometry(r * 1.15, 0.016, 6, 16, 0.5); sph('Mouth', 0, -r * 0.32, 0.035, r * 0.55, r * 0.2, 0.035, [1, 0.45, 0.5]); [-1, 1].forEach(function(x){ sph('Mouth', x * r * 1.16, r * 0.24, 0, 0.026, 0.026, 0.03, [0.3, 0.05, 0.1], null, 8); });      /* a big open smile, turned up at the ends */ N.Mouth.position.set(0, y, z); }
    node('Torso', '', 0, hipY, 0); node('Head', 'Torso', 0, 0.96, 0.02); node('Eyes', 'Head', 0, 0, 0); node('Mouth', 'Head', 0, 0, 0); node('Back', 'Torso', 0, 0.5, -0.3);
    var arm = { fluff: [0.52, 0.66, 0.42], rocky: [0.62, 0.72, 0.52], stomp: [0.46, 0.62, 0.34], yeti: [0.6, 0.74, 0.62], robo: [0.56, 0.72, 0.48], big: [0.54, 0.74, 0.48] }[k], legX = { fluff: 0.24, rocky: 0.27, stomp: 0.27, yeti: 0.24, robo: 0.22, big: 0.2 }[k];
    ['L', 'R'].forEach(function(s){ sd = s === 'L' ? 1 : -1; node('arm' + s, 'Torso', sd * arm[0], arm[1], 0); node('Fist' + s, 'arm' + s, sd * 0.04, -arm[2], 0.02); node('leg' + s, '', sd * legX, hipY, 0); });
    if (k === 'fluff'){
      sph('Torso', 0, 0.36, 0, 0.5, 0.52, 0.46, C.a, C.b); fur('Torso', 0, 0.36, 0, 0.49, 0.5, 0.45, 230, 0.2, C.a, C.b, function(d){ return d.z > 0.72 && d.y < 0.45; }); sph('Torso', 0, 0.32, 0.17, 0.33, 0.36, 0.33, C.c);
      sph('Head', 0, 0, 0, 0.42, 0.42, 0.4, C.a, C.b); fur('Head', 0, 0, 0, 0.41, 0.42, 0.39, 220, 0.18, C.a, C.b, function(d){ return d.z > 0.45 && d.y > -0.72 && d.y < 0.72; });
      eye(0, 0.09, 0.33, 0.21, [0.15, 0.62, 0.5]); smile(-0.2, 0.37, 0.15); [-0.07, 0.07].forEach(function(x){ cone('Mouth', x, 0.02, 0.05, 0.03, 0.07, white, white, Math.PI); });
      ['L', 'R'].forEach(function(s){ sph('arm' + s, 0, -0.19, 0, 0.13, 0.26, 0.13, C.a, C.b); fur('arm' + s, 0, -0.18, 0, 0.12, 0.25, 0.12, 70, 0.13, C.a, C.b); sph('Fist' + s, 0, 0, 0, 0.13, 0.12, 0.13, C.c); sph('leg' + s, 0, -0.2, 0, 0.17, 0.26, 0.17, C.a, C.b); fur('leg' + s, 0, -0.16, 0, 0.16, 0.22, 0.16, 60, 0.13, C.a, C.b); sph('leg' + s, 0, -0.42, 0.09, 0.19, 0.1, 0.26, C.c); });
    } else if (k === 'rocky'){
      rock('Torso', 0, 0.42, 0, 0.55, 0.5, 0.42, C.a, C.b, 1); rock('Torso', 0, 0.06, 0, 0.38, 0.22, 0.32, C.a, C.a, 5); rock('Head', 0, 0.02, 0.02, 0.4, 0.37, 0.36, C.a, C.b, 3); rock('Head', 0, 0.21, 0.26, 0.34, 0.07, 0.13, C.a, C.a, 7);
      sph('Head', 0, 0.31, -0.03, 0.34, 0.13, 0.31, C.c, [0.55, 0.82, 0.35], 12); sph('Torso', 0.4, 0.8, -0.02, 0.24, 0.1, 0.24, C.c, [0.55, 0.82, 0.35], 12); sph('Torso', -0.42, 0.79, 0, 0.2, 0.09, 0.22, C.c, [0.55, 0.82, 0.35], 12);
      [[0.46, 0.9, 0.08, [1, 0.45, 0.65]], [0.33, 0.9, -0.1, [1, 0.85, 0.3]], [-0.44, 0.88, 0.05, [1, 1, 1]]].forEach(function(f){ for (i = 0; i < 5; i++) sph('Torso', f[0] + Math.cos(i * 1.257) * 0.045, f[1], f[2] + Math.sin(i * 1.257) * 0.045, 0.032, 0.016, 0.032, f[3], f[3], 8); sph('Torso', f[0], f[1] + 0.01, f[2], 0.026, 0.022, 0.026, [1, 0.8, 0.2], null, 8); });
      [-0.15, 0.15].forEach(function(x){ sph('Eyes', x, 0.07, 0.32, 0.105, 0.115, 0.07, [1, 0.93, 0.6]); sph('Eyes', x, 0.06, 0.375, 0.055, 0.065, 0.035, dark); sph('Eyes*', x + 0.025, 0.095, 0.405, 0.018, 0.018, 0.01, white, white, 8); }); smile(-0.15, 0.36, 0.13);
      ['L', 'R'].forEach(function(s, n){ rock('arm' + s, 0, -0.12, 0, 0.17, 0.2, 0.17, C.a, C.b, 11 + n); rock('arm' + s, 0, -0.38, 0.01, 0.2, 0.2, 0.2, C.a, C.b, 15 + n); rock('Fist' + s, 0, -0.06, 0.03, 0.21, 0.18, 0.21, C.a, C.b, 19 + n); rock('leg' + s, 0, -0.17, 0, 0.2, 0.22, 0.2, C.a, C.b, 23 + n); rock('leg' + s, 0, -0.39, 0.06, 0.24, 0.13, 0.29, C.a, C.b, 27 + n); });
    } else if (k === 'stomp'){
      sph('Torso', 0, 0.36, -0.02, 0.46, 0.55, 0.44, C.a, C.b); sph('Torso', 0, 0.32, 0.13, 0.34, 0.46, 0.34, C.c); for (i = 0; i < 5; i++) sph('Torso', 0, 0.02 + i * 0.15, 0.42 + Math.sin((i + 0.6) * 0.65) * 0.045 - 0.0, 0.2 - Math.abs(i - 2) * 0.03, 0.012, 0.045, [0.92, 0.74, 0.36], null, 10);
      sph('Head', 0, 0.06, -0.03, 0.36, 0.34, 0.36, C.a, C.b); sph('Head', 0, -0.07, 0.25, 0.3, 0.2, 0.28, C.a, C.b); [-0.09, 0.09].forEach(function(x){ sph('Head', x, 0.045, 0.48, 0.03, 0.022, 0.03, [0.08, 0.3, 0.12], null, 8); });
      [-0.2, 0.2].forEach(function(x){ sph('Head', x, 0.26, 0.13, 0.13, 0.13, 0.13, C.a, C.b); eye(x, 0.27, 0.2, 0.105, [1, 0.62, 0.1]); }); smile(-0.15, 0.47, 0.17); [-0.11, -0.04, 0.04, 0.11].forEach(function(x){ cone('Mouth', x, 0.035, 0.05, 0.022, 0.055, white, white, Math.PI); });
      for (i = 0; i < 7; i++){ a = i / 6; cone(i < 2 ? 'Head' : 'Torso', 0, i < 2 ? 0.36 - i * 0.14 : 0.86 - (i - 2) * 0.17, i < 2 ? -0.16 - i * 0.18 : -0.34 - Math.sin(a * 3) * 0.1, 0.1, 0.24 - Math.abs(i - 3) * 0.015, [1, 0.55, 0.12], [1, 0.8, 0.25], -0.9 - a * 0.5); }
      node('Tail', 'Torso', 0, 0.08, -0.3); for (i = 0; i < 6; i++) sph('Tail', 0, -0.02 - i * 0.035 + i * i * 0.012, -0.1 - i * 0.15, 0.23 - i * 0.034, 0.21 - i * 0.031, 0.17, C.a, C.b, 14); for (i = 0; i < 4; i++) cone('Tail', 0, 0.16 - i * 0.04 + i * i * 0.01, -0.1 - i * 0.19, 0.07, 0.17, [1, 0.55, 0.12], [1, 0.8, 0.25], -0.7);
      ['L', 'R'].forEach(function(s){ sph('arm' + s, 0, -0.14, 0.03, 0.11, 0.2, 0.11, C.a, C.b); sph('Fist' + s, 0, 0, 0.03, 0.11, 0.1, 0.12, C.a, C.b); [-0.06, 0, 0.06].forEach(function(x){ cone('Fist' + s, x, -0.05, 0.12, 0.024, 0.08, white, white, 2.2); }); sph('leg' + s, 0, -0.12, 0, 0.22, 0.26, 0.24, C.a, C.b); sph('leg' + s, 0, -0.4, 0.08, 0.2, 0.11, 0.28, C.a, C.b); [-0.11, 0, 0.11].forEach(function(x){ cone('leg' + s, x, -0.44, 0.35, 0.036, 0.11, white, white, 1.6); }); });
    } else if (k === 'yeti'){
      sph('Torso', 0, 0.4, 0, 0.5, 0.54, 0.42, C.a, C.b); fur('Torso', 0, 0.4, 0, 0.5, 0.53, 0.42, 280, 0.24, C.a, C.b); sph('Torso', 0, 0.46, 0.2, 0.27, 0.27, 0.27, C.c, C.c);
      sph('Head', 0, 0, 0, 0.4, 0.4, 0.37, C.a, C.b); fur('Head', 0, 0, 0, 0.4, 0.4, 0.37, 220, 0.2, C.a, C.b, function(d){ return d.z > 0.5 && d.y > -0.78 && d.y < 0.55; }); sph('Head', 0, -0.03, 0.12, 0.3, 0.29, 0.29, C.c, C.c); sph('Head', 0, 0.02, 0.41, 0.06, 0.045, 0.05, [0.2, 0.34, 0.55]);
      [-0.13, 0.13].forEach(function(x){ eye(x, 0.1, 0.35, 0.095, [0.2, 0.3, 0.75]); }); smile(-0.14, 0.37, 0.15); [-0.09, 0.09].forEach(function(x){ cone('Head', x, -0.1, 0.41, 0.03, 0.12, white); });
      ['L', 'R'].forEach(function(s){ sph('arm' + s, 0, -0.27, 0, 0.16, 0.37, 0.16, C.a, C.b); fur('arm' + s, 0, -0.26, 0, 0.15, 0.36, 0.15, 110, 0.18, C.a, C.b); sph('Fist' + s, 0, -0.02, 0.03, 0.17, 0.15, 0.17, C.c); sph('leg' + s, 0, -0.18, 0, 0.19, 0.26, 0.19, C.a, C.b); fur('leg' + s, 0, -0.14, 0, 0.18, 0.22, 0.18, 70, 0.17, C.a, C.b); sph('leg' + s, 0, -0.41, 0.1, 0.22, 0.11, 0.3, C.c); });
    } else if (k === 'robo'){
      box('Torso', 0.92, 0.78, 0.62, 0, 0.42, 0, C.a, C.b, 0.09); box('Torso', 0.62, 0.42, 0.06, 0, 0.46, 0.31, C.c, C.c, 0.02); [[-0.18, [1, 0.2, 0.2]], [0, [1, 0.85, 0.2]], [0.18, [0.3, 0.9, 0.4]]].forEach(function(q){ sph('Torso*', q[0], 0.56, 0.35, 0.05, 0.05, 0.03, q[1], null, 12); }); box('Torso*', 0.42, 0.1, 0.02, 0, 0.38, 0.35, [0.3, 0.9, 1], [0.3, 0.9, 1], 0); cyl('Torso', 0, 0.86, 0, 0.13, 0.16, 0.12, [0.4, 0.43, 0.5]);
      box('Head', 0.78, 0.62, 0.58, 0, 0.05, 0, C.a, C.b, 0.09); box('Head', 0.62, 0.44, 0.05, 0, 0.05, 0.29, [0.07, 0.12, 0.22], [0.1, 0.18, 0.32], 0.02); [-1, 1].forEach(function(x){ cyl('Head', x * 0.42, 0.05, 0, 0.13, 0.13, 0.08, C.c, C.c, 0, Math.PI / 2); });
      [-0.15, 0.15].forEach(function(x){ sph('Eyes*', x, 0.11, 0.32, 0.075, 0.1, 0.02, [0.4, 1, 0.95], null, 14); }); g = new T.TorusGeometry(0.13, 0.024, 8, 18, Math.PI); g.rotateZ(Math.PI); Q['Mouth*'].push({ g: g, c: [0.4, 1, 0.95] }); N.Mouth.position.set(0, -0.03, 0.325);
      ['L', 'R'].forEach(function(s){ sph('arm' + s, 0, 0, 0, 0.14, 0.14, 0.14, C.c); for (i = 0; i < 4; i++) cyl('arm' + s, 0, -0.12 - i * 0.075, 0, 0.09, 0.09, 0.055, i % 2 ? [0.5, 0.53, 0.6] : [0.3, 0.33, 0.4]); sph('Fist' + s, 0, 0, 0, 0.17, 0.15, 0.17, C.a, C.b); for (i = 0; i < 4; i++) cyl('leg' + s, 0, -0.05 - i * 0.075, 0, 0.11, 0.11, 0.055, i % 2 ? [0.5, 0.53, 0.6] : [0.3, 0.33, 0.4]); box('leg' + s, 0.36, 0.17, 0.52, 0, -0.41, 0.07, C.a, C.b, 0.06); });
    } else {
      sph('Torso', 0, 0.36, 0.02, 0.5, 0.52, 0.44, C.a, C.b); cyl('Torso', 0, 0.02, 0, 0.44, 0.5, 0.3, C.a, C.a); cyl('Torso', 0, 0.2, 0.01, 0.5, 0.5, 0.11, [0.35, 0.19, 0.1]); box('Torso', 0.2, 0.16, 0.05, 0, 0.2, 0.5, [1, 0.8, 0.25], null, 0.02); [0.42, 0.6].forEach(function(y){ sph('Torso', 0, y, 0.45 - (y - 0.42) * 0.25, 0.035, 0.035, 0.02, [1, 0.85, 0.35], null, 10); });
      sph('Head', 0, 0.02, 0, 0.36, 0.38, 0.34, skin, [1, 0.82, 0.68]); [-1, 1].forEach(function(x){ sph('Head', x * 0.36, 0, 0, 0.07, 0.1, 0.06, skin); sph('Head', x * 0.2, -0.05, 0.27, 0.07, 0.05, 0.04, [1, 0.58, 0.5]); g = new T.CapsuleGeometry ? new T.CapsuleGeometry(0.03, 0.11, 4, 8) : new T.CylinderGeometry(0.03, 0.03, 0.14, 8); g.rotateZ(Math.PI / 2 - x * 0.2); g.translate(x * 0.14, 0.23, 0.3); put('Head', g, C.c); });
      sph('Head', 0, 0.03, 0.36, 0.085, 0.075, 0.08, [1, 0.62, 0.5]); [-0.13, 0.13].forEach(function(x){ eye(x, 0.12, 0.29, 0.075, [0.25, 0.5, 0.2]); }); fur('Head', 0, -0.13, 0.06, 0.34, 0.3, 0.32, 210, 0.21, C.c, [Math.min(1, C.c[0] * 1.15), C.c[1] * 1.3, C.c[2] * 1.3], function(d){ return d.y > 0.25 || (d.z > 0.2 && d.y > -0.05) || d.z < -0.45; }); fur('Head', 0, 0.14, -0.05, 0.35, 0.28, 0.33, 170, 0.16, C.c, [Math.min(1, C.c[0] * 1.15), C.c[1] * 1.3, C.c[2] * 1.3], function(d){ return d.z > 0.35 || d.y < -0.35; });
      smile(-0.11, 0.39, 0.1); [-1, 1].forEach(function(x){ sph('Head', x * 0.09, -0.045, 0.38, 0.11, 0.045, 0.06, C.c); });
      ['L', 'R'].forEach(function(s){ sph('arm' + s, 0, -0.13, 0, 0.15, 0.24, 0.15, C.a, C.b); cyl('arm' + s, 0, -0.33, 0, 0.13, 0.14, 0.08, C.b); sph('Fist' + s, 0, 0, 0.01, 0.13, 0.13, 0.13, skin); cyl('leg' + s, 0, -0.14, 0, 0.17, 0.16, 0.32, [0.42, 0.3, 0.2]); sph('leg' + s, 0, -0.4, 0.08, 0.17, 0.12, 0.26, [0.3, 0.17, 0.1]); cyl('leg' + s, 0, -0.3, 0, 0.18, 0.17, 0.12, [0.36, 0.21, 0.12]); });
    }
    /* ---- the upgrades ---- */
    var hw = { fluff: 0.36, rocky: 0.36, stomp: 0.26, yeti: 0.36, robo: 0.32, big: 0.3 }[k], top = k === 'robo' ? 0.36 : k === 'stomp' ? 0.36 : 0.38;
    if (u[3] === 0) [-1, 1].forEach(function(x){ for (i = 0; i < 6; i++){ a = i / 5; sph('Head', x * (hw * 0.8 + Math.sin(a * 1.9) * 0.2), top - 0.14 + a * 0.36, 0, 0.085 - a * 0.062, 0.075, 0.085 - a * 0.062, [0.98, 0.9, 0.72], a > 0.7 ? [0.7, 0.5, 0.35] : null, 12); } });
    if (u[3] === 1) [-1, 1].forEach(function(x){ g = new T.SphereGeometry(1, 16, 12); g.scale(0.095, 0.34, 0.055); g.rotateZ(-x * 0.22); g.translate(x * 0.2, top + 0.24, -0.04); put('Head', g, C.a, C.b); g = new T.SphereGeometry(1, 14, 10); g.scale(0.055, 0.26, 0.03); g.rotateZ(-x * 0.22); g.translate(x * 0.2, top + 0.23, 0.0); put('Head', g, [1, 0.62, 0.74]); });
    if (u[3] === 2) [-1, 1].forEach(function(x){ g = new T.CylinderGeometry(0.018, 0.022, 0.34, 8); g.rotateZ(-x * 0.35); g.translate(x * 0.2, top + 0.13, 0); put('Head', g, [0.25, 0.25, 0.32]); sph('Head*', x * 0.27, top + 0.32, 0, 0.085, 0.085, 0.085, x > 0 ? [1, 0.85, 0.2] : [0.3, 0.95, 1], null, 14); });
    if (u[4] != null) ['legL', 'legR'].forEach(function(n){ var w = k === 'robo' || k === 'rocky' ? 0.27 : 0.23;
      if (u[4] === 0){ cyl(n, 0, -0.27, 0, w * 0.95, w * 0.9, 0.22, [0.5, 0.26, 0.12], [0.68, 0.38, 0.18]); sph(n, 0, -0.4, 0.1, w * 1.05, 0.13, 0.33, [0.5, 0.26, 0.12], [0.68, 0.38, 0.18]); box(n, w * 2.05, 0.05, 0.62, 0, -0.475, 0.09, [0.95, 0.85, 0.6], null, 0.02); }
      if (u[4] === 1){ sph(n, 0, -0.37, 0.09, w * 1.08, 0.15, 0.34, [0.95, 0.18, 0.24], [1, 0.35, 0.35]); box(n, w * 2.2, 0.08, 0.68, 0, -0.46, 0.1, white, null, 0.03); [-1, 1].forEach(function(x){ box(n, 0.02, 0.05, 0.3, x * w * 1.04, -0.36, 0.08, white, null, 0); }); for (i = 0; i < 3; i++) box(n, w * 0.8, 0.025, 0.03, 0, -0.245 - i * 0.02, 0.18 + i * 0.07, white, null, 0); }
      if (u[4] === 2){ for (i = 0; i < 5; i++) cyl(n, 0, -0.14 - i * 0.055, 0, w * 0.98, w * 0.98, 0.056, i % 2 ? white : [1, 0.35, 0.6]); sph(n, 0, -0.41, 0.09, w * 1.04, 0.11, 0.31, [1, 0.35, 0.6], [1, 0.55, 0.75]); } });
    if (u[5] === 0) [-1, 1].forEach(function(x){ var n = x > 0 ? 'wingL' : 'wingR', s1 = new T.Shape(), s2; node(n, 'Back', x * 0.1, 0.12, -0.16); s1.moveTo(0, 0); s1.bezierCurveTo(0.2, 0.75, 1.0, 0.95, 1.0, 0.45); s1.bezierCurveTo(1.0, 0.05, 0.5, -0.05, 0, 0); s2 = new T.Shape(); s2.moveTo(0, 0); s2.bezierCurveTo(0.5, 0, 0.85, -0.2, 0.68, -0.52); s2.bezierCurveTo(0.45, -0.75, 0.12, -0.4, 0, 0); [[s1, [1, 0.55, 0.15], [1, 0.85, 0.3]], [s2, [0.95, 0.35, 0.6], [1, 0.6, 0.75]]].forEach(function(q){ g = new T.ExtrudeGeometry(q[0], { depth: 0.03, bevelEnabled: false, curveSegments: 10 }); if (x < 0) g.rotateY(Math.PI); put(n, g, q[1], q[2]); }); sph(n, x * 0.62, 0.48, 0.0, 0.15, 0.15, 0.035, [0.4, 0.85, 1], null, 14); });
    if (u[5] === 1){ node('Cape', 'Torso', 0, 0.8, -0.32); g = new T.CylinderGeometry(0.42, 0.72, 1.05, 18, 1, true, Math.PI * 0.66, Math.PI * 0.68); g.scale(1, 1, 0.45); g.translate(0, -0.52, 0.2); put('Cape', g, [0.75, 0.08, 0.14], [0.95, 0.2, 0.22]); g = g.clone(); g.scale(-1, 1, 1); g.scale(0.97, 1, 0.97); g.translate(0, 0, 0.02); put('Cape', g, [1, 0.8, 0.25]); [-0.3, 0.3].forEach(function(x){ sph('Torso', x, 0.82, 0.2, 0.06, 0.06, 0.04, [1, 0.82, 0.25], null, 10); }); }
    if (u[5] === 2){ [-0.19, 0.19].forEach(function(x){ cyl('Back', x, 0.02, -0.26, 0.15, 0.15, 0.5, [0.86, 0.88, 0.92], white); cone('Back', x, 0.36, -0.26, 0.15, 0.2, [0.9, 0.15, 0.15]); cyl('Back', x, -0.28, -0.26, 0.1, 0.14, 0.1, [0.3, 0.32, 0.38]); node('flame' + (x > 0 ? 'L' : 'R'), 'Back', x, -0.32, -0.26); cone('flame' + (x > 0 ? 'L' : 'R') + '*', 0, -0.17, 0, 0.1, 0.34, [1, 0.5, 0.08], null, Math.PI); cone('flame' + (x > 0 ? 'L' : 'R') + '*', 0, -0.1, 0.02, 0.06, 0.2, [1, 0.92, 0.4], null, Math.PI); }); }
    if (u[6] === 0){ g = new T.TorusGeometry(0.33, 0.09, 10, 22); g.rotateX(Math.PI / 2); g.scale(1, 0.9, 0.92); g.translate(0, 0.72, 0.02); put('Torso', g, [0.9, 0.16, 0.2]); for (i = 0; i < 5; i++) box('Torso', 0.17, 0.085, 0.06, 0.17, 0.62 - i * 0.082, 0.46 - i * 0.004, i % 2 ? white : [0.9, 0.16, 0.2], null, 0.01); }
    if (u[6] === 1){ [-1, 1].forEach(function(x){ g = new T.ConeGeometry(0.13, 0.24, 14); g.rotateZ(x * Math.PI / 2); g.scale(1, 1, 0.5); g.translate(x * 0.13, 0.66, 0.46); put('Torso', g, [0.12, 0.45, 1], [0.35, 0.65, 1]); }); sph('Torso', 0, 0.66, 0.48, 0.055, 0.06, 0.05, [1, 0.85, 0.25]); }
    if (u[6] === 2){ [-1, 1].forEach(function(x){ g = new T.BoxGeometry(0.06, 0.42, 0.02); g.rotateZ(-x * 0.42); g.rotateX(-0.18); g.translate(x * 0.1, 0.62, 0.46); put('Torso', g, x > 0 ? [0.9, 0.15, 0.2] : [0.15, 0.35, 0.9]); }); cyl('Torso', 0, 0.38, 0.52, 0.13, 0.13, 0.04, [1, 0.78, 0.15], [1, 0.92, 0.45], Math.PI / 2); cyl('Torso', 0, 0.38, 0.545, 0.085, 0.085, 0.02, [1, 0.9, 0.4], null, Math.PI / 2, 0, 5); }
    if (u[7] != null){ node('Held', 'FistR', 0, 0, 0.12); N.Held.rotation.x = 0.45; }
    if (u[7] === 0){ cyl('Held', 0, 0.3, 0, 0.025, 0.025, 0.9, white); for (i = 0; i < 5; i++){ g = new T.TorusGeometry(0.05 + i * 0.05, 0.034, 8, 22); g.translate(0, 0.92, 0); put('Held', g, [[1, 0.3, 0.4], white, [1, 0.75, 0.2], white, [0.4, 0.75, 1]][i]); } }
    if (u[7] === 1){ cyl('Held', 0, 0.26, 0, 0.04, 0.045, 1.0, [0.6, 0.38, 0.2]); cyl('Held', 0, 0.8, 0, 0.17, 0.17, 0.46, [1, 0.3, 0.25], [1, 0.45, 0.35], Math.PI / 2); [-1, 1].forEach(function(z){ cyl('Held', 0, 0.8, z * 0.22, 0.185, 0.185, 0.05, [1, 0.85, 0.3], null, Math.PI / 2); }); }
    if (u[7] === 2){ cyl('Held', 0, 0.25, 0, 0.026, 0.03, 0.9, [0.25, 0.62, 0.25]); for (i = 0; i < 12; i++){ g = new T.SphereGeometry(1, 10, 8); g.scale(0.055, 0.13, 0.025); g.translate(0, 0.2, 0); g.rotateZ(i / 12 * 6.283); g.translate(0, 0.86, 0.02); put('Held', g, [1, 0.78, 0.1], [1, 0.88, 0.25]); } sph('Held', 0, 0.86, 0.03, 0.12, 0.12, 0.05, [0.42, 0.24, 0.12]); sph('Held', 0.09, 0.36, 0, 0.1, 0.04, 0.05, [0.3, 0.7, 0.3]); }
    if (u[8] === 0){ cyl('Head', 0, top + 0.06, 0, 0.27, 0.25, 0.14, [1, 0.72, 0.1], [1, 0.88, 0.3]); for (i = 0; i < 7; i++){ a = i / 7 * 6.283; cone('Head', Math.sin(a) * 0.245, top + 0.2, Math.cos(a) * 0.245, 0.065, 0.19, [1, 0.72, 0.1], [1, 0.92, 0.4]); sph('Head*', Math.sin(a) * 0.27, top + 0.06, Math.cos(a) * 0.27, 0.034, 0.034, 0.034, [[1, 0.2, 0.3], [0.3, 0.9, 1], [0.4, 1, 0.5]][i % 3], null, 8); } }
    if (u[8] === 1){ cyl('Head', 0, top + 0.0, 0, 0.4, 0.4, 0.045, [0.1, 0.1, 0.15]); cyl('Head', 0, top + 0.24, 0, 0.27, 0.24, 0.46, [0.1, 0.1, 0.15], [0.2, 0.2, 0.28]); cyl('Head', 0, top + 0.08, 0, 0.25, 0.25, 0.1, [0.9, 0.15, 0.25]); }
    if (u[8] === 2){ for (i = 0; i < 6; i++) cyl('Head', 0, top + 0.02 + i * 0.09, 0, 0.27 - (i + 1) * 0.044, 0.27 - i * 0.044, 0.09, [[1, 0.35, 0.5], [1, 0.85, 0.25], [0.3, 0.8, 1]][i % 3]); sph('Head', 0, top + 0.56, 0, 0.09, 0.09, 0.09, white); }
    if (u[10] === 2) for (i = 0; i < 46; i++){ a = i * 2.4; var yy2 = 1 - i / 23, r2 = Math.sqrt(Math.max(0, 1 - yy2 * yy2)); sph('Torso*', Math.cos(a) * r2 * 0.56, 0.38 + yy2 * 0.56, Math.sin(a) * r2 * 0.52, 0.018, 0.018, 0.018, i % 3 ? white : [1, 0.9, 0.4], null, 6); }
    Object.keys(N).forEach(function(n){ var m; if (Q[n] && Q[n].length){ m = new T.Mesh(hdJoin(Q[n]), n === 'Cape' ? (HD.capeM || (HD.capeM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }))) : M); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; N[n].add(m); } if (Q[n + '*'] && Q[n + '*'].length){ m = new T.Mesh(hdJoin(Q[n + '*']), MG); m.frustumCulled = false; N[n].add(m); } });
    return G;
  }; }
  function giantTick(o, L){
    var D = o.userData, X = L.ex || {}, n = D.gn, t = X.time || 0, sw = X.sw || 0, s = Math.sin(X.ph || 0), up, rr = X.roar || 0; if (!n){ n = D.gn = {}; o.traverse(function(q){ if (q.name) n[q.name] = q; }); }
    up = X.up || 0;
    n.legL.rotation.x = X.air ? 0.5 : -s * 0.75 * sw; n.legR.rotation.x = X.air ? -0.35 : s * 0.75 * sw;
    n.armL.rotation.set(up ? -0.2 : s * 0.7 * sw, 0, up ? 2.5 + Math.sin(t * 9) * 0.16 : 0.2 + Math.sin(t * 1.9) * 0.05 + rr * 0.9); n.armR.rotation.set(up ? -0.2 : -s * 0.7 * sw, 0, up ? -2.5 - Math.sin(t * 9) * 0.16 : -0.2 - Math.sin(t * 1.9) * 0.05 - rr * 0.9);
    n.Torso.position.y = 0.5 + Math.abs(Math.cos(X.ph || 0)) * 0.045 * sw + Math.sin(t * 1.9) * 0.008; n.Torso.rotation.set(sw * 0.08 - rr * 0.14, s * 0.1 * sw, s * 0.05 * sw);
    n.Head.rotation.set(-sw * 0.06 - rr * 0.2, sw ? 0 : Math.sin(t * 0.7) * 0.16, 0); n.Eyes.scale.y = (t * 0.29 + o.id * 0.37) % 1 > 0.965 ? 0.12 : 1; n.Mouth.scale.set(1 + rr * 0.35, 1 + rr * 1.9, 1);
    if (n.Tail) n.Tail.rotation.y = Math.sin(t * 2.2 + s) * 0.3; if (n.wingL){ up = Math.sin(t * (sw > 0.2 || X.air ? 13 : 4)) * 0.4; n.wingL.rotation.y = 0.35 + up; n.wingR.rotation.y = -0.35 - up; } if (n.Cape) n.Cape.rotation.x = 0.1 + sw * 0.55 + Math.sin(t * 5) * 0.05; if (n.flameL){ up = 0.55 + sw * 0.7 + (X.air ? 1 : 0) + Math.sin(t * 31) * 0.14; n.flameL.scale.y = n.flameR.scale.y = up; }
  }
  function giantName(L){ var k = 'gi:' + L.k, i, a = []; for (i = 2; i <= 10; i++) if (i !== 9) a.push(L.u[i] != null && i <= L.l ? L.u[i] : 'n'); k += ':' + a.join(''); if (!HD_MODELS[k]) HD_MODELS[k] = { make: giantMake(L.k, { l: L.l, u: (function(){ var o = {}, j; for (j = 2; j <= L.l; j++) if (L.u[j] != null) o[j] = L.u[j]; return o; })() }), tick: giantTick, isl: true }; return k; }
  function growDraw(p, yy, cheer){
    var L = growLook(p), U = IS.growUI, ht, sp, A, dt, roar, TR = null, t = IS.t, te, s, c, w, k; if (!L) return false; if (U && U.p === p && U.mode === 'grow' && U.t < 1.5 && L.l === 1 && Math.floor(U.t * 7) % 2 === 0) return false;      /* flickers between the child and the giant */
    ht = growNow(p); if (ht < 1.72 && L.l > 0) ht = 1.72; s = ht / 2; sp = p.speed || 0; IS.gph = IS.gph || {}; A = IS.gdt = IS.gdt || {}; dt = Math.max(0, Math.min(0.1, t - (A[p.id] || t))); A[p.id] = t; IS.gph[p.id] = (IS.gph[p.id] || 0) + sp * dt * 2.9 / Math.pow(ht, 0.75);
    roar = Math.max(0, 1 - Math.abs(t - (p.roar || -9) - 0.35) / 0.4); if (t < (p.roar || -9)) roar = 0;
    if (p.trick){ te = Math.max(0, Math.min(1, p.trick.t / (p.trick.k === 'roll' ? 0.45 : 0.6))); if (p.trick.k === 'roll' || p.trick.k === 'flip') TR = { rx: te * 6.2832, h: 1 }; else if (p.trick.k === 'back') TR = { rx: -te * 6.2832, h: 1 }; else if (p.trick.k === 'side') TR = { rz: -(p.trick.d || 1) * Math.sin(te * Math.PI) * 0.3, h: 0 }; }
    if (HD && NEW3D){ k = giantName(L); if (hdReady(k)){ hdModel(k, p.x, yy, p.z, p.yaw + (p.trick && p.trick.k === 'sup' ? Math.min(1, p.trick.t) * 12.566 : 0), s, '', 0, null, null, sp, TR); HDM.list[HDM.n - 1].ex = { ph: IS.gph[p.id], sw: Math.min(1, sp / 3), up: cheer || (!p.ground && !p.trick) ? 1 : 0, air: !p.ground && !p.trick, roar: roar, time: t }; return true; } }
    /* the Classic look: the same giant in simple shapes */
    c = giantPal(L.k, L); w = Math.sin(IS.gph[p.id]) * 0.12 * Math.min(1, sp / 3); igPush(); igT(p.x, yy, p.z); igRY(p.yaw); igS(s, s, s);
    [-1, 1].forEach(function(x){ igCube(x * 0.24, 0.25, x * w * 2, 0.34, 0.5, 0.4, c.a); igCube(x * 0.62, (cheer ? 1.4 : 0.86), -x * w * 2, 0.24, 0.62, 0.28, c.a); igSph(x * 0.16, 1.58, 0.36, 0.2, 0.22, 0.12, [1, 1, 1]); igSph(x * 0.16, 1.57, 0.43, 0.1, 0.11, 0.06, [0.08, 0.06, 0.1]); if (L.u[3] != null && L.l >= 3) igCone(x * 0.3, 1.98, 0, 0.16, 0.34, 0.16, [0.98, 0.9, 0.7]); });
    igSph(0, 0.88, 0, 1.06, 1.06, 0.9, c.a); igSph(0, 0.84, 0.2, 0.7, 0.74, 0.62, c.c); igSph(0, 1.5, 0, 0.84, 0.84, 0.78, c.b); igCube(0, 1.33, 0.38, 0.26, 0.06 + roar * 0.14, 0.06, [0.36, 0.05, 0.1]); if (L.u[8] != null && L.l >= 8) igCone(0, 2.05, 0, 0.44, 0.4, 0.44, [1, 0.8, 0.2]); igPop(); return true;
  }
