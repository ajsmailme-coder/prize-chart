  /* ---------- police, fire engine and ambulance (Adam, 24 Dec 2026: "Can we have police / fire fighters / ambulances in the game") ----------
     Every island has a rescue station: three garage doors, three people in uniform and three things to drive. Get in, and a call comes
     over the radio – a yellow arrow shows the way:
       fire engine  – something is on fire: every right answer puts one flame out with the water cannon
       ambulance    – somebody is hurt: right answers patch them up, then drive them back to the station
       police car   – a cheeky fox has run off with the gems: catch up, answer, and he drops some and runs again, till he's caught
     Or tap × and just drive about with the siren on (that's the Jump button). IS.station is where it stands, IS.rescue is the call. */
  var RESCUE = {
    pol: { icon: '🚓', on: '🚓 Drive the police car', off: 'police car', seat: [-0.38, -0.06, 0.1], reach: 7, cam: 1.18, up: 1.9, top: 2, gun: null },
    fire: { icon: '🚒', on: '🚒 Drive the fire engine', off: 'fire engine', seat: [-0.5, 0.62, 1.95], reach: 11, cam: 1.62, up: 2.5, top: 2.9, gun: [0, 2.95, 1.6] },
    amb: { icon: '🚑', on: '🚑 Drive the ambulance', off: 'ambulance', seat: [-0.45, 0.42, 0.98], reach: 7.5, cam: 1.45, up: 2.2, top: 2.7, gun: null }
  };
  var RS_BAY = { pol: -4.47, fire: 0, amb: 4.47 };
  function rsWords(){ return IS.island === 'spain' ? ['POLICÍA', 'BOMBEROS', 'AMBULANCIA'] : ['POLICE', 'FIRE', 'AMBULANCE']; }
  /* ---- where it stands ---- */
  function rescueInit(){
    var I = ISLE, g = IS.g, out = null, r, a, x, z, M = IS.mineAt;
    IS.rescue = null; I.setWalls(function(o){ return o.t === 'pine'; }, null);      /* trees make way for it */
    function ok(x, z){
      var dx, dz;
      if ((IS.rooms || []).some(function(R){ return Math.abs(R.x - x) < (R.big ? 24 : 16) && Math.abs(R.z - z) < (R.big ? 28 : 20); })) return false;
      if (M && Math.abs(M.x - x) < 20 && Math.abs(M.z - z) < 28) return false;
      if ((I.GOLD || []).concat(I.OAKS || [], I.GEMS || [], I.NPC_HOMES || []).some(function(q){ return Math.abs(q[0] - x) < 9.5 && q[1] - z > -8 && q[1] - z < 17; })) return false;
      if ((g.rides || []).some(function(q){ return !RESCUE[q.k] && Math.abs(q.x - x) < 10 && Math.abs(q.z - z) < 17; }) || (I.TEACHERS || []).some(function(q){ return Math.abs(q.x - x) < 12 && Math.abs(q.z - z) < 18; })) return false;
      if ((IS.chests || []).some(function(q){ return Math.abs(q.x - x) < 9 && q.z - z > -7 && q.z - z < 16; })) return false;
      if (I.inArea && I.inArea(x, z, 10)) return false;
      if (Math.hypot(x, z) < 30) return false;
      if (IS.island === 'texas' && (I.TX_PUMPS || []).some(function(q){ return Math.abs(q[0] - x) < 10.5 && q[1] - z > -8 && q[1] - z < 15; })) return false;      /* clear of the nodding oil pumps */
      if ([I.FORGE, I.YARD, I.HILL, I.PARK, I.RIVER, I.TELE].some(function(q){ return q && Math.abs(q.x - x) < 18 && Math.abs(q.z - z) < 22; })) return false;
      for (dx = -8; dx <= 8; dx += 2) for (dz = -6; dz <= 16; dz += 2){ if (I.groundAt(x + dx, z + dz) !== 1 || I.blockedAt(g, x + dx, z + dz, 1)) return false; if (I.spain && I.spain() && (I.onRoad(x + dx, z + dz, 1.5) || I.onRail(x + dx, z + dz, 3))) return false; }
      return true;
    }
    for (r = 32; r < 124 && !out; r += 3) for (a = 0; a < 48; a++){ x = Math.round(Math.sin(a / 48 * 6.283) * r); z = Math.round(Math.cos(a / 48 * 6.283) * r); if (ok(x, z)){ out = { x: x, z: z, y: 1 }; break; } }
    IS.station = out; I.setWalls(null, null);
    (g.rides || []).forEach(function(q){ if (!RESCUE[q.k]) return; var H = rescueBay(q.k); q.x = H.x; q.z = H.z; q.yaw = 0; if (I.RIDES[q.i]){ I.RIDES[q.i].x = H.x; I.RIDES[q.i].z = H.z; } });
    carsInit();
  }
  function rescueBay(k){ if (isCar(k)) return carBay(k); var S = IS.station; return S ? { x: S.x + RS_BAY[k], z: S.z + 7.2 + (k === 'fire' ? 0.5 : 0) } : { x: 400 + RS_BAY[k] * 3, z: 400 }; }
  function rescueWalls(A){ carWalls(A); var S = IS.station; if (!S) return; A.push([S.x - 6.95, S.x + 6.95, S.z - 4.1, S.z + 2.75, S.y, S.y + 5]); A.push([S.x - 7, S.x + 7, S.z + 2.7, S.z + 12.4, S.y - 0.5, S.y + RS_YARD]); }
  var RS_YARD = 0.12;      /* the yard is a low step you walk and drive over */
  function rescueFloor(x, z){ var S = IS.station, y = ISLE.groundAt(x, z), C = IS.carAt; if (C && Math.abs(x - C.x) < 6.5 && z > C.z - 2.5 && z < C.z + 8.6) return C.y + 0.12; return S && Math.abs(x - S.x) < 7 && z > S.z + 2.7 && z < S.z + 12.4 ? S.y + RS_YARD : y; }
  function rescueAt(x, z, r){ var R = IS.rescue, T = R && R.tgt; return !!(T && !T.bay && (T.x - x) * (T.x - x) + (T.z - z) * (T.z - z) < r * r); }
  function rescueClear(x, z){ var S = IS.station; return carClear(x, z) || !!(S && Math.abs(x - S.x) < 9.5 && z > S.z - 7 && z < S.z + 15); }
  function rescueSolids(dot, box){
    var S = IS.station, R = IS.rescue;
    (IS.g.rides || []).forEach(function(r){ if (RESCUE[r.k] && !r.by){ var B = ISLE.BIGS[r.k]; box(r.x, r.z, r.yaw, B.w, B.l, ISLE.groundAt(r.x, r.z), 2, 'ride'); } });
    if (S) RS_FOLK.forEach(function(F){ dot(S.x + F.x, S.z + F.z, 0.42, S.y, 1.9, 'friend'); });
    if (R && R.tgt && R.k === 'fire') box(R.tgt.x, R.tgt.z, R.face || 0, 1.5, 1.3, R.tgt.y, 3, 'wall');
  }
  /* Left lying about with nobody near, they find their own way back to the station. */
  function rescueTidy(){
    if (!IS.station || (IS.tidyT || 0) > IS.t) return; IS.tidyT = IS.t + 5;
    (IS.g.rides || []).forEach(function(r){ var H; if (!RESCUE[r.k] || r.by || (isCar(r.k) && !IS.carAt)) return; H = rescueBay(r.k); if (Math.abs(r.x - H.x) + Math.abs(r.z - H.z) < 1) return;
      if (IS.g.players.some(function(p){ return Math.abs(p.x - r.x) < 45 && Math.abs(p.z - r.z) < 45 || Math.abs(p.x - H.x) < 8 && Math.abs(p.z - H.z) < 8; })) return; r.x = H.x; r.z = H.z; r.yaw = 0; });
  }
  /* ---- the people in uniform ---- */
  var RS_FOLK = [{ m: 'rs_pol', x: -2.24, z: 4.1, acc: ['r_cap'] }, { m: 'rs_fire', x: 2.24, z: 4.1 }, { m: 'rs_amb', x: 7.5, z: 4.6 }];
  function rsPaint(map){ return function(sc, T){ sc.traverse(function(o){ if (!o.isMesh) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(function(m){ var c = m && map[m.name]; if (c) m.color.setRGB(c[0], c[1], c[2], T.SRGBColorSpace); }); }); }; }
  HD_MODELS.rs_pol = { url: 'models/Soldier_Female.glb', h: 1.7, paint: rsPaint({ Main: [0.62, 0.78, 0.96], Black: [0.13, 0.16, 0.27], DarkGreen: [0.13, 0.16, 0.27], Grey: [0.95, 0.9, 0.25], Hair: [0.42, 0.25, 0.14] }) };
  HD_MODELS.rs_fire = { url: 'models/Soldier_Male.glb', h: 1.75, paint: rsPaint({ Main: [0.86, 0.66, 0.3], Black: [0.24, 0.24, 0.3], DarkGreen: [0.86, 0.66, 0.3], Grey: [0.95, 0.95, 0.3], Helmet: [1, 0.82, 0.12] }) };
  HD_MODELS.rs_amb = { url: 'models/Doctor_Female_Young.glb', h: 1.7, paint: rsPaint({ Main: [0.12, 0.5, 0.33], Black: [0.96, 0.96, 0.96], Brown: [0.1, 0.36, 0.26], Hair: [0.24, 0.15, 0.1] }) };
  HD_MODELS.rs_hurt = { url: 'models/Casual3_Female.glb', h: 1.65, paint: rsPaint({ Shirt: [1, 0.62, 0.2], Pants: [0.3, 0.42, 0.75], Hair: [0.55, 0.3, 0.15] }) };
  HD_MODELS.rs_man = { url: 'models/Casual_Male.glb', h: 1.7, paint: rsPaint({ Shirt: [0.4, 0.72, 0.45], Pants: [0.36, 0.3, 0.26], Hair: [0.25, 0.17, 0.12] }) };
  HD_ACC.r_cap = { at: 'top', y: -0.13, make: function(T){
    var P = [], g, i, a, dk = [0.09, 0.11, 0.2];
    g = new T.CylinderGeometry(0.3, 0.27, 0.11, 18); g.scale(1, 1, 1.05); P.push({ g: g, c: dk });
    g = new T.CylinderGeometry(0.365, 0.31, 0.07, 18); g.translate(0, 0.085, 0); P.push({ g: g, c: dk }); g = new T.SphereGeometry(0.365, 18, 6, 0, 6.2832, 0, 1.5708); g.scale(1, 0.2, 1); g.translate(0, 0.12, 0); P.push({ g: g, c: [0.12, 0.15, 0.27] });
    for (i = 0; i < 20; i++) [0, 1].forEach(function(r){ a = i / 20 * 6.2832; g = new T.BoxGeometry(0.095, 0.045, 0.02); g.translate(0, -0.022 + r * 0.046, 0.292); g.rotateY(a); P.push({ g: g, c: (i + r) % 2 ? [1, 1, 1] : dk }); });
    g = new T.CylinderGeometry(0.24, 0.24, 0.024, 16, 1, false, -1.25, 2.5); g.scale(1, 1, 1.15); g.rotateX(0.24); g.translate(0, -0.045, 0.16); P.push({ g: g, c: [0.05, 0.06, 0.1] });
    g = new T.IcosahedronGeometry(0.045, 0); g.scale(1, 1.2, 0.5); g.translate(0, 0.085, 0.36); P.push({ g: g, c: [1, 0.85, 0.3] });
    return new T.Mesh(hdAccGeo(P), new T.MeshLambertMaterial({ vertexColors: true })); } };
  /* ---- the vehicles and the station, built once in the new look ----
     A side view (z forward, y up; three numbers = a wheel arch) is cut out and given its width, with soft edges. */
  function rvCut(T, pts, w, bev, x){
    var s = new T.Shape(), i, q, g; bev = bev || 0; s.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++){ q = pts[i]; if (q.length === 3) s.absarc(q[0], q[1], q[2], 0, Math.PI, false); else s.lineTo(q[0], q[1]); }
    g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, w - bev * 2), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 2, curveSegments: 9, steps: 1 });
    g.translate(0, 0, -(w / 2 - bev)); g.rotateY(-Math.PI / 2); g.translate(x || 0, 0, 0); return g;
  }
  function rvBox(T, w, h, l, x, y, z, bev){ return rvCut(T, [[z - l / 2, y - h / 2], [z + l / 2, y - h / 2], [z + l / 2, y + h / 2], [z - l / 2, y + h / 2]], w, bev || 0, x); }
  function rvWheel(T, r, w){
    var P = [], g, i;
    g = new T.CylinderGeometry(r, r, w * 0.7, 22); g.rotateZ(Math.PI / 2); P.push({ g: g, c: [0.12, 0.12, 0.14] }); g = new T.CylinderGeometry(r * 0.93, r * 0.93, w, 22); g.rotateZ(Math.PI / 2); P.push({ g: g, c: [0.15, 0.15, 0.17] });
    g = new T.CylinderGeometry(r * 0.62, r * 0.62, w + 0.02, 16); g.rotateZ(Math.PI / 2); P.push({ g: g, c: [0.34, 0.35, 0.4] });
    for (i = 0; i < 5; i++){ g = new T.BoxGeometry(w + 0.05, r * 1.16, r * 0.2); g.rotateX(i / 5 * Math.PI); P.push({ g: g, c: [0.84, 0.86, 0.9] }); }
    g = new T.CylinderGeometry(r * 0.2, r * 0.2, w + 0.08, 10); g.rotateZ(Math.PI / 2); P.push({ g: g, c: [0.6, 0.62, 0.68] });
    return hdJoin(P);
  }
  /* Lettering and stripes: one painted sheet, 1024 × 512 – the side along the top, front bottom left, back bottom right. */
  function rvSheet(T, k){
    var cv = document.createElement('canvas'), c, W = rsWords(), F = (IG.atlas && IG.atlas.font) || 'system-ui, sans-serif', i, j, tx, SP = IS.island === 'spain', TX = IS.island === 'texas';
    cv.width = 1024; cv.height = 512; c = cv.getContext('2d');
    function text(s, x, y, w, px, col){ c.font = '900 ' + px + 'px ' + F; var m = c.measureText(s).width; if (m > w){ px = px * w / m; c.font = '900 ' + px + 'px ' + F; } c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y + px * 0.35); }
    function checks(x, y, w, h2, nx, a, b){ for (i = 0; i < nx; i++) for (j = 0; j < 2; j++){ c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(x + i * w / nx, y + j * h2 / 2, w / nx + 1, h2 / 2 + 1); } }
    if (k === 'pol'){
      if (TX){ c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1024, 256); text('SHERIFF', 512, 128, 660, 200, '#10204a'); [110, 914].forEach(function(x){ c.fillStyle = '#e8b21c'; c.beginPath(); for (i = 0; i < 10; i++){ var r = i % 2 ? 36 : 88, an = i / 10 * 6.2832 - 1.5708; c.lineTo(x + Math.cos(an) * r, 128 + Math.sin(an) * r); } c.fill(); }); }
      else { checks(0, 0, 1024, 256, 12, '#1257d6', SP ? '#ffffff' : '#ffe92e'); c.fillStyle = '#1257d6'; c.fillRect(232, 0, 560, 256); text(W[0], 512, 130, 510, 190, '#ffffff'); }
      c.fillStyle = TX ? '#ffffff' : '#1257d6'; c.fillRect(0, 256, 512, 256); text(TX ? 'SHERIFF' : W[0], 256, 384, 460, 170, TX ? '#10204a' : '#ffffff');
      c.save(); c.beginPath(); c.rect(512, 256, 512, 256); c.clip(); c.fillStyle = '#ffe92e'; c.fillRect(512, 256, 512, 256); c.fillStyle = '#e02a2a'; for (i = -2; i < 8; i++){ c.beginPath(); c.moveTo(512 + i * 96, 512); c.lineTo(560 + i * 96, 512); c.lineTo(688 + i * 96, 256); c.lineTo(640 + i * 96, 256); c.fill(); } c.restore();
    } else if (k === 'fire'){
      checks(0, 0, 1024, 128, 16, '#ffe92e', '#d81818'); c.fillStyle = '#c81414'; c.fillRect(0, 128, 1024, 128); text(W[1], 512, 192, 900, 116, '#ffffff');
      c.fillStyle = '#ffe92e'; c.fillRect(0, 256, 512, 256); text(W[1], 256, 384, 470, 210, '#c81414');
      c.save(); c.beginPath(); c.rect(512, 256, 512, 256); c.clip(); c.fillStyle = '#ffe92e'; c.fillRect(512, 256, 512, 256); c.fillStyle = '#d81818'; for (i = -2; i < 8; i++){ c.beginPath(); c.moveTo(512 + i * 96, 512); c.lineTo(560 + i * 96, 512); c.lineTo(688 + i * 96, 256); c.lineTo(640 + i * 96, 256); c.fill(); } c.restore();
    } else {
      checks(0, 128, 1024, 128, 16, '#0a8f4c', TX ? '#ffffff' : '#ffe92e'); text(W[2], 560, 64, 860, 118, TX ? '#d81818' : '#0a7a40'); c.fillStyle = '#0a8f4c'; c.fillRect(8, 6, 116, 116); c.fillStyle = '#ffffff'; c.fillRect(52, 22, 28, 84); c.fillRect(24, 50, 84, 28);
      text(W[2], 256, 384, 480, 150, TX ? '#d81818' : '#0a7a40');
      checks(512, 256, 512, 256, 8, '#0a8f4c', '#ffe92e');
    }
    tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; return tx;
  }
  /* A piece of that sheet stuck on: u0,v0,u1,v1 in sheet pixels; at: which way it faces. */
  function rvSticker(T, w, h2, x, y, z, ry, u0, v0, u1, v1, rx){ var g = new T.PlaneGeometry(w, h2), u = g.getAttribute('uv'), i; for (i = 0; i < 4; i++) u.setXY(i, (u0 + (u1 - u0) * u.getX(i)) / 1024, 1 - (v1 + (v0 - v1) * u.getY(i)) / 512); if (rx) g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z); return g; }
  function rvStick(T, list, tx){ var pos = [], nor = [], uv = [], G = new T.BufferGeometry(); list.forEach(function(g){ var q = g.toNonIndexed(), a; ['position', 'normal', 'uv'].forEach(function(n, k){ a = q.getAttribute(n).array; for (var i = 0; i < a.length; i++) [pos, nor, uv][k].push(a[i]); }); }); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return new T.Mesh(G, new T.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.35, roughness: 0.42, metalness: 0 })); }
  function rvMats(T){ if (!HD.rvM) HD.rvM = { on: new T.MeshBasicMaterial({ color: new T.Color(0.25, 0.75, 3.4) }), red: new T.MeshBasicMaterial({ color: new T.Color(3.4, 0.22, 0.16) }), off: new T.MeshStandardMaterial({ color: new T.Color(0.02, 0.1, 0.55), roughness: 0.2 }), offr: new T.MeshStandardMaterial({ color: new T.Color(0.5, 0.02, 0.02), roughness: 0.2 }), glass: new T.MeshStandardMaterial({ color: new T.Color(0.1, 0.24, 0.32), transparent: true, opacity: 0.42, roughness: 0.06, metalness: 0.1, depthWrite: false }), paint: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.04 }), dull: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 }), lamp: new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(1.5, 1.5, 1.5) }) }; return HD.rvM; }
  function rvMake(k){ return function(T){
    var G = new T.Group(), P = [], L = [], S = [], M = rvMats(T), A = [], B = [], tx = rvSheet(T, k), TX = IS.island === 'texas', wh, dk = [0.13, 0.13, 0.16], gl, body, chrome = [0.8, 0.82, 0.86], i;
    function p(g, c, top, lo, hi){ P.push({ g: g, c: c, top: top || c, lo: lo, hi: hi }); }
    function wheel(r, w, x, z, front){ var pv = new T.Group(), m = new T.Mesh(wh || (wh = rvWheel(T, r, w)), M.dull); pv.position.set(x, r, z); pv.name = front ? 'steer' : 'roll'; m.name = 'tyre'; pv.add(m); G.add(pv); }
    if (k === 'pol'){
      body = TX ? [0.12, 0.13, 0.17] : [0.97, 0.97, 0.98];
      p(rvCut(T, [[2.2, 0.32], [1.88, 0.32], [1.42, 0.32, 0.46], [-0.96, 0.32], [-1.42, 0.32, 0.46], [-2.2, 0.32], [-2.27, 0.66], [-2.16, 1.0], [-1.7, 1.07], [0.95, 1.05], [1.95, 0.93], [2.24, 0.76], [2.27, 0.42]], 1.88, 0.09), body);
      if (TX) p(rvBox(T, 1.9, 0.5, 1.9, 0, 0.8, 0, 0.03), [0.96, 0.96, 0.97]);
      p(rvCut(T, [[-1.66, 1.62], [0.4, 1.63], [0.46, 1.68], [0.2, 1.77], [-1.46, 1.75]], 1.52, 0.04), TX ? [0.96, 0.96, 0.97] : body);
      [-0.72, 0.72].forEach(function(x){ p(rvCut(T, [[0.9, 1.0], [1.04, 1.0], [0.48, 1.68], [0.35, 1.68]], 0.1, 0.02, x), dk); p(rvCut(T, [[-0.44, 1.02], [-0.3, 1.02], [-0.3, 1.68], [-0.44, 1.68]], 0.08, 0, x), dk); p(rvCut(T, [[-2.0, 1.02], [-1.6, 1.02], [-1.36, 1.68], [-1.62, 1.68]], 0.1, 0.02, x), TX ? body : [0.97, 0.97, 0.98]); });
      [-0.4, 0.4].forEach(function(x){ p(rvCut(T, [[-0.5, 0.8], [-0.3, 0.8], [-0.44, 1.38], [-0.62, 1.38]], 0.46, 0.05, x), [0.2, 0.21, 0.26]); });
      p(rvBox(T, 1.36, 0.14, 0.3, 0, 1.08, 0.78, 0.04), dk);
      p(rvCut(T, [[2.18, 0.3], [2.36, 0.33], [2.36, 0.5], [2.18, 0.52]], 1.84, 0.04), dk); p(rvCut(T, [[-2.34, 0.33], [-2.18, 0.3], [-2.18, 0.52], [-2.34, 0.5]], 1.84, 0.04), dk); p(rvBox(T, 0.9, 0.16, 0.06, 0, 0.66, 2.26, 0.02), dk);
      [-1.02, 1.02].forEach(function(x){ p(rvBox(T, 0.16, 0.16, 0.12, x, 1.16, 0.7, 0.03), dk); });
      p(rvBox(T, 1.3, 0.07, 0.34, 0, 1.79, -0.35, 0.02), dk); p(rvBox(T, 0.44, 0.1, 0.03, 0, 0.62, -2.29), [1, 0.85, 0.2]);
      [-0.68, 0.68].forEach(function(x){ L.push({ g: rvBox(T, 0.36, 0.15, 0.08, x, 0.74, 2.22, 0.03), c: [1, 0.98, 0.9] }); L.push({ g: rvBox(T, 0.34, 0.13, 0.06, x, 0.86, -2.22, 0.02), c: [0.95, 0.06, 0.06] }); });
      A.push(rvBox(T, 0.46, 0.15, 0.28, -0.4, 1.89, -0.35, 0.05)); B.push(rvBox(T, 0.46, 0.15, 0.28, 0.4, 1.89, -0.35, 0.05)); L.push({ g: rvBox(T, 0.3, 0.1, 0.24, 0, 1.87, -0.35, 0.03), c: [0.9, 0.95, 1] });
      gl = rvCut(T, [[-1.94, 1.03], [1.0, 1.03], [0.43, 1.66], [-1.58, 1.66]], 1.46, 0);
      [1, -1].forEach(function(s){ S.push(rvSticker(T, 1.82, 0.46, s * 0.955, 0.75, 0.02, s * Math.PI / 2, 0, 0, 1024, 256)); });
      S.push(rvSticker(T, 1.0, 0.36, 0, 1.012, 1.42, 0, 0, 256, 512, 512, -Math.PI / 2 + 0.12)); S.push(rvSticker(T, 1.5, 0.2, 0, 0.87, -2.245, Math.PI, 512, 256, 1024, 512));
      wheel(0.42, 0.28, -0.82, 1.42, true); wheel(0.42, 0.28, 0.82, 1.42, true); wheel(0.42, 0.28, -0.82, -1.42); wheel(0.42, 0.28, 0.82, -1.42);
    } else if (k === 'fire'){
      body = [0.86, 0.09, 0.08];
      p(rvCut(T, [[3.02, 0.46], [2.56, 0.46], [2, 0.46, 0.56], [-1.19, 0.46], [-1.75, 0.46, 0.56], [-3.06, 0.46], [-3.1, 0.62], [-3.1, 1.34], [3.04, 1.34], [3.1, 1.2], [3.1, 0.56]], 2.2, 0.06), body);
      p(rvBox(T, 2.2, 1.18, 4.06, 0, 1.9, -1.07, 0.07), body, [0.93, 0.13, 0.1], 1.3, 2.5);
      p(rvCut(T, [[0.9, 2.42], [2.86, 2.42], [2.98, 2.5], [2.78, 2.64], [0.9, 2.64]], 2.18, 0.05), body, [0.95, 0.16, 0.12], 2.4, 2.65);
      [-1.02, 1.02].forEach(function(x){ p(rvCut(T, [[2.92, 1.3], [3.07, 1.3], [2.92, 2.46], [2.77, 2.46]], 0.12, 0.02, x), dk); p(rvBox(T, 0.1, 1.16, 0.14, x, 1.88, 1.9), dk); p(rvBox(T, 0.12, 1.16, 0.2, x, 1.88, 1.04), body); });
      [-1.11, 1.11].forEach(function(x){ [-2.52, -1.42, -0.32].forEach(function(z){ p(rvBox(T, 0.04, 0.8, 0.96, x, 1.78, z), [0.78, 0.8, 0.84]); for (i = 0; i < 7; i++) p(rvBox(T, 0.055, 0.016, 0.94, x, 1.46 + i * 0.107, z), [0.55, 0.57, 0.63]); p(rvBox(T, 0.07, 0.05, 0.3, x, 1.43, z), dk); }); });
      p(rvCut(T, [[3.02, 0.44], [3.26, 0.47], [3.26, 0.72], [3.02, 0.76]], 2.24, 0.05), [0.95, 0.95, 0.96]); p(rvBox(T, 1.1, 0.2, 0.06, 0, 0.94, 3.1, 0.02), dk); for (i = 0; i < 3; i++) p(rvBox(T, 1, 0.025, 0.09, 0, 0.88 + i * 0.06, 3.1), chrome);
      [-0.28, 0.28].forEach(function(x){ p(rvCut(T, [[-3.2, 2.86], [1.7, 2.74], [1.7, 2.83], [-3.2, 2.95]], 0.07, 0, x), chrome); }); for (i = 0; i < 13; i++) p(rvBox(T, 0.54, 0.045, 0.06, 0, 2.9 - i * 0.0094, -3.05 + i * 0.385), chrome); [-2.6, -0.2].forEach(function(z){ p(rvBox(T, 0.9, 0.36, 0.12, 0, 2.62, z), dk); });
      [-0.5, 0.5].forEach(function(x){ p(rvCut(T, [[1.66, 1.1], [1.86, 1.1], [1.72, 2.0], [1.54, 2.0]], 0.62, 0.05, x), [0.2, 0.21, 0.26]); }); p(rvBox(T, 1.9, 0.16, 0.26, 0, 1.36, 2.72, 0.04), dk);
      [-1.2, 1.2].forEach(function(x){ p(rvBox(T, 0.12, 0.38, 0.16, x, 1.92, 2.92, 0.03), dk); }); p(rvBox(T, 1.9, 0.08, 0.3, 0, 2.68, 2.5, 0.02), dk);
      var reel = new T.CylinderGeometry(0.34, 0.34, 0.5, 18); reel.rotateZ(Math.PI / 2); reel.translate(0, 1.82, -3.14); p(reel, [1, 0.8, 0.15]); [-0.28, 0.28].forEach(function(x){ var q = new T.CylinderGeometry(0.42, 0.42, 0.05, 18); q.rotateZ(Math.PI / 2); q.translate(x, 1.82, -3.14); p(q, chrome); });
      [-0.86, 0.86].forEach(function(x){ L.push({ g: rvBox(T, 0.32, 0.2, 0.07, x, 0.94, 3.1, 0.03), c: [1, 0.98, 0.9] }); L.push({ g: rvBox(T, 0.16, 0.4, 0.05, x * 1.12, 1.6, -3.12, 0.02), c: [0.95, 0.06, 0.06] }); });
      A.push(rvBox(T, 0.6, 0.18, 0.3, -0.62, 2.81, 2.5, 0.06)); B.push(rvBox(T, 0.6, 0.18, 0.3, 0.62, 2.81, 2.5, 0.06)); A.push(rvBox(T, 0.22, 0.2, 0.22, 0.94, 2.58, -2.94, 0.05)); B.push(rvBox(T, 0.22, 0.2, 0.22, -0.94, 2.58, -2.94, 0.05));
      gl = rvCut(T, [[1.08, 1.33], [3.02, 1.33], [2.87, 2.43], [1.08, 2.43]], 2.08, 0);
      [1, -1].forEach(function(s){ S.push(rvSticker(T, 5.9, 0.27, s * 1.115, 1.19, 0, s * Math.PI / 2, 0, 0, 1024, 128)); S.push(rvSticker(T, 2.9, 0.27, s * 1.117, 2.32, -1.42, s * Math.PI / 2, 70, 132, 954, 252)); });
      S.push(rvSticker(T, 1.24, 0.2, 0, 1.2, 3.108, 0, 0, 300, 512, 468)); S.push(rvSticker(T, 2.0, 0.42, 0, 1.0, -3.108, Math.PI, 512, 256, 1024, 512));
      wheel(0.5, 0.36, -0.93, 2, true); wheel(0.5, 0.36, 0.93, 2, true); wheel(0.5, 0.36, -0.93, -1.75); wheel(0.5, 0.36, 0.93, -1.75);
      var gun = new T.Group(), GP = [], q2; q2 = new T.CylinderGeometry(0.16, 0.2, 0.26, 12); q2.translate(0, 0.1, 0); GP.push({ g: q2, c: dk }); q2 = new T.CylinderGeometry(0.075, 0.1, 0.95, 12); q2.rotateX(Math.PI / 2 - 0.25); q2.translate(0, 0.34, 0.4); GP.push({ g: q2, c: chrome }); q2 = new T.CylinderGeometry(0.11, 0.11, 0.12, 12); q2.rotateX(Math.PI / 2 - 0.25); q2.translate(0, 0.46, 0.86); GP.push({ g: q2, c: [0.9, 0.2, 0.15] }); gun.add(new T.Mesh(hdJoin(GP), M.paint)); gun.position.set(0, 2.64, 1.55); gun.name = 'gun'; G.add(gun);
    } else {
      body = TX ? [0.97, 0.97, 0.98] : [1, 0.86, 0.13];
      p(rvCut(T, [[2.7, 0.4], [2.18, 0.4], [1.72, 0.4, 0.46], [-1.14, 0.4], [-1.6, 0.4, 0.46], [-2.7, 0.4], [-2.74, 0.6], [-2.74, 1.22], [1.5, 1.22], [2.32, 1.14], [2.68, 0.98], [2.76, 0.66]], 2.04, 0.07), body);
      p(rvBox(T, 2.06, 1.3, 3.5, 0, 1.82, -0.99, 0.09), body); p(rvCut(T, [[0.68, 2.16], [1.06, 2.16], [1.18, 2.24], [0.92, 2.46], [0.68, 2.46]], 1.96, 0.05), body);
      [-0.92, 0.92].forEach(function(x){ p(rvCut(T, [[2.1, 1.14], [2.27, 1.14], [1.16, 2.28], [1.0, 2.28]], 0.11, 0.02, x), dk); p(rvBox(T, 0.1, 1.1, 0.12, x, 1.72, 0.78), body); });
      [-0.44, 0.44].forEach(function(x){ p(rvCut(T, [[0.62, 1.0], [0.8, 1.0], [0.72, 1.78], [0.56, 1.78]], 0.56, 0.05, x), [0.2, 0.21, 0.26]); }); p(rvBox(T, 1.7, 0.14, 0.3, 0, 1.24, 1.92, 0.04), dk);
      p(rvCut(T, [[2.64, 0.36], [2.86, 0.4], [2.86, 0.62], [2.64, 0.66]], 2.06, 0.05), dk); p(rvBox(T, 1.0, 0.15, 0.06, 0, 0.82, 2.73, 0.02), dk); p(rvBox(T, 1.9, 0.12, 0.34, 0, 0.44, -2.84, 0.03), dk);
      [-1.12, 1.12].forEach(function(x){ p(rvBox(T, 0.14, 0.32, 0.14, x, 1.5, 1.72, 0.03), dk); }); p(rvBox(T, 1.7, 0.08, 0.3, 0, 2.5, 0.5, 0.02), dk);
      [-0.03, 0.03].forEach(function(x){ p(rvBox(T, 0.025, 1.7, 0.03, x, 1.5, -2.755), dk); }); [-0.16, 0.16].forEach(function(x){ p(rvBox(T, 0.05, 0.3, 0.06, x, 1.3, -2.77, 0.01), chrome); }); [-0.5, 0.5].forEach(function(x){ p(rvBox(T, 0.62, 0.5, 0.02, x, 2.02, -2.752), [0.16, 0.26, 0.34]); });
      [-0.78, 0.78].forEach(function(x){ L.push({ g: rvBox(T, 0.34, 0.2, 0.08, x, 0.84, 2.69, 0.04), c: [1, 0.98, 0.9] }); L.push({ g: rvBox(T, 0.14, 0.42, 0.05, x * 1.2, 1.3, -2.75, 0.02), c: [0.95, 0.06, 0.06] }); });
      A.push(rvBox(T, 0.56, 0.17, 0.28, -0.54, 2.62, 0.5, 0.06)); B.push(rvBox(T, 0.56, 0.17, 0.28, 0.54, 2.62, 0.5, 0.06)); A.push(rvBox(T, 0.2, 0.18, 0.2, 0.84, 2.54, -2.58, 0.05)); B.push(rvBox(T, 0.2, 0.18, 0.2, -0.84, 2.54, -2.58, 0.05));
      gl = rvCut(T, [[0.84, 1.2], [2.18, 1.18], [1.1, 2.24], [0.84, 2.24]], 1.88, 0);
      [1, -1].forEach(function(s){ S.push(rvSticker(T, 3.34, 0.84, s * 1.036, 1.6, -0.99, s * Math.PI / 2, 0, 0, 1024, 256)); });
      S.push(rvSticker(T, 1.5, 0.34, 0, 1.262, 1.98, 0, 0, 300, 512, 468, -Math.PI / 2 + 0.1).translate(0, -0.04, 0.12)); S.push(rvSticker(T, 1.86, 0.44, 0, 0.94, -2.75, Math.PI, 512, 256, 1024, 512));
      wheel(0.42, 0.3, -0.88, 1.72, true); wheel(0.42, 0.3, 0.88, 1.72, true); wheel(0.42, 0.3, -0.88, -1.6); wheel(0.42, 0.3, 0.88, -1.6);
    }
    G.add(new T.Mesh(hdJoin(P), M.paint)); G.add(new T.Mesh(hdJoin(L), M.lamp)); G.add(rvStick(T, S, tx));
    var gm = new T.Mesh(gl, M.glass); gm.name = 'glass'; gm.renderOrder = 3; G.add(gm);
    [[A, 'blA'], [B, 'blB']].forEach(function(q){ var m = new T.Mesh(hdJoin(q[0].map(function(g){ return { g: g, c: [1, 1, 1] }; })), M.off); m.name = q[1]; G.add(m); });
    G.traverse(function(o){ if (o.isMesh){ o.frustumCulled = false; o.castShadow = o.name !== 'glass'; o.receiveShadow = o.name !== 'glass'; } });
    return G;
  }; }
  /* Each frame: wheels roll and steer, the lights flash, the water cannon turns to the fire. */
  function rvTick(o, L){
    var D = o.userData, X = L.ex || {}, on, M = rvMats(HD.T), a, b, t = IS.t * 1000, TX = IS.island === 'texas';
    if (!D.rv){ D.rv = { t: [], s: [], a: null, b: null, gun: null }; o.traverse(function(q){ if (q.name === 'tyre') D.rv.t.push(q); if (q.name === 'steer') D.rv.s.push(q); if (q.name === 'blA') D.rv.a = q; if (q.name === 'blB') D.rv.b = q; if (q.name === 'gun') D.rv.gun = q; }); }
    D.rv.t.forEach(function(q){ q.rotation.x = X.spin || 0; }); D.rv.s.forEach(function(q){ q.rotation.y = (X.steer || 0) * 0.45; });
    on = !!X.on; a = on && t % 520 < 110 || on && t % 520 > 170 && t % 520 < 250; b = on && t % 520 > 290 && t % 520 < 380 || on && t % 520 > 430 && t % 520 < 500;
    if (D.rv.a) D.rv.a.material = a ? (TX ? M.red : M.on) : TX ? M.offr : M.off; if (D.rv.b) D.rv.b.material = b ? M.on : M.off;
    if (D.rv.gun) D.rv.gun.rotation.y = X.aim != null ? X.aim : 0;
  }
  ['pol', 'fire', 'amb'].forEach(function(k){ HD_MODELS['rv:' + k] = { make: rvMake(k), tick: rvTick, isl: true }; });
  /* The station itself. */
  HD_MODELS['rs:station'] = { isl: true, tick: rvTick, make: function(T){
    var G = new T.Group(), P = [], L = [], S = [], M = rvMats(T), i, k, brick = [0.74, 0.3, 0.22], cream = [0.97, 0.94, 0.87], slab = [0.62, 0.64, 0.68], dkr = [0.28, 0.3, 0.36], W = rsWords(), COL = [[0.1, 0.32, 0.82], [0.84, 0.1, 0.1], [0.05, 0.55, 0.3]], hex = ['#1552cf', '#d61c1c', '#0c8c4c'], cv = document.createElement('canvas'), c, tx, F = (IG.atlas && IG.atlas.font) || 'system-ui, sans-serif', ic = ['🚓', '🚒', '🚑'];
    function b(w, h2, l, x, y, z, col, top, bev){ P.push({ g: rvBox(T, w, h2, l, x, y, z, bev || 0), c: col, top: top || col, lo: y - h2 / 2, hi: y + h2 / 2 }); }
    b(14, 0.34, 7, 0, 0.1, -0.7, slab); b(13.4, 4.2, 6, 0, 2.2, -0.75, [0.62, 0.23, 0.18], brick);
    for (i = 0; i < 9; i++) b(13.46, 0.03, 6.06, 0, 0.62 + i * 0.44, -0.75, [0.84, 0.62, 0.52]);
    [-6.7, -2.235, 2.235, 6.7].forEach(function(x){ b(0.52, 4.5, 0.56, x, 2.25, 2.5, [0.85, 0.82, 0.76], cream, 0.05); }); b(14.1, 0.34, 0.6, 0, 4.42, 2.5, cream, cream, 0.05);
    b(14.4, 0.26, 7.4, 0, 4.68, -0.7, dkr, dkr, 0.05); b(14.2, 0.3, 0.24, 0, 4.92, 2.86, cream); b(14.2, 0.3, 0.24, 0, 4.92, -4.26, cream); [-7, 7].forEach(function(x){ b(0.24, 0.3, 7.2, x, 4.92, -0.7, cream); });
    [-4.47, 0, 4.47].forEach(function(x, n){
      for (k = 0; k < 8; k++) b(3.9, 0.37, 0.12, x, 0.44 + k * 0.385, 2.36 + (k % 2) * 0.012, k === 0 ? COL[n] : [0.86, 0.88, 0.92], k === 0 ? COL[n] : [0.95, 0.96, 0.98]);
      for (k = 0; k < 4; k++) L.push({ g: rvBox(T, 0.72, 0.34, 0.05, x - 1.36 + k * 0.907, 1.98, 2.45), c: [1, 0.86, 0.52] });
      L.push({ g: rvBox(T, 0.5, 0.1, 0.24, x, 4.18, 2.92, 0.03), c: [1, 0.95, 0.8] });
    });
    /* the lookout tower with a blue light */
    b(2.9, 2.5, 2.9, -4.4, 6.0, -2.2, [0.68, 0.26, 0.2], brick); b(3.2, 0.24, 3.2, -4.4, 7.34, -2.2, cream, cream, 0.04); L.push({ g: rvBox(T, 2.4, 1, 2.96, -4.4, 6.3, -2.2), c: [0.45, 0.72, 0.92] }); [-1.3, -0.45, 0.45, 1.3].forEach(function(x){ b(0.12, 1.1, 3.02, -4.4 + x, 6.3, -2.2, cream); }); b(2.2, 0.5, 2.2, -4.4, 7.7, -2.2, dkr, dkr, 0.08);
    /* the yard in front, with a painted bay for each */
    b(13.9, 0.2, 9.6, 0, 0.02, 7.6, [0.5, 0.52, 0.56]); [-6.7, -2.235, 2.235, 6.7].forEach(function(x){ b(0.16, 0.02, 9.2, x, 0.122, 7.5, [1, 0.84, 0.2]); }); for (i = 0; i < 20; i++) b(0.44, 0.02, 0.34, -6.5 + i * 0.684, 0.124, 12.1, i % 2 ? [1, 0.84, 0.2] : [0.16, 0.16, 0.19]); [-6.98, 6.98].forEach(function(x){ b(0.18, 0.24, 9.6, x, 0.06, 7.6, cream); });
    /* a hydrant and some cones */
    var g = new T.CylinderGeometry(0.17, 0.2, 0.62, 12); g.translate(-7.6, 0.35, 5.2); P.push({ g: g, c: [0.86, 0.1, 0.1] }); g = new T.SphereGeometry(0.19, 12, 8); g.translate(-7.6, 0.68, 5.2); P.push({ g: g, c: [0.95, 0.16, 0.12] }); g = new T.CylinderGeometry(0.08, 0.08, 0.56, 10); g.rotateZ(Math.PI / 2); g.translate(-7.6, 0.45, 5.2); P.push({ g: g, c: [0.95, 0.85, 0.3] });
    [[7.7, 10.6], [-7.7, 11.6], [7.7, 12]].forEach(function(q){ var h2 = new T.ConeGeometry(0.2, 0.62, 12); h2.translate(q[0], 0.34, q[1]); P.push({ g: h2, c: [1, 0.45, 0.08] }); h2 = new T.CylinderGeometry(0.105, 0.135, 0.12, 12); h2.translate(q[0], 0.36, q[1]); P.push({ g: h2, c: [1, 1, 1] }); h2 = new T.BoxGeometry(0.46, 0.05, 0.46); h2.translate(q[0], 0.03, q[1]); P.push({ g: h2, c: [1, 0.4, 0.06] }); });
    /* the names over the doors */
    cv.width = 1024; cv.height = 512; c = cv.getContext('2d'); W.forEach(function(w, n){ var y = n * 168; c.fillStyle = '#fff8e8'; c.fillRect(0, y, 1024, 166); c.fillStyle = hex[n]; c.fillRect(8, y + 8, 1008, 150); c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = '104px ' + F; c.fillText(ic[n], 92, y + 88); var px = 116, m; c.font = '900 ' + px + 'px ' + F; m = c.measureText(w).width; if (m > 800){ px = px * 800 / m; c.font = '900 ' + px + 'px ' + F; } c.fillStyle = '#ffffff'; c.fillText(w, 578, y + 88); });
    tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; [-4.47, 0, 4.47].forEach(function(x, n){ b(3.94, 0.74, 0.1, x, 3.78, 2.56, cream); S.push(rvSticker(T, 3.86, 0.64, x, 3.78, 2.62, 0, 0, n * 168, 1024, n * 168 + 166)); });
    G.add(new T.Mesh(hdJoin(P), M.dull)); G.add(new T.Mesh(hdJoin(L), M.lamp)); G.add(rvStick(T, S, tx));
    var dm = new T.CylinderGeometry(0.34, 0.4, 0.5, 14); dm.translate(-4.4, 8.2, -2.2); var bm = new T.Mesh(dm, M.off); bm.name = 'blB'; G.add(bm);
    G.traverse(function(o){ if (o.isMesh){ o.frustumCulled = true; o.castShadow = true; o.receiveShadow = true; } });
    return G; } };
  /* Any one of the three, wherever it is. o: { on: lights flashing, steer, aim } */
  function rescueRide(k, x, y, z, yaw, spin, o){
    var K = RESCUE[k], hf, hb, hl, hr, sy = Math.sin(yaw), cy = Math.cos(yaw), B = ISLE.BIGS[k], tilt = null, E; o = o || {};
    if (HD && NEW3D){
      hf = ISLE.groundAt(x + sy * B.l * 0.7, z + cy * B.l * 0.7); hb = ISLE.groundAt(x - sy * B.l * 0.7, z - cy * B.l * 0.7); hl = 0; hr = 0; void hl; void hr;
      if (Math.abs(hf - hb) < 1.6 && Math.abs(hf - hb) > 0.02) tilt = { rx: -Math.atan2(hf - hb, B.l * 1.4), h: 0 };
      if (o.who){ E = IS.rvTilt || (IS.rvTilt = {}); E[o.who] = (E[o.who] || 0) + ((tilt ? tilt.rx : 0) - (E[o.who] || 0)) * Math.min(1, (IS.ddt || 0.016) * 6); tilt = Math.abs(E[o.who]) > 0.004 ? { rx: E[o.who], h: 0 } : null; }
      hdModel('rv:' + k, x, y, z, yaw, 1, '', 0, null, null, 0, tilt); HDM.list[HDM.n - 1].ex = { spin: spin / 2.6 / 0.44, on: o.on, steer: o.steer, aim: o.aim, jet: o.jet };
      return;
    }
    var col = k === 'fire' ? [0.86, 0.1, 0.08] : k === 'amb' ? [1, 0.86, 0.15] : K.a || [0.97, 0.97, 0.98], l = B.l * 2, w = B.w * 2, h2 = K.top - 0.35, fl = Math.sin(IS.t * 12) > 0;
    igPush(); igT(x, y, z); igRY(yaw);
    if (K.car){ igCube(0, 0.6, 0, w, 0.5, l, col); igCube(0, 0.88, 1.5, 0.5, 0.06, 1.4, K.b); igCube(0, 1.36, -2.05, w, 0.07, 0.45, K.b); [-0.6, 0.6].forEach(function(q){ igCube(q, 1.1, -2.05, 0.08, 0.5, 0.2, [0.1, 0.1, 0.12]); }); igCube(0, 1.0, 0.7, 1.4, 0.4, 0.06, [0.3, 0.45, 0.6]); } else igCube(0, 0.82, 0, w, 0.8, l, col); if (K.car){} else if (k === 'pol') igCube(0, 1.42, -0.4, w * 0.8, 0.5, l * 0.48, [0.3, 0.45, 0.6]); else { igCube(0, 0.4 + h2 / 2 + 0.3, -l * 0.13, w, h2 - 0.6, l * 0.72, col); igCube(0, 1.7, l * 0.33, w * 0.96, 0.8, l * 0.2, [0.3, 0.45, 0.6]); }
    if (!K.car) igCube(0, 0.8, 0, w + 0.03, 0.22, l * 0.96, k === 'pol' ? [0.12, 0.35, 0.85] : k === 'amb' ? [0.05, 0.55, 0.3] : [1, 0.88, 0.2]);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function(q){ igPush(); igT(q[0] * w * 0.46, 0.42, q[1] * l * 0.3); igRX(spin * 0.9); igRZ(Math.PI / 2); igCyl(0, 0, 0, 0.84, 0.3, 0.84, [0.13, 0.13, 0.16]); igPop(); });
    if (K.car){ igPop(); return; }
    igCube(-0.35, K.top - 0.15, l * 0.05, 0.6, 0.18, 0.3, [0.1, 0.35, 1], o.on && fl ? 1 : 0.1); igCube(0.35, K.top - 0.15, l * 0.05, 0.6, 0.18, 0.3, [0.1, 0.35, 1], o.on && !fl ? 1 : 0.1);
    igPop();
  }
  function stationDraw(S){
    var t = IS.t, near = null, nd = 9, x = S.x, y = S.y, z = S.z;
    if (HD && NEW3D){ hdModel('rs:station', x, y, z, 0, 1, '', 0); HDM.list[HDM.n - 1].ex = { on: !!IS.rescue && IS.rescue.st !== 'free' }; }
    else {
      igCube(x, y + 2.3, z - 0.7, 13.4, 4.6, 6.6, [0.72, 0.3, 0.22]); igCube(x, y + 4.75, z - 0.7, 14.2, 0.3, 7.2, [0.3, 0.32, 0.38]); igCube(x, y + 0.03, z + 7.6, 13.9, 0.06, 9.6, [0.55, 0.57, 0.6]);
      [-4.47, 0, 4.47].forEach(function(dx, n){ igCube(x + dx, y + 1.7, z + 2.65, 3.9, 3.1, 0.12, [0.92, 0.93, 0.95]); igCube(x + dx, y + 3.75, z + 2.7, 3.9, 0.7, 0.12, [[0.1, 0.32, 0.82], [0.84, 0.1, 0.1], [0.05, 0.55, 0.3]][n]); igLabel(x + dx, y + 3.75, z + 2.8, 0.8, 'p:' + ['🚓', '🚒', '🚑'][n], 'p', false, 1); });
    }
    IS.g.players.forEach(function(p){ var d = Math.hypot(p.x - x, p.z - (z + 5)); if (d < nd && p.local && !(p.ride >= 0 && RESCUE[rideOf(p)])){ nd = d; near = p; } });
    RS_FOLK.forEach(function(F, n){
      var fx = x + F.x, fz = z + F.z, yaw = 0, w = near && nd < 9; if (w) yaw = Math.atan2(near.x - fx, near.z - fz); F.yaw = F.yaw == null ? 0 : F.yaw + Math.atan2(Math.sin(yaw - F.yaw), Math.cos(yaw - F.yaw)) * Math.min(1, (IS.ddt || 0.016) * 4);
      if (HD && NEW3D && hdReady(F.m)){ hdModel(F.m, fx, rescueFloor(fx, fz), fz, F.yaw, 1, w && (t * 0.23 + n * 0.33) % 1 < 0.5 ? 'Victory' : 'Idle', t + n * 0.7, null, F.acc || null); return; }
      igCube(fx, y + 0.45, fz, 0.42, 0.8, 0.3, [0.14, 0.16, 0.25]); igCube(fx, y + 1.1, fz, 0.5, 0.6, 0.34, [[0.62, 0.78, 0.96], [0.86, 0.66, 0.3], [0.12, 0.5, 0.33]][n]); igSph(fx, y + 1.65, fz, 0.52, 0.52, 0.52, [0.98, 0.82, 0.68]); igCube(fx, y + 1.92, fz, 0.5, 0.16, 0.5, [[0.1, 0.12, 0.2], [1, 0.82, 0.12], [0.1, 0.4, 0.28]][n]);
    });
  }
  /* ---- a call ---- */
  function rescueSolo(){ return IS && IS.g ? IS.g.players.filter(function(p){ return p.local && p.ride >= 0 && RESCUE[rideOf(p)]; })[0] || null : null; }
  function rescueScene(){ return !!(IS && IS.rescue && IS.rescue.st === 'scene'); }
  /* A clear, flat bit of ground close to somewhere, with room for whatever has happened there. */
  function rescueSpot(x, z, rad, far){
    var I = ISLE, r, a, n, k, gx, gz, y, ok;
    for (r = 0; r < 22; r += 1.5){ n = r ? Math.ceil(r * 2.4) : 1; for (a = 0; a < n; a++){
      gx = x + Math.sin(a / n * 6.283) * r; gz = z + Math.cos(a / n * 6.283) * r; y = I.groundAt(gx, gz); if (y < 0.4 || I.blockedAt(IS.g, gx, gz, y)) continue; ok = !rescueClear(gx, gz) && !roomClear(gx, gz);
      for (k = 0; k < 8 && ok; k++){ var px = gx + Math.sin(k * 0.785) * rad, pz = gz + Math.cos(k * 0.785) * rad; if (I.groundAt(px, pz) !== y || I.blockedAt(IS.g, px, pz, y)) ok = false; }
      if (ok && I.spain && I.spain() && (I.onRoad(gx, gz, 2.5) || I.onRail(gx, gz, 3.5))) ok = false;
      if (ok && I.inRiver && I.inRiver(gx, gz)) ok = false;
      if (ok && far && (k = rescueCan(far, gx, gz)) == null) ok = false;
      if (ok) return { x: gx, z: gz, y: y };
    } }
    return null;
  }
  function rescueYard(x, z){ var S = IS.station; return !!S && Math.abs(x - S.x) < 8.6 && z > S.z - 5 && z < S.z + 13; }
  /* Everywhere something as wide as a car can drive to from here: the ground in 3 m squares, spreading out from where it stands. Each square keeps how many squares away it is. */
  function rescueReach(x, z){
    var I = ISLE, g = IS.g, D = {}, Q = [], i, k, c, a, b, n, key, y0, y1, X = Math.round(x / 3), Z = Math.round(z / 3), lim = 46;
    if (rescueYard(x, z)) Z = Math.round((IS.station.z + 16) / 3);      /* out of the garage first */
    function free(a, b){ var gx = a * 3, gz = b * 3, y = I.groundAt(gx, gz), j; if (y < 0.4 || rescueYard(gx, gz)) return false; for (j = 0; j < 5; j++) if (I.blockedAt(g, gx + [0, 1, -1, 0, 0][j], gz + [0, 0, 0, 1, -1][j], y)) return false; return true; }
    for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) if (free(X + a, Z + b)){ D[(X + a) + ',' + (Z + b)] = 0; Q.push([X + a, Z + b]); }
    for (i = 0; i < Q.length; i++){ c = Q[i]; n = D[c[0] + ',' + c[1]]; y0 = I.groundAt(c[0] * 3, c[1] * 3); for (k = 0; k < 4; k++){ a = c[0] + [1, -1, 0, 0][k]; b = c[1] + [0, 0, 1, -1][k]; key = a + ',' + b; if (D[key] != null || Math.abs(a - X) > lim || Math.abs(b - Z) > lim || !free(a, b)) continue; y1 = I.groundAt(a * 3, b * 3); if (Math.abs(y1 - y0) > 1.3) continue; D[key] = n + 1; Q.push([a, b]); } }
    return D;
  }
  function rescueCan(D, x, z){ var a, b, X = Math.round(x / 3), Z = Math.round(z / 3), best = null, v; for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++){ v = D[(X + a) + ',' + (Z + b)]; if (v != null && (best == null || v < best)) best = v; } return best; }
  /* The way to go: the next few squares towards the call, round houses and water. Straight there when it is close. */
  function rescueWay(R, n){
    var T = R.tgt, p = R.p, L = [], x, z, v, k, d, b, a, c, q; if (!T) return L;
    if (R.farOf !== T){ R.farOf = T; R.far = rescueReach(T.x, T.z); R.way = null; }
    if (R.way && (R.wayT || 0) > IS.t) return R.way; R.wayT = IS.t + 0.2; x = Math.round(p.x / 3); z = Math.round(p.z / 3); b = null; d = 1e9;
    for (k = 1; k < 5 && !b; k++) for (a = -k; a <= k; a++) for (c = -k; c <= k; c++){ v = R.far[(x + a) + ',' + (z + c)]; if (v != null && v + Math.hypot(a, c) * 1.6 < d){ d = v + Math.hypot(a, c) * 1.6; b = [x + a, z + c, v]; } }
    for (k = 0; b && k < (n || 16); k++){ L.push([b[0] * 3, b[1] * 3]); if (b[2] <= 1) break; q = null; for (a = -1; a <= 1; a++) for (c = -1; c <= 1; c++){ v = R.far[(b[0] + a) + ',' + (b[1] + c)]; if (v == null || v >= b[2] || (a && c && (R.far[(b[0] + a) + ',' + b[1]] == null || R.far[b[0] + ',' + (b[1] + c)] == null))) continue; if (!q || v < q[2]) q = [b[0] + a, b[1] + c, v]; } b = q; }
    if (L.length < (n || 16)) L.push([T.x, T.z]); R.way = L; return L;
  }
  function rescueAim(R){ if (rescueYard(R.p.x, R.p.z) && R.p.z > IS.station.z + 2) return { x: R.p.x, z: IS.station.z + 20 }; var T = R.fox && !R.fox.run ? R.fox : R.tgt, p = R.p, W = rescueWay(R), i; if (Math.hypot(T.x - p.x, T.z - p.z) < 13) return T; for (i = 0; i < W.length; i++) if (Math.hypot(W[i][0] - p.x, W[i][1] - p.z) > 9) return { x: W[i][0], z: W[i][1] }; return T; }
  function rescuePlace(p, lo, hi, from){
    var far = rescueReach(p.x, p.z);
    var o = from || p, L = [], i, s, S = IS.station, last = IS.rescueLast || [];
    try { L = mapPlaces('isle').filter(function(q){ return !q.friend && !/🚤|✈️|🚨|🛝|⛰️|⭐|🏊|🏗️/.test(q.icon); }); } catch (e) {}
    for (i = 0; i < 10; i++){ var an = Math.random() * 6.283, r0 = lo + Math.random() * (hi - lo); L.push({ x: o.x + Math.sin(an) * r0, z: o.z + Math.cos(an) * r0, name: '', far: true }); }
    L.forEach(function(q){ q.d = Math.hypot(q.x - o.x, q.z - o.z); q.o = (q.far ? 60 : 0) + (last.indexOf(q.name) >= 0 ? 40 : 0) + Math.random() * 30 + Math.max(0, lo - q.d) * 5 + Math.max(0, q.d - hi) * 2; });
    L.sort(function(a, b){ return a.o - b.o; });
    for (i = 0; i < L.length; i++){ if (Math.abs(L[i].x) > 126 && Math.abs(o.x) < 126 || Math.abs(L[i].z) > 126 && Math.abs(o.z) < 126) continue; s = rescueSpot(L[i].x, L[i].z, 2.6, far); if (!s || Math.hypot(s.x - o.x, s.z - o.z) < lo * 0.7 || (S && Math.abs(s.x - S.x) < 13 && Math.abs(s.z - S.z) < 20)) continue; s.name = L[i].name; IS.rescueLast = [s.name].concat(last).slice(0, 4); return s; }
    return null;
  }
  function rescueQ(p, i, bad){
    var q = null, k, w; for (k = 0; k < 8; k++){ q = mineQ(p, i); if (!bad || q.show !== bad) break; } w = q.all && q.all.length ? q.all.slice() : [q.wrong]; w = w.sort(function(){ return Math.random() - 0.5; }).slice(0, 2);
    q.opts = [q.right].concat(w).sort(function(){ return Math.random() - 0.5; }); q.gone = {}; return q;
  }
  function rescueCall(R){
    var k = R.k, T = rescuePlace(R.p, 34, 95); R.call = 0;
    if (!T) return;
    R.st = 'go'; R.t = 0; R.tgt = T; R.got = 0; R.slips = 0; R.fx = null; R.q = null; R.need = k === 'amb' ? qv(2, 2, 3) : k === 'fire' ? qv(2, 3, 4) : qv(2, 3, 3); R.face = 0; R.hop = 0; R.moved = 0;
    if (k === 'pol'){ R.fox = { x: T.x, z: T.z, y: T.y, yaw: 0, run: 0 }; }
    if (HD && HD.meadow) HD.meadow.cx = 1e9;      /* no long grass in front of it */
    rescueSiren(k); isleToast({ fire: '🔥 Fire! Follow the arrow!', amb: '🤕 Somebody’s hurt! Follow the arrow!', pol: '🦊 That fox took the gems! Catch him!' }[k], 3.4);
    speakOk({ fire: 'Fire! Fire! Follow the arrow!', amb: 'Somebody is hurt! Follow the arrow!', pol: 'That cheeky fox took the gems! Catch him!' }[k], 'guide'); rescuePaint();
  }
  function rescueArrive(R){
    var p = R.p; R.st = 'scene'; R.t = 0; R.q = rescueQ(p, R.got); R.lock = 0; p.vx = p.vz = 0; p.ctl.mx = p.ctl.mz = 0; R.face = Math.atan2(p.x - R.tgt.x, p.z - R.tgt.z); if (R.fox){ R.fox.run = 0; R.fox.yaw = R.face; } R.side = rescueSide(R);
    isleSfx('pop'); rescuePaint(); speakAs(spoken(R.q.say), 'guide');
  }
  function rescueAnswer(i){
    var R = IS.rescue, q = R && R.q, v; if (!R || R.st !== 'scene' || !q || R.lock > 0 || q.gone[i]) return; v = q.opts[i];
    if (v !== q.right){ q.gone[i] = 1; R.slips++; R.bad = IS.t; isleSfx('no'); isleShake(); if (R.k === 'pol') isleSfx('', [[700, 950, 0.09, 'square', 0.03], [800, 1050, 0.09, 'square', 0.03, 0.12], [900, 1150, 0.12, 'square', 0.03, 0.24]]); rescuePaint(); return; }
    R.got++; R.lock = R.k === 'fire' ? 1.7 : 1.3; R.fx = { t: IS.t, n: R.got - 1 }; q.yes = i; mission(R.p, q.word ? 'write' : 'sums'); rescuePaint();
    if (R.k === 'fire') isleSfx('', [[900, 300, 0.9, 'sawtooth', 0.02], [2400, 1200, 0.9, 'triangle', 0.016], [1500, 700, 0.8, 'square', 0.008, 0.1]]); else isleSfx('yes');
    isleSfx('', [[660, 880, 0.1, 'triangle', 0.07, 0.15], [880, 1320, 0.16, 'triangle', 0.07, 0.24]]);
    if (R.k === 'pol'){ islePuff(R.fox.x, R.fox.y + 0.8, R.fox.z, 14, [0.3, 0.9, 1], 3, 0.9, 0.14); isleSfx('gem'); }
  }
  function rescueNext(R){
    var last = R.q && R.q.show;
    if (R.got >= R.need){ if (R.k === 'amb'){ rescueHome(R); return; } rescueWin(R); return; }
    if (R.k === 'pol'){      /* he's off again */
      var T = rescuePlace(R.p, 20, 46, R.fox); if (!T){ rescueWin(R); return; }
      R.st = 'go'; R.t = 0; R.tgt = T; R.fox.run = 1; R.q = null; isleToast('🦊 He’s off again!', 2); rescueSiren('pol'); rescuePaint(); return;
    }
    R.q = rescueQ(R.p, R.got, last); rescuePaint(); speakAs(spoken(R.q.say), 'guide');
  }
  function rescueHome(R){ var S = IS.station, H = rescueBay('amb'); if (!S){ rescueWin(R); return; } islePuff(R.tgt.x, R.tgt.y + 1, R.tgt.z, 18, [0.6, 1, 0.75], 3, 0.8, 0.14); R.st = 'home'; R.t = 0; R.q = null; R.tgt = { x: H.x, z: S.z + 16, y: S.y, name: '', bay: true }; isleToast('🚑 Now drive them to the station!', 3); speakOk('Well done! Now drive them to the station!', 'guide'); rescueSiren('amb'); rescuePaint(); }
  function rescueWin(R){
    var c = 12 + R.need * 4 + Math.max(0, 6 - R.slips * 2), x = R.fox ? R.fox.x : R.tgt.x, z = R.fox ? R.fox.z : R.tgt.z;
    R.st = 'won'; R.t = 0; R.q = null; R.n = (R.n || 0) + 1; IS.rescues = (IS.rescues || 0) + 1; earn(R.p, c, 30, RESCUE[R.k].icon + ' Rescue'); growTask(R.p, R.k); growTask(R.p, 'rescue'); jingle(true); isleSfx('boom'); isleConfetti(x, R.tgt.y + 2.4, z, 90); IS.cheer[R.p.id] = IS.t + 2;
    isleToast({ fire: '🚒 Fire out!', amb: '🚑 All better!', pol: '🚓 Caught him! The gems are safe!' }[R.k] + ' +' + coinsFor(c) + ' 🪙', 3.6);
    speakOk({ fire: 'The fire is out! You saved the day!', amb: 'All better! Thank you so much!', pol: 'You caught the fox! The gems are safe!' }[R.k], 'guide'); rescuePaint();
  }
  function rescueDrop(){ var R = IS.rescue; if (!R) return; R.st = 'free'; R.call = 0; R.tgt = null; R.fox = null; R.q = null; isleSfx('pop'); rescuePaint(); }
  function rescueStop(){ IS.rescue = null; rescuePaint(); }
  function rescueSiren(k){
    var L = [], i; if ((IS.sirenT || 0) > IS.t) return; IS.sirenT = IS.t + 1.5;
    if (k === 'pol') for (i = 0; i < 3; i++) L.push([620, 1240, 0.32, 'triangle', 0.05, i * 0.62], [1240, 620, 0.3, 'triangle', 0.05, i * 0.62 + 0.31]);
    else if (k === 'fire'){ for (i = 0; i < 3; i++) L.push([587, 587, 0.27, 'square', 0.022, i * 0.58], [440, 440, 0.27, 'square', 0.022, i * 0.58 + 0.29]); L.push([185, 180, 0.7, 'sawtooth', 0.03, 1.75], [233, 228, 0.7, 'sawtooth', 0.026, 1.75]); }
    else for (i = 0; i < 6; i++) L.push([i % 2 ? 660 : 880, i % 2 ? 660 : 880, 0.2, 'triangle', 0.055, i * 0.22]);
    isleSfx('', L);
  }
  function rescueStep(dt){
    var R = IS.rescue, p, d, t = IS.t, drv = rescueSolo(), root = $('isle'), F, T, a, el;
    rescueTidy();
    if ((drv ? drv.id + rideOf(drv) : '') !== (IS.drvOn || '')){ IS.drvOn = drv ? drv.id + rideOf(drv) : ''; if (root) root.classList.toggle('driving', !!drv); IS.g.players.forEach(function(q, n){ var bt = $('isle-jump' + n), sp = bt && bt.querySelector('span'); if (sp) sp.textContent = q.local && isCar(rideOf(q)) ? 'Turbo' : q.local && RESCUE[rideOf(q)] ? 'Siren' : 'Jump'; }); }
    if (drv && isCar(rideOf(drv))){ if (R) rescueStop(); rescueFollow(drv, dt); carStep(drv, dt); return; } if (IS.crace) carStep(null, dt);
    if (!drv){ if (R) rescueStop(); return; }
    if (R && (R.p.ride < 0 || rideOf(R.p) !== R.k)) R = null;
    if (!R){ R = IS.rescue = { p: drv, k: rideOf(drv), st: 'free', t: 0, call: t + 1.8, n: 0 }; rescuePaint(); }
    p = R.p; rescueFollow(p, dt); R.t += dt; if (R.lock > 0){ R.lock -= dt; if (R.lock <= 0 && R.st === 'scene') rescueNext(R); }
    if (R.st === 'free'){ if (R.call && t > R.call && !IS.chat && !IS.shopUI && !IS.mapUI) rescueCall(R); return; }
    if (R.st === 'won'){ if (R.t > 4){ R.st = 'free'; R.tgt = null; R.fox = null; R.call = t + 1.5; rescuePaint(); } return; }
    F = R.fox; T = F || R.tgt; if (!T){ rescueDrop(); return; }
    if (F && F.run){      /* the fox runs to the next place, quickly at first */
      a = Math.atan2(R.tgt.x - F.x, R.tgt.z - F.z); d = Math.hypot(R.tgt.x - F.x, R.tgt.z - F.z); if (d < 0.6) F.run = 0; else { var v = Math.min(d, (R.t < 1.6 ? 17 : 10.5) * dt); F.x += Math.sin(a) * v; F.z += Math.cos(a) * v; F.yaw = a; F.y = Math.max(0.2, ISLE.groundAt(F.x, F.z)); }
    } else if (F && R.st === 'go') F.yaw = Math.atan2(p.x - F.x, p.z - F.z);
    d = Math.hypot(T.x - p.x, T.z - p.z);
    if (R.st === 'go' && d < RESCUE[R.k].reach && !(F && F.run && R.t < 1.4) && !IS.mapUI && !IS.shopUI) rescueArrive(R);
    else if (R.st === 'home' && d < 7.5) rescueWin(R);
    if (R.st === 'go' || R.st === 'home'){ el = $('rescue-m'); if (el && (R.tick || 0) < t){ R.tick = t + 0.15; el.textContent = Math.round(d) + ' m'; } el = $('rescue-arr'); if (el){ var cy = IS.yaw || 0, AM = rescueAim(R), ux = AM.x - p.x, uz = AM.z - p.z; el.style.transform = 'rotate(' + Math.round(-Math.atan2(-ux * Math.sin(cy) - uz * Math.cos(cy), ux * Math.cos(cy) - uz * Math.sin(cy)) * 57.3) + 'deg)'; } }
  }
  /* Well and truly stuck (three goes at backing out in the same place): a puff of dust, and they are on the clear ground just ahead. */
  function rescueJam(p){
    var J = IS.jams || (IS.jams = {}), q = J[p.id], R = IS.rescue, W, s, i; if (!q || Math.hypot(q.x - p.x, q.z - p.z) > 3 || IS.t - q.t > 9){ J[p.id] = { x: p.x, z: p.z, n: 1, t: IS.t }; return; }
    q.t = IS.t; if (++q.n < 3) return; delete J[p.id]; W = R && R.p === p && R.tgt && !rescueYard(p.x, p.z) ? rescueWay(R).slice(1, 6) : [];
    if (rescueYard(p.x, p.z)) W = [[p.x, IS.station.z + 17]];
    for (i = 0; i < 24; i++) W.push([p.x + Math.sin(i * 0.785 + p.yaw) * (4 + Math.floor(i / 8) * 3), p.z + Math.cos(i * 0.785 + p.yaw) * (4 + Math.floor(i / 8) * 3)]);
    for (i = 0; i < W.length; i++){ s = ISLE.groundAt(W[i][0], W[i][1]); if (s < 0.4 || ISLE.blockedAt(IS.g, W[i][0], W[i][1], s)) continue; for (var a = 0; a < 8; a++) if (!ISLE.bigHit(IS.g, W[i][0], W[i][1], s, p.yaw + a * 0.785, ISLE.BIGS[rideOf(p)])){ islePuff(p.x, p.y + 1, p.z, 14, [0.85, 0.8, 0.7], 3, 0.5, 0.2); p.x = W[i][0]; p.z = W[i][1]; p.y = s; p.yaw += a * 0.785; p.vx = p.vz = 0; islePuff(p.x, p.y + 1, p.z, 14, [0.85, 0.8, 0.7], 3, 0.5, 0.2); return; } }
  }
  /* Driving: when they push forward the camera swings gently round behind (unless they are looking about with a finger). */
  function rescueFollow(p, dt){
    var c = p.ctl, m = Math.hypot(c.mx, c.mz), y = IS.yaw || 0, f, d; if (m < 0.2 || (p.speed || 0) < 2.5 || rescueScene() || IS.t < (IS.lookT || 0)) return;
    f = (-c.mx * Math.sin(y) - c.mz * Math.cos(y)) / m; if (f <= 0) return; d = p.yaw + Math.PI - y; d = Math.atan2(Math.sin(d), Math.cos(d)); IS.yaw = y + d * Math.min(1, dt * 1.5 * f);
  }
  /* ---- on the screen: where to go, or the question ---- */
  function rescuePaint(){
    var R = IS && IS.rescue, root = $('isle'), el = $('isle-rescue'), kids = [], q;
    if (!root) return; root.classList.toggle('rescuing', !!(R && R.st === 'scene'));
    if (!R){ if (el) el.remove(); return; }
    if (!el){ el = h('div', { class: 'irs', id: 'isle-rescue' }); el.addEventListener('pointerdown', function(ev){ var b = ev.target.closest && ev.target.closest('[data-r]'), v; if (!b) return; ev.preventDefault(); ev.stopPropagation(); v = b.getAttribute('data-r'); if (v === 'drop') rescueDrop(); else if (v === 'call'){ if (IS.rescue) rescueCall(IS.rescue); } else rescueAnswer(+v); }); root.appendChild(el); }
    el.textContent = '';
    if (R.st === 'go' || R.st === 'home') kids.push(h('div', { class: 'irp' }, h('span', { class: 'iri', text: R.st === 'home' ? '🏥' : { fire: '🔥', amb: '🤕', pol: '🦊' }[R.k] }), h('i', { class: 'ira', id: 'rescue-arr', 'aria-hidden': 'true', text: '➤' }), h('b', { id: 'rescue-m', text: '' }), h('button', { type: 'button', class: 'irx', id: 'rescue-drop', 'data-r': 'drop', 'aria-label': 'Just drive about', text: '×' })));
    else if (R.st === 'free' && !R.call) kids.push(h('button', { type: 'button', class: 'irc', id: 'rescue-call', 'data-r': 'call', text: '📻 Next call!' }));
    else if (R.st === 'scene' && R.q){ q = R.q;
      kids.push(h('div', { class: 'imh' }, h('button', { type: 'button', class: 'imx', 'data-r': 'drop', 'aria-label': 'Leave', text: '×' }), h('span', { class: 'imd', 'aria-label': R.got + ' of ' + R.need }, Array.apply(null, Array(R.need)).map(function(_, k){ return h('i', { class: k < R.got ? 'r' : k === R.got ? 'now' : '' }); }), h('b', { text: { fire: '💧', amb: '🩹', pol: '💎' }[R.k] })), h('span', { class: 'irw' })));
      kids.push(h('p', { class: 'imq' + (String(q.show).length > 18 ? ' long' : ''), id: 'rescue-q' }, q.pic ? h('span', { class: 'impic', text: q.pic }) : null, h('span', { text: q.yes != null ? mineAnswer(q) : q.show }), q.yes != null ? h('span', { class: 'irt', text: '✅' }) : earBtn(q)));
      kids.push(h('div', { class: 'ims three' }, q.opts.map(function(o, k){ return h('button', { type: 'button', id: 'rescue-' + k, 'data-r': String(k), disabled: !!q.gone[k], class: q.gone[k] ? 'no' : '', 'aria-pressed': String(q.yes === k) }, h('b', { text: o })); })));
    }
    add(el, kids);
  }
  /* ---- the picture ---- */
  function rsFlame(x, y, z, s, n){
    var t = IS.t, k, a, w, r, hh, px, pz, q; if (s < 0.03) return;
    /* tongues of flame: round at the foot, a point that licks about, orange outside and yellow within */
    for (k = 0; k < 7; k++){
      a = k * 1.047 + n; w = 1 + Math.sin(t * 9 + k * 2.3 + n) * 0.14; r = k === 6 ? 0 : 0.46 * s; hh = s * (k === 6 ? 2.1 : 0.95 + (k % 3) * 0.3) * (1 + Math.sin(t * 12 + k * 1.7 + n) * 0.2); px = x + Math.sin(a) * r; pz = z + Math.cos(a) * r;
      for (q = 0; q < 2; q++){ var sz = (q ? 0.36 : 0.62) * s * w, hq = hh * (q ? 0.62 : 1), c = q ? [1, 0.78, 0.16] : k % 2 ? [1, 0.34, 0.03] : [1, 0.46, 0.04], gl = q ? 0.55 : 0.36; if (q){ px += Math.sin(IS.yaw || 0) * 0.16 * s; pz += Math.cos(IS.yaw || 0) * 0.16 * s; } igPush(); igT(px, y + sz * 0.3, pz); igSph(0, 0, 0, sz, sz, sz, c, gl); igRZ(Math.sin(t * 7 + k * 1.9 + n) * 0.16); igRX(Math.cos(t * 6 + k * 2.7) * 0.12); igCone(0, hq / 2 + sz * 0.06, 0, sz * 0.98, hq, sz * 0.98, c, gl); igPop(); }
    }
    for (k = 0; k < 6; k++){ var u = (t * 0.9 + k / 6 + n * 0.3) % 1; igSph(x + Math.sin(k * 2.1 + t * 2) * 0.5 * s, y + s * (0.8 + u * 2.8), z + Math.cos(k * 2.6 + t) * 0.5 * s, 0.1 * (1 - u), 0.1 * (1 - u), 0.1 * (1 - u), [1, 0.62, 0.1], 0.9); }
  }
  function rsSmoke(x, y, z, s, c){ var t = IS.t, k, u; for (k = 0; k < 18; k++){ u = (t * 0.085 + k / 18) % 1; var r = (0.8 + u * 3.4) * s; igSph(x + Math.sin(k * 2.2 + t * 0.4) * (0.3 + u * 1.6), y + u * 17, z + Math.cos(k * 1.7 + t * 0.3) * (0.3 + u * 1.2), r, r * 0.86, r, c || [0.25 + u * 0.3, 0.25 + u * 0.3, 0.28 + u * 0.3], 0.1, 0.62 * (1 - u) * Math.min(1, u * 9)); } }
  function rsSpots(R){ var c = Math.cos(R.face), s = Math.sin(R.face), T = R.tgt; return [[-1.25, 0, 1.45], [1.25, 0, 1.45], [0, 2.75, 0], [0, 0, 1.75]].map(function(q){ return [T.x + q[0] * c + q[2] * s, T.y + q[1], T.z - q[0] * s + q[2] * c]; }); }
  function rsLen(name, anim){ var M = HD && HD.models[name], c = M && M.clips.filter(function(q){ return q.name === anim; })[0]; return c ? c.duration : 1; }
  function rescueDraw(fx, fz){
    var S = IS.station, R = IS.rescue, t = IS.t, T, p, k, a, d, u, i, w = [0.5, 0.34, 0.2], F, e;
    carsDraw(fx, fz); if (S && Math.abs(S.x - fx) < 100 && Math.abs(S.z - fz) < 100) stationDraw(S);
    if (!R || !R.tgt || R.st === 'free') return;
    T = R.tgt; p = R.p; F = R.fox; d = Math.hypot((F || T).x - p.x, (F || T).z - p.z);
    /* the big arrow over the roof, and a beam of light on the spot */
    if (R.st === 'go' || R.st === 'home'){
      e = rescueAim(R); a = Math.atan2(e.x - p.x, e.z - p.z); (R.way || []).forEach(function(q, n){ if (n < 1) return; k = 0.34 + 0.1 * Math.sin(t * 6 - n * 0.9); igSph(q[0], Math.max(ISLE.groundAt(q[0], q[1]), 0.4) + 0.45, q[1], k, k, k, [1, 0.8, 0.2], 0.9); });      /* golden lights along the way */
      var yw = IG.yawNow || 0, yc = [1, 0.74, 0.06]; igPush(); igT(p.x, p.y + RESCUE[R.k].top + 1.15 + Math.sin(t * 4) * 0.08, p.z); igRY(yw); igRX(0.85); igRY(a - yw); igCube(0, 0, -0.34, 0.34, 0.16, 1.05, yc, 0.4); [-1, 1].forEach(function(s){ igPush(); igT(s * 0.3, 0, 0.3); igRY(-s * 0.76); igCube(0, 0, 0, 0.32, 0.16, 1.06, yc, 0.4); igPop(); }); igPop();      /* tipped towards the camera, so it always reads as an arrow */
      u = Math.max(0, Math.min(1, (d - 7) / 9)) * 0.3; if (u > 0.01) igCube((F || T).x, T.y + 13, (F || T).z, 1.5, 26, 1.5, R.k === 'fire' ? [1, 0.5, 0.15] : R.k === 'amb' ? [0.4, 1, 0.6] : [0.5, 0.75, 1], 1, u, true);
      for (k = 0; k < 10; k++){ var an = k / 10 * 6.283 + t; igSph((F || T).x + Math.cos(an) * 2.6, T.y + 0.25, (F || T).z + Math.sin(an) * 2.6, 0.24, 0.24, 0.24, [1, 0.85, 0.3], 1); }
    }
    if (Math.abs((F || T).x - fx) > 80 || Math.abs((F || T).z - fz) > 80) return;
    if (R.k === 'fire'){
      /* a wooden hut, its flames, and the water */
      igPush(); igT(T.x, T.y, T.z); igRY(R.face); var ch = R.st === 'won' ? 0.75 : 0.55; igCube(0, 1.15, 0, 2.7, 2.3, 2.3, [w[0] * ch, w[1] * ch, w[2] * ch]); for (k = 0; k < 5; k++) igCube(0, 0.3 + k * 0.46, 0, 2.76, 0.05, 2.36, [0.14, 0.1, 0.08]); [-1, 1].forEach(function(s){ igPush(); igT(s * 0.78, 2.62, 0); igRZ(-s * 0.62); igCube(0, 0, 0, 1.95, 0.16, 2.7, [0.42, 0.16, 0.12]); igPop(); }); igCube(0, 0.85, 1.17, 0.9, 1.7, 0.06, [0.2, 0.13, 0.09]); igPop();
      e = rsSpots(R); for (i = 0; i < R.need; i++){ u = i < R.got ? 0 : 1; if (R.fx && i === R.fx.n && R.st === 'scene') u = Math.max(0, 1 - Math.max(0, t - R.fx.t - 0.45) / 0.85); u *= 1 + Math.min(0.7, R.slips * 0.16) + (R.bad && t - R.bad < 0.7 ? Math.sin((t - R.bad) / 0.7 * 3.14) * 0.6 : 0); rsFlame(e[i][0], e[i][1], e[i][2], (i === 2 ? 1.25 : 1.05) * u, i * 1.3); }
      if (R.st !== 'won') rsSmoke(T.x, T.y + 2.8, T.z, 1); else rsSmoke(T.x, T.y + 2.6, T.z, 0.45, [0.92, 0.95, 1]);
      if (R.st === 'scene' && R.fx && t - R.fx.t < 1.45){
        var G = RESCUE.fire.gun, gy2 = Math.sin(p.yaw), gc = Math.cos(p.yaw), ox = p.x + G[2] * gy2, oz = p.z + G[2] * gc, q = e[R.fx.n], lx = q[0] - ox, lz = q[2] - oz, ln = Math.hypot(lx, lz) || 1; ox += lx / ln * 0.95; oz += lz / ln * 0.95; var oy = p.y + G[1] + 0.2, run = Math.min(1, (t - R.fx.t) / 0.4);
        for (k = 0; k < 30; k++){ u = (k / 30 + t * 2.2) % 1; if (u > run) continue; var sz = 0.14 + u * 0.3; igSph(ox + (q[0] - ox) * u + Math.sin(k * 7 + t * 20) * 0.1 * u, oy + (q[1] + 0.5 - oy) * u + Math.sin(u * Math.PI) * 1.7, oz + (q[2] - oz) * u + Math.cos(k * 5 + t * 17) * 0.1 * u, sz, sz, sz, k % 3 ? [0.55, 0.85, 1] : [0.92, 0.98, 1], 0.5); }
        if (run >= 1) for (k = 0; k < 8; k++){ u = (t * 1.5 + k / 8) % 1; igSph(q[0] + Math.sin(k * 2.4) * u * 1.3, q[1] + 0.3 + u * 1.9, q[2] + Math.cos(k * 2.4) * u * 1.3, 0.3 + u * 0.9, 0.3 + u * 0.9, 0.3 + u * 0.9, [0.95, 0.98, 1], 0.4, 0.6 * (1 - u)); }
      }
      a = R.face + 1.15; rsFolk('rs_man', T.x + Math.sin(a) * 3.4, T.y, T.z + Math.cos(a) * 3.4, Math.atan2(p.x - T.x, p.z - T.z), R.st === 'won' ? 'Victory' : 'Idle', [0.4, 0.72, 0.45]);
    } else if (R.k === 'amb'){
      if (R.st === 'home') return;
      var won = R.st === 'won', hx = won ? S.x + 6.9 : T.x, hz = won ? S.z + 13.6 : T.z, hy = won ? S.y : T.y, face = won ? 0 : Math.atan2(p.x - T.x, p.z - T.z);
      if (won) rsFolk('rs_hurt', hx, hy, hz, 0, 'Victory', [1, 0.62, 0.2]);
      else {
        rsFolk('rs_hurt', hx, hy, hz, face, 'SitDown', [1, 0.62, 0.2], true);
        for (k = 0; k < 4; k++){ a = t * 2.6 + k * 1.571; igPush(); igT(hx + Math.cos(a) * 0.5, hy + 1.72 + Math.sin(t * 5 + k) * 0.05, hz + Math.sin(a) * 0.5); igRY(t * 4); igRZ(0.785); igCube(0, 0, 0, 0.17, 0.17, 0.05, [1, 0.86, 0.2], 0.9); igPop(); }
        /* the first-aid box, and a plaster and a bandage as they go on */
        igPush(); igT(hx, hy, hz); igRY(face); igCube(1.05, 0.26, 0.45, 0.72, 0.5, 0.4, [0.08, 0.56, 0.32]); igCube(1.05, 0.28, 0.66, 0.1, 0.3, 0.03, [1, 1, 1]); igCube(1.05, 0.28, 0.66, 0.3, 0.1, 0.03, [1, 1, 1]); igCube(1.05, 0.55, 0.45, 0.26, 0.06, 0.08, [0.9, 0.9, 0.9]);
        for (i = 0; i < R.got; i++){ u = R.fx && R.fx.n === i ? Math.min(1, (t - R.fx.t) / 0.5) : 1; var bx = [[-0.14, 0.3, 0.52], [0.05, 1.13, 0.33], [0.15, 0.3, 0.52]][i]; igPush(); igT(1.05 + (bx[0] - 1.05) * u, 0.5 + (bx[1] - 0.5) * u + Math.sin(u * 3.14) * 0.9, 0.45 + (bx[2] - 0.45) * u); if (i === 1) igRZ(0.5); igCube(0, 0, 0, i === 1 ? 0.3 : 0.24, i === 1 ? 0.1 : 0.16, i === 1 ? 0.04 : 0.24, i === 1 ? [1, 0.78, 0.62] : [1, 1, 1], 0.25); igPop(); }
        igPop();
      }
    } else if (F){
      var run2 = F.run && R.st === 'go', caught = R.st === 'won', by = F.y + (caught ? 0 : R.bad && t - R.bad < 0.9 ? Math.abs(Math.sin(t * 14)) * 0.25 : 0);
      if (HD && NEW3D && hdReady('Fox')) hdModel('Fox', F.x, by, F.z, F.yaw, 1.75, run2 ? 'Gallop' : caught ? 'Idle_2_HeadLow' : 'Idle', t * (run2 ? 1.25 : 1)); else { igRound(F.x, by + 0.5, F.z, 0.5, 0.45, 1, [0.95, 0.5, 0.15]); igSph(F.x + Math.sin(F.yaw) * 0.6, by + 0.75, F.z + Math.cos(F.yaw) * 0.6, 0.45, 0.4, 0.45, [0.97, 0.55, 0.2]); }
      igPush(); igT(F.x, by, F.z); igRY(F.yaw); if (caught) igT(1.3, -0.85, 0.5); igSph(0, 1.36, -0.12, 0.72, 0.66, 0.66, [0.62, 0.45, 0.26]); igSph(0, 1.72, -0.12, 0.26, 0.2, 0.26, [0.5, 0.35, 0.2]); igCube(0, 1.64, -0.12, 0.3, 0.07, 0.3, [0.85, 0.2, 0.2]); [[0.25, 1.6, 0.05, [0.2, 0.85, 1]], [-0.2, 1.62, -0.3, [1, 0.35, 0.7]], [0.05, 1.66, 0.16, [0.4, 1, 0.5]]].forEach(function(q2, n){ if (R.got <= n || caught) igSph(q2[0], q2[1], q2[2], 0.17, 0.17, 0.17, q2[3], 0.7); }); igPop();
      if (run2) islePuff(F.x, F.y + 0.15, F.z, 1, [0.8, 0.75, 0.65], 0.8, 0.25, 0.12);
      if (caught) for (k = 0; k < 6; k++){ u = (R.t * 0.6 + k / 6) % 1; igSph(F.x + (p.x - F.x) * u, F.y + 0.8 + Math.sin(u * 3.14) * 2.2, F.z + (p.z - F.z) * u, 0.24, 0.24, 0.24, [[0.2, 0.85, 1], [1, 0.35, 0.7], [0.4, 1, 0.5]][k % 3], 0.8); }
    }
  }
  function rsFolk(m, x, y, z, yaw, anim, c, still){
    if (HD && NEW3D && hdReady(m)){ hdModel(m, x, y, z, yaw, 1, anim, still ? rsLen(m, anim) * 0.985 : IS.t); return; }
    igPush(); igT(x, y - (still ? 0.3 : 0), z); igRY(yaw); igCube(0, 0.42, still ? 0.3 : 0, 0.42, 0.7, 0.3, [0.25, 0.3, 0.5]); igCube(0, 1.05, 0, 0.5, 0.6, 0.34, c); igSph(0, 1.6, 0, 0.52, 0.52, 0.52, [0.98, 0.82, 0.68]); if (anim === 'Victory'){ igCube(-0.36, 1.6, 0, 0.14, 0.6, 0.14, c); igCube(0.36, 1.6, 0, 0.14, 0.6, 0.14, c); } igPop();
  }
  /* During a question the camera stands behind the engine and looks past it at what has happened. */
  function rescueSide(R){      /* the side with nothing in the way: trees, walls, signs */
    var T = R.fox || R.tgt, p = R.p, F = R.k === 'fire', base = Math.atan2(p.x - T.x, p.z - T.z), L = F ? [0.42, -0.42, 0.75, -0.75, 1.1, -1.1, 1.6, -1.6] : [0.62, -0.62, 0.95, -0.95, 1.3, -1.3, 1.8, -1.8], best = L[0], bs = 1e9, d = (F ? 13.5 : 7.4) * (IG.w && IG.w < IG.h ? 1.9 : 1), tr = ISLE.decor().filter(function(o){ return o.t === 'pine' && !roomClear(o.x, o.z) && Math.abs(o.x - T.x) < 32 && Math.abs(o.z - T.z) < 32; });
    L.forEach(function(a, n){ var s = n * 0.4, k, x, z, u, cx = T.x + (p.x - T.x) * 0.25, cz = T.z + (p.z - T.z) * 0.25, ex = cx + Math.sin(base + a) * d, ez = cz + Math.cos(base + a) * d;
      for (k = 1; k <= 12; k++){ u = k / 12; x = T.x + (ex - T.x) * u; z = T.z + (ez - T.z) * u; if (ISLE.blockedAt(null, x, z, T.y + 0.3)) s += 2; tr.forEach(function(o){ if (Math.hypot(o.x - x, o.z - z) < 2.7) s += 2; }); }
      if (s < bs){ bs = s; best = a; } });
    return best;
  }
  function rescueCam(){
    var R = IS.rescue, T, p, dx, dz, d; if (R && R.k === 'amb' && R.st === 'won' && R.t < 3.6 && R.tgt && R.tgt.bay) return { x: IS.station.x + 4.6, z: IS.station.z + 14.5, y: 1, d: 11, yaw: 0.3, pitch: 0.24, up: 1.5 };      /* everyone in front of the station */
    if (!R || R.st !== 'scene' && !(R.st === 'won' && R.k !== 'amb' && R.t < 3.2) || !R.tgt) return null; T = R.fox || R.tgt; p = R.p; dx = p.x - T.x; dz = p.z - T.z; d = Math.hypot(dx, dz) || 1;
    return { x: T.x + dx * (R.k === 'fire' ? 0.3 : 0.22), z: T.z + dz * (R.k === 'fire' ? 0.3 : 0.22), y: T.y, d: R.k === 'fire' ? 13.5 : 7.4, yaw: R.face + (R.side || 0.5), pitch: R.k === 'fire' ? 0.3 : 0.26, up: R.k === 'fire' ? 1.5 : 0.9 };
  }
