  /* ================= Star Island: the drawing, the controls and the screens ================= */
  /* A small 3D drawing kit of its own, so the page needs nothing from outside: boxes with a sun, soft shadows and mist.
     Everything on the island is made of boxes. The numbers and letters are painted onto one sheet and stuck on as labels. */
  var IS = null, IG = null;
  var IMC = new Float32Array(16), IMS = [], IMP = 0;
  var IB = { n: 0, max: 1100, m: new Float32Array(17600), c: new Float32Array(6600), v: null };      /* this frame's boxes: where, then colour, glow, see-through and shadow */
  var IL = { n: 0, max: 200, m: new Float32Array(3200), c: new Float32Array(400), v: null };          /* this frame's labels: where, then which label and see-through */
  var ICOL = { harry: [0.05, 0.66, 0.44], effie: [0.56, 0.4, 0.96] }, IHEX = { harry: '#0EA571', effie: '#8B61F2' };
  var IPITCH = 0.7, IFOV = 0.8, ISUN = [0.416, 0.786, 0.462];
  function isleHex(s){ return [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255]; }

  /* ---------- sums for moving and turning boxes ---------- */
  function igIdent(){ var i; for (i = 0; i < 16; i++) IMC[i] = (i % 5) ? 0 : 1; IMP = 0; }
  function igPush(){ if (!IMS[IMP]) IMS[IMP] = new Float32Array(16); IMS[IMP++].set(IMC); }
  function igPop(){ IMC.set(IMS[--IMP]); }
  function igT(x, y, z){ var m = IMC; m[12] += m[0] * x + m[4] * y + m[8] * z; m[13] += m[1] * x + m[5] * y + m[9] * z; m[14] += m[2] * x + m[6] * y + m[10] * z; }
  function igS(x, y, z){ var m = IMC; m[0] *= x; m[1] *= x; m[2] *= x; m[4] *= y; m[5] *= y; m[6] *= y; m[8] *= z; m[9] *= z; m[10] *= z; }
  function igRY(a){ var m = IMC, c = Math.cos(a), s = Math.sin(a), i, p, q; for (i = 0; i < 3; i++){ p = m[i]; q = m[8 + i]; m[i] = p * c - q * s; m[8 + i] = p * s + q * c; } }
  function igRX(a){ var m = IMC, c = Math.cos(a), s = Math.sin(a), i, p, q; for (i = 0; i < 3; i++){ p = m[4 + i]; q = m[8 + i]; m[4 + i] = p * c + q * s; m[8 + i] = q * c - p * s; } }
  function igRZ(a){ var m = IMC, c = Math.cos(a), s = Math.sin(a), i, p, q; for (i = 0; i < 3; i++){ p = m[i]; q = m[4 + i]; m[i] = p * c + q * s; m[4 + i] = q * c - p * s; } }
  function igMul(o, a, b){ var i, j; for (j = 0; j < 4; j++) for (i = 0; i < 4; i++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; }
  function igPersp(o, fov, asp, near, far){ var f = 1 / Math.tan(fov / 2), i; for (i = 0; i < 16; i++) o[i] = 0; o[0] = f / asp; o[5] = f; o[10] = (far + near) / (near - far); o[11] = -1; o[14] = 2 * far * near / (near - far); }
  function igOrtho(o, hs, near, far){ var i; for (i = 0; i < 16; i++) o[i] = 0; o[0] = 1 / hs; o[5] = 1 / hs; o[10] = -2 / (far - near); o[14] = -(far + near) / (far - near); o[15] = 1; }
  function igLook(o, ex, ey, ez, tx, ty, tz){
    var fx = tx - ex, fy = ty - ey, fz = tz - ez, l = Math.sqrt(fx * fx + fy * fy + fz * fz), sx, sy, sz, ux, uy, uz;
    fx /= l; fy /= l; fz /= l;
    sx = -fz; sy = 0; sz = fx; l = Math.sqrt(sx * sx + sz * sz); sx /= l; sz /= l;                 /* f crossed with straight up */
    ux = sy * fz - sz * fy; uy = sz * fx - sx * fz; uz = sx * fy - sy * fx;
    o[0] = sx; o[1] = ux; o[2] = -fx; o[3] = 0; o[4] = sy; o[5] = uy; o[6] = -fy; o[7] = 0; o[8] = sz; o[9] = uz; o[10] = -fz; o[11] = 0;
    o[12] = -(sx * ex + sy * ey + sz * ez); o[13] = -(ux * ex + uy * ey + uz * ez); o[14] = fx * ex + fy * ey + fz * ez; o[15] = 1;
  }
  function igBox(c, glow, alpha, flat){
    var o;
    if (IB.n >= IB.max) return;
    IB.m.set(IMC, IB.n * 16); o = IB.n * 6;
    IB.c[o] = c[0]; IB.c[o + 1] = c[1]; IB.c[o + 2] = c[2]; IB.c[o + 3] = glow || 0; IB.c[o + 4] = alpha == null ? 1 : alpha; IB.c[o + 5] = flat ? 0 : 1;
    IB.n++;
  }
  function igCube(x, y, z, sx, sy, sz, c, glow, alpha, flat){ igPush(); igT(x, y, z); igS(sx, sy, sz); igBox(c, glow, alpha, flat); igPop(); }
  /* A label lying flat on top of something (flat), or standing up and facing the camera. */
  function igLabel(x, y, z, size, key, kind, flat, alpha){
    if (IL.n >= IL.max) return;
    igPush(); igT(x, y, z); if (flat) igRX(-Math.PI / 2); igS(size, size, size);
    IL.m.set(IMC, IL.n * 16); IL.c[IL.n * 2] = igCell(key, kind); IL.c[IL.n * 2 + 1] = alpha == null ? 1 : alpha; IL.n++;
    igPop();
  }

  /* ---------- setting the drawing up ---------- */
  function igProgram(gl, vs, fs, names){
    var p = gl.createProgram(), a = gl.createShader(gl.VERTEX_SHADER), b = gl.createShader(gl.FRAGMENT_SHADER), i;
    gl.shaderSource(a, vs); gl.compileShader(a); gl.shaderSource(b, fs); gl.compileShader(b);
    if (!gl.getShaderParameter(a, gl.COMPILE_STATUS) || !gl.getShaderParameter(b, gl.COMPILE_STATUS)){ try { window.console.warn('island shader', gl.getShaderInfoLog(a), gl.getShaderInfoLog(b)); } catch (e) {} return null; }
    gl.attachShader(p, a); gl.attachShader(p, b);
    for (i = 0; i < names.length; i++) gl.bindAttribLocation(p, i, names[i]);
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  }
  function igUni(gl, p, names){ var o = {}; names.split(' ').forEach(function(n){ o[n] = gl.getUniformLocation(p, n); }); return o; }
  function isleGL(cv){
    var gl = null, opt = { antialias: true, alpha: false, depth: true, stencil: false }, hi, o = {}, F, cube = [], i, j, k, n, q, ac;
    try { gl = cv.getContext('webgl', opt) || cv.getContext('experimental-webgl', opt); } catch (e) {}
    if (!gl) return null;
    hi = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? 'precision highp float;' : 'precision mediump float;';
    o.gl = gl; o.frame = 0;
    o.P3 = igProgram(gl,
      'attribute vec3 aPos; attribute vec3 aNor; attribute vec3 aCol; uniform mat4 uVP; uniform mat4 uM; uniform mat4 uLVP; uniform vec3 uTint; varying vec3 vCol; varying vec3 vNor; varying vec3 vW; varying vec4 vL;' +
      'void main(){ vec4 w = uM * vec4(aPos, 1.0); vW = w.xyz; vNor = (uM * vec4(aNor, 0.0)).xyz; vCol = aCol * uTint; vL = uLVP * w; gl_Position = uVP * w; }',
      hi + 'uniform vec3 uSun; uniform vec3 uSunC; uniform vec3 uSkyC; uniform vec3 uGndC; uniform vec3 uFogC; uniform vec3 uCam; uniform vec2 uFog; uniform float uGlow; uniform float uShOn; uniform float uWater; uniform float uTime; uniform float uAlpha; uniform sampler2D uSh;' +
      'varying vec3 vCol; varying vec3 vNor; varying vec3 vW; varying vec4 vL;' +
      'float un(vec4 c){ return dot(c, vec4(1.0, 1.0 / 255.0, 1.0 / 65025.0, 1.0 / 16581375.0)); }' +
      'float tap(vec3 s, vec2 d, float b){ return step(s.z - b, un(texture2D(uSh, s.xy + d))); }' +
      'void main(){ vec3 n = normalize(vNor); vec3 col = vCol;' +
      ' if (uWater > 0.5){ float k = sin(vW.x * 0.9 + uTime * 1.3) * sin(vW.z * 1.1 - uTime * 0.9); col += vec3(0.1, 0.12, 0.1) * smoothstep(0.55, 1.0, k); col -= 0.035 * smoothstep(0.5, 1.0, -k); }' +
      ' float d = max(dot(n, uSun), 0.0); float sh = 1.0;' +
      ' if (uShOn > 0.5){ vec3 s = vL.xyz / vL.w * 0.5 + 0.5; if (s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 && s.z < 1.0){ float b = max(0.004 * (1.0 - d), 0.0014); float e = 1.0 / 1024.0; float a = 0.0; for (int i = -1; i <= 1; i++){ for (int j = -1; j <= 1; j++){ a += tap(s, vec2(float(i), float(j)) * e, b); } } sh = a / 9.0; } }' +
      ' float lum = dot(col, vec3(0.299, 0.587, 0.114)); col = mix(vec3(lum), col, 1.18);' +
      ' vec3 lit = col * (mix(uGndC, uSkyC, n.y * 0.5 + 0.5) + uSunC * d * sh); vec3 vd = normalize(uCam - vW); float rim = pow(1.0 - max(dot(n, vd), 0.0), 3.0); lit += (uSkyC * 0.35 + 0.08) * rim * (0.4 + 0.6 * sh); lit = mix(lit, col, uGlow);' +
      ' float f = clamp((distance(vW, uCam) - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0); gl_FragColor = vec4(mix(lit, uFogC, f * f), uAlpha); }',
      ['aPos', 'aNor', 'aCol']);
    o.PD = igProgram(gl, 'attribute vec3 aPos; uniform mat4 uVP; uniform mat4 uM; void main(){ gl_Position = uVP * (uM * vec4(aPos, 1.0)); }',
      hi + 'void main(){ vec4 e = fract(gl_FragCoord.z * vec4(1.0, 255.0, 65025.0, 16581375.0)); e -= e.yzww * vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0); gl_FragColor = e; }', ['aPos']);
    o.PT = igProgram(gl, 'attribute vec3 aPos; attribute vec2 aUV; uniform mat4 uVP; uniform mat4 uM; uniform vec4 uRect; varying vec2 vUV; varying vec3 vW; void main(){ vec4 w = uM * vec4(aPos, 1.0); vW = w.xyz; vUV = uRect.xy + aUV * uRect.zw; gl_Position = uVP * w; }',
      'precision mediump float; uniform sampler2D uTex; uniform vec3 uFogC; uniform vec3 uCam; uniform vec2 uFog; uniform float uAlpha; varying vec2 vUV; varying vec3 vW;' +
      'void main(){ vec4 t = texture2D(uTex, vUV) * uAlpha; if (t.a < 0.02) discard; float f = clamp((distance(vW, uCam) - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0); gl_FragColor = vec4(mix(t.rgb, uFogC * t.a, f * f), t.a); }', ['aPos', 'aUV']);
    if (!o.P3 || !o.PD || !o.PT) return null;
    o.U3 = igUni(gl, o.P3, 'uVP uM uLVP uTint uSun uSunC uSkyC uGndC uFogC uCam uFog uGlow uShOn uWater uTime uAlpha uSh');
    o.UD = igUni(gl, o.PD, 'uVP uM');
    o.UT = igUni(gl, o.PT, 'uVP uM uRect uTex uFogC uCam uFog uAlpha');
    /* one box, as 12 triangles: for each side its direction, then its 4 corners */
    F = [[0, 1, 0, -1, 1, 1, 1, 1, 1, 1, 1, -1, -1, 1, -1], [0, -1, 0, -1, -1, -1, 1, -1, -1, 1, -1, 1, -1, -1, 1], [0, 0, 1, -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1],
      [0, 0, -1, 1, -1, -1, -1, -1, -1, -1, 1, -1, 1, 1, -1], [1, 0, 0, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1, 1, 1], [-1, 0, 0, -1, -1, -1, -1, -1, 1, -1, 1, 1, -1, 1, -1]];
    for (i = 0; i < 6; i++){ q = [0, 1, 2, 0, 2, 3]; for (j = 0; j < 6; j++){ k = 3 + q[j] * 3; cube.push(F[i][k] * 0.5, F[i][k + 1] * 0.5, F[i][k + 2] * 0.5, F[i][0], F[i][1], F[i][2]); } }
    o.cube = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.cube); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cube), gl.STATIC_DRAW);
    o.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0, 0, 1, 0.5, -0.5, 0, 1, 1, 0.5, 0.5, 0, 1, 0, -0.5, -0.5, 0, 0, 1, 0.5, 0.5, 0, 1, 0, -0.5, 0.5, 0, 0, 0]), gl.STATIC_DRAW);
    n = isleMesh();
    o.land = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.land); gl.bufferData(gl.ARRAY_BUFFER, n, gl.STATIC_DRAW); o.landN = n.length / 9;
    o.sea = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.sea);
    q = IS.pal.sea;
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-260, 0, 260, 0, 1, 0, q[0], q[1], q[2], 260, 0, 260, 0, 1, 0, q[0], q[1], q[2], 260, 0, -260, 0, 1, 0, q[0], q[1], q[2], -260, 0, 260, 0, 1, 0, q[0], q[1], q[2], 260, 0, -260, 0, 1, 0, q[0], q[1], q[2], -260, 0, -260, 0, 1, 0, q[0], q[1], q[2]]), gl.STATIC_DRAW);
    /* the shadow picture: the island seen from the sun, with how far away each bit is written into the colours */
    o.shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o.shTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    o.shBuf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, o.shBuf);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.shTex, 0);
    q = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, q); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 1024, 1024);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, q);
    o.shOk = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    /* the sheet of labels: 64 squares, painted when a number or letter is first needed */
    ac = document.createElement('canvas'); ac.width = 128; ac.height = 128;
    o.atlas = { cv: ac, ctx: ac.getContext('2d'), tex: gl.createTexture(), map: {}, keys: [], used: [], font: '' };
    try { o.atlas.font = window.getComputedStyle($('isle')).getPropertyValue('--display') || ''; } catch (e2) {}
    if (!o.atlas.font) o.atlas.font = 'system-ui, sans-serif';
    gl.bindTexture(gl.TEXTURE_2D, o.atlas.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    o.VP = new Float32Array(16); o.LVP = new Float32Array(16); o.V = new Float32Array(16); o.P = new Float32Array(16); o.ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    o.eye = [0, 10, 10]; o.w = 1; o.h = 1; o.cw = 1; o.ch = 1;
    if (!IB.v){ IB.v = []; for (i = 0; i < IB.max; i++) IB.v.push(IB.m.subarray(i * 16, i * 16 + 16)); IL.v = []; for (i = 0; i < IL.max; i++) IL.v.push(IL.m.subarray(i * 16, i * 16 + 16)); }
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    return o;
  }
  /* Which square on the sheet holds this label. Paints it the first time; reuses the least used square when the sheet is full. */
  function igCell(key, kind){
    var A = IG.atlas, gl = IG.gl, i = A.map[key], n, best = -1, c = A.ctx, t = key.slice(2), f, w;
    if (i != null){ A.used[i] = IG.frame; return i; }
    for (n = 0; n < 64; n++){ if (A.keys[n] == null){ best = n; break; } if (A.used[n] < IG.frame - 2 && (best < 0 || A.used[n] < A.used[best])) best = n; }
    if (best < 0) best = 0;
    if (A.keys[best] != null) delete A.map[A.keys[best]];
    A.keys[best] = key; A.map[key] = best; A.used[best] = IG.frame;
    c.clearRect(0, 0, 128, 128);
    if (kind === 'p'){ c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(22, 8); c.arcTo(120, 8, 120, 120, 16); c.arcTo(120, 120, 8, 120, 16); c.arcTo(8, 120, 8, 8, 16); c.arcTo(8, 8, 120, 8, 16); c.closePath(); c.fill(); }
    f = t.length <= 1 ? 100 : t.length === 2 ? 84 : 60;
    c.font = '900 ' + f + 'px ' + A.font; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    w = c.measureText(t).width; if (w > 104){ f = Math.floor(f * 104 / w); c.font = '900 ' + f + 'px ' + A.font; }
    c.fillStyle = kind === 'w' ? '#ffffff' : '#0A1A5C';
    c.fillText(t, 64, 64 + f * 0.35);
    gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, (best % 8) * 128, Math.floor(best / 8) * 128, gl.RGBA, gl.UNSIGNED_BYTE, A.cv);
    return best;
  }

  /* ---------- the land, the trees and everything else that never moves, built once ---------- */
  function islePal(){
    var isl = (IS && IS.island) || 'star', b, k;
    if (isl !== 'star'){
      b = islePalBase(); 
      if (isl === 'ice'){ b.snow = true; b.top = [0.86, 0.94, 1]; b.hill = [0.78, 0.9, 1]; b.shore = [0.7, 0.85, 0.98]; b.pine = [0.36, 0.72, 0.95]; b.cap = [0.92, 0.98, 1]; b.sea = [0.12, 0.36, 0.7]; b.rock = [0.62, 0.78, 0.95]; }
      if (isl === 'jungle'){ b.snow = false; b.top = [0.3, 0.68, 0.28]; b.hill = [0.24, 0.6, 0.24]; b.shore = [0.95, 0.85, 0.55]; b.pine = [0.06, 0.42, 0.2]; b.cap = [0.4, 0.78, 0.2]; b.sea = [0.05, 0.6, 0.62]; b.rock = [0.5, 0.46, 0.4]; }
      if (isl === 'volcano'){ b.snow = false; b.top = [0.42, 0.34, 0.32]; b.hill = [0.36, 0.28, 0.26]; b.shore = [0.3, 0.24, 0.24]; b.pine = [0.32, 0.18, 0.14]; b.cap = [1, 0.46, 0.12]; b.sea = [0.95, 0.36, 0.08]; b.rock = [0.3, 0.26, 0.26]; }
      if (b.fog) b.fog = isl === 'volcano' ? [0.55, 0.32, 0.26] : isl === 'jungle' ? [0.62, 0.84, 0.78] : [0.78, 0.88, 1]; void k;
      return b;
    }
    return islePalBase();
  }
  function islePalBase(){
    var snow = festive(Date.now());
    return snow ? { snow: true, top: [0.955, 0.965, 1], hill: [0.93, 0.95, 1], shore: [0.83, 0.9, 0.98], path: [0.8, 0.7, 0.58], square: [0.88, 0.8, 0.69], sideA: [0.64, 0.68, 0.8], sideB: [0.4, 0.44, 0.6], rock: [0.7, 0.72, 0.8], pine: [0.1, 0.47, 0.34], cap: [0.97, 0.98, 1], sea: [0.22, 0.54, 0.86], fog: [0.8, 0.91, 1] }
      : { snow: false, top: [0.47, 0.76, 0.36], hill: [0.42, 0.7, 0.34], shore: [0.94, 0.86, 0.62], path: [0.82, 0.72, 0.58], square: [0.88, 0.8, 0.69], sideA: [0.62, 0.48, 0.34], sideB: [0.4, 0.3, 0.22], rock: [0.66, 0.66, 0.7], pine: [0.1, 0.5, 0.3], cap: [0.16, 0.58, 0.34], sea: [0.2, 0.58, 0.88], fog: [0.8, 0.92, 1] };
  }
  function isleMesh(){
    var v = [], P = IS.pal, H = ISLE.heights(), GW = ISLE.GW, GH = ISLE.GH, rnd = ISLE.lcg(5), i, j, h, x0, z0, cx, cz, c, k, lo, nb;
    function mul(c, m){ return [c[0] * m, c[1] * m, c[2] * m]; }
    function quad(p, n, c1, c2){ var q = [0, 1, 2, 0, 2, 3], a, cc; for (a = 0; a < 6; a++){ cc = q[a] < 2 ? c1 : c2; v.push(p[q[a] * 3], p[q[a] * 3 + 1], p[q[a] * 3 + 2], n[0], n[1], n[2], cc[0], cc[1], cc[2]); } }
    /* a box that can be turned round, with its own colour on top and darker feet */
    function box(x, y, z, sx, sy, sz, col, top, yaw){
      var hx = sx / 2, hy = sy / 2, hz = sz / 2, cs = Math.cos(yaw || 0), sn = Math.sin(yaw || 0), lowc = mul(col, sy > 0.3 ? 0.8 : 1);
      function P3(a, b, d){ return [x + a * cs + d * sn, y + b, z - a * sn + d * cs]; }
      function N(a, d){ return [a * cs + d * sn, 0, -a * sn + d * cs]; }
      function face(pa, pb, pc, pd, n, c1, c2){ quad(pa.concat(pb, pc, pd), n, c1, c2); }
      face(P3(-hx, hy, hz), P3(hx, hy, hz), P3(hx, hy, -hz), P3(-hx, hy, -hz), [0, 1, 0], top || col, top || col);
      face(P3(-hx, -hy, hz), P3(hx, -hy, hz), P3(hx, hy, hz), P3(-hx, hy, hz), N(0, 1), lowc, col);
      face(P3(hx, -hy, -hz), P3(-hx, -hy, -hz), P3(-hx, hy, -hz), P3(hx, hy, -hz), N(0, -1), lowc, col);
      face(P3(hx, -hy, hz), P3(hx, -hy, -hz), P3(hx, hy, -hz), P3(hx, hy, hz), N(1, 0), lowc, col);
      face(P3(-hx, -hy, -hz), P3(-hx, -hy, hz), P3(-hx, hy, hz), P3(-hx, hy, -hz), N(-1, 0), lowc, col);
    }
    function isPath(x, z){
      return (Math.abs(z) < 2 && Math.abs(x) < 22) || (Math.abs(x) < 2 && z > -8 && z < 10) || (x > 34 && ((Math.abs(z) < 2 && x < 42) || (x > 40 && x < 42 && z < 0 && z > -10))) || (x < -36 && Math.abs(z) < 2 && x > -44);
    }
    function at(a, b){ return (a < 0 || b < 0 || a >= GW || b >= GH) ? -3 : H[b * GW + a]; }
    for (j = 0; j < GH; j++) for (i = 0; i < GW; i++){
      h = H[j * GW + i]; if (h < 0) continue;
      x0 = ISLE.X0 + i * 2; z0 = ISLE.Z0 + j * 2; cx = x0 + 1; cz = z0 + 1;
      c = (cx * cx + cz * cz < 44 && h === 1) ? P.square : isPath(cx, cz) ? P.path : h < 0.5 ? P.shore : (h > 0.8 && h < 0.95) ? P.rock : h >= 2 ? mul(P.hill, h >= 4 ? 1.04 : h >= 3 ? 0.985 : 0.93) : P.top;
      c = mul(c, (((i + j) & 1) ? 1 : 0.972) * (0.985 + rnd() * 0.03));
      quad([x0, h, z0 + 2, x0 + 2, h, z0 + 2, x0 + 2, h, z0, x0, h, z0], [0, 1, 0], c, c);
      nb = [[0, 1, [x0, 0, z0 + 2, x0 + 2, 0, z0 + 2], [0, 0, 1]], [0, -1, [x0 + 2, 0, z0, x0, 0, z0], [0, 0, -1]], [1, 0, [x0 + 2, 0, z0 + 2, x0 + 2, 0, z0], [1, 0, 0]], [-1, 0, [x0, 0, z0, x0, 0, z0 + 2], [-1, 0, 0]]];
      for (k = 0; k < 4; k++){
        lo = at(i + nb[k][0], j + nb[k][1]); if (lo >= h) continue; if (lo < 0) lo = -0.8;
        c = nb[k][2];
        quad([c[0], lo, c[2], c[3], lo, c[5], c[3], h, c[5], c[0], h, c[2]], nb[k][3], mul(P.sideB, h - lo > 1.2 ? 0.9 : 1), h >= 2 ? mul(P.sideA, 1.02) : P.sideA);
      }
    }
    ISLE.decor().forEach(function(o){
      var y = ISLE.groundAt(o.x, o.z), s = o.s, yaw = rnd() * 1.5, col;
      if (o.t === 'rock'){ box(o.x, y + s * 0.55, o.z, s * 2, s * 1.15, s * 1.7, P.rock, P.snow ? P.cap : mul(P.rock, 1.1), yaw); box(o.x + s * 0.9, y + s * 0.3, o.z + s * 0.5, s, s * 0.6, s * 0.9, mul(P.rock, 0.92), P.snow ? P.cap : P.rock, yaw + 0.7); }
      else if (o.t === 'bush'){ box(o.x, y + 0.36 * s, o.z, 1.1 * s, 0.72 * s, 1.05 * s, mul(P.pine, 1.12), P.cap, yaw); box(o.x + 0.5 * s, y + 0.24 * s, o.z + 0.3 * s, 0.7 * s, 0.48 * s, 0.7 * s, P.pine, P.cap, yaw + 0.6); }
      else if (o.t === 'lamp'){ box(o.x, y + 1.4, o.z, 0.18, 2.8, 0.18, [0.1, 0.13, 0.36]); box(o.x, y + 0.12, o.z, 0.5, 0.24, 0.5, [0.1, 0.13, 0.36]); box(o.x, y + 3.25, o.z, 0.62, 0.1, 0.62, [0.1, 0.13, 0.36], P.cap); }
      else if (o.t === 'gift'){
        col = [[0.9, 0.28, 0.3], [0.14, 0.28, 1], [1, 0.78, 0.24], [0.05, 0.65, 0.63]][o.c || 0];
        box(o.x, y + 0.3 * s, o.z, 0.92 * s, 0.6 * s, 0.92 * s, col, null, yaw * 0.3); box(o.x, y + 0.31 * s, o.z, 0.96 * s, 0.62 * s, 0.2 * s, [1, 1, 1], null, yaw * 0.3); box(o.x, y + 0.31 * s, o.z, 0.2 * s, 0.62 * s, 0.96 * s, [1, 1, 1], null, yaw * 0.3);
      } else if (o.t === 'house'){
        box(o.x, y + 1.2, o.z, 3, 2.4, 2.8, [0.98, 0.93, 0.82]); box(o.x, y + 2.75, o.z, 3.5, 0.7, 3.3, [0.86, 0.3, 0.3], P.cap); box(o.x, y + 3.4, o.z, 2.3, 0.6, 2.2, [0.86, 0.3, 0.3], P.cap); box(o.x, y + 4, o.z, 1.1, 0.6, 1.1, [0.86, 0.3, 0.3], P.cap);
        box(o.x - 0.2, y + 0.75, o.z + 1.42, 0.8, 1.5, 0.1, [0.14, 0.28, 1]); box(o.x + 0.95, y + 1.5, o.z + 1.42, 0.6, 0.6, 0.1, [1, 0.86, 0.4]);
      } else if (o.t === 'chest'){ box(o.x, y + 0.4, o.z, 1.5, 0.8, 1, [0.55, 0.36, 0.2]); box(o.x, y + 0.86, o.z, 1.56, 0.16, 1.06, [1, 0.78, 0.24]); box(o.x, y + 0.5, o.z + 0.52, 0.26, 0.3, 0.06, [1, 0.78, 0.24]); }
    });
    /* a blue ring of blocks at each place to answer questions */
    ISLE.RINGS.forEach(function(r){ var a, n; for (n = 0; n < 12; n++){ a = n * Math.PI / 6; box(r.x + Math.cos(a) * 1.75, 1.07, r.z + Math.sin(a) * 1.75, 0.6, 0.14, 0.5, [0.14, 0.28, 1], null, -a + Math.PI / 2); } });
    /* posts where the stepping stones start, and the edges of the two squares */
    ISLE.CROSS.forEach(function(c2){ var zx = c2.x0 - c2.dx * 0.52; c2.lanes.forEach(function(lz){ [-3.3, 3.3].forEach(function(d){ box(zx, 0.9, lz + d, 0.3, 1, 0.3, [0.1, 0.13, 0.36], [0.14, 0.28, 1]); }); }); });
    ISLE.PADS.forEach(function(p){ box(p[0], 1.03, p[1], 2.1, 0.06, 2.1, [0.1, 0.13, 0.36]); });
    ISLE.HILL.steps.forEach(function(q){ box(ISLE.HILL.x, q[1] + 0.25, q[0], 2, 0.5, 1, P.path, mul(P.path, 1.08)); });
    return new Float32Array(v);
  }

  /* ---------- things that move: drawn fresh every frame ---------- */
  function isleEase(u){ var c = 1.70158; u = Math.max(0, Math.min(1, u)) - 1; return 1 + (c + 1) * u * u * u + c * u * u; }           /* overshoots a little, then settles */
  function isleLook(kid){ var l = lookOf(kid), c = COLS[kid][l.col] || COLS[kid][0]; return { col: l.col || 0, a: isleHex(c[1]), b: isleHex(c[2] || '#f6dfc2'), wear: l.wear || {} }; }
  function isleLookOf(kid, lk){ var c = COLS[kid][lk && lk.col] || COLS[kid][0], w = (lk && lk.wear && typeof lk.wear === 'object') ? lk.wear : {}; return { col: 0, a: isleHex(c[1]), b: isleHex(c[2] || '#f6dfc2'), wear: { hat: String(w.hat || ''), neck: String(w.neck || ''), face: String(w.face || '') } }; }
  function isleStar(x, y, z, s, spin, c, glow){
    igPush(); igT(x, y, z); igRY(spin);
    igPush(); igS(s, s, s * 0.3); igBox(c, glow, 1, true); igPop();
    igPush(); igRZ(Math.PI / 4); igS(s, s, s * 0.3); igBox(c, glow, 1, true); igPop();
    igPop();
  }
  function isleHat(id, y){
    var red = [0.86, 0.2, 0.22], white = [1, 1, 1], gold = [1, 0.78, 0.24];
    if (id === 'santa'){ igCube(0, y + 0.05, 0, 0.74, 0.12, 0.68, white); igCube(0, y + 0.22, 0, 0.6, 0.24, 0.56, red); igCube(0.04, y + 0.42, -0.04, 0.4, 0.2, 0.38, red); igCube(0.16, y + 0.56, -0.1, 0.22, 0.16, 0.22, red); igCube(0.3, y + 0.6, -0.14, 0.17, 0.17, 0.17, white); }
    else if (id === 'bobble'){ igCube(0, y + 0.06, 0, 0.74, 0.14, 0.68, [0.14, 0.28, 1]); igCube(0, y + 0.24, 0, 0.62, 0.24, 0.58, [0.3, 0.6, 1]); igCube(0, y + 0.44, 0, 0.2, 0.2, 0.2, white); }
    else if (id === 'party'){ igCube(0, y + 0.1, 0, 0.44, 0.2, 0.44, [0.55, 0.38, 0.95]); igCube(0, y + 0.3, 0, 0.3, 0.2, 0.3, gold); igCube(0, y + 0.5, 0, 0.16, 0.2, 0.16, [0.55, 0.38, 0.95]); igCube(0, y + 0.66, 0, 0.14, 0.14, 0.14, gold, 0.6); }
    else if (id === 'crown'){ igCube(0, y + 0.07, 0, 0.6, 0.14, 0.56, gold, 0.25); igCube(-0.22, y + 0.22, 0.2, 0.14, 0.18, 0.14, gold, 0.25); igCube(0.22, y + 0.22, 0.2, 0.14, 0.18, 0.14, gold, 0.25); igCube(0, y + 0.24, 0.2, 0.14, 0.22, 0.14, gold, 0.25); igCube(-0.22, y + 0.22, -0.2, 0.14, 0.18, 0.14, gold, 0.25); igCube(0.22, y + 0.22, -0.2, 0.14, 0.18, 0.14, gold, 0.25); }
  }
  /* A block character: Harry's reindeer or Effie's fairy, in the colours and hat they chose on their chart. */
  function isleAvatar(p){
    var t = IS.t, L = IS.look[p.kid], sw = Math.min(1, (p.speed || 0) / 4), a = Math.sin(p.walk) * 0.8 * sw, cheer = (IS.cheer[p.id] || 0) > t, up = cheer || !p.ground, dark = [0.12, 0.1, 0.2], cream = [0.96, 0.87, 0.76];
    var yy = p.y + (cheer ? Math.abs(Math.sin(t * 9)) * 0.45 : 0) + (p.ground ? Math.abs(Math.sin(p.walk)) * 0.07 * sw + Math.sin(t * 2.2 + p.slot * 2) * 0.012 : 0);
    var sq = 1 - 0.2 * Math.max(0, 1 - (t - (IS.land[p.id] || -9)) / 0.16), blink = ((t * 0.31 + p.slot * 0.37) % 1) > 0.965 ? 0.15 : 1, fur = L.a, skin = [0.95, 0.97, 1], arm = up ? -2.75 : 0, w = L.wear, top = 1.75;
    function limb(x, y, z, rx, rz, sx, sy, sz, c){ igPush(); igT(x, y, z); igRX(rx); igRZ(rz); igT(0, -sy / 2, 0); igS(sx, sy, sz); igBox(c); igPop(); }
    if (p.dead > 0) return;
    igPush(); igT(p.x, yy, p.z); igRY(p.yaw + (cheer ? Math.sin(t * 8) * 0.6 : 0)); igS(1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6);
    if (p.kid === 'harry'){
      limb(-0.16, 0.52, 0, a, 0, 0.24, 0.52, 0.26, [0.3, 0.19, 0.1]); limb(0.16, 0.52, 0, -a, 0, 0.24, 0.52, 0.26, [0.3, 0.19, 0.1]);
      igCube(0, 0.83, 0, 0.64, 0.64, 0.42, fur); igCube(0, 0.8, 0.215, 0.36, 0.42, 0.02, cream); igCube(0, 0.66, -0.24, 0.14, 0.14, 0.1, [1, 1, 1]);
      limb(-0.42, 1.1, 0, up ? arm : -a, -0.08, 0.2, 0.54, 0.22, fur); limb(0.42, 1.1, 0, up ? arm : a, 0.08, 0.2, 0.54, 0.22, fur);
      igCube(0, 1.46, 0, 0.7, 0.62, 0.62, fur); igCube(0, 1.36, 0.36, 0.36, 0.26, 0.14, cream); igCube(0, 1.44, 0.46, 0.15, 0.15, 0.12, [0.92, 0.16, 0.16], 0.55);
      igCube(-0.17, 1.56, 0.315, 0.1, 0.13 * blink, 0.02, dark); igCube(0.17, 1.56, 0.315, 0.1, 0.13 * blink, 0.02, dark); igCube(0, 1.27, 0.435, 0.16, 0.03, 0.02, dark);
      igCube(-0.4, 1.66, 0, 0.14, 0.14, 0.1, fur); igCube(0.4, 1.66, 0, 0.14, 0.14, 0.1, fur);
      [-1, 1].forEach(function(s){ igCube(s * 0.22, 1.94, -0.05, 0.08, 0.36, 0.08, [0.45, 0.28, 0.14]); igCube(s * 0.32, 2, -0.05, 0.2, 0.08, 0.08, [0.45, 0.28, 0.14]); igCube(s * 0.4, 2.1, -0.05, 0.08, 0.18, 0.08, [0.45, 0.28, 0.14]); });
      top = 1.77;
    } else {
      limb(-0.14, 0.5, 0, a, 0, 0.18, 0.5, 0.2, skin); limb(0.14, 0.5, 0, -a, 0, 0.18, 0.5, 0.2, skin);
      igCube(0, 0.6, 0, 0.84, 0.3, 0.56, fur); igCube(0, 0.9, 0, 0.58, 0.5, 0.4, fur); igCube(0.12, 0.62, 0.285, 0.08, 0.08, 0.02, [1, 1, 1]); igCube(-0.2, 0.56, 0.285, 0.08, 0.08, 0.02, [1, 1, 1]);
      limb(-0.38, 1.1, 0, up ? arm : -a, -0.1, 0.16, 0.5, 0.18, skin); limb(0.38, 1.1, 0, up ? arm : a, 0.1, 0.16, 0.5, 0.18, skin);
      igCube(0, 1.44, 0, 0.66, 0.6, 0.6, skin);
      igCube(0, 1.76, -0.02, 0.72, 0.14, 0.68, L.b); igCube(0, 1.5, -0.33, 0.72, 0.56, 0.1, L.b); igCube(0, 1.7, 0.31, 0.72, 0.1, 0.06, L.b); igCube(-0.42, 1.44, 0, 0.16, 0.34, 0.24, L.b); igCube(0.42, 1.44, 0, 0.16, 0.34, 0.24, L.b);
      igCube(-0.16, 1.5, 0.305, 0.1, 0.13 * blink, 0.02, dark); igCube(0.16, 1.5, 0.305, 0.1, 0.13 * blink, 0.02, dark); igCube(0, 1.3, 0.305, 0.16, 0.03, 0.02, dark);
      igCube(-0.24, 1.36, 0.305, 0.1, 0.06, 0.02, [1, 0.62, 0.75]); igCube(0.24, 1.36, 0.305, 0.1, 0.06, 0.02, [1, 0.62, 0.75]);
      [-1, 1].forEach(function(s){ igPush(); igT(s * 0.1, 1.08, -0.24); igRY(s * (0.5 + Math.sin(t * 16) * 0.35)); igT(s * 0.3, 0.1, 0); igS(0.56, 0.7, 0.04); igBox([0.84, 0.93, 1], 0.5, 0.72, true); igPop(); });
      top = 1.84;
    }
    if (w.hat) isleHat(w.hat, top);
    if (w.neck === 'scarf'){ igCube(0, 1.14, 0, 0.56, 0.12, 0.5, [0.86, 0.2, 0.22]); igCube(0.16, 0.96, 0.24, 0.14, 0.3, 0.06, [0.86, 0.2, 0.22]); }
    else if (w.neck === 'bow') igCube(0, 1.12, 0.23, 0.3, 0.12, 0.06, [0.14, 0.28, 1]);
    else if (w.neck === 'medal') igCube(0, 0.98, 0.225, 0.16, 0.16, 0.04, [1, 0.78, 0.24], 0.4);
    if (w.face === 'shades') igCube(0, p.kid === 'harry' ? 1.56 : 1.5, 0.33, 0.56, 0.13, 0.03, [0.08, 0.08, 0.14]);
    else if (w.face === 'specs') igCube(0, p.kid === 'harry' ? 1.56 : 1.5, 0.33, 0.56, 0.05, 0.03, [1, 0.45, 0.7]);
    igPop();
  }
  /* A snowman holding up an answer. k is how far it has popped up; out is how far it has sunk again. */
  function isleMan(x, z, k, out, shake, text, scarf){
    var y = ISLE.groundAt(x, z), t = IS.t, white = [1, 1, 1], dark = [0.1, 0.1, 0.18];
    if (k <= 0.01 || out >= 1) return;
    igPush(); igT(x + shake, y - out * 3.2, z); igRZ(Math.sin(t * 2 + x) * 0.03); igS(k, k, k);
    igCube(0, 0.55, 0, 1.36, 1.1, 1.26, white); igCube(0, 1.5, 0, 1.04, 0.86, 0.98, white); igCube(0, 2.26, 0, 0.76, 0.72, 0.74, white);
    igCube(0, 1.96, 0, 1.1, 0.16, 1.04, scarf); igCube(0.3, 1.74, 0.5, 0.2, 0.36, 0.08, scarf);
    igCube(-0.17, 2.36, 0.375, 0.1, 0.1, 0.03, dark); igCube(0.17, 2.36, 0.375, 0.1, 0.1, 0.03, dark); igCube(0, 2.22, 0.5, 0.12, 0.12, 0.28, [1, 0.55, 0.12]);
    igCube(0, 2.66, 0, 0.9, 0.08, 0.86, dark); igCube(0, 2.9, 0, 0.56, 0.42, 0.54, dark);
    igPush(); igT(-0.62, 1.6, 0); igRZ(0.7); igT(-0.3, 0, 0); igS(0.66, 0.09, 0.09); igBox([0.45, 0.28, 0.14]); igPop();
    igPush(); igT(0.62, 1.6, 0); igRZ(-0.7); igT(0.3, 0, 0); igS(0.66, 0.09, 0.09); igBox([0.45, 0.28, 0.14]); igPop();
    igCube(0, 1.12, 0.68, 1.42, 1.24, 0.1, [0.14, 0.28, 1]);
    igPop();
    if (out < 0.05) igLabel(x + shake, y + 1.12 * k, z + 0.74 * k, 1.16 * k, 'p:' + text, 'p', false, 1);
  }
  function isleScene(){
    var g = IS.g, t = IS.t, P = IS.pal, blue = [0.14, 0.28, 1], gold = [1, 0.78, 0.24], teal = [0.05, 0.65, 0.63], cream = [0.99, 0.97, 0.9], grey = [0.56, 0.64, 0.76], T = ISLE.TREE, gy = ISLE.groundAt(T.x, T.z);
    var loc = g.players.filter(function(p){ return p.local; }), i, j, k, R, L, c, s, m, u, y, key, need, col, H = g.hill, lit, fx = IG.fx, fz = IG.fz;
    function wants(id){ return loc.some(function(p){ return !ISLE.has(g, p, id); }); }
    function beam(x, y0, z, c2){
      var near = 1e9, a2;
      loc.forEach(function(p){ near = Math.min(near, Math.sqrt((p.x - x) * (p.x - x) + (p.z - z) * (p.z - z))); });
      a2 = (0.15 + Math.sin(t * 2.4 + x) * 0.04) * Math.max(0, Math.min(1, (near - 6) / 7));
      if (a2 > 0.01) igCube(x, y0 + 8, z, 0.9, 16, 0.9, c2, 1, a2, true);
    }
    /* A tree fades when someone walks behind it, so nobody is ever hidden. */
    function ghost(key, x, z, w, tall){
      var sY = Math.sin(IS.yaw || 0), cY = Math.cos(IS.yaw || 0), hide = loc.some(function(p){ var ax = x - p.x, az = z - p.z, dz = ax * sY + az * cY, lat = ax * cY - az * sY; return p.dead <= 0 && dz > -0.4 && dz < tall * 1.15 + 1.2 && Math.abs(lat) < w + 0.9; }), a = IS.fade[key] == null ? 1 : IS.fade[key];
      a += ((hide ? 0.16 : 1) - a) * Math.min(1, (IS.ddt || 0) * 9 + (IS.fade[key] == null ? 1 : 0)); IS.fade[key] = a;
      return a > 0.985 ? 1 : a;
    }
    g.players.forEach(isleAvatar);
    u = ghost('tree', T.x, T.z, 2.6, 7.4);
    igCube(T.x, gy + 0.7, T.z, 1, 1.4, 1, [0.45, 0.3, 0.2], 0, u);
    [[5, 0], [3.9, 1.3], [2.8, 2.6], [1.7, 3.9]].forEach(function(q, n){ igCube(T.x, gy + 1.85 + q[1], T.z, q[0], 1.3, q[0], n % 2 ? [0.08, 0.42, 0.3] : P.pine, 0, u); igCube(T.x, gy + 2.54 + q[1], T.z, q[0], 0.09, q[0], P.cap, 0, u); });
    IS.treeA = u;
    ISLE.decor().forEach(function(o, n){
      var y0, a, sc = o.s;
      if (o.t !== 'pine' || Math.abs(o.x - fx) > 46) return;
      y0 = ISLE.groundAt(o.x, o.z); a = ghost('p' + n, o.x, o.z, 1.2 * sc, 3.4 * sc);
      igCube(o.x, y0 + 0.5 * sc, o.z, 0.5 * sc, sc, 0.5 * sc, [0.45, 0.3, 0.2], 0, a);
      [[2.3, 0.9, 1.35], [1.65, 0.85, 2.2], [1, 0.8, 3]].forEach(function(q, k2){
        igPush(); igT(o.x, y0 + q[2] * sc, o.z); igRY(n * 0.7 + k2 * 0.5);
        igPush(); igS(q[0] * sc, q[1] * sc, q[0] * sc); igBox(k2 === 1 ? [P.pine[0] * 0.9, P.pine[1] * 0.9, P.pine[2] * 0.9] : P.pine, 0, a); igPop();
        igT(0, q[1] * sc / 2 + 0.04, 0); igS(q[0] * sc, 0.08, q[0] * sc); igBox(P.cap, 0, a);
        igPop();
      });
    });
    /* rings and their snowmen */
    for (i = 0; i < g.rings.length; i++){
      R = g.rings[i]; need = wants(R.id);
      igCube(R.x, 1.03, R.z, 2.5, 0.05, 2.5, need ? blue : teal, 0.7, need ? 0.3 + Math.sin(t * 3 + i) * 0.1 : 0.22, true);
      if (need && !R.owner) beam(R.x, 1, R.z, blue);
      m = IS.men[R.id];
      if (m) for (j = 0; j < 3; j++) if (m[j].up){
        u = m[j].out ? (t - m[j].out) : 0;
        if (m[j].how === 'right'){ if (u > 0) continue; }
        isleMan(R.x + ISLE.MEN[j][0], R.z + ISLE.MEN[j][1], isleEase((t - m[j].up - j * 0.07) / 0.42), m[j].out ? Math.max(0, (u - (m[j].how === 'wrong' ? 0.35 : 0)) / 0.35) : 0, (m[j].how === 'wrong' && u < 0.35) ? Math.sin(u * 50) * 0.16 : 0, m[j].text, ICOL[m[j].kid] || blue);
      }
    }
    /* stepping stones */
    for (i = 0; i < g.lanes.length; i++){
      L = g.lanes[i]; c = ISLE.CROSS[L.ci]; m = IS.rise[L.ci + '|' + L.li] || -9;
      for (k = 0; k < c.cols; k++) for (j = 0; j < 3; j++){
        s = ISLE.stoneXZ(L, k, j); key = L.ci + '|' + L.li + '|' + k + '|' + j;
        if (Math.abs(s[0] - fx) > 46) continue;
        if (L.st === 'idle'){ igCube(s[0], -0.18, s[1], 1.8, 0.5, 1.8, grey, 0, 1, true); continue; }
        u = isleEase((t - m - k * 0.06) / 0.4); y = -0.18 + u * 0.43;
        if (L.gone[k][j]){ u = IS.sink[key] ? (t - IS.sink[key]) / 0.5 : 2; if (u >= 1) continue; igCube(s[0], 0.25 - u * 1.2, s[1], 1.8, 0.5, 1.8, [0.9, 0.3, 0.3]); continue; }
        lit = k < L.n && j === L.right[k] && (k <= L.at || L.st === 'done');
        igCube(s[0], y, s[1], 1.84, 0.5, 1.84, lit ? gold : cream, lit ? 0.25 : 0);
        if (k < L.n && L.vals[k][j] !== '') igLabel(s[0], y + 0.262, s[1], 1.5, 'i:' + L.vals[k][j], 'i', true, 1);
      }
    }
    ISLE.CROSS.forEach(function(c2){ if (wants(c2.id)) beam(c2.x0 - c2.dx * 1.1, 0.4, 0, blue); });
    /* the hill and its three floating answers */
    if (wants('hill') && !H.owner) beam(ISLE.HILL.x, 4, ISLE.HILL.z, blue);
    for (j = 0; j < 3; j++){
      s = ISLE.HILL.plats[j]; u = IS.plat[j] ? (t - IS.plat[j]) / 0.6 : 0;
      if (H.gone[j]){ if (u >= 1 || !IS.plat[j]) continue; igCube(s[0], ISLE.HILL.py - 0.22 - u * u * 6, s[1], 2.4, 0.45, 2.4, [0.9, 0.3, 0.3]); continue; }
      igCube(s[0], ISLE.HILL.py - 0.225, s[1], 2.4, 0.45, 2.4, H.gold === j ? gold : H.q ? cream : grey, H.gold === j ? 0.3 : 0);
      if (H.q && IS.platText) igLabel(s[0], ISLE.HILL.py + 0.012, s[1], 1.9, 'i:' + IS.platText[j], 'i', true, 1);
    }
    /* the two yellow squares, the bridge and the team star */
    for (j = 0; j < 2; j++){ s = ISLE.PADS[j]; igCube(s[0], g.pad[j] ? 1.04 : 1.1, s[1], 1.8, g.pad[j] ? 0.08 : 0.2, 1.8, gold, g.pad[j] ? 0.9 : 0.35); }
    if (!g.bridge) beam(41, 1, -7, gold);
    if (g.bridge) for (j = 0; j < 3; j++){ s = ISLE.BRIDGE[j]; u = isleEase((t - IS.bridgeT - j * 0.18) / 0.5); igCube(s[0], -1.2 + u * 1.45, s[1], 1.9, 0.5, 1.9, j % 2 ? [0.8, 0.62, 0.4] : [0.72, 0.54, 0.34]); }
    if (!g.team){ isleStar(ISLE.TEAM.x, 2.7 + Math.sin(t * 2) * 0.2, ISLE.TEAM.z, 1.3, t * 1.6, gold, 0.85); igCube(ISLE.TEAM.x, 1.1, ISLE.TEAM.z, 1.2, 0.4, 1.2, P.rock); }
    /* the Star Tree: one light for every star won, in the colour of whoever won it, and the big star on top */
    for (j = 0; j < IS.bulbs.length; j++){
      s = IS.bulbs[j]; m = IS.lights[j]; lit = m && t >= m.on;
      igCube(T.x + s[0], gy + s[1], T.z + s[2], lit ? 0.4 : 0.24, lit ? 0.4 : 0.24, lit ? 0.4 : 0.24, lit ? m.col : [0.5, 0.56, 0.62], lit ? 0.85 + Math.sin(t * 5 + j) * 0.15 : 0, IS.treeA < 1 ? Math.max(0.35, IS.treeA) : 1, true);
    }
    lit = g.team && t >= (IS.topOn || 0);
    isleStar(T.x, gy + 7.35, T.z, g.lit ? 1.5 + Math.sin(t * 6) * 0.15 : 1.1, g.lit ? t * 3 : t * 0.4, lit ? gold : [0.6, 0.6, 0.55], lit ? 0.95 : 0);
    ISLE.decor().forEach(function(o){ if (o.t === 'lamp') igCube(o.x, ISLE.groundAt(o.x, o.z) + 2.95, o.z, 0.42, 0.5, 0.42, [1, 0.9, 0.55], 0.9, 1, true); });
    /* gems */
    for (j = 0; j < ISLE.GEMS.length; j++) if (!g.gems[j]){
      s = ISLE.GEMS[j]; if (Math.abs(s[0] - fx) > 46) continue;
      igPush(); igT(s[0], ISLE.groundAt(s[0], s[1]) + 0.95 + Math.sin(t * 2.5 + j) * 0.12, s[1]); igRY(t * 2 + j); igRX(0.7); igRZ(0.7); igS(0.34, 0.34, 0.34); igBox([0.3, 0.9, 1], 0.75, 1, true); igPop();
    }
    /* stars flying to the tree, snowballs, sparkles */
    IS.fly.forEach(function(f){ var q = Math.max(0, Math.min(1, (t - f.t0) / f.dur)), e = q * q * (3 - 2 * q); isleStar(f.x0 + (f.x1 - f.x0) * e, f.y0 + (f.y1 - f.y0) * e + Math.sin(q * Math.PI) * 5, f.z0 + (f.z1 - f.z0) * e, 0.9 - q * 0.4, t * 9, f.col, 1); });
    IS.balls.forEach(function(b){ var q = Math.max(0, Math.min(1, (t - b.t0) / b.dur)); igCube(b.x0 + (b.x1 - b.x0) * q, b.y0 + (b.y1 - b.y0) * q + Math.sin(q * Math.PI) * 1.1, b.z0 + (b.z1 - b.z0) * q, 0.34, 0.34, 0.34, [1, 1, 1], 0.4); });
    (IS.prints || []).forEach(function(f){ var a = Math.max(0, 1 - (t - f.t) / 5) * 0.35; if (a > 0.01){ igPush(); igT(f.x, f.y + 0.03, f.z); igRY(f.yaw); igS(0.22, 0.02, 0.32); igBox([0.35, 0.42, 0.6], 0, a, true); igPop(); } });
    IS.parts.forEach(function(q){ var e = q.s * Math.min(1, q.life / (q.max * 0.5)); igPush(); igT(q.x, q.y, q.z); igRY(q.life * 6); igS(e, e, e); igBox(q.c, q.glow, 1, true); igPop(); });
    if (P.snow && !still()) for (j = 0; j < 70; j++){
      u = (j * 0.6180339) % 1; k = (j * 0.7548777) % 1;
      igCube(fx - 30 + ((u * 60 + Math.sin(t * 0.5 + j) * 0.8) % 60), 15 - ((t * (1.3 + k) + j * 1.7) % 16), fz - 24 + k * 52, 0.1, 0.1, 0.1, [1, 1, 1], 1, 0.9, true);
    }
  }
  function islePuff(x, y, z, n, c, up, glow, size){
    var i, a, sp;
    if (still()) n = Math.min(n, 4);
    for (i = 0; i < n && IS.parts.length < 260; i++){ a = Math.random() * 6.283; sp = 1 + Math.random() * 3; IS.parts.push({ x: x, y: y, z: z, vx: Math.cos(a) * sp, vy: (up || 3) * (0.5 + Math.random()), vz: Math.sin(a) * sp, life: 0.5 + Math.random() * 0.5, max: 1, s: (size || 0.2) * (0.6 + Math.random() * 0.8), c: c, glow: glow || 0 }); }
  }

  var CONF = [[1, 0.36, 0.45], [1, 0.78, 0.24], [0.18, 0.56, 1], [0.05, 0.65, 0.63], [0.46, 0.31, 0.88], [1, 1, 1]];
  function isleConfetti(x, y, z, n){
    var i, a, sp;
    if (still()) n = Math.min(n, 6);
    for (i = 0; i < n && IS.parts.length < 300; i++){ a = Math.random() * 6.283; sp = 1.5 + Math.random() * 4; IS.parts.push({ x: x, y: y, z: z, vx: Math.cos(a) * sp, vy: 4 + Math.random() * 5, vz: Math.sin(a) * sp, life: 0.9 + Math.random() * 0.8, max: 1.7, s: 0.14 + Math.random() * 0.1, c: CONF[i % CONF.length], glow: 0.6 }); }
  }
  function isleFlash(col){ var el = $('isle-flash'); if (!el || still()) return; el.style.background = col || 'rgba(255,224,138,.55)'; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }
  /* ---------- one picture ---------- */
  function isleProj(x, y, z){
    var m = IG.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (w <= 0.01) return null;
    return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * IG.cw, (1 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5 + 0.5)) * IG.ch];
  }
  function isleCam(dt){
    var YW, PT, g = IS.g, C = IS.cam, n = 0, x = 0, y = 0, z = 0, sep = 0, a = null, i, p, d, asp = IG.w / IG.h, k = dt <= 0 ? 1 : Math.min(1, dt * 5), hs;
    for (i = 0; i < g.players.length; i++){ p = g.players[i]; if (!p.local) continue; x += p.x; z += p.z; y += Math.max(0, p.dead > 0 ? p.safe.y : p.y); n++; if (a) sep = Math.sqrt((a.x - p.x) * (a.x - p.x) + (a.z - p.z) * (a.z - p.z)); a = p; }
    x /= n; y /= n; z /= n; YW = IS.yaw || 0; PT = IS.pitch || IPITCH; x -= Math.sin(YW) * (n > 1 ? 1.6 : 2.6); z -= Math.cos(YW) * (n > 1 ? 1.6 : 2.6);      /* look a little ahead, the way the camera faces */
    d = n > 1 ? Math.max(14.5, Math.min(40, 12.5 + sep * 0.95)) : 12.5;
    if (IS.fired){ x = ISLE.TREE.x; z = ISLE.TREE.z + 1; y = ISLE.groundAt(x, z) + 5.5; d = 22; }        /* the end: step back and look at the whole tree */
    if (asp < 1.15) d *= 1.15 / Math.max(0.5, asp);
    if (!C){ C = IS.cam = { x: x, y: y, z: z, d: d }; k = 1; }
    C.x += (x - C.x) * k; C.y += (y - C.y) * k * 0.6; C.z += (z - C.z) * k; C.d += (d - C.d) * k * 0.7;
    IG.fx = C.x; IG.fz = C.z;
    IG.eye[0] = C.x + Math.sin(YW) * Math.cos(PT) * C.d; IG.eye[1] = C.y + Math.sin(PT) * C.d; IG.eye[2] = C.z + Math.cos(YW) * Math.cos(PT) * C.d;
    igLook(IG.V, IG.eye[0], IG.eye[1], IG.eye[2], C.x, C.y + 1, C.z);
    igPersp(IG.P, IFOV, asp, 0.5, 260);
    igMul(IG.VP, IG.P, IG.V);
    IS.px = IG.ch / (2 * Math.tan(IFOV / 2)) / C.d;
    hs = Math.max(21, Math.min(46, C.d * 1.5));
    x = Math.round(C.x); z = Math.round(C.z - C.d * 0.3);
    igLook(IG.V, x + ISUN[0] * 80, ISUN[1] * 80, z + ISUN[2] * 80, x, 0, z);
    igOrtho(IG.P, hs, 1, 170);
    igMul(IG.LVP, IG.P, IG.V);
  }
  function isleDraw(){
    var gl = IG.gl, cv = $('isle-cv'), U = IG.U3, P = IS.pal, sc, w, h2, i, o, sh, C;
    if (!cv) return;
    IG.frame++;
    IG.cw = cv.clientWidth || 1; IG.ch = cv.clientHeight || 1;
    sc = Math.min(window.devicePixelRatio || 1, IS.q.scale);
    w = Math.max(2, Math.round(IG.cw * sc)); h2 = Math.max(2, Math.round(IG.ch * sc));
    if (cv.width !== w || cv.height !== h2){ cv.width = w; cv.height = h2; }
    IG.w = w; IG.h = h2;
    IS.ddt = IS.camDt || 0; isleCam(IS.ddt); IS.camDt = 0; C = IS.cam;
    IB.n = 0; IL.n = 0; igIdent();
    isleScene();
    sh = IS.q.sh && IG.shOk;
    gl.disable(gl.BLEND); gl.depthMask(true);
    if (sh){
      gl.bindFramebuffer(gl.FRAMEBUFFER, IG.shBuf); gl.viewport(0, 0, 1024, 1024); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(IG.PD); gl.uniformMatrix4fv(IG.UD.uVP, false, IG.LVP);
      gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
      gl.bindBuffer(gl.ARRAY_BUFFER, IG.land); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0);
      gl.uniformMatrix4fv(IG.UD.uM, false, IG.ID); gl.drawArrays(gl.TRIANGLES, 0, IG.landN);
      gl.bindBuffer(gl.ARRAY_BUFFER, IG.cube); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      for (i = 0; i < IB.n; i++) if (IB.c[i * 6 + 5] > 0.5){ gl.uniformMatrix4fv(IG.UD.uM, false, IB.v[i]); gl.drawArrays(gl.TRIANGLES, 0, 36); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, w, h2); gl.clearColor(P.fog[0], P.fog[1], P.fog[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(IG.P3);
    gl.uniformMatrix4fv(U.uVP, false, IG.VP); gl.uniformMatrix4fv(U.uLVP, false, IG.LVP);
    gl.uniform3f(U.uSun, ISUN[0], ISUN[1], ISUN[2]); gl.uniform3f(U.uSunC, 0.62, 0.55, 0.42); gl.uniform3f(U.uSkyC, 0.6, 0.68, 0.84); gl.uniform3f(U.uGndC, 0.5, 0.47, 0.5);
    gl.uniform3f(U.uFogC, P.fog[0], P.fog[1], P.fog[2]); gl.uniform3f(U.uCam, IG.eye[0], IG.eye[1], IG.eye[2]); gl.uniform2f(U.uFog, C.d + 30, C.d + 95);
    gl.uniform1f(U.uShOn, sh ? 1 : 0); gl.uniform1f(U.uTime, IS.t); gl.uniform1f(U.uGlow, 0); gl.uniform1f(U.uWater, 0); gl.uniform1f(U.uAlpha, 1); gl.uniform3f(U.uTint, 1, 1, 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, IG.shTex); gl.uniform1i(U.uSh, 0);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.uniformMatrix4fv(U.uM, false, IG.ID);
    gl.bindBuffer(gl.ARRAY_BUFFER, IG.land); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 36, 24);
    gl.drawArrays(gl.TRIANGLES, 0, IG.landN);
    gl.bindBuffer(gl.ARRAY_BUFFER, IG.sea); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 36, 24);
    gl.uniform1f(U.uWater, 1); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.uniform1f(U.uWater, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, IG.cube); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.disableVertexAttribArray(2); gl.vertexAttrib3f(2, 1, 1, 1);
    for (i = 0; i < IB.n; i++){
      o = i * 6; if (IB.c[o + 4] < 0.99) continue;
      gl.uniformMatrix4fv(U.uM, false, IB.v[i]); gl.uniform3f(U.uTint, IB.c[o], IB.c[o + 1], IB.c[o + 2]); gl.uniform1f(U.uGlow, IB.c[o + 3]); gl.drawArrays(gl.TRIANGLES, 0, 36);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    for (i = 0; i < IB.n; i++){
      o = i * 6; if (IB.c[o + 4] >= 0.99) continue;
      gl.depthMask(IB.c[o + 5] > 0.5);
      gl.uniformMatrix4fv(U.uM, false, IB.v[i]); gl.uniform3f(U.uTint, IB.c[o], IB.c[o + 1], IB.c[o + 2]); gl.uniform1f(U.uGlow, IB.c[o + 3]); gl.uniform1f(U.uAlpha, IB.c[o + 4]); gl.drawArrays(gl.TRIANGLES, 0, 36);
    }
    gl.depthMask(false);
    if (IL.n){
      U = IG.UT; gl.useProgram(IG.PT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(U.uVP, false, IG.VP); gl.uniform3f(U.uFogC, P.fog[0], P.fog[1], P.fog[2]); gl.uniform3f(U.uCam, IG.eye[0], IG.eye[1], IG.eye[2]); gl.uniform2f(U.uFog, C.d + 30, C.d + 95);
      gl.bindTexture(gl.TEXTURE_2D, IG.atlas.tex); gl.uniform1i(U.uTex, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, IG.quad); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      for (i = 0; i < IL.n; i++){
        o = IL.c[i * 2];
        gl.uniformMatrix4fv(U.uM, false, IL.v[i]); gl.uniform4f(U.uRect, (o % 8) / 8 + 0.002, Math.floor(o / 8) / 8 + 0.002, 0.121, 0.121); gl.uniform1f(U.uAlpha, IL.c[i * 2 + 1]); gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
    gl.disable(gl.BLEND); gl.depthMask(true);
    isleTags();
  }

  /* ---------- the game on the screen ---------- */
  function isleSfx(kind){
    var N, t;
    if (!V.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended' && AC.resume) AC.resume();
      t = AC.currentTime;
      N = { hop: [[300, 540, 0.12, 'sine', 0.09]], gem: [[990, 1480, 0.09, 'triangle', 0.09], [1480, 1980, 0.12, 'triangle', 0.07, 0.07]], step: [[520, 800, 0.1, 'triangle', 0.11]], crack: [[220, 80, 0.25, 'sawtooth', 0.08]], no: [[250, 170, 0.22, 'square', 0.04]],
        yes: [[660, 880, 0.1, 'triangle', 0.12], [880, 1320, 0.16, 'triangle', 0.11, 0.09]], pop: [[420, 660, 0.08, 'sine', 0.09]], bridge: [[392, 392, 0.12, 'triangle', 0.1], [523, 523, 0.12, 'triangle', 0.1, 0.12], [659, 659, 0.22, 'triangle', 0.1, 0.24]] }[kind] || [];
      N.forEach(function(n){
        var o = AC.createOscillator(), g = AC.createGain(), s = t + (n[5] || 0);
        o.type = n[3]; o.frequency.setValueAtTime(n[0], s); o.frequency.exponentialRampToValueAtTime(n[1], s + n[2]);
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(n[4], s + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s + n[2] + 0.06);
        o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + n[2] + 0.1);
      });
    } catch (e) {}
  }
  function isleToast(text, ms){ var el = $('isle-toast'); if (!el) return; el.textContent = text; el.hidden = false; IS.toastT = IS.t + (ms || 2.4); }
  /* What happened in the last moment, turned into sparkles, sounds and words. */
  function isleEvents(){
    var g = IS.g, t = IS.t, T = ISLE.TREE, gy = ISLE.groundAt(T.x, T.z), ev, p, R, m, i, s, L, c, n;
    while (g.ev.length){
      ev = g.ev.shift(); p = ev.p ? ISLE.byId(g, ev.p) : null;
      if (ev.k === 'jump') isleSfx('hop');
      else if (ev.k === 'land'){ IS.land[p.id] = t; islePuff(p.x, p.y + 0.1, p.z, 5, [1, 1, 1], 1.2, 0, 0.14); }
      else if (ev.k === 'splash'){ sfx('splat'); islePuff(ev.x, 0.2, ev.z, 16, [0.85, 0.95, 1], 5, 0.3, 0.2); }
      else if (ev.k === 'back') islePuff(p.x, p.y + 0.8, p.z, 8, [1, 1, 1], 2, 0.6, 0.16);
      else if (ev.k === 'ask'){
        isleSfx('pop'); IS.miss[p.id] = 0;
        if (ev.st === 'hill'){ IS.plat = [0, 0, 0]; IS.platText = g.hill.opts.map(String); }
        else { R = g.rings.filter(function(x){ return x.id === ev.st; })[0]; IS.men[R.id] = R.opts.map(function(v){ return { up: t, out: 0, how: '', text: String(v), kid: p.kid }; }); }
      }
      else if (ev.k === 'right'){
        IS.streak[p.id] = (IS.streak[p.id] || 0) + 1; isleConfetti(p.x, p.y + 1.6, p.z, 18);
        if (IS.streak[p.id] === 3 || IS.streak[p.id] === 5 || IS.streak[p.id] === 10){ isleToast((g.players.length > 1 ? KIDS[p.kid].name + ': ' : '') + IS.streak[p.id] + ' in a row! 🔥', 2); isleConfetti(p.x, p.y + 2, p.z, 30); }
        isleSfx('yes'); IS.cheer[p.id] = t + 0.8; IS.said[p.id] = { t: t, text: ev.q.fix };
        if (ev.st !== 'hill'){
          R = g.rings.filter(function(x){ return x.id === ev.st; })[0]; m = IS.men[R.id];
          if (m){ for (i = 0; i < 3; i++) if (!m[i].out){ m[i].out = t; m[i].how = i === ev.i ? 'right' : 'hide'; } islePuff(R.x + ISLE.MEN[ev.i][0], 2.4, R.z + ISLE.MEN[ev.i][1], 22, [1, 1, 1], 4, 0.2, 0.3); islePuff(R.x + ISLE.MEN[ev.i][0], 2.6, R.z + ISLE.MEN[ev.i][1], 8, [1, 0.78, 0.24], 5, 1, 0.16); }
        } else islePuff(p.x, p.y + 0.3, p.z, 14, [1, 0.78, 0.24], 4, 1, 0.16);
      }
      else if (ev.k === 'wrong'){
        isleSfx('no'); IS.miss[p.id] = (IS.miss[p.id] || 0) + 1; IS.streak[p.id] = 0;
        if (ev.st === 'hill') IS.plat[ev.i] = t;
        else { m = IS.men[ev.st]; if (m && !m[ev.i].out){ m[ev.i].out = t; m[ev.i].how = 'wrong'; } }
      }
      else if (ev.k === 'left'){ m = IS.men[ev.st]; if (m) for (i = 0; i < 3; i++) if (!m[i].out){ m[i].out = t; m[i].how = 'hide'; } }
      else if (ev.k === 'star'){
        isleConfetti(p.x, p.y + 2.2, p.z, 46); isleFlash();
        n = IS.lights.length; s = IS.bulbs[n % IS.bulbs.length];
        IS.lights.push({ col: ICOL[p.kid], on: t + 1.5 });
        if (g.players.length === 1) IS.lights.push({ col: ICOL[p.kid], on: t + 1.7 });        /* one child alone lights two at a time, so the tree still fills up */
        IS.fly.push({ x0: p.x, y0: p.y + 2.6, z0: p.z, x1: T.x + s[0], y1: gy + s[1], z1: T.z + s[2], t0: t, dur: 1.5, col: [1, 0.78, 0.24] });
        IS.cheer[p.id] = t + 1.7; jingle(false); isleToast('A star for ' + KIDS[p.kid].name + '!');
      }
      else if (ev.k === 'lane'){
        IS.rise[ev.ci + '|' + ev.li] = t; isleSfx('pop');
      }
      else if (ev.k === 'step'){ isleSfx('step'); islePuff(p.x, 0.7, p.z, 7, [1, 0.78, 0.24], 3, 1, 0.13); }
      else if (ev.k === 'crack'){ isleSfx('crack'); IS.sink[ev.ci + '|' + ev.li + '|' + ev.col + '|' + ev.row] = t; }
      else if (ev.k === 'gem'){ isleSfx('gem'); s = ISLE.GEMS[ev.i]; islePuff(s[0], p.y + 1, s[1], 8, [0.3, 0.9, 1], 3, 1, 0.12); }
      else if (ev.k === 'bridge'){ IS.bridgeT = t; isleSfx('bridge'); isleToast(g.players.length > 1 ? 'Team work! A bridge!' : 'A bridge!'); }
      else if (ev.k === 'team'){ IS.topOn = t + 1.5; IS.fly.push({ x0: ISLE.TEAM.x, y0: 2.7, z0: ISLE.TEAM.z, x1: T.x, y1: gy + 7.35, z1: T.z, t0: t, dur: 1.5, col: [1, 0.78, 0.24] }); jingle(true); isleToast('You found the team star!', 3); g.players.forEach(function(q){ IS.cheer[q.id] = t + 2; }); }
      else if (ev.k === 'lit'){ IS.fire = t + 1.6; IS.endAt = t + 8.5; }
      else if (ev.k === 'leash') isleToast('Stay together!');
      else if (ev.k === 'peer'){ isleTagEls(); isleToast(KIDS[ev.p].name + (ev.on ? ' is here!' : ' has gone.'), 3); if (ev.on) isleSfx('yes'); }
      if (IS.net.on && (ev.k === 'star' || ev.k === 'gem' || ev.k === 'bridge' || ev.k === 'team' || ev.k === 'lane' || ev.k === 'step' || ev.k === 'crack' || ev.k === 'peer')) IS.net.dirty = true;
    }
  }
  /* ---------- two iPads: each child walks on their own screen and sees the other ---------- */
  function isleTagEls(){
    var el = $('isle-tags');
    if (!el) return;
    el.textContent = '';
    add(el, IS.g.players.map(function(p, i){ return h('span', { class: 'itag', id: 'isle-tag' + i, 'data-kid': p.kid }, h('i'), KIDS[p.kid].name); }));
  }
  function isleHear(name, d){
    var g, p;
    if (!IS || IS.step !== 'play' || !d || !KIDS[d.k]) return;
    g = IS.g;
    if (d.k === g.players[0].id) return;                    /* the same child on two screens: each plays alone */
    if (name === 'bye'){ ISLE.dropRemote(g, d.k); return; }
    p = ISLE.byId(g, d.k);
    if (!p){ p = ISLE.addRemote(g, d.k); if (!p) return; IS.look[d.k] = isleLookOf(d.k, d.lk); IS.net.dirty = true; }
    p.seen = IS.t;
    if (name === 'p'){ p.tx = +d.x || 0; p.ty = +d.y || 0; p.tz = +d.z || 0; p.tyaw = +d.w || 0; p.speed = +d.s || 0; p.ground = !!d.g; p.dead = d.d ? 1 : 0; }
    else if (name === 'h'){ if (d.lk) IS.look[d.k] = isleLookOf(d.k, d.lk); ISLE.merge(g, d.k, d); }
  }
  function isleTell(full){
    var g = IS.g, p = g.players[0], d;
    function r2(v){ return Math.round(v * 100) / 100; }
    if (full){ d = ISLE.share(g, p); d.lk = { col: IS.look[p.kid].col, wear: IS.look[p.kid].wear }; liveCast('h', d); IS.net.h = IS.t; IS.net.dirty = false; }
    liveCast('p', { k: p.id, x: r2(p.x), y: r2(p.y), z: r2(p.z), w: r2(p.yaw), s: r2(p.speed || 0), g: p.ground ? 1 : 0, d: p.dead > 0 ? 1 : 0 });
    IS.net.p = IS.t;
  }
  function isleLink(dt){
    var g = IS.g, t = IS.t, me = g.players[0], i, q, k, d;
    if (t - IS.net.h > 2 || (IS.net.dirty && t - IS.net.h > 0.3)) isleTell(true);
    else if (t - IS.net.p > (((me.speed || 0) > 0.3 || !me.ground) ? 0.16 : 1)) isleTell(false);
    for (i = g.players.length - 1; i >= 0; i--){
      q = g.players[i]; if (q.local) continue;
      if (t - q.seen > 7){ ISLE.dropRemote(g, q.id); continue; }
      k = Math.min(1, dt * 10); q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; q.z += (q.tz - q.z) * k;
      d = q.tyaw - q.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; q.yaw += d * k;
      if (q.ground) q.walk += (q.speed || 0) * dt * 1.9;
    }
  }
  function isleStep(dt){
    var g = IS.g, K = IS.keys, two = IS.who.length > 1, t, i, p, pd, mx, mz, b, q, T = ISLE.TREE;
    IS.t += dt; t = IS.t; IS.camDt = (IS.camDt || 0) + dt;
    for (i = 0; i < g.players.length; i++){
      p = g.players[i]; pd = IS.pad[i]; if (!p.local || !pd) continue; mx = pd.mx; mz = pd.mz;
      if (i === 0 || !two){ mx += (K.d ? 1 : 0) - (K.a ? 1 : 0); mz += (K.s ? 1 : 0) - (K.w ? 1 : 0); }
      if (i === 1 || !two){ mx += (K.arrowright ? 1 : 0) - (K.arrowleft ? 1 : 0); mz += (K.arrowdown ? 1 : 0) - (K.arrowup ? 1 : 0); }
      b = IS.yaw || 0; p.ctl.mx = mx * Math.cos(b) + mz * Math.sin(b); p.ctl.mz = -mx * Math.sin(b) + mz * Math.cos(b);      /* push up = away from the camera, wherever it faces */
    }
    ISLE.tick(g, dt);
    if (IS.net.on) isleLink(dt);
    for (i = IS.balls.length - 1; i >= 0; i--){ b = IS.balls[i]; if (t - b.t0 >= b.dur){ IS.balls.splice(i, 1); IS.aim[b.p] = 0; ISLE.answer(g, b.p, b.j); } }
    isleEvents();
    IS.prints = IS.prints || [];
    g.players.forEach(function(q){
      if (!q.ground || q.dead > 0 || (q.speed || 0) < 1.2) return;
      if (t - (IS.printT[q.id] || 0) < 0.28) return;
      IS.printT[q.id] = t; IS.printSide[q.id] = !IS.printSide[q.id];
      var sd = IS.printSide[q.id] ? 0.16 : -0.16, cs = Math.cos(q.yaw), sn = Math.sin(q.yaw);
      IS.prints.push({ x: q.x + cs * sd, y: q.y, z: q.z - sn * sd, yaw: q.yaw, t: t });
      if (IS.prints.length > 70) IS.prints.shift();
    });
    if (t - (IS.sparkT || 0) > 0.35){
      IS.sparkT = t;
      ISLE.GEMS.forEach(function(gm, gi){ if (g.gems[gi] || Math.random() > 0.25) return; var gx = gm[0], gz = gm[1]; if (Math.abs(gx - IG.fx) > 18 || Math.abs(gz - IG.fz) > 18) return; IS.parts.push({ x: gx + (Math.random() - 0.5), y: ISLE.groundAt(gx, gz) + 1 + Math.random(), z: gz + (Math.random() - 0.5), vx: 0, vy: 1.2, vz: 0, life: 0.6, max: 0.6, s: 0.09, c: [1, 1, 1], glow: 1 }); });
    }
    for (i = IS.parts.length - 1; i >= 0; i--){ q = IS.parts[i]; q.life -= dt; if (q.life <= 0){ IS.parts.splice(i, 1); continue; } q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; }
    for (i = IS.fly.length - 1; i >= 0; i--) if (t - IS.fly[i].t0 >= IS.fly[i].dur){ q = IS.fly[i]; islePuff(q.x1, q.y1, q.z1, 10, [1, 0.9, 0.4], 2.5, 1, 0.14); isleSfx('gem'); IS.fly.splice(i, 1); }
    if (IS.fire && t >= IS.fire && !IS.fired){ IS.fired = true; jingle(true); isleToast('You lit the Star Tree!', 5); g.players.forEach(function(q2){ IS.cheer[q2.id] = t + 6; }); if (V.sound && canSay()) say('You lit the Star Tree! Well done!'); }
    if (IS.fired && t < IS.endAt - 0.6 && t >= (IS.nextFire || 0)){
      IS.nextFire = t + 0.32;
      islePuff(T.x + (Math.random() - 0.5) * 18, 6 + Math.random() * 5, T.z + 1 + (Math.random() - 0.5) * 7, 30, [[1, 0.78, 0.24], [0.14, 0.4, 1], [0.05, 0.75, 0.6], [1, 0.4, 0.5], [0.56, 0.4, 0.96]][Math.floor(Math.random() * 5)], 5, 1, 0.42);
      if (!still()) isleSfx('pop');
    }
    if (!g.bridge && g.players.length > 1 && (g.pad[0] !== g.pad[1])){ if (!IS.padT) IS.padT = t; else if (t - IS.padT > 1.2 && t >= (IS.padSay || 0)){ IS.padSay = t + 5; isleToast('You both need a yellow square!', 3); } } else IS.padT = 0;
    isleHud();
    if (IS.endAt && t >= IS.endAt) isleFinish();
  }
  function isleLoop(now){
    var dt, q;
    if (!IS || IS.step !== 'play') return;
    IS.raf = window.requestAnimationFrame(isleLoop);
    if (IS.hold || document.hidden){ IS.last = 0; return; }
    dt = IS.last ? Math.min(0.05, (now - IS.last) / 1000) : 0.016;
    q = IS.q;
    if (IS.last){ q.acc += (now - IS.last) / 1000; q.n++; if (q.n >= 90){ if (q.acc / q.n > 0.029){ if (q.sh) q.sh = false; else if (q.scale > 1) q.scale -= 0.5; } q.acc = 0; q.n = 0; } }
    IS.last = now;
    isleStep(dt);
    if (IS && IS.step === 'play') isleDraw();
  }

  /* ---------- the words on top of the picture ---------- */
  function isleNext(p){
    var g = IS.g, best = null, bd = 1e9, two = g.players.length > 1;
    function see(x, z, text){ var d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < bd){ bd = d; best = { x: x, z: z, text: text }; } }
    ISLE.RINGS.forEach(function(r){ if (!ISLE.has(g, p, r.id)) see(r.x, r.z, 'Find a blue ring'); });
    if (!ISLE.has(g, p, 'hill')) see(ISLE.HILL.x, ISLE.HILL.z + 3, 'Climb Jump Hill');
    if (!ISLE.has(g, p, 'river')) see(21, 0, 'Find the number stones');
    if (!ISLE.has(g, p, 'words')) see(-21, 0, 'Find the letter stones');
    if (best) return best;
    if (!g.bridge) return { x: 41, z: -7, text: two ? 'Both stand on a yellow square' : 'Stand on a yellow square' };
    if (!g.team) return { x: ISLE.TEAM.x, z: ISLE.TEAM.z, text: 'Get the big star!' };
    return { x: ISLE.TREE.x, z: ISLE.TREE.z + 4, text: g.lit ? 'You did it!' : two ? 'Help your team mate!' : 'Back to the Star Tree' };
  }
  /* What one child's card says just now: their question, their stones, or where to go next. */
  function isleCard(p){
    var g = IS.g, H = g.hill, o = { ring: null, opts: null, gone: null, wait: false, big: '', sub: '', say: '', pips: -1, fix: '', arrow: null, word: null }, R, L, c, n, i;
    if (p.task && p.task !== 'hill'){
      R = g.rings.filter(function(x){ return x.id === p.task; })[0];
      if (R && R.q){ o.big = R.q.show; o.sub = 'Tap the answer to throw!'; o.ring = R; o.opts = R.opts; o.gone = R.gone; o.wait = R.wait > 0 || !!IS.aim[p.id]; o.say = R.q.say; o.pips = R.by[p.id] || 0; if (R.miss >= 2) o.fix = R.q.fix; return o; }
    }
    if (p.task === 'hill' && H.q){ o.big = H.q.show; o.sub = 'Jump on the right answer!'; o.say = H.q.say; if (H.miss >= 2) o.fix = H.q.fix; return o; }
    for (i = 0; i < g.lanes.length; i++){
      L = g.lanes[i]; c = ISLE.CROSS[L.ci];
      if (L.st === 'live' && L.owner === p.id && Math.abs(p.z) < 10 && (c.dx > 0 ? (p.x > 17 && p.x < 37) : (p.x < -17 && p.x > -39))){
        if (c.kind === 'count'){ o.big = 'Count in ' + L.step + 's'; o.sub = L.at >= 0 ? L.seq.slice(0, L.at + 1).join(', ') + ', …' : 'Step on the right stones.'; o.say = 'Count in ' + L.step + 's. Step on the right stones.'; }
        else {
          n = L.at + 1; o.word = { w: L.word, n: n, hide: p.kid === 'harry' && n > 0 };
          o.big = L.word; o.sub = (p.kid === 'harry' && n === 0) ? 'Look at the word. Then spell it.' : 'Step on the letters.'; o.say = 'Spell ' + L.word + '.';
        }
        return o;
      }
    }
    c = ISLE.helpFor(g, p);
    if (c){ o.big = c.show; o.sub = 'Help ' + KIDS[c.kid].name + ' with this one!'; o.say = 'Help ' + KIDS[c.kid].name + '. ' + c.say; return o; }
    o.arrow = isleNext(p); o.sub = o.arrow.text;
    if (g.lit) o.arrow = null;
    return o;
  }
  function isleHud(){
    var g = IS.g, t = IS.t, el, i, p, o, sig, said;
    paint($('isle-stars'), g.got + '|' + g.need + '|' + g.players.map(function(q){ return q.stars; }).join(',') + '|' + g.gemN, function(){
      return [icon('star'), h('b', { id: 'isle-got', text: g.got }), h('span', { text: 'of ' + g.need }),
        g.players.length > 1 ? g.players.map(function(q){ return h('span', { class: 'iwho2', 'data-kid': q.kid }, h('i'), KIDS[q.kid].name + ' ' + q.stars); }) : null,
        h('span', { class: 'igem', id: 'isle-gems' }, h('i'), g.gemN + (g.gemN === 1 ? ' gem' : ' gems'))];
    });
    for (i = 0; i < g.players.length; i++){
      p = g.players[i]; if (!p.local) continue;
      o = isleCard(p); el = $('isle-q' + i); said = IS.said[p.id];
      sig = [o.opts ? o.opts.join(',') + o.gone.join(',') + o.wait : '', o.big, o.sub, o.pips, o.fix, o.word ? o.word.n : '', (said && t - said.t < 1.1) ? said.text : ''].join('|');
      paint(el, sig, function(){
        var long = o.big.length > 14, word = null, yes = said && t - said.t < 1.1;
        if (o.word) word = h('p', { class: 'ibigq iword', id: 'isle-word' + i, 'aria-label': o.word.hide ? 'Spell the word' : 'The word is ' + o.word.w }, o.word.w.split('').map(function(ch, ix){ return h('span', { class: ix < o.word.n ? 'got' : '', text: (o.word.hide && ix >= o.word.n) ? '_' : ch }); }));
        return [g.players.length > 1 ? h('span', { class: 'iname', text: KIDS[p.kid].name }) : null,
          yes ? h('p', { class: 'ibigq yes', id: 'isle-yes' + i, text: said.text }) : word ? word : o.big ? h('p', { class: 'ibigq' + (long ? ' long' : ''), id: 'isle-big' + i, text: o.big }) : null,
          h('p', { class: 'isub', id: 'isle-sub' + i }, o.arrow ? h('i', { class: 'iarr', id: 'isle-arr' + i }) : null, yes ? 'Yes!' : o.sub),
          (o.fix && !yes) ? h('p', { class: 'ifix', id: 'isle-fix' + i, text: o.fix }) : null,
          (o.opts && !yes) ? h('div', { class: 'ians' }, o.opts.map(function(v, j){ return h('button', { class: 'ians-b', type: 'button', id: 'isle-ans' + i + '-' + j, 'data-act': 'isle-ans', 'data-slot': String(i), 'data-j': String(j), disabled: o.gone[j] || o.wait, text: String(v) }); })) : null,
          o.pips >= 0 ? h('p', { class: 'ipips', role: 'img', 'aria-label': o.pips + ' out of 3 done' }, [0, 1, 2].map(function(n){ return h('i', { class: n < o.pips ? 'on' : '' }); })) : null,
          (o.say && canSay()) ? h('button', { class: 'iear', type: 'button', id: 'isle-ear' + i, 'data-act': 'hear', 'data-say': spoken(o.say), 'aria-label': 'Hear it' }, icon('say')) : null];
      });
      if (o.arrow){ el = $('isle-arr' + i); if (el) el.style.transform = 'rotate(' + Math.round(Math.atan2(o.arrow.z - p.z, o.arrow.x - p.x) * 57.3) + 'deg)'; }
    }
    el = $('isle-toast'); if (el && !el.hidden && t >= IS.toastT) el.hidden = true;
  }
  function isleEdge(el, p, s){
    var cx = IG.cw / 2, cy = IG.ch / 2, ax, az, l, k;
    if (s && s[0] > 40 && s[0] < IG.cw - 40 && s[1] > 96 && s[1] < IG.ch - 20){ el.removeAttribute('data-far'); return s; }
    ax = p.x - IS.cam.x; az = p.z - IS.cam.z; l = Math.sqrt(ax * ax + az * az) || 1; ax /= l; az /= l;
    k = Math.min((cx - 70) / Math.max(0.001, Math.abs(ax)), (cy - 110) / Math.max(0.001, Math.abs(az)));
    el.setAttribute('data-far', '1');
    return [cx + ax * k, cy + 30 + az * k];
  }
  function isleTags(){
    var g = IS.g, i, p, s, el;
    for (i = 0; i < g.players.length; i++){
      p = g.players[i]; el = $('isle-tag' + i); if (!el) continue;
      s = p.dead > 0 ? null : isleProj(p.x, p.y + 2.45, p.z);
      if (!p.local && p.dead <= 0) s = isleEdge(el, p, s);        /* the other iPad's child: when they are off the screen, their name waits at the edge, on the side they are on */
      if (!s){ el.style.opacity = '0'; continue; }
      el.style.opacity = '1'; el.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px) translate(-50%,-100%)';
    }
  }

  /* ---------- fingers and keys ---------- */
  function isleStick(i, x, y){
    var pd = IS.pad[i], dx = x - pd.ox, dy = y - pd.oy, l = Math.sqrt(dx * dx + dy * dy), R = pd.R, k = $('isle-knob' + i);
    if (l > R){ dx *= R / l; dy *= R / l; l = R; }
    pd.mx = l < R * 0.16 ? 0 : dx / R; pd.mz = l < R * 0.16 ? 0 : dy / R;
    if (k) k.style.transform = 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px)';
  }
  function isleThrow(p, R, j){
    var g = IS.g, mx = R.x + ISLE.MEN[j][0], mz = R.z + ISLE.MEN[j][1];
    if (IS.aim[p.id] || R.wait > 0 || R.gone[j]) return;
    IS.aim[p.id] = 1; p.yaw = Math.atan2(mx - p.x, mz - p.z);
    IS.balls.push({ p: p.id, j: j, x0: p.x, y0: p.y + 1.4, z0: p.z, x1: mx, y1: 2.2, z1: mz + 0.5, t0: IS.t, dur: 0.3 });
    sfx('throw');
    void g;
  }
  /* A big answer button on the card: the child's character throws at that snowman. */
  function isleAns(slot, j){
    var g = IS && IS.g, p = g && g.players[slot], R;
    if (!p || !p.local || IS.step !== 'play') return;
    R = g.rings.filter(function(x){ return x.id === p.task; })[0];
    if (R && R.q && R.owner === p.id) isleThrow(p, R, j);
  }
  function isleTap(x, y){
    var g = IS.g, r = $('isle-cv').getBoundingClientRect(), best = null, bd = 1e9, i, j, R, p, s, d;
    for (i = 0; i < g.rings.length; i++){
      R = g.rings[i]; if (!R.owner || !R.q || R.wait > 0) continue;
      p = ISLE.byId(g, R.owner); if (!p || !p.local) continue;
      for (j = 0; j < 3; j++) if (!R.gone[j]){
        s = isleProj(R.x + ISLE.MEN[j][0], 2.3, R.z + ISLE.MEN[j][1] + 0.6); if (!s) continue;
        d = Math.sqrt((s[0] - (x - r.left)) * (s[0] - (x - r.left)) + (s[1] - (y - r.top)) * (s[1] - (y - r.top)));
        if (d < bd){ bd = d; best = [p, R, j]; }
      }
    }
    if (best && bd < Math.max(60, (IS.px || 30) * 2.1)) isleThrow(best[0], best[1], best[2]);
  }
  function isleDown(ev){
    var t = ev.target, b, i, r, pd, x = ev.clientX, y = ev.clientY, zone;
    if (!IS || IS.step !== 'play' || !t || !t.closest) return;
    if (t.closest('[data-act]')) return;
    b = t.closest('.ijump');
    if (b){ i = +b.getAttribute('data-slot'); if (IS.g.players[i]) IS.g.players[i].ctl.jump = true; ev.preventDefault(); return; }
    if (IS.who.length === 1){      /* one child: a stick appears wherever the left thumb lands; a finger anywhere else turns the camera; a quick tap still throws */
      r = $('isle-cv').getBoundingClientRect(); pd = IS.pad[0];
      if (x - r.left < r.width / 2 && pd.pid == null){
        pd.pid = ev.pointerId == null ? 'm' : ev.pointerId; pd.ox = x; pd.oy = y; pd.R = 54; pd.t0 = Date.now(); pd.moved = 0;
        b = $('isle-stick0'); if (b){ b.style.left = (x - r.left - 68) + 'px'; b.style.top = (y - r.top - 68) + 'px'; b.setAttribute('data-on', '1'); }
        isleStick(0, x, y); ev.preventDefault(); return;
      }
      if (!IS.drag){ IS.drag = { pid: ev.pointerId == null ? 'm' : ev.pointerId, x: x, y: y, x0: x, y0: y, t0: Date.now() }; ev.preventDefault(); }
      return;
    }
    for (i = 0; i < IS.who.length; i++){
      pd = IS.pad[i]; if (pd.pid != null) continue;
      r = $('isle-stick' + i).getBoundingClientRect();
      zone = Math.sqrt((x - r.left - r.width / 2) * (x - r.left - r.width / 2) + (y - r.top - r.height / 2) * (y - r.top - r.height / 2)) < r.width / 2 + 46;       /* on the stick, or just beside it */
      if (!zone) continue;
      pd.pid = ev.pointerId == null ? 'm' : ev.pointerId; pd.ox = r.left + r.width / 2; pd.oy = r.top + r.height / 2; pd.R = r.width * 0.42;
      isleStick(i, x, y); ev.preventDefault(); return;
    }
    isleTap(x, y);
  }
  function isleMove(ev){
    var i, id = ev.pointerId == null ? 'm' : ev.pointerId, L = IS && IS.drag;
    if (!IS || IS.step !== 'play') return;
    if (L && L.pid === id){
      IS.yaw = (IS.yaw || 0) - (ev.clientX - L.x) * 0.009;
      IS.pitch = Math.max(0.3, Math.min(1.15, (IS.pitch || IPITCH) + (ev.clientY - L.y) * 0.005));
      L.x = ev.clientX; L.y = ev.clientY; ev.preventDefault(); return;
    }
    for (i = 0; i < IS.pad.length; i++) if (IS.pad[i].pid === id){ IS.pad[i].moved = Math.max(IS.pad[i].moved || 0, Math.abs(ev.clientX - IS.pad[i].ox) + Math.abs(ev.clientY - IS.pad[i].oy)); isleStick(i, ev.clientX, ev.clientY); ev.preventDefault(); }
  }
  function isleUp(ev){
    var i, id = ev.pointerId == null ? 'm' : ev.pointerId, k, L, pd, b;
    if (!IS || IS.step !== 'play') return;
    if (IS.drag && IS.drag.pid === id){ L = IS.drag; IS.drag = null; if (Math.abs(ev.clientX - L.x0) + Math.abs(ev.clientY - L.y0) < 12 && Date.now() - L.t0 < 400) isleTap(L.x0, L.y0); return; }
    for (i = 0; i < IS.pad.length; i++) if (IS.pad[i].pid === id){
      pd = IS.pad[i]; pd.pid = null; pd.mx = 0; pd.mz = 0; k = $('isle-knob' + i); if (k) k.style.transform = '';
      if (IS.who.length === 1){ b = $('isle-stick' + i); if (b) b.removeAttribute('data-on'); if ((pd.moved || 0) < 12 && Date.now() - (pd.t0 || 0) < 400) isleTap(pd.ox, pd.oy); }
    }
  }
  function isleKey(ev, down){
    var k = String(ev.key || '').toLowerCase(), g, two, n;
    if (!IS || IS.step !== 'play') return false;
    g = IS.g; two = IS.who.length > 1;
    if (k === ' ' || k === 'spacebar'){ if (down && !ev.repeat) g.players[0].ctl.jump = true; return true; }
    if (k === 'enter'){ if (down && !ev.repeat) g.players[two ? 1 : 0].ctl.jump = true; return true; }
    if ('wasd'.indexOf(k) >= 0 && k.length === 1 || k.indexOf('arrow') === 0){ IS.keys[k] = down; return true; }
    if (down && /^[1-3]$/.test(k)){ ISLE.answer(g, g.players[0].id, +k - 1); return true; }
    if (down && two && (k === '8' || k === '9' || k === '0')){ n = k === '8' ? 0 : k === '9' ? 1 : 2; ISLE.answer(g, g.players[1].id, n); return true; }
    return false;
  }

  /* ---------- starting, finishing and the two cards ---------- */
  /* ---------- the islands: all open from the start, each with its own levels for each child ---------- */
  var ISLANDS = {
    star: { name: 'Star Island', icon: '🏝️', what: 'Sums, counting and spelling', how: 'Walk about the island. Win a star at every blue light. Then light the Star Tree!' },
    ice: { name: 'Ice Cave', icon: '🧊', what: 'Times tables', how: 'Times tables on the ice! Win a star at every blue light. Then light the Star Tree!' },
    jungle: { name: 'Jungle', icon: '🌴', what: 'Reading and spelling', how: 'Find the missing letters! Win a star at every blue light. Then light the Star Tree!' },
    volcano: { name: 'Volcano', icon: '🌋', what: 'Dividing and sharing', how: 'Share it out! Win a star at every blue light. Then light the Star Tree!' }
  };
  var ISLE_ORDER = ['star', 'ice', 'jungle', 'volcano'];
  var TABLES_LV = [[2, 5, 10], [3, 4, 2, 5], [6, 8, 3, 4], [7, 9, 6, 8], [11, 12, 7, 9]];
  var EFFIE_LV = { ice: [['c2', 'c10'], ['c5', 'dbl'], ['grp', 'dbl', 'c5'], ['grp', 'c2', 'c5', 'c10']], volcano: [['hlf'], ['shr'], ['hlf', 'shr'], ['shr', 'grp', 'hlf']] };
  var JWORDS = {
    effie: [['cat', 'dog', 'sun', 'pig', 'hat', 'bed', 'cup', 'fox', 'hen', 'bus', 'red', 'map'], ['ship', 'chip', 'frog', 'duck', 'fish', 'moon', 'star', 'tree', 'snow', 'king'], ['the', 'was', 'you', 'they', 'said', 'come', 'some', 'here', 'there', 'house']],
    harry: [['frog', 'snow', 'train', 'sleep', 'night', 'light', 'cake', 'boat'], ['jumper', 'winter', 'candle', 'rocket', 'garden', 'monkey'], ['floor', 'climb', 'great', 'could', 'water', 'people', 'pretty', 'money']]
  };
  function lvMax(island, kid){ return island === 'jungle' ? JWORDS[kid].length : island === 'star' ? 1 : kid === 'harry' ? TABLES_LV.length : EFFIE_LV[island].length; }
  function isleLvOf(kid, island){ var n = (V.isleLv || {})[kid + '|' + island] || 1; return Math.max(1, Math.min(lvMax(island, kid), n)); }
  function isleLevel(kid){
    var isl = (IS && IS.island) || 'star', lv = isleLvOf(kid, isl);
    if (isl === 'jungle') return { spell: true, words: JWORDS[kid][lv - 1], tables: [2, 5, 10], steps: kid === 'harry' ? [2, 5] : [10, 2], skills: [] };
    if (isl === 'ice' || isl === 'volcano'){
      if (kid === 'harry') return { tables: TABLES_LV[lv - 1], op: isl === 'ice' ? 'times' : 'divide', steps: TABLES_LV[lv - 1].slice(0, 2) };
      return { skills: EFFIE_LV[isl][lv - 1], steps: [10, 2, 5] };
    }
    return isleLevelStar(kid);
  }
  function isleLevelStar(kid){
    var pv = planView(kid, [], Date.now()), m = PLAN[kid][pv.cur >= 0 ? pv.cur : 0].m[0], vs = planList(m[1]), easy;
    if (kid === 'harry'){
      vs = (m[0] === 'sprint' || m[0] === 'div') ? vs.map(Number) : [nextTable()];
      easy = strongOf().filter(function(t){ return vs.indexOf(t) < 0 && t <= 12; });
      return { tables: vs.concat(easy.length ? [pick(easy, Math.random)] : []), steps: vs };
    }
    vs = m[0] === 'skill' ? vs.filter(function(x){ return x === 'c10' || x === 'c2' || x === 'c5'; }) : [];
    return { skills: [], steps: vs.length ? vs.map(function(x){ return +x.slice(1); }) : [10, 2, 5] };
  }
  function isleOpen(){
    unlockAudio();
    if (G) closeSheet();
    if (V.party){ V.party = null; paintParty(); }
    IS = { step: 'setup', who: V.view === 'both' ? ['harry', 'effie'] : [KIDS[V.kid] ? V.kid : 'harry'] };
    $('isle').hidden = false;
    document.body.classList.add('lock');
    isleBuild();
  }
  function isleStop(){
    var x;
    if (IS && IS.net && IS.net.on){ liveCast('bye', { k: IS.g.players[0].id }); liveClose(); IS.net.on = false; }
    if (IS && IS.raf) window.cancelAnimationFrame(IS.raf);
    if (IG){ try { x = IG.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {} IG = null; }
  }
  function isleClose(){
    var el = $('isle');
    isleStop();
    IS = null;
    el.hidden = true; el.textContent = ''; el._w = null;
    document.body.classList.remove('lock');
    render();
    setTimeout(autoBank, 250);
  }
  function isleStart(){
    var who = IS.who, island = IS.island || 'star', root = $('isle'), opts = {}, two = who.length > 1, cv, bulbs = [], n;
    who.forEach(function(k){ opts[k] = isleLevel(k); });
    V.isleLast = island;
    IS = { step: 'play', island: island, who: who, g: ISLE.newGame(who, opts, Math.random), pal: islePal(), t: 0, last: 0, raf: 0, hold: false, camDt: 0, cam: null, px: 30, keys: {}, look: {}, men: {}, sink: {}, rise: {}, plat: [0, 0, 0], platText: null,
      net: { on: false, p: 0, h: -9, dirty: false }, streak: {}, prints: [], printT: {}, printSide: {}, sparkT: 0, fade: {}, treeA: 1, ddt: 0, api: { step: isleStep, draw: isleDraw, proj: isleProj }, parts: [], fly: [], balls: [], lights: [], bulbs: bulbs, cheer: {}, land: {}, miss: {}, said: {}, aim: {}, toastT: 0, padT: 0, padSay: 0, bridgeT: 0, topOn: 0, fire: 0, fired: false, nextFire: 0, endAt: 0,
      pad: who.map(function(){ return { pid: null, mx: 0, mz: 0, ox: 0, oy: 0, R: 50 }; }), q: { scale: 2, sh: true, acc: 0, n: 0 } };
    who.forEach(function(k){ IS.look[k] = isleLook(k); });
    /* where the lights sit on the Star Tree: along the front and round the sides of each layer */
    [[5, 1.35, 6], [3.9, 2.65, 4], [2.8, 3.95, 3], [1.7, 5.25, 2]].forEach(function(t){ for (n = 0; n < t[2]; n++) bulbs.push([(n + 0.5) / t[2] * t[0] - t[0] / 2, t[1], t[0] / 2 + 0.12]); });
    root.textContent = '';
    cv = h('canvas', { id: 'isle-cv', role: 'img', 'aria-label': ISLANDS[island].name });
    add(root, [cv, h('div', { class: 'iflash', id: 'isle-flash', 'aria-hidden': 'true' }), (IS.pal.snow || island === 'volcano') ? h('div', { class: 'isnow', 'data-island': island, 'aria-hidden': 'true' }, Array.apply(null, Array(36)).map(function(_, n){ var r = ISLE.lcg(n + 7); return h('i', { style: { left: (r() * 100).toFixed(1) + '%', animationDuration: (5 + r() * 6).toFixed(1) + 's', animationDelay: (-r() * 10).toFixed(1) + 's', width: (4 + r() * 6).toFixed(0) + 'px', height: (4 + r() * 6).toFixed(0) + 'px', opacity: (0.55 + r() * 0.45).toFixed(2) } }); })) : null, h('div', { class: 'ihud', id: 'isle-hud', 'data-two': two ? '1' : '0' },
      h('div', { class: 'itags', id: 'isle-tags', 'aria-hidden': 'true' }, who.map(function(k, i){ return h('span', { class: 'itag', id: 'isle-tag' + i, 'data-kid': k }, h('i'), KIDS[k].name); })),
      h('div', { class: 'itop' },
        h('button', { class: 'ibtn', type: 'button', id: 'isle-x', 'data-act': 'isle-quit', 'aria-label': 'Stop the game', text: '×' }),
        h('div', { class: 'istars', id: 'isle-stars', role: 'status' }),
        h('button', { class: 'ibtn', type: 'button', id: 'isle-sound', 'data-act': 'isle-sound', 'aria-label': 'Sound', 'aria-pressed': String(!!V.sound) }, icon('say'))),
      who.map(function(k, i){ return h('div', { class: 'iq', id: 'isle-q' + i, 'data-kid': k, 'data-side': two ? (i ? 'r' : 'l') : 'c' }); }),
      h('p', { class: 'itoast', id: 'isle-toast', role: 'status', hidden: true }),
      who.map(function(k, i){
        var side = two ? (i ? 'r' : 'l') : 'l';
        return [h('div', { class: 'istick', id: 'isle-stick' + i, 'data-kid': k, 'data-side': side, 'data-float': two ? null : '1', 'aria-hidden': 'true' }, h('i', { id: 'isle-knob' + i })),
          h('button', { class: 'ijump', type: 'button', id: 'isle-jump' + i, 'data-kid': k, 'data-slot': i, 'data-side': two ? side : 'r', 'data-two': two ? '1' : '0', 'aria-label': KIDS[k].name + ': jump' }, h('span', { 'aria-hidden': 'true', text: 'Jump' }))];
      }))]);
    IG = isleGL(cv);
    if (!IG){ isleClose(); toast('This screen cannot show Star Island. Try a newer iPad or browser.'); return; }
    root._w = IS;
    IS.net.on = !!(API && NET.code && who.length === 1 && liveOpen(isleHear));       /* in the app, one child on this iPad: look for the other iPad */
    isleHud();
    isleDraw();
    IS.raf = window.requestAnimationFrame(isleLoop);
  }
  /* The game is over, or they chose to stop: every child with a star gets a code, like any other game. */
  function isleFinish(){
    var g = IS.g, dom = new Date().getDate(), res = [];
    isleStop();
    g.players.forEach(function(p){
      var r = { kid: p.kid, stars: p.stars, right: p.right, answered: p.answered, gems: p.gems, code: '' };
      if (p.local && p.stars > 0){ r.code = freshCode(ISLE.code(p.kid, p.stars, p.answered, p.right, dom, g.players.length > 1)); V.waiting.push({ code: r.code, kid: p.kid, at: Date.now() }); }
      res.push(r);
    });
    V.waiting = V.waiting.slice(-12);
    var isl = IS.island || 'star', ups = [];
    if (g.lit && isl !== 'star'){ V.isleLv = V.isleLv || {}; g.players.forEach(function(p){ var key = p.kid + '|' + isl, was = isleLvOf(p.kid, isl); if (p.local && was < lvMax(isl, p.kid)){ V.isleLv[key] = was + 1; ups.push(KIDS[p.kid].name + ' is now on Level ' + (was + 1)); } }); }
    savePrefs();
    IS = { step: 'done', island: isl, ups: ups, who: IS.who, res: res, lit: g.lit, got: g.got, need: g.need, gems: g.gemN };
    isleBuild();
    if (res.some(function(r){ return r.code; })){ burst(160); jingle(true); }
  }
  function isleBuild(){
    var root = $('isle'), how, any;
    IS.island = IS.island || V.isleLast || 'star'; if (!ISLANDS[IS.island]) IS.island = 'star'; how = ISLANDS[IS.island].how;
    root.textContent = ''; root._w = IS;
    if (IS.step === 'setup'){
      add(root, h('div', { class: 'icard', id: 'isle-setup' },
        h('div', { class: 'ihero', 'data-island': IS.island }, h('h2', { id: 'isle-title', text: ISLANDS[IS.island].name }), h('p', { id: 'isle-how', text: ISLANDS[IS.island].how }), hear('isle-hear', 4, ISLANDS[IS.island].how)),
        h('div', { class: 'ibody' },
          h('p', { class: 'ilab', text: 'Which island?' }),
          h('div', { class: 'iisles', role: 'group', 'aria-label': 'Which island' }, ISLE_ORDER.map(function(id){
            var I = ISLANDS[id];
            return h('button', { type: 'button', class: 'iisle', id: 'isle-pick-' + id, 'data-act': 'isle-pick', 'data-v': id, 'data-island': id, 'aria-pressed': String(IS.island === id) },
              h('span', { class: 'iic', 'aria-hidden': 'true', text: I.icon }), h('b', { text: I.name }), h('small', { text: I.what }),
              id === 'star' ? null : h('small', { class: 'ilv', id: 'isle-lv-' + id, text: IS.who.map(function(k){ return (IS.who.length > 1 ? KIDS[k].name + ' ' : '') + 'Level ' + isleLvOf(k, id); }).join(' · ') }));
          })),
          h('p', { class: 'ilab', text: 'Who is playing?' }),
          h('div', { class: 'iwho', role: 'group', 'aria-label': 'Who is playing' }, [['harry'], ['effie'], ['harry', 'effie']].map(function(w){
            return h('button', { type: 'button', id: 'isle-who-' + (w.length > 1 ? 'both' : w[0]), 'data-act': 'isle-who', 'data-v': w.join(','), 'aria-pressed': String(w.join(',') === IS.who.join(',')) },
              h('span', { class: 'idolls', 'aria-hidden': 'true' }, w.map(function(k){ return dollEl(k, 'sm'); })), w.length > 1 ? 'Both' : KIDS[w[0]].name);
          })),
          (API && NET.code) ? h('p', { class: 'ilab2', id: 'isle-two-ipads', text: 'Two iPads? Each pick your own name and tap Go. You will see each other on the island.' }) : null,
          h('ul', { class: 'ihow' }, h('li', { text: 'Push the round stick to walk.' }), h('li', { text: 'Tap Jump to jump.' }), h('li', { text: 'Tap a snowman to throw a snowball.' })),
          h('div', { class: 'irow' }, h('button', { class: 'ibig ghost', type: 'button', id: 'isle-back', 'data-act': 'isle-close', text: 'Back' }), h('button', { class: 'ibig', type: 'button', id: 'isle-go', 'data-act': 'isle-go', text: 'Go!' })))));
      return;
    }
    any = IS.res.some(function(r){ return r.code; });
    add(root, h('div', { class: 'icard', id: 'isle-end' },
      h('div', { class: 'ihero' }, h('h2', { id: 'isle-title', text: IS.lit ? 'You lit the Star Tree!' : 'Well played!' }),
        (IS.ups && IS.ups.length) ? h('p', { class: 'ilvup', id: 'isle-lvup', text: '⬆️ ' + IS.ups.join('. ') + ' on ' + ISLANDS[IS.island].name + '!' }) : null,
        h('p', { class: 'ifig', id: 'isle-total' }, h('b', { text: IS.got }), ' of ' + IS.need + ' stars'), h('p', { id: 'isle-gemline', text: IS.gems + ' of ' + ISLE.GEMS.length + ' gems found' })),
      h('div', { class: 'ibody' },
        IS.res.map(function(r){
          var worth = r.code ? gameWorth(r.kid, r.code) : 0;
          return h('div', { class: 'ires', id: 'isle-res-' + r.kid, 'data-kid': r.kid },
            h('b', { text: KIDS[r.kid].name + ': ' + r.stars + (r.stars === 1 ? ' star' : ' stars') }),
            h('span', { text: r.answered ? r.right + ' out of ' + r.answered + ' right first time' : 'No stars yet. Have another go!' }),
            r.code ? h('span', { class: 'iworth', id: 'isle-worth-' + r.kid, text: worth ? 'Worth ' + pts(worth) : 'Counts for stickers. 3 games have won points today.' }) : null,
            (r.code && !V.writer) ? h('span', { class: 'codebig', id: 'isle-code-' + r.kid, text: fmtCode(r.code) }) : null);
        }),
        any ? h('p', { class: 'ilab', id: 'isle-end-how', text: V.writer ? 'Tap Finish to save the points.' : 'Show a grown-up the code to get the points.' }) : null,
        h('div', { class: 'irow' }, h('button', { class: 'ibig ghost', type: 'button', id: 'isle-done', 'data-act': 'isle-close', text: 'Finish' }), h('button', { class: 'ibig', type: 'button', id: 'isle-more', 'data-act': 'isle-new', text: 'Play again' })))));
  }
