  /* ---------- the big map (Adam, 24 Dec 2026: "open the map and teleport to different parts") ----------
     Tap the round map: a painted map of the island opens, with a picture for every place. Tap one – on the map or in the list – and
     you're there. A second page shows the whole world (the four lands and the Zoo), a third the other islands. Friends who are
     playing show up as well: tap one to join them. */
  function mapPlaces(page){
    var L = [], I = ISLE, R = IS.rooms || [], IN = esWorld(IS.island) ? ES_INFO : [], g = IS.g, seen = [];
    function put(icon, name, x, z, o){ o = o || {}; o.icon = icon; o.name = name; o.x = x; o.z = z; L.push(o); if (!o.house) seen.push([x, z]); }
    function free(x, z, r){ return !seen.some(function(q){ return Math.hypot(q[0] - x, q[1] - z) < (r || 14); }); }
    g.players.forEach(function(p){ if (!p.local) put(heroIcon(p), nameOf(p), p.x, p.z, { friend: p.id }); });
    if (page === 'all'){
      put(ISLANDS[IS.island].icon, 'The middle', 0, 9, { big: true });
      (I.ZONES || []).forEach(function(Z){ put(Z.icon, { snow: 'Take-aways', mega: 'Times tables', forest: 'Adding', wood: 'Words' }[Z.id] || Z.name, Math.cos(Z.a) * 180, Math.sin(Z.a) * 180, { big: true, full: Z.name }); });
      if (I.ZOO) put('🦁', 'The Zoo', -210, I.ZOO.z1 + 7, { big: true, full: 'Zoo' });
      R.forEach(function(q){ if (I.zoneOf(q.x, q.z)) put(ROOM_KINDS[q.k].icon, roomName(q.k), q.x, q.z + 8, { house: true }); });
      return L;
    }
    put('🌟', 'Star Tree', 0, 9);
    R.forEach(function(q){ if (!I.zoneOf(q.x, q.z)) put(q.big ? '🏰' : ROOM_KINDS[q.k].icon, roomName(q.k), q.x, q.z + (q.big ? 17 : 8)); });
    IN.forEach(function(q){ put(q.icon, q.name, q.x, q.z + 3); });
    (I.AREAS || []).forEach(function(a){ if (free(a.x, a.z, 16)) put(a.icon, a.name, a.x, a.z + a.d / 2 - 2); });
    mapExtras(put, free);
    put('⛰️', 'Jump Hill', I.HILL.x, I.HILL.z + 6.5); put('⭐', 'Star Rock', 41, -4);
    if (free(I.PARK.x, I.PARK.z)) put('🛝', 'Trick Park', I.PARK.x, I.PARK.z - 10);
    if (free(I.VILLAGE.x, I.VILLAGE.z)) put('🏘️', 'Village', I.VILLAGE.x, I.VILLAGE.z + 8);
    put('🏊', 'Lazy River', I.RIVER.x, I.RIVER.z - 13); put('⛏️', 'Gold rocks', I.MINE.x, I.MINE.z + 1); put('🪓', 'Forest', I.FOREST.x, I.FOREST.z); put('🏗️', 'Builders’ Yard', I.YARD.x, I.YARD.z + 2);
    (g.rides || []).some(function(r){ if (r.k !== 'plane' || r.by) return false; put('✈️', 'Fly a plane', r.x, r.z + 4); return true; });
    (g.rides || []).some(function(r){ if (r.k !== 'boat' || r.by) return false; put('🚤', 'Speed boat', r.x, r.z); return true; });
    return L;
  }
  /* Rides and rescue stations add themselves here. */
  function mapExtras(put, free){ var M = IS.mineAt, T = M && mineTheme(); void free; if (M) put(T.icon === '⛏️' ? '🛒' : T.icon, T.name, M.x - 2.3, M.z + 8.5, { big: true }); ['salon', 'tech'].forEach(function(k){ var S = storeAt(k); if (S && NEW3D) put(STORES[k].icon, IS.island === 'spain' ? STORES[k].es : STORES[k].name, S.x, S.z + 8, { big: true }); }); if (IS.carAt) put('🏎️', IS.island === 'spain' ? 'Supercoches' : 'Supercars', IS.carAt.x, IS.carAt.z + 9.5, { big: true }); if (IS.station) put('🚨', IS.island === 'spain' ? 'Rescate' : 'Rescue Station', IS.station.x + 2.2, IS.station.z + 14.4, { big: true }); }
  function heroIcon(p){ var GL = growForm(p), id = (!p.local && IS.look[p.id] && IS.look[p.id].hero) || heroOf(p.id), H = HEROES.filter(function(q){ return q[0] === id; })[0]; return GL ? GIANTS[GL.k].icon : H ? H[1] : '🧒'; }
  function mapOpen(){
    var root = $('isle');
    if (!IS || IS.step !== 'play' || IS.title || IS.shopUI || IS.inside || IS.zooUI || IS.typing || IS.book || IS.qq || IS.mapUI || IS.ridePlay || IS.growUI) return;
    var me = skyFocus(), out = Math.max(Math.abs(me.x), Math.abs(me.z)) > 134;
    IS.mapUI = { page: out ? 'all' : 'isle', at: Date.now() }; IS.chat = null; IS.callKey = ''; IS.lookedMap = true;
    var el = h('div', { class: 'ibm', id: 'isle-bm', role: 'dialog', 'aria-label': 'Map' }), down = null;
    /* small fingers slide a little when they tap, and then an iPad sends no click: so a press and a let-go on the same picture is enough */
    el.addEventListener('pointerdown', function(ev){ var b = ev.target.closest && ev.target.closest('[data-act]'); down = b ? { b: b, x: ev.clientX, y: ev.clientY } : null; });
    el.addEventListener('pointerup', function(ev){ var b = down && ev.target.closest && ev.target.closest('[data-act]'), D = down, f; down = null; if (!b || b !== D.b || Math.abs(ev.clientX - D.x) + Math.abs(ev.clientY - D.y) > 44) return; f = MAP_ACTS[b.getAttribute('data-act')]; if (f){ ev.preventDefault(); f(b); mapOpen.did = Date.now(); } });
    add(root, [el]); root.classList.add('mapping'); isleSfx('pop'); mapPaint();
    if (!mapOpen.sized){ mapOpen.sized = true; window.addEventListener('resize', function(){ if (IS && IS.mapUI) mapPaint(); }); }
  }
  function mapClose(){ var el = $('isle-bm'); if (el && el.parentNode) el.parentNode.removeChild(el); $('isle').classList.remove('mapping'); IS.mapUI = null; }
  /* The painted ground, one dot for every two metres, smoothed when it is stretched. */
  function mapArt(){
    if (IS.mapArt && IS.mapArtOf === IS.island) return IS.mapArt;
    var cv = document.createElement('canvas'), c, im, i, j, H = ISLE.heights(), W = ISLE.GW, D = ISLE.GH, P = IS.pal, k, hh, zn, x, z, col, s;
    cv.width = W; cv.height = D; c = cv.getContext('2d'); im = c.createImageData(W, D);
    for (j = 0; j < D; j++) for (i = 0; i < W; i++){
      hh = H[j * W + i]; x = ISLE.X0 + i * 2 + 1; z = ISLE.Z0 + j * 2 + 1; zn = hh >= 1 && ISLE.zoneOf(x, z);
      col = hh < -0.6 ? [0.2, 0.6, 0.9] : hh < 0 ? [0.42, 0.78, 0.95] : hh < 0.5 ? [0.98, 0.92, 0.72] : zn ? ZONE_GROUND[zn.id] : hh >= 2 ? P.hill : P.top;
      if (hh >= 0.9 && esWorld(IS.island) && ISLE.onRoad && ISLE.onRoad(x, z, 0)) col = [0.42, 0.42, 0.46];
      s = 1; if (hh >= 0 && i && j){ var e = H[(j - 1) * W + i - 1]; s = hh > e + 0.3 ? 1.1 : hh < e - 0.3 ? 0.84 : 1; }      /* a little light and shade on the hills */
      k = (j * W + i) * 4; im.data[k] = Math.min(255, col[0] * 255 * s); im.data[k + 1] = Math.min(255, col[1] * 255 * s); im.data[k + 2] = Math.min(255, col[2] * 255 * s); im.data[k + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    /* paths and trees */
    if (HD && HD.paths && !IS.mapNoPath) Object.keys(HD.paths.mask).forEach(function(q){ var a = q.split(','); c.fillStyle = 'rgba(214,220,228,.8)'; c.fillRect((+a[0] - ISLE.X0) / 2 - 0.5, (+a[1] - ISLE.Z0) / 2 - 0.5, 1, 1); });
    ISLE.decor().forEach(function(o, n){ if (o.t !== 'pine') return; c.fillStyle = o.zn === 'snow' ? 'rgba(120,160,150,.8)' : o.zn === 'mega' ? 'rgba(140,90,210,.7)' : o.zn === 'wood' ? 'rgba(214,120,40,.75)' : ['rgba(30,110,50,.75)', 'rgba(40,130,60,.7)'][n % 2]; c.beginPath(); c.arc((o.x - ISLE.X0) / 2, (o.z - ISLE.Z0) / 2, 1.05, 0, 6.3); c.fill(); });
    IS.mapArt = cv; IS.mapArtOf = IS.island; return cv;
  }
  function mapPaint(){
    var el = $('isle-bm'), U = IS.mapUI; if (!el || !U) return;
    var W = el.clientWidth - 24, H = el.clientHeight - 24, tall = H > W * 1.05, S = Math.max(180, Math.round(tall ? Math.min(W, H - 210) : Math.min(H - 62, W * 0.62))), half = U.page === 'all' ? 388 : 134, L = U.page === 'islands' ? [] : mapPlaces(U.page), me = skyFocus(), small = S < 470, cv, c, A, i, j, k, n, dx, dz, d, w, pins = [];
    U.list = L;
    function tab(id, icon, text){ return h('button', { type: 'button', class: 'ibmt', id: 'map-tab-' + id, 'data-act': 'map-page', 'data-v': id, 'aria-pressed': String(U.page === id) }, icon + ' ' + text); }
    el.textContent = '';
    var board = h('div', { class: 'ibmb', style: { width: S + 'px', height: S + 'px' } }), list = h('div', { class: 'ibml' });
    if (U.page === 'islands'){
      board = h('div', { class: 'ibmi' }, ISLE_ORDER.concat(spainOpen() ? ['spain'] : []).map(function(id){ var why = id === IS.island ? 'here' : warpWhy(id, me); return h('button', { type: 'button', class: 'ibmw', id: 'map-isle-' + id, 'data-act': 'map-warp', 'data-v': id, 'data-island': id, 'data-why': why ? '1' : '' }, h('span', { class: 'ibmwi', text: ISLANDS[id].icon }), h('b', { text: ISLANDS[id].name }), h('small', { text: why === 'here' ? '📍 You are here' : why ? '🔒 ' + why : 'Go!' })); }));
      list = null;
    } else {
      cv = h('canvas', { width: S * 2, height: S * 2, 'aria-hidden': 'true' }); c = cv.getContext('2d'); A = mapArt(); c.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in c) c.imageSmoothingQuality = 'high';
      c.fillStyle = 'rgb(51,153,230)'; c.fillRect(0, 0, S * 2, S * 2);
      c.drawImage(A, (-half - ISLE.X0) / 2, (-half - ISLE.Z0) / 2, half, half, 0, 0, S * 2, S * 2); board.appendChild(cv);
      var px = function(v){ return (v + half) / (2 * half) * S; };
      /* pictures that would sit on top of each other are nudged apart */
      L.forEach(function(q, n2){ var r = q.house ? (small ? 13 : 17) : small ? (q.big ? 25 : 19) : q.big ? 38 : 27; pins.push({ q: q, i: n2, x: px(q.x), y: px(q.z), ax: px(q.x), ay: px(q.z), r: r }); });
      for (n = 0; n < 90; n++){
        for (i = 0; i < pins.length; i++) for (j = i + 1; j < pins.length; j++){ dx = pins[j].x - pins[i].x; dz = pins[j].y - pins[i].y; d = Math.hypot(dx, dz) || 0.01; w = pins[i].r + pins[j].r + (small ? 1 : 5) - d; if (w > 0){ dx = dx / d * w * 0.5 || 0.3; dz = dz / d * w * 0.5 || 0.3; pins[i].x -= dx; pins[i].y -= dz; pins[j].x += dx; pins[j].y += dz; } }
        pins.forEach(function(p){ if (n < 70){ p.x += (p.ax - p.x) * 0.03; p.y += (p.ay - p.y) * 0.03; } p.x = Math.max(p.r + 3, Math.min(S - p.r - 3, p.x)); p.y = Math.max(p.r + 3, Math.min(S - p.r - (small ? 3 : 14), p.y)); });
      }
      c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; pins.forEach(function(p){ if (Math.hypot(p.x - p.ax, p.y - p.ay) > p.r * 0.7){ c.beginPath(); c.moveTo(p.x * 2, p.y * 2); c.lineTo(p.ax * 2, p.ay * 2); c.stroke(); c.beginPath(); c.arc(p.ax * 2, p.ay * 2, 5, 0, 6.3); c.fillStyle = '#fff'; c.fill(); } });
      pins.forEach(function(p){ board.appendChild(h('button', { type: 'button', class: 'ibmp' + (p.q.friend ? ' fr' : '') + (p.q.house ? ' ho' : ''), id: 'map-pin-' + p.i, 'data-act': 'map-go', 'data-v': String(p.i), 'aria-label': p.q.name, style: { left: (p.x - p.r) + 'px', top: (p.y - p.r) + 'px', width: p.r * 2 + 'px', height: p.r * 2 + 'px', 'font-size': Math.round(p.r * 1.16) + 'px' } }, h('span', { text: p.q.icon }), !small && !p.q.house ? h('small', { text: p.q.name }) : null)); });
      if (Math.abs(me.x) < half && Math.abs(me.z) < half) board.appendChild(h('span', { class: 'ibme', style: { left: px(me.x) + 'px', top: px(me.z) + 'px' }, 'aria-hidden': 'true' }, h('i'), heroIcon(me)));
      L.forEach(function(q, n3){ if (q.house) return; list.appendChild(h('button', { type: 'button', class: 'ibmc' + (q.friend ? ' fr' : ''), id: 'map-go-' + n3, 'data-act': 'map-go', 'data-v': String(n3) }, h('span', { text: q.icon }), h('b', { text: q.name }))); });
    }
    add(el, [h('div', { class: 'ibmh' }, tab('isle', ISLANDS[IS.island].icon, 'Here'), tab('all', '🌍', 'Far away'), tab('islands', '🏝️', 'Islands'), h('button', { type: 'button', class: 'ibmx', id: 'map-x', 'data-act': 'map-close', 'aria-label': 'Close the map', text: '×' })), h('div', { class: 'ibmm' + (tall ? ' tall' : '') }, board, list)]);
    void k;
  }
  /* Why an island can't be opened yet, in a word or two; '' when it can (the same rules as the transporter). */
  function warpWhy(id, p){ var lv = TELE_LV[id] || 1; if (!FR && lvOf(xpOf(p.kid)) < lv) return 'Level ' + lv; if (sheetLocked(id, [p.kid])) return 'Do today’s sheet first'; return ''; }
  /* The nearest clear bit of ground. */
  function mapSpot(x, z){
    var I = ISLE, r, a, n, gx, gz, y;
    for (r = 0; r < 16; r += 0.7){ n = r ? Math.ceil(r * 4) : 1; for (a = 0; a < n; a++){ gx = x + Math.sin(a / n * 6.283) * r; gz = z + Math.cos(a / n * 6.283) * r; y = I.groundAt(gx, gz); if (y >= 0.4 && !I.blockedAt(IS.g, gx, gz, y) && !I.blockedAt(IS.g, gx, gz - 1, y)) return [gx, gz, y]; } }
    return null;
  }
  function mapGo(q){
    var g = IS.g, fr, T, n = 0, went = false;
    if (q.friend){ fr = ISLE.byId(g, q.friend); if (fr){ q = { icon: q.icon, name: q.name, x: fr.x + 1.4, z: fr.z + 1.4 }; } }
    mapClose();
    g.players.forEach(function(p){
      if (!p.local) return;
      T = mapSpot(q.x + n * 1.5, q.z); n++; if (!T) return; went = true;
      if (p.race){ var rn = g.npcs[p.race.n]; if (rn) rn.act = null; p.race = null; IS.flag = null; }
      if (p.act) ISLE.endAct(g, p);
      if (p.ride >= 0 && /plane|boat/.test(g.rides[p.ride].k)) ISLE.getOff(g, p, true);
      islePuff(p.x, p.y + 1, p.z, 20, [0.5, 0.95, 1], 4, 0.9, 0.16);
      p.x = T[0]; p.z = T[1]; p.y = T[2]; p.vx = p.vy = p.vz = 0; p.ground = true; p.dead = 0; p.hurt = 0; p.roll = p.dash = 0; p.trick = null; p.alt = 0; p.yaw = Math.PI; p.safe.x = p.x; p.safe.y = p.y; p.safe.z = p.z; p.ctl.mx = p.ctl.mz = 0; p.ctl.jump = p.ctl.jump2 = false;
      IS.swirl = IS.swirl || {}; IS.swirl[p.id] = IS.t; islePuff(p.x, p.y + 1, p.z, 26, [0.6, 0.95, 1], 4, 0.9, 0.16); isleConfetti(p.x, p.y + 1.6, p.z, 14);
    });
    if (!went){ isleToast('Can’t get there just now', 2); return; }
    IS.yaw = 0; IS.pitch = null; IS.cam = null; IS.fade = {}; IS.roomCool = (IS.rooms || []).filter(function(R){ var p = skyFocus(); return Math.hypot(p.x - R.x, p.z - R.z - (R.dz || 3)) < 5; })[0] || null;
    if (IS.wiz && IS.wiz.st === 'lead'){ IS.wiz.st = 'idle'; IS.wiz.to = null; }
    if (IS.net) IS.net.dirty = true;
    isleFlash('rgba(170,240,255,.85)'); isleSfx('', [[300, 1500, 0.35, 'sine', 0.07], [600, 2400, 0.3, 'triangle', 0.035, 0.12]]); isleToast(q.icon + ' ' + (q.full || q.name) + '!', 2.4); g.players.forEach(function(p){ growTask(p, 'warp'); });
  }
  /* A ring of sparkles spinning up round someone who has just arrived. */
  function swirlDraw(){
    if (!IS.swirl) return;
    IS.g.players.forEach(function(p){ var t0 = IS.swirl[p.id], u, k, a; if (t0 == null) return; u = (IS.t - t0) / 1.1; if (u > 1){ delete IS.swirl[p.id]; return; }
      for (k = 0; k < 16; k++){ a = k * 0.785 + u * 9; var yy = p.y + 0.1 + ((k / 16 + u) % 1) * 2.4, r = 0.95 * (1 - u * 0.4); igSph(p.x + Math.sin(a) * r, yy, p.z + Math.cos(a) * r, 0.16, 0.16, 0.16, k % 2 ? [0.6, 0.95, 1] : [1, 0.9, 0.5], 0.9); } });
  }
  function mapJust(){ return !IS || !IS.mapUI || Date.now() - IS.mapUI.at < 260; }      /* the tap that opened the map doesn't press something on it too */
  var MAP_ACTS = {
    'map-open': function(){ mapOpen(); },
    'map-close': function(){ if (!mapJust()) mapClose(); },
    'map-page': function(b){ if (mapJust()) return; IS.mapUI.page = b.getAttribute('data-v'); isleSfx('pop'); mapPaint(); },
    'map-go': function(b){ var q = !mapJust() && IS.mapUI.list && IS.mapUI.list[+b.getAttribute('data-v')]; if (q) mapGo(q); },
    'map-warp': function(b){ var id = b.getAttribute('data-v'), p; if (mapJust() || !ISLANDS[id]) return; p = skyFocus(); if (id === IS.island){ mapClose(); return; } if (warpWhy(id, p)){ isleSfx('no'); isleToast('🔒 ' + ISLANDS[id].name + ': ' + warpWhy(id, p), 2.6); return; } mapClose(); IS.yaw = 0; IS.pitch = null; isleWarp(id); IS.mapArt = null; }
  };
  function mapActs(){ Object.keys(MAP_ACTS).forEach(function(k){ ACTS[k] = function(b){ if (Date.now() - (mapOpen.did || 0) < 500) return; MAP_ACTS[k](b); }; }); }      /* (the click that follows a tap already dealt with) */
