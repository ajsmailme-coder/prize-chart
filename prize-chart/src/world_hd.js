  /* ================= HD: the same island, drawn by three.js =================
     The game still builds each frame from the same shapes (igPrim) and the same baked land. When HD is on, those shapes go
     to three.js instead: real sunlight and soft shadows, a proper sky, sparkling water, smoother shapes and, bit by bit,
     proper 3D models (hdModel). three.js is a separate file (vendor/hd3.js), only fetched when HD is wanted, and the old
     drawing carries on if it cannot load. The old canvas stays on top, see-through, so touches work exactly as before. */
  var HD = null, HDQ = null, HDM = { n: 0, list: [] };
  function hdWanted(island){ return (island === 'spain' || island === 'texas') && V.hd !== false; }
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
  var HD_MODELS = {};          /* name -> { url, scale, y, yaw } : filled in as models are added */
  function hdModel(name, x, y, z, yaw, s, anim, t){
    if (!HD || !HD_MODELS[name]) return false;
    var L = HDM.list[HDM.n] || (HDM.list[HDM.n] = {}); L.name = name; L.x = x; L.y = y; L.z = z; L.yaw = yaw || 0; L.s = s || 1; L.anim = anim || ''; L.t = t || 0; HDM.n++;
    return true;
  }
  function hdModelGet(name){
    var M = HD.models[name], D = HD_MODELS[name];
    if (M) return M;
    M = HD.models[name] = { ready: false, scene: null, clips: [], free: [], used: [] };
    new window.HD3.GLTFLoader().load(D.url, function(gl){ gl.scene.traverse(function(o){ if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } }); M.scene = gl.scene; M.clips = gl.animations || []; M.ready = true; }, null, function(){ M.failed = true; });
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
      o.visible = true; o.position.set(L.x, L.y + (D.y || 0), L.z); o.rotation.set(0, L.yaw + (D.yaw || 0), 0); o.scale.setScalar(L.s * (D.scale || 1));
      if (o.userData.mixer && L.anim){ var clip = T.AnimationClip.findByName(M.clips, L.anim) || M.clips[0]; if (o.userData.clip !== clip){ o.userData.mixer.stopAllAction(); o.userData.mixer.clipAction(clip).play(); o.userData.clip = clip; } o.userData.mixer.setTime(L.t); }
      M.used.push(o); used[L.name] = 1;
    }
    void used;
  }
  /* One frame: copy this frame's shapes across, move the sun with the camera and draw. */
  function hdFrame(){
    var T = HD.T, C = IS.cam, w = IG.cw, h = IG.ch, i, k, o, im, gm, c, a, gl, n, P = IS.pal;
    if (HD.w !== w || HD.h !== h){ HD.r.setSize(w, h, false); HD.w = w; HD.h = h; }
    HD.cam.aspect = w / h; HD.cam.fov = IFOV * 180 / Math.PI; HD.cam.position.set(IG.eye[0], IG.eye[1], IG.eye[2]); HD.cam.lookAt(C.x, C.y + 1, C.z); HD.cam.updateProjectionMatrix();
    HD.sc.fog.near = C.d + 40; HD.sc.fog.far = C.d + 170;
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
