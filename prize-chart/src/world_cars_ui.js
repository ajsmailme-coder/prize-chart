  /* ---------- supercars (Adam, 27 Dec 2026: "Can you put super cars in the games that they can drive") ----------
     Three of our own open-top supercars wait at the Supercar Garage on every island. They drive like the police car but much faster,
     and Jump is Turbo. A race starts by itself: drive through six gold hoops, an arrow shows the way; or tap × and just drive about.
     IS.carAt is where the garage stands, IS.crace is the race. */
  RESCUE.zip = { car: 1, icon: '🏎️', on: '🏎️ Drive Red Rocket', name: 'Red Rocket', seat: [-0.4, -0.13, -0.42], reach: 5, cam: 1.12, up: 1.7, top: 1.4, gun: null, a: [0.88, 0.05, 0.07], b: [1, 0.96, 0.92] };
  RESCUE.bolt = { car: 1, icon: '🏎️', on: '🏎️ Drive Lightning', name: 'Lightning', seat: [-0.4, -0.13, -0.42], reach: 5, cam: 1.12, up: 1.7, top: 1.4, gun: null, a: [1, 0.76, 0.03], b: [0.1, 0.1, 0.13] };
  RESCUE.comet = { car: 1, icon: '🏎️', on: '🏎️ Drive Blue Comet', name: 'Blue Comet', seat: [-0.4, -0.13, -0.42], reach: 5, cam: 1.12, up: 1.7, top: 1.4, gun: null, a: [0.07, 0.28, 0.95], b: [0.4, 0.95, 1] };
  var CAR_KEYS = ['zip', 'bolt', 'comet'], CAR_BAY = { zip: -3.7, bolt: 0, comet: 3.7 }, CAR_HOOPS = 6;
  function isCar(k){ return !!(RESCUE[k] && RESCUE[k].car); }
  function carBay(k){ var S = IS.carAt; return S ? { x: S.x + CAR_BAY[k], z: S.z + 1.6 } : { x: 420 + CAR_BAY[k] * 3, z: 400 }; }
  function carClear(x, z){ var S = IS.carAt; return storeClear(x, z) || !!(S && Math.abs(x - S.x) < 8.2 && z > S.z - 5.5 && z < S.z + 13); }
  function carsInit(){
    var I = ISLE, g = IS.g, out = null, r, a, x, z, M = IS.mineAt, S = IS.station; IS.carAt = null; IS.crace = null; I.setWalls(function(o){ return o.t === 'pine'; }, null);
    function ok(x, z){
      var dx, dz;
      if ((IS.rooms || []).some(function(R){ return Math.abs(R.x - x) < (R.big ? 23 : 14) && Math.abs(R.z - z) < (R.big ? 27 : 18); })) return false;
      if (M && Math.abs(M.x - x) < 19 && Math.abs(M.z - z) < 27 || S && Math.abs(S.x - x) < 19 && Math.abs(S.z - z) < 24) return false;
      if ((I.GOLD || []).concat(I.OAKS || [], I.GEMS || [], I.NPC_HOMES || []).some(function(q){ return Math.abs(q[0] - x) < 8.5 && q[1] - z > -7 && q[1] - z < 14; })) return false;
      if ((g.rides || []).some(function(q){ return !RESCUE[q.k] && Math.abs(q.x - x) < 9 && Math.abs(q.z - z) < 15; }) || (I.TEACHERS || []).some(function(q){ return Math.abs(q.x - x) < 11 && Math.abs(q.z - z) < 16; })) return false;
      if ((IS.chests || []).some(function(q){ return Math.abs(q.x - x) < 8 && q.z - z > -6 && q.z - z < 14; })) return false;
      if (I.inArea && I.inArea(x, z, 9) || Math.hypot(x, z) < 24) return false;
      if (IS.island === 'texas' && (I.TX_PUMPS || []).some(function(q){ return Math.abs(q[0] - x) < 10 && q[1] - z > -7 && q[1] - z < 14; })) return false;
      if ([I.FORGE, I.YARD, I.HILL, I.PARK, I.RIVER, I.TELE].some(function(q){ return q && Math.abs(q.x - x) < 17 && Math.abs(q.z - z) < 21; })) return false;
      for (dx = -7; dx <= 7; dx += 2) for (dz = -4; dz <= 13; dz += 2){ if (I.groundAt(x + dx, z + dz) !== 1 || I.blockedAt(g, x + dx, z + dz, 1)) return false; if (I.spain && I.spain() && (I.onRoad(x + dx, z + dz, 1.5) || I.onRail(x + dx, z + dz, 3))) return false; }
      return true;
    }
    for (r = 24; r < 124 && !out; r += 2) for (a = 0; a < 60; a++){ x = Math.round(Math.sin(a / 60 * 6.283) * r); z = Math.round(Math.cos(a / 60 * 6.283) * r); if (ok(x, z)){ out = { x: x, z: z, y: 1 }; break; } }
    IS.carAt = out; I.setWalls(null, null);
    (g.rides || []).forEach(function(q){ if (!isCar(q.k)) return; var H = carBay(q.k); q.x = H.x; q.z = H.z; q.yaw = 0; if (I.RIDES[q.i]){ I.RIDES[q.i].x = H.x; I.RIDES[q.i].z = H.z; } });
    storesInit();
  }
  function carWalls(A){ storeWalls(A); var S = IS.carAt; if (!S) return; A.push([S.x - 6.3, S.x + 6.3, S.z - 3.3, S.z - 2.5, S.y, S.y + 4.4]); A.push([S.x - 6.5, S.x + 6.5, S.z - 2.5, S.z + 8.6, S.y - 0.5, S.y + 0.12]); }
  /* ---- what they look like: built here, nobody's badge on them ---- */
  function carMake(k){ return function(T){
    var G = new T.Group(), P = [], L = [], D = [], M = rvMats(T), K = RESCUE[k], a = K.a, b = K.b, dk = [0.07, 0.07, 0.09], grey = [0.3, 0.31, 0.36], wh = null, g, i, a2 = [Math.min(1, a[0] * 1.12 + 0.05), Math.min(1, a[1] * 1.2 + 0.05), Math.min(1, a[2] * 1.12 + 0.05)];
    var shine = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0.12 });
    function p(q, c, top, lo, hi){ P.push({ g: q, c: c, top: top || c, lo: lo, hi: hi }); }
    function d(q, c){ D.push({ g: q, c: c }); }
    function egg(x, y, z, rx, ry, rz, c, top){ var q = new T.SphereGeometry(1, 22, 14); q.scale(rx, ry, rz); q.translate(x, y, z); p(q, c, top, y, y + ry); }
    function wheel(x, z, front){ var pv = new T.Group(), m = new T.Mesh(wh || (wh = rvWheel(T, 0.43, 0.34)), M.dull); pv.position.set(x, 0.43, z); pv.name = front ? 'steer' : 'roll'; m.name = 'tyre'; pv.add(m); G.add(pv); }
    /* a long low wedge: nose down at the front, hips over the back wheels */
    p(rvCut(T, [[2.25, 0.18], [1.92, 0.18], [1.42, 0.2, 0.5], [-0.92, 0.18], [-1.42, 0.2, 0.5], [-2.1, 0.2], [-2.32, 0.52], [-2.26, 0.86], [-1.5, 0.93], [-0.8, 0.86], [0.62, 0.8], [1.35, 0.76], [2.0, 0.52], [2.38, 0.3]], 1.9, 0.1), a, a2, 0.2, 0.95);
    [-1, 1].forEach(function(x){ egg(x * 0.74, 0.62, 1.4, 0.24, 0.27, 0.72, a, a2); egg(x * 0.76, 0.68, -1.42, 0.27, 0.32, 0.82, a, a2);
      p(rvCut(T, [[0.75, 0.7], [0.95, 0.76], [-0.4, 0.98], [-1.3, 1.02], [-1.3, 0.7]], 0.2, 0.05, x * 0.8), a, a2, 0.6, 1);      /* the side of the cockpit */
      d(rvCut(T, [[-0.5, 0.34], [0.25, 0.4], [-0.15, 0.62], [-0.8, 0.72]], 0.05, 0, x * 0.955), dk);      /* the scoop in the side */
      p(rvCut(T, [[-0.98, 0.8], [-1.95, 0.84], [-1.75, 1.0], [-1.1, 1.3], [-0.92, 1.26]], 0.42, 0.1, x * 0.4), a, a2, 0.8, 1.3);      /* a hump behind each head */
      d(rvCut(T, [[-0.62, 0.72], [-0.36, 0.72], [-0.6, 1.26], [-0.88, 1.24]], 0.5, 0.06, x * 0.4), k === 'bolt' ? [0.85, 0.1, 0.1] : k === 'zip' ? [0.9, 0.86, 0.8] : [0.92, 0.94, 0.98]); d(rvBox(T, 0.52, 0.13, 0.62, x * 0.4, 0.8, -0.18, 0.05), k === 'bolt' ? [0.85, 0.1, 0.1] : k === 'zip' ? [0.9, 0.86, 0.8] : [0.92, 0.94, 0.98]);
      L.push({ g: rvCut(T, [[1.78, 0.6], [2.08, 0.47], [2.12, 0.53], [1.8, 0.68]], 0.42, 0, x * 0.62), c: [1, 0.98, 0.9] }); p(rvBox(T, 0.2, 0.13, 0.14, x * 1.04, 1.06, 0.55, 0.04), a, a2); d(rvBox(T, 0.16, 0.04, 0.06, x * 0.94, 1.02, 0.55), dk);
      d(rvBox(T, 0.07, 0.46, 0.22, x * 0.62, 1.1, -2.02, 0.02), dk); p(rvBox(T, 0.05, 0.34, 0.56, x * 0.98, 1.38, -2.08, 0.02), k === 'zip' ? a : b);
      [0.2, 0.42].forEach(function(e){ var q = new T.CylinderGeometry(0.075, 0.085, 0.2, 14, 1, true); q.rotateX(Math.PI / 2); q.translate(x * e, 0.42, -2.36); d(q, [0.86, 0.88, 0.92]); }); d(rvBox(T, 0.46, 0.16, 0.05, x * 0.31, 0.42, -2.3), dk); });
    d(rvBox(T, 1.24, 0.04, 1.62, 0, 0.83, -0.06), dk); d(rvCut(T, [[0.3, 0.8], [0.85, 0.8], [0.72, 1.0], [0.38, 0.98]], 1.42, 0.04), dk);      /* the cockpit and the dashboard */
    g = new T.TorusGeometry(0.16, 0.026, 8, 20); g.rotateX(-0.35); g.translate(-0.4, 1.08, 0.22); d(g, grey);
    p(rvBox(T, 2.0, 0.06, 0.44, 0, 1.36, -2.08, 0.02), k === 'zip' ? b : a, null);      /* the big wing */
    d(rvCut(T, [[2.1, 0.12], [2.46, 0.12], [2.46, 0.17], [2.1, 0.2]], 1.98, 0), dk); d(rvCut(T, [[2.02, 0.3], [2.36, 0.24], [2.4, 0.33], [2.05, 0.4]], 1.0, 0), dk); d(rvBox(T, 1.96, 0.08, 2.1, 0, 0.2, 0, 0.02), dk);
    for (i = 0; i < 5; i++) d(rvBox(T, 0.04, 0.2, 0.36, -0.6 + i * 0.3, 0.26, -2.2), grey); for (i = 0; i < 4; i++) d(rvBox(T, 0.9 - i * 0.06, 0.03, 0.09, 0, 0.94, -1.2 - i * 0.17), dk);
    L.push({ g: rvBox(T, 1.66, 0.07, 0.06, 0, 0.74, -2.3, 0.02), c: [1, 0.05, 0.08] }); if (k === 'comet') [-1, 1].forEach(function(x){ L.push({ g: rvBox(T, 0.05, 0.05, 2.2, x * 0.97, 0.2, 0), c: [0.2, 0.85, 1] }); });
    /* stripes along the nose, or a bolt of lightning on the sides */
    function strip(x, w){ p(rvCut(T, [[2.37, 0.31], [2.39, 0.325], [2.0, 0.55], [1.35, 0.79], [0.86, 0.815], [0.86, 0.79], [1.33, 0.755], [1.98, 0.51]], w, 0, x), b); p(rvCut(T, [[-1.95, 0.85], [-1.95, 0.9], [-2.27, 0.885], [-2.27, 0.85]], w, 0, x), b); }
    if (k === 'bolt'){ strip(0, 0.5); } else { strip(-0.2, 0.2); strip(0.2, 0.2); }
    if (k !== 'zip') [-1, 1].forEach(function(x){ p(rvCut(T, [[0.9, 0.5], [0.3, 0.66], [0.42, 0.52], [-0.4, 0.62], [0.36, 0.36], [0.24, 0.5]], 0.02, 0, x * 0.968), b); });
    g = new T.CylinderGeometry(0.2, 0.2, 0.012, 24); g.rotateX(0.42); g.translate(0, 0.725, 1.66); p(g, [1, 1, 1]);
    wheel(-0.82, 1.42, true); wheel(0.82, 1.42, true); wheel(-0.82, -1.42); wheel(0.82, -1.42);
    G.add(new T.Mesh(hdJoin(P), shine)); G.add(new T.Mesh(hdJoin(D), M.dull)); G.add(new T.Mesh(hdJoin(L), M.lamp));
    g = rvCut(T, [[0.98, 0.8], [1.02, 0.8], [0.42, 1.28], [0.38, 1.28]], 1.42, 0); g = new T.Mesh(g, M.glass); g.name = 'glass'; g.renderOrder = 3; G.add(g);
    [-1, 1].forEach(function(x){ var q = new T.ConeGeometry(0.13, 0.9, 10), m; q.rotateX(-Math.PI / 2); q.translate(0, 0, -0.45); m = new T.Mesh(hdJoin([{ g: q, c: [0.3, 0.75, 1], top: [1, 0.6, 0.15] }]), M.lamp); m.position.set(x * 0.31, 0.42, -2.42); m.name = 'jet'; m.visible = false; G.add(m); });
    G.traverse(function(o){ if (o.isMesh){ o.frustumCulled = false; o.castShadow = !/glass|jet/.test(o.name); o.receiveShadow = !/glass|jet/.test(o.name); } });
    return G;
  }; }
  function carTick(o, L){ var D = o.userData, X = L.ex || {}; rvTick(o, L); if (!D.jet){ D.jet = []; o.traverse(function(q){ if (q.name === 'jet') D.jet.push(q); }); } D.jet.forEach(function(q){ q.visible = !!X.jet; q.scale.z = 0.8 + Math.sin(IS.t * 40) * 0.25; }); }
  CAR_KEYS.forEach(function(k){ HD_MODELS['rv:' + k] = { make: carMake(k), tick: carTick, isl: true }; });
  HD_MODELS['rs:cars'] = { isl: true, make: function(T){
    var G = new T.Group(), P = [], L = [], i, j, M = rvMats(T), cv = document.createElement('canvas'), c = cv.getContext('2d'), tx, F = (IG.atlas && IG.atlas.font) || 'system-ui, sans-serif', sp = IS.island === 'spain';
    function b(w, h2, l, x, y, z, col, bev){ P.push({ g: rvBox(T, w, h2, l, x, y, z, bev || 0), c: col }); }
    b(13, 0.4, 11.4, 0, -0.08, 2.9, [0.2, 0.21, 0.26]); for (i = 0; i < 26; i++) for (j = 0; j < 2; j++) b(0.5, 0.04, 0.5, -6.25 + i * 0.5, 0.107, 7.6 + j * 0.5, (i + j) % 2 ? [0.96, 0.96, 0.97] : [0.08, 0.08, 0.1]);
    [-5.55, -1.85, 1.85, 5.55].forEach(function(x){ b(0.14, 0.04, 6, x, 0.107, 1.7, [1, 0.82, 0.1]); });
    b(12.6, 0.3, 0.8, 0, 0.12, -2.9, [0.5, 0.52, 0.58]); b(12.4, 3.0, 0.4, 0, 1.6, -3.05, [0.09, 0.11, 0.2], 0.05); [-6.2, 6.2].forEach(function(x){ b(0.36, 4.4, 0.7, x, 2.2, -2.9, [0.86, 0.1, 0.12], 0.06); }); b(12.9, 1.35, 0.5, 0, 3.85, -2.9, [0.86, 0.1, 0.12], 0.08);
    CAR_KEYS.forEach(function(k){ var x = CAR_BAY[k], K = RESCUE[k]; b(3, 2.2, 0.06, x, 1.65, -2.83, K.a, 0.02); b(3, 0.2, 0.08, x, 1.0, -2.8, K.b, 0.02); L.push({ g: rvBox(T, 2.4, 0.09, 0.12, x, 2.95, -2.7, 0.02), c: [1, 0.96, 0.84] }); });
    [-6.0, 6.0].forEach(function(x){ [0, 1, 2].forEach(function(n){ var q = new T.TorusGeometry(0.3, 0.15, 10, 20); q.rotateX(Math.PI / 2); q.translate(x, 0.17 + n * 0.29, 5.6); P.push({ g: q, c: n % 2 ? [0.95, 0.95, 0.96] : [0.12, 0.12, 0.14] }); }); });
    cv.width = 1024; cv.height = 512; c.fillStyle = '#c9151c'; c.fillRect(0, 0, 1024, 128); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px ' + F; c.fillStyle = '#ffffff'; c.fillText(sp ? 'SUPERCOCHES' : 'SUPERCARS', 512, 70); for (i = 0; i < 6; i++) for (j = 0; j < 4; j++){ c.fillStyle = (i + j) % 2 ? '#fff' : '#111'; c.fillRect(i * 26 + 24, j * 26 + 12, 26, 26); c.fillRect(844 + i * 26, j * 26 + 12, 26, 26); }
    tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    G.add(new T.Mesh(hdJoin(P), M.dull)); G.add(new T.Mesh(hdJoin(L), M.lamp)); G.add(rvStick(T, [rvSticker(T, 11.6, 1.2, 0, 3.86, -2.63, 0, 0, 0, 1024, 128)], tx));
    G.traverse(function(o){ if (o.isMesh){ o.frustumCulled = true; o.castShadow = true; o.receiveShadow = true; } }); return G; } };
  function carsDraw(fx, fz){
    storesDraw(fx, fz);
    var S = IS.carAt, R = IS.crace, i, a, T, s;
    if (S && Math.abs(S.x - fx) < 100 && Math.abs(S.z - fz) < 100){
      if (HD && NEW3D) hdModel('rs:cars', S.x, S.y, S.z, 0, 1, '', 0);
      else { igCube(S.x, S.y + 0.02, S.z + 2.9, 13, 0.05, 11.4, [0.25, 0.26, 0.3]); igCube(S.x, S.y + 2.2, S.z - 2.95, 12.6, 4.4, 0.5, [0.85, 0.12, 0.14]); igLabel(S.x, S.y + 3.4, S.z - 2.5, 1.6, 'p:🏎️', 'p', false, 1); }
    }
    T = R && R.tgt; if (!T) return; s = 1 + Math.sin(IS.t * 5) * 0.05;
    for (i = 0; i < 24; i++){ a = i / 24 * 6.2832; igSph(T.x + Math.cos(a) * 2.7 * s * Math.cos(T.yaw), T.y + 2.35 + Math.sin(a) * 2.7 * s, T.z - Math.cos(a) * 2.7 * s * Math.sin(T.yaw), 0.52, 0.52, 0.52, i % 2 ? [1, 0.8, 0.12] : [1, 0.95, 0.5], 0.75); }
    for (i = 0; i < 3; i++) igSph(T.x, T.y + 7 + i * 5 + (IS.t * 4) % 5, T.z, 0.5, 1.4, 0.5, [1, 0.85, 0.2], 0.8, 0.5);
  }
  /* ---- driving ---- */
  function carTurbo(p){ if (p && p.local) isleSfx('', [[120, 640, 0.7, 'sawtooth', 0.05], [240, 1300, 0.6, 'triangle', 0.04, 0.05], [90, 60, 0.9, 'square', 0.02]]); }
  function carPass(p){ var a = Math.random() * 6.28, T = rescuePlace(p, 26, 52), R = IS.crace; void a; if (!T) return false; T.yaw = Math.atan2(T.x - p.x, T.z - p.z); R.tgt = T; R.far = R.way = null; R.farOf = null; return true; }
  function carStart(p){ IS.crace = { p: p, n: 0, t: 0, tgt: null }; if (!carPass(p)){ IS.crace.next = IS.t + 5; return; } isleToast('🏁 Drive through ' + CAR_HOOPS + ' gold hoops!', 3); carPaint(); }
  function carStep(p, dt){
    var R = IS.crace, el, T, d, AM, cy, ux, uz; if (!p){ if (R){ IS.crace = null; carPaint(); } return; }
    if (!R || R.p !== p){ IS.crace = { p: p, n: 0, t: 0, tgt: null, next: IS.t + 2.2 }; carPaint(); return; }
    if (p.turbo > 0 && (IS.jetT || 0) < IS.t){ IS.jetT = IS.t + 0.04; islePuff(p.x - Math.sin(p.yaw) * 2.6, p.y + 0.45, p.z - Math.cos(p.yaw) * 2.6, 2, Math.random() < 0.5 ? [1, 0.55, 0.1] : [0.4, 0.8, 1], 0.6, 0.9, 0.13); }
    if (!R.tgt){ if (R.next && IS.t > R.next && !IS.chat && !IS.shopUI && !IS.mapUI) carStart(p); return; }
    R.t += dt; T = R.tgt; d = Math.hypot(T.x - p.x, T.z - p.z);
    if (d < 3.6){
      R.n++; isleSfx('yes'); isleSfx('', [[660 + R.n * 90, 990 + R.n * 120, 0.18, 'triangle', 0.07]]); isleConfetti(T.x, T.y + 2.4, T.z, 26); p.turbo = Math.max(p.turbo || 0, 0.9);
      if (R.n >= CAR_HOOPS){ var c = 15, sec = Math.round(R.t), bt = V.carBest = V.carBest || {}, was = bt[p.kid]; if (!was || sec < was) bt[p.kid] = sec; earn(p, c, 20, '🏁 Race'); jingle(true); isleConfetti(p.x, p.y + 2, p.z, 90); IS.cheer[p.id] = IS.t + 2; isleToast('🏁 ' + sec + ' seconds! ' + (was && sec < was ? '🏆 New best! ' : '') + '+' + coinsFor(c) + ' 🪙', 4); IS.saveAt = IS.t + 1; R.tgt = null; R.n = 0; R.t = 0; R.next = 0; carPaint(); return; }
      if (!carPass(p)){ R.tgt = null; R.next = IS.t + 4; } carPaint(); return;
    }
    if ((R.tick || 0) < IS.t){ R.tick = IS.t + 0.12; el = $('car-m'); if (el) el.textContent = Math.round(d) + ' m'; el = $('car-arr'); if (el){ cy = IS.yaw || 0; AM = rescueAim(R); ux = AM.x - p.x; uz = AM.z - p.z; el.style.transform = 'rotate(' + Math.round(-Math.atan2(-ux * Math.sin(cy) - uz * Math.cos(cy), ux * Math.cos(cy) - uz * Math.sin(cy)) * 57.3) + 'deg)'; } }
  }
  function carPaint(){
    var R = IS && IS.crace, root = $('isle'), el = $('isle-crace'), kids = []; if (!root) return; if (!R){ if (el) el.remove(); return; }
    if (!el){ el = h('div', { class: 'irs', id: 'isle-crace' }); el.addEventListener('pointerdown', function(ev){ var b = ev.target.closest && ev.target.closest('[data-r]'); if (!b || !IS.crace) return; ev.preventDefault(); ev.stopPropagation(); if (b.getAttribute('data-r') === 'go') carStart(IS.crace.p); else { IS.crace.tgt = null; IS.crace.next = 0; isleSfx('pop'); carPaint(); } }); root.appendChild(el); }
    el.textContent = '';
    if (R.tgt) kids.push(h('div', { class: 'irp' }, h('span', { class: 'iri', text: '🏁' }), h('i', { class: 'ira', id: 'car-arr', 'aria-hidden': 'true', text: '➤' }), h('b', { id: 'car-n', text: R.n + '/' + CAR_HOOPS }), h('b', { id: 'car-m', text: '' }), h('button', { type: 'button', class: 'irx', id: 'car-drop', 'data-r': 'drop', 'aria-label': 'Just drive about', text: '×' })));
    else if (!R.next) kids.push(h('button', { type: 'button', class: 'irc', id: 'car-go', 'data-r': 'go', text: '🏁 Race!' }));
    add(el, kids);
  }
