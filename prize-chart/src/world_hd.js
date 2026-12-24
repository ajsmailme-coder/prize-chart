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
    var boxG = new T.BoxGeometry(1, 1, 1);
    if (NEW3D){ var pb = prims().box, bp = [], bn = [], bi; for (bi = 0; bi < pb.length; bi += 6){ bp.push(pb[bi], pb[bi + 1], pb[bi + 2]); bn.push(pb[bi + 3], pb[bi + 4], pb[bi + 5]); } boxG = new T.BufferGeometry(); boxG.setAttribute('position', new T.Float32BufferAttribute(bp, 3)); boxG.setAttribute('normal', new T.Float32BufferAttribute(bn, 3)); }      /* softly rounded boxes in the new look */
    geos = [boxG, new T.SphereGeometry(0.5, 28, 18), new T.CylinderGeometry(0.5, 0.5, 1, 24), new T.ConeGeometry(0.5, 1, 20), new T.IcosahedronGeometry(0.5, 1)];
    mats = geos.map(function(g, i){ return new T.MeshStandardMaterial({ roughness: i === 4 ? 0.95 : 0.62, metalness: 0, flatShading: i === 4 }); });
    if (NEW3D) mats.forEach(function(m){ hdSurface(m); });      /* a gentle painted texture on every shape */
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
  function hdOwnTrees(){ return NEW3D && HD && !esWorld(IS.island); }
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
  var HD_PEOPLE = { harry: 'Pirate_Male', effie: 'Ninja_Female', marni: 'Elf', josie: 'Cowboy_Female', alfie: 'Cowboy_Male', emily: 'Soldier_Female', olivia: 'Pirate_Female' };      /* adventure heroes, like Adam's picture */
  Object.keys(HD_PEOPLE).forEach(function(k){ HD_MODELS[HD_PEOPLE[k]] = { url: 'models/' + HD_PEOPLE[k] + '.glb', h: 1.7 }; });
  var HDA = {};      /* each player's animation clock */
  [['Wolf', 1.15], ['Fox', 0.8], ['Stag', 1.9], ['Alpaca', 1.8]].forEach(function(q){ HD_MODELS[q[0]] = { url: 'models/' + q[0] + '.glb', h: q[1] }; });      /* zoo animals with proper 3D models */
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
  /* The heroes a child can pick (new look). */
  var HEROES = [['Ninja_Female', '🥷', 'Ninja girl'], ['Ninja_Male', '🥷', 'Ninja'], ['Pirate_Female', '🦜', 'Pirate girl'], ['Pirate_Male', '🏴‍☠️', 'Pirate'],
    ['Elf', '🧝', 'Elf'], ['Witch', '🧹', 'Witch'], ['Cowboy_Female', '🤠', 'Cowgirl'], ['Cowboy_Male', '🤠', 'Cowboy'],
    ['Knight_Golden_Female', '👑', 'Gold knight'], ['Knight_Male', '🛡️', 'Knight'], ['Soldier_Female', '🎒', 'Explorer'], ['Soldier_Male', '🧭', 'Adventurer']];
  HEROES.forEach(function(q){ HD_MODELS[q[0]] = HD_MODELS[q[0]] || { url: 'models/' + q[0] + '.glb', h: 1.7 }; });
  function heroOf(k){ var v = (V.hero || {})[k]; return HEROES.some(function(q){ return q[0] === v; }) ? v : (HD_PEOPLE[k] || 'Ninja_Female'); }
  function hdReady(name){ if (!HD || !HD_MODELS[name]) return false; var M = hdModelGet(name); return M.ready; }
  /* A player as a 3D person, running, jumping and rolling with the game. False until the model has loaded (the block one shows till then). */
  function hdPerson(p, yy, cheer, rk){
    if (!NEW3D || !HD) return false;
    var LK = IS.look[p.id] || {}, name = (!p.local && LK.hero && HD_MODELS[LK.hero]) ? LK.hero : heroOf(p.id), sp = p.speed || 0, anim = 'Idle', t, A = HDA[p.id] || (HDA[p.id] = { ph: p.slot * 0.37, last: IS.t, anim: 'Idle' }), dt = Math.max(0, Math.min(0.1, IS.t - A.last)), rate = 1;
    if (!hdReady(name)) return false;
    A.last = IS.t;
    /* walking and running keep their own smooth clock (no jumps when the speed changes), and the switch between them
       has a little overlap so setting off doesn't flicker between walk and run */
    var moving = A.anim === 'Run' ? sp > 2.6 : sp > 3.4;
    if (p.trick && p.trick.k === 'roll'){ anim = 'Roll'; }
    else if (!p.ground && !rk){ anim = 'Jump'; }
    else if (cheer){ anim = 'Victory'; }
    else if (rk && rk !== 'pram'){ anim = 'Idle'; }
    else if (rk === 'pram' && sp > 0.5){ anim = 'Walk'; rate = Math.min(2.1, Math.max(0.8, sp / 2.7)); }      /* pushing a pram is a brisk walk, never a sprint */
    else if (moving){ anim = 'Run'; rate = Math.min(1.3, Math.max(0.8, sp / 6)); }
    else if (sp > (A.anim === 'Idle' ? 0.6 : 0.25)){ anim = 'Walk'; rate = Math.max(0.7, sp / 2.5); }
    A.anim = anim; A.ph += dt * rate; t = A.ph;
    if (anim === 'Roll') t = Math.min(0.99, p.trick.t / 0.5) * 0.9;
    else if (anim === 'Jump') t = Math.min(0.55, 0.12 + (p.air || 0) * 0.6);
    /* riding: on a bike they sit astride, hold the handlebars and pedal; on a scooter they stand on the deck and push with one
       foot; with a pram they walk and hold the handle (Adam, 24 Dec 2026) */
    var pose = null;
    if (!p.act && !cheer && (rk === 'scooter' || rk === 'pram' || (rk === 'bike' && IS.island !== 'texas'))){
      A.push = (A.push || 0) + dt * (sp > 0.6 ? 1 : 0);
      pose = { k: rk, x: p.x, y: p.y, z: p.z, yaw: p.yaw, spin: IS.wheelSpin[p.id] || 0, sp: sp, push: A.push, t: IS.t, dt: dt };
      if (rk !== 'pram'){ anim = 'Idle'; t = 0.2; }
    }
    hdModel(name, p.x, pose && rk === 'pram' ? p.y : yy, p.z, p.yaw, 1, anim, t, pose);
    return true;
  }
  /* ---------- the new look's trees, painted cottages, stony paths and textured ground (matched to Adam's picture) ---------- */
  /* Joins pieces into one mesh, each piece with its own colour (and a gentle light-to-dark shading from top to bottom). */
  function hdJoin(parts){
    var T = HD.T, pos = [], nor = [], col = [];
    parts.forEach(function(P){
      var g = P.g.index ? P.g.toNonIndexed() : P.g, a = g.getAttribute('position'), n = g.getAttribute('normal'), i, c = P.c, top = P.top || c, lo = P.lo != null ? P.lo : 0, hi = P.hi != null ? P.hi : 1;
      for (i = 0; i < a.count; i++){
        var y = a.getY(i), k = Math.max(0, Math.min(1, (y - lo) / Math.max(0.01, hi - lo))), jit = P.jit ? (Math.sin(a.getX(i) * 12.9 + a.getZ(i) * 7.3 + y * 5.1) * 0.5 + 0.5) * P.jit : 0;
        pos.push(a.getX(i), y, a.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i));
        var r = c[0] + (top[0] - c[0]) * k, gg = c[1] + (top[1] - c[1]) * k, b = c[2] + (top[2] - c[2]) * k, m = 1 - jit;
        col.push(r * r * m, gg * gg * m, b * b * m);
      }
    });
    var G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.computeBoundingSphere();
    return G;
  }
  /* A soft lumpy blob of leaves. */
  function hdBlob(r, x, y, z, sy, seed){
    var T = HD.T, g = new T.IcosahedronGeometry(r, 2), a = g.getAttribute('position'), i, v = new T.Vector3();
    for (i = 0; i < a.count; i++){ v.fromBufferAttribute(a, i); var n = Math.sin(v.x * 3.1 + seed) * Math.cos(v.z * 2.7 + seed * 1.3) * Math.sin(v.y * 3.7 + seed * 0.7); v.multiplyScalar(1 + n * 0.16); a.setXYZ(i, v.x + x, v.y * (sy || 1) + y, v.z + z); }
    var nn = g.getAttribute('normal'); for (i = 0; i < a.count; i++){ v.set(a.getX(i) - x, (a.getY(i) - y) / (sy || 1), a.getZ(i) - z).normalize(); nn.setXYZ(i, v.x, v.y, v.z); }      /* soft, round shading */
    return g;
  }
  function hdTrunk(h, r0, r1, lean){ var T = HD.T, g = new T.CylinderGeometry(r1, r0, h, 7, 3), a = g.getAttribute('position'), i; for (i = 0; i < a.count; i++){ var y = a.getY(i) + h / 2; a.setXYZ(i, a.getX(i) + (lean || 0) * y * y / h, y, a.getZ(i)); } g.computeVertexNormals(); return g; }
  var HD_TREE_KINDS = ['oak', 'oak2', 'autumn', 'gold', 'blossom', 'lilac', 'pine', 'snowpine', 'birch'];
  function hdTreeGeo(kind){
    var T = HD.T, bark = [0.42, 0.3, 0.2], P = [], leaf, leafTop, i;
    var C = { oak: [[0.18, 0.42, 0.14], [0.45, 0.7, 0.26]], oak2: [[0.14, 0.36, 0.16], [0.36, 0.62, 0.22]], autumn: [[0.75, 0.32, 0.08], [1, 0.62, 0.2]], gold: [[0.7, 0.55, 0.12], [1, 0.85, 0.32]],
      blossom: [[0.85, 0.5, 0.65], [1, 0.82, 0.9]], lilac: [[0.48, 0.32, 0.78], [0.8, 0.66, 1]], birch: [[0.3, 0.52, 0.16], [0.62, 0.82, 0.3]] }[kind];
    if (kind === 'pine' || kind === 'snowpine'){
      P.push({ g: hdTrunk(1.6, 0.26, 0.18), c: bark, top: [0.5, 0.36, 0.24], lo: 0, hi: 1.6 });
      for (i = 0; i < 4; i++){ var cg = new T.ConeGeometry(2.2 - i * 0.42, 2.1, 9, 2); cg.translate(0, 1.6 + i * 1.15 + 1.05, 0); var ca = cg.getAttribute('position'); for (var j = 0; j < ca.count; j++){ var yy = ca.getY(j); ca.setXYZ(j, ca.getX(j) * (1 + Math.sin(j * 1.7) * 0.07), yy, ca.getZ(j) * (1 + Math.cos(j * 1.3) * 0.07)); } cg.computeVertexNormals();
        P.push({ g: cg, c: [0.08, 0.3, 0.16], top: kind === 'snowpine' && i > 0 ? [0.92, 0.95, 1] : [0.22, 0.5, 0.26], lo: 1.6 + i * 1.15, hi: 1.6 + i * 1.15 + 2.1, jit: 0.15 }); }
      return hdJoin(P);
    }
    leaf = C[0]; leafTop = C[1];
    if (kind === 'birch') P.push({ g: hdTrunk(3.4, 0.2, 0.13, 0.2), c: [0.9, 0.88, 0.82], top: [0.95, 0.94, 0.9], lo: 0, hi: 3.4 });
    else P.push({ g: hdTrunk(2.6, 0.4, 0.24, 0.25), c: bark, top: [0.5, 0.36, 0.24], lo: 0, hi: 2.6 });
    var bl = kind === 'birch' ? [[0, 4, 0, 1.3], [0.7, 3.4, 0.3, 0.9], [-0.6, 3.6, -0.3, 0.9]] : [[0, 3.6, 0, 1.75], [1.2, 3.1, 0.4, 1.2], [-1.1, 3.2, -0.3, 1.25], [0.2, 4.5, -0.6, 1.2], [-0.4, 3, 1, 1.05]];
    bl.forEach(function(q, n){ P.push({ g: hdBlob(q[3], q[0], q[1], q[2], 0.85, n * 2.3 + kind.length), c: leaf, top: leafTop, lo: q[1] - q[3], hi: q[1] + q[3], jit: 0.18 }); });
    return hdJoin(P);
  }
  function hdTreeKind(o, n){
    if (o.zn === 'snow') return 'snowpine';
    if (o.zn === 'wood') return ['autumn', 'gold', 'autumn', 'birch', 'gold'][n % 5];
    if (o.zn === 'mega') return ['lilac', 'blossom', 'lilac'][n % 3];
    if (o.zn === 'forest') return ['oak', 'pine', 'oak2', 'oak', 'pine'][n % 5];
    var k = o.k != null ? o.k : (n * 7) % 9;
    if (IS.island === 'ice') return 'snowpine';
    return { 0: 'pine', 1: 'pine', 8: 'pine', 2: 'oak', 7: 'oak2', 3: 'birch', 4: 'blossom', 5: 'autumn', 6: 'oak' }[k] || 'oak';
  }
  function hdTreesInit(){
    var T = HD.T, m = new T.MeshLambertMaterial({ vertexColors: true });
    HD.trees = { mesh: {}, cx: 1e9, cz: 1e9 };
    HD_TREE_KINDS.forEach(function(k){ var im = new T.InstancedMesh(hdTreeGeo(k), m, 700); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; HD.sc.add(im); HD.trees.mesh[k] = im; });
  }
  function hdTrees(cx, cz){
    var Tr = HD.trees, T = HD.T, cnt = {}, R2 = 95 * 95, M4 = HD.m4, q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    if (Math.abs(cx - Tr.cx) < 12 && Math.abs(cz - Tr.cz) < 12) return;
    Tr.cx = cx; Tr.cz = cz;
    HD_TREE_KINDS.forEach(function(k){ cnt[k] = 0; });
    Tr.list = [];
    ISLE.decor().forEach(function(o, n){
      if (o.t !== 'pine' || (o.x - cx) * (o.x - cx) + (o.z - cz) * (o.z - cz) > R2 || roomClear(o.x, o.z)) return;
      var k = hdTreeKind(o, n), im = Tr.mesh[k], s = (o.s || 1) * 0.95; if (cnt[k] >= 700) return;
      e.set(0, (n * 2.39) % 6.28, 0); q.setFromEuler(e); v.set(o.x, ISLE.groundAt(o.x, o.z) - 0.05, o.z); sc.set(s, s * (0.9 + (n % 5) * 0.06), s);
      M4.compose(v, q, sc); Tr.list.push({ k: k, i: cnt[k], x: o.x, z: o.z, m: M4.clone(), hid: false }); im.setMatrixAt(cnt[k]++, M4);
    });
    HD_TREE_KINDS.forEach(function(k){ var im = Tr.mesh[k]; im.count = cnt[k]; im.instanceMatrix.needsUpdate = true; });
  }
  /* Trees between the camera and the player shrink away, so the view is never blocked. */
  function hdTreeClear(){
    var Tr = HD.trees, ex = IG.eye[0], ez = IG.eye[2], C = IS.cam, px = C.x, pz = C.z, dx = px - ex, dz = pz - ez, L2 = dx * dx + dz * dz || 1, zero = HD.zeroM || (HD.zeroM = new HD.T.Matrix4().makeScale(0.0001, 0.0001, 0.0001)), dirty = {};
    if (!Tr || !Tr.list) return;
    Tr.list.forEach(function(t){
      var ax = t.x - ex, az = t.z - ez, u = Math.max(0, Math.min(1, (ax * dx + az * dz) / L2)), qx = ex + dx * u - t.x, qz = ez + dz * u - t.z, hide = u > 0 && u < 1.05 && qx * qx + qz * qz < 6.5;
      if (hide !== t.hid){ t.hid = hide; Tr.mesh[t.k].setMatrixAt(t.i, hide ? zero : t.m); dirty[t.k] = 1; }
    });
    Object.keys(dirty).forEach(function(k){ Tr.mesh[k].instanceMatrix.needsUpdate = true; });
  }
  /* Cottages for the houses of questions: white walls, timber, a steep tiled roof in the house's colour and glowing windows. */
  function hdCottage(R){
    var T = HD.T, K = ROOM_KINDS[R.k], P = [], g, roofC = K.col, wall = [0.95, 0.93, 0.86], wood = [0.42, 0.28, 0.18];
    g = new T.BoxGeometry(6, 3.6, 5); g.translate(0, 1.8, 0); P.push({ g: g, c: wall, top: wall });
    g = new T.BoxGeometry(6.4, 0.5, 5.4); g.translate(0, 0.25, 0); P.push({ g: g, c: [0.55, 0.55, 0.58] });
    [-2.95, 2.95].forEach(function(x){ g = new T.BoxGeometry(0.22, 3.6, 0.22); g.translate(x, 1.8, 2.45); P.push({ g: g, c: wood }); g = new T.BoxGeometry(0.22, 3.6, 0.22); g.translate(x, 1.8, -2.45); P.push({ g: g, c: wood }); });
    g = new T.BoxGeometry(6.1, 0.22, 0.22); g.translate(0, 3.55, 2.5); P.push({ g: g, c: wood });
    var sh = new T.Shape(); sh.moveTo(-3.6, 0); sh.lineTo(0, 3.2); sh.lineTo(3.6, 0); sh.lineTo(-3.6, 0);
    g = new T.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: false }); g.translate(0, 3.55, -3); P.push({ g: g, c: [roofC[0] * 0.75, roofC[1] * 0.75, roofC[2] * 0.75], top: roofC, lo: 3.5, hi: 6.8 });
    g = new T.BoxGeometry(0.8, 1.8, 0.8); g.translate(1.8, 5.6, -1); P.push({ g: g, c: [0.6, 0.4, 0.32] });
    g = new T.BoxGeometry(1.5, 2.5, 0.12); g.translate(0, 1.25, 2.55); P.push({ g: g, c: [0.45, 0.3, 0.2] });
    var house = new T.Mesh(hdJoin(P), new T.MeshLambertMaterial({ vertexColors: true })); house.castShadow = true; house.receiveShadow = true;
    var glow = new T.MeshBasicMaterial({ color: new T.Color(1, 0.86, 0.45), toneMapped: false }), grp = new T.Group();
    [[-1.9, 2.1, 2.56], [1.9, 2.1, 2.56], [0, 5, 3.05]].forEach(function(w){ var m = new T.Mesh(new T.PlaneGeometry(1, 0.95), glow); m.position.set(w[0], w[1], w[2]); grp.add(m); });
    grp.add(house); grp.position.set(R.x, R.y, R.z); HD.sc.add(grp); return grp;
  }
  function hdCottages(fx, fz){
    HD.cot = HD.cot || {};
    (IS.rooms || []).forEach(function(R, i){ if (R.big) return; var key = R.k + i, G = HD.cot[key] || (HD.cot[key] = hdCottage(R)); G.visible = Math.abs(R.x - fx) < 120 && Math.abs(R.z - fz) < 120; });
  }
  /* Things in the world: a faint, fine painted texture so plain colours look hand-made rather than plastic. */
  function hdSurface(mat){
    mat.onBeforeCompile = function(sh){
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp2 = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp2;\nfloat hn2(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }\nfloat vn2(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hn2(i), hn2(i + vec3(1,0,0)), f.x), mix(hn2(i + vec3(0,1,0)), hn2(i + vec3(1,1,0)), f.x), f.y), mix(mix(hn2(i + vec3(0,0,1)), hn2(i + vec3(1,0,1)), f.x), mix(hn2(i + vec3(0,1,1)), hn2(i + vec3(1,1,1)), f.x), f.y), f.z); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat sn2 = vn2(vWp2 * 2.3) * 0.6 + vn2(vWp2 * 7.0) * 0.4; diffuseColor.rgb *= 0.9 + sn2 * 0.16;');
    };
    mat.needsUpdate = true;
  }
  /* The ground: soft painted patches of light and shade, so big fields aren't one flat colour. */
  function hdGroundPaint(mat){
    mat.onBeforeCompile = function(sh){
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\nfloat hn(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hn(i), hn(i + vec2(1.0, 0.0)), f.x), mix(hn(i + vec2(0.0, 1.0)), hn(i + vec2(1.0, 1.0)), f.x), f.y); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat pn = vn(vWp.xz * 0.06) * 0.55 + vn(vWp.xz * 0.21) * 0.3 + vn(vWp.xz * 0.9) * 0.15; diffuseColor.rgb *= 0.78 + pn * 0.42;');
    };
    mat.needsUpdate = true;
  }
  /* ---------- paths to follow: stony paths winding from the middle, over each bridge and on to every house ---------- */
  function hdPathLines(){
    var L = [], rooms = IS.rooms || [];
    if (!ISLE.ZONES) return L;
    ISLE.ZONES.forEach(function(Z){
      var dx = Math.round(Math.cos(Z.a)), dz = Math.round(Math.sin(Z.a)), mine = rooms.filter(function(R){ var zz = ISLE.zoneOf(R.x, R.z); return zz && zz.id === Z.id; }), at = [dx * 178, dz * 178], line = [[dx * 22, dz * 22], [dx * 70, dz * 70], [dx * 120, dz * 120], at];
      mine.sort(function(a, b){ return Math.hypot(a.x - at[0], a.z - at[1]) - Math.hypot(b.x - at[0], b.z - at[1]); });
      mine.forEach(function(R){ var last = line[line.length - 1], tx = R.x, tz = R.z + 4.2, mx = (last[0] + tx) / 2, mz = (last[1] + tz) / 2, ox = -(tz - last[1]) * 0.18, oz = (tx - last[0]) * 0.18;
        line.push([mx + ox, mz + oz]); line.push([tx, tz]); });
      L.push({ pts: line, snow: Z.id === 'snow' });
    });
    if (ISLE.ZOO) L.push({ pts: [[-178, 0], [-196, -60], [-206, -110], [-210, -140]] });      /* the path to the zoo gates */
    (IS.rooms || []).forEach(function(R){ if (!ISLE.zoneOf(R.x, R.z) && !R.big) L.push({ pts: [[0, 0], [R.x * 0.5 + 3, R.z * 0.5], [R.x, R.z + 4.2]] }); });
    return L;
  }
  function hdCurve(pts){       /* a smooth line through the points, one step a metre */
    var out = [], i, t, p0, p1, p2, p3, n;
    for (i = 0; i < pts.length - 1; i++){ p0 = pts[Math.max(0, i - 1)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[Math.min(pts.length - 1, i + 2)]; n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])));
      for (t = 0; t < n; t++){ var u = t / n, u2 = u * u, u3 = u2 * u;
        out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
                  0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]); } }
    out.push(pts[pts.length - 1]); return out;
  }
  function hdPathsInit(){
    var T = HD.T, pos = [], col = [], nor = [], mask = {}, W = 2.1;
    hdPathLines().forEach(function(Ln){
      var c = hdCurve(Ln.pts), i, k;
      for (i = 0; i < c.length - 1; i++){
        var a = c[i], b = c[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, px = -dz / l * W, pz = dx / l * W;
        if (ISLE.groundAt(a[0], a[1]) < 0.3 && !ISLE.onBridge(a[0], a[1])) continue;
        var ya = Math.max(ISLE.groundAt(a[0], a[1]), 0.9) + 0.05, yb = Math.max(ISLE.groundAt(b[0], b[1]), 0.9) + 0.05;
        var q = [[a[0] - px, ya, a[1] - pz], [a[0] + px, ya, a[1] + pz], [b[0] + px, yb, b[1] + pz], [b[0] - px, yb, b[1] - pz]];
        [0, 1, 2, 0, 2, 3].forEach(function(j){ var P = q[j], nz = Math.sin(P[0] * 1.7) * Math.cos(P[2] * 1.3) * 0.5 + 0.5, base = Ln.snow ? [0.72, 0.8, 0.9] : [0.42, 0.5, 0.6];
          pos.push(P[0], P[1], P[2]); nor.push(0, 1, 0); col.push(base[0] * (0.8 + nz * 0.3), base[1] * (0.8 + nz * 0.3), base[2] * (0.8 + nz * 0.3)); });
        for (k = -3; k <= 3; k++){ mask[Math.round(a[0] + px / W * k * 0.75) + ',' + Math.round(a[1] + pz / W * k * 0.8)] = 1; }
      }
    });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col.map(function(x){ return x * x; }), 3));
    var m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; HD.sc.add(m);
    HD.paths = { mesh: m, mask: mask };
  }
  function hdOnPath(x, z){ return !!(HD.paths && HD.paths.mask[Math.round(x) + ',' + Math.round(z)]); }
  function hdNearPath(x, z){ if (!HD.paths) return false; for (var dx = -2; dx <= 2; dx++) for (var dz = -2; dz <= 2; dz++) if (HD.paths.mask[(Math.round(x) + dx) + ',' + (Math.round(z) + dz)]) return true; return false; }
  /* ---------- the meadow: long grass that sways and little flowers, scattered round the player ---------- */
  function hdGrassOk(x, z){
    var h = ISLE.groundAt(x, z);
    if (!(h >= 0.9)) return false;                                               /* land, not the shore or the sea */
    var Z = ISLE.zoneOf(x, z); if (Z && (Z.id === 'snow' || Z.id === 'zoo')) return false;                    /* no grass through the snow or on the zoo's paths */
    if (hdOnPath(x, z)) return false;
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
    /* ferns: arching fronds, like the ones along the path in the picture */
    var fp = [], fk, fa;
    for (fk = 0; fk < 9; fk++){ fa = fk / 9 * 6.283; var ca = Math.cos(fa), sa = Math.sin(fa), seg, prev = [0, 0, 0];
      for (seg = 1; seg <= 4; seg++){ var u = seg / 4, r0 = (seg - 1) / 4, rr = u * 1.1, hh = Math.sin(u * 2.2) * 0.75, w0 = 0.16 * (1 - r0 * 0.7), w1 = 0.16 * (1 - u * 0.7),
        p0 = [ca * r0 * 1.1, Math.sin(r0 * 2.2) * 0.75, sa * r0 * 1.1], p1 = [ca * rr, hh, sa * rr];
        fp.push(p0[0] - sa * w0, p0[1], p0[2] + ca * w0, p0[0] + sa * w0, p0[1], p0[2] - ca * w0, p1[0] + sa * w1, p1[1], p1[2] - ca * w1,
                p0[0] - sa * w0, p0[1], p0[2] + ca * w0, p1[0] + sa * w1, p1[1], p1[2] - ca * w1, p1[0] - sa * w1, p1[1], p1[2] + ca * w1); } }
    var fgeo = new T.BufferGeometry(); fgeo.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fgeo.computeVertexNormals(); var fnn = fgeo.getAttribute('normal'); for (fk = 0; fk < fnn.count; fk++) fnn.setXYZ(fk, 0, 1, 0);
    var fern = new T.InstancedMesh(fgeo, new T.MeshLambertMaterial({ side: T.DoubleSide }), 400); fern.frustumCulled = false; fern.count = 0; fern.receiveShadow = true;
    fern.instanceColor = new T.InstancedBufferAttribute(new Float32Array(400 * 3), 3); HD.sc.add(fern);
    var sg = new T.IcosahedronGeometry(0.5, 1), sm = new T.InstancedMesh(sg, new T.MeshLambertMaterial(), 500); sm.frustumCulled = false; sm.count = 0; sm.receiveShadow = true;
    sm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(500 * 3), 3); HD.sc.add(sm);
    HD.meadow = { grass: gm, flowers: fm, bush: bm, stones: sm, fern: fern, G: G, F: F, cx: 1e9, cz: 1e9 };
  }
  function hdMeadow(cx, cz){
    var Md = HD.meadow, T = HD.T, R = 34, i, n = 0, f = 0, nb = 0, ns = 0, nf = 0, x, z, y, s, c, r, P = IS.pal, base = hdLin(P.top || [0.47, 0.76, 0.36]), M4 = HD.m4, q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc3 = new T.Vector3();
    var FL = [[1, 1, 0.95], [1, 1, 0.95], [1, 0.62, 0.18], [1, 0.72, 0.25], [1, 0.86, 0.3], [0.98, 0.6, 0.65]];
    if (Math.abs(cx - Md.cx) < 9 && Math.abs(cz - Md.cz) < 9) return;
    Md.cx = cx; Md.cz = cz;
    /* the same spots every time for the same place (a grid, nudged by a hash), so the grass doesn't jump about */
    function hsh(a, b){ var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }
    for (x = Math.floor(cx - R); x < cx + R && n < Md.G; x += 0.7) for (z = Math.floor(cz - R); z < cz + R && n < Md.G; z += 0.7){
      var gx = Math.round(x / 0.7), gz = Math.round(z / 0.7), jx = gx * 0.7 + hsh(gx, gz) * 0.65, jz = gz * 0.7 + hsh(gz, gx) * 0.65;
      if ((jx - cx) * (jx - cx) + (jz - cz) * (jz - cz) > R * R) continue;
      if (ns < 500 && hsh(gx + 11, gz - 5) > 0.5 && !hdOnPath(jx, jz) && hdNearPath(jx, jz) && ISLE.groundAt(jx, jz) >= 0.9){      /* stones along the path edges */
        var ss = 0.3 + hsh(gx, gz + 3) * 0.45, gy0 = ISLE.groundAt(jx, jz); e.set(0, hsh(gz, gx) * 6.28, 0); q.setFromEuler(e); v.set(jx, gy0 - 0.03, jz); sc3.set(ss * 1.3, ss * 0.4, ss); M4.compose(v, q, sc3); Md.stones.setMatrixAt(ns, M4);
        var sv = 0.6 + hsh(gx * 3, gz) * 0.25; Md.stones.instanceColor.setXYZ(ns, sv * sv, sv * sv, sv * sv * 1.05); ns++; }
      if (!hdGrassOk(jx, jz)) continue;
      if (nf < 400 && hsh(gx * 7 + 2, gz * 5 - 1) > (hdNearPath(jx, jz) ? 0.8 : 0.985)){ var fs = 0.9 + hsh(gx, gz * 2) * 0.8; e.set(0, hsh(gx + 5, gz) * 6.28, 0); q.setFromEuler(e); v.set(jx, ISLE.groundAt(jx, jz), jz); sc3.set(fs, fs, fs); M4.compose(v, q, sc3); Md.fern.setMatrixAt(nf, M4); var fz2 = ISLE.zoneOf(jx, jz), fcl = fz2 && fz2.id === 'wood' ? [0.75, 0.42, 0.12] : [0.16, 0.42, 0.12]; Md.fern.instanceColor.setXYZ(nf, fcl[0], fcl[1], fcl[2]); nf++; }
      y = ISLE.groundAt(jx, jz); r = hsh(gx + 3, gz - 7); s = 0.8 + r * 0.9;
      e.set(0, r * 6.28, 0); q.setFromEuler(e); v.set(jx, y - 0.02, jz); sc3.set(s, s * (0.7 + hsh(gx, gz + 9) * 0.7), s);
      M4.compose(v, q, sc3); Md.grass.setMatrixAt(n, M4);
      var zn = ISLE.zoneOf(jx, jz), bc = zn ? hdLin(ZONE_GRASS[zn.id]) : base;
      c = 0.5 + r * 0.35; Md.grass.instanceColor.setXYZ(n, bc[0] * c * 0.95, bc[1] * c * 1.05, bc[2] * c * 0.7); n++;
      if (nb < 260 && hsh(gx * 5 - 3, gz * 2 + 7) > 0.985){ var bs = 0.7 + r * 0.9; e.set(0, r * 6.28, 0); q.setFromEuler(e); v.set(jx, y, jz); sc3.set(bs, bs * (0.8 + r * 0.4), bs); M4.compose(v, q, sc3); Md.bush.setMatrixAt(nb, M4); Md.bush.instanceColor.setXYZ(nb, bc[0] * 0.35, bc[1] * 0.45, bc[2] * 0.25); nb++; }
      if (f < Md.F && hsh(gx * 2 + 1, gz * 3 - 2) > 0.74){ var fc = FL[Math.floor(hsh(gx, gz * 5) * FL.length)]; v.set(jx + 0.25, y, jz - 0.2); sc3.set(1, 0.8 + r * 0.6, 1); M4.compose(v, q, sc3); Md.flowers.setMatrixAt(f, M4); Md.flowers.instanceColor.setXYZ(f, fc[0], fc[1], fc[2]); f++; }
    }
    Md.grass.count = n; Md.grass.instanceMatrix.needsUpdate = true; Md.grass.instanceColor.needsUpdate = true;
    Md.fern.count = nf; Md.fern.instanceMatrix.needsUpdate = true; Md.fern.instanceColor.needsUpdate = true;
    Md.stones.count = ns; Md.stones.instanceMatrix.needsUpdate = true; Md.stones.instanceColor.needsUpdate = true;
    Md.bush.count = nb; Md.bush.instanceMatrix.needsUpdate = true; Md.bush.instanceColor.needsUpdate = true;
    Md.flowers.count = f; Md.flowers.instanceMatrix.needsUpdate = true; Md.flowers.instanceColor.needsUpdate = true;
  }
  function hdModel(name, x, y, z, yaw, s, anim, t, pose){
    if (!HD || !HD_MODELS[name]) return false;
    var L = HDM.list[HDM.n] || (HDM.list[HDM.n] = {}); L.name = name; L.x = x; L.y = y; L.z = z; L.yaw = yaw || 0; L.s = s || 1; L.anim = anim || ''; L.t = t || 0; L.pose = pose || null; HDM.n++;
    return true;
  }
  /* ---------- riding poses: a little two-bone reach for each arm and leg, worked out in the world so it suits every hero ---------- */
  var HD_POSE_BONES = ['Hips', 'Abdomen', 'Torso', 'Neck', 'Head', 'ShoulderL', 'ShoulderR', 'UpperArmL', 'UpperArmR', 'LowerArmL', 'LowerArmR', 'FistL', 'FistR', 'UpperLegL', 'UpperLegR', 'LowerLegL', 'LowerLegR', 'FootL', 'FootR'];
  function hdBones(o){
    var B = o.userData.bones;
    if (!B){ B = o.userData.bones = {}; HD_POSE_BONES.forEach(function(n){ B[n] = o.getObjectByName(n) || null; }); B.ok = HD_POSE_BONES.every(function(n){ return !!B[n] && !!B[n].parent; }); }
    return B;
  }
  function hdIk(){ var T = HD.T; return HD.ik || (HD.ik = { a: new T.Vector3(), b: new T.Vector3(), c: new T.Vector3(), u: new T.Vector3(), v: new T.Vector3(), n: new T.Vector3(), t: new T.Vector3(), tg: new T.Vector3(), pl: new T.Vector3(), rt: new T.Vector3(), fw: new T.Vector3(), q: new T.Quaternion(), q1: new T.Quaternion(), q2: new T.Quaternion(), q3: new T.Quaternion(), q4: new T.Quaternion() }); }
  function hdWorldRot(bone, q){      /* turn a bone by q, where q is given in the world */
    var K = HD.ik;
    bone.getWorldQuaternion(K.q1); bone.parent.getWorldQuaternion(K.q2);
    bone.quaternion.copy(K.q2.invert().multiply(K.q3.copy(q).multiply(K.q1)));
    bone.updateMatrixWorld(true);
  }
  function hdWorldSet(bone, wq){      /* give a bone this direction in the world */
    var K = HD.ik; bone.parent.getWorldQuaternion(K.q2); bone.quaternion.copy(K.q2.invert().multiply(wq)); bone.updateMatrixWorld(true);
  }
  /* reach: upper bone U, lower bone M, end E (hand or foot) to the point tg, with the elbow or knee leaning towards pole.
     These heroes have no ankle bone (the shoe is part of the shin, and FootL / FootR are only markers on the ground), so for a
     leg the end is a point fixed to the shin instead: loc, in M's own space. */
  function hdEnd(M, E, loc, out){ return loc ? out.copy(loc).applyMatrix4(M.matrixWorld) : E.getWorldPosition(out); }
  function hdReach(U, M, E, tg, pole, loc){
    var K = HD.ik, a = K.a, b = K.b, c = K.c, u = K.u, v = K.v, n = K.n, q = K.q, l1, l2, d, cur, want, ang;
    U.getWorldPosition(a); M.getWorldPosition(b); hdEnd(M, E, loc, c);
    l1 = a.distanceTo(b); l2 = b.distanceTo(c); if (l1 < 1e-4 || l2 < 1e-4) return;
    d = Math.max(Math.abs(l1 - l2) + 0.002, Math.min(l1 + l2 - 0.002, a.distanceTo(tg)));
    u.subVectors(a, b); v.subVectors(c, b); cur = u.angleTo(v); want = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
    n.crossVectors(u, v); if (n.lengthSq() < 1e-7) n.crossVectors(K.t.subVectors(c, a), pole); if (n.lengthSq() < 1e-9) n.set(1, 0, 0); n.normalize();
    q.setFromAxisAngle(n, want - cur); hdWorldRot(M, q);
    hdEnd(M, E, loc, c); u.subVectors(c, a).normalize(); v.subVectors(tg, a).normalize(); q.setFromUnitVectors(u, v); hdWorldRot(U, q);
    M.getWorldPosition(b); u.subVectors(b, a); u.addScaledVector(v, -u.dot(v)); n.copy(pole); n.addScaledVector(v, -n.dot(v));
    if (u.lengthSq() > 1e-7 && n.lengthSq() > 1e-7){ u.normalize(); n.normalize(); ang = Math.acos(Math.max(-1, Math.min(1, u.dot(n)))); if (K.t.crossVectors(u, n).dot(v) < 0) ang = -ang; q.setFromAxisAngle(v, ang); hdWorldRot(U, q); }
  }
  /* a hand on a bar: the middle of the fist (not the wrist) goes to the point tg, and the fist turns so its knuckles lie along
     the bar (dir). The fist is a big block that reaches well past the wrist, so the wrist is moved back until the middle is on the bar. */
  var HD_FIST = [0, 0.15, 0.03];      /* middle of the fist, in the fist bone's own space (measured from the models) */
  function hdGrip(U, M, E, tg, pole, dir){
    var K = HD.ik, i, w = K.w || (K.w = new HD.T.Vector3()), c2 = K.c2 || (K.c2 = new HD.T.Vector3()), y = K.y2 || (K.y2 = new HD.T.Vector3()), z = K.z2 || (K.z2 = new HD.T.Vector3()), d2 = K.d2 || (K.d2 = new HD.T.Vector3()), ang;
    w.copy(tg);
    for (i = 0; i < 3; i++){
      hdReach(U, M, E, w, pole);
      E.getWorldQuaternion(K.q1); y.set(0, 1, 0).applyQuaternion(K.q1); z.set(0, 0, 1).applyQuaternion(K.q1);
      d2.copy(dir).addScaledVector(y, -dir.dot(y));
      if (d2.lengthSq() > 1e-5){ d2.normalize(); if (d2.dot(z) < 0) d2.negate(); ang = Math.acos(Math.max(-1, Math.min(1, d2.dot(z)))); if (K.t.crossVectors(z, d2).dot(y) < 0) ang = -ang; K.q.setFromAxisAngle(y, ang); hdWorldRot(E, K.q); }
      if (i === 2) break;
      c2.set(HD_FIST[0], HD_FIST[1], HD_FIST[2]).applyMatrix4(E.matrixWorld); w.add(K.t.subVectors(tg, c2));
    }
  }
  function hdPoseClear(o){ var B = o.userData.bones, S = o.userData.base; if (B && S) HD_POSE_BONES.forEach(function(nm){ if (B[nm] && S[nm]) B[nm].quaternion.copy(S[nm]); }); o.userData.base = null; }
  function hdRidePose(o, P){
    var T = HD.T, B = hdBones(o), K = hdIk(), S, D, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), side, lean, ph, u, v, drop, tx, ty, tz, hh, base, F, L, y0 = P.y0 || 0;
    if (!B.ok) return;
    function W(v2, lx, ly, lz){ return v2.set(P.x + lx * cy + lz * sy, P.y + ly, P.z - lx * sy + lz * cy); }
    K.rt.set(cy, 0, -sy); K.fw.set(sy, 0, cy);
    if (P.k === 'pram'){      /* walking: just the hands go to the handle */
      F = RF.pram;
      if (!o.userData.fist) o.userData.fist = [B.FistL.quaternion.clone(), B.FistR.quaternion.clone()]; else { B.FistL.quaternion.copy(o.userData.fist[0]); B.FistR.quaternion.copy(o.userData.fist[1]); }
      o.updateMatrixWorld(true);
      side = B.UpperArmL.getWorldPosition(K.a).sub(o.position).dot(K.rt) > 0 ? 1 : -1;
      K.pl.set(0, -1, 0).addScaledVector(K.rt, side * 0.9).addScaledVector(K.fw, -0.2);
      hdGrip(B.UpperArmL, B.LowerArmL, B.FistL, W(K.tg, side * F.grip, F.bar[0] + 0.012, F.fw + F.bar[1]), K.pl, K.rt);
      K.pl.set(0, -1, 0).addScaledVector(K.rt, -side * 0.9).addScaledVector(K.fw, -0.2);
      hdGrip(B.UpperArmR, B.LowerArmR, B.FistR, W(K.tg, -side * F.grip, F.bar[0] + 0.012, F.fw + F.bar[1]), K.pl, K.rt);
      return;
    }
    /* a still pose to start from, kept so every frame begins from the same clean stance */
    S = o.userData.base;
    if (!S){ S = o.userData.base = {}; HD_POSE_BONES.forEach(function(nm){ S[nm] = B[nm].quaternion.clone(); }); }
    else HD_POSE_BONES.forEach(function(nm){ B[nm].quaternion.copy(S[nm]); });
    o.updateMatrixWorld(true);
    side = B.UpperArmL.getWorldPosition(K.a).sub(o.position).dot(K.rt) > 0 ? 1 : -1;
    if (!S.dims){      /* this hero's own measurements: legs, hips and where the sole is */
      S.dims = { leg: B.UpperLegL.getWorldPosition(K.a).distanceTo(B.LowerLegL.getWorldPosition(K.b)) + B.LowerLegL.getWorldPosition(K.a).distanceTo(B.FootL.getWorldPosition(K.b)),
        hip: B.Hips.getWorldPosition(K.a).y - o.position.y, legTop: B.UpperLegL.getWorldPosition(K.a).y - o.position.y, legX: Math.abs(B.UpperLegL.getWorldPosition(K.a).sub(o.position).dot(K.rt)),
        ankle: 0.006 };
      S.soleL = B.LowerLegL.worldToLocal(B.FootL.getWorldPosition(new T.Vector3())); S.soleR = B.LowerLegR.worldToLocal(B.FootR.getWorldPosition(new T.Vector3()));      /* the sole, as a point on the shin */
    }
    D = S.dims; L = D.leg * 0.95;
    if (P.k === 'bike'){
      /* sit on the saddle, at the height where the leg is nearly straight with the pedal at the bottom */
      F = RF.bike; v = F.bb[1] - F.hip[1];
      ty = F.bb[0] - F.cr + 0.02 + D.ankle + Math.sqrt(Math.max(0.01, L * L - v * v)) - (D.legTop - D.hip);
      ty = Math.max(F.hip[0] - 0.03, Math.min(F.hip[0] + 0.07, ty));
      W(K.tg, 0, ty, F.hip[1]); B.Hips.getWorldPosition(K.a); o.position.add(K.tg.sub(K.a)); o.updateMatrixWorld(true);
      lean = 0.36;
      K.q.setFromAxisAngle(K.rt, lean); hdWorldRot(B.Abdomen, K.q); K.q.setFromAxisAngle(K.rt, -lean * 0.8); hdWorldRot(B.Neck, K.q);
      ph = P.spin * F.gear; u = Math.sin(ph) * F.cr * side; v = Math.cos(ph) * F.cr * side;
      K.pl.copy(K.fw).addScaledVector(K.rt, side * 0.3).y = 0.3;
      hdReach(B.UpperLegL, B.LowerLegL, B.FootL, W(K.tg, side * F.px, F.bb[0] + 0.02 + D.ankle - u, F.bb[1] - 0.02 + v), K.pl, S.soleL);
      K.pl.copy(K.fw).addScaledVector(K.rt, -side * 0.3).y = 0.3;
      hdReach(B.UpperLegR, B.LowerLegR, B.FootR, W(K.tg, -side * F.px, F.bb[0] + 0.02 + D.ankle + u, F.bb[1] - 0.02 - v), K.pl, S.soleR);
      K.pl.set(0, -1, 0).addScaledVector(K.rt, side * 0.5).addScaledVector(K.fw, -0.3);
      hdGrip(B.UpperArmL, B.LowerArmL, B.FistL, W(K.tg, side * F.grip, F.bar[0] + 0.012, F.bar[1]), K.pl, K.rt);
      K.pl.set(0, -1, 0).addScaledVector(K.rt, -side * 0.5).addScaledVector(K.fw, -0.3);
      hdGrip(B.UpperArmR, B.LowerArmR, B.FistR, W(K.tg, -side * F.grip, F.bar[0] + 0.012, F.bar[1]), K.pl, K.rt);
    } else {
      /* scooter: one foot on the deck, the other pushes back along the ground, swings up, then rests on the deck while it glides.
         The standing knee bends just enough for the pushing foot to reach the ground. */
      F = RF.scoot; u = P.sp > 0.6 ? (P.push % 1.5) / 1.5 : -1; hh = D.ankle + 0.004;
      if (u < 0){ tx = 0.2; ty = hh; tz = -0.04; }
      else if (u < 0.34){ v = u / 0.34; tx = 0.17; ty = hh; tz = 0.14 - v * 0.5; }
      else if (u < 0.55){ v = (u - 0.34) / 0.21; v = v * v * (3 - 2 * v); tx = 0.17 - v * 0.125; ty = hh + (F.deck + D.ankle - hh) * v + Math.sin(v * Math.PI) * 0.1; tz = -0.36 + v * 0.17; }
      else { tx = 0.045; ty = F.deck + D.ankle; tz = -0.19; }
      base = F.deck + D.legTop + y0; v = (tx - D.legX) * (tx - D.legX) + (tz + 0.06) * (tz + 0.06);
      drop = Math.max(0.035, Math.min(0.2, base - ty - Math.sqrt(Math.max(0.0004, L * L - v))));
      if (S.drop != null) drop = S.drop + (drop - S.drop) * Math.min(1, (P.dt || 0.016) * 14);
      S.drop = drop;
      W(K.tg, side * 0.02, F.deck + y0 - drop, -0.06); o.position.copy(K.tg); o.updateMatrixWorld(true);
      lean = 0.14 + drop * 1.1;
      K.q.setFromAxisAngle(K.rt, lean); hdWorldRot(B.Abdomen, K.q); K.q.setFromAxisAngle(K.rt, -lean * 0.75); hdWorldRot(B.Neck, K.q);
      K.pl.copy(K.fw).addScaledVector(K.rt, side * 0.15).y = 0.2;
      hdReach(B.UpperLegL, B.LowerLegL, B.FootL, W(K.tg, side * 0.035, F.deck + D.ankle, 0.03), K.pl, S.soleL);      /* the standing foot */
      K.pl.copy(K.fw).addScaledVector(K.rt, -side * 0.15).y = 0.2;
      hdReach(B.UpperLegR, B.LowerLegR, B.FootR, W(K.tg, -side * tx, ty, tz), K.pl, S.soleR);
      K.pl.set(0, -1, 0).addScaledVector(K.rt, side * 0.9).addScaledVector(K.fw, -0.2);
      hdGrip(B.UpperArmL, B.LowerArmL, B.FistL, W(K.tg, side * F.grip, F.bar[0] + 0.012, F.bar[1]), K.pl, K.rt);
      K.pl.set(0, -1, 0).addScaledVector(K.rt, -side * 0.9).addScaledVector(K.fw, -0.2);
      hdGrip(B.UpperArmR, B.LowerArmR, B.FistR, W(K.tg, -side * F.grip, F.bar[0] + 0.012, F.bar[1]), K.pl, K.rt);
    }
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
      if (o.userData.base && !(L.pose && L.pose.k !== 'pram')) hdPoseClear(o);      /* off the bike: back to the clean stance before the next move plays */
      if (o.userData.fist && !(L.pose && L.pose.k === 'pram')){ var FB = o.userData.bones; if (FB && FB.FistL){ FB.FistL.quaternion.copy(o.userData.fist[0]); FB.FistR.quaternion.copy(o.userData.fist[1]); } o.userData.fist = null; }      /* let go of the pram: hands back as they were */
      if (o.userData.mixer && L.anim){ var clip = T.AnimationClip.findByName(M.clips, L.anim) || M.clips[0]; if (o.userData.clip !== clip){ o.userData.mixer.stopAllAction(); o.userData.mixer.clipAction(clip).play(); o.userData.clip = clip; } o.userData.mixer.setTime(L.t); }
      if (L.pose){ L.pose.y0 = (D.y || 0) + (M.y0 || 0); try { hdRidePose(o, L.pose); } catch (e) { L.pose = null; } }
      M.used.push(o); used[L.name] = 1;
    }
    void used;
  }
  /* One frame: copy this frame's shapes across, move the sun with the camera and draw. */
  function hdFrame(){
    var T = HD.T, C = IS.cam, w = IG.cw, h = IG.ch, i, k, o, im, gm, c, a, gl, n, P = IS.pal;
    if (HD.w !== w || HD.h !== h){ HD.r.setSize(w, h, false); HD.w = w; HD.h = h; }
    HD.cam.aspect = w / h; HD.cam.fov = IFOV * 180 / Math.PI; HD.cam.position.set(IG.eye[0], IG.eye[1], IG.eye[2]); HD.cam.lookAt(C.x, C.y + (NEW3D ? 1.7 : 1), C.z); HD.cam.updateProjectionMatrix();
    if (NEW3D){ hdLook(); HD.sc.fog.near = 45; HD.sc.fog.far = 170; if (!HD.paths && IS.rooms) hdPathsInit(); if (!HD.meadow) hdMeadowInit(); HD.windT.value = IS.t; hdMeadow(C.x, C.z); if (hdOwnTrees()){ if (!HD.trees) hdTreesInit(); hdTrees(C.x, C.z); hdTreeClear(); } hdCottages(C.x, C.z); if (HD.land && !HD.land.material.userData.painted){ HD.land.material.userData.painted = true; hdGroundPaint(HD.land.material); } }      /* soft mist and the meadow round the player */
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
