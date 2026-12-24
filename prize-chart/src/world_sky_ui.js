  /* ---------- the sky (Adam, 24 Dec 2026: "you can't look up into sky – let's have planes flying and helicopters") ----------
     Slide a finger up the right side of the screen to look up; it eases back down when they run off. Up there: an airliner with white
     trails, a little plane towing a banner (a sum with its answer, a spelling or a new word, at the child's own level), a stunt plane
     looping with smoke, helicopters going about their business, and hot air balloons. They keep near whoever is playing on this iPad. */
  var HELI_KIND = { police: { c: [0.97, 0.97, 1], c2: [0.1, 0.25, 0.75], sq: [[1, 0.86, 0.1], [0.08, 0.3, 0.85]], light: [0.25, 0.5, 1] }, rescue: { c: [1, 0.84, 0.12], c2: [0.1, 0.5, 0.3], sq: [[0.1, 0.55, 0.3], [1, 0.92, 0.3]], light: [0.3, 0.55, 1] }, coast: { c: [0.92, 0.16, 0.14], c2: [0.98, 0.98, 1], sq: [[1, 1, 1], [0.92, 0.16, 0.14]], light: [1, 0.3, 0.2] } };
  function skyFocus(){ var p = IS.g.players.filter(function(q){ return q.local; })[0] || IS.g.players[0]; return p; }
  function skyInit(){
    var p = skyFocus(), i, S = { jets: [], tow: null, stunt: null, helis: [], balls: [], tip: 0, chop: 0 };
    for (i = 0; i < 2; i++) S.jets.push({ y: 74 + i * 13, s: -190 + i * 210, v: 19 + i * 4, a: Math.random() * 6.283, ox: 0, oz: 0, c: [[0.15, 0.35, 0.85], [0.9, 0.2, 0.25]][i] });
    S.tow = { a: Math.random() * 6.283, cx: p.x, cz: p.z, r: 46, y: 25, pts: [], text: '', n: 0, next: 0, c: [0.95, 0.25, 0.25] };
    S.stunt = { a: Math.random() * 6.283, cx: p.x + 30, cz: p.z - 40, r: 34, y: 34, loop: 0, wait: 8, c: [1, 0.72, 0.1], smoke: [] };
    ['police', 'rescue'].forEach(function(k, j){ S.helis.push({ k: k, x: p.x + 40 - j * 70, z: p.z - 40 + j * 20, y: 24 + j * 5, tx: p.x, tz: p.z, yaw: j * 2, tilt: 0, bank: 0, v: 0, wait: 0 }); });
    for (i = 0; i < 3; i++) S.balls.push({ x: p.x - 70 + i * 65, z: p.z - 60 + (i % 2) * 30, y: 30 + i * 8, ph: i * 2, c: [[[0.92, 0.2, 0.22], [1, 0.85, 0.2]], [[0.2, 0.5, 0.95], [1, 1, 1]], [[0.55, 0.3, 0.9], [1, 0.55, 0.75]]][i] });
    IS.sky = S;
  }
  /* What the banner says: something worth knowing, at their level. */
  function skyWords(p){
    var Y = yearOf(p), d = new Date(), a, b, k;
    if (IS.sky.tow.n % 4 === 0 && d.getMonth() === 11 && d.getDate() >= 18) return 'Merry Christmas ' + nameOf(p) + '!';
    if (IS.island === 'texas' && IS.sky.tow.n % 3 === 1){ k = cpick(TEX.words); return k[0] + ' = ' + k[1]; }
    if (IS.island === 'spain' && IS.sky.tow.n % 3 === 1 && LOLA.words){ k = cpick(LOLA.words); return k[0] + ' = ' + k[1]; }
    if (IS.sky.tow.n % 3 === 2) return cpick(Y >= 5 ? ['necessary', 'rhythm', 'separate', 'definitely', 'mischievous', 'environment', 'parliament', 'conscience', 'government', 'restaurant'] : Y === 2 ? ['because', 'beautiful', 'everybody', 'through', 'children', 'busy', 'people', 'sugar', 'water', 'Christmas'] : ['said', 'they', 'you', 'was', 'some', 'once', 'friend', 'school', 'come', 'here']);
    if (Y >= 5) return cpick([['½ = 0.5 = 50%'], ['¾ = 0.75 = 75%'], ['⅕ = 0.2 = 20%'], ['1 km = 1000 m'], ['12² = 144'], ['3³ = 27'], ['10% of 250 = 25'], ['0.1 = one tenth'], null, null, null].map(function(x){ return x ? x[0] : (a = rint(6, 12)) + ' × ' + (b = rint(6, 12)) + ' = ' + a * b; }));
    if (Y === 2 && p.kid !== 'effie'){ a = rint(2, 12); b = cpick([2, 5, 10, 3, 4]); return Math.random() < 0.6 ? a + ' × ' + b + ' = ' + a * b : a * b + ' ÷ ' + b + ' = ' + a; }
    a = rint(1, 9); return cpick([a + ' + ' + (10 - a) + ' = 10', '10 − ' + a + ' = ' + (10 - a), a + ' + ' + a + ' = ' + 2 * a, '2, 4, 6, 8, 10', '5, 10, 15, 20']);
  }
  function skyStep(dt){
    var S = IS.sky, p, t = IS.t, tall = txOn() ? 15 : 0, i, dx, dz, d, sp, H, T, L, want;
    if (!S){ skyInit(); S = IS.sky; }
    p = skyFocus();
    if (Math.hypot(p.x - S.tow.cx, p.z - S.tow.cz) > 95){ S.tow.cx = p.x; S.tow.cz = p.z; S.tow.pts = []; S.stunt.cx = p.x + 20; S.stunt.cz = p.z - 30; S.stunt.smoke = []; S.balls.forEach(function(B, j){ B.x = p.x - 70 + j * 60; B.z = p.z - 65 + (j % 2) * 30; }); }      /* they've jumped to another part of the map: the sky comes too */
    S.jets.forEach(function(J){ J.s += J.v * dt; if (J.s > 230){ J.s = -230; J.a = Math.random() * 6.283; J.ox = p.x + (Math.random() - 0.5) * 60; J.oz = p.z + (Math.random() - 0.5) * 60; } if (!J.ox){ J.ox = p.x; J.oz = p.z - 20; } });
    /* the banner plane: wide circles, always round near where they are */
    T = S.tow; T.cx += Math.max(-9, Math.min(9, p.x - T.cx)) * dt * 0.35; T.cz += Math.max(-9, Math.min(9, p.z - T.cz)) * dt * 0.35; T.a += dt * 11 / T.r;
    if (t > T.next){ T.next = t + 26; T.text = skyWords(p); T.n++; T.dirty = true; }
    T.x = T.cx + Math.sin(T.a) * T.r; T.z = T.cz + Math.cos(T.a) * T.r; T.yaw = T.a + Math.PI / 2; T.yy = T.y + tall + Math.sin(t * 0.5) * 1.2;
    T.pts.unshift([T.x, T.yy, T.z]); if (T.pts.length > 260) T.pts.length = 260;
    /* the stunt plane flies along, then goes right over in a loop, leaving smoke */
    L = S.stunt; L.cx += Math.max(-9, Math.min(9, p.x - L.cx)) * dt * 0.25; L.cz += Math.max(-9, Math.min(9, p.z - 25 - L.cz)) * dt * 0.25;
    if (L.loop > 0){ L.loop += dt * 1.9; if (L.loop >= 6.283){ L.loop = 0; L.wait = 7 + Math.random() * 8; } }
    else { L.a -= dt * 13 / L.r; L.wait -= dt; if (L.wait <= 0) L.loop = 0.0001; }
    var fx = -Math.cos(L.a), fz = Math.sin(L.a), R = 6.5, bx = L.cx + Math.sin(L.a) * L.r, bz = L.cz + Math.cos(L.a) * L.r;
    L.x = bx + fx * Math.sin(L.loop) * R; L.z = bz + fz * Math.sin(L.loop) * R; L.yy = L.y + tall + (1 - Math.cos(L.loop)) * R; L.yaw = Math.atan2(fx, fz);
    if (t - (L.puff || 0) > 0.09){ L.puff = t; if (L.loop > 0 || L.smoke.length) { if (L.loop > 0) L.smoke.push([L.x, L.yy, L.z, t]); L.smoke = L.smoke.filter(function(q){ return t - q[3] < 4; }); } }
    /* helicopters: off to somewhere near, hover and have a look, then on again */
    S.helis.forEach(function(Q, j){
      H = Q; dx = H.tx - H.x; dz = H.tz - H.z; d = Math.hypot(dx, dz);
      if (Math.hypot(p.x - H.x, p.z - H.z) > 150){ H.x = p.x + (j ? 70 : -70); H.z = p.z - 60; H.tx = p.x; H.tz = p.z; return; }
      if (d < 4){ H.wait -= dt; if (H.wait <= 0){ var a = Math.random() * 6.283, r = 16 + Math.random() * 34; H.tx = p.x + Math.sin(a) * r; H.tz = p.z + Math.cos(a) * r; H.th = 17 + Math.random() * 12 + tall; H.wait = 3 + Math.random() * 4; } want = 0; } else want = Math.min(11, d * 0.6);
      H.v += (want - H.v) * Math.min(1, dt * 0.9); if (H.v > 0.3 && d > 0.5){ var wy = Math.atan2(dx, dz), dy = Math.atan2(Math.sin(wy - H.yaw), Math.cos(wy - H.yaw)); H.yaw += dy * Math.min(1, dt * 1.6); H.bank += (Math.max(-0.35, Math.min(0.35, -dy * 0.5)) - H.bank) * Math.min(1, dt * 2); } else H.bank *= 1 - Math.min(1, dt * 2);
      H.x += Math.sin(H.yaw) * H.v * dt; H.z += Math.cos(H.yaw) * H.v * dt; H.tilt += (H.v * 0.025 - H.tilt) * Math.min(1, dt * 2); H.y += ((H.th || 22 + tall) - H.y) * Math.min(1, dt * 0.35);
    });
    /* a soft thup-thup when one is close */
    d = 1e9; S.helis.forEach(function(q){ d = Math.min(d, Math.hypot(q.x - p.x, q.z - p.z, q.y - p.y)); });
    if (d < 34 && t - S.chop > 0.15 && !IS.qq && !IS.chat && !(IS.g.players.length && busyNow())){ S.chop = t; isleSfx('', [[88, 52, 0.06, 'triangle', 0.05 * (1 - d / 38)]]); }
    S.balls.forEach(function(B, j){ B.x += dt * 0.9; B.y += Math.sin(t * 0.25 + B.ph) * dt * 0.35; if (Math.hypot(B.x - p.x, B.z - p.z) > 140){ B.x = p.x - 105; B.z = p.z - 70 + j * 45 + Math.random() * 20; } });
    /* looking up settles back down once they run off */
    if (IS.pitch != null && IS.pitch < 0.1 && !IS.drag && (p.speed || 0) > 1.5) IS.pitch += (0.3 - IS.pitch) * Math.min(1, dt * 1.6);
    if (!S.tip && t > 40 && d < 40 && !IS.chat && !IS.qq && !IS.toastT){ S.tip = 1; if (!IS.lookedUp) isleToast('🚁 Slide up to look at the sky!', 3); }
  }
  function skySeen(x, z, r){ var ex = x - IG.eye[0], ez = z - IG.eye[2], fx = IG.fx - IG.eye[0], fz = IG.fz - IG.eye[2], l = Math.hypot(ex, ez) || 1, f = Math.hypot(fx, fz) || 1; return l < 30 || (l < (r || 190) && (ex * fx + ez * fz) / (l * f) > 0.1); }
  function skyDraw(){
    var S = IS.sky, t = IS.t, dark = [0.14, 0.14, 0.18], wh = [0.97, 0.97, 1];
    if (!S || IS.inside) return;
    S.jets.forEach(function(J){
      var x = (J.ox || 0) + Math.sin(J.a) * J.s, z = (J.oz || 0) + Math.cos(J.a) * J.s; if (!J.ox || !skySeen(x, z, 240)) return;
      igPush(); igT(x, J.y, z); igRY(J.a); igS(1.5, 1.5, 1.5);
      igPush(); igRX(Math.PI / 2); igCyl(0, 0, 0, 2, 13, 2, wh); igPop(); igSph(0, 0, 6.5, 2, 2, 4.4, wh); igSph(0, 0.1, -6.5, 1.9, 1.7, 6, wh);
      igCube(0, 0.25, 0.3, 2.06, 0.26, 12, [0.25, 0.35, 0.55]); igCube(0, -0.35, 0.3, 2.05, 0.22, 13, J.c);
      [-1, 1].forEach(function(s){ igPush(); igT(s * 4.2, -0.4, -0.6); igRY(s * 0.52); igCube(0, 0, 0, 8.6, 0.18, 2.2, [0.86, 0.88, 0.93]); igPop(); igPush(); igT(s * 3.1, -1, 0.5); igRX(Math.PI / 2); igCyl(0, 0, 0, 0.95, 2.1, 0.95, J.c); igPop(); igPush(); igT(s * 1.7, 0.4, -7.6); igRY(s * 0.5); igCube(0, 0, 0, 3.4, 0.14, 1.2, [0.86, 0.88, 0.93]); igPop();
        igCube(s * 3.1, -1, -13, 0.5, 0.5, 20, wh, 0.25, 0.55); igCube(s * 3.1, -1, -31, 0.9, 0.7, 17, wh, 0.2, 0.32); igCube(s * 3.1, -1, -48, 1.4, 0.9, 18, wh, 0.2, 0.15); });
      igPush(); igT(0, 1.9, -7.4); igRX(0.4); igCube(0, 0, 0, 0.22, 3, 1.9, J.c); igPop();
      igPop();
    });
    var T = S.tow; if (T.x != null && skySeen(T.x, T.z)){
      igPush(); igT(T.x, T.yy, T.z); igRY(T.yaw); igRZ(-0.28); igS(1.5, 1.5, 1.5); isleRide('plane', 0, -0.75, 0, 0, 0, T.c); igPop();
      if (T.pts.length > 30 && !(HD && NEW3D)) for (var q = 24; q < Math.min(T.pts.length, 160); q += 8) igCube(T.pts[q][0], T.pts[q][1], T.pts[q][2], 0.3, 1.6, 0.3, wh); }
    var L = S.stunt; if (L.x != null && skySeen(L.x, L.z)){ igPush(); igT(L.x, L.yy, L.z); igRY(L.yaw); igRX(-L.loop); if (!L.loop) igRZ(0.3); igS(1.3, 1.3, 1.3); isleRide('plane', 0, -0.75, 0, 0, 0, L.c); igPop(); }
    L.smoke.forEach(function(q){ var u = (t - q[3]) / 4, s = 0.7 + u * 1.7; igSph(q[0], q[1], q[2], s, s, s, [1, 1, 1], 0.2, 0.75 * (1 - u)); });
    S.helis.forEach(function(H){ if (skySeen(H.x, H.z)) heliDraw(H.x, H.y + Math.sin(t * 1.3 + H.x) * 0.2, H.z, H.yaw, H.tilt, H.bank, H.k, 1, true); });
    S.balls.forEach(function(B){ if (!skySeen(B.x, B.z, 200)) return; igPush(); igT(B.x, B.y, B.z); igRY(t * 0.05 + B.ph);
      igSph(0, 0, 0, 7.2, 8, 7.2, B.c[0]); [0, 1, 2].forEach(function(k){ igPush(); igRY(k * 1.0472); igSph(0, 0.02, 0, 7.3, 8.06, 1.9, B.c[1]); igPop(); }); igCone(0, -4.05, 0, 3.4, -2.4, 3.4, B.c[0]);
      [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].forEach(function(c){ igCyl(c[0], -5.6, c[1], 0.05, 1.7, 0.05, dark); }); igCube(0, -6.8, 0, 1.4, 1, 1.4, [0.6, 0.4, 0.22]); igCube(0, -6.32, 0, 1.55, 0.14, 1.55, [0.42, 0.27, 0.15]);
      if (Math.sin(t * 0.8 + B.ph) > 0.55) igCone(0, -4.9, 0, 0.5, 1.2, 0.5, [1, 0.65, 0.15], 0.9);
      igPop(); });
  }
  /* A helicopter, facing the way it flies. fly: rotors turning. */
  function heliDraw(x, y, z, yaw, tilt, bank, kind, s, fly){
    var K = HELI_KIND[kind] || HELI_KIND.police, t = IS.t, dark = [0.13, 0.13, 0.17], k, bl = Math.sin(t * 9) > 0;
    igPush(); igT(x, y, z); igRY(yaw); igRX(tilt || 0); igRZ(bank || 0); igS(s, s, s);
    igSph(0, 0, 0.15, 2, 1.95, 3.5, K.c); igSph(0, 0.12, 0.82, 1.84, 1.6, 2.3, [0.2, 0.42, 0.62], 0.12); igCube(0, 0.12, 1.55, 0.1, 1.45, 1, K.c); igCube(0, 0.95, 0.1, 1.1, 0.4, 1.7, K.c);
    igPush(); igT(0, 0.32, -2.9); igRX(Math.PI / 2 - 0.05); igCyl(0, 0, 0, 0.46, 3.6, 0.46, K.c); igPop();
    igPush(); igT(0, 0.95, -4.5); igRX(0.35); igCube(0, 0, 0, 0.14, 1.5, 0.75, K.c2); igPop(); igCube(0, 0.35, -4.1, 1.5, 0.1, 0.5, K.c2);
    igPush(); igT(0.22, 0.95, -4.55); if (fly) igRX(t * 31); igCube(0, 0, 0, 0.05, 1.25, 0.12, dark); igCube(0, 0, 0, 0.05, 0.12, 1.25, dark); igPop();
    for (k = 0; k < 5; k++) [-1, 1].forEach(function(sd){ igCube(sd * 0.93, -0.32, -0.95 + k * 0.42, 0.14, 0.24, 0.42, K.sq[k % 2]); igCube(sd * 0.89, -0.56, -0.95 + k * 0.42, 0.14, 0.24, 0.42, K.sq[(k + 1) % 2]); });
    igCyl(0, 1.28, 0, 0.18, 0.5, 0.18, dark); igPush(); igT(0, 1.55, 0); if (fly) igRY(t * 23); igCube(0, 0, 0, 7.6, 0.06, 0.28, dark); igCube(0, 0, 0, 0.28, 0.06, 7.6, dark); igPop(); if (fly) igCyl(0, 1.56, 0, 7.6, 0.02, 7.6, [0.85, 0.9, 1], 0, 0.16);
    [-0.8, 0.8].forEach(function(sx){ igPush(); igT(sx, -1.32, 0.1); igRX(Math.PI / 2); igCyl(0, 0, 0, 0.11, 3, 0.11, dark); igPop(); [-0.7, 0.8].forEach(function(sz){ igCube(sx * 0.9, -1.05, sz, 0.08, 0.6, 0.08, dark); }); });
    igSph(0, -0.98, 0.7, 0.26, 0.2, 0.26, bl ? K.light : [1, 1, 1], bl ? 0.9 : 0.1); igSph(0, 1.72, -4.7, 0.16, 0.16, 0.16, [1, 0.2, 0.2], bl ? 0.1 : 0.9);
    igPop();
  }
  /* The banner itself (new look only): a strip of cloth with real lettering that ripples along behind the plane, readable from both sides. */
  function hdBanner(){
    var S = IS.sky, T = S && S.tow, B = HD.banner, H = HD.T, i, N = 16, P, pa, a, k, seen, w;
    if (!B){
      var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 128; var tex = new H.CanvasTexture(cv); tex.colorSpace = H.SRGBColorSpace; tex.anisotropy = 4;
      var g = new H.PlaneGeometry(1, 1, N, 1), g2 = new H.PlaneGeometry(1, 1, N, 1), u2 = g2.getAttribute('uv'); for (i = 0; i < u2.count; i++) u2.setX(i, 1 - u2.getX(i));
      B = HD.banner = { cv: cv, tex: tex, m: [new H.Mesh(g, new H.MeshBasicMaterial({ map: tex, side: H.FrontSide })), new H.Mesh(g2, new H.MeshBasicMaterial({ map: tex, side: H.BackSide }))], len: 14 };
      B.m.forEach(function(m){ m.frustumCulled = false; m.visible = false; HD.sc.add(m); });
    }
    seen = T && T.x != null && T.pts.length > 60 && !IS.inside;
    B.m.forEach(function(m){ m.visible = !!seen; });
    if (!seen) return;
    if (T.dirty){ T.dirty = false; var c = B.cv.getContext('2d'); c.clearRect(0, 0, 1024, 128); c.fillStyle = '#fffdf4'; c.fillRect(0, 0, 1024, 128); c.fillStyle = '#e23b3b'; c.fillRect(0, 0, 1024, 9); c.fillRect(0, 119, 1024, 9); c.fillStyle = '#17308f'; c.font = '700 84px Fredoka, "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; w = c.measureText(T.text).width; if (w > 960) c.font = '700 ' + Math.floor(84 * 960 / w) + 'px Fredoka, "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif'; c.fillText(T.text, 512, 66); B.tex.needsUpdate = true; }
    /* it follows the very same line through the air as the plane did, a little way behind */
    var need = 5, along = 0, out = [], prev = T.pts[0], step = B.len / N;
    for (i = 1; i < T.pts.length && out.length <= N; i++){ k = T.pts[i]; along += Math.hypot(k[0] - prev[0], k[1] - prev[1], k[2] - prev[2]); prev = k; while (along >= need + out.length * step && out.length <= N) out.push(k); }
    if (out.length <= N){ B.m.forEach(function(m){ m.visible = false; }); return; }
    [0, 1].forEach(function(n){ pa = B.m[n].geometry.getAttribute('position');
      for (i = 0; i <= N; i++){ a = out[n ? i : i]; P = Math.sin(IS.t * 5 - i * 0.8) * 0.22 * (0.3 + i / N); pa.setXYZ(i, a[0], a[1] + 1.05 + P, a[2]); pa.setXYZ(i + N + 1, a[0], a[1] - 1.05 + P, a[2]); }
      pa.needsUpdate = true; });
  }
