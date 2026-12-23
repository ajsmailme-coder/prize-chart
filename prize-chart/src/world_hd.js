  /* ================= HD: the same island, drawn by three.js =================
     The game still builds each frame from the same shapes (igPrim) and the same baked land. When HD is on, those shapes go
     to three.js instead: real sunlight and soft shadows, a proper sky, sparkling water, smoother shapes and, bit by bit,
     proper 3D models (hdModel). three.js is a separate file (vendor/hd3.js), only fetched when HD is wanted, and the old
     drawing carries on if it cannot load. The old canvas stays on top, see-through, so touches work exactly as before. */
  var HD = null, HDQ = null, HDM = { n: 0, list: [] };
  function hdWanted(island){ return (NEW3D || island === 'spain' || island === 'texas') && V.hd !== false; }
  function hdLoad(done){
    if (window.HD3){ done(true); return; }
    if (HDQ){ HDQ.push(done); return; }
    HDQ = [done];
    var s = document.createElement('script'), fin = function(ok){ var q = HDQ || []; HDQ = null; q.forEach(function(f){ try { f(ok); } catch (e) {} }); };
    window.addEventListener('hd3ready', function(){ fin(true); }, { once: true });
    s.src = 'vendor/hd3.js'; s.async = true; s.onerror = function(){ fin(false); };
    document.head.appendChild(s);
  }
  /* Turn HD on for this island when it is wanted and the iPad can do it. */
  function hdTry(){
    var isl = IS && IS.island;
    if (!IS || IS.step !== 'play' || HD || !hdWanted(isl)) return;
    if (!IG.atlas.full){ IG.atlas.full = document.createElement('canvas'); IG.atlas.full.width = IG.atlas.full.height = 1024; }
    hdLoad(function(ok){ if (!ok || !IS || IS.step !== 'play' || IS.island !== isl || HD) return; if (hdInit()) hdLand(IG.landArr); });
  }
  function hdLin(c){ return [c[0] * c[0], c[1] * c[1], c[2] * c[2]]; }            /* the old colours are screen colours; three.js wants light amounts */
  function hdNoiseNormal(T){
    var n = 128, cv = document.createElement('canvas'), x, y, ctx, img, h = new Float32Array(n * n), i, k, a, b;
    for (k = 0; k < 6; k++){ a = Math.random() * 6.28; b = 2 + k * 2; for (y = 0; y < n; y++) for (x = 0; x < n; x++) h[y * n + x] += Math.sin((x * Math.cos(a + k) + y * Math.sin(a + k)) / n * 6.2832 * b + k) / b; }
    cv.width = cv.height = n; ctx = cv.getContext('2d'); img = ctx.createImageData(n, n);
    for (y = 0; y < n; y++) for (x = 0; x < n; x++){
      var dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x], l = Math.sqrt(dx * dx * 4 + dy * dy * 4 + 1);
      i = (y * n + x) * 4; img.data[i] = (-dx * 2 / l * 0.5 + 0.5) * 255; img.data[i + 1] = (-dy * 2 / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    var t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(90, 90); return t;
  }
  function hdInit(){
    var H3 = window.HD3, T = H3 && H3.THREE, cv = $('isle-cv'), hc, r, sc, sky, u, sun, pm, envS, sky2, geos, mats, k, P = IS.pal;
    if (!T || !cv || HD) return false;
    try {
      hc = document.createElement('canvas'); hc.id = 'isle-hd'; hc.className = 'ihd'; hc.setAttribute('aria-hidden', 'true'); cv.parentNode.insertBefore(hc, cv);
      r = new T.WebGLRenderer({ canvas: hc, antialias: true, powerPreference: 'high-performance' });
    } catch (e) { if (hc && hc.parentNode) hc.parentNode.removeChild(hc); return false; }
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 0.92; r.outputColorSpace = T.SRGBColorSpace;
    sc = new T.Scene();
    var sunDir = new T.Vector3(ISUN[0], ISUN[1] * 0.9, ISUN[2]).normalize();
    sky = new H3.Sky(); sky.scale.setScalar(3000); u = sky.material.uniforms;
    u.turbidity.value = 3.5; u.rayleigh.value = 1.1; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.82; u.sunPosition.value.copy(sunDir).multiplyScalar(100);
    sc.add(sky);
    pm = new T.PMREMGenerator(r); envS = new T.Scene(); sky2 = new H3.Sky(); sky2.scale.setScalar(50);
    ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG'].forEach(function(n){ sky2.material.uniforms[n].value = u[n].value; }); sky2.material.uniforms.sunPosition.value.copy(u.sunPosition.value);
    envS.add(sky2); sc.environment = pm.fromScene(envS, 0, 0.1, 100).texture; sc.environmentIntensity = 0.28;
    sc.add(new T.HemisphereLight(0xd8e8ff, 0x8a7a5a, 0.55));
    sun = new T.DirectionalLight(0xfff0d8, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    var S = sun.shadow.camera; S.left = -42; S.right = 42; S.top = 42; S.bottom = -42; S.near = 1; S.far = 220; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3;
    sc.add(sun); sc.add(sun.target);
    sc.fog = new T.Fog(new T.Color().setRGB(P.fog[0], P.fog[1], P.fog[2], T.SRGBColorSpace), 60, 220);
    /* the five shapes the game draws with, the same sizes as before */
    geos = [new T.BoxGeometry(1, 1, 1), new T.SphereGeometry(0.5, 28, 18), new T.CylinderGeometry(0.5, 0.5, 1, 24), new T.ConeGeometry(0.5, 1, 20), new T.IcosahedronGeometry(0.5, 1)];
    mats = geos.map(function(g, i){ return new T.MeshStandardMaterial({ roughness: i === 4 ? 0.95 : 0.62, metalness: 0, flatShading: i === 4 }); });
    HD = { T: T, r: r, sc: sc, sun: sun, sunDir: sunDir, cam: new T.PerspectiveCamera(IFOV * 180 / Math.PI, 1, 0.4, 2500), canvas: hc, geos: geos, inst: [], glow: [], pool: [], used: 0, land: null, sea: null, labels: null, w: 0, h: 0, models: {}, live: {}, color: new T.Color(), m4: new T.Matrix4() };
    for (k = 0; k < 5; k++){
      var im = new T.InstancedMesh(geos[k], mats[k], IB.max); im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0;
      im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(IB.max * 3), 3); im.instanceColor.setUsage(T.DynamicDrawUsage); sc.add(im); HD.inst.push(im);
      var gm = new T.InstancedMesh(geos[k], new T.MeshBasicMaterial({ toneMapped: false }), 400); gm.instanceMatrix.setUsage(T.DynamicDrawUsage); gm.frustumCulled = false; gm.count = 0;
      gm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(400 * 3), 3); sc.add(gm); HD.glow.push(gm);
    }
    hdLabelsInit();
    hdSea();
    cv.classList.add('hd-on');
    return true;
  }
  /* The new look's light: warm sun, a soft blue-green haze in the distance and rich greens (matched to Adam's picture). */
  function hdLook(){
    if (HD.looked) return; HD.looked = true;
    HD.r.toneMappingExposure = 0.78;
    HD.sc.fog.color.setRGB(0.58, 0.72, 0.74, HD.T.SRGBColorSpace);
    HD.sun.color.setRGB(1, 0.9, 0.72); HD.sun.intensity = 2.6;
    HD.sc.traverse(function(o){ if (o.isHemisphereLight){ o.color.setRGB(0.75, 0.88, 1); o.groundColor.setRGB(0.32, 0.45, 0.18); o.intensity = 0.5; } });
    HD.sc.environmentIntensity = 0.2;
  }
  function hdSea(){
    var T = HD.T, q = hdLin(IS.pal.sea), m;
    if (HD.sea){ HD.sc.remove(HD.sea); HD.sea.geometry.dispose(); HD.sea.material.dispose(); }
    if (!HD.seaN) HD.seaN = hdNoiseNormal(T);
    m = new T.MeshStandardMaterial({ color: new T.Color(q[0], q[1], q[2]), roughness: 0.08, metalness: 0.15, normalMap: HD.seaN, normalScale: new T.Vector2(0.45, 0.45), envMapIntensity: 1.2 });
    HD.sea = new T.Mesh(new T.PlaneGeometry(2400, 2400), m); HD.sea.rotation.x = -Math.PI / 2; HD.sea.position.y = -0.02; HD.sea.receiveShadow = true; HD.sc.add(HD.sea);
  }
  /* The land and everything baked into it, from the same list of corners the old drawing uses. */
  function hdLand(arr){
    var T = HD.T, n = arr.length / 9, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), i, g, m;
    for (i = 0; i < n; i++){ pos[i * 3] = arr[i * 9]; pos[i * 3 + 1] = arr[i * 9 + 1]; pos[i * 3 + 2] = arr[i * 9 + 2]; nor[i * 3] = arr[i * 9 + 3]; nor[i * 3 + 1] = arr[i * 9 + 4]; nor[i * 3 + 2] = arr[i * 9 + 5];
      col[i * 3] = arr[i * 9 + 6] * arr[i * 9 + 6]; col[i * 3 + 1] = arr[i * 9 + 7] * arr[i * 9 + 7]; col[i * 3 + 2] = arr[i * 9 + 8] * arr[i * 9 + 8]; }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.computeBoundingSphere();
    m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0 })); m.receiveShadow = true; m.castShadow = true;
    if (HD.land){ HD.sc.remove(HD.land); HD.land.geometry.dispose(); HD.land.material.dispose(); }
    HD.land = m; HD.sc.add(m);
  }
  /* Labels (numbers and letters on stones and signs) from the same painted sheet. */
  function hdLabelsInit(){
    var T = HD.T, g = new T.InstancedBufferGeometry(), base = new T.PlaneGeometry(1, 1), max = IL.max, tex = new T.CanvasTexture(IG.atlas.full), m, mesh;
    tex.flipY = false; tex.premultiplyAlpha = true; tex.colorSpace = T.SRGBColorSpace; tex.needsUpdate = true;
    g.index = base.index; g.setAttribute('position', base.getAttribute('position')); g.setAttribute('uv', base.getAttribute('uv'));
    g.setAttribute('aRect', new T.InstancedBufferAttribute(new Float32Array(max * 4), 4)); g.setAttribute('aAlpha', new T.InstancedBufferAttribute(new Float32Array(max), 1));
    g.setAttribute('aM0', new T.InstancedBufferAttribute(new Float32Array(max * 4), 4)); g.setAttribute('aM1', new T.InstancedBufferAttribute(new Float32Array(max * 4), 4));
    g.setAttribute('aM2', new T.InstancedBufferAttribute(new Float32Array(max * 4), 4)); g.setAttribute('aM3', new T.InstancedBufferAttribute(new Float32Array(max * 4), 4));
    m = new T.ShaderMaterial({ uniforms: { uTex: { value: tex } }, transparent: true, depthWrite: false, premultipliedAlpha: true, toneMapped: false,
      vertexShader: 'attribute vec4 aRect; attribute float aAlpha; attribute vec4 aM0; attribute vec4 aM1; attribute vec4 aM2; attribute vec4 aM3; varying vec2 vUv; varying float vA;' +
        'void main(){ mat4 M = mat4(aM0, aM1, aM2, aM3); vUv = aRect.xy + vec2(uv.x, 1.0 - uv.y) * aRect.zw; vA = aAlpha; gl_Position = projectionMatrix * viewMatrix * M * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D uTex; varying vec2 vUv; varying float vA; void main(){ vec4 t = texture2D(uTex, vUv) * vA; if (t.a < 0.02) discard; gl_FragColor = t; }' });
    mesh = new T.Mesh(g, m); mesh.frustumCulled = false; g.instanceCount = 0; HD.sc.add(mesh); HD.labels = { mesh: mesh, g: g, tex: tex };
  }
  /* ---------- proper 3D models (glTF), placed by the game with hdModel and drawn only in HD ---------- */
  var HD_MODELS = {};          /* name -> { url, scale, y, yaw, h } : filled in as models are added; h = height to stand, in island units */
  /* The new look's people (Quaternius, CC0 – models/LICENSES.txt): each player is a proper animated person. */
  var HD_PEOPLE = { harry: 'Pirate_Male', effie: 'Ninja_Female', marni: 'Elf', josie: 'Cowboy_Female', alfie: 'Cowboy_Male', emily: 'Soldier_Female' };      /* adventure heroes, like Adam's picture */
  Object.keys(HD_PEOPLE).forEach(function(k){ HD_MODELS[HD_PEOPLE[k]] = { url: 'models/' + HD_PEOPLE[k] + '.glb', h: 1.7 }; });
  var HDA = {};      /* each player's animation clock */
  /* The Wizard and the walking characters as 3D people too, in the new look. */
  var HD_NPC = { wiz: 'Wizard', tilly: 'Chef_Female', sevens: 'Knight_Male', counts: 'Suit_Male', wobble: 'Doctor_Male_Old', betty: 'Doctor_Female_Young', fizzy: 'Casual3_Female', dizzy: 'Ninja_Male', sprocket: 'Worker_Male' };
  Object.keys(HD_NPC).forEach(function(k){ HD_MODELS[HD_NPC[k]] = { url: 'models/' + HD_NPC[k] + '.glb', h: k === 'wiz' ? 1.95 : 1.7 }; });
  function hdNpcModel(id, x, y, z, yaw, sp, wave){
    var name = HD_NPC[id], A, dt, anim = 'Idle', rate = 1;
    if (!NEW3D || !HD || !name || !hdReady(name)) return false;
    A = HDA['npc:' + id] || (HDA['npc:' + id] = { ph: Math.random() * 3, last: IS.t, anim: 'Idle' }); dt = Math.max(0, Math.min(0.1, IS.t - A.last)); A.last = IS.t;
    if (sp > (A.anim === 'Idle' ? 0.6 : 0.25)){ anim = sp > 3.4 ? 'Run' : 'Walk'; rate = anim === 'Run' ? 1 : Math.max(0.7, sp / 2.5); }
    else if (wave) anim = 'Victory';
    A.anim = anim; A.ph += dt * rate;
    hdModel(name, x, y, z, yaw, 1, anim, A.ph);
    return true;
  }
  function hdReady(name){ if (!HD || !HD_MODELS[name]) return false; var M = hdModelGet(name); return M.ready; }
  /* A player as a 3D person, running, jumping and rolling with the game. False until the model has loaded (the block one shows till then). */
  function hdPerson(p, yy, cheer, rk){
    if (!NEW3D || !HD) return false;
    var name = HD_PEOPLE[p.id] || HD_PEOPLE[p.kid] || 'Casual_Male', sp = p.speed || 0, anim = 'Idle', t, A = HDA[p.id] || (HDA[p.id] = { ph: p.slot * 0.37, last: IS.t, anim: 'Idle' }), dt = Math.max(0, Math.min(0.1, IS.t - A.last)), rate = 1;
    if (!hdReady(name)) return false;
    A.last = IS.t;
    /* walking and running keep their own smooth clock (no jumps when the speed changes), and the switch between them
       has a little overlap so setting off doesn't flicker between walk and run */
    var moving = A.anim === 'Run' ? sp > 2.6 : sp > 3.4;
    if (p.trick && p.trick.k === 'roll'){ anim = 'Roll'; }
    else if (!p.ground && !rk){ anim = 'Jump'; }
    else if (cheer){ anim = 'Victory'; }
    else if (rk){ anim = 'Idle'; }
    else if (moving){ anim = 'Run'; rate = Math.min(1.3, Math.max(0.8, sp / 6)); }
    else if (sp > (A.anim === 'Idle' ? 0.6 : 0.25)){ anim = 'Walk'; rate = Math.max(0.7, sp / 2.5); }
    A.anim = anim; A.ph += dt * rate; t = A.ph;
    if (anim === 'Roll') t = Math.min(0.99, p.trick.t / 0.5) * 0.9;
    else if (anim === 'Jump') t = Math.min(0.55, 0.12 + (p.air || 0) * 0.6);
    hdModel(name, p.x, yy, p.z, p.yaw, 1, anim, t);
    return true;
  }
  /* ---------- the meadow: long grass that sways and little flowers, scattered round the player ---------- */
  function hdGrassOk(x, z){
    var h = ISLE.groundAt(x, z);
    if (!(h >= 0.9)) return false;                                               /* land, not the shore or the sea */
    var Z = ISLE.zoneOf(x, z); if (Z && Z.id === 'snow') return false;                    /* no grass through the snow */
    if (ISLE.onBridge(x, z) && x * x + z * z > 10000) return false;
    if (Math.abs(z) < 3.2 || (Math.abs(x) < 3.2 && z < 11) || x * x + z * z < 70) return false;     /* the paths and the square stay clear */
    return true;
  }
  var ZONE_GRASS = { mega: [0.78, 0.6, 1], forest: [0.3, 0.62, 0.28], wood: [0.78, 0.74, 0.32] };
  function hdMeadowInit(){
    var T = HD.T, G = 8000, F = 900, g, m, i, pos = [], k, a, w, hgt;
    /* a clump: five thin blades leaning out a little */
    for (k = 0; k < 5; k++){ a = k * 1.256 + 0.3; w = 0.045; hgt = 0.3 + (k % 3) * 0.09;
      var cx = Math.cos(a) * 0.08, cz = Math.sin(a) * 0.08, px = -Math.sin(a) * w, pz = Math.cos(a) * w, lx = Math.cos(a) * 0.16, lz = Math.sin(a) * 0.16;
      pos.push(cx - px, 0, cz - pz, cx + px, 0, cz + pz, cx + lx, hgt, cz + lz); }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    var nor = g.getAttribute('normal'); for (i = 0; i < nor.count; i++) nor.setXYZ(i, 0, 1, 0);       /* lit like the ground, so it doesn't flicker */
    m = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: false });
    m.onBeforeCompile = function(sh){ sh.uniforms.uTime = HD.windT; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n float sway = position.y * position.y * 0.55; vec4 wp = instanceMatrix * vec4(0.0,0.0,0.0,1.0); transformed.x += sin(uTime * 1.7 + wp.x * 0.35 + wp.z * 0.2) * sway; transformed.z += cos(uTime * 1.3 + wp.z * 0.3) * sway * 0.6;'); };
    HD.windT = { value: 0 };
    var gm = new T.InstancedMesh(g, m, G); gm.instanceMatrix.setUsage(T.DynamicDrawUsage); gm.frustumCulled = false; gm.receiveShadow = true; gm.count = 0;
    gm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(G * 3), 3); HD.sc.add(gm);
    /* flowers: a small round head on a short stem */
    var fg = new T.CylinderGeometry(0.15, 0.13, 0.05, 9); fg.translate(0, 0.42, 0);
    var fm = new T.InstancedMesh(fg, new T.MeshLambertMaterial({ emissive: 0x111111 }), F); fm.frustumCulled = false; fm.count = 0;
    fm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(F * 3), 3); HD.sc.add(fm);
    /* bushes and ferns: soft round clumps in deep greens, like the picture */
    var bg = new T.IcosahedronGeometry(0.55, 1); bg.scale(1, 0.7, 1); bg.translate(0, 0.25, 0);
    var bm = new T.InstancedMesh(bg, new T.MeshLambertMaterial({ flatShading: false }), 260); bm.frustumCulled = false; bm.count = 0; bm.castShadow = true; bm.receiveShadow = true;
    bm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(260 * 3), 3); HD.sc.add(bm);
    HD.meadow = { grass: gm, flowers: fm, bush: bm, G: G, F: F, cx: 1e9, cz: 1e9 };
  }
  function hdMeadow(cx, cz){
    var Md = HD.meadow, T = HD.T, R = 34, i, n = 0, f = 0, nb = 0, x, z, y, s, c, r, P = IS.pal, base = hdLin(P.top || [0.47, 0.76, 0.36]), M4 = HD.m4, q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc3 = new T.Vector3();
    var FL = [[1, 1, 0.95], [1, 1, 0.95], [1, 0.62, 0.18], [1, 0.72, 0.25], [1, 0.86, 0.3], [0.98, 0.6, 0.65]];
    if (Math.abs(cx - Md.cx) < 9 && Math.abs(cz - Md.cz) < 9) return;
    Md.cx = cx; Md.cz = cz;
    /* the same spots every time for the same place (a grid, nudged by a hash), so the grass doesn't jump about */
    function hsh(a, b){ var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }
    for (x = Math.floor(cx - R); x < cx + R && n < Md.G; x += 0.7) for (z = Math.floor(cz - R); z < cz + R && n < Md.G; z += 0.7){
      var gx = Math.round(x / 0.7), gz = Math.round(z / 0.7), jx = gx * 0.7 + hsh(gx, gz) * 0.65, jz = gz * 0.7 + hsh(gz, gx) * 0.65;
      if ((jx - cx) * (jx - cx) + (jz - cz) * (jz - cz) > R * R || !hdGrassOk(jx, jz)) continue;
      y = ISLE.groundAt(jx, jz); r = hsh(gx + 3, gz - 7); s = 0.8 + r * 0.9;
      e.set(0, r * 6.28, 0); q.setFromEuler(e); v.set(jx, y - 0.02, jz); sc3.set(s, s * (0.7 + hsh(gx, gz + 9) * 0.7), s);
      M4.compose(v, q, sc3); Md.grass.setMatrixAt(n, M4);
      var zn = ISLE.zoneOf(jx, jz), bc = zn ? hdLin(ZONE_GRASS[zn.id]) : base;
      c = 0.5 + r * 0.35; Md.grass.instanceColor.setXYZ(n, bc[0] * c * 0.95, bc[1] * c * 1.05, bc[2] * c * 0.7); n++;
      if (nb < 260 && hsh(gx * 5 - 3, gz * 2 + 7) > 0.985){ var bs = 0.7 + r * 0.9; e.set(0, r * 6.28, 0); q.setFromEuler(e); v.set(jx, y, jz); sc3.set(bs, bs * (0.8 + r * 0.4), bs); M4.compose(v, q, sc3); Md.bush.setMatrixAt(nb, M4); Md.bush.instanceColor.setXYZ(nb, bc[0] * 0.35, bc[1] * 0.45, bc[2] * 0.25); nb++; }
      if (f < Md.F && hsh(gx * 2 + 1, gz * 3 - 2) > 0.74){ var fc = FL[Math.floor(hsh(gx, gz * 5) * FL.length)]; v.set(jx + 0.25, y, jz - 0.2); sc3.set(1, 0.8 + r * 0.6, 1); M4.compose(v, q, sc3); Md.flowers.setMatrixAt(f, M4); Md.flowers.instanceColor.setXYZ(f, fc[0], fc[1], fc[2]); f++; }
    }
    Md.grass.count = n; Md.grass.instanceMatrix.needsUpdate = true; Md.grass.instanceColor.needsUpdate = true;
    Md.bush.count = nb; Md.bush.instanceMatrix.needsUpdate = true; Md.bush.instanceColor.needsUpdate = true;
    Md.flowers.count = f; Md.flowers.instanceMatrix.needsUpdate = true; Md.flowers.instanceColor.needsUpdate = true;
  }
  function hdModel(name, x, y, z, yaw, s, anim, t){
    if (!HD || !HD_MODELS[name]) return false;
    var L = HDM.list[HDM.n] || (HDM.list[HDM.n] = {}); L.name = name; L.x = x; L.y = y; L.z = z; L.yaw = yaw || 0; L.s = s || 1; L.anim = anim || ''; L.t = t || 0; HDM.n++;
    return true;
  }
  function hdModelGet(name){
    var M = HD.models[name], D = HD_MODELS[name];
    if (M) return M;
    M = HD.models[name] = { ready: false, scene: null, clips: [], free: [], used: [] };
    new window.HD3.GLTFLoader().load(D.url, function(gl){ gl.scene.traverse(function(o){ if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; (Array.isArray(o.material) ? o.material : [o.material]).forEach(function(m){ if (m && 'metalness' in m){ m.metalness = 0; m.roughness = Math.max(0.6, m.roughness || 0);
        /* the pack leaves skin near-black and clothes very dark: give them a warm skin and brighter clothes */
        if (/skin/i.test(m.name || '')) m.color.setRGB(0.98, 0.74, 0.6, HD.T.SRGBColorSpace); else if (!/face|eye/i.test(m.name || '')){ var hsl = {}; m.color.getHSL(hsl); m.color.setHSL(hsl.h, Math.min(1, hsl.s * 1.1), Math.min(0.62, hsl.l * 1.8 + 0.06)); } } }); } }); M.scene = gl.scene; M.clips = gl.animations || [];
      M.base = 1; M.y0 = 0;
      if (D.h){ try { gl.scene.updateMatrixWorld(true); var b = new HD.T.Box3().setFromObject(gl.scene), hh = b.max.y - b.min.y; if (hh > 0.01){ M.base = D.h / hh; M.y0 = -b.min.y * M.base; } } catch (e) {} }
      M.ready = true; }, null, function(){ M.failed = true; });
    return M;
  }
  function hdModels(){
    var T = HD.T, i, L, M, D, o, used = {};
    Object.keys(HD.models).forEach(function(k){ var M2 = HD.models[k]; M2.used.forEach(function(x){ x.visible = false; M2.free.push(x); }); M2.used = []; });
    for (i = 0; i < HDM.n; i++){
      L = HDM.list[i]; M = hdModelGet(L.name); D = HD_MODELS[L.name];
      if (!M.ready) continue;
      o = M.free.pop();
      if (!o){ o = window.HD3.SkeletonUtils.clone(M.scene); o.userData.mixer = M.clips.length ? new T.AnimationMixer(o) : null; HD.sc.add(o); }
      o.visible = true; o.position.set(L.x, L.y + (D.y || 0) + (M.y0 || 0), L.z); o.rotation.set(0, L.yaw + (D.yaw || 0), 0); o.scale.setScalar(L.s * (D.scale || 1) * (M.base || 1));
      if (o.userData.mixer && L.anim){ var clip = T.AnimationClip.findByName(M.clips, L.anim) || M.clips[0]; if (o.userData.clip !== clip){ o.userData.mixer.stopAllAction(); o.userData.mixer.clipAction(clip).play(); o.userData.clip = clip; } o.userData.mixer.setTime(L.t); }
      M.used.push(o); used[L.name] = 1;
    }
    void used;
  }
  /* One frame: copy this frame's shapes across, move the sun with the camera and draw. */
  function hdFrame(){
    var T = HD.T, C = IS.cam, w = IG.cw, h = IG.ch, i, k, o, im, gm, c, a, gl, n, P = IS.pal;
    if (HD.w !== w || HD.h !== h){ HD.r.setSize(w, h, false); HD.w = w; HD.h = h; }
    HD.cam.aspect = w / h; HD.cam.fov = IFOV * 180 / Math.PI; HD.cam.position.set(IG.eye[0], IG.eye[1], IG.eye[2]); HD.cam.lookAt(C.x, C.y + (NEW3D ? 1.7 : 1), C.z); HD.cam.updateProjectionMatrix();
    if (NEW3D){ hdLook(); HD.sc.fog.near = 45; HD.sc.fog.far = 170; if (!HD.meadow) hdMeadowInit(); HD.windT.value = IS.t; hdMeadow(C.x, C.z); }      /* soft mist and the meadow round the player */
    else { HD.sc.fog.near = C.d + 40; HD.sc.fog.far = C.d + 170; }
    HD.sun.position.set(C.x + HD.sunDir.x * 90, C.y + HD.sunDir.y * 90, C.z + HD.sunDir.z * 90); HD.sun.target.position.set(C.x, C.y, C.z); HD.sun.target.updateMatrixWorld();
    var cnt = [0, 0, 0, 0, 0], gcnt = [0, 0, 0, 0, 0];
    HD.used = 0;
    for (i = 0; i < IB.n; i++){
      k = IB.k[i]; o = i * 6; a = IB.c[o + 4]; gl = IB.c[o + 3];
      if (a < 0.99){ hdLoose(i, k, a, gl); continue; }
      if (gl > 0.35){ gm = HD.glow[k]; n = gcnt[k]++; if (n >= 400) continue; gm.instanceMatrix.array.set(IB.m.subarray(i * 16, i * 16 + 16), n * 16); c = gm.instanceColor.array; c[n * 3] = Math.min(1, IB.c[o] * IB.c[o] * (1 + gl)); c[n * 3 + 1] = Math.min(1, IB.c[o + 1] * IB.c[o + 1] * (1 + gl)); c[n * 3 + 2] = Math.min(1, IB.c[o + 2] * IB.c[o + 2] * (1 + gl)); continue; }
      im = HD.inst[k]; n = cnt[k]++;
      im.instanceMatrix.array.set(IB.m.subarray(i * 16, i * 16 + 16), n * 16); c = im.instanceColor.array; c[n * 3] = IB.c[o] * IB.c[o]; c[n * 3 + 1] = IB.c[o + 1] * IB.c[o + 1]; c[n * 3 + 2] = IB.c[o + 2] * IB.c[o + 2];
    }
    for (k = 0; k < 5; k++){ im = HD.inst[k]; im.count = cnt[k]; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; gm = HD.glow[k]; gm.count = Math.min(400, gcnt[k]); gm.instanceMatrix.needsUpdate = true; gm.instanceColor.needsUpdate = true; }
    for (i = HD.used; i < HD.pool.length; i++) HD.pool[i].visible = false;
    /* labels */
    var Lb = HD.labels, gg = Lb.g, R = gg.getAttribute('aRect').array, A = gg.getAttribute('aAlpha').array, M0 = gg.getAttribute('aM0').array, M1 = gg.getAttribute('aM1').array, M2 = gg.getAttribute('aM2').array, M3 = gg.getAttribute('aM3').array;
    for (i = 0; i < IL.n; i++){ o = IL.c[i * 2]; R[i * 4] = (o % 8) / 8 + 0.002; R[i * 4 + 1] = Math.floor(o / 8) / 8 + 0.002; R[i * 4 + 2] = 0.121; R[i * 4 + 3] = 0.121; A[i] = IL.c[i * 2 + 1];
      for (k = 0; k < 4; k++){ M0[i * 4 + k] = IL.m[i * 16 + k]; M1[i * 4 + k] = IL.m[i * 16 + 4 + k]; M2[i * 4 + k] = IL.m[i * 16 + 8 + k]; M3[i * 4 + k] = IL.m[i * 16 + 12 + k]; } }
    gg.instanceCount = IL.n; ['aRect', 'aAlpha', 'aM0', 'aM1', 'aM2', 'aM3'].forEach(function(nm){ gg.getAttribute(nm).needsUpdate = true; });
    if (IG.atlasDirty){ Lb.tex.needsUpdate = true; IG.atlasDirty = false; }
    if (HD.seaN){ HD.seaN.offset.x = IS.t * 0.004; HD.seaN.offset.y = IS.t * 0.0025; }
    hdModels();
    HD.r.render(HD.sc, HD.cam);
    void P;
  }
  /* See-through shapes (glass, fading things, beams): a few separate meshes, reused frame to frame. */
  function hdLoose(i, k, a, gl){
    var T = HD.T, o = HD.pool[HD.used], m, c = IB.c, q = i * 6;
    if (HD.used >= 200) return;
    if (!o){ o = new T.Mesh(HD.geos[k], new T.MeshStandardMaterial({ transparent: true, roughness: 0.5, depthWrite: false })); o.matrixAutoUpdate = false; HD.sc.add(o); HD.pool.push(o); }
    o.geometry = HD.geos[k]; m = o.material; m.opacity = a; m.depthWrite = c[q + 5] > 0.5;
    m.color.setRGB(c[q] * c[q], c[q + 1] * c[q + 1], c[q + 2] * c[q + 2]); m.emissive.setRGB(c[q] * c[q] * gl, c[q + 1] * c[q + 1] * gl, c[q + 2] * c[q + 2] * gl);
    o.matrix.fromArray(IB.m, i * 16); o.matrixWorldNeedsUpdate = true; o.visible = true; HD.used++;
  }
  function hdStop(){
    if (!HD) return;
    try { HD.r.dispose(); HD.r.forceContextLoss(); } catch (e) {}
    if (HD.canvas && HD.canvas.parentNode) HD.canvas.parentNode.removeChild(HD.canvas);
    var cv = $('isle-cv'); if (cv) cv.classList.remove('hd-on');
    HD = null;
  }
