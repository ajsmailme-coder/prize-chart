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
    if (!IG.atlas.full){ IG.atlas.full = document.createElement('canvas'); IG.atlas.full.width = IG.atlas.full.height = 1024; IG.atlas.map = {}; IG.atlas.keys = []; IG.atlas.used = []; }      /* anything already painted on the old sheet is painted again on this one, or its sign stays blank */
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
      r = new T.WebGLRenderer({ canvas: hc, antialias: false, powerPreference: 'high-performance' });
    } catch (e) { if (hc && hc.parentNode) hc.parentNode.removeChild(hc); return false; }
    r.domElement.addEventListener('webglcontextlost', function(ev){ ev.preventDefault(); hdLost(); });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
    r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 0.92; r.outputColorSpace = T.SRGBColorSpace;
    sc = new T.Scene();
    var sunDir = new T.Vector3(ISUN[0], ISUN[1] * 0.9, ISUN[2]).normalize();
    sky = new H3.Sky(); sky.scale.setScalar(3000); u = sky.material.uniforms;      /* (this one only lights the scene softly; the sky you see is hdSkyInit's) */
    u.turbidity.value = 3.5; u.rayleigh.value = 1.1; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.82; u.sunPosition.value.copy(sunDir).multiplyScalar(100);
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
    hdSkyInit();
    for (k = 0; k < 5; k++){
      var im = new T.InstancedMesh(geos[k], mats[k], IB.max); im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0;
      im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(IB.max * 3), 3); im.instanceColor.setUsage(T.DynamicDrawUsage); sc.add(im); HD.inst.push(im);
      var gm = new T.InstancedMesh(geos[k], new T.MeshBasicMaterial({ toneMapped: false }), 400); gm.instanceMatrix.setUsage(T.DynamicDrawUsage); gm.frustumCulled = false; gm.count = 0;
      gm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(400 * 3), 3); sc.add(gm); HD.glow.push(gm);
    }
    hdLabelsInit();
    hdSea();
    if (!/nopost/.test(location.search)) hdPostInit();
    if (!/noq/.test(location.search)) hdQuality(HDQL.lock != null ? HDQL.lock : 2, true);
    cv.classList.add('hd-on');
    return true;
  }
  /* ---------- the finishing pass ----------
     The picture is first drawn into a hidden buffer that keeps bright light as bright as it really is. Then one last pass over the
     whole screen makes it look like a finished game: bright things glow softly (lamps, gems, windows, the sun on water), jagged
     edges are smoothed, colours are made rich with warm light and cool shade, and the corners darken a touch so the eye stays in
     the middle. (Adam, 24 Dec 2026: "graphics needs to be really good. Really really good".) */
  var HDQL = { lock: (function(){ var m = /[?&]hdq=(\d)/.exec(location.search || ''); return m ? Math.min(3, +m[1]) : null; })() };
  function hdPostInit(){
    var T = HD.T, r = HD.r, half = r.extensions.has('EXT_color_buffer_half_float') || r.extensions.has('EXT_color_buffer_float'), ty = half ? T.HalfFloatType : T.UnsignedByteType,
      mk = function(depth){ var t = new T.WebGLRenderTarget(4, 4, { type: ty, depthBuffer: !!depth, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }); t.texture.colorSpace = T.LinearSRGBColorSpace; return t; },
      tri = new T.BufferGeometry(), VS = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      mat = function(fs, u){ return new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false }); }, P;
    tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    P = HD.post = { half: half, s: mk(true), a4: mk(), b4: mk(), a8: mk(), b8: mk(), cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc: new T.Scene(), w: 0, h: 0, bloom: true, seen: 0, dark: 0 };
    try {      /* can this iPad draw into the hidden buffer at all? If not, carry on the plain way */
      var gl2 = r.getContext(); r.setRenderTarget(P.s); var fbOk = gl2.checkFramebufferStatus(gl2.FRAMEBUFFER) === gl2.FRAMEBUFFER_COMPLETE; r.setRenderTarget(null);
      if (!fbOk){ hdPostOff(); return; }
    } catch (e9) { hdPostOff(); return; }
    P.mesh = new T.Mesh(tri, null); P.mesh.frustumCulled = false; P.sc.add(P.mesh);
    /* shrink to a quarter: an average of 4 soft taps that plays down single dazzling pixels, keeping only what is bright enough to glow */
    P.down = mat('precision highp float; varying vec2 vUv; uniform sampler2D tD; uniform vec2 uPx; uniform float uThr; uniform float uExp;' +
      'void main(){ vec3 a = texture2D(tD, vUv + uPx * vec2(-1.0, -1.0)).rgb, b = texture2D(tD, vUv + uPx * vec2(1.0, -1.0)).rgb, c = texture2D(tD, vUv + uPx * vec2(-1.0, 1.0)).rgb, d = texture2D(tD, vUv + uPx * vec2(1.0, 1.0)).rgb;' +
      'float wa = 1.0 / (1.0 + max(a.r, max(a.g, a.b))), wb = 1.0 / (1.0 + max(b.r, max(b.g, b.b))), wc = 1.0 / (1.0 + max(c.r, max(c.g, c.b))), wd = 1.0 / (1.0 + max(d.r, max(d.g, d.b)));' +
      'vec3 col = (a * wa + b * wb + c * wc + d * wd) / (wa + wb + wc + wd); if (uThr >= 0.0){ col = min(col * uExp, vec3(5.0)); float br = max(col.r, max(col.g, col.b)), k = clamp((br - uThr) / 0.55, 0.0, 1.0); col *= k * k * (3.0 - 2.0 * k); }' +
      'gl_FragColor = vec4(col, 1.0); }', { tD: { value: null }, uPx: { value: new T.Vector2() }, uThr: { value: 1.05 }, uExp: { value: 1 } });
    P.blur = mat('precision highp float; varying vec2 vUv; uniform sampler2D tD; uniform vec2 uDir;' +
      'void main(){ vec3 c = texture2D(tD, vUv).rgb * 0.227027; c += (texture2D(tD, vUv + uDir * 1.384615).rgb + texture2D(tD, vUv - uDir * 1.384615).rgb) * 0.316216; c += (texture2D(tD, vUv + uDir * 3.230769).rgb + texture2D(tD, vUv - uDir * 3.230769).rgb) * 0.070270; gl_FragColor = vec4(c, 1.0); }',
      { tD: { value: null }, uDir: { value: new T.Vector2() } });
    P.comp = mat('precision highp float; varying vec2 vUv; uniform sampler2D tD; uniform sampler2D tB4; uniform sampler2D tB8; uniform vec2 uPx; uniform float uExp; uniform float uBloom; uniform float uAA; uniform vec4 uGrade; uniform vec3 uWarm; uniform vec3 uCool; uniform float uFade;' +
      'vec3 sq(vec2 uv){ vec3 c = texture2D(tD, uv).rgb; return c / (1.0 + max(c.r, max(c.g, c.b))); }' +      /* squeezed into 0..1 so bright edges smooth as well as dark ones */
      'vec3 neutral(vec3 color){ float x = min(color.r, min(color.g, color.b)); float off = x < 0.08 ? x - 6.25 * x * x : 0.04; color -= off; float peak = max(color.r, max(color.g, color.b)); if (peak < 0.76) return color; float d = 0.24; float np = 1.0 - d * d / (peak + d - 0.76); color *= np / peak; float g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0); return mix(color, vec3(np), g); }' +
      'float hsh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }' +
      'void main(){ vec3 col; const vec3 LW = vec3(0.299, 0.587, 0.114);' +
      'if (uAA > 0.5){ vec3 nw = sq(vUv + uPx * vec2(-1.0, -1.0)), ne = sq(vUv + uPx * vec2(1.0, -1.0)), sw = sq(vUv + uPx * vec2(-1.0, 1.0)), se = sq(vUv + uPx * vec2(1.0, 1.0)), m = sq(vUv);' +
      ' float lnw = dot(nw, LW), lne = dot(ne, LW), lsw = dot(sw, LW), lse = dot(se, LW), lm = dot(m, LW), lmin = min(lm, min(min(lnw, lne), min(lsw, lse))), lmax = max(lm, max(max(lnw, lne), max(lsw, lse)));' +
      ' vec2 dir = vec2(-((lnw + lne) - (lsw + lse)), (lnw + lsw) - (lne + lse)); float red = max((lnw + lne + lsw + lse) * 0.03125, 0.0078125), rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + red); dir = clamp(dir * rcp, vec2(-8.0), vec2(8.0)) * uPx;' +
      ' vec3 ra = 0.5 * (sq(vUv + dir * (1.0 / 3.0 - 0.5)) + sq(vUv + dir * (2.0 / 3.0 - 0.5))), rb = ra * 0.5 + 0.25 * (sq(vUv + dir * -0.5) + sq(vUv + dir * 0.5)); float lb = dot(rb, LW); col = (lb < lmin || lb > lmax) ? ra : rb; col = col / max(0.02, 1.0 - max(col.r, max(col.g, col.b))); }' +
      'else col = texture2D(tD, vUv).rgb;' +
      'col *= uExp; if (uBloom > 0.0) col += (texture2D(tB4, vUv).rgb * 0.55 + texture2D(tB8, vUv).rgb * 0.75) * uBloom;' +
      'col = neutral(col); col = clamp(col, 0.0, 1.0); col = mix(col * 12.92, 1.055 * pow(col, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, col));' +      /* to screen colours */
      'float l = dot(col, LW); col = mix(vec3(l), col, uGrade.x);' +                                                                                 /* richer colour */
      'col = mix(col, col * col * (3.0 - 2.0 * col), uGrade.y);' +                                                                                  /* a gentle S-curve: deeper darks, cleaner lights */
      'col *= mix(uCool, uWarm, smoothstep(0.15, 0.85, l));' +                                                                                      /* cool shade, warm light */
      'vec2 q = (vUv - 0.5) * vec2(1.0, 0.82); col *= 1.0 - uGrade.z * smoothstep(0.38, 0.92, length(q));' +                                         /* soft dark corners */
      'col = mix(col, vec3(0.02, 0.03, 0.06), uFade);' +
      'col += (hsh(gl_FragCoord.xy) - 0.5) / 255.0; gl_FragColor = vec4(col, 1.0); }',
      { tD: { value: null }, tB4: { value: null }, tB8: { value: null }, uPx: { value: new T.Vector2() }, uExp: { value: 1 }, uBloom: { value: 0.5 }, uAA: { value: 1 }, uGrade: { value: new T.Vector4(1.1, 0.28, 0.24, 0) }, uWarm: { value: new T.Vector3(1.035, 1.0, 0.95) }, uCool: { value: new T.Vector3(0.95, 0.99, 1.06) }, uFade: { value: 0 } });
  }
  function hdPostOff(){      /* give up the finishing pass and draw straight to the screen, as before */
    var P = HD.post; if (!P) return; HD.post = null;
    try { [P.s, P.a4, P.b4, P.a8, P.b8].forEach(function(t){ t.dispose(); }); HD.r.setRenderTarget(null); } catch (e) {}
  }
  function hdPostCheck(){      /* a few frames in, look at five spots of the finished picture: all black means the pass has failed on this iPad */
    var P = HD.post, gl, px, i, sum = 0, pts = [[0.5, 0.5], [0.25, 0.3], [0.75, 0.3], [0.3, 0.75], [0.7, 0.7]];
    if (!P || P.seen > 90) return; P.seen++;
    if (P.seen !== 30 && P.seen !== 60 && P.seen !== 90) return;
    try { gl = HD.r.getContext(); px = new Uint8Array(4); for (i = 0; i < 5; i++){ gl.readPixels(Math.floor(gl.drawingBufferWidth * pts[i][0]), Math.floor(gl.drawingBufferHeight * pts[i][1]), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); sum += px[0] + px[1] + px[2]; } } catch (e) { return; }
    if (sum < 12){ if (++P.dark >= 2) hdPostOff(); } else P.dark = 0;
  }
  function hdPostSize(){
    var P = HD.post, v = HD.v2 || (HD.v2 = new HD.T.Vector2()), w, h; HD.r.getDrawingBufferSize(v); w = Math.max(8, v.x); h = Math.max(8, v.y);
    if (P.w === w && P.h === h) return; P.w = w; P.h = h;
    P.s.setSize(w, h); P.a4.setSize(Math.ceil(w / 4), Math.ceil(h / 4)); P.b4.setSize(Math.ceil(w / 4), Math.ceil(h / 4)); P.a8.setSize(Math.ceil(w / 8), Math.ceil(h / 8)); P.b8.setSize(Math.ceil(w / 8), Math.ceil(h / 8));
  }
  function hdPass(m, to){ var P = HD.post; P.mesh.material = m; HD.r.setRenderTarget(to); HD.r.render(P.sc, P.cam); }
  function hdRender(){
    var P = HD.post, r = HD.r, w, h, D, B, C;
    if (!P){ r.render(HD.sc, HD.cam); return; }
    hdPostSize(); w = P.w; h = P.h; D = P.down.uniforms; B = P.blur.uniforms; C = P.comp.uniforms;
    r.setRenderTarget(P.s); r.render(HD.sc, HD.cam);
    if (P.bloom){
      D.tD.value = P.s.texture; D.uPx.value.set(1 / w, 1 / h); D.uThr.value = P.thr != null ? P.thr : 1.05; D.uExp.value = r.toneMappingExposure; hdPass(P.down, P.a4);
      B.tD.value = P.a4.texture; B.uDir.value.set(1 / P.a4.width, 0); hdPass(P.blur, P.b4); B.tD.value = P.b4.texture; B.uDir.value.set(0, 1 / P.a4.height); hdPass(P.blur, P.a4);
      D.tD.value = P.a4.texture; D.uPx.value.set(0.5 / P.a4.width, 0.5 / P.a4.height); D.uThr.value = -1; hdPass(P.down, P.a8);
      B.tD.value = P.a8.texture; B.uDir.value.set(1 / P.a8.width, 0); hdPass(P.blur, P.b8); B.tD.value = P.b8.texture; B.uDir.value.set(0, 1 / P.a8.height); hdPass(P.blur, P.a8);
    }
    C.tD.value = P.s.texture; C.tB4.value = P.a4.texture; C.tB8.value = P.a8.texture; C.uPx.value.set(1 / w, 1 / h); C.uExp.value = r.toneMappingExposure; C.uBloom.value = P.bloom ? (P.glow != null ? P.glow : 0.36) : 0; C.uFade.value = HD.fade || 0;
    hdPass(P.comp, null);
    if ((HD.fade || 0) < 0.5) hdPostCheck();
  }
  /* How fine to draw, from 0 (older iPads) to 3 (the newest): it starts in the middle, steps up when frames come easily and steps
     down when they are slow, and never climbs back to a level that proved too much. */
  var HD_LEVELS = [{ pr: 1, sh: 1024, bloom: false, grass: 0.5 }, { pr: 1.25, sh: 1024, bloom: true, grass: 0.75 }, { pr: 1.5, sh: 2048, bloom: true, grass: 1 }, { pr: 2, sh: 2048, bloom: true, grass: 1 }];
  function hdQuality(n, first){
    var Q = HD.q || (HD.q = { lv: -1, top: 3, acc: 0, n: 0, last: 0, good: 0, warm: 0 }), L;
    n = Math.max(0, Math.min(Q.top, n)); if (n === Q.lv) return; Q.lv = n; L = HD_LEVELS[n];
    HD.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, L.pr)); HD.w = 0;
    if (HD.sun.shadow.mapSize.x !== L.sh){ HD.sun.shadow.mapSize.set(L.sh, L.sh); if (HD.sun.shadow.map){ HD.sun.shadow.map.dispose(); HD.sun.shadow.map = null; } }
    if (HD.post) HD.post.bloom = L.bloom;
    HD.grassK = L.grass; if (HD.meadow) HD.meadow.cx = 1e9;
    Q.acc = 0; Q.n = 0; Q.good = 0; void first;
  }
  function hdGovern(){
    var Q = HD.q, now = (window.performance && performance.now) ? performance.now() : Date.now(), d, avg;
    if (!Q) return;
    d = now - (Q.last || now); Q.last = now;
    if (HDQL.lock != null || d <= 0 || d > 400) return;      /* a pause or a hidden tab doesn't count */
    if (Q.warm < 150){ Q.warm++; return; }                   /* the first few seconds are loading, not drawing */
    Q.acc += d; Q.n++;
    if (Q.n < 120) return;
    avg = Q.acc / Q.n; Q.acc = 0; Q.n = 0;
    if (avg > 23.5 && Q.lv > 0){ Q.top = Q.lv - 1; hdQuality(Q.lv - 1); }
    else if (avg < 17.6 && Q.lv < Q.top){ if (++Q.good >= 3) hdQuality(Q.lv + 1); }
    else Q.good = 0;
  }
  /* The new look's light: warm sun, a soft blue-green haze in the distance and rich greens (matched to Adam's picture). */
  function hdOwnTrees(){ return NEW3D && HD; }
  function hdLook(){
    if (HD.looked) return; HD.looked = true;
    hdLight('day');
  }
  /* The sky: a dome painted from three colours (overhead, part-way down, and the horizon), a sun with a soft glow round it, and
     puffy clouds that drift, brighter on the side facing the sun. Every colour is ours to choose, so midday is a clear summer
     blue and golden hour really glows, and nothing is ever so bright that it washes the picture out. */
  function hdCloudTex(){
    var T = HD.T, N = 256, d = new Uint8Array(N * N * 4), f = new Float32Array(N * N), o, P, g, x, y, i, amp = 0.5, tot = 0, mn = 1e9, mx = -1e9;
    for (o = 0; o < 5; o++){ P = 4 << o; g = new Float32Array(P * P); for (i = 0; i < P * P; i++) g[i] = Math.random();
      for (y = 0; y < N; y++) for (x = 0; x < N; x++){ var fx = x / N * P, fy = y / N * P, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, x1 = (x0 + 1) % P, y1 = (y0 + 1) % P; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
        f[y * N + x] += amp * ((g[y0 * P + x0] * (1 - tx) + g[y0 * P + x1] * tx) * (1 - ty) + (g[y1 * P + x0] * (1 - tx) + g[y1 * P + x1] * tx) * ty); }
      tot += amp; amp *= 0.5; }
    for (i = 0; i < N * N; i++){ if (f[i] < mn) mn = f[i]; if (f[i] > mx) mx = f[i]; }
    for (i = 0; i < N * N; i++){ g = Math.round((f[i] - mn) / (mx - mn) * 255); d[i * 4] = g; d[i * 4 + 1] = g; d[i * 4 + 2] = g; d[i * 4 + 3] = 255; }
    void tot;
    var t = new T.DataTexture(d, N, N, T.RGBAFormat, T.UnsignedByteType); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  function hdSkyInit(){
    var T = HD.T, V3 = function(a, b, c){ return { value: new T.Vector3(a, b, c) }; }, m;
    m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: { tC: { value: hdCloudTex() }, uTime: { value: 0 }, uTop: V3(0.16, 0.38, 0.85), uMid: V3(0.38, 0.62, 0.95), uHor: V3(0.5, 0.68, 0.8), uSunDir: V3(0.4, 0.7, 0.46), uSunC: V3(1, 0.9, 0.7), uLit: V3(1, 1, 1), uShade: V3(0.62, 0.7, 0.82), uCover: { value: 0.52 } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D tC; uniform float uTime; uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uSunDir; uniform vec3 uSunC; uniform vec3 uLit; uniform vec3 uShade; uniform float uCover; varying vec3 vDir;\n#include <common>\n' +
        'void main(){ vec3 d = normalize(vDir); float hh = max(d.y, 0.0);\n' +
        'vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.22, hh)); col = mix(col, uTop, smoothstep(0.16, 0.8, hh));\n' +
        'float sd = max(dot(d, uSunDir), 0.0); col += uSunC * (pow(sd, 5.0) * 0.16 + pow(sd, 40.0) * 0.34);\n' +                 /* the glow round the sun */
        'col += uSunC * smoothstep(0.99905, 0.9996, sd) * 2.6;\n' +                                                              /* the sun itself */
        'if (d.y > 0.01){ vec2 uv = d.xz / (d.y + 0.14) * 0.16 + uTime * vec2(0.0016, 0.0006);\n' +
        '  float n = texture2D(tC, uv).r * 0.72 + texture2D(tC, uv * 2.7 + 0.37).r * 0.28, c = smoothstep(uCover, uCover + 0.2, n);\n' +
        '  float n2 = texture2D(tC, uv + uSunDir.xz * 0.035).r * 0.72 + texture2D(tC, (uv + uSunDir.xz * 0.035) * 2.7 + 0.37).r * 0.28;\n' +
        '  vec3 cc = mix(uShade, uLit, clamp((n - n2) * 4.5 + 0.62, 0.0, 1.0)) + uSunC * pow(sd, 6.0) * 0.3;\n' +                   /* lit from the sun side, with a bright edge near the sun */
        '  col = mix(col, cc, c * smoothstep(0.01, 0.16, d.y) * 0.94); }\n' +
        'gl_FragColor = vec4(col, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    HD.sky = new T.Mesh(new T.SphereGeometry(2000, 32, 16), m); HD.sky.frustumCulled = false; HD.sky.renderOrder = -10; HD.sc.add(HD.sky);
  }
  /* The light for a time of day. Most of the light now comes straight from the sun, with a cool blue fill from the sky, so
     everything casts a real, soft shadow (before, the glow of the whole sky was so strong that shadows washed out).
     Sky colours are light amounts (not screen colours): top, mid, hor = overhead, part-way down and the horizon, which is the mist's colour too. */
  var HD_LIGHT = {
    day: { sun: [0.416, 0.707, 0.462], sunC: [1, 0.93, 0.78], sunI: 2.75, sky: [0.68, 0.84, 1], gnd: [0.4, 0.5, 0.26], hemI: 1.0, env: 0.05, exp: 0.97, top: [0.13, 0.36, 0.86], mid: [0.34, 0.6, 0.96], hor: [0.5, 0.69, 0.82], glowC: [1, 0.92, 0.72], lit: [1.02, 1.02, 1.02], shade: [0.6, 0.7, 0.84], cover: 0.54, hillC: [0.3, 0.46, 0.66], glow: 0.36, warm: [1.035, 1.0, 0.95], cool: [0.95, 0.99, 1.06], sat: 1.1 },
    gold: { sun: [0.74, 0.3, 0.6], sunC: [1, 0.74, 0.44], sunI: 4.1, sky: [0.7, 0.7, 1], gnd: [0.6, 0.46, 0.3], hemI: 1.12, env: 0.05, exp: 1.02, top: [0.1, 0.2, 0.58], mid: [0.5, 0.44, 0.62], hor: [0.98, 0.6, 0.34], glowC: [1.2, 0.72, 0.3], lit: [1.15, 0.86, 0.6], shade: [0.42, 0.34, 0.52], cover: 0.5, hillC: [0.34, 0.28, 0.5], glow: 0.5, warm: [1.07, 1.0, 0.9], cool: [0.96, 0.97, 1.08], sat: 1.14 }
  };
  function hdLightBlend(a, b, k){      /* part-way between two lights: the sun climbing from golden hour to day */
    var A = HD_LIGHT[a], B = HD_LIGHT[b], M = {}, key;
    for (key in A){ M[key] = Array.isArray(A[key]) ? A[key].map(function(v, i){ return v + (B[key][i] - v) * k; }) : A[key] + (B[key] - A[key]) * k; }
    hdLight(M);
  }
  function hdLost(){      /* the iPad took the graphics away (too many apps open): keep their place and offer one big button to carry on */
    var root = document.getElementById('isle'); if (!root || document.getElementById('isle-lost') || !IS || IS.over) return; try { if (IS.ridePlay && IS.ridePlay.adv) advSave(IS.ridePlay); savePrefs(); } catch (e) {}
    var b = h('button', { type: 'button', class: 'avbig', text: 'Carry on ➜' }), el = h('div', { id: 'isle-lost', style: { position: 'absolute', inset: '0', zIndex: 60, display: 'flex', flexDirection: 'column', gap: '18px', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(180deg,#6fd0f5,#2a86d8)', fontFamily: 'var(--display)', color: '#fff', fontWeight: 900, fontSize: '30px' } }, h('span', { text: '⭐ Your place is saved' }), b); b.addEventListener('click', function(){ location.reload(); }); root.appendChild(el);
  }
  function hdLight(name){
    var L = typeof name === 'string' ? (HD_LIGHT[name] || HD_LIGHT.day) : name, S = HD.sky && HD.sky.material.uniforms, set = function(u, c){ u.value.set(c[0], c[1], c[2]); };
    if (typeof name === 'string') HD.lightName = name;
    HD.lightNow = L;
    HD.sunDir.set(L.sun[0], L.sun[1], L.sun[2]).normalize();
    HD.sun.color.setRGB(L.sunC[0], L.sunC[1], L.sunC[2]); HD.sun.intensity = L.sunI;
    HD.sc.traverse(function(o){ if (o.isHemisphereLight){ o.color.setRGB(L.sky[0], L.sky[1], L.sky[2]); o.groundColor.setRGB(L.gnd[0], L.gnd[1], L.gnd[2]); o.intensity = L.hemI; } });
    HD.sc.environmentIntensity = L.env; HD.r.toneMappingExposure = L.exp;
    HD.sc.fog.color.setRGB(L.hor[0], L.hor[1], L.hor[2]);
    if (S){ set(S.uTop, L.top); set(S.uMid, L.mid); set(S.uHor, L.hor); set(S.uSunC, L.glowC); set(S.uLit, L.lit); set(S.uShade, L.shade); S.uCover.value = L.cover; S.uSunDir.value.copy(HD.sunDir); }
    if (HD.far){ set(HD.far.material.uniforms.uLow, L.hor); set(HD.far.material.uniforms.uHigh, L.hillC); }
    if (HD.post){ HD.post.glow = L.glow; var G = HD.post.comp.uniforms; G.uWarm.value.set(L.warm[0], L.warm[1], L.warm[2]); G.uCool.value.set(L.cool[0], L.cool[1], L.cool[2]); G.uGrade.value.x = L.sat; }
    if (HD.sea && HD.sea.material.uniforms){ HD.sea.material.uniforms.uSunC.value.set(L.sunC[0], L.sunC[1], L.sunC[2]); HD.sea.material.uniforms.uSkyC.value.set(L.mid[0] * 1.5, L.mid[1] * 1.3, L.mid[2] * 1.05); }
  }
  var HD_SEA_SPAN = 880;
  function hdSeaHeights(){      /* how high the ground is at every spot, as a picture the water can read to know how deep it is */
    var T = HD.T, N = 320, d = new Uint8Array(N * N * 4), raw = new Float32Array(N * N), tmp = new Float32Array(N * N), i, j, k, v, t, s, pass;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) raw[j * N + i] = Math.max(0, Math.min(1, (ISLE.groundAt((i + 0.5) / N * HD_SEA_SPAN - HD_SEA_SPAN / 2, (j + 0.5) / N * HD_SEA_SPAN - HD_SEA_SPAN / 2) + 3) / 8));
    var bl = raw.slice();      /* the same heights smoothed out (two box blurs each way), for a wide band of shallow water */
    for (pass = 0; pass < 2; pass++){
      for (j = 0; j < N; j++) for (i = 0; i < N; i++){ s = 0; for (k = -3; k <= 3; k++) s += bl[j * N + Math.max(0, Math.min(N - 1, i + k))]; tmp[j * N + i] = s / 7; }
      for (j = 0; j < N; j++) for (i = 0; i < N; i++){ s = 0; for (k = -3; k <= 3; k++) s += tmp[Math.max(0, Math.min(N - 1, j + k)) * N + i]; bl[j * N + i] = s / 7; }
    }
    for (i = 0; i < N * N; i++){ d[i * 4] = Math.round(raw[i] * 255); d[i * 4 + 1] = Math.round(bl[i] * 255); d[i * 4 + 3] = 255; }
    void v;
    t = new T.DataTexture(d, N, N, T.RGBAFormat, T.UnsignedByteType); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.needsUpdate = true; return t;
  }
  function hdSea(){
    var T = HD.T, q = hdLin(IS.pal.sea), m;
    if (HD.sea){ HD.sc.remove(HD.sea); HD.sea.geometry.dispose(); HD.sea.material.dispose(); }
    if (!HD.seaN){ HD.seaN = hdNoiseNormal(T); }
    if (HD.seaH) HD.seaH.dispose(); HD.seaH = hdSeaHeights();
    m = new T.ShaderMaterial({ fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { tH: { value: null }, tN: { value: null }, uT: { value: 0 }, uSpan: { value: HD_SEA_SPAN }, uOff: { value: new T.Vector2(0, 0) },
        uDeep: { value: new T.Vector3(q[0] * 0.5, q[1] * 0.62, q[2] * 0.8) }, uShal: { value: new T.Vector3(q[0] * 0.5 + 0.12, q[1] * 0.6 + 0.42, q[2] * 0.5 + 0.38) }, uSkyC: { value: new T.Vector3(0.62, 0.8, 1.0) }, uSunDir: { value: new T.Vector3(0, 1, 0) }, uSunC: { value: new T.Vector3(1, 0.92, 0.75) } }]),
      vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform sampler2D tH; uniform sampler2D tN; uniform float uT; uniform float uSpan; uniform vec2 uOff; uniform vec3 uDeep; uniform vec3 uShal; uniform vec3 uSkyC; uniform vec3 uSunDir; uniform vec3 uSunC; varying vec3 vW;\n#include <common>\n#include <fog_pars_fragment>\n' +
        'void main(){ vec2 huv = (vW.xz - uOff) / uSpan + 0.5; float inside = step(0.0, huv.x) * step(huv.x, 1.0) * step(0.0, huv.y) * step(huv.y, 1.0);\n' +
        'vec2 hh = texture2D(tH, huv).rg * 8.0 - 3.0; float d = mix(1.0, clamp((-0.1 - hh.x) / 2.4, 0.0, 1.0), inside), dw = mix(1.0, clamp((0.35 - hh.y) / 2.9, 0.0, 1.0), inside);\n' +      /* d: right at the edge; dw: the wide, smoothed depth */
        'vec2 r2 = vec2(vW.x * 0.6 - vW.z * 0.8, vW.x * 0.8 + vW.z * 0.6);\n' +      /* the second layer of ripples runs across the first, so they never line up in stripes */
        'vec3 n1 = texture2D(tN, vW.xz * 0.045 + vec2(uT * 0.011, uT * 0.007)).xyz * 2.0 - 1.0, n2 = texture2D(tN, r2 * 0.083 - vec2(uT * 0.013, -uT * 0.009)).xyz * 2.0 - 1.0;\n' +
        'vec3 n = normalize(vec3((n1.x + n2.x) * 0.3, 1.0, (n1.y + n2.y) * 0.3)), V = normalize(cameraPosition - vW);\n' +
        'float fr = pow(1.0 - max(dot(V, n), 0.0), 3.0); vec3 col = mix(uShal, uDeep, smoothstep(0.12, 0.95, dw)); col = mix(col, uSkyC, fr * 0.6);\n' +
        'vec3 Hh = normalize(V + uSunDir); col += uSunC * pow(max(dot(n, Hh), 0.0), 260.0) * 2.4;\n' +                                                   /* the sun glinting */
        'float nz = (n1.x + n2.y) * 0.5, edge = 1.0 - smoothstep(0.0, 0.075 + nz * 0.05, d);\n' +
        'float band = smoothstep(0.62, 0.94, sin(dw * 30.0 - uT * 1.2 + nz * 5.0) * 0.5 + 0.5) * (1.0 - smoothstep(0.1, 0.5, dw)) * 0.45 * step(0.02, d);\n' +                /* slow lines of foam rolling in */
        'col = mix(col, vec3(0.93, 0.97, 1.0), clamp(edge + band, 0.0, 1.0) * inside * 0.9);\n' +
        'gl_FragColor = vec4(col, 1.0);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    m.uniforms.tH.value = HD.seaH; m.uniforms.tN.value = HD.seaN;
    HD.sea = new T.Mesh(new T.PlaneGeometry(2400, 2400), m); HD.sea.rotation.x = -Math.PI / 2; HD.sea.position.y = -0.02; HD.sc.add(HD.sea);
  }
  /* Far away: two rows of hazy blue hills round the whole horizon, so the island sits in a bigger world. */
  function hdFarInit(){
    var T = HD.T, seg = 240, pos = [], kk = [], i, k, mesh, L = HD.lightNow || HD_LIGHT.day;
    [[1150, 60, 170, 0.55, 2.1], [930, 26, 105, 1, 0.4]].forEach(function(Rg){      /* the far row is paler than the near one */
      var hgt = function(a){ var v = 0.5 + 0.3 * Math.sin(3 * a + Rg[4]) + 0.22 * Math.sin(7 * a + Rg[4] * 2.3) + 0.13 * Math.sin(13 * a + Rg[4] * 3.1) + 0.08 * Math.sin(29 * a + Rg[4]) + 0.05 * Math.sin(53 * a + 1.3); return Rg[1] + Rg[2] * Math.max(0, v) * Math.max(0, v) * 0.8; };
      for (i = 0; i < seg; i++){ var a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, x0 = Math.cos(a0) * Rg[0], z0 = Math.sin(a0) * Rg[0], x1 = Math.cos(a1) * Rg[0], z1 = Math.sin(a1) * Rg[0], h0 = hgt(a0), h1 = hgt(a1);
        pos.push(x0, -4, z0, x1, -4, z1, x1, h1, z1, x0, -4, z0, x1, h1, z1, x0, h0, z0);
        kk.push(0, 0, Rg[3], 0, Rg[3], Rg[3]); }
    });
    k = new T.BufferGeometry(); k.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); k.setAttribute('aK', new T.Float32BufferAttribute(kk, 1));
    mesh = new T.Mesh(k, new T.ShaderMaterial({ side: T.DoubleSide, fog: false, uniforms: { uLow: { value: new T.Vector3(L.hor[0], L.hor[1], L.hor[2]) }, uHigh: { value: new T.Vector3(L.hillC[0], L.hillC[1], L.hillC[2]) } },
      vertexShader: 'attribute float aK; varying float vK; void main(){ vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uLow; uniform vec3 uHigh; varying float vK;\n#include <common>\nvoid main(){ gl_FragColor = vec4(mix(uLow, uHigh, vK), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    mesh.frustumCulled = false; mesh.renderOrder = -9; HD.sc.add(mesh); HD.far = mesh;
  }
  /* Little living things: butterflies over the flowers, birds wheeling high up and specks of pollen drifting in the sunshine. */
  function hdLifeInit(){
    var T = HD.T, P = [], S = [], g, wing = [[0, 0.05], [0.17, 0.11], [0.14, -0.03], [0, 0.05], [0.14, -0.03], [0, -0.06], [0, -0.06], [0.14, -0.03], [0.1, -0.12]], mk, N = 24, NB = 7, i;
    /* birds: long swept wings with a bend in them, a slim body and a tail */
    var gull = [[0, 0.028], [0.075, 0.022], [0.072, -0.012], [0, 0.028], [0.072, -0.012], [0, -0.022], [0.075, 0.022], [0.19, -0.03], [0.072, -0.012], [0, 0.065], [0.013, 0.02], [0, -0.055], [0, -0.04], [0.02, -0.078], [0, -0.068]], GP = [], GS = [];
    [1, -1].forEach(function(sd){ wing.forEach(function(w){ P.push(w[0] * sd, 0, w[1]); S.push(sd); }); gull.forEach(function(w){ GP.push(w[0] * sd, 0, w[1]); GS.push(sd); }); });
    mk = function(n, speed, lift, bird){
      var gg = new T.InstancedBufferGeometry(), ph = new Float32Array(n), q;
      gg.setAttribute('position', new T.Float32BufferAttribute(bird ? GP : P, 3)); gg.setAttribute('aSide', new T.Float32BufferAttribute(bird ? GS : S, 1));
      for (q = 0; q < n; q++) ph[q] = (q * 0.618) % 1; gg.setAttribute('aPh', new T.InstancedBufferAttribute(ph, 1));
      var mt = new T.MeshBasicMaterial({ side: T.DoubleSide });
      mt.onBeforeCompile = function(sh){ sh.uniforms.uTime = HD.windT; sh.vertexShader = 'uniform float uTime; attribute float aSide; attribute float aPh;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n float fa = sin(uTime * ' + speed + ' + aPh * 6.2832) * ' + lift + ' + 0.3; transformed.y = abs(position.x) * sin(fa); transformed.x = position.x * cos(fa);'); };
      var im = new T.InstancedMesh(gg, mt, n); im.frustumCulled = false; im.count = 0; im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); HD.sc.add(im); return im;
    };
    HD.windT = HD.windT || { value: 0 };
    HD.life = { fly: mk(N, '15.0', '0.95'), bird: mk(NB, '5.5', '0.42', true), N: N, NB: NB, spots: [], cx: 1e9, cz: 1e9 };
    for (i = 0; i < NB; i++) HD.life.bird.instanceColor.setXYZ(i, 0.05, 0.07, 0.11);
    /* pollen */
    var mp = new Float32Array(110 * 3), mr = new Float32Array(110); for (i = 0; i < 110; i++){ mp[i * 3] = Math.random(); mp[i * 3 + 1] = Math.random(); mp[i * 3 + 2] = Math.random(); mr[i] = Math.random(); }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(mp, 3)); g.setAttribute('aR', new T.Float32BufferAttribute(mr, 1));
    var pm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: HD.windT, uCam: { value: new T.Vector3() }, uPx: { value: 600 }, uCol: { value: new T.Vector3(1.6, 1.45, 0.95) } },
      vertexShader: 'attribute float aR; uniform float uT; uniform vec3 uCam; uniform float uPx; varying float vA; void main(){ vec3 box = vec3(34.0, 9.0, 34.0); vec3 p = position * box + vec3(sin(uT * 0.21 + aR * 40.0) * 0.7 + uT * 0.22, uT * 0.1 * (0.3 + aR), cos(uT * 0.17 + aR * 31.0) * 0.7 + uT * 0.08); p = mod(p - uCam, box) - box * 0.5 + uCam; vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float tw = 0.55 + 0.45 * sin(uT * 2.1 + aR * 50.0); gl_PointSize = max(1.0, uPx * (0.05 + aR * 0.06) / max(0.5, -mv.z)); vA = tw * smoothstep(1.5, 4.5, -mv.z) * (1.0 - smoothstep(13.0, 17.0, -mv.z)); }',
      fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5), a = smoothstep(0.5, 0.05, d) * vA; gl_FragColor = vec4(uCol * a, a); }' });
    HD.life.motes = new T.Points(g, pm); HD.life.motes.frustumCulled = false; HD.sc.add(HD.life.motes);
  }
  function hdLife(cx, cz){
    var Lf = HD.life, T = HD.T, t = IS.t, M4 = HD.m4, q = Lf.q || (Lf.q = new T.Quaternion()), e = Lf.e || (Lf.e = new T.Euler()), v = Lf.v || (Lf.v = new T.Vector3()), s = Lf.s || (Lf.s = new T.Vector3()), i, S, x, z, y, dx, dz, n = 0;
    var COL = [[1, 0.45, 0.05], [1, 1, 1], [1, 0.85, 0.15], [0.3, 0.6, 1], [1, 0.5, 0.75], [1, 0.45, 0.05]];
    function hsh(a, b){ var hh = Math.sin(a * 91.7 + b * 173.3) * 43758.5453; return hh - Math.floor(hh); }
    if (Math.abs(cx - Lf.cx) > 7 || Math.abs(cz - Lf.cz) > 7){      /* where butterflies live near here: the same spots every time for the same place */
      Lf.cx = cx; Lf.cz = cz; Lf.spots = [];
      for (x = Math.floor((cx - 30) / 7); x <= (cx + 30) / 7; x++) for (z = Math.floor((cz - 30) / 7); z <= (cz + 30) / 7; z++){
        var jx = x * 7 + hsh(x, z) * 6, jz = z * 7 + hsh(z, x) * 6; if (Lf.spots.length < Lf.N && hsh(x * 3 + 1, z * 5 + 2) > 0.5 && hdGrassOk(jx, jz)) Lf.spots.push({ x: jx, z: jz, y: ISLE.groundAt(jx, jz), ph: hsh(x + 9, z - 4) * 6.28, c: COL[Math.floor(hsh(x, z + 7) * COL.length)] }); }
    }
    for (i = 0; i < Lf.spots.length; i++){ S = Lf.spots[i];
      x = S.x + Math.sin(t * 0.55 + S.ph) * 2.1 + Math.sin(t * 1.7 + S.ph * 2.0) * 0.5; z = S.z + Math.cos(t * 0.43 + S.ph * 1.7) * 2.1 + Math.cos(t * 1.3 + S.ph) * 0.5; y = S.y + 0.75 + Math.sin(t * 1.9 + S.ph * 3.0) * 0.3 + Math.sin(t * 7.0 + S.ph) * 0.06;
      dx = Math.cos(t * 0.55 + S.ph) * 1.155 + Math.cos(t * 1.7 + S.ph * 2.0) * 0.85; dz = -Math.sin(t * 0.43 + S.ph * 1.7) * 0.9 - Math.sin(t * 1.3 + S.ph) * 0.65;
      var cd = Math.sqrt((x - IG.eye[0]) * (x - IG.eye[0]) + (y - IG.eye[1]) * (y - IG.eye[1]) + (z - IG.eye[2]) * (z - IG.eye[2])), ck = 1.15 * Math.max(0.001, Math.min(1, (cd - 2.6) / 2.2));      /* never a huge wing right in front of the camera */
      e.set(0.25, Math.atan2(dx, dz), 0, 'YXZ'); q.setFromEuler(e); v.set(x, y, z); s.set(ck, ck, ck); M4.compose(v, q, s); Lf.fly.setMatrixAt(n, M4); Lf.fly.instanceColor.setXYZ(n, S.c[0], S.c[1], S.c[2]); n++; }
    Lf.fly.count = n; Lf.fly.instanceMatrix.needsUpdate = true; Lf.fly.instanceColor.needsUpdate = true;
    for (i = 0; i < Lf.NB; i++){ var a = t * (0.07 + (i % 3) * 0.012) * (i % 2 ? 1 : -1) + i * 2.1, R = 46 + i * 9, dir = i % 2 ? 1 : -1;
      v.set(cx + Math.cos(a) * R, 30 + i * 2.6 + Math.sin(t * 0.3 + i) * 2.5, cz + Math.sin(a) * R); e.set(0, Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir), 0.28 * dir, 'YXZ'); q.setFromEuler(e); s.set(7, 7, 7); M4.compose(v, q, s); Lf.bird.setMatrixAt(i, M4); }
    Lf.bird.count = Lf.NB; Lf.bird.instanceMatrix.needsUpdate = true; Lf.bird.instanceColor.needsUpdate = true;
    Lf.motes.material.uniforms.uCam.value.set(IG.eye[0], IG.eye[1], IG.eye[2]); Lf.motes.material.uniforms.uPx.value = (HD.post ? HD.post.h : IG.ch) / (2 * Math.tan(IFOV / 2));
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
    m = new T.ShaderMaterial({ uniforms: { uTex: { value: tex }, uGain: { value: 1 } }, transparent: true, depthWrite: false, premultipliedAlpha: true, toneMapped: false,
      vertexShader: 'attribute vec4 aRect; attribute float aAlpha; attribute vec4 aM0; attribute vec4 aM1; attribute vec4 aM2; attribute vec4 aM3; varying vec2 vUv; varying float vA;' +
        'void main(){ mat4 M = mat4(aM0, aM1, aM2, aM3); vUv = aRect.xy + vec2(uv.x, 1.0 - uv.y) * aRect.zw; vA = aAlpha; gl_Position = projectionMatrix * viewMatrix * M * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D uTex; uniform float uGain; varying vec2 vUv; varying float vA; void main(){ vec4 t = texture2D(uTex, vUv) * vA; if (t.a < 0.02) discard; gl_FragColor = vec4(t.rgb * uGain, t.a); }' });
    mesh = new T.Mesh(g, m); mesh.frustumCulled = false; g.instanceCount = 0; HD.sc.add(mesh); HD.labels = { mesh: mesh, g: g, tex: tex };
  }
  /* ---------- proper 3D models (glTF), placed by the game with hdModel and drawn only in HD ---------- */
  var HD_MODELS = {};          /* name -> { url, scale, y, yaw, h } : filled in as models are added; h = height to stand, in island units */
  /* The new look's people (Quaternius, CC0 – models/LICENSES.txt): each player is a proper animated person. */
  var HD_PEOPLE = { harry: 'Pirate_Male', effie: 'Ninja_Female', marni: 'Elf', josie: 'Cowboy_Female', alfie: 'Cowboy_Male', emily: 'Soldier_Female', olivia: 'Pirate_Female', harley: 'Witch' };      /* adventure heroes, like Adam's picture */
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
    if (growDraw(p, yy, cheer)) return true;      /* a friendly giant */
    if (!NEW3D || !HD) return false;
    var LK = IS.look[p.id] || {}, name = (!p.local && LK.hero && HD_MODELS[LK.hero]) ? LK.hero : heroOf(p.id), sp = p.speed || 0, anim = 'Idle', t, A = HDA[p.id] || (HDA[p.id] = { ph: p.slot * 0.37, last: IS.t, anim: 'Idle' }), dt = Math.max(0, Math.min(0.1, IS.t - A.last)), rate = 1;
    if (!hdReady(name)){ if (A.okName && hdReady(A.okName)) name = A.okName; else return false; }      /* a new hero still on its way: keep the one they had till it's here */
    else A.okName = name;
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
    var pose = null, ON = shopOn(p), acc = null, mt = !rk && !p.act && p.mount ? p.mount : '';
    acc = wornOn(p); void ON;
    var turn = 0;
    if (mt === 'board'){ yy = p.y + 0.34 + Math.sin(IS.t * 3.2 + p.slot) * 0.04; if (!cheer && p.ground){ anim = 'Idle'; t = 0.2; turn = 1.15; pose = { k: 'board', x: p.x, y: yy, z: p.z, yaw: p.yaw, turn: turn, sp: sp, t: IS.t, dt: dt }; } }
    else if (mt && MOUNT_MODEL[mt] && hdReady('mount:' + mt)){ pose = { k: 'mount', kind: mt, x: p.x, y: p.y, z: p.z, yaw: p.yaw, sp: sp, t: IS.t, dt: dt, cheer: !!cheer }; anim = 'Idle'; t = 0.2; }      /* a cheer in the saddle keeps them in the saddle */
    if (!mt && !p.act && !cheer && (rk === 'scooter' || rk === 'pram' || (rk === 'bike' && IS.island !== 'texas'))){
      A.push = (A.push || 0) + dt * (sp > 0.6 ? 1 : 0);
      pose = { k: rk, x: p.x, y: p.y, z: p.z, yaw: p.yaw, spin: IS.wheelSpin[p.id] || 0, sp: sp, push: A.push, t: IS.t, dt: dt };
      if (rk !== 'pram'){ anim = 'Idle'; t = 0.2; }
    }
    /* tricks turn the whole body, as they always have in the Classic look: a somersault goes right over round the hero's middle,
       the super jump spins, a side step leans (Adam, 24 Dec 2026: "it doesn't somersault when you double click") */
    var TRK = null, tk = p.trick ? p.trick.k : '', te, tT;
    if (tk && tk !== 'roll' && !pose){
      tT = ISLE.TRICK_T[tk] || 1;
      if (tk === 'flip' || tk === 'back'){      /* how long until they land? The turn fits inside that, so they always come down on their feet */
        var tvy = p.vy || 0, tdy = Math.max(0, p.y - ISLE.floorAt(IS.g, p.x, p.z, p.y));
        tT = Math.max(0.3, Math.min(tT, p.trick.t + (tvy + Math.sqrt(tvy * tvy + 46 * tdy)) / 23));
      }
      te = Math.max(0, Math.min(1, p.trick.t / tT));
      var tuck = Math.min(1, Math.sin(te * Math.PI) * 1.7); te = te * te * (3 - 2 * te) * 0.6 + te * 0.4;
      if (tk === 'flip' || tk === 'back'){ TRK = { rx: (tk === 'flip' ? 1 : -1) * te * 6.2832, h: 0.9 }; anim = 'Idle'; t = 0.2; pose = { k: 'tuck', x: p.x, y: yy, z: p.z, yaw: p.yaw, u: tuck, back: tk === 'back', sp: sp, t: IS.t, dt: dt }; }
      else if (tk === 'sup') turn += te * 12.566;
      else if (tk === 'side') TRK = { rz: -(p.trick.d || 1) * Math.sin(te * Math.PI) * 0.38, h: 0 };
    }
    var hx = p.x, hz = p.z, RV = RESCUE[rk];
    if (RV){ var cy1 = Math.cos(p.yaw), sy1 = Math.sin(p.yaw); hx += RV.seat[0] * cy1 + RV.seat[2] * sy1; hz += -RV.seat[0] * sy1 + RV.seat[2] * cy1; yy = p.y + RV.seat[1]; anim = 'Idle'; t = 0.2; TRK = null; turn = 0; acc = null; pose = { k: 'drive', x: hx, y: yy, z: hz, yaw: p.yaw, steer: p.steer || 0, sp: sp, t: IS.t, dt: dt }; }      /* at the wheel */
    hdModel(name, hx, pose && rk === 'pram' ? p.y : yy, hz, p.yaw + turn, 1, anim, t, pose, acc, sp, TRK);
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
  var HD_TREE_KINDS = ['oak', 'oak2', 'autumn', 'gold', 'blossom', 'lilac', 'pine', 'snowpine', 'birch', 'cactus', 'cactus2', 'mesq', 'palm', 'orange', 'olive', 'cypress', 'pinyon'];
  var HD_WARM = { cactus: 1, cactus2: 1, mesq: 1, palm: 1, orange: 1, olive: 1, cypress: 1, pinyon: 1 };
  /* ---- the warm lands: cactuses with ribs, prickles and flowers, palms with real fronds, orange and olive trees, cypresses ---- */
  /* A tube along a path, all in one upright plane (az: which way that plane faces), with ribs down its sides, a round end and prickles. */
  function hdTube(path, rad, az, o){
    var seg = o.seg || 16, ribs = o.ribs || 0, pos = [], nor = [], col = [], side = [-Math.sin(az), 0, Math.cos(az)], R = [], i, j, k, a, b, l, tn, up, c0 = o.dark, c1 = o.lite;
    function lin(c){ return [c[0] * c[0], c[1] * c[1], c[2] * c[2]]; } c0 = lin(c0); c1 = lin(c1);
    function ring(p, t, r){
      up = [t[1] * side[2] - t[2] * side[1], t[2] * side[0] - t[0] * side[2], t[0] * side[1] - t[1] * side[0]]; var out = [];
      for (j = 0; j <= seg; j++){ var th = j / seg * 6.28318, rb = ribs ? Math.cos(ribs * th) : 0, rr = r * (1 + (o.rib || 0.11) * rb), cs = Math.cos(th), sn = Math.sin(th), n = [side[0] * cs + up[0] * sn, side[1] * cs + up[1] * sn, side[2] * cs + up[2] * sn], m = ribs ? 0.5 + 0.5 * rb : 0.5;
        out.push([p[0] + n[0] * rr, p[1] + n[1] * rr, p[2] + n[2] * rr, n[0], n[1], n[2], c0[0] + (c1[0] - c0[0]) * m, c0[1] + (c1[1] - c0[1]) * m, c0[2] + (c1[2] - c0[2]) * m]); }
      out.p = p; out.t = t; out.up = up; out.r = r; return out;
    }
    for (i = 0; i < path.length; i++){ a = path[Math.max(0, i - 1)]; b = path[Math.min(path.length - 1, i + 1)]; l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; tn = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l]; R.push(ring(path[i], tn, rad * (path[i][3] || 1))); }
    if (o.cap !== false){ var e = R[R.length - 1]; [[0.4, 0.9], [0.75, 0.66], [0.95, 0.32], [1, 0.03]].forEach(function(q){ R.push(ring([e.p[0] + e.t[0] * e.r * q[0], e.p[1] + e.t[1] * e.r * q[0], e.p[2] + e.t[2] * e.r * q[0]], e.t, e.r * q[1])); }); }
    function vtx(v){ pos.push(v[0], v[1], v[2]); nor.push(v[3], v[4], v[5]); col.push(v[6], v[7], v[8]); }
    for (i = 0; i < R.length - 1; i++) for (j = 0; j < seg; j++){ vtx(R[i][j]); vtx(R[i + 1][j]); vtx(R[i + 1][j + 1]); vtx(R[i][j]); vtx(R[i + 1][j + 1]); vtx(R[i][j + 1]); }
    if (o.spine) for (i = 0; i < path.length - 1; i++){      /* prickles in little pairs down every rib */
      l = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1], path[i + 1][2] - path[i][2]); var nS = Math.max(1, Math.round(l / o.spine));
      for (k = 0; k < nS; k++) for (j = 0; j < ribs; j++){ var f = (k + 0.5 + (j % 2) * 0.4) / nS, th2 = j / ribs * 6.28318, q0 = R[i], cs2 = Math.cos(th2), sn2 = Math.sin(th2), n2 = [side[0] * cs2 + q0.up[0] * sn2, side[1] * cs2 + q0.up[1] * sn2, side[2] * cs2 + q0.up[2] * sn2], rr2 = q0.r * 1.08, c = [path[i][0] + (path[i + 1][0] - path[i][0]) * f + n2[0] * rr2, path[i][1] + (path[i + 1][1] - path[i][1]) * f + n2[1] * rr2, path[i][2] + (path[i + 1][2] - path[i][2]) * f + n2[2] * rr2];
        [-1, 1].forEach(function(w){ var tp = [c[0] + n2[0] * 0.13 + q0.t[0] * 0.07 * w, c[1] + n2[1] * 0.13 + q0.t[1] * 0.07 * w, c[2] + n2[2] * 0.13 + q0.t[2] * 0.07 * w]; [[c[0] - q0.t[0] * 0.018, c[1] - q0.t[1] * 0.018, c[2] - q0.t[2] * 0.018], tp, [c[0] + q0.t[0] * 0.018, c[1] + q0.t[1] * 0.018, c[2] + q0.t[2] * 0.018]].forEach(function(v, vi, V){ void V; pos.push(v[0], v[1], v[2]); nor.push(n2[0], n2[1], n2[2]); col.push(1, 0.94, 0.72); }); }); } }
    return { pos: pos, nor: nor, col: col };
  }
  function hdRaw(list){      /* pieces made of plain numbers, joined into one mesh; two: also seen from behind */
    var T = HD.T, pos = [], nor = [], col = [], i, G;
    list.forEach(function(P){
      for (i = 0; i < P.pos.length; i++){ pos.push(P.pos[i]); nor.push(P.nor[i]); col.push(P.col[i]); }
      if (P.two) for (i = 0; i < P.pos.length; i += 9) [0, 6, 3].forEach(function(o){ pos.push(P.pos[i + o], P.pos[i + o + 1], P.pos[i + o + 2]); nor.push(P.nor[i + o], P.nor[i + o + 1], P.nor[i + o + 2]); col.push(P.col[i + o] * 0.8, P.col[i + o + 1] * 0.8, P.col[i + o + 2] * 0.8); });
    });
    G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.computeBoundingSphere(); return G;
  }
  function hdPart(g, c, top, lo, hi, jit){ var G = hdJoin([{ g: g, c: c, top: top || c, lo: lo, hi: hi, jit: jit }]); return { pos: G.getAttribute('position').array, nor: G.getAttribute('normal').array, col: G.getAttribute('color').array }; }
  function hdWarmGeo(kind){
    var T = HD.T, P = [], i, k, g, CD = [0.13, 0.4, 0.2], CL = [0.34, 0.68, 0.34], bark = [0.42, 0.3, 0.2];
    function arm(az, h, reach, up, r){ var c = Math.cos(az), s = Math.sin(az), pt = [], q; for (q = 0; q <= 5; q++){ var a = q / 5 * Math.PI / 2; pt.push([c * (0.2 + reach * Math.sin(a)), h + reach * 0.8 * (1 - Math.cos(a)), s * (0.2 + reach * Math.sin(a)), 1]); } pt.push([c * (0.2 + reach), h + reach * 0.8 + up, s * (0.2 + reach), 0.94]); P.push(hdTube(pt, r, az, { seg: 14, ribs: 7, dark: CD, lite: CL, spine: 0.42 })); return pt[pt.length - 1]; }
    function bloom(p, r){ for (k = 0; k < 4; k++){ g = new T.IcosahedronGeometry(r, 0); g.scale(1, 0.7, 1); g.translate(p[0] + Math.cos(k * 1.57) * r * 0.9, p[1] + r * 0.55, p[2] + Math.sin(k * 1.57) * r * 0.9); P.push(hdPart(g, [1, 0.42, 0.62], [1, 0.72, 0.82], p[1], p[1] + r * 1.4)); } g = new T.IcosahedronGeometry(r * 0.6, 0); g.translate(p[0], p[1] + r * 0.95, p[2]); P.push(hdPart(g, [1, 0.85, 0.25])); }
    if (kind === 'cactus' || kind === 'cactus2'){
      var ht = kind === 'cactus' ? 3.7 : 3.1, e;
      P.push(hdTube([[0, -0.1, 0, 0.86], [0, 0.8, 0, 1], [0, ht * 0.6, 0, 1.04], [0, ht, 0, 0.92]], 0.36, 0, { seg: 18, ribs: 9, dark: CD, lite: CL, spine: 0.36 })); bloom([0, ht + 0.3, 0], 0.13);
      if (kind === 'cactus'){ e = arm(0, 1.45, 0.62, 0.95, 0.23); bloom([e[0], e[1] + 0.2, e[2]], 0.1); arm(Math.PI, 1.95, 0.55, 0.7, 0.2); }
      else { e = arm(0.5, 1.15, 0.6, 1.1, 0.22); bloom([e[0], e[1] + 0.2, e[2]], 0.1); arm(2.7, 1.6, 0.55, 0.55, 0.2); arm(4.4, 0.9, 0.5, 0.5, 0.18); }
      return hdRaw(P);
    }
    if (kind === 'mesq'){
      [[0, 0.42, 0, 0.62], [0.5, 0.36, 0.25, 0.42], [-0.45, 0.4, -0.2, 0.44], [0.05, 0.62, -0.35, 0.4], [-0.1, 0.34, 0.5, 0.38]].forEach(function(q, n){ P.push(hdPart(hdBlob(q[3], q[0], q[1], q[2], 0.8, n * 1.9), [0.38, 0.42, 0.18], [0.66, 0.68, 0.36], q[1] - q[3], q[1] + q[3], 0.25)); });
      return hdRaw(P);
    }
    if (kind === 'palm'){
      var pt2 = [], tx, ty; for (i = 0; i <= 9; i++){ var u = i / 9; pt2.push([u * u * 0.75, u * 4.5, 0, 1 - u * 0.42 + (i % 2 ? 0.05 : -0.03)]); } tx = 0.75; ty = 4.5;
      P.push(hdTube(pt2, 0.23, 0, { seg: 9, dark: [0.45, 0.33, 0.22], lite: [0.66, 0.5, 0.34], cap: false }));
      for (k = 0; k < 3; k++){ g = new T.IcosahedronGeometry(0.16, 1); g.translate(tx + Math.cos(k * 2.1) * 0.2, ty - 0.12, Math.sin(k * 2.1) * 0.2); P.push(hdPart(g, [0.42, 0.26, 0.14])); }
      for (k = 0; k < 11; k++){      /* fronds: a curving spine with leaves drooping from both sides */
        var az = k / 11 * 6.283 + (k % 2) * 0.2, L = 2.3 + (k % 3) * 0.25, lift = k % 2 ? 0.75 : 0.35, F = { pos: [], nor: [], col: [], two: true }, prev = null, cs = Math.cos(az), sn = Math.sin(az);
        for (i = 0; i <= 7; i++){ var w = i / 7, d = L * w, y = ty + lift * Math.sin(w * 2.2) * 1.1 - w * w * 1.45, wd = 0.5 * Math.sin(Math.min(1, w * 1.25 + 0.12) * Math.PI) + 0.03, dr = 0.22 + w * 0.2, cur = [[tx + cs * d - sn * wd, y - wd * dr * 2, sn * d + cs * wd], [tx + cs * d, y, sn * d], [tx + cs * d + sn * wd, y - wd * dr * 2, sn * d - cs * wd]], c = [0.08 + w * 0.14, 0.32 + w * 0.2, 0.08 + w * 0.02];
          if (prev) [0, 1].forEach(function(z){ var A = prev[z], B = prev[z + 1], C = cur[z], D = cur[z + 1]; [[A, B, D], [A, D, C]].forEach(function(t){ t.forEach(function(v){ F.pos.push(v[0], v[1], v[2]); F.nor.push(cs * 0.2 + (z ? sn : -sn) * 0.35, 0.9, sn * 0.2 + (z ? -cs : cs) * 0.35); var sh = v === B || v === D ? (z ? 0.75 : 1.2) : (z ? 1.2 : 0.75); F.col.push(c[0] * sh, c[1] * sh, c[2] * sh); }); }); });
          prev = cur; }
        P.push(F);
      }
      return hdRaw(P);
    }
    if (kind === 'orange'){
      P.push(hdPart(hdTrunk(1.6, 0.2, 0.15, 0.1), bark, [0.52, 0.38, 0.26], 0, 1.6));
      [[0, 2.35, 0, 1.15], [0.65, 2.1, 0.3, 0.75], [-0.6, 2.15, -0.25, 0.78], [0.1, 2.9, -0.2, 0.75]].forEach(function(q, n){ P.push(hdPart(hdBlob(q[3], q[0], q[1], q[2], 0.92, n * 2.1), [0.1, 0.34, 0.12], [0.3, 0.6, 0.2], q[1] - q[3], q[1] + q[3], 0.2)); });
      for (k = 0; k < 14; k++){ var a2 = k * 2.4, yy = 1.65 + (k % 7) * 0.24, rr = 1.22 - Math.abs(yy - 2.3) * 0.42; g = new T.IcosahedronGeometry(0.145, 1); g.translate(Math.cos(a2) * rr, yy, Math.sin(a2) * rr); P.push(hdPart(g, [0.95, 0.42, 0.04], [1, 0.66, 0.12], yy - 0.14, yy + 0.14)); }
      return hdRaw(P);
    }
    if (kind === 'olive'){
      P.push(hdPart(hdTrunk(1.7, 0.34, 0.2, 0.3), [0.44, 0.38, 0.32], [0.56, 0.5, 0.42], 0, 1.7));
      [[0.2, 2.3, 0, 1.2], [1.1, 2.05, 0.35, 0.8], [-0.85, 2.1, -0.2, 0.85], [0.25, 2.8, -0.5, 0.85], [-0.2, 1.95, 0.85, 0.75]].forEach(function(q, n){ P.push(hdPart(hdBlob(q[3], q[0], q[1], q[2], 0.72, n * 1.7 + 3), [0.36, 0.44, 0.3], [0.62, 0.7, 0.5], q[1] - q[3], q[1] + q[3], 0.24)); });
      return hdRaw(P);
    }
    if (kind === 'cypress'){
      P.push(hdPart(hdTrunk(0.8, 0.17, 0.14), bark, [0.5, 0.36, 0.24], 0, 0.8));
g = new T.LatheGeometry([[0.02, 0.5], [0.36, 0.72], [0.56, 1.3], [0.62, 2.1], [0.56, 3.1], [0.44, 4.1], [0.27, 5.1], [0.11, 5.9], [0.01, 6.4]].map(function(q){ return new T.Vector2(q[0], q[1]); }), 14);
      var la = g.getAttribute('position'); for (i = 0; i < la.count; i++){ var ln = 1 + Math.sin(la.getY(i) * 3.4 + Math.atan2(la.getZ(i), la.getX(i)) * 3) * 0.08 + Math.sin(la.getY(i) * 7.1 + la.getX(i) * 6) * 0.05; la.setXYZ(i, la.getX(i) * ln, la.getY(i), la.getZ(i) * ln); } g.computeVertexNormals();
      P.push(hdPart(g, [0.07, 0.25, 0.13], [0.22, 0.48, 0.22], 0.5, 6.2, 0.22));
      return hdRaw(P);
    }
    /* the umbrella pine: a tall bare trunk and a wide flat top */
    P.push(hdPart(hdTrunk(3.4, 0.24, 0.17, 0.25), [0.5, 0.32, 0.22], [0.62, 0.42, 0.28], 0, 3.4));
    [[0.2, 3.9, 0, 1.5], [1.2, 3.75, 0.4, 0.95], [-0.95, 3.8, -0.35, 1.05], [0.3, 4.2, -0.7, 0.95], [0.1, 3.75, 0.95, 0.9]].forEach(function(q, n){ P.push(hdPart(hdBlob(q[3], q[0], q[1], q[2], 0.42, n * 2.3 + 1), [0.12, 0.32, 0.16], [0.34, 0.56, 0.26], q[1] - q[3] * 0.42, q[1] + q[3] * 0.42, 0.2)); });
    return hdRaw(P);
  }
  function hdTreeGeo(kind){
    if (HD_WARM[kind]) return hdWarmGeo(kind);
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
    if (o.k === 'cactus') return n % 3 ? 'cactus' : 'cactus2';
    if (HD_WARM[o.k]) return o.k;
    if (IS.island === 'jungle') return ['palm', 'oak2', 'palm', 'oak', 'palm', 'oak2'][n % 6];
    var k = o.k != null ? o.k : (n * 7) % 9;
    if (IS.island === 'ice') return 'snowpine';
    return { 0: 'pine', 1: 'pine', 8: 'pine', 2: 'oak', 7: 'oak2', 3: 'birch', 4: 'blossom', 5: 'autumn', 6: 'oak' }[k] || 'oak';
  }
  function hdTreesInit(){
    var T = HD.T, m = new T.MeshLambertMaterial({ vertexColors: true }), still3 = new T.MeshLambertMaterial({ vertexColors: true });
    HD.windT = HD.windT || { value: 0 };
    m.onBeforeCompile = still3.onBeforeCompile = function(sh){ sh.uniforms.uTime = HD.windT; sh.uniforms.uSway = { value: this === still3 ? 0 : 1 }; sh.vertexShader = 'uniform float uTime; uniform float uSway; attribute float aFade; varying float vFade;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vFade = min(aFade, smoothstep(1.6, 4.2, distance((instanceMatrix * vec4(position, 1.0)).xyz, cameraPosition))); float th = max(0.0, position.y - 2.2) * uSway; vec4 twp = instanceMatrix * vec4(0.0,0.0,0.0,1.0); float tph = twp.x * 0.13 + twp.z * 0.11; transformed.x += sin(uTime * 0.9 + tph + position.y * 0.35) * th * 0.04; transformed.z += cos(uTime * 0.7 + tph * 1.3 + position.x * 0.5) * th * 0.035;');
      sh.fragmentShader = 'varying float vFade;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + HD_DITHER.replace(/FADE/g, 'vFade')); };
    HD.trees = { mesh: {}, fade: {}, cx: 1e9, cz: 1e9 };
    HD_TREE_KINDS.forEach(function(k){ var tg = hdTreeGeo(k), nT = HD_WARM[k] ? 260 : 700; tg.setAttribute('aFade', new T.InstancedBufferAttribute(new Float32Array(nT).fill(1), 1)); var im = new T.InstancedMesh(tg, /^cactus|mesq/.test(k) ? still3 : m, nT); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; HD.sc.add(im); HD.trees.mesh[k] = im; });
  }
  function hdTrees(cx, cz){
    var Tr = HD.trees, T = HD.T, cnt = {}, R2 = 95 * 95, M4 = HD.m4, q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    if (Math.abs(cx - Tr.cx) < 12 && Math.abs(cz - Tr.cz) < 12) return;
    Tr.cx = cx; Tr.cz = cz;
    HD_TREE_KINDS.forEach(function(k){ cnt[k] = 0; });
    Tr.list = [];
    ISLE.decor().forEach(function(o, n){
      if (o.t !== 'pine' || (o.x - cx) * (o.x - cx) + (o.z - cz) * (o.z - cz) > R2 || roomClear(o.x, o.z)) return;
      var k = hdTreeKind(o, n), im = Tr.mesh[k], s = (o.s || 1) * 0.95; if (cnt[k] >= (HD_WARM[k] ? 260 : 700)) return;
      e.set(0, (n * 2.39) % 6.28, 0); q.setFromEuler(e); v.set(o.x, ISLE.groundAt(o.x, o.z) - 0.05, o.z); sc.set(s, s * (0.9 + (n % 5) * 0.06), s);
      var was = Tr.fade[n] == null ? 1 : Tr.fade[n];
      M4.compose(v, q, sc); im.geometry.getAttribute('aFade').array[cnt[k]] = was; Tr.list.push({ k: k, i: cnt[k], n: n, x: o.x, z: o.z, y: v.y, s: s, f: was }); im.setMatrixAt(cnt[k]++, M4);
    });
    HD_TREE_KINDS.forEach(function(k){ var im = Tr.mesh[k]; im.count = cnt[k]; im.instanceMatrix.needsUpdate = true; im.geometry.getAttribute('aFade').needsUpdate = true; });
  }
  /* A tree between the camera and a child fades so they can always be seen. The one you run into stays as it is – and stops you. */
  function hdTreeClear(){
    var Tr = HD.trees, ex = IG.eye[0], ey = IG.eye[1], ez = IG.eye[2], dirty = {}, W = [], dt = Math.min(0.1, IS.ddt || 0.016), g = IS.g;
    if (!Tr || !Tr.list) return;
    g.players.forEach(function(p){ if (p.local && !(p.dead > 0)) W.push([p.x, p.y + 0.9, p.z]); });
    if (!W.length) W.push([IS.cam.x, IS.cam.y + 0.9, IS.cam.z]);
    Tr.list.forEach(function(t){
      var want = 1, j, dx, dz, L2, u, qx, qz, sy;
      if (Math.abs(t.x - ex) < 26 && Math.abs(t.z - ez) < 26) for (j = 0; j < W.length; j++){
        dx = W[j][0] - ex; dz = W[j][2] - ez; L2 = dx * dx + dz * dz || 1; u = ((t.x - ex) * dx + (t.z - ez) * dz) / L2;
        if (u <= 0 || u > 1 - 0.35 / Math.sqrt(L2)) continue;      /* behind the camera, or level with the child and beyond */
        qx = ex + dx * u - t.x; qz = ez + dz * u - t.z; sy = ey + (W[j][1] - ey) * u;
        if (qx * qx + qz * qz < 4.4 * t.s * t.s && sy < t.y + 6.2 * t.s) want = 0.22;
      }
      if (t.f !== want){ t.f += (want - t.f) * Math.min(1, dt * 9); if (Math.abs(t.f - want) < 0.02) t.f = want; Tr.fade[t.n] = t.f; Tr.mesh[t.k].geometry.getAttribute('aFade').array[t.i] = t.f; dirty[t.k] = 1; }
    });
    Object.keys(dirty).forEach(function(k){ Tr.mesh[k].geometry.getAttribute('aFade').needsUpdate = true; });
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
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat pn = vn(vWp.xz * 0.06) * 0.55 + vn(vWp.xz * 0.21) * 0.3 + vn(vWp.xz * 0.9) * 0.15; diffuseColor.rgb *= 0.78 + pn * 0.42;\n' +
          'float gnear = 1.0 - smoothstep(14.0, 46.0, distance(vWp, cameraPosition)); float fine = vn(vWp.xz * 3.1) * 0.6 + vn(vWp.xz * 11.0) * 0.4; diffuseColor.rgb *= 1.0 + (fine - 0.5) * 0.3 * gnear;\n' +      /* fine speckle close to the camera only, so far ground stays calm */
          'float hue = vn(vWp.xz * 0.035 + 7.3); diffuseColor.rgb *= mix(vec3(1.07, 1.02, 0.86), vec3(0.9, 1.0, 1.1), hue);');      /* sunny yellow-green patches and cooler blue-green ones */
    };
    mat.needsUpdate = true;
  }
  /* ---------- paths to follow: stony paths winding from the middle, over each bridge and on to every house ---------- */
  function hdPathLines(){
    var L = [], rooms = IS.rooms || [];
    if (!ISLE.ZONES) return L;
    ISLE.ZONES.forEach(function(Z){
      var dx = Math.round(Math.cos(Z.a)), dz = Math.round(Math.sin(Z.a)), mine = rooms.filter(function(R){ var zz = ISLE.zoneOf(R.x, R.z); return zz && zz.id === Z.id; }), at = [dx * 178, dz * 178], line = [[dx * 7, dz * 7], [dx * 22, dz * 22], [dx * 70, dz * 70], [dx * 120, dz * 120], at];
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
  /* Flagstones: every path and the square are laid with big flat stones, each a slightly different grey, with dark joints
     between them and a ragged edge where single stones poke out into the grass. Worked out from where each point is in the
     world, so it costs no pictures to load. */
  function hdStonePaint(mat){
    mat.onBeforeCompile = function(sh){
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEdge; varying float vEdge; varying vec3 vWpS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = aEdge; vWpS = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEdge; varying vec3 vWpS;\n' +
        'vec2 sh22(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }\n' +
        'float shn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = sh22(i).x, b = sh22(i + vec2(1.0, 0.0)).x, c = sh22(i + vec2(0.0, 1.0)).x, d = sh22(i + vec2(1.0, 1.0)).x; return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }\n' +
        'vec3 svor(vec2 x){ vec2 n = floor(x), f = fract(x); float d1 = 8.0, d2 = 8.0, id = 0.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){ vec2 g = vec2(float(i), float(j)), o = sh22(n + g), r = g + 0.12 + o * 0.76 - f; float d = dot(r, r); if (d < d1){ d2 = d1; d1 = d; id = o.x + o.y * 0.37; } else if (d < d2) d2 = d; } return vec3(sqrt(d1), sqrt(d2) - sqrt(d1), fract(id * 7.31)); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\n' +
        'vec3 SV = svor(vWpS.xz * vec2(0.95, 1.1)); float sgap = smoothstep(0.03, 0.1, SV.y), scut = abs(vEdge) + (SV.z - 0.5) * 0.5;\n' +
        'if (scut > 0.96 || (sgap < 0.5 && scut > 0.62)) discard;\n' +
        'vec3 sst = diffuseColor.rgb * (0.78 + SV.z * 0.42) * (0.9 + shn(vWpS.xz * 5.0) * 0.2); sst = mix(sst, sst * vec3(1.12, 1.02, 0.86), step(0.62, SV.z) * 0.7); sst *= 0.86 + 0.14 * smoothstep(0.0, 0.35, SV.y);\n' +
        'diffuseColor.rgb = mix(diffuseColor.rgb * 0.3, sst, sgap);');
    };
    mat.needsUpdate = true;
  }
  function hdPathsInit(){
    var T = HD.T, pos = [], col = [], nor = [], edge = [], mask = {}, W = 2.3, i2, R = 9.4, a0, a1, cy;
    function put(P, e, base){ var nz = Math.sin(P[0] * 0.7) * Math.cos(P[2] * 0.5) * 0.5 + 0.5; pos.push(P[0], P[1], P[2]); nor.push(0, 1, 0); edge.push(e); col.push(base[0] * (0.9 + nz * 0.15), base[1] * (0.9 + nz * 0.15), base[2] * (0.9 + nz * 0.15)); }
    hdPathLines().forEach(function(Ln){
      var c = hdCurve(Ln.pts), i, k, base = Ln.snow ? [0.76, 0.83, 0.92] : [0.5, 0.57, 0.66];
      for (i = 0; i < c.length - 1; i++){
        var a = c[i], b = c[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, px = -dz / l * W, pz = dx / l * W;
        if (ISLE.groundAt(a[0], a[1]) < 0.3 && !ISLE.onBridge(a[0], a[1])) continue;
        var ya = Math.max(ISLE.groundAt(a[0], a[1]), 0.9) + 0.05, yb = Math.max(ISLE.groundAt(b[0], b[1]), 0.9) + 0.05;
        var q = [[a[0] - px, ya, a[1] - pz, -1], [a[0] + px, ya, a[1] + pz, 1], [b[0] + px, yb, b[1] + pz, 1], [b[0] - px, yb, b[1] - pz, -1]];
        [0, 1, 2, 0, 2, 3].forEach(function(j){ put(q[j], q[j][3], base); });
        for (k = -3; k <= 3; k++){ mask[Math.round(a[0] + px / W * k * 0.75) + ',' + Math.round(a[1] + pz / W * k * 0.8)] = 1; }
      }
    });
    /* the square in the middle: a round of the same stones */
    cy = Math.max(ISLE.groundAt(0, 4), 0.9) + 0.055;
    for (i2 = 0; i2 < 40; i2++){ a0 = i2 / 40 * 6.2832; a1 = (i2 + 1) / 40 * 6.2832; put([0, cy, 0], 0, [0.5, 0.57, 0.66]); put([Math.sin(a0) * R, cy, Math.cos(a0) * R], 1, [0.5, 0.57, 0.66]); put([Math.sin(a1) * R, cy, Math.cos(a1) * R], 1, [0.5, 0.57, 0.66]); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aEdge', new T.Float32BufferAttribute(edge, 1)); g.setAttribute('color', new T.Float32BufferAttribute(col.map(function(x){ return x * x; }), 3));
    var mt = new T.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 }); hdStonePaint(mt);
    var m = new T.Mesh(g, mt); m.receiveShadow = true; HD.sc.add(m);
    HD.paths = { mesh: m, mask: mask };
  }
  /* Another island: its own paths, cottages, trees and meadow, not the last island's. */
  function hdIsleReset(){
    if (!HD) return;
    if (HD.paths){ HD.sc.remove(HD.paths.mesh); HD.paths.mesh.geometry.dispose(); HD.paths.mesh.material.dispose(); HD.paths = null; }
    if (HD.cot) Object.keys(HD.cot).forEach(function(k){ HD.sc.remove(HD.cot[k]); HD.cot[k].traverse(function(o){ if (o.geometry) o.geometry.dispose(); }); });
    HD.cot = null; HD.keep = null;
    Object.keys(HD.models).forEach(function(k){ var M = HD.models[k]; if (!HD_MODELS[k] || !HD_MODELS[k].isl) return; M.used.concat(M.free).forEach(function(o){ HD.sc.remove(o); }); if (M.scene) M.scene.traverse(function(o){ if (o.geometry) o.geometry.dispose(); }); delete HD.models[k]; });      /* the lettering is different on each island */
    if (HD.trees){ HD_TREE_KINDS.forEach(function(k){ HD.trees.mesh[k].count = 0; }); HD.trees.cx = 1e9; HD.trees.list = []; HD.trees.fade = {}; }
    if (HD.meadow){ HD.meadow.cx = 1e9; HD.meadow.solid = []; }
    if (HD.life) HD.life.cx = 1e9;
  }
  function hdOnPath(x, z){ return !!(HD.paths && HD.paths.mask[Math.round(x) + ',' + Math.round(z)]); }
  function hdNearPath(x, z){ if (!HD.paths) return false; for (var dx = -2; dx <= 2; dx++) for (var dz = -2; dz <= 2; dz++) if (HD.paths.mask[(Math.round(x) + dx) + ',' + (Math.round(z) + dz)]) return true; return false; }
  /* ---------- the meadow: long grass that sways and little flowers, scattered round the player ---------- */
  function hdGrassOk(x, z){
    var h = ISLE.groundAt(x, z);
    if (!(h >= 0.9)) return false;                                               /* land, not the shore or the sea */
    var Z = ISLE.zoneOf(x, z); if (Z && (Z.id === 'snow' || Z.id === 'zoo')) return false;                    /* no grass through the snow or on the zoo's paths */
    if (hdOnPath(x, z)) return false;
    if (['salon', 'tech'].some(function(k){ var S2 = storeAt(k); return S2 && Math.abs(x - S2.x) < 4.6 && z > S2.z - 4 && z < S2.z + 6.8; })) return false;
    if (IS.carAt && Math.abs(x - IS.carAt.x) < 7 && z > IS.carAt.z - 3.6 && z < IS.carAt.z + 9.4) return false;
    if (IS.station && Math.abs(x - IS.station.x) < 7.6 && z > IS.station.z - 4.6 && z < IS.station.z + 13) return false;      /* nor through the rescue station's yard */
    if (rescueAt(x, z, 2.9)) return false;
    if (esWorld(IS.island) && Math.abs(x) < 126 && Math.abs(z) < 126){ var EP = ISLE.ES.pitch; if (ISLE.onRoad(x, z, 0.5) || ISLE.onRail(x, z, 1.2) || (Math.abs(x - EP.x) < EP.w / 2 + 0.6 && Math.abs(z - EP.z) < EP.d / 2 + 0.6)) return false; }      /* not on the roads, the railway or the football pitch */
    if (ISLE.onBridge(x, z) && x * x + z * z > 10000) return false;
    if (Math.abs(z) < 3.2 || (Math.abs(x) < 3.2 && z < 11) || x * x + z * z < 70) return false;     /* the paths and the square stay clear */
    return true;
  }
  var ZONE_GRASS = { mega: [0.78, 0.6, 1], forest: [0.3, 0.62, 0.28], wood: [0.78, 0.74, 0.32] };
  /* Fading without see-through sorting: more and more pixels are left out. */
  var HD_DITHER = ' if (FADE < 0.98 && FADE < fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))))) discard;';
  /* Big plants are solid, so they keep off anything the children need to get to. */
  function hdPlantOk(x, z){
    var K = HD.keep, i, q; if (rescueAt(x, z, 4.4)) return false;
    if (!K || HD.keepOf !== IS.rooms){
      K = HD.keep = []; HD.keepOf = IS.rooms;
      var add = function(a, b, r){ if (isFinite(a) && isFinite(b)) K.push([a, b, r]); };
      (ISLE.GEMS || []).forEach(function(g){ add(g[0], g[1], 1.7); }); (ISLE.RINGS || []).forEach(function(r){ add(r.x, r.z, 6.6); add(r.x, r.z - 4, 6); });
      (IS.g.rides || []).forEach(function(r){ add(r.x, r.z, 2.4); }); (ISLE.NPC_HOMES || []).forEach(function(n){ add(n[0], n[1], 1.8); }); (ISLE.TEACHERS || []).forEach(function(n){ add(n.x, n.z, 3); });
      (ISLE.STANDS || []).forEach(function(s){ add(s.x, s.z + 1, 3.4); }); (ISLE.AREAS || []).forEach(function(a){ add(a.x, a.z, 4); }); (IS.chests || []).forEach(function(c){ add(c.x, c.z, 2.4); });
      (IS.rooms || []).forEach(function(R){ add(R.x, R.z + (R.big ? 13 : 5.5), R.big ? 6 : 3.4); add(R.x, R.z, R.big ? 14 : 5); }); if (IS.mineAt){ add(IS.mineAt.x, IS.mineAt.z - 2, 9.5); add(IS.mineAt.x - 1, IS.mineAt.z + 6, 6); } ['salon', 'tech'].forEach(function(k){ var S2 = storeAt(k); if (S2) [-3, 1, 5, 8].forEach(function(dz){ add(S2.x - 2, S2.z + dz, 3.6); add(S2.x + 2, S2.z + dz, 3.6); }); }); if (IS.carAt) [-5, 0, 5].forEach(function(dx){ [-2, 2, 6, 11].forEach(function(dz){ add(IS.carAt.x + dx, IS.carAt.z + dz, 3.6); }); }); if (IS.station) [-5, 0, 5].forEach(function(dx){ [-2, 4, 10, 14].forEach(function(dz){ add(IS.station.x + dx, IS.station.z + dz, 5.4); }); }); (ISLE.OAKS || []).forEach(function(o){ add(o[0], o[1], 2.4); }); (ISLE.GOLD || []).forEach(function(o){ add(o[0], o[1], 2.6); });
      (ISLE.SPAWN || []).forEach(function(s){ add(s[0] != null ? s[0] : s.x, s[1] != null ? s[1] : s.z, 4); }); (ISLE.ISLE_PORTALS || ISLE.TELES || []).forEach(function(s){ add(s.x, s.z, 3); });
    }
    for (i = 0; i < K.length; i++){ q = K[i]; if ((q[0] - x) * (q[0] - x) + (q[1] - z) * (q[1] - z) < q[2] * q[2]) return false; }
    return !ISLE.blockedAt(null, x, z, ISLE.groundAt(x, z));
  }
  function hdMeadowInit(){
    var T = HD.T, G = 8000, F = 1200, g, m, i, pos = [], k, a, w, hgt;
    /* a clump: five thin blades leaning out a little */
    for (k = 0; k < 5; k++){ a = k * 1.256 + 0.3; w = 0.045; hgt = 0.3 + (k % 3) * 0.09;
      var cx = Math.cos(a) * 0.08, cz = Math.sin(a) * 0.08, px = -Math.sin(a) * w, pz = Math.cos(a) * w, lx = Math.cos(a) * 0.16, lz = Math.sin(a) * 0.16;
      pos.push(cx - px, 0, cz - pz, cx + px, 0, cz + pz, cx + lx, hgt, cz + lz); }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    var nor = g.getAttribute('normal'); for (i = 0; i < nor.count; i++) nor.setXYZ(i, 0, 1, 0);       /* lit like the ground, so it doesn't flicker */
    m = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: false });
    m.onBeforeCompile = function(sh){ sh.uniforms.uTime = HD.windT; sh.vertexShader = 'uniform float uTime; varying float vBl;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vBl = position.y / 0.48; float sway = position.y * position.y * 0.55; vec4 wp = instanceMatrix * vec4(0.0,0.0,0.0,1.0); transformed *= smoothstep(1.2, 3.4, distance(wp.xyz, cameraPosition)); float gust = sin(uTime * 0.6 + wp.x * 0.05 + wp.z * 0.08) * 0.5 + 0.8; transformed.x += sin(uTime * 1.7 + wp.x * 0.35 + wp.z * 0.2) * sway * gust; transformed.z += cos(uTime * 1.3 + wp.z * 0.3) * sway * 0.6 * gust;');
      sh.fragmentShader = 'varying float vBl;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(vec3(0.42, 0.5, 0.42), vec3(1.25, 1.3, 0.95), clamp(vBl, 0.0, 1.0));'); };      /* dark roots, sunlit tips */
    HD.windT = HD.windT || { value: 0 };
    var gm = new T.InstancedMesh(g, m, G); gm.instanceMatrix.setUsage(T.DynamicDrawUsage); gm.frustumCulled = false; gm.receiveShadow = true; gm.count = 0;
    gm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(G * 3), 3); HD.sc.add(gm);
    /* flowers: a small round head on a short stem */
    var fP = [], fC = [], fq, fa2, pet = 8, fh = 0.4;
    function ftri(a, b, c, col){ fP.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); for (var q3 = 0; q3 < 3; q3++) fC.push(col[0], col[1], col[2]); }
    for (fq = 0; fq < 3; fq++){ fa2 = fq * 2.094; var s0 = [Math.cos(fa2) * 0.014, 0, Math.sin(fa2) * 0.014], s1 = [Math.cos(fa2 + 2.094) * 0.014, 0, Math.sin(fa2 + 2.094) * 0.014]; ftri(s0, s1, [s1[0], fh, s1[2]], [0.16, 0.42, 0.1]); ftri(s0, [s1[0], fh, s1[2]], [s0[0], fh, s0[2]], [0.16, 0.42, 0.1]); }      /* stem */
    for (fq = 0; fq < pet; fq++){ fa2 = fq / pet * 6.2832; var ca2 = Math.cos(fa2), sa2 = Math.sin(fa2), pw = 0.052, p0 = [ca2 * 0.03, fh + 0.01, sa2 * 0.03], pm1 = [ca2 * 0.11 - sa2 * pw, fh + 0.045, sa2 * 0.11 + ca2 * pw], pm2 = [ca2 * 0.11 + sa2 * pw, fh + 0.045, sa2 * 0.11 - ca2 * pw], pt = [ca2 * 0.19, fh + 0.06, sa2 * 0.19];
      ftri(p0, pm1, pm2, [1, 1, 1]); ftri(pm1, pt, pm2, [1, 1, 1]); }      /* petals, lifting a little towards their tips */
    for (fq = 0; fq < 6; fq++){ fa2 = fq / 6 * 6.2832; ftri([0, fh + 0.07, 0], [Math.cos(fa2 + 1.0472) * 0.05, fh + 0.03, Math.sin(fa2 + 1.0472) * 0.05], [Math.cos(fa2) * 0.05, fh + 0.03, Math.sin(fa2) * 0.05], [1.5, 1.05, 0.2]); }      /* the middle */
    var fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(fP, 3)); fg.setAttribute('color', new T.Float32BufferAttribute(fC, 3)); fg.computeVertexNormals(); var fnr = fg.getAttribute('normal'); for (fq = 0; fq < fnr.count; fq++) fnr.setXYZ(fq, 0, 1, 0);
    var fmat = new T.MeshLambertMaterial({ emissive: 0x161616, vertexColors: true, side: T.DoubleSide });
    fmat.onBeforeCompile = function(sh){ sh.uniforms.uTime = HD.windT; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float fsw = position.y * position.y * 0.5; vec4 fwp = instanceMatrix * vec4(0.0,0.0,0.0,1.0); transformed.x += sin(uTime * 1.5 + fwp.x * 0.35 + fwp.z * 0.2) * fsw; transformed.z += cos(uTime * 1.2 + fwp.z * 0.3) * fsw * 0.6;'); };
    var fm = new T.InstancedMesh(fg, fmat, F); fm.frustumCulled = false; fm.count = 0;
    fm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(F * 3), 3); HD.sc.add(fm);
    /* bushes and ferns: soft round clumps in deep greens, like the picture */
    var bg = new T.IcosahedronGeometry(0.55, 1); bg.scale(1, 0.7, 1); bg.translate(0, 0.25, 0);
    /* plants stay exactly where they are (Adam, 24 Dec 2026: "things move when you run into them"): big ones are solid, little
       ones you walk over. Right in front of the camera, or between it and the hero, they fade so the hero can always be seen. */
    HD.heroAt = HD.heroAt || { value: new T.Vector3() };
    var NEARK = function(mt, a, b){ mt.onBeforeCompile = function(sh){
      sh.uniforms.uHero = HD.heroAt;
      sh.vertexShader = 'uniform vec3 uHero; varying float vNear;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 nb = (instanceMatrix * vec4(0.0, 0.4, 0.0, 1.0)).xyz; vNear = smoothstep(' + a + ', ' + b + ', distance(nb, cameraPosition));\n' +
        ' vec2 nd = uHero.xz - cameraPosition.xz, ne = nb.xz - cameraPosition.xz; float nl = max(dot(nd, nd), 0.01), nu = dot(ne, nd) / nl, nq = length(ne - nd * nu); vNear = min(vNear, 1.0 - 0.72 * (1.0 - smoothstep(0.55, 1.25, nq)) * smoothstep(0.0, 0.1, nu) * (1.0 - smoothstep(0.86, 0.94, nu)));');
      sh.fragmentShader = 'varying float vNear;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + HD_DITHER.replace(/FADE/g, 'vNear')); }; return mt; };
    var bm = new T.InstancedMesh(bg, NEARK(new T.MeshLambertMaterial({ flatShading: false }), '2.4', '5.2'), 260); bm.frustumCulled = false; bm.count = 0; bm.castShadow = true; bm.receiveShadow = true;
    bm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(260 * 3), 3); HD.sc.add(bm);
    /* ferns: arching fronds, like the ones along the path in the picture */
    var fp = [], fcol = [], fk, fa;
    for (fk = 0; fk < 9; fk++){ fa = fk / 9 * 6.283; var ca = Math.cos(fa), sa = Math.sin(fa), seg, prev = [0, 0, 0];
      for (seg = 1; seg <= 4; seg++){ var u = seg / 4, r0 = (seg - 1) / 4, rr = u * 1.1, hh = Math.sin(u * 2.2) * 0.75, w0 = 0.16 * (1 - r0 * 0.7), w1 = 0.16 * (1 - u * 0.7),
        p0 = [ca * r0 * 1.1, Math.sin(r0 * 2.2) * 0.75, sa * r0 * 1.1], p1 = [ca * rr, hh, sa * rr];
        fp.push(p0[0] - sa * w0, p0[1], p0[2] + ca * w0, p0[0] + sa * w0, p0[1], p0[2] - ca * w0, p1[0] + sa * w1, p1[1], p1[2] - ca * w1,
                p0[0] - sa * w0, p0[1], p0[2] + ca * w0, p1[0] + sa * w1, p1[1], p1[2] - ca * w1, p1[0] - sa * w1, p1[1], p1[2] + ca * w1);
        var c0 = 0.5 + r0 * 0.75, c1 = 0.5 + u * 0.75; fcol.push(c0, c0, c0, c0, c0, c0, c1, c1, c1, c0, c0, c0, c1, c1, c1, c1, c1, c1); } }
    var fgeo = new T.BufferGeometry(); fgeo.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fgeo.setAttribute('color', new T.Float32BufferAttribute(fcol, 3)); fgeo.computeVertexNormals(); var fnn = fgeo.getAttribute('normal'); for (fk = 0; fk < fnn.count; fk++) fnn.setXYZ(fk, 0, 1, 0);
    var fern = new T.InstancedMesh(fgeo, NEARK(new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }), '3.0', '6.5'), 400); fern.frustumCulled = false; fern.count = 0; fern.receiveShadow = true;
    fern.instanceColor = new T.InstancedBufferAttribute(new Float32Array(400 * 3), 3); HD.sc.add(fern);
    var sg = new T.IcosahedronGeometry(0.5, 1), sm = new T.InstancedMesh(sg, new T.MeshLambertMaterial(), 500); sm.frustumCulled = false; sm.count = 0; sm.receiveShadow = true;
    sm.instanceColor = new T.InstancedBufferAttribute(new Float32Array(500 * 3), 3); HD.sc.add(sm);
    HD.meadow = { grass: gm, flowers: fm, bush: bm, stones: sm, fern: fern, G: G, F: F, cx: 1e9, cz: 1e9 };
  }
  function hdMeadow(cx, cz){
    var Md = HD.meadow, T = HD.T, R = 34, i, n = 0, f = 0, nb = 0, ns = 0, nf = 0, x, z, y, s, c, r, P = IS.pal, base = hdLin(P.top || [0.47, 0.76, 0.36]), M4 = HD.m4, q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc3 = new T.Vector3();
    var FL = [[1, 1, 0.96], [1, 1, 0.96], [1, 1, 0.96], [1, 0.5, 0.1], [1, 0.58, 0.14], [1, 0.82, 0.22], [1, 0.55, 0.7], [0.72, 0.6, 1]];
    if (Math.abs(cx - Md.cx) < 9 && Math.abs(cz - Md.cz) < 9) return;
    Md.cx = cx; Md.cz = cz; Md.solid = [];
    /* the same spots every time for the same place (a grid, nudged by a hash), so the grass doesn't jump about */
    function hsh(a, b){ var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }
    var GK = HD.grassK == null ? 1 : HD.grassK, dry = txOn();
    if (dry) GK *= 0.3;      /* Texas is a desert: dry tufts here and there, hardly any flowers, no ferns */
    for (x = Math.floor(cx - R); x < cx + R && n < Md.G; x += 0.7) for (z = Math.floor(cz - R); z < cz + R && n < Md.G; z += 0.7){
      var gx = Math.round(x / 0.7), gz = Math.round(z / 0.7), jx = gx * 0.7 + hsh(gx, gz) * 0.65, jz = gz * 0.7 + hsh(gz, gx) * 0.65;
      if ((jx - cx) * (jx - cx) + (jz - cz) * (jz - cz) > R * R) continue;
      if (ns < 500 && hsh(gx + 11, gz - 5) > 0.72 && !hdOnPath(jx, jz) && hdNearPath(jx, jz) && ISLE.groundAt(jx, jz) >= 0.9){      /* stones along the path edges */
        var ss = 0.3 + hsh(gx, gz + 3) * 0.45, gy0 = ISLE.groundAt(jx, jz); e.set(0, hsh(gz, gx) * 6.28, 0); q.setFromEuler(e); v.set(jx, gy0 - 0.03, jz); sc3.set(ss * 1.3, ss * 0.4, ss); M4.compose(v, q, sc3); Md.stones.setMatrixAt(ns, M4);
        var sv = 0.4 + hsh(gx * 3, gz) * 0.22; Md.stones.instanceColor.setXYZ(ns, sv * sv * 0.92, sv * sv * 0.98, sv * sv * 1.12); ns++; }
      if (!hdGrassOk(jx, jz)) continue;
      var fv = hsh(gx * 7 + 2, gz * 5 - 1), fnear = fv > 0.9 && hdNearPath(jx, jz), fbig = fv > (fnear ? 0.984 : 0.9955) && hdPlantOk(jx, jz);
      if (!dry && nf < 400 && (fbig || (fv > (fnear ? 0.9 : 0.987)))){ var fs = fbig ? 0.92 + hsh(gx, gz * 2) * 0.42 : 0.3 + hsh(gx, gz * 2) * 0.22; if (fbig) Md.solid.push({ x: jx, z: jz, r: 0.4 * fs, y: ISLE.groundAt(jx, jz), h: 0.72 * fs });      /* big ferns stop you, little ones you walk over */
        e.set(0, hsh(gx + 5, gz) * 6.28, 0); q.setFromEuler(e); v.set(jx, ISLE.groundAt(jx, jz), jz); sc3.set(fs, fs, fs); M4.compose(v, q, sc3); Md.fern.setMatrixAt(nf, M4); var fz2 = ISLE.zoneOf(jx, jz), fcl = fz2 && fz2.id === 'wood' ? [0.75, 0.42, 0.12] : [0.16, 0.42, 0.12]; Md.fern.instanceColor.setXYZ(nf, fcl[0], fcl[1], fcl[2]); nf++; }
      if (GK < 1 && hsh(gx * 3 + 1, gz * 7 + 2) > GK) continue;      /* fewer blades on older iPads */
      y = ISLE.groundAt(jx, jz); r = hsh(gx + 3, gz - 7); s = 0.8 + r * 0.9;
      e.set(0, r * 6.28, 0); q.setFromEuler(e); v.set(jx, y - 0.02, jz); sc3.set(s, s * (0.7 + hsh(gx, gz + 9) * 0.7), s);
      M4.compose(v, q, sc3); Md.grass.setMatrixAt(n, M4);
      var zn = ISLE.zoneOf(jx, jz), bc = zn ? hdLin(ZONE_GRASS[zn.id]) : base;
      c = 0.5 + r * 0.35; Md.grass.instanceColor.setXYZ(n, bc[0] * c * 0.95, bc[1] * c * 1.05, bc[2] * c * 0.7); n++;
      if (nb < 260 && hsh(gx * 5 - 3, gz * 2 + 7) > 0.985 && hdPlantOk(jx, jz)){ var bs = 0.85 + r * 0.8; Md.solid.push({ x: jx, z: jz, r: 0.47 * bs, y: y, h: 0.62 * bs }); e.set(0, r * 6.28, 0); q.setFromEuler(e); v.set(jx, y, jz); sc3.set(bs, bs * (0.8 + r * 0.4), bs); M4.compose(v, q, sc3); Md.bush.setMatrixAt(nb, M4); Md.bush.instanceColor.setXYZ(nb, bc[0] * 0.35, bc[1] * 0.45, bc[2] * 0.25); nb++; }
      if (f < Md.F && hsh(gx * 2 + 1, gz * 3 - 2) > (dry ? 0.9 : 0.74)){ var fc = FL[Math.floor(hsh(Math.floor(gx / 6) * 3 + 1, Math.floor(gz / 6)) * 3 + hsh(gx, gz * 5) * (FL.length - 3)) % FL.length], fsz = 0.85 + hsh(gx * 5, gz * 3) * 0.9; v.set(jx + 0.25, y, jz - 0.2); sc3.set(fsz, fsz * (0.8 + r * 0.6), fsz); M4.compose(v, q, sc3); Md.flowers.setMatrixAt(f, M4); Md.flowers.instanceColor.setXYZ(f, fc[0], fc[1], fc[2]); f++; }
    }
    Md.grass.count = n; Md.grass.instanceMatrix.needsUpdate = true; Md.grass.instanceColor.needsUpdate = true;
    Md.fern.count = nf; Md.fern.instanceMatrix.needsUpdate = true; Md.fern.instanceColor.needsUpdate = true;
    Md.stones.count = ns; Md.stones.instanceMatrix.needsUpdate = true; Md.stones.instanceColor.needsUpdate = true;
    Md.bush.count = nb; Md.bush.instanceMatrix.needsUpdate = true; Md.bush.instanceColor.needsUpdate = true;
    Md.flowers.count = f; Md.flowers.instanceMatrix.needsUpdate = true; Md.flowers.instanceColor.needsUpdate = true;
  }
  function hdModel(name, x, y, z, yaw, s, anim, t, pose, acc, sp, tr){
    if (!HD || !HD_MODELS[name]) return false;
    var L = HDM.list[HDM.n] || (HDM.list[HDM.n] = {}); L.name = name; L.x = x; L.y = y; L.z = z; L.yaw = yaw || 0; L.s = s || 1; L.anim = anim || ''; L.t = t || 0; L.pose = pose || null; L.acc = acc || null; L.sp = sp || 0; L.tr = tr || null; L.ex = null; L.o = null; HDM.n++;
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
    if (P.k === 'tuck'){
      /* a somersault: chin in, back curled, knees up to the chest and arms round them; it opens out again for the landing */
      u = P.u;
      K.q.setFromAxisAngle(K.rt, 0.42 * u); hdWorldRot(B.Abdomen, K.q); K.q.setFromAxisAngle(K.rt, 0.3 * u); hdWorldRot(B.Torso, K.q); K.q.setFromAxisAngle(K.rt, 0.35 * u); hdWorldRot(B.Neck, K.q);
      lean = 1 - u;
      K.pl.copy(K.fw).addScaledVector(K.rt, side * 0.25).y = 1.1;
      hdReach(B.UpperLegL, B.LowerLegL, B.FootL, W(K.tg, side * 0.085, D.legTop - 0.4 * lean - 0.13 * u, 0.02 * lean + 0.13 * u), K.pl, S.soleL);
      K.pl.copy(K.fw).addScaledVector(K.rt, -side * 0.25).y = 1.1;
      hdReach(B.UpperLegR, B.LowerLegR, B.FootR, W(K.tg, -side * 0.085, D.legTop - 0.4 * lean - 0.13 * u, 0.02 * lean + 0.13 * u), K.pl, S.soleR);
      tz = P.back ? 0.1 : 0.3;      /* arms: thrown up to start and finish, wrapped round the shins in the middle */
      K.pl.set(0, -0.6, 0).addScaledVector(K.rt, side).addScaledVector(K.fw, -0.2);
      hdReach(B.UpperArmL, B.LowerArmL, B.FistL, W(K.tg, side * (0.3 * lean + 0.15 * u), 1.15 * lean + (D.legTop + 0.06) * u, tz * lean + 0.33 * u), K.pl);
      K.pl.set(0, -0.6, 0).addScaledVector(K.rt, -side).addScaledVector(K.fw, -0.2);
      hdReach(B.UpperArmR, B.LowerArmR, B.FistR, W(K.tg, -side * (0.3 * lean + 0.15 * u), 1.15 * lean + (D.legTop + 0.06) * u, tz * lean + 0.33 * u), K.pl);
      return;
    }
    if (P.k === 'drive'){
      /* at the wheel: knees forward, both hands on it, and it turns with the road */
      var st4 = (P.steer || 0) * 0.07, shd = B.UpperArmL.getWorldPosition(K.a).y - P.y;
      K.pl.copy(K.fw).addScaledVector(K.rt, side * 0.2).y = 1.2; hdReach(B.UpperLegL, B.LowerLegL, B.FootL, W(K.tg, side * 0.11, D.legTop - 0.14, 0.3), K.pl, S.soleL);
      K.pl.copy(K.fw).addScaledVector(K.rt, -side * 0.2).y = 1.2; hdReach(B.UpperLegR, B.LowerLegR, B.FootR, W(K.tg, -side * 0.11, D.legTop - 0.14, 0.3), K.pl, S.soleR);
      K.pl.set(0, -1, 0).addScaledVector(K.rt, side * 0.8); hdReach(B.UpperArmL, B.LowerArmL, B.FistL, W(K.tg, side * 0.15, shd - 0.08 - side * st4, 0.34), K.pl);
      K.pl.set(0, -1, 0).addScaledVector(K.rt, -side * 0.8); hdReach(B.UpperArmR, B.LowerArmR, B.FistR, W(K.tg, -side * 0.15, shd - 0.08 + side * st4, 0.34), K.pl);
      return;
    }
    if (P.k === 'board'){
      /* surfing: side-on to the board with soft knees, arms out for balance, looking where they are going */
      var fr = B.UpperArmL.getWorldPosition(K.a).sub(o.position).dot(K.fw) > 0 ? 1 : -1, wob = Math.sin(P.t * 2.3) * 0.035, bend = 0.06 + Math.min(0.05, P.sp * 0.004), hy = o.rotation.y, shY;
      o.position.y -= bend; o.updateMatrixWorld(true);
      shY = B.UpperArmL.getWorldPosition(K.a).y - P.y;
      K.q.setFromAxisAngle(K.v.set(0, 1, 0), -(P.turn || 0) * 0.3); hdWorldRot(B.Abdomen, K.q);
      K.q.setFromAxisAngle(K.v.set(0, 1, 0), -(P.turn || 0) * 0.5); hdWorldRot(B.Neck, K.q);
      K.pl.set(Math.sin(hy), 0.1, Math.cos(hy));
      hdReach(B.UpperLegL, B.LowerLegL, B.FootL, W(K.tg, 0, D.ankle, fr * 0.21), K.pl, S.soleL);
      K.pl.set(Math.sin(hy), 0.1, Math.cos(hy));
      hdReach(B.UpperLegR, B.LowerLegR, B.FootR, W(K.tg, 0, D.ankle, -fr * 0.21), K.pl, S.soleR);
      K.pl.set(-Math.sin(hy) * 0.4, -1, -Math.cos(hy) * 0.4);
      hdReach(B.UpperArmL, B.LowerArmL, B.FistL, W(K.tg, 0.04, shY - 0.1 + wob, fr * 0.5), K.pl);
      K.pl.set(-Math.sin(hy) * 0.4, -1, -Math.cos(hy) * 0.4);
      hdReach(B.UpperArmR, B.LowerArmR, B.FistR, W(K.tg, 0.04, shY - 0.17 - wob, -fr * 0.48), K.pl);
      return;
    }
    if (P.k === 'mount'){
      /* astride: hips on the animal's back (following its stride), legs down its sides, hands together on the reins */
      var mo = P.mo, sb = mo ? (mo.userData.seat || (mo.userData.seat = mo.getObjectByName('Torso2') || mo.getObjectByName('Torso'))) : null, sx, sY, sz;
      if (sb){ mo.updateMatrixWorld(true); sb.getWorldPosition(K.c); K.c.y += 0.5 * mo.scale.x; K.c.addScaledVector(K.fw, -0.12 * mo.scale.x); }
      else W(K.c, 0, 1.25, -0.05);
      B.Hips.getWorldPosition(K.a); o.position.add(K.tg.copy(K.c).sub(K.a)); o.updateMatrixWorld(true);
      sx = (K.c.x - P.x) * cy - (K.c.z - P.z) * sy; sz = (K.c.x - P.x) * sy + (K.c.z - P.z) * cy; sY = K.c.y - P.y;      /* the seat, in the rider's own left-right, up and forward */
      lean = 0.1 + Math.min(0.22, P.sp * 0.016);
      K.q.setFromAxisAngle(K.rt, lean); hdWorldRot(B.Abdomen, K.q); K.q.setFromAxisAngle(K.rt, -lean * 0.8); hdWorldRot(B.Neck, K.q);
      K.pl.copy(K.fw).addScaledVector(K.rt, side * 0.9).y = 0.1;
      hdReach(B.UpperLegL, B.LowerLegL, B.FootL, W(K.tg, sx + side * 0.29, sY - 0.36, sz + 0.1), K.pl, S.soleL);
      K.pl.copy(K.fw).addScaledVector(K.rt, -side * 0.9).y = 0.1;
      hdReach(B.UpperLegR, B.LowerLegR, B.FootR, W(K.tg, sx - side * 0.29, sY - 0.36, sz + 0.1), K.pl, S.soleR);
      if (P.cheer){      /* got one right: both arms up in the air */
        var up2 = 0.5 + Math.sin(P.t * 14) * 0.04;
        K.pl.set(0, -0.2, 0).addScaledVector(K.rt, side).addScaledVector(K.fw, -0.4); hdReach(B.UpperArmL, B.LowerArmL, B.FistL, W(K.tg, sx + side * 0.34, sY + 0.62 + up2, sz + 0.05), K.pl);
        K.pl.set(0, -0.2, 0).addScaledVector(K.rt, -side).addScaledVector(K.fw, -0.4); hdReach(B.UpperArmR, B.LowerArmR, B.FistR, W(K.tg, sx - side * 0.34, sY + 0.62 + up2, sz + 0.05), K.pl);
        return;
      }
      K.pl.set(0, -1, 0).addScaledVector(K.rt, side * 0.7).addScaledVector(K.fw, -0.3);
      hdGrip(B.UpperArmL, B.LowerArmL, B.FistL, W(K.tg, sx + side * 0.1, sY + 0.2, sz + 0.3), K.pl, K.rt);
      K.pl.set(0, -1, 0).addScaledVector(K.rt, -side * 0.7).addScaledVector(K.fw, -0.3);
      hdGrip(B.UpperArmR, B.LowerArmR, B.FistR, W(K.tg, sx - side * 0.1, sY + 0.2, sz + 0.3), K.pl, K.rt);
      return;
    }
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
  function hdRim(m){
    if (!m || !m.isMeshStandardMaterial || m.userData.rim) return; m.userData.rim = 1;
    m.onBeforeCompile = function(sh){ sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float rimK = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.4); outgoingLight += vec3(1.0, 0.92, 0.76) * rimK * 0.3 * (0.3 + diffuseColor.rgb);\n#include <opaque_fragment>'); };
  }
  function hdModelGet(name){
    var M = HD.models[name], D = HD_MODELS[name];
    if (M) return M;
    M = HD.models[name] = { ready: false, scene: null, clips: [], free: [], used: [] };
    if (D.make){ try { M.scene = D.make(HD.T); M.base = 1; M.y0 = 0; M.ready = true; } catch (e){ M.failed = true; try { window.console.error('model ' + name, e); } catch (e2) {} } return M; }      /* built here, not loaded (the fire engine and its friends) */
    new window.HD3.GLTFLoader().load(D.url, function(gl){ gl.scene.traverse(function(o){ if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; (Array.isArray(o.material) ? o.material : [o.material]).forEach(function(m){ if (m && 'metalness' in m){ m.metalness = 0; m.roughness = Math.max(0.6, m.roughness || 0); hdRim(m);
        /* the pack leaves skin near-black and clothes very dark: give them a warm skin and brighter clothes */
        if (/skin/i.test(m.name || '')) m.color.setRGB(0.98, 0.74, 0.6, HD.T.SRGBColorSpace); else if (/^face$/i.test(m.name || '')){ m.color.setRGB(0.13, 0.09, 0.08, HD.T.SRGBColorSpace); m.roughness = 0.25; }      /* dark, bright eyes, not white ones */
        else if (!/face|eye/i.test(m.name || '')){ var hsl = {}; m.color.getHSL(hsl); m.color.setHSL(hsl.h, Math.min(1, hsl.s * 1.1), Math.min(0.62, hsl.l * 1.8 + 0.06)); } } }); } }); M.scene = gl.scene; M.clips = gl.animations || [];
      if (D.paint){ try { D.paint(gl.scene, HD.T); } catch (e) {} }      /* a model's own colours (the unicorn's rainbow mane) */
      M.base = 1; M.y0 = 0;
      if (D.h){ try { gl.scene.updateMatrixWorld(true); var b = new HD.T.Box3().setFromObject(gl.scene), hh = b.max.y - b.min.y; if (hh > 0.01){ M.base = D.h / hh; M.y0 = -b.min.y * M.base; } } catch (e) {} }
      M.ready = true; }, null, function(){ M.failed = true; });
    return M;
  }
  /* ---------- things from the coin shop that a hero wears: fixed to their head, back or hand so they move with them ---------- */
  function hdAccGeo(parts){ return hdJoin(parts); }
  var HD_ACC = {
    w_crown: { at: 'top', y: 0.11, make: function(T){
      var P = [], i, a, g = new T.CylinderGeometry(0.15, 0.135, 0.09, 16, 1, true); P.push({ g: g, c: [1, 0.8, 0.22] });
      for (i = 0; i < 8; i++){ a = i / 8 * 6.2832; g = new T.ConeGeometry(0.04, 0.1, 4); g.translate(Math.cos(a) * 0.143, 0.09, Math.sin(a) * 0.143); P.push({ g: g, c: [1, 0.84, 0.28] });
        g = new T.IcosahedronGeometry(0.024, 0); g.translate(Math.cos(a + 0.39) * 0.15, 0, Math.sin(a + 0.39) * 0.15); P.push({ g: g, c: [[0.95, 0.15, 0.2], [0.2, 0.45, 1], [0.2, 0.85, 0.4]][i % 3] }); }
      return new T.Mesh(hdAccGeo(P), new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.32, emissive: new T.Color(0.3, 0.2, 0.03), side: T.DoubleSide })); } },
    w_halo: { at: 'top', y: 0.2, make: function(T){ var g = new T.TorusGeometry(0.15, 0.022, 8, 30); g.rotateX(Math.PI / 2); return new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.0, 0.7) })); } },
    w_party: { at: 'top', y: -0.03, make: function(T){
      var P = [], i, r0, r1, g, cols = [[1, 0.35, 0.6], [1, 0.85, 0.25], [0.3, 0.75, 1], [1, 0.35, 0.6]];
      for (i = 0; i < 4; i++){ r0 = 0.115 * (1 - i / 4); r1 = 0.115 * (1 - (i + 1) / 4); g = new T.CylinderGeometry(Math.max(0.003, r1), r0, 0.075, 14); g.translate(0, 0.0375 + i * 0.075, 0); P.push({ g: g, c: cols[i] }); }
      g = new T.IcosahedronGeometry(0.04, 1); g.translate(0, 0.32, 0); P.push({ g: g, c: [1, 1, 1] });
      var m = new T.Mesh(hdAccGeo(P), new T.MeshLambertMaterial({ vertexColors: true })); m.rotation.z = 0.14; return m; } },
    w_pack: { at: 'back', make: function(T){
      var P = [], g = new T.IcosahedronGeometry(0.17, 2); g.scale(0.85, 1, 0.52); g.translate(0, -0.1, -0.1); P.push({ g: g, c: [0.95, 0.5, 0.15], top: [1, 0.62, 0.22], lo: -0.27, hi: 0.07 });
      g = new T.BoxGeometry(0.2, 0.1, 0.05); g.translate(0, -0.16, -0.19); P.push({ g: g, c: [0.12, 0.55, 0.6] });
      g = new T.BoxGeometry(0.24, 0.05, 0.14); g.translate(0, 0.04, -0.1); P.push({ g: g, c: [0.12, 0.55, 0.6] });
      [-0.1, 0.1].forEach(function(x){ g = new T.BoxGeometry(0.035, 0.3, 0.02); g.translate(x, -0.08, 0.005); P.push({ g: g, c: [0.3, 0.2, 0.12] }); });
      return new T.Mesh(hdAccGeo(P), new T.MeshLambertMaterial({ vertexColors: true })); } },
    w_cape: { at: 'back', make: function(T){
      var g = new T.PlaneGeometry(0.52, 0.8, 6, 8), a = g.getAttribute('position'), i, col = [], grp = new T.Group(), x, y;
      for (i = 0; i < a.count; i++){ x = a.getX(i); y = a.getY(i) - 0.4; a.setXYZ(i, x * (1 + (-y) * 0.35), y, -0.03 + x * x * 0.9 * (1 + y) ); var k = Math.abs(x) > 0.2 || y < -0.74 ? 1 : 0; col.push(k ? 1 : 0.72, k ? 0.6 : 0.03, k ? 0.05 : 0.04); }
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      var m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.position.set(0, 0.06, -0.02); grp.add(m); grp.userData.cape = m; return grp; } },
    w_wings: { at: 'back', make: function(T){
      var grp = new T.Group(), mat = new T.MeshStandardMaterial({ color: new T.Color(0.78, 0.96, 1), emissive: new T.Color(0.25, 0.45, 0.6), transparent: true, opacity: 0.8, side: T.DoubleSide, roughness: 0.25, depthWrite: false }), sh = new T.Shape(), lo = new T.Shape();
      sh.moveTo(0, 0); sh.quadraticCurveTo(0.06, 0.34, 0.34, 0.46); sh.quadraticCurveTo(0.58, 0.4, 0.5, 0.2); sh.quadraticCurveTo(0.36, 0.02, 0, 0);
      lo.moveTo(0, 0); lo.quadraticCurveTo(0.34, -0.02, 0.38, -0.2); lo.quadraticCurveTo(0.3, -0.38, 0.14, -0.3); lo.quadraticCurveTo(0.02, -0.16, 0, 0);
      [1, -1].forEach(function(sd){ var pv = new T.Group(), g1 = new T.ShapeGeometry(sh, 6), g2 = new T.ShapeGeometry(lo, 6), w1 = new T.Mesh(g1, mat), w2 = new T.Mesh(g2, mat); w1.castShadow = false; w2.castShadow = false; pv.add(w1); pv.add(w2); pv.scale.x = sd; pv.position.set(sd * 0.03, 0, -0.06); pv.userData.sd = sd; grp.add(pv); });
      grp.userData.wings = grp.children.slice(); return grp; } },
    w_wand: { at: 'fist', make: function(T){
      var grp = new T.Group(), g = new T.CylinderGeometry(0.012, 0.014, 0.36, 6); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.1);
      grp.add(new T.Mesh(g, new T.MeshLambertMaterial({ color: new T.Color(0.25, 0.14, 0.4) })));
      var s1 = new T.OctahedronGeometry(0.065, 0); s1.scale(1, 1, 0.35); var st = new T.Mesh(s1, new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.1, 0.6) })); st.position.set(0, 0, 0.31); grp.add(st);
      var s2 = st.clone(); s2.rotation.z = Math.PI / 4; grp.add(s2); grp.userData.star = [st, s2]; return grp; } },
    w_balloon: { at: 'float', make: function(T){
      var grp = new T.Group(), g = new T.SphereGeometry(0.2, 18, 14); g.scale(1, 1.22, 1); var b = new T.Mesh(g, new T.MeshStandardMaterial({ color: new T.Color(0.95, 0.08, 0.1), roughness: 0.18, metalness: 0, emissive: new T.Color(0.12, 0, 0) })); b.castShadow = true; grp.add(b);
      var k = new T.ConeGeometry(0.035, 0.06, 6); k.translate(0, -0.26, 0); grp.add(new T.Mesh(k, b.material));
      var s = new T.CylinderGeometry(0.004, 0.004, 1, 4); s.translate(0, 0.5, 0); var st = new T.Mesh(s, new T.MeshBasicMaterial({ color: new T.Color(0.9, 0.9, 0.9) })); grp.userData.string = st; return grp; } }
  };
  /* Where things fix on: found once for each copy of a hero while they stand in their first, straight pose. */
  function hdAnchors(o, M, D){
    var T = HD.T, hd = o.getObjectByName('Head'), to = o.getObjectByName('Torso'), nk = o.getObjectByName('Neck'), fr = o.getObjectByName('FistR'), fl = o.getObjectByName('FistL'), inv = new T.Matrix4(), m = new T.Matrix4(), v = new T.Vector3(), v2 = new T.Vector3(), A = {}, box, mk, ex;
    o.userData.anch = A;
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrixWorld(true);
    mk = function(bone, x, y, z){ var a = new T.Object3D(); inv.copy(bone.matrixWorld).invert(); m.makeTranslation(x, y, z).premultiply(inv); m.decompose(a.position, a.quaternion, a.scale); bone.add(a); return a; };
    if (D.extra && hd){      /* a unicorn's horn, a reindeer's red nose */
      box = new T.Box3().setFromObject(o); hd.getWorldPosition(v);
      if (D.extra === 'horn'){ ex = new T.ConeGeometry(0.1, 0.8, 8); ex.translate(0, 0.4, 0); var hm = new T.Mesh(hdJoin([{ g: ex, c: [1, 0.95, 0.8], top: [1, 0.8, 0.25], lo: 0, hi: 0.8 }]), new T.MeshStandardMaterial({ vertexColors: true, emissive: new T.Color(0.35, 0.25, 0.05), roughness: 0.3 })); hm.rotation.x = 0.5; hm.castShadow = true; mk(hd, 0, v.y + 0.3, v.z + 0.3).add(hm); }
      if (D.extra === 'nose'){ var nm = new T.Mesh(new T.SphereGeometry(0.13, 12, 10), new T.MeshBasicMaterial({ color: new T.Color(2.6, 0.12, 0.08) })); mk(hd, 0, v.y - 0.42, box.max.z - 0.04).add(nm); }
    }
    if (!hd || !to || !fr) return;      /* not a person */
    box = new T.Box3().setFromObject(o); hd.getWorldPosition(v); to.getWorldPosition(v2);
    A.top = mk(hd, 0, box.max.y, v.z); A.back = mk(to, 0, v2.y + ((nk ? nk.getWorldPosition(new T.Vector3()).y : v2.y + 0.45) - v2.y) * 0.62, v2.z - 0.3);
    A.fist = new T.Object3D(); A.fist.position.set(0, 0.15, 0.03); fr.add(A.fist); A.fl = fl; if (fl){ A.fistl = new T.Object3D(); A.fistl.position.set(0, 0.15, 0.03); fl.add(A.fistl); }
    /* between the eyes, and how big the head is there: for headphones, bows and face paint */
    (function(){ var fb = null, w = 0, f = v.z, q = new T.Vector3(), yy, top = box.max.y; o.traverse(function(m1){ if (m1.isMesh && /^face$/i.test((m1.material && m1.material.name) || '')) fb = new T.Box3().setFromObject(m1); }); var any = !fb; yy = fb ? (fb.min.y + fb.max.y) / 2 : v.y + (top - v.y) * 0.4;
      o.traverse(function(m1){ if (!m1.isMesh || !m1.geometry || !(any || /skin|hair|face/i.test((m1.material && m1.material.name) || ''))) return; var P1 = m1.geometry.getAttribute('position'), n1; for (n1 = 0; n1 < P1.count; n1++){ if (m1.getVertexPosition) m1.getVertexPosition(n1, q); else q.fromBufferAttribute(P1, n1); q.applyMatrix4(m1.matrixWorld); if (Math.abs(q.y - yy) < 0.09 / (M.base || 1) && Math.abs(q.x) < (any ? 0.27 : 0.5) / (M.base || 1)){ w = Math.max(w, Math.abs(q.x)); f = Math.max(f, q.z); } } });
      A.eyes = mk(hd, 0, yy, v.z); A.fit = { w: Math.min(0.3, w * (M.base || 1)), up: Math.min(0.42, (top - yy) * (M.base || 1)), z: (f - v.z) * (M.base || 1) }; })();
    A.list = {};
  }
  function hdAccSync(o, M, list){
    var A = o.userData.anch, T = HD.T, id, def, mesh, i, k = 1 / (M.base || 1);
    if (!A || !A.list) return;
    for (id in A.list){ A.list[id].visible = false; if (A.list[id].userData.two) A.list[id].userData.two.visible = false; }
    hdDye(o, list); if (!list) return;
    for (i = 0; i < list.length; i++){
      id = list[i]; def = HD_ACC[id]; if (!def || !def.make || (def.fit && !A.fit)) continue;
      mesh = A.list[id];
      if (!mesh){
        mesh = def.make(T, A.fit); mesh.traverse(function(q){ if (q.isMesh){ q.frustumCulled = false; if (q.castShadow !== false && def.at !== 'float') q.castShadow = true; } });
        if (def.at === 'float'){ HD.sc.add(mesh); if (mesh.userData.string) HD.sc.add(mesh.userData.string); }
        else { mesh.scale.multiplyScalar(k); mesh.position.y += (def.y || 0) * k; A[def.at].add(mesh); }
        if (def.nails && A.fistl){ mesh.userData.two = def.make(T); mesh.userData.two.scale.copy(mesh.scale); A.fistl.add(mesh.userData.two); }
        A.list[id] = mesh;
      }
      mesh.visible = true; if (mesh.userData.two) mesh.userData.two.visible = true;
    }
  }
  /* Each frame: wings flutter, a cape streams out behind, a balloon bobs above the hand on its string, a wand's star twinkles. */
  function hdAccTick(o, L){
    var A = o.userData.anch, t = IS.t, id, m, K = hdIk(), sp = L.sp || 0;
    if (!A || !A.list) return;
    for (id in A.list){ m = A.list[id];
      if (id === 'w_balloon'){ var st = m.userData.string; if (!m.visible){ if (st) st.visible = false; continue; }
        A.fl.getWorldPosition(K.a); K.u.set(K.a.x - L.x, 0, K.a.z - L.z); if (K.u.lengthSq() < 1e-4) K.u.set(Math.cos(L.yaw), 0, -Math.sin(L.yaw)); K.u.normalize();      /* out to the side the hand is on, so it never floats in front of the face */
        K.b.set(K.a.x + K.u.x * 0.3 + Math.sin(t * 1.3 + o.id) * 0.08 - Math.sin(L.yaw) * Math.min(0.6, 0.12 + sp * 0.05), Math.max(K.a.y + 1.2, L.y + 2.2), K.a.z + K.u.z * 0.3 + Math.cos(t * 1.1 + o.id) * 0.08 - Math.cos(L.yaw) * Math.min(0.6, 0.12 + sp * 0.05));
        if (!m.userData.at || m.userData.at.distanceToSquared(K.b) > 9) m.userData.at = K.b.clone(); else m.userData.at.lerp(K.b, 1 - Math.exp(-Math.max(0.001, Math.min(0.1, t - (m.userData.lt || t))) * 12)); m.userData.lt = t;
        m.position.copy(m.userData.at); m.rotation.z = Math.sin(t * 1.7 + o.id) * 0.08;
        if (st){ st.visible = true; K.c.copy(m.userData.at); K.c.y -= 0.28; K.u.subVectors(K.c, K.a); st.position.copy(K.a); st.scale.set(1, K.u.length(), 1); st.quaternion.setFromUnitVectors(K.v.set(0, 1, 0), K.u.normalize()); }
        continue; }
      if (!m.visible) continue;
      if (m.userData.wings) m.userData.wings.forEach(function(pv){ pv.rotation.y = -pv.userData.sd * (0.55 + Math.sin(t * (sp > 1 ? 13 : 5) + o.id) * 0.42); });
      if (m.userData.cape) m.userData.cape.rotation.x = 0.1 + Math.min(1.0, sp * 0.11) + Math.sin(t * (4 + sp * 0.5) + o.id) * (0.04 + Math.min(0.1, sp * 0.012));
      if (m.userData.star){ m.userData.star[0].rotation.z = t * 2; m.userData.star[1].rotation.z = t * 2 + Math.PI / 4; var ss = 1 + Math.sin(t * 6) * 0.15; m.userData.star[0].scale.setScalar(ss); m.userData.star[1].scale.setScalar(ss); }
    }
  }
  function hdModels(){
    var T = HD.T, i, j, L, M, D, o, R;
    Object.keys(HD.models).forEach(function(k){ var M2 = HD.models[k]; M2.used.forEach(function(x){ x.visible = false; M2.free.push(x); if (x.userData.anch && x.userData.anch.list){ var bl = x.userData.anch.list.w_balloon; if (bl){ bl.visible = false; if (bl.userData.string) bl.userData.string.visible = false; } } }); M2.used = []; });
    /* first everyone takes their place and their move for this frame… */
    for (i = 0; i < HDM.n; i++){
      L = HDM.list[i]; L.o = null; M = hdModelGet(L.name); D = HD_MODELS[L.name];
      if (!M.ready) continue;
      o = M.free.shift();      /* the same copy for the same character each frame (first in, first out) */
      if (!o){ o = window.HD3.SkeletonUtils.clone(M.scene); o.userData.mixer = M.clips.length ? new T.AnimationMixer(o) : null; try { hdAnchors(o, M, D); } catch (e) { o.userData.anch = {}; } HD.sc.add(o); }
      o.visible = true; o.position.set(L.x, L.y + (D.y || 0) + (M.y0 || 0), L.z); o.rotation.order = 'YXZ'; o.rotation.set(0, L.yaw + (D.yaw || 0), 0); o.scale.setScalar(L.s * (D.scale || 1) * (M.base || 1));
      if (o.userData.base && !(L.pose && L.pose.k !== 'pram')) hdPoseClear(o);      /* off the bike: back to the clean stance before the next move plays */
      if (o.userData.fist && !(L.pose && L.pose.k === 'pram')){ var FB = o.userData.bones; if (FB && FB.FistL){ FB.FistL.quaternion.copy(o.userData.fist[0]); FB.FistR.quaternion.copy(o.userData.fist[1]); } o.userData.fist = null; }      /* let go of the pram: hands back as they were */
      if (o.userData.mixer && L.anim){ var clip = T.AnimationClip.findByName(M.clips, L.anim) || M.clips[0]; if (o.userData.clip !== clip){ o.userData.mixer.stopAllAction(); o.userData.mixer.clipAction(clip).play(); o.userData.clip = clip; } o.userData.mixer.setTime(L.t); }
      hdAccSync(o, M, L.acc);
      L.o = o; M.used.push(o);
    }
    /* …then riders settle onto their rides (a pony must be in its stride before its rider can sit on it), and the things they wear move */
    for (i = 0; i < HDM.n; i++){
      L = HDM.list[i]; o = L.o; if (!o) continue; D = HD_MODELS[L.name]; M = HD.models[L.name];
      if (L.pose){
        L.pose.y0 = (D.y || 0) + (M.y0 || 0);
        if (L.pose.k === 'mount'){ L.pose.mo = null; for (j = 0; j < HDM.n; j++){ R = HDM.list[j]; if (R.o && R.name === 'mount:' + L.pose.kind && Math.abs(R.x - L.pose.x) + Math.abs(R.z - L.pose.z) < 0.02){ L.pose.mo = R.o; break; } } }
        try { hdRidePose(o, L.pose); } catch (e) { L.pose = null; }
      }
      if (L.tr){      /* a trick: tip the whole body (over, or to the side) round a point up its middle, after it has been turned to face its way */
        var ta = L.tr.rx || 0, th = (L.tr.h || 0) * L.s, tyw = L.yaw + (D.yaw || 0);
        o.rotation.set(ta, tyw, L.tr.rz || 0);
        if (ta && th){ o.position.x -= th * Math.sin(ta) * Math.sin(tyw); o.position.y += th * (1 - Math.cos(ta)); o.position.z -= th * Math.sin(ta) * Math.cos(tyw); }
        o.updateMatrixWorld(true);
      }
      if (D.tick) D.tick(o, L);
      if (L.acc || (o.userData.anch && o.userData.anch.list)) hdAccTick(o, L);
    }
  }
  /* One frame: copy this frame's shapes across, move the sun with the camera and draw. */
  function hdFrame(){
    var T = HD.T, C = IS.cam, w = IG.cw, h = IG.ch, i, k, o, im, gm, c, a, gl, n, P = IS.pal;
    if (HD.w !== w || HD.h !== h){ HD.r.setSize(w, h, false); HD.w = w; HD.h = h; }
    HD.cam.aspect = w / h; HD.cam.fov = IFOV * 180 / Math.PI; HD.cam.position.set(IG.eye[0], IG.eye[1], IG.eye[2]); HD.cam.lookAt(C.x, C.y + (IS.lookUp != null ? IS.lookUp : NEW3D ? 1.7 : 1), C.z); HD.cam.updateProjectionMatrix();
    if (NEW3D && IS.ridePlay && IS.ridePlay.adv) advOn();
    else if (NEW3D && IS.ridePlay) hdMineOn();
    else if (NEW3D){ if (HD.mine) hdMineOff(); hdLook(); HD.sc.fog.near = 45; HD.sc.fog.far = 170; if (!HD.paths && IS.rooms) hdPathsInit(); if (!HD.meadow) hdMeadowInit(); HD.windT.value = IS.t; HD.heroAt.value.set(C.x, C.y, C.z); hdMeadow(C.x, C.z); if (hdOwnTrees()){ if (!HD.trees) hdTreesInit(); hdTrees(C.x, C.z); hdTreeClear(); } hdCottages(C.x, C.z); if (!/nolife/.test(location.search)){ if (!HD.far) hdFarInit(); if (!HD.life) hdLifeInit(); hdLife(C.x, C.z); } if (HD.land && !HD.land.material.userData.painted){ HD.land.material.userData.painted = true; hdGroundPaint(HD.land.material); } }      /* soft mist and the meadow round the player */
    else { HD.sc.fog.near = C.d + 40; HD.sc.fog.far = C.d + 170; }
    HD.sun.position.set(C.x + HD.sunDir.x * 90, C.y + HD.sunDir.y * 90, C.z + HD.sunDir.z * 90); HD.sun.target.position.set(C.x, C.y, C.z); HD.sun.target.updateMatrixWorld();
    var cnt = [0, 0, 0, 0, 0], gcnt = [0, 0, 0, 0, 0];
    HD.used = 0;
    for (i = 0; i < IB.n; i++){
      k = IB.k[i]; o = i * 6; a = IB.c[o + 4]; gl = IB.c[o + 3];
      if (a < 0.99){ hdLoose(i, k, a, gl); continue; }
      if (gl > 0.35){ gm = HD.glow[k]; n = gcnt[k]++; if (n >= 400) continue; gm.instanceMatrix.array.set(IB.m.subarray(i * 16, i * 16 + 16), n * 16); c = gm.instanceColor.array; var gk = HD.post ? 1.35 + gl * 1.5 : 1 + gl, gmax = HD.post ? 3.2 : 1; c[n * 3] = Math.min(gmax, IB.c[o] * IB.c[o] * gk); c[n * 3 + 1] = Math.min(gmax, IB.c[o + 1] * IB.c[o + 1] * gk); c[n * 3 + 2] = Math.min(gmax, IB.c[o + 2] * IB.c[o + 2] * gk); continue; }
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
    Lb.mesh.material.uniforms.uGain.value = HD.post ? 1.22 / HD.r.toneMappingExposure : 1;
    if (IG.atlasDirty){ Lb.tex.needsUpdate = true; IG.atlasDirty = false; }
    if (HD.sea && HD.sea.material.uniforms){ var SU = HD.sea.material.uniforms; SU.uT.value = IS.t; SU.uSunDir.value.copy(HD.sunDir); }
    if (HD.sky){ HD.sky.position.copy(HD.cam.position); HD.sky.material.uniforms.uTime.value = IS.t; }
    if (!IS.ridePlay) hdBanner();
    hdModels();
    hdRender();
    hdGovern();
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
