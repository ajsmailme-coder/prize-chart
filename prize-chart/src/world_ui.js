  /* ================= Star Island: the drawing, the controls and the screens ================= */
  /* A small 3D drawing kit of its own, so the page needs nothing from outside: boxes with a sun, soft shadows and mist.
     Everything on the island is made of boxes. The numbers and letters are painted onto one sheet and stuck on as labels. */
  var IS = null, IG = null;
  var IMC = new Float32Array(16), IMS = [], IMP = 0;
  var IB = { n: 0, max: 2400, m: new Float32Array(38400), c: new Float32Array(14400), v: null };      /* this frame's boxes: where, then colour, glow, see-through and shadow */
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
      } else if (o.t === 'step'){
        col = [[1, 0.56, 0.32], [0.32, 0.62, 1], [0.5, 0.84, 0.42], [1, 0.8, 0.3], [0.78, 0.52, 0.96]][Math.round(o.h * 1.7) % 5];
        box(o.x, y + o.h / 2, o.z, o.s, o.h, o.s, col, P.snow ? P.cap : mul(col, 1.12), 0);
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
  function isleLook(kid){ var l = lookOf(kid), c = COLS[kid][l.col] || COLS[kid][0], sk = (V.isleSkin || {})[kid]; return { col: l.col || 0, a: isleHex(c[1]), b: isleHex(c[2] || '#f6dfc2'), wear: l.wear || {}, skin: ANIMALS[sk] ? sk : '' }; }
  function isleLookOf(kid, lk){ var c = COLS[kid][lk && lk.col] || COLS[kid][0], w = (lk && lk.wear && typeof lk.wear === 'object') ? lk.wear : {}; return { col: 0, a: isleHex(c[1]), b: isleHex(c[2] || '#f6dfc2'), wear: { hat: String(w.hat || ''), neck: String(w.neck || ''), face: String(w.face || '') }, skin: lk && ANIMALS[lk.skin] ? lk.skin : '' }; }
  /* ---------- animals to play as, instead of Rocket or Twinkle ---------- */
  var ANIMALS = {
    chicken: { name: 'Chicken', icon: '🐔', fur: [1, 1, 1], belly: [0.98, 0.95, 0.88], leg: [1, 0.62, 0.15], head: [1, 1, 1] },
    frog: { name: 'Frog', icon: '🐸', fur: [0.3, 0.74, 0.3], belly: [0.78, 0.92, 0.55], leg: [0.24, 0.64, 0.26], head: [0.3, 0.74, 0.3] },
    cat: { name: 'Cat', icon: '🐱', fur: [1, 0.62, 0.25], belly: [1, 0.9, 0.78], leg: [0.95, 0.56, 0.2], head: [1, 0.62, 0.25] },
    dog: { name: 'Dog', icon: '🐶', fur: [0.78, 0.56, 0.32], belly: [0.96, 0.88, 0.74], leg: [0.7, 0.48, 0.26], head: [0.8, 0.58, 0.34] },
    panda: { name: 'Panda', icon: '🐼', fur: [0.97, 0.97, 0.97], belly: [1, 1, 1], leg: [0.12, 0.12, 0.14], head: [0.98, 0.98, 0.98] },
    penguin: { name: 'Penguin', icon: '🐧', fur: [0.14, 0.15, 0.22], belly: [1, 1, 1], leg: [1, 0.6, 0.15], head: [0.14, 0.15, 0.22] },
    bunny: { name: 'Bunny', icon: '🐰', fur: [0.9, 0.9, 0.94], belly: [1, 1, 1], leg: [0.86, 0.86, 0.9], head: [0.92, 0.92, 0.96] },
    fox: { name: 'Fox', icon: '🦊', fur: [0.96, 0.46, 0.14], belly: [1, 1, 1], leg: [0.22, 0.14, 0.12], head: [0.96, 0.46, 0.14] },
    pig: { name: 'Pig', icon: '🐷', fur: [1, 0.72, 0.78], belly: [1, 0.8, 0.84], leg: [0.98, 0.66, 0.72], head: [1, 0.74, 0.8] },
    lion: { name: 'Lion', icon: '🦁', fur: [0.98, 0.76, 0.3], belly: [1, 0.9, 0.66], leg: [0.94, 0.7, 0.26], head: [0.98, 0.78, 0.34] },
    monkey: { name: 'Monkey', icon: '🐵', fur: [0.5, 0.32, 0.18], belly: [0.94, 0.78, 0.6], leg: [0.46, 0.3, 0.16], head: [0.52, 0.34, 0.2] },
    bear: { name: 'Bear', icon: '🐻', fur: [0.56, 0.36, 0.2], belly: [0.82, 0.64, 0.44], leg: [0.5, 0.32, 0.18], head: [0.58, 0.38, 0.22] },
    unicorn: { name: 'Unicorn', icon: '🦄', fur: [1, 0.97, 1], belly: [1, 0.92, 0.98], leg: [0.98, 0.9, 0.98], head: [1, 0.97, 1] },
    capybara: { name: 'Capybara', icon: '🦫', fur: [0.66, 0.46, 0.3], belly: [0.74, 0.55, 0.38], leg: [0.5, 0.34, 0.22], head: [0.68, 0.48, 0.32] },
    dino: { name: 'Dinosaur', icon: '🦖', fur: [0.16, 0.66, 0.6], belly: [0.82, 0.95, 0.72], leg: [0.12, 0.56, 0.5], head: [0.18, 0.7, 0.62] }
  };
  var ANIMAL_ORDER = ['chicken', 'frog', 'cat', 'dog', 'panda', 'penguin', 'bunny', 'fox', 'pig', 'lion', 'monkey', 'bear', 'unicorn', 'dino', 'capybara'];
  var RAINBOW = [[0.95, 0.3, 0.35], [1, 0.6, 0.2], [1, 0.86, 0.3], [0.35, 0.8, 0.4], [0.3, 0.6, 1], [0.6, 0.4, 0.95]];
  /* One animal, drawn in the character's own space (feet at 0, facing +z). Gives back the height of the top of the head, for hats. */
  function isleAnimal(id, a, aL, aR, blink, t, sp){
    var A = ANIMALS[id], f = A.fur, b = A.belly, lg = A.leg, hd = A.head, dark = [0.12, 0.1, 0.16], pink = [1, 0.62, 0.7], hy = 1.46, hz = 0.32, top = 1.78, i, wag = Math.sin(t * (sp > 0.5 ? 14 : 5)) * 0.5;
    function limb(x, y, z, rx, rz, sx, sy, sz, c){ igPush(); igT(x, y, z); igRX(rx); igRZ(rz); igT(0, -sy / 2, 0); igS(sx, sy, sz); igBox(c); igPop(); }
    function foot(x, rx, c, w, l){ igPush(); igT(x, 0.52, 0); igRX(rx); igCube(0, -0.48, 0.05, w || 0.24, 0.1, l || 0.32, c); igPop(); }
    function hand(x, rx, rz, c){ igPush(); igT(x, 1.08, 0); igRX(rx); igRZ(rz); igCube(0, -0.5, 0, 0.2, 0.14, 0.2, c); igPop(); }
    function ears(y, x, sx, sy, sz, c, inner, tilt){ [-1, 1].forEach(function(k){ igPush(); igT(k * x, y, -0.02); igRZ(-k * (tilt || 0)); igCube(0, sy / 2, 0, sx, sy, sz, c); if (inner) igCube(0, sy / 2, 0.03, sx * 0.55, sy * 0.7, sz * 0.6, inner); igPop(); }); }
    function tail(y, c, len, up, end){ igPush(); igT(0, y, -0.24); igRY(wag * 0.6); igRX(-(up || 0.6)); igCube(0, 0, -len / 2, 0.14, 0.14, len, c); if (end) igCube(0, 0, -len, 0.22, 0.22, 0.24, end); igPop(); }
    /* legs and feet */
    if (id === 'chicken'){ limb(-0.14, 0.5, 0, a, 0, 0.08, 0.46, 0.08, lg); limb(0.14, 0.5, 0, -a, 0, 0.08, 0.46, 0.08, lg); foot(-0.14, a, lg, 0.26, 0.3); foot(0.14, -a, lg, 0.26, 0.3); }
    else if (id === 'frog'){ limb(-0.2, 0.5, 0, a, -0.15, 0.2, 0.46, 0.22, lg); limb(0.2, 0.5, 0, -a, 0.15, 0.2, 0.46, 0.22, lg); foot(-0.26, a, lg, 0.36, 0.42); foot(0.26, -a, lg, 0.36, 0.42); }
    else { limb(-0.16, 0.52, 0, a, 0, 0.22, 0.46, 0.24, lg); limb(0.16, 0.52, 0, -a, 0, 0.22, 0.46, 0.24, lg); foot(-0.16, a, id === 'penguin' ? lg : id === 'panda' || id === 'fox' ? lg : [lg[0] * 0.8, lg[1] * 0.8, lg[2] * 0.8]); foot(0.16, -a, id === 'penguin' ? lg : id === 'panda' || id === 'fox' ? lg : [lg[0] * 0.8, lg[1] * 0.8, lg[2] * 0.8]); }
    /* body and arms */
    if (id === 'chicken'){ igRound(0, 0.82, 0, 0.72, 0.62, 0.66, f); igRound(0, 0.95, -0.36, 0.36, 0.42, 0.2, [0.96, 0.96, 0.96]);
      [-1, 1].forEach(function(k){ igPush(); igT(k * 0.38, 1.02, 0); igRZ(k * (k < 0 ? -aL : -aR) * 0.35 - k * 0.1); igCube(k * 0.06, -0.18, 0, 0.1, 0.42, 0.44, [0.95, 0.95, 0.96]); igPop(); });
      hy = 1.32; hz = 0.24; igRound(0, hy, 0.02, 0.48, 0.48, 0.46, hd); igEyes(hy + 0.06, 0.13, hz + 0.005, blink, null, 0.85);
      igCube(0, hy - 0.04, hz + 0.08, 0.16, 0.1, 0.16, [1, 0.75, 0.15]); igCube(0, hy - 0.16, hz + 0.02, 0.08, 0.14, 0.06, [0.92, 0.18, 0.2]);
      [-0.1, 0, 0.1].forEach(function(x, k){ igCube(0, hy + 0.3 + (k === 1 ? 0.06 : 0), x, 0.08, 0.14, 0.1, [0.92, 0.18, 0.2]); });
      return hy + 0.26;
    }
    if (id === 'capybara'){ igRound(0, 0.82, -0.04, 0.78, 0.66, 0.6, f); }
    else if (id === 'frog'){ igRound(0, 0.82, 0, 0.78, 0.6, 0.5, f); igRound(0, 0.78, 0.22, 0.52, 0.42, 0.08, b); }
    else if (id === 'penguin'){ igRound(0, 0.86, 0, 0.7, 0.74, 0.52, f); igRound(0, 0.84, 0.22, 0.5, 0.62, 0.1, b); }
    else if (id === 'panda'){ igRound(0, 0.84, 0, 0.7, 0.66, 0.48, f); igCube(0, 1.06, 0, 0.72, 0.18, 0.5, lg); }
    else { igRound(0, 0.84, 0, 0.66, 0.66, 0.46, f); igRound(0, 0.8, 0.2, 0.4, 0.46, 0.08, b); }
    if (id === 'penguin'){ [-1, 1].forEach(function(k){ igPush(); igT(k * 0.38, 1.08, 0); igRX(k < 0 ? aL : aR); igRZ(k * 0.25 + Math.sin(t * 10) * 0.1 * k); igT(0, -0.26, 0); igS(0.08, 0.52, 0.26); igBox(f); igPop(); }); }
    else { limb(-0.42, 1.1, 0, aL, -0.08, 0.19, 0.5, 0.21, id === 'panda' ? lg : f); limb(0.42, 1.1, 0, aR, 0.08, 0.19, 0.5, 0.21, id === 'panda' ? lg : f); hand(-0.42, aL, -0.08, id === 'panda' ? lg : id === 'monkey' || id === 'fox' ? b : lg); hand(0.42, aR, 0.08, id === 'panda' ? lg : id === 'monkey' || id === 'fox' ? b : lg); }
    /* tails */
    if (id === 'cat') tail(0.7, f, 0.6, 1.1, [f[0] * 0.85, f[1] * 0.85, f[2] * 0.85]);
    else if (id === 'dog') tail(0.86, f, 0.4, 1, null);
    else if (id === 'fox'){ igPush(); igT(0, 0.62, -0.26); igRY(wag * 0.5); igRX(-0.5); igCube(0, 0, -0.3, 0.3, 0.3, 0.6, f); igCube(0, 0, -0.66, 0.26, 0.26, 0.22, [1, 1, 1]); igPop(); }
    else if (id === 'pig'){ igCube(0, 0.85, -0.28, 0.08, 0.08, 0.12, f); igCube(0.05, 0.92, -0.33, 0.08, 0.08, 0.08, f); }
    else if (id === 'lion') tail(0.7, f, 0.55, 0.9, [0.55, 0.32, 0.14]);
    else if (id === 'monkey'){ igPush(); igT(0, 0.6, -0.24); igRX(-0.3); igCube(0, 0, -0.25, 0.1, 0.1, 0.5, f); igCube(0, 0.2, -0.5, 0.1, 0.4, 0.1, f); igPop(); }
    else if (id === 'bunny') igRound(0, 0.7, -0.28, 0.24, 0.24, 0.2, [1, 1, 1]);
    else if (id === 'unicorn'){ igPush(); igT(0, 0.8, -0.24); igRY(wag * 0.3); igRX(0.4); for (i = 0; i < 4; i++) igCube(0, -i * 0.1, -0.1 - i * 0.06, 0.18, 0.12, 0.14, RAINBOW[i + 1]); igPop(); }
    else if (id === 'dino'){ igPush(); igT(0, 0.6, -0.24); igRY(wag * 0.25); igCube(0, -0.06, -0.3, 0.32, 0.3, 0.6, f); igCube(0, -0.14, -0.7, 0.2, 0.2, 0.4, f); igPop(); for (i = 0; i < 4; i++) igCube(0, 1.18 - i * 0.18 + 0.22, -0.26 - i * 0.04, 0.06, 0.16, 0.14, [1, 0.6, 0.2]); }
    else if (id === 'bear' || id === 'panda') igRound(0, 0.72, -0.26, 0.16, 0.16, 0.12, f);
    /* heads */
    if (id === 'capybara'){
      hy = 1.4; igRound(0, hy, 0.04, 0.7, 0.56, 0.66, hd); igRound(0, hy - 0.06, 0.36, 0.52, 0.42, 0.3, hd); igCube(0, hy + 0.02, 0.52, 0.36, 0.12, 0.02, [0.3, 0.2, 0.14]);
      igCube(-0.07, hy - 0.02, 0.525, 0.05, 0.06, 0.02, [0.12, 0.08, 0.06]); igCube(0.07, hy - 0.02, 0.525, 0.05, 0.06, 0.02, [0.12, 0.08, 0.06]); igCube(0, hy - 0.2, 0.52, 0.16, 0.03, 0.02, [0.25, 0.16, 0.1]);
      [-1, 1].forEach(function(k){ igCube(k * 0.2, hy + 0.12, 0.38, 0.1, 0.05 * Math.max(0.3, blink), 0.02, [0.12, 0.08, 0.06]); igCube(k * 0.26, hy + 0.3, -0.06, 0.12, 0.1, 0.08, [0.5, 0.34, 0.22]); });
      igRound(0, hy + 0.38, 0.02, 0.26, 0.22, 0.26, [1, 0.56, 0.1]); igCube(0.02, hy + 0.52, 0.02, 0.04, 0.08, 0.04, [0.3, 0.55, 0.2]); igCube(0.08, hy + 0.53, 0.02, 0.1, 0.03, 0.06, [0.3, 0.7, 0.25]);
      return hy + 0.5;
    }
    if (id === 'frog'){ hy = 1.34; igRound(0, hy, 0.02, 0.84, 0.48, 0.62, hd); [-1, 1].forEach(function(k){ igRound(k * 0.22, hy + 0.3, 0.12, 0.26, 0.22, 0.24, hd); igCube(k * 0.22, hy + 0.32, 0.245, 0.16, 0.14 * Math.max(0.2, blink), 0.02, [1, 1, 1]); igCube(k * 0.22, hy + 0.31, 0.26, 0.08, 0.1 * Math.max(0.2, blink), 0.02, dark); });
      igCube(0, hy - 0.1, 0.335, 0.5, 0.04, 0.02, [0.85, 0.35, 0.4]); igCube(-0.25, hy - 0.08, 0.335, 0.05, 0.05, 0.02, [0.85, 0.35, 0.4]); igCube(0.25, hy - 0.08, 0.335, 0.05, 0.05, 0.02, [0.85, 0.35, 0.4]); return hy + 0.45; }
    igRound(0, hy, 0, 0.7, 0.62, 0.62, hd);
    if (id === 'lion'){ igRound(0, hy, -0.08, 0.98, 0.9, 0.5, [0.66, 0.38, 0.16]); igRound(0, hy, 0, 0.66, 0.6, 0.62, hd); }
    if (id === 'panda'){ igCube(-0.17, hy + 0.06, hz - 0.005, 0.2, 0.22, 0.02, lg); igCube(0.17, hy + 0.06, hz - 0.005, 0.2, 0.22, 0.02, lg); }
    if (id === 'penguin') igRound(0, hy - 0.02, 0.22, 0.52, 0.48, 0.2, b);
    if (id === 'monkey') igRound(0, hy - 0.04, 0.24, 0.5, 0.44, 0.16, b);
    igEyes(hy + 0.08, 0.16, hz + (id === 'penguin' || id === 'monkey' ? 0.02 : 0), blink, id === 'unicorn' ? [0.5, 0.3, 0.8] : id === 'cat' || id === 'fox' ? [0.3, 0.55, 0.2] : null);
    /* muzzles, noses and beaks */
    if (id === 'penguin'){ igCube(0, hy - 0.06, hz + 0.1, 0.16, 0.08, 0.16, [1, 0.62, 0.15]); }
    else if (id === 'pig'){ igRound(0, hy - 0.08, hz + 0.06, 0.26, 0.2, 0.08, [0.96, 0.55, 0.62]); igCube(-0.05, hy - 0.08, hz + 0.1, 0.04, 0.06, 0.02, [0.6, 0.3, 0.34]); igCube(0.05, hy - 0.08, hz + 0.1, 0.04, 0.06, 0.02, [0.6, 0.3, 0.34]); }
    else if (id === 'dino'){ igRound(0, hy - 0.12, hz + 0.1, 0.56, 0.28, 0.26, hd); for (i = -2; i <= 2; i++) igCube(i * 0.09, hy - 0.22, hz + 0.23, 0.05, 0.06, 0.02, [1, 1, 1]); }
    else { var mz = (id === 'dog' || id === 'bear' || id === 'fox' || id === 'lion') ? 0.14 : 0.06; igRound(0, hy - 0.1, hz + mz / 2, 0.32, 0.22, mz + 0.04, id === 'cat' || id === 'bunny' || id === 'unicorn' ? hd : b); igCube(0, hy - 0.03, hz + mz + 0.03, 0.12, 0.08, 0.04, id === 'cat' || id === 'bunny' || id === 'unicorn' ? pink : dark); igCube(0, hy - 0.17, hz + mz + 0.02, 0.12, 0.03, 0.02, dark); }
    if (id === 'cat'){ [-1, 1].forEach(function(k){ igCube(k * 0.3, hy - 0.08, hz + 0.05, 0.22, 0.02, 0.02, dark); igCube(k * 0.3, hy - 0.13, hz + 0.05, 0.22, 0.02, 0.02, dark); }); igCube(0, hy + 0.28, hz - 0.005, 0.06, 0.08, 0.02, [0.85, 0.45, 0.12]); }
    if (id === 'bunny') igCube(0, hy - 0.22, hz + 0.06, 0.1, 0.08, 0.02, [1, 1, 1]);
    if (id === 'dog' && sp > 0.5) igCube(0.04, hy - 0.26, hz + 0.12, 0.1, 0.14, 0.04, [0.95, 0.45, 0.5]);
    /* ears, horns and manes */
    if (id === 'cat') ears(hy + 0.26, 0.22, 0.2, 0.22, 0.12, f, pink, 0.2);
    else if (id === 'fox'){ ears(hy + 0.26, 0.22, 0.22, 0.26, 0.12, f, [1, 1, 1], 0.15); igCube(-0.25, hy + 0.5, -0.02, 0.12, 0.08, 0.12, dark); igCube(0.25, hy + 0.5, -0.02, 0.12, 0.08, 0.12, dark); }
    else if (id === 'bunny'){ [-1, 1].forEach(function(k){ igPush(); igT(k * 0.15, hy + 0.28, -0.04); igRZ(-k * 0.12 + (k > 0 ? Math.sin(t * 3) * 0.12 : 0)); igCube(0, 0.32, 0, 0.16, 0.64, 0.1, hd); igCube(0, 0.32, 0.04, 0.08, 0.5, 0.04, pink); igPop(); }); top = hy + 0.32; }
    else if (id === 'dog'){ [-1, 1].forEach(function(k){ igPush(); igT(k * 0.38, hy + 0.16, 0); igRZ(k * (0.15 + Math.sin(t * 6) * 0.08 * Math.min(1, sp))); igCube(0, -0.2, 0, 0.12, 0.42, 0.26, [0.5, 0.32, 0.18]); igPop(); }); }
    else if (id === 'panda' || id === 'bear') ears(hy + 0.26, 0.26, 0.2, 0.16, 0.12, id === 'panda' ? lg : f, id === 'bear' ? b : null, 0);
    else if (id === 'pig') ears(hy + 0.24, 0.24, 0.18, 0.14, 0.12, f, null, 0.5);
    else if (id === 'monkey'){ igRound(-0.4, hy + 0.04, 0, 0.12, 0.24, 0.24, b); igRound(0.4, hy + 0.04, 0, 0.12, 0.24, 0.24, b); }
    else if (id === 'lion') ears(hy + 0.3, 0.26, 0.16, 0.12, 0.1, hd, null, 0);
    else if (id === 'unicorn'){ for (i = 0; i < 4; i++) igCube(0, hy + 0.36 + i * 0.1, 0.16 + i * 0.03, 0.14 - i * 0.025, 0.1, 0.14 - i * 0.025, [1, 0.82, 0.3], 0.35); for (i = 0; i < 5; i++) igCube(0, hy + 0.26 - i * 0.14, -0.32 - (i > 1 ? 0.03 : 0), 0.22, 0.16, 0.12, RAINBOW[i]); ears(hy + 0.26, 0.22, 0.14, 0.18, 0.1, hd, pink, 0.1); top = hy + 0.32; }
    else if (id === 'dino'){ for (i = 0; i < 3; i++) igCube(0, hy + 0.34 - i * 0.02, 0.12 - i * 0.18, 0.06, 0.16, 0.14, [1, 0.6, 0.2]); }
    return id === 'bunny' || id === 'unicorn' ? top : hy + 0.32;
  }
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
  var AV = 0.74;            /* the children are drawn a bit smaller than before, so the island feels bigger round them */
  /* A rounded block: a middle box with two slimmer ones across it, so the corners look softened. */
  function igRound(x, y, z, sx, sy, sz, c, glow, alpha){ igCube(x, y, z, sx, sy * 0.8, sz * 0.8, c, glow, alpha); igCube(x, y, z, sx * 0.8, sy, sz * 0.8, c, glow, alpha); igCube(x, y, z, sx * 0.8, sy * 0.8, sz, c, glow, alpha); }
  /* Eyes with a white, a coloured middle and a shine, on the front of a head (front face at z). */
  function igEyes(y, dx, z, blink, iris, big){
    var s2 = big || 1, b = Math.max(0.15, blink);
    [-1, 1].forEach(function(k){ igCube(k * dx, y, z, 0.15 * s2, 0.17 * s2 * b, 0.02, [1, 1, 1]); igCube(k * dx, y - 0.01, z + 0.012, 0.09 * s2, 0.11 * s2 * b, 0.02, iris || [0.12, 0.1, 0.2]); if (blink > 0.5) igCube(k * dx + 0.025 * s2, y + 0.035 * s2, z + 0.022, 0.035 * s2, 0.035 * s2, 0.01, [1, 1, 1], 0.6); });
  }
  /* How a trick turns the whole body: flips round the middle, the super jump spins, a roll tucks into a ball, a side step leans. */
  function igTrick(tr){
    var e, d;
    if (!tr) return 0;
    e = Math.max(0, Math.min(1, tr.t / (ISLE.TRICK_T[tr.k] || 1))); e = e * e * (3 - 2 * e);
    if (tr.k === 'flip'){ igT(0, 0.95, 0); igRX(e * 6.2832); igT(0, -0.95, 0); }
    else if (tr.k === 'back'){ igT(0, 0.95, 0); igRX(-e * 6.2832); igT(0, -0.95, 0); }
    else if (tr.k === 'sup'){ igRY(e * 12.566); }
    else if (tr.k === 'roll'){ igT(0, 0.55, 0); igRX(e * 12.566); igS(1, 0.72, 1); igT(0, -0.55, 0); }
    else if (tr.k === 'side'){ d = tr.d || 1; igRZ(-d * Math.sin(e * Math.PI) * 0.38); }
    return e;
  }
  /* Arms for what a character is doing with a friend: [left, right] swing, and how far the body bobs. */
  var EMO_POSE = { wave: 'wave', clap: 'clap', party: 'cheer', laugh: 'laugh', shout: 'shout', love: 'hug', wow: 'wow' };
  function rideOf(p){ if (p.ride >= 0 && IS.g.rides && IS.g.rides[p.ride]) return IS.g.rides[p.ride].k; return p.rideK || ''; }
  function actPose(A, t, a, up, arm){
    var u, out = { l: up ? arm : -a, r: up ? arm : a, bob: 0, turn: 0, lean: 0 };
    if (!A) return out;
    u = A.t;
    if (A.k === 'hi5'){ out.r = u < 0.35 ? -2.9 * u / 0.35 : -2.9; out.l = 0; out.lean = u > 0.3 && u < 0.5 ? 0.12 : 0; }
    else if (A.k === 'dance'){ out.l = -1.6 - Math.sin(u * 7) * 1.2; out.r = -1.6 + Math.sin(u * 7) * 1.2; out.bob = Math.abs(Math.sin(u * 7)) * 0.28; out.turn = Math.sin(u * 3.5) * 0.9 + (u % 2.2 < 0.5 ? u % 2.2 * 12.566 : 0); }
    else if (A.k === 'arm'){ out.r = -1.5; out.l = -0.2; out.lean = 0.22; }
    else if (A.k === 'cheer'){ out.l = out.r = -2.8; out.bob = Math.abs(Math.sin(u * 9)) * 0.45; out.turn = Math.sin(u * 8) * 0.5; }
    else if (A.k === 'wave'){ out.r = -2.7 + Math.sin(u * 14) * 0.4; out.l = -a; }
    else if (A.k === 'clap'){ out.l = out.r = -1.3 - Math.abs(Math.sin(u * 14)) * 0.25; }
    else if (A.k === 'laugh'){ out.bob = Math.abs(Math.sin(u * 16)) * 0.12; out.lean = -0.15; out.l = out.r = 0.1; }
    else if (A.k === 'shout'){ out.l = out.r = -2.2; out.lean = -0.12; }
    else if (A.k === 'hug'){ out.l = out.r = -1.5; out.turn = Math.sin(u * 5) * 0.3; }
    else if (A.k === 'wow'){ out.l = out.r = -2.9; out.bob = u < 0.3 ? u : 0.3; }
    else if (A.k === 'sad'){ out.l = out.r = 0.2; out.lean = 0.3; out.turn = Math.sin(u * 14) * 0.08; }
    return out;
  }
  function isleAvatar(p){
    var t = IS.t, L = IS.look[p.kid], sw = Math.min(1, (p.speed || 0) / 4), a = Math.sin(p.walk) * 0.8 * sw, cheer = (IS.cheer[p.id] || 0) > t, up = cheer || (!p.ground && !p.trick), dark = [0.12, 0.1, 0.2], cream = [0.96, 0.87, 0.76];
    var yy = p.y + (cheer ? Math.abs(Math.sin(t * 9)) * 0.45 : 0) + (p.ground ? Math.abs(Math.sin(p.walk)) * 0.07 * sw + Math.sin(t * 2.2 + p.slot * 2) * 0.012 : 0);
    var sq = 1 - 0.2 * Math.max(0, 1 - (t - (IS.land[p.id] || -9)) / 0.16), blink = ((t * 0.31 + p.slot * 0.37) % 1) > 0.965 ? 0.15 : 1, fur = L.a, skin = [0.95, 0.97, 1], arm = up ? -2.75 : 0, w = L.wear, top = 1.75;
    function limb(x, y, z, rx, rz, sx, sy, sz, c){ igPush(); igT(x, y, z); igRX(rx); igRZ(rz); igT(0, -sy / 2, 0); igS(sx, sy, sz); igBox(c); igPop(); }
    var P2 = actPose(p.act || (p.emo && EMO_POSE[p.emo.k] ? { k: EMO_POSE[p.emo.k], t: p.emo.t } : null), t, a, up, arm), aL = P2.l, aR = P2.r, hoof = [0.3, 0.19, 0.1], rk = rideOf(p);
    if (rk && !p.act){ aL = aR = rk === 'pram' ? -1.35 : -1.15; if (rk === 'bike'){ yy += 0.5; a = Math.sin(IS.wheelSpin[p.id] || 0) * 0.7; } else if (rk === 'scooter'){ yy += 0.26; a = 0.25; } }
    if (p.dead > 0) return;
    if (p.trick && p.trick.k === 'roll') yy = p.y;
    igPush(); igT(p.x, yy + P2.bob * AV, p.z); igRY(p.yaw + (cheer ? Math.sin(t * 8) * 0.6 : 0) + P2.turn); igS(AV, AV, AV); igTrick(p.trick); if (P2.lean) igRX(P2.lean); igS(1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6);
    if (L.skin && ANIMALS[L.skin]) top = isleAnimal(L.skin, a, aL, aR, blink, t, p.speed || 0);
    else if (p.kid === 'harry'){
      limb(-0.16, 0.52, 0, a, 0, 0.22, 0.46, 0.24, fur); limb(0.16, 0.52, 0, -a, 0, 0.22, 0.46, 0.24, fur);
      igPush(); igT(-0.16, 0.52, 0); igRX(a); igCube(0, -0.48, 0.03, 0.25, 0.1, 0.3, hoof); igPop(); igPush(); igT(0.16, 0.52, 0); igRX(-a); igCube(0, -0.48, 0.03, 0.25, 0.1, 0.3, hoof); igPop();
      igRound(0, 0.84, 0, 0.66, 0.66, 0.46, fur); igRound(0, 0.8, 0.2, 0.38, 0.44, 0.06, cream); igCube(0, 0.7, -0.26, 0.16, 0.16, 0.12, [1, 1, 1]);
      limb(-0.42, 1.1, 0, aL, -0.08, 0.19, 0.5, 0.21, fur); limb(0.42, 1.1, 0, aR, 0.08, 0.19, 0.5, 0.21, fur);
      igPush(); igT(-0.42, 1.1, 0); igRX(aL); igRZ(-0.08); igCube(0, -0.52, 0, 0.22, 0.14, 0.22, cream); igPop(); igPush(); igT(0.42, 1.1, 0); igRX(aR); igRZ(0.08); igCube(0, -0.52, 0, 0.22, 0.14, 0.22, cream); igPop();
      igRound(0, 1.48, 0, 0.72, 0.64, 0.64, fur); igRound(0, 1.36, 0.36, 0.4, 0.28, 0.16, cream); igRound(0, 1.44, 0.46, 0.17, 0.16, 0.13, [0.92, 0.16, 0.16], 0.55);
      igEyes(1.57, 0.17, 0.325, blink, [0.25, 0.16, 0.08]); igCube(0, 1.26, 0.445, 0.14, 0.03, 0.02, dark); igCube(-0.1, 1.28, 0.44, 0.05, 0.03, 0.02, dark); igCube(0.1, 1.28, 0.44, 0.05, 0.03, 0.02, dark);
      igCube(-0.42, 1.66, -0.02, 0.18, 0.12, 0.1, fur); igCube(0.42, 1.66, -0.02, 0.18, 0.12, 0.1, fur); igCube(-0.45, 1.66, 0.03, 0.1, 0.07, 0.02, [1, 0.72, 0.75]); igCube(0.45, 1.66, 0.03, 0.1, 0.07, 0.02, [1, 0.72, 0.75]);
      [-1, 1].forEach(function(s){ igCube(s * 0.22, 1.94, -0.05, 0.08, 0.36, 0.08, [0.45, 0.28, 0.14]); igCube(s * 0.32, 2, -0.05, 0.2, 0.08, 0.08, [0.45, 0.28, 0.14]); igCube(s * 0.4, 2.1, -0.05, 0.08, 0.18, 0.08, [0.45, 0.28, 0.14]); });
      top = 1.77;
    } else {
      limb(-0.14, 0.5, 0, a, 0, 0.17, 0.46, 0.19, skin); limb(0.14, 0.5, 0, -a, 0, 0.17, 0.46, 0.19, skin);
      igPush(); igT(-0.14, 0.5, 0); igRX(a); igCube(0, -0.47, 0.04, 0.2, 0.1, 0.28, L.b); igPop(); igPush(); igT(0.14, 0.5, 0); igRX(-a); igCube(0, -0.47, 0.04, 0.2, 0.1, 0.28, L.b); igPop();
      igRound(0, 0.6, 0, 0.88, 0.32, 0.6, fur); igRound(0, 0.62, 0, 0.7, 0.4, 0.5, fur); igRound(0, 0.92, 0, 0.56, 0.5, 0.4, fur); igCube(0.12, 0.62, 0.3, 0.08, 0.08, 0.02, [1, 1, 1], 0.6); igCube(-0.2, 0.56, 0.3, 0.08, 0.08, 0.02, [1, 1, 1], 0.6); igCube(0, 0.86, 0.2, 0.3, 0.06, 0.02, [1, 0.85, 0.4], 0.3);
      limb(-0.36, 1.1, 0, aL, -0.1, 0.15, 0.46, 0.17, skin); limb(0.36, 1.1, 0, aR, 0.1, 0.15, 0.46, 0.17, skin);
      igPush(); igT(-0.36, 1.1, 0); igRX(aL); igRZ(-0.1); igCube(0, -0.5, 0, 0.17, 0.14, 0.17, skin); igPop(); igPush(); igT(0.36, 1.1, 0); igRX(aR); igRZ(0.1); igCube(0, -0.5, 0, 0.17, 0.14, 0.17, skin); igPop();
      igRound(0, 1.45, 0, 0.66, 0.62, 0.6, skin);
      igRound(0, 1.76, -0.02, 0.74, 0.16, 0.7, L.b); igRound(0, 1.5, -0.33, 0.74, 0.58, 0.12, L.b); igCube(0, 1.7, 0.31, 0.72, 0.1, 0.06, L.b); igRound(-0.42, 1.44, 0, 0.16, 0.36, 0.26, L.b); igRound(0.42, 1.44, 0, 0.16, 0.36, 0.26, L.b); igRound(0, 1.15, -0.36, 0.4, 0.3, 0.12, L.b);
      igEyes(1.5, 0.16, 0.31, blink, [0.3, 0.42, 0.8]); igCube(0, 1.3, 0.31, 0.12, 0.03, 0.02, dark); igCube(-0.07, 1.32, 0.31, 0.05, 0.03, 0.02, dark); igCube(0.07, 1.32, 0.31, 0.05, 0.03, 0.02, dark); igCube(0, 1.4, 0.315, 0.06, 0.06, 0.02, [0.98, 0.78, 0.74]);
      igCube(-0.24, 1.36, 0.305, 0.1, 0.06, 0.02, [1, 0.62, 0.75]); igCube(0.24, 1.36, 0.305, 0.1, 0.06, 0.02, [1, 0.62, 0.75]);
      [-1, 1].forEach(function(s){ igPush(); igT(s * 0.1, 1.08, -0.24); igRY(s * (0.5 + Math.sin(t * (p.ground ? 16 : 26)) * 0.35)); igT(s * 0.3, 0.1, 0); igS(0.56, 0.7, 0.04); igBox([0.84, 0.93, 1], 0.5, 0.72, true); igPop(); igPush(); igT(s * 0.1, 0.86, -0.24); igRY(s * (0.7 + Math.sin(t * 16 + 1) * 0.3)); igT(s * 0.22, -0.05, 0); igS(0.36, 0.4, 0.04); igBox([0.9, 0.84, 1], 0.5, 0.6, true); igPop(); });
      top = 1.84;
    }
    if (w.hat) isleHat(w.hat, top);
    if (w.neck === 'scarf'){ igCube(0, 1.14, 0, 0.56, 0.12, 0.5, [0.86, 0.2, 0.22]); igCube(0.16, 0.96, 0.24, 0.14, 0.3, 0.06, [0.86, 0.2, 0.22]); }
    else if (w.neck === 'bow') igCube(0, 1.12, 0.23, 0.3, 0.12, 0.06, [0.14, 0.28, 1]);
    else if (w.neck === 'medal') igCube(0, 0.98, 0.225, 0.16, 0.16, 0.04, [1, 0.78, 0.24], 0.4);
    if (L.skin){}       /* an animal keeps its own face */
    else if (w.face === 'shades') igCube(0, p.kid === 'harry' ? 1.56 : 1.5, 0.33, 0.56, 0.13, 0.03, [0.08, 0.08, 0.14]);
    else if (w.face === 'specs') igCube(0, p.kid === 'harry' ? 1.56 : 1.5, 0.33, 0.56, 0.05, 0.03, [1, 0.45, 0.7]);
    igPop();
  }
  /* ---------- the friends from the league table, out walking ---------- */
  var NPC_LOOK = [
    { body: [0.92, 0.26, 0.26], head: [0.98, 0.86, 0.74], arm: [0.96, 0.96, 1], x: 'rocket' },
    { body: [0.12, 0.66, 0.3], head: [0.16, 0.74, 0.34], arm: [0.92, 0.2, 0.2], x: 'parrot' },
    { body: [0.74, 0.78, 0.86], head: [0.8, 0.84, 0.92], arm: [0.6, 0.64, 0.72], x: 'knight' },
    { body: [0.56, 0.38, 0.22], head: [0.64, 0.45, 0.27], arm: [0.48, 0.32, 0.18], x: 'owl' },
    { body: [0.62, 0.68, 0.78], head: [0.72, 0.78, 0.88], arm: [0.45, 0.5, 0.6], x: 'robot' },
    { body: [0.96, 0.3, 0.42], head: [0.98, 0.86, 0.74], arm: [0.98, 0.86, 0.74], x: 'cup' },
    { body: [0.56, 0.36, 0.92], head: [0.98, 0.86, 0.74], arm: [0.98, 0.86, 0.74], x: 'swirl' },
    { body: [1, 0.78, 0.24], head: [1, 0.86, 0.42], arm: [0.7, 0.58, 0.3], x: 'sleepy' }
  ];
  function isleNpc(n){
    var t = IS.t, K = NPC_LOOK[n.i], sw = Math.min(1, (n.speed || 0) / 2.5), a = Math.sin(n.walk) * 0.75 * sw, dark = [0.12, 0.1, 0.2], P2, blink, x = K.x, sleepy = x === 'sleepy', y, wob = 0;
    function limb(lx, ly, lz, rx, rz, sx, sy, sz, c){ igPush(); igT(lx, ly, lz); igRX(rx); igRZ(rz); igT(0, -sy / 2, 0); igS(sx, sy, sz); igBox(c); igPop(); }
    P2 = actPose(n.act, t, a, false, 0); if (n.st === 'meet' && !n.act){ P2.r = -2.6 + Math.sin(t * 9) * 0.35; }       /* waves hello */
    blink = sleepy ? 0.2 : ((t * 0.27 + n.i * 0.31) % 1) > 0.96 ? 0.15 : 1;
    if (x === 'owl') wob = Math.sin(t * 3 + n.i) * 0.12;
    y = n.y + P2.bob + (n.speed ? Math.abs(Math.sin(n.walk)) * 0.06 : Math.sin(t * 2 + n.i) * 0.015);
    igPush(); igT(n.x, y, n.z); igRY(n.yaw + P2.turn); igRZ(wob); igS(0.82, 0.82, 0.82); if (P2.lean) igRX(P2.lean);
    limb(-0.16, 0.52, 0, a, 0, 0.21, 0.46, 0.23, x === 'robot' || x === 'knight' ? K.arm : [0.25, 0.25, 0.35]); limb(0.16, 0.52, 0, -a, 0, 0.21, 0.46, 0.23, x === 'robot' || x === 'knight' ? K.arm : [0.25, 0.25, 0.35]);
    igPush(); igT(-0.16, 0.52, 0); igRX(a); igCube(0, -0.48, 0.04, 0.24, 0.1, 0.32, x === 'parrot' || x === 'owl' ? [1, 0.7, 0.2] : [0.15, 0.15, 0.22]); igPop();
    igPush(); igT(0.16, 0.52, 0); igRX(-a); igCube(0, -0.48, 0.04, 0.24, 0.1, 0.32, x === 'parrot' || x === 'owl' ? [1, 0.7, 0.2] : [0.15, 0.15, 0.22]); igPop();
    if (x === 'cup'){ igRound(0, 0.95, 0, 0.7, 0.9, 0.6, K.body); igCube(0, 0.8, 0.31, 0.72, 0.14, 0.02, [1, 1, 1]); igCube(0, 1.1, 0.31, 0.72, 0.14, 0.02, [1, 1, 1]); }
    else igRound(0, 0.84, 0, 0.64, 0.64, 0.44, K.body);
    if (x === 'knight'){ [0, 1, 2].forEach(function(r){ [0, 1, 2, 3].forEach(function(c){ igCube(-0.18 + c * 0.12, 0.7 + r * 0.14, 0.235, 0.08, 0.08, 0.04, CONF[(r * 4 + c) % CONF.length], 0.2); }); }); }
    if (x === 'rocket'){ igCube(0, 0.86, -0.28, 0.3, 0.5, 0.14, [0.85, 0.86, 0.95]); igCube(0, 0.52, -0.28, 0.2, 0.2 + (n.speed ? Math.sin(t * 30) * 0.06 : 0), 0.1, [1, 0.6, 0.15], 1); }
    if (x === 'robot'){ igCube(0, 0.9, 0.235, 0.34, 0.24, 0.03, [0.1, 0.14, 0.2]); igCube(-0.08, 0.9, 0.25, 0.06, 0.06, 0.02, [1, 0.3, 0.3], (t * 2 % 1) > 0.5 ? 1 : 0.2); igCube(0.08, 0.9, 0.25, 0.06, 0.06, 0.02, [0.3, 1, 0.5], (t * 2 % 1) > 0.5 ? 0.2 : 1); }
    limb(-0.42, 1.1, 0, P2.l, -0.1, 0.18, 0.5, 0.2, K.arm); limb(0.42, 1.1, 0, P2.r, 0.1, 0.18, 0.5, 0.2, K.arm);
    igPush(); igT(-0.42, 1.1, 0); igRX(P2.l); igCube(0, -0.52, 0, 0.2, 0.14, 0.2, x === 'robot' || x === 'knight' ? [0.4, 0.42, 0.5] : [0.98, 0.86, 0.74]); igPop();
    igPush(); igT(0.42, 1.1, 0); igRX(P2.r); igCube(0, -0.52, 0, 0.2, 0.14, 0.2, x === 'robot' || x === 'knight' ? [0.4, 0.42, 0.5] : [0.98, 0.86, 0.74]); igPop();
    igPush(); igT(0, 1.48 + ((n.talk || 0) > t ? Math.abs(Math.sin(t * 14)) * 0.05 : 0), 0); if ((n.talk || 0) > t) igRX(Math.sin(t * 9) * 0.08); if (x === 'owl') igRZ(Math.sin(t * 1.7 + n.i) * 0.2); if (sleepy && !n.act) igRZ(0.22 + Math.sin(t * 1.2) * 0.05);
    igRound(0, 0, 0, 0.7, 0.62, 0.62, K.head);
    if (x === 'owl'){ igRound(-0.17, 0.06, 0.31, 0.26, 0.26, 0.03, [1, 1, 1]); igRound(0.17, 0.06, 0.31, 0.26, 0.26, 0.03, [1, 1, 1]); igCube(-0.17, 0.05, 0.33, 0.12, 0.12 * blink, 0.02, dark); igCube(0.17, 0.05, 0.33, 0.12, 0.12 * blink, 0.02, dark); igCube(0, -0.12, 0.35, 0.1, 0.12, 0.1, [1, 0.62, 0.15]); igCube(-0.28, 0.34, 0, 0.12, 0.2, 0.12, K.head); igCube(0.28, 0.34, 0, 0.12, 0.2, 0.12, K.head);
      igCube(0, 0.06, 0.345, 0.62, 0.03, 0.02, [0.2, 0.2, 0.25]); igCube(0, 0.36, 0, 0.84, 0.05, 0.84, dark); igCube(0, 0.3, 0, 0.42, 0.12, 0.42, dark); igCube(0.36, 0.22, 0.3, 0.04, 0.22, 0.04, [1, 0.78, 0.24]); }
    else if (x === 'robot'){ igCube(0, 0.02, 0.32, 0.5, 0.36, 0.02, [0.05, 0.65, 0.63], 0.6); igCube(-0.12, 0.06, 0.335, 0.08, 0.1 * blink, 0.02, dark); igCube(0.12, 0.06, 0.335, 0.08, 0.1 * blink, 0.02, dark); igCube(0, -0.08, 0.335, 0.2, 0.04, 0.02, dark); igCube(0, 0.42, 0, 0.05, 0.24, 0.05, [0.4, 0.42, 0.5]); igCube(0, 0.56, 0, 0.12, 0.12, 0.12, [1, 0.3, 0.3], (t % 1) > 0.5 ? 1 : 0.3); igCube(-0.38, 0, 0, 0.08, 0.2, 0.2, [0.45, 0.5, 0.6]); igCube(0.38, 0, 0, 0.08, 0.2, 0.2, [0.45, 0.5, 0.6]); }
    else if (x === 'knight'){ igCube(0, 0.04, 0.32, 0.5, 0.06, 0.02, dark); igCube(0, -0.08, 0.32, 0.06, 0.2, 0.02, dark); igCube(0, 0.42, -0.06, 0.12, 0.26, 0.46, [0.86, 0.2, 0.22]); }
    else {
      igEyes(0.08, 0.16, 0.315, blink, x === 'swirl' ? [0.5, 0.2, 0.8] : null);
      if (x === 'swirl'){ igPush(); igT(0, 0.46, 0); igRY(t * 5); igS(0.9, 0.05, 0.9); igBox([0.85, 0.7, 1], 0.6, 0.8, true); igPop(); igCube(-0.16, 0.08, 0.33, 0.04, 0.12, 0.01, [0.5, 0.2, 0.8]); }
      igCube(0, -0.14, 0.315, 0.16, 0.03, 0.02, dark);
      if (x === 'parrot'){ igRound(0, -0.04, 0.4, 0.18, 0.2, 0.2, [1, 0.82, 0.2]); igCube(0, -0.12, 0.44, 0.1, 0.08, 0.1, [0.25, 0.2, 0.15]); igCube(0, 0.34, 0, 0.82, 0.08, 0.72, [0.12, 0.12, 0.16]); igCube(0, 0.46, 0, 0.5, 0.18, 0.4, [0.12, 0.12, 0.16]); igCube(0, 0.46, 0.21, 0.12, 0.12, 0.02, [1, 1, 1]); igCube(0, 0.1, -0.36, 0.3, 0.5, 0.08, [0.2, 0.4, 0.95]); }
      if (x === 'rocket'){ igRound(0, 0.04, 0, 0.82, 0.74, 0.74, [0.96, 0.96, 1], 0, 0.55); igCube(0, 0.42, 0, 0.12, 0.16, 0.12, [0.92, 0.26, 0.26]); }
      if (x === 'cup'){ igCube(0.12, 0.62, -0.05, 0.08, 0.7, 0.08, [1, 1, 1]); igCube(0.12, 0.6, -0.05, 0.085, 0.1, 0.085, [0.96, 0.3, 0.42]); igCube(0.12, 0.8, -0.05, 0.085, 0.1, 0.085, [0.96, 0.3, 0.42]); igCube(0, 0.33, 0, 0.74, 0.06, 0.66, [0.96, 0.3, 0.42]); }
      if (sleepy){ igCube(0, 0.36, -0.02, 0.72, 0.16, 0.68, [0.2, 0.3, 0.8]); igCube(0.1, 0.5, -0.12, 0.46, 0.16, 0.42, [0.2, 0.3, 0.8]); igCube(0.3, 0.6, -0.25, 0.2, 0.16, 0.2, [0.2, 0.3, 0.8]); igCube(0.44, 0.58, -0.36, 0.16, 0.16, 0.16, [1, 1, 1]); }
    }
    igPop();
    igPop();
    if (sleepy && !n.act && (t + n.i) % 3 < 2.2 && !still()){ var zz = (t + n.i) % 3 / 2.2; igLabel(n.x + 0.4, n.y + 2.1 + zz * 1.2, n.z, 0.5 + zz * 0.3, 'p:z', 'p', false, 1 - zz); }
  }
  /* The little table for arm wrestling, with the two hands in the middle leaning to whoever is winning. */
  function isleArmTable(p, n){
    var mx = (p.x + n.x) / 2, mz = (p.z + n.z) / 2, y = Math.min(p.y, n.y), yaw = Math.atan2(n.x - p.x, n.z - p.z), lean = Math.max(-1, Math.min(1, p.act.pos || 0));
    igPush(); igT(mx, y, mz); igRY(yaw);
    igCube(0, 0.42, 0, 0.7, 0.84, 0.5, [0.55, 0.36, 0.2]); igCube(0, 0.87, 0, 0.82, 0.08, 0.6, [0.72, 0.5, 0.3]);
    igPush(); igT(0.05, 0.95, 0); igRX(lean * 0.9); igT(0, 0.25, 0); igCube(0, 0, 0, 0.22, 0.24, 0.2, [0.98, 0.86, 0.74]); igPop();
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
    (g.rides || []).forEach(function(r){ if (r.by || Math.abs(r.x - fx) > 36 || Math.abs(r.z - fz) > 36) return; isleRide(r.k, r.x, ISLE.groundAt(r.x, r.z), r.z, r.yaw, 0, RIDE_COL[r.i % RIDE_COL.length]); });
    g.players.forEach(function(p){ var k = rideOf(p), fw = k === 'pram' ? 0.95 * AV + 0.25 : 0; if (k && p.dead <= 0) isleRide(k, p.x + Math.sin(p.yaw) * fw, p.y, p.z + Math.cos(p.yaw) * fw, p.yaw, IS.wheelSpin[p.id] || 0, RIDE_COL[(p.ride >= 0 ? p.ride : p.slot) % RIDE_COL.length]); });
    IS.frogs.forEach(function(f){ if (Math.abs(f.x - fx) < 24 && Math.abs(f.z - fz) < 24) isleFrog(f); });
    (g.npcs || []).forEach(function(n){ if (Math.abs(n.x - fx) < 34 && Math.abs(n.z - fz) < 34) isleNpc(n); });
    g.players.forEach(function(p){ if (p.act && p.act.k === 'arm' && g.npcs && g.npcs[p.act.n]) isleArmTable(p, g.npcs[p.act.n]); });
    u = ghost('tree', T.x, T.z, 2.6, 7.4);
    igCube(T.x, gy + 0.7, T.z, 1, 1.4, 1, [0.45, 0.3, 0.2], 0, u);
    [[5, 0], [3.9, 1.3], [2.8, 2.6], [1.7, 3.9]].forEach(function(q, n){ igCube(T.x, gy + 1.85 + q[1], T.z, q[0], 1.3, q[0], n % 2 ? [0.08, 0.42, 0.3] : P.pine, 0, u); igCube(T.x, gy + 2.54 + q[1], T.z, q[0], 0.09, q[0], P.cap, 0, u); });
    IS.treeA = u;
    ISLE.decor().forEach(function(o, n){
      var y0, a, sc = o.s;
      if (o.t !== 'pine' || (o.x - fx) * (o.x - fx) + (o.z - fz) * (o.z - fz) > 1900) return;        /* about 44 blocks round the middle of the view */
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
      s = ISLE.GEMS[j]; if (Math.abs(s[0] - fx) > 44 || Math.abs(s[1] - fz) > 44) continue;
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
    isleScene(); IS.boxes = IB.n;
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
    gl.uniform3f(U.uFogC, P.fog[0], P.fog[1], P.fog[2]); gl.uniform3f(U.uCam, IG.eye[0], IG.eye[1], IG.eye[2]); gl.uniform2f(U.uFog, C.d + 24, C.d + 72);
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
      gl.uniformMatrix4fv(U.uVP, false, IG.VP); gl.uniform3f(U.uFogC, P.fog[0], P.fog[1], P.fog[2]); gl.uniform3f(U.uCam, IG.eye[0], IG.eye[1], IG.eye[2]); gl.uniform2f(U.uFog, C.d + 24, C.d + 72);
      gl.bindTexture(gl.TEXTURE_2D, IG.atlas.tex); gl.uniform1i(U.uTex, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, IG.quad); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      for (i = 0; i < IL.n; i++){
        o = IL.c[i * 2];
        gl.uniformMatrix4fv(U.uM, false, IL.v[i]); gl.uniform4f(U.uRect, (o % 8) / 8 + 0.002, Math.floor(o / 8) / 8 + 0.002, 0.121, 0.121); gl.uniform1f(U.uAlpha, IL.c[i * 2 + 1]); gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
    gl.disable(gl.BLEND); gl.depthMask(true);
    isleTags(); isleNpcTags(); isleEmoTags(); isleSayTags(); isleBubPlace();
  }

  /* ---------- the game on the screen ---------- */
  function isleSfx(kind, list){
    var N, t;
    if (!V.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended' && AC.resume) AC.resume();
      t = AC.currentTime;
      N = list || { hop: [[300, 540, 0.12, 'sine', 0.09]], gem: [[990, 1480, 0.09, 'triangle', 0.09], [1480, 1980, 0.12, 'triangle', 0.07, 0.07]], step: [[520, 800, 0.1, 'triangle', 0.11]], crack: [[220, 80, 0.25, 'sawtooth', 0.08]], no: [[250, 170, 0.22, 'square', 0.04]],
        flip: [[380, 980, 0.2, 'sine', 0.09]], super: [[180, 1300, 0.4, 'triangle', 0.1]], whoosh: [[600, 180, 0.18, 'sine', 0.07]], thud: [[140, 60, 0.18, 'sine', 0.12]], clap: [[2200, 900, 0.05, 'square', 0.05], [1800, 700, 0.05, 'square', 0.04, 0.04]],
        n1: [[523, 523, 0.18, 'triangle', 0.06]], n2: [[659, 659, 0.18, 'triangle', 0.06]], n3: [[784, 784, 0.18, 'triangle', 0.06]], n4: [[659, 659, 0.18, 'triangle', 0.06]],
        yes: [[660, 880, 0.1, 'triangle', 0.12], [880, 1320, 0.16, 'triangle', 0.11, 0.09]], pop: [[420, 660, 0.08, 'sine', 0.09]], bridge: [[392, 392, 0.12, 'triangle', 0.1], [523, 523, 0.12, 'triangle', 0.1, 0.12], [659, 659, 0.22, 'triangle', 0.1, 0.24]] }[kind] || [];
      N.forEach(function(n){
        var o = AC.createOscillator(), g = AC.createGain(), s = t + (n[5] || 0);
        o.type = n[3]; o.frequency.setValueAtTime(n[0], s); o.frequency.exponentialRampToValueAtTime(n[1], s + n[2]);
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(n[4], s + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s + n[2] + 0.06);
        o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + n[2] + 0.1);
      });
    } catch (e) {}
  }
  /* ---------- each character's own noises ---------- */
  /* [base pitch, wave, shout] — the shout is a list of [from, to, seconds, wave, loudness, delay] like every other sound here. */
  var VOX = {
    harry: [520, 'triangle', [[1320, 1320, 0.08, 'triangle', 0.08], [1760, 1760, 0.08, 'triangle', 0.08, 0.09], [1320, 1320, 0.08, 'triangle', 0.07, 0.18], [1760, 1760, 0.12, 'triangle', 0.07, 0.27]]],
    effie: [760, 'sine', [[1568, 2093, 0.12, 'sine', 0.08], [2093, 2637, 0.14, 'sine', 0.07, 0.1], [2637, 3136, 0.2, 'sine', 0.06, 0.22]]],
    chicken: [700, 'square', [[650, 520, 0.07, 'square', 0.05], [650, 520, 0.07, 'square', 0.05, 0.12], [900, 600, 0.22, 'square', 0.05, 0.26]]],
    frog: [220, 'sawtooth', [[180, 260, 0.12, 'sawtooth', 0.06], [200, 300, 0.18, 'sawtooth', 0.06, 0.16]]],
    cat: [600, 'sine', [[500, 900, 0.18, 'sine', 0.1], [900, 560, 0.3, 'sine', 0.09, 0.18]]],
    dog: [300, 'square', [[320, 170, 0.12, 'square', 0.07], [320, 170, 0.14, 'square', 0.07, 0.2]]],
    panda: [200, 'sawtooth', [[160, 120, 0.4, 'sawtooth', 0.06]]],
    penguin: [520, 'square', [[600, 420, 0.12, 'square', 0.05], [640, 400, 0.18, 'square', 0.05, 0.15]]],
    bunny: [1100, 'sine', [[1200, 1600, 0.08, 'sine', 0.08], [1300, 1700, 0.08, 'sine', 0.07, 0.12]]],
    fox: [800, 'triangle', [[820, 1150, 0.1, 'triangle', 0.08], [900, 1300, 0.12, 'triangle', 0.07, 0.15]]],
    pig: [280, 'sawtooth', [[300, 240, 0.14, 'sawtooth', 0.06], [310, 250, 0.16, 'sawtooth', 0.06, 0.2]]],
    lion: [140, 'sawtooth', [[150, 90, 0.7, 'sawtooth', 0.08], [300, 180, 0.6, 'square', 0.025]]],
    monkey: [600, 'sine', [[500, 520, 0.1, 'sine', 0.08], [700, 720, 0.1, 'sine', 0.08, 0.12], [900, 1300, 0.2, 'sine', 0.08, 0.24]]],
    bear: [180, 'sawtooth', [[170, 110, 0.5, 'sawtooth', 0.07]]],
    unicorn: [700, 'sine', [[900, 600, 0.5, 'sine', 0.08], [1400, 2000, 0.3, 'triangle', 0.04, 0.3]]],
    dino: [120, 'sawtooth', [[200, 70, 0.8, 'sawtooth', 0.09], [400, 140, 0.6, 'square', 0.02]]],
    capybara: [620, 'sine', [[600, 820, 0.12, 'sine', 0.07], [620, 840, 0.12, 'sine', 0.07, 0.16]]]
  };
  function voxOf(p){ var L = IS.look[p.kid] || {}; return VOX[L.skin] || VOX[p.kid] || VOX.harry; }
  function isleVoice(p, what){
    var v = voxOf(p), f = v[0], w = v[1];
    if (what === 'shout') isleSfx('', v[2]);
    else if (what === 'jump') isleSfx('', [[f * 0.8, f * 1.6, 0.13, w, 0.06]]);
    else if (what === 'land') isleSfx('', [[f * 0.5, f * 0.3, 0.12, w, 0.06], [140, 60, 0.12, 'sine', 0.08]]);
    else if (what === 'roll') isleSfx('', [[f * 1.2, f * 0.6, 0.3, w, 0.05]]);
    else if (what === 'laugh') isleSfx('', [0, 1, 2, 3].map(function(i){ return [f * (1.5 - i * 0.12), f * (1.3 - i * 0.12), 0.08, w, 0.06, i * 0.12]; }));
    else if (what === 'wow') isleSfx('', [[f * 0.8, f * 1.4, 0.2, 'sine', 0.07], [f * 1.4, f * 0.9, 0.35, 'sine', 0.06, 0.2]]);
  }
  /* ---------- the easy-going tune that plays while they walk about (our own tune, bouncy and gentle) ---------- */
  var TUNE = {
    bpm: 112,
    chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'],
    mel: 'E4 G4 C5 G4 E4 D4 C4 D4|E4 - E4 A4 G4 E4 C4 D4|F4 A4 C5 A4 G4 F4 E4 F4|G4 - B4 D5 C5 B4 A4 G4|E4 G4 C5 E5 D5 C5 G4 E4|A4 C5 A4 G4 E4 D4 C4 -|F4 G4 A4 C5 B4 A4 G4 F4|G4 A4 B4 D5 C5 - - -|' +
         'A4 - C5 - A4 G4 F4 -|B4 - D5 - B4 A4 G4 -|G4 B4 E5 B4 G4 E4 D4 E4|C4 E4 A4 - G4 - E4 -|F4 A4 C5 F5 E5 C5 A4 F4|G4 B4 D5 G5 F5 D5 B4 G4|E5 D5 C5 G4 E4 G4 C5 -|C5 - G4 - C4 - - -'
  };
  var CHORD = { C: [48, 52, 55], Am: [45, 48, 52], F: [41, 45, 48], G: [43, 47, 50], Em: [40, 43, 47] };
  function midi(n){ var m = /^([A-G])(#?)(\d)$/.exec(n), base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; return m ? 12 * (+m[3] + 1) + base[m[1]] + (m[2] ? 1 : 0) : 0; }
  function hz(m){ return 440 * Math.pow(2, (m - 69) / 12); }
  var MUS = null;
  function musicNote(f, at, len, type, vol, out){ var o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.02); g.gain.setTargetAtTime(0.0001, at + len * 0.7, len * 0.25); o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.3); }
  function musicStep(){
    var step = 60 / TUNE.bpm / 2, steps = MUS.mel.length, i, at, n, ch, bar, len, k, b;
    while (MUS.next < AC.currentTime + 0.35){
      i = MUS.i % steps; at = MUS.next; bar = Math.floor(i / 8); ch = CHORD[TUNE.chords[bar % TUNE.chords.length]]; b = i % 8;
      n = MUS.mel[i];
      if (n && n !== '-'){ for (len = 1, k = i + 1; k < steps && MUS.mel[k] === '-'; k++) len++; musicNote(hz(midi(n)), at, step * len * 0.95, 'triangle', 0.075, MUS.out); musicNote(hz(midi(n)) * 2, at, step * len * 0.6, 'sine', 0.012, MUS.out); }
      if (b % 2 === 0) musicNote(hz(ch[0] - 12 + (b % 4 === 2 ? 7 : 0)), at, step * 1.6, 'triangle', 0.11, MUS.out);          /* bass: root, then the fifth */
      if (b % 2 === 1) ch.forEach(function(m){ musicNote(hz(m + 12), at, step * 0.5, 'square', 0.009, MUS.out); });             /* soft chords on the off-beat */
      MUS.i++; MUS.next += step * (b % 2 ? 0.92 : 1.08);                                                                      /* a little swing */
    }
  }
  function isleMusic(on){
    if (MUS){ clearInterval(MUS.timer); try { MUS.out.gain.setTargetAtTime(0.0001, AC.currentTime, 0.2); } catch (e) {} MUS = null; }
    if (!on || !V.sound || still()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended' && AC.resume) AC.resume();
      MUS = { i: 0, next: AC.currentTime + 0.3, out: AC.createGain(), mel: TUNE.mel.replace(/\|/g, ' ').trim().split(/\s+/) };
      MUS.out.gain.value = 0.7; MUS.out.connect(AC.destination);
      MUS.timer = setInterval(function(){ if (!IS || IS.step !== 'play'){ isleMusic(false); return; } if (MUS) musicStep(); }, 120);
      musicStep();
    } catch (e) { MUS = null; }
  }
  /* ---------- hold your character: a ring of things to do ---------- */
  var EMOTES = [['shout', '📣', 'Shout'], ['whistle', '🎵', 'Whistle'], ['wave', '👋', 'Wave'], ['laugh', '😂', 'Laugh'], ['clap', '👏', 'Clap'], ['love', '❤️', 'Love'], ['wow', '😮', 'Wow'], ['party', '🎉', 'Party']];
  function isleEmote(slot, k){
    var p = IS && IS.g && IS.g.players[slot], E = EMOTES.filter(function(e){ return e[0] === k; })[0];
    isleWheel(-1);
    if (!p || !E || p.dead > 0) return;
    p.emo = { k: k, t: 0, icon: E[1] };
    emoteFx(p, k);
  }
  function emoteFx(p, k){
    var t = IS.t;
    if (k === 'shout') isleVoice(p, 'shout');
    else if (k === 'whistle') isleSfx('', [[1568, 1760, 0.16, 'sine', 0.06], [1760, 2093, 0.16, 'sine', 0.06, 0.2], [2093, 1568, 0.3, 'sine', 0.06, 0.4]]);
    else if (k === 'laugh') isleVoice(p, 'laugh');
    else if (k === 'clap'){ isleSfx('clap'); setTimeout(function(){ isleSfx('clap'); }, 220); setTimeout(function(){ isleSfx('clap'); }, 440); }
    else if (k === 'love'){ isleSfx('', [[523, 784, 0.3, 'sine', 0.06]]); islePuff(p.x, p.y + 1.6, p.z, 10, [1, 0.3, 0.45], 3, 0.8, 0.16); }
    else if (k === 'wow') isleVoice(p, 'wow');
    else if (k === 'party'){ isleSfx('', [[300, 900, 0.4, 'sawtooth', 0.04]]); isleConfetti(p.x, p.y + 2, p.z, 30); IS.cheer[p.id] = t + 1.4; }
    else if (k === 'wave') isleSfx('', [[700, 900, 0.1, 'sine', 0.05]]);
  }
  function isleWheel(slot, x, y){
    var el = $('isle-wheel'), r, i;
    if (!el) return;
    if (slot < 0){ el.hidden = true; IS.wheel = -1; return; }
    IS.wheel = slot; r = $('isle-cv').getBoundingClientRect();
    x = Math.max(130, Math.min(r.width - 130, x - r.left)); y = Math.max(180, Math.min(r.height - 130, y - r.top));
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.hidden = false;
    for (i = 0; i < EMOTES.length; i++) $('isle-emo-b' + i).setAttribute('data-slot', String(slot));
    isleSfx('pop');
  }
  /* Speech bubbles over heads while an emote is showing. */
  function isleEmoTags(){
    var g = IS.g, i, p, el, s;
    for (i = 0; i < g.players.length; i++){
      p = g.players[i]; el = $('isle-emo' + i); if (!el) continue;
      if (!p.emo || p.dead > 0){ if (!el.hidden) el.hidden = true; continue; }
      s = isleProj(p.x, p.y + 2.3 * AV + 0.9, p.z); if (!s){ el.hidden = true; continue; }
      if (el.textContent !== p.emo.icon) el.textContent = p.emo.icon;
      el.hidden = false; el.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px) translate(-50%,-100%) scale(' + Math.min(1, p.emo.t * 6).toFixed(2) + ')';
    }
  }
  /* ---------- bikes, scooters and prams ---------- */
  function wheel(x, y, z, r, spin, c){ igPush(); igT(x, y, z); igRX(spin); igCube(0, 0, 0, 0.06, r * 2, r * 0.8, c); igCube(0, 0, 0, 0.06, r * 0.8, r * 2, c); igCube(0, 0, 0, 0.065, r * 1.6, r * 1.6, c); igCube(0, 0, 0, 0.07, r * 0.4, r * 0.4, [0.8, 0.8, 0.85]); igPop(); }
  function isleRide(k, x, y, z, yaw, spin, col){
    igPush(); igT(x, y, z); igRY(yaw);
    if (k === 'bike'){
      wheel(0, 0.36, 0.62, 0.36, spin, [0.15, 0.15, 0.2]); wheel(0, 0.36, -0.62, 0.36, spin, [0.15, 0.15, 0.2]);
      igCube(0, 0.62, 0, 0.08, 0.08, 1.2, col); igPush(); igT(0, 0.55, -0.3); igRX(0.5); igCube(0, 0, 0, 0.08, 0.5, 0.08, col); igPop(); igPush(); igT(0, 0.6, 0.5); igRX(-0.35); igCube(0, 0.1, 0, 0.08, 0.6, 0.08, col); igPop();
      igCube(0, 0.86, -0.36, 0.2, 0.08, 0.32, [0.15, 0.15, 0.2]); igCube(0, 0.98, 0.58, 0.62, 0.07, 0.07, [0.3, 0.3, 0.35]); igCube(0, 0.36, 0, 0.12, 0.12, 0.12, [0.5, 0.5, 0.55]);
    } else if (k === 'scooter'){
      wheel(0, 0.13, 0.42, 0.13, spin, [0.15, 0.15, 0.2]); wheel(0, 0.13, -0.42, 0.13, spin, [0.15, 0.15, 0.2]);
      igCube(0, 0.2, 0, 0.3, 0.06, 0.82, col); igCube(0, 0.62, 0.46, 0.07, 0.86, 0.07, [0.75, 0.75, 0.8]); igCube(0, 1.04, 0.46, 0.56, 0.07, 0.07, col); igCube(-0.28, 1.04, 0.46, 0.08, 0.1, 0.1, [0.15, 0.15, 0.2]); igCube(0.28, 1.04, 0.46, 0.08, 0.1, 0.1, [0.15, 0.15, 0.2]);
    } else {
      [-1, 1].forEach(function(s2){ wheel(s2 * 0.3, 0.16, 0.3, 0.16, spin, [0.2, 0.2, 0.25]); wheel(s2 * 0.3, 0.16, -0.3, 0.16, spin, [0.2, 0.2, 0.25]); });
      igRound(0, 0.62, 0, 0.62, 0.42, 0.86, col); igCube(0, 0.86, 0.08, 0.5, 0.06, 0.6, [1, 0.97, 0.9]); igRound(0, 0.98, -0.22, 0.64, 0.5, 0.36, [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8]);
      igRound(0, 0.94, 0.12, 0.24, 0.22, 0.22, [0.98, 0.86, 0.74]); igCube(-0.06, 0.96, 0.235, 0.04, 0.04, 0.01, [0.12, 0.1, 0.2]); igCube(0.06, 0.96, 0.235, 0.04, 0.04, 0.01, [0.12, 0.1, 0.2]); igCube(0, 1.06, 0.12, 0.26, 0.08, 0.24, [0.6, 0.8, 1]);
      igCube(0, 0.62, -0.5, 0.08, 0.6, 0.08, [0.3, 0.3, 0.35]); igCube(0, 0.95, -0.62, 0.56, 0.07, 0.07, [0.3, 0.3, 0.35]);
    }
    igPop();
  }
  var RIDE_COL = [[0.92, 0.26, 0.26], [0.14, 0.5, 1], [1, 0.62, 0.78], [0.05, 0.65, 0.55], [1, 0.72, 0.2], [0.6, 0.4, 0.95]];
  /* ---------- red-eyed tree frogs, hiding round the trees ---------- */
  function isleFrogs(){
    var out = [], r = ISLE.lcg(41), d = ISLE.decor(), i, o, a;
    for (i = 0; i < d.length && out.length < 16; i++){ o = d[(i * 7) % d.length]; if (o.t !== 'pine' && o.t !== 'bush') continue; if (out.some(function(f){ return Math.abs(f.x - o.x) < 6 && Math.abs(f.z - o.z) < 6; })) continue; a = r() * 6.28; out.push({ x: o.x + Math.cos(a) * 1.6, z: o.z + Math.sin(a) * 1.6, hx: o.x + Math.cos(a) * 1.6, hz: o.z + Math.sin(a) * 1.6, yaw: r() * 6.28, hop: -9, h0: [0, 0], h1: [0, 0], next: 1 + r() * 4, found: false }); }
    out.forEach(function(f){ f.y = ISLE.groundAt(f.x, f.z); if (f.y < 0.3) f.y = 1; });
    return out;
  }
  function frogStep(dt){
    var t = IS.t, g = IS.g;
    IS.frogs.forEach(function(f){
      var near = null, nd = 1e9, a, d, x, z;
      g.players.forEach(function(p){ var e = Math.sqrt((p.x - f.x) * (p.x - f.x) + (p.z - f.z) * (p.z - f.z)); if (e < nd){ nd = e; near = p; } });
      if (t - f.hop < 0.4) return;
      if (near && nd < 1.3 && near.local && !f.found){ f.found = true; IS.frogN = (IS.frogN || 0) + 1; isleSfx('', VOX.frog[2]); isleToast('You found a red-eyed tree frog! 🐸 ' + IS.frogN + ' of ' + IS.frogs.length, 2.6); islePuff(f.x, f.y + 0.4, f.z, 10, [0.3, 0.9, 0.3], 2, 0.6, 0.1); }
      if ((near && nd < 3) || t > f.next){
        a = near && nd < 3 ? Math.atan2(f.x - near.x, f.z - near.z) + (Math.random() - 0.5) : Math.random() * 6.28; d = near && nd < 3 ? 1.6 : 0.8;
        x = f.x + Math.sin(a) * d; z = f.z + Math.cos(a) * d;
        if (Math.abs(x - f.hx) > 5 || Math.abs(z - f.hz) > 5){ x = f.hx; z = f.hz; }
        if (ISLE.groundAt(x, z) < 0.3 || ISLE.blockedAt(null, x, z, ISLE.groundAt(x, z))) { f.next = t + 1; return; }
        f.h0 = [f.x, f.z]; f.h1 = [x, z]; f.hop = t; f.yaw = Math.atan2(x - f.x, z - f.z); f.x = x; f.z = z; f.y = ISLE.groundAt(x, z); f.next = t + 2 + Math.random() * 5;
      }
    });
  }
  function isleFrog(f){
    var t = IS.t, u = Math.min(1, (t - f.hop) / 0.4), x = f.x, z = f.z, y = f.y, grn = [0.25, 0.82, 0.3], red = [0.95, 0.12, 0.1], blu = [0.2, 0.45, 0.95], org = [1, 0.55, 0.1];
    if (u < 1){ x = f.h0[0] + (f.h1[0] - f.h0[0]) * u; z = f.h0[1] + (f.h1[1] - f.h0[1]) * u; y = f.y + Math.sin(u * Math.PI) * 0.7; }
    igPush(); igT(x, y, z); igRY(f.yaw); igS(0.5, 0.5, 0.5);
    igRound(0, 0.28, 0, 0.56, 0.36, 0.62, grn); igCube(-0.29, 0.26, -0.02, 0.04, 0.2, 0.4, blu); igCube(0.29, 0.26, -0.02, 0.04, 0.2, 0.4, blu); igCube(-0.295, 0.24, 0, 0.03, 0.05, 0.36, [1, 0.85, 0.2]); igCube(0.295, 0.24, 0, 0.03, 0.05, 0.36, [1, 0.85, 0.2]);
    igRound(0, 0.42, 0.3, 0.5, 0.26, 0.3, grn); igCube(0, 0.33, 0.43, 0.34, 0.03, 0.04, [0.12, 0.3, 0.1]);
    [-1, 1].forEach(function(k){ igRound(k * 0.2, 0.58, 0.32, 0.2, 0.2, 0.2, red, 0.2); igCube(k * 0.2, 0.58, 0.425, 0.04, 0.14, 0.02, [0.05, 0.05, 0.05]);
      igCube(k * 0.3, 0.06, 0.3, 0.12, 0.08, 0.1, org); igCube(k * 0.32, 0.06, -0.26, 0.16, 0.08, 0.2, org); igCube(k * 0.3, 0.14, -0.18, 0.1, 0.2, 0.3, grn); });
    igPop();
  }
  function isleToast(text, ms){ var el = $('isle-toast'); if (!el) return; el.textContent = text; el.hidden = false; IS.toastT = IS.t + (ms || 2.4); }
  /* What happened in the last moment, turned into sparkles, sounds and words. */
  function isleEvents(){
    var g = IS.g, t = IS.t, T = ISLE.TREE, gy = ISLE.groundAt(T.x, T.z), ev, p, R, m, i, s, L, c, n;
    while (g.ev.length){
      ev = g.ev.shift(); p = ev.p ? ISLE.byId(g, ev.p) : null;
      if (ev.k === 'jump') isleVoice(p, 'jump');
      else if (ev.k === 'land'){ IS.land[p.id] = t; islePuff(p.x, p.y + 0.1, p.z, ev.big ? 14 : 5, [1, 1, 1], ev.big ? 2.4 : 1.2, 0, ev.big ? 0.2 : 0.14); isleVoice(p, 'land'); }
      else if (ev.k === 'trick'){
        isleSfx(ev.t === 'sup' ? 'super' : ev.t === 'roll' || ev.t === 'side' ? 'whoosh' : 'flip'); if (ev.t === 'roll') isleVoice(p, 'roll'); if (ev.t === 'flip' || ev.t === 'back') isleVoice(p, 'jump');
        if (ev.t === 'sup'){ islePuff(p.x, p.y + 0.1, p.z, 18, [1, 0.86, 0.4], 3, 1, 0.16); IS.trail[p.id] = t + 1.1; }
        else if (ev.t === 'flip' || ev.t === 'back') islePuff(p.x, p.y + 0.6, p.z, 6, [1, 1, 1], 1, 0.4, 0.12);
        else islePuff(p.x, p.y + 0.1, p.z, 7, [1, 1, 1], 0.8, 0, 0.12);
        if (p.local){ IS.tricks[p.id] = (IS.tricks[p.id] || 0) + 1; if (IS.tricks[p.id] === 1 && (ev.t === 'flip' || ev.t === 'back')) isleToast(ev.t === 'flip' ? 'A somersault! 🤸' : 'A back flip! 🤸', 1.6); if (ev.t === 'sup' && IS.tricks[p.id] < 4) isleToast('Super jump! ⚡', 1.4); }
      }
      else if (ev.k === 'act'){
        n = g.npcs[ev.n]; L = NPC_NAMES[ev.n];
        if (ev.a === 'hi5'){ IS.hi5.push({ x: (p.x + n.x) / 2, y: p.y + 2, z: (p.z + n.z) / 2, at: t + 0.35 }); isleToast('High five, ' + L.name + '! ' + L.icon, 1.8); }
        else if (ev.a === 'dance'){ IS.music = t + 4.3; isleToast('Dance time with ' + L.name + '! 💃', 2); }
        else if (ev.a === 'arm') isleToast('Arm wrestle! Tap as fast as you can! 💪', 2.2);
      }
      else if (ev.k === 'ride'){ isleSfx(ev.on ? 'yes' : 'pop'); if (ev.on && p.local){ IS.rode = (IS.rode || 0) + 1; if (IS.rode < 4) isleToast(ev.r === 'pram' ? 'Pushing the pram! 👶' : ev.r === 'bike' ? 'On the bike! 🚲 Zoom!' : 'On the scooter! 🛴', 2); } }
      else if (ev.k === 'arm'){
        L = NPC_NAMES[ev.n];
        if (ev.won){ isleSfx('yes'); jingle(false); isleConfetti(p.x, p.y + 2, p.z, 36); isleFlash(); isleToast(KIDS[p.kid].name + ' beat ' + L.name + '! 💪', 3); if (V.sound && canSay()) say('You won! You are so strong!'); }
        else { isleSfx('no'); isleToast(L.name + ' won this time. Have another go!', 3); }
      }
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
    if (name === 'p'){
      p.tx = +d.x || 0; p.ty = +d.y || 0; p.tz = +d.z || 0; p.tyaw = +d.w || 0; p.speed = +d.s || 0; p.ground = !!d.g; p.dead = d.d ? 1 : 0;
      if (ISLE.TRICK_T[d.tk]){ if (!p.trick || p.trick.k !== d.tk || p.trick.t > +d.tt + 0.3) p.trick = { k: d.tk, t: +d.tt || 0, d: +d.td || 0 }; } else p.trick = null;
      p.rideK = ISLE.RIDE_SPEED[d.rk] ? d.rk : '';
      if (d.em && (!p.emo || p.emo.k !== d.em) && +d.et < 0.5){ var E2 = EMOTES.filter(function(e){ return e[0] === d.em; })[0]; if (E2){ p.emo = { k: d.em, t: +d.et || 0, icon: E2[1] }; emoteFx(p, d.em); } }
      if (ISLE.ACT_T[d.ak]){ if (!p.act || p.act.k !== d.ak) p.act = { k: d.ak, t: +d.at || 0, n: -1, pos: +d.ap || 0 }; p.act.pos = +d.ap || 0; } else p.act = null;
    }
    else if (name === 'say' && KID_SAY[+d.i]){ kidSay(p, KID_SAY[+d.i], false); }
    else if (name === 'x' && d.to === g.players[0].id){ hi5Pair(ISLE.byId(g, d.k), g.players[0], true); }
    else if (name === 'h'){ if (d.lk) IS.look[d.k] = isleLookOf(d.k, d.lk); ISLE.merge(g, d.k, d); }
  }
  function isleTell(full){
    var g = IS.g, p = g.players[0], d;
    function r2(v){ return Math.round(v * 100) / 100; }
    if (full){ d = ISLE.share(g, p); d.lk = { col: IS.look[p.kid].col, wear: IS.look[p.kid].wear, skin: IS.look[p.kid].skin || '' }; liveCast('h', d); IS.net.h = IS.t; IS.net.dirty = false; }
    liveCast('p', { k: p.id, x: r2(p.x), y: r2(p.y), z: r2(p.z), w: r2(p.yaw), s: r2(p.speed || 0), g: p.ground ? 1 : 0, d: p.dead > 0 ? 1 : 0, tk: p.trick ? p.trick.k : '', tt: p.trick ? r2(p.trick.t) : 0, td: p.trick && p.trick.d ? p.trick.d : 0, ak: p.act ? p.act.k : '', at: p.act ? r2(p.act.t) : 0, ap: p.act ? r2(p.act.pos || 0) : 0, rk: p.ride >= 0 ? g.rides[p.ride].k : '', em: p.emo ? p.emo.k : '', et: p.emo ? r2(p.emo.t) : 0 });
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
      if (q.trick){ q.trick.t += dt; if (q.trick.t > (ISLE.TRICK_T[q.trick.k] || 1) + 0.2) q.trick = null; }
      if (q.act && q.act.n === -2){ q.act.t += dt; if (q.act.t > 1.3) q.act = null; }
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
      if (p.ctl.side && p.ctl.sx == null){ p.ctl.sx = Math.cos(b) * p.ctl.side; p.ctl.sz = -Math.sin(b) * p.ctl.side; }       /* a side step goes left or right on the screen */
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
    g.players.forEach(function(q){ if (q.emo){ q.emo.t += dt; if (q.emo.t > 2.4) q.emo = null; } IS.wheelSpin[q.id] = (IS.wheelSpin[q.id] || 0) + (q.speed || 0) * dt * 2.6; });
    frogStep(dt);
    IS.hi5 = IS.hi5.filter(function(f){ if (t < f.at) return true; isleSfx('clap'); islePuff(f.x, f.y, f.z, 16, [1, 0.86, 0.3], 3, 1, 0.14); isleConfetti(f.x, f.y, f.z, 10); return false; });
    if (IS.music > t && t - (IS.noteT || 0) > 0.45){ IS.noteT = t; g.players.forEach(function(q){ if (q.act && q.act.k === 'dance'){ IS.parts.push({ x: q.x + (Math.random() - 0.5), y: q.y + 2.2, z: q.z + (Math.random() - 0.5), vx: (Math.random() - 0.5), vy: 3.5, vz: 0, life: 1.2, max: 1.2, s: 0.18, c: CONF[Math.floor(Math.random() * CONF.length)], glow: 0.8 }); isleSfx(['n1', 'n2', 'n3', 'n4'][Math.floor(t * 2.2) % 4]); } }); }
    g.players.forEach(function(q){ if ((IS.trail[q.id] || 0) > t && !q.ground) IS.parts.push({ x: q.x, y: q.y + 0.6, z: q.z, vx: 0, vy: 0.5, vz: 0, life: 0.5, max: 0.5, s: 0.16, c: [1, 0.86, 0.4], glow: 1 }); });
    if (t - (IS.mapT || 0) > 0.15){ IS.mapT = t; isleMap(); }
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
  /* ---------- saying hello: high fives, arm wrestling and dancing ---------- */
  var NPC_NAMES = BOTS.map(function(b){ return { name: b.name, icon: b.icon }; });
  function isleOther(p){ var g = IS.g, i, o; for (i = 0; i < g.players.length; i++){ o = g.players[i]; if (o !== p && o.dead <= 0 && Math.sqrt((o.x - p.x) * (o.x - p.x) + (o.z - p.z) * (o.z - p.z)) < 2.6) return o; } return null; }
  function hi5Pair(a, b, heard){
    if (!a || !b) return;
    [a, b].forEach(function(q){ if (!q.act){ q.act = { k: 'hi5', t: 0, n: -2, pos: 0 }; if (q.local){ q.vx = q.vz = 0; } } });
    a.yaw = Math.atan2(b.x - a.x, b.z - a.z); b.yaw = Math.atan2(a.x - b.x, a.z - b.z);
    IS.hi5.push({ x: (a.x + b.x) / 2, y: Math.max(a.y, b.y) + 1.8, z: (a.z + b.z) / 2, at: IS.t + 0.35 });
    isleToast(heard ? KIDS[a.kid].name + ' gave you a high five! ✋' : 'High five! ✋', 1.8);
    if (!heard && IS.net.on && !b.local) liveCast('x', { k: a.id, to: b.id, a: 'hi5' });
  }
  function isleDo(slot, kind){
    var g = IS && IS.g, p = g && g.players[slot], n, o;
    if (!p || !p.local || IS.step !== 'play') return;
    if (kind === 'pal'){ o = isleOther(p); if (o) hi5Pair(p, o, false); return; }
    n = ISLE.meet(g, p); if (n) ISLE.startAct(g, p, n, kind);
  }
  function isleArm(){
    var g = IS && IS.g, i, p;
    if (!g) return;
    for (i = 0; i < g.players.length; i++){ p = g.players[i]; if (p.local && p.act && p.act.k === 'arm' && !p.act.done && ISLE.armTap(g, p)){ if (Math.random() < 0.5) isleSfx('pop'); return; } }
  }
  /* ---------- talking: the friends chat in their own voices, and the children can talk to them and to each other ---------- */
  var BOT_TALK = {
    tilly: { greet: ['Hiya {name}! I’m Turbo Tilly, the fastest rocket on the whole island!', 'Whoosh! Hello {name}! Did you see how fast I just went?'], like: 'Going super fast! Have you tried the super jump? It’s just like blasting off!' },
    sevens: { greet: ['Ahoy there, {name}! Captain Sevens at your service!', 'Ahoy {name}! Have you seen any treasure today?'], like: 'Sevens, of course! Seven seas, seven days in a week, and seven colours in the rainbow!' },
    counts: { greet: ['Good day to you, {name}! Sir Counts-a-Lot, at your service. One, two, three, hello!', 'Ah, {name}! I was just counting the trees. I got to a very big number!'], like: 'Counting things! I counted every snowflake this morning. Well, nearly every one.' },
    wobble: { greet: ['Hoo hoo! Hello {name}. Professor Wobble here. Have you learned something new today?', 'Hoo! Why hello {name}. Lovely weather for thinking, isn’t it?'], like: 'Books! And owls. And owls reading books. Hoo hoo!' },
    betty: { greet: ['Beep boop! Hello {name}! Betty is very happy to see you!', 'Beep! Friend detected! Hello {name}!'], like: 'Beep! I like adding things up. And dancing! Beep boop boop!' },
    fizzy: { greet: ['Pop! Fizz! Hi {name}, I’m Fizzy Fives!', 'Fizz fizz! Hello {name}! Five, ten, fifteen, hello!'], like: 'Counting in fives! Five, ten, fifteen, twenty! It makes me all fizzy!' },
    dizzy: { greet: ['Whoa! Hello {name}! I’m Dizzy Divider. Is everything spinning, or is it just me?', 'Hello {name}! Round and round I go!'], like: 'Sharing things out fairly! One for you, one for me, one for you, one for me!' },
    sprocket: { greet: ['Yaaawn. Oh! Hello {name}. Sleepy Sprocket here.', 'Mmm? Oh, hello {name}. I was just having a little nap.'], like: 'Naps. Long, cosy naps. And warm blankets. Zzz.' }
  };
  var HELLO_BACK = ['Hello {name}! You’re a brilliant {what}!', 'Hello again, {name}! It’s lovely to see you!', 'Hi {name}! Shall we play together?', 'Hello hello! You make me smile, {name}!'];
  var PRAISE = ['Yes! Brilliant, {name}!', 'That’s right! You’re so clever!', 'Wow! Spot on, {name}!', 'Correct! High five for that one!'];
  var KID_SAY = ['Hi! 👋', 'Follow me!', 'Let’s race!', 'Help me!', 'Well done!', 'Look at me!', 'You’re my best friend!', 'Over here!'];
  function speakAs(text, who, done){ var clean = text.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '').trim(); if (V.sound && clean) say(clean, who, done); else if (done) setTimeout(done, 700 + text.length * 55); }
  function voiceOf(p){ var L = IS.look[p.kid] || {}; return L.skin || p.kid; }
  function whatOf(p){ var L = IS.look[p.kid] || {}; return L.skin ? ANIMALS[L.skin].name.toLowerCase() : p.kid === 'harry' ? 'reindeer' : 'snow fairy'; }
  function kidSay(p, text, send, done){
    p.said = { text: text, t: IS.t };
    speakAs(text, voiceOf(p), done);
    if (send && IS.net.on) liveCast('say', { k: p.id, i: KID_SAY.indexOf(text) });
  }
  function npcLine(n, text, then){
    var C = IS.chat;
    if (!C || C.n !== n) return;
    C.line = text; C.busy = true; IS.g.npcs[n].talk = IS.t + 0.7 + text.length * 0.06;
    speakAs(text, BOTS[n].id, function(){ if (IS && IS.chat === C){ C.busy = false; if (then) then(); } });
  }
  function fill(s, p){ return s.replace(/\{name\}/g, KIDS[p.kid].name).replace(/\{what\}/g, whatOf(p)); }
  function startChat(n, slot){
    var p = IS.g.players[slot], T = BOT_TALK[BOTS[n].id], again = (IS.met[n] || -99) > IS.t - 60;
    IS.chat = { n: n, slot: slot, line: '', busy: false, step: 'menu', q: null, opts: null };
    IS.met[n] = IS.t;
    npcLine(n, again ? fill('Hi again, {name}!', p) : fill(T.greet[Math.floor(Math.random() * T.greet.length)], p));
  }
  function isleChat(slot, v){
    var C = IS && IS.chat, g = IS && IS.g, p = g && g.players[slot], n, T, j;
    if (!p || !p.local) return;
    if (/^say\d$/.test(v)){ kidSay(p, KID_SAY[+v.slice(3)], true); return; }
    if (!C || C.busy) return;
    n = C.n; T = BOT_TALK[BOTS[n].id]; C.busy = true; C.line = C.step === 'quiz' ? C.line : '';      /* wait while the child speaks and the friend answers */
    if (v === 'hello') kidSay(p, 'Hello!', false, function(){ npcLine(n, fill(HELLO_BACK[Math.floor(Math.random() * HELLO_BACK.length)], p)); });
    else if (v === 'like') kidSay(p, 'What do you like best?', false, function(){ npcLine(n, T.like); });
    else if (v === 'joke'){ j = JOKES[Math.floor(Math.random() * JOKES.length)]; kidSay(p, 'Tell me a joke!', false, function(){ npcLine(n, j[0], function(){ setTimeout(function(){ npcLine(n, j[1], function(){ isleVoice(p, 'laugh'); }); }, 700); }); }); }
    else if (v === 'sum'){
      kidSay(p, 'Ask me a sum!', false, function(){
        var q = ISLE.nextQ(g, p), o = ISLE.three(q, Math.random);
        if (!IS.chat || IS.chat.n !== n) return;
        IS.chat.step = 'quiz'; IS.chat.q = q; IS.chat.opts = o;
        npcLine(n, 'Here’s one for you. ' + (q.say || q.show));
      });
    }
    else if (/^a\d$/.test(v) && C.step === 'quiz'){
      j = C.opts[+v.slice(1)]; C.step = 'menu';
      kidSay(p, String(j), false, function(){
        if (String(j) === String(C.q.num)){ isleSfx('yes'); isleConfetti(p.x, p.y + 2, p.z, 24); IS.cheer[p.id] = IS.t + 1; npcLine(n, fill(PRAISE[Math.floor(Math.random() * PRAISE.length)], p)); g.npcs[n].act = { k: 'cheer', t: 0 }; }
        else { isleSfx('no'); npcLine(n, 'Not quite! It’s ' + (C.q.fix || C.q.num) + '. Want another one?'); }
      });
    }
  }
  /* What the speech bubble over a friend (or the other child, or a bike) shows, and the box at the bottom for arm wrestling and getting off. */
  function isleMeetCard(){
    var g = IS.g, el = $('isle-meet'), bub = $('isle-bub'), i, p, n, o, A, sig, who = null, tgt = null, rr, s, w, hgt;
    if (!el || !bub) return;
    for (i = 0; i < g.players.length && !who; i++){
      p = g.players[i]; if (!p.local || p.dead > 0) continue;
      A = p.act;
      if (A && A.k === 'arm' && !A.done){ who = { p: p, i: i, arm: true, n: A.n }; break; }
      if (p.ride >= 0){ who = { p: p, i: i, off: g.rides[p.ride].k }; break; }
      if (A || p.task) continue;
      n = ISLE.meet(g, p); o = isleOther(p); rr = ISLE.rideNear(g, p);
      if (n) tgt = { p: p, i: i, n: n.i, x: n.x, y: n.y + 2.15, z: n.z };
      else if (o) tgt = { p: p, i: i, o: o, x: o.x, y: o.y + 2.2 * AV + 0.4, z: o.z };
      else if (rr) tgt = { p: p, i: i, r: rr, x: rr.x, y: ISLE.groundAt(rr.x, rr.z) + 1.4, z: rr.z };
      if (tgt) break;
    }
    /* the box at the bottom */
    sig = who ? [who.i, who.off || '', who.arm ? (who.p.act.t < 0.8 ? 'r' : 'g') : ''].join('|') : '';
    paint(el, sig, function(){
      if (!who) return [];
      if (who.off) return [h('div', { class: 'imb' }, h('button', { type: 'button', id: 'isle-ride-off', 'data-act': 'isle-ride', 'data-slot': String(who.i), 'data-v': 'off', text: '🛑 Get off the ' + who.off }))];
      return [h('p', { class: 'imt', text: '💪 ' + NPC_NAMES[who.n].name }), h('div', { class: 'iarmbar' }, h('i', { id: 'isle-armpos' }), h('b')),
        h('button', { class: 'iarmgo', type: 'button', id: 'isle-armtap', 'data-act': 'isle-arm', text: who.p.act.t < 0.8 ? 'Ready…' : 'TAP! TAP! TAP!' })];
    });
    el.hidden = !who;
    if (who && who.arm){ A = $('isle-armpos'); if (A) A.style.left = ((who.p.act.pos + 1) * 50).toFixed(1) + '%'; }
    /* the speech bubble */
    if (who) tgt = null;
    if (!tgt || tgt.n == null){ if (IS.chat) IS.chat = null; }
    else if (!IS.chat || IS.chat.n !== tgt.n) startChat(tgt.n, tgt.i);
    var C = IS.chat;
    sig = !tgt ? '' : tgt.n != null ? ['n', tgt.n, tgt.i, C.line, C.step, C.busy ? 1 : 0].join('|') : tgt.o ? ['o', tgt.o.id, tgt.i].join('|') : ['r', tgt.r.i, tgt.i].join('|');
    paint(bub, sig, function(){
      var L2, sl = String(tgt && tgt.i);
      if (!tgt) return [];
      if (tgt.r) return [h('button', { type: 'button', class: 'ibb big', id: 'isle-ride-on', 'data-act': 'isle-ride', 'data-slot': sl, 'data-v': 'on', text: tgt.r.k === 'bike' ? '🚲 Ride the bike' : tgt.r.k === 'scooter' ? '🛴 Ride the scooter' : '👶 Push the pram' })];
      if (tgt.o) return [h('p', { class: 'ibn', text: '👋 ' + KIDS[tgt.o.kid].name }), h('div', { class: 'ibr' }, h('button', { type: 'button', class: 'ibb', id: 'isle-do-pal', 'data-act': 'isle-do', 'data-slot': sl, 'data-v': 'pal', text: '✋ High five' }),
        KID_SAY.map(function(t2, k){ return h('button', { type: 'button', class: 'ibb', id: 'isle-say-b' + k, 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': 'say' + k, text: t2 }); }))];
      L2 = NPC_NAMES[tgt.n];
      return [h('p', { class: 'ibn', text: L2.icon + ' ' + L2.name }), C.line ? h('p', { class: 'ibl', id: 'isle-bub-line', text: C.line }) : null,
        C.step === 'quiz' ? h('div', { class: 'ibr' }, C.opts.map(function(v, k){ return h('button', { type: 'button', class: 'ibb ans', id: 'isle-chat-a' + k, 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': 'a' + k, disabled: C.busy, text: String(v) }); }))
          : [h('div', { class: 'ibr' }, [['hello', '👋 Hello!'], ['joke', '😂 Tell me a joke'], ['sum', '🔢 Ask me a sum'], ['like', '❓ What do you like?']].map(function(q){ return h('button', { type: 'button', class: 'ibb', id: 'isle-chat-' + q[0], 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': q[0], disabled: C.busy, text: q[1] }); })),
            h('div', { class: 'ibr' }, [['hi5', '✋ High five'], ['arm', '💪 Arm wrestle'], ['dance', '💃 Dance']].map(function(q){ return h('button', { type: 'button', class: 'ibb act', id: 'isle-do-' + q[0], 'data-act': 'isle-do', 'data-slot': sl, 'data-v': q[0], text: q[1] }); }))]];
    });
    bub.hidden = !tgt; IS.bubAt = tgt;
  }
  /* Keeps the speech bubble over the head it belongs to; runs after each picture is drawn. */
  function isleBubPlace(){
    var bub = $('isle-bub'), T = IS.bubAt, s, w, hgt;
    if (!bub || !T || bub.hidden || !IG.cw) return;
    if (T.n != null){ var n = IS.g.npcs[T.n]; T.x = n.x; T.y = n.y + 2.15; T.z = n.z; } else if (T.o){ T.x = T.o.x; T.y = T.o.y + 2.2 * AV + 0.4; T.z = T.o.z; }
    s = isleProj(T.x, T.y, T.z); if (!s) return;
    w = bub.offsetWidth || 300; hgt = bub.offsetHeight || 150;
    s[0] = Math.max(w / 2 + 8, Math.min(IG.cw - w / 2 - 8, s[0])); s[1] = Math.max(hgt + 70, Math.min(IG.ch - 20, s[1]));
    bub.style.transform = 'translate(' + s[0].toFixed(0) + 'px,' + s[1].toFixed(0) + 'px) translate(-50%,-100%)';
  }
  /* The children's own words, in a bubble over their heads for a few seconds. */
  function isleSayTags(){
    var g = IS.g, i, p, el, s;
    for (i = 0; i < g.players.length; i++){
      p = g.players[i]; el = $('isle-said' + i); if (!el) continue;
      if (!p.said || IS.t - p.said.t > 3.5 || p.dead > 0){ if (!el.hidden) el.hidden = true; continue; }
      s = isleProj(p.x, p.y + 2.3 * AV + 0.35, p.z); if (!s){ el.hidden = true; continue; }
      if (el.textContent !== p.said.text) el.textContent = p.said.text;
      el.hidden = false; el.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px) translate(-50%,-100%)';
    }
  }
  function isleMeetCardOld(){
    var g = IS.g, el = $('isle-meet'), i, p, n, o, A, sig = '', who = null;
    if (!el) return;
    for (i = 0; i < g.players.length && !who; i++){
      p = g.players[i]; if (!p.local || p.dead > 0) continue;
      A = p.act;
      if (A && A.k === 'arm' && !A.done){ who = { p: p, i: i, arm: true, n: A.n }; break; }
      if (p.ride >= 0){ who = { p: p, i: i, n: -1, off: g.rides[p.ride].k }; break; }
      if (A || p.task) continue;
      n = ISLE.meet(g, p); o = isleOther(p); var rr = ISLE.rideNear(g, p);
      if (n || o || rr) who = { p: p, i: i, n: n ? n.i : -1, o: o, r: rr };
    }
    sig = who ? [who.i, who.n, who.off || '', who.r ? who.r.i : '', who.arm ? 'arm' : '', who.o ? who.o.id : '', who.arm ? (who.p.act.t < 0.8 ? 'r' : 'g') : ''].join('|') : '';
    paint(el, sig, function(){
      var L2;
      if (!who) return [];
      L2 = who.n >= 0 ? NPC_NAMES[who.n] : null;
      if (who.off) return [h('div', { class: 'imb' }, h('button', { type: 'button', id: 'isle-ride-off', 'data-act': 'isle-ride', 'data-slot': String(who.i), 'data-v': 'off', text: '🛑 Get off the ' + who.off }))];
      var RT = who.r ? (who.r.k === 'bike' ? '🚲 Ride the bike' : who.r.k === 'scooter' ? '🛴 Ride the scooter' : '👶 Push the pram') : '';
      if (who.arm) return [h('p', { class: 'imt', text: '💪 ' + L2.name }), h('div', { class: 'iarmbar' }, h('i', { id: 'isle-armpos' }), h('b')),
        h('button', { class: 'iarmgo', type: 'button', id: 'isle-armtap', 'data-act': 'isle-arm', text: who.p.act.t < 0.8 ? 'Ready…' : 'TAP! TAP! TAP!' })];
      return [(L2 || who.o) ? h('p', { class: 'imt', text: L2 ? L2.icon + ' ' + L2.name : '👋 ' + KIDS[who.o.kid].name }) : null,
        h('div', { class: 'imb' },
          who.r ? h('button', { type: 'button', id: 'isle-ride-on', 'data-act': 'isle-ride', 'data-slot': String(who.i), 'data-v': 'on', text: RT }) : null,
          who.o ? h('button', { type: 'button', id: 'isle-do-pal', 'data-act': 'isle-do', 'data-slot': String(who.i), 'data-v': 'pal', text: '✋ High five ' + KIDS[who.o.kid].name }) : null,
          L2 ? [h('button', { type: 'button', id: 'isle-do-hi5', 'data-act': 'isle-do', 'data-slot': String(who.i), 'data-v': 'hi5', text: '✋ High five' }),
            h('button', { type: 'button', id: 'isle-do-arm', 'data-act': 'isle-do', 'data-slot': String(who.i), 'data-v': 'arm', text: '💪 Arm wrestle' }),
            h('button', { type: 'button', id: 'isle-do-dance', 'data-act': 'isle-do', 'data-slot': String(who.i), 'data-v': 'dance', text: '💃 Dance' })] : null)];
    });
    el.hidden = !who;
    if (who && who.arm){ A = $('isle-armpos'); if (A) A.style.left = ((who.p.act.pos + 1) * 50).toFixed(1) + '%'; }
  }
  /* The little map in the corner: the land, the blue lights still to do, the friends, and where everybody is. */
  function isleMap(){
    var cv = $('isle-map'), c, g = IS.g, W2, H2, sx, sz, i, H, P = IS.pal, col;
    if (!cv || !cv.getContext) return;
    c = cv.getContext('2d'); W2 = cv.width; H2 = cv.height; sx = W2 / (ISLE.GW * 2); sz = H2 / (ISLE.GH * 2);
    if (!IS.mapImg){
      IS.mapImg = document.createElement('canvas'); IS.mapImg.width = W2; IS.mapImg.height = H2;
      H = ISLE.heights(); var m = IS.mapImg.getContext('2d'), j;
      for (j = 0; j < ISLE.GH; j++) for (i = 0; i < ISLE.GW; i++){
        var hh = H[j * ISLE.GW + i]; col = hh < 0 ? P.sea : hh < 0.5 ? P.shore : hh >= 2 ? P.hill : P.top;
        m.fillStyle = 'rgb(' + Math.round(col[0] * 255) + ',' + Math.round(col[1] * 255) + ',' + Math.round(col[2] * 255) + ')';
        m.fillRect(Math.floor(i * 2 * sx), Math.floor(j * 2 * sz), Math.ceil(2 * sx) + 1, Math.ceil(2 * sz) + 1);
      }
    }
    function X(x){ return (x - ISLE.X0) * sx; } function Z(z){ return (z - ISLE.Z0) * sz; }
    function dot(x, z, r, fill, line){ c.beginPath(); c.arc(X(x), Z(z), r, 0, 6.2832); c.fillStyle = fill; c.fill(); if (line){ c.lineWidth = 1.5; c.strokeStyle = line; c.stroke(); } }
    c.clearRect(0, 0, W2, H2); c.drawImage(IS.mapImg, 0, 0);
    g.rings.forEach(function(R){ if (g.players.some(function(q){ return q.local && !ISLE.has(g, q, R.id); })) dot(R.x, R.z, 3, '#2348FF'); });
    dot(ISLE.TREE.x, ISLE.TREE.z, 3.2, '#FFC83D', '#7a5a00');
    (g.npcs || []).forEach(function(n){ dot(n.x, n.z, 2.2, '#E85D75'); });
    g.players.forEach(function(q){ dot(q.x, q.z, 4.2, IHEX[q.kid], '#fff'); });
    if (IS.cam){ var yw = IS.yaw || 0, cx2 = X(IS.cam.x), cz2 = Z(IS.cam.z); c.beginPath(); c.moveTo(cx2, cz2); c.arc(cx2, cz2, 16, -Math.PI / 2 - yw - 0.45 + Math.PI, -Math.PI / 2 - yw + 0.45 + Math.PI); c.closePath(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); }
  }
  /* Names over the friends' heads, when they are near enough to see. */
  function isleNpcTags(){
    var g = IS.g, i, n, s, el, d;
    for (i = 0; i < (g.npcs || []).length; i++){
      n = g.npcs[i]; el = $('isle-ntag' + i); if (!el) continue;
      d = Math.max(Math.abs(n.x - IG.fx), Math.abs(n.z - IG.fz));
      s = d < 26 ? isleProj(n.x, n.y + 2.2, n.z) : null;
      if (!s || s[0] < 0 || s[0] > IG.cw || s[1] < 60 || s[1] > IG.ch){ if (el.style.opacity !== '0') el.style.opacity = '0'; continue; }
      el.style.opacity = '1'; el.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px) translate(-50%,-100%)';
    }
  }
  function isleHud(){
    var g = IS.g, t = IS.t, el, i, p, o, sig, said;
    paint($('isle-stars'), g.got + '|' + g.need + '|' + g.players.map(function(q){ return q.stars; }).join(',') + '|' + g.gemN + '|' + IS.frogN, function(){
      return [icon('star'), h('b', { id: 'isle-got', text: g.got }), h('span', { text: 'of ' + g.need }),
        g.players.length > 1 ? g.players.map(function(q){ return h('span', { class: 'iwho2', 'data-kid': q.kid }, h('i'), KIDS[q.kid].name + ' ' + q.stars); }) : null,
        h('span', { class: 'igem', id: 'isle-gems' }, h('i'), g.gemN + (g.gemN === 1 ? ' gem' : ' gems')), IS.frogN ? h('span', { id: 'isle-frogs', text: '🐸 ' + IS.frogN }) : null];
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
    isleMeetCard();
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
      s = p.dead > 0 ? null : isleProj(p.x, p.y + 2.3 * AV + 0.25, p.z);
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
    var t = ev.target, b, i, r, pd, x = ev.clientX, y = ev.clientY, zone, p;
    if (!IS || IS.step !== 'play' || !t || !t.closest) return;
    if (t.closest('[data-act]')) return;
    b = t.closest('.ijump');
    if (b){ i = +b.getAttribute('data-slot'); if (IS.g.players[i]) IS.g.players[i].ctl.jump = true; ev.preventDefault(); return; }
    b = t.closest('.imove');
    if (b){
      i = +b.getAttribute('data-slot'); p = IS.g.players[i];
      if (p && b.getAttribute('data-move') === 'sup') p.ctl.sup = true;
      else if (p) IS.mv = { pid: ev.pointerId == null ? 'm' : ev.pointerId, x: x, slot: i };         /* roll on letting go; a swipe across it is a side step */
      ev.preventDefault(); return;
    }
    if (IS.wheel >= 0 && !t.closest('#isle-wheel')){ isleWheel(-1); ev.preventDefault(); return; }
    for (i = 0; i < IS.g.players.length; i++){                     /* a finger on your own character: hold it for the ring of things to do */
      p = IS.g.players[i]; if (!p.local || p.dead > 0) continue;
      r = isleProj(p.x, p.y + 0.9 * AV, p.z); zone = $('isle-cv').getBoundingClientRect();
      if (r && Math.abs(r[0] + zone.left - x) < 46 && Math.abs(r[1] + zone.top - y) < 62){
        IS.press = { pid: ev.pointerId == null ? 'm' : ev.pointerId, x: x, y: y, slot: i, at: Date.now() };
        (function(pr){ setTimeout(function(){ if (IS && IS.press === pr){ IS.press = null; isleWheel(pr.slot, pr.x, pr.y); } }, 420); })(IS.press);
        ev.preventDefault(); return;
      }
    }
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
    if (IS.press && IS.press.pid === id && Math.abs(ev.clientX - IS.press.x) + Math.abs(ev.clientY - IS.press.y) > 14){ IS.press = null; IS.drag = { pid: id, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t0: 0 }; L = IS.drag; }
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
    if (IS.press && IS.press.pid === id){ IS.press = null; return; }
    if (IS.mv && IS.mv.pid === id){ L = IS.mv; IS.mv = null; b = IS.g.players[L.slot]; if (b){ k = ev.clientX - L.x; if (Math.abs(k) > 26) b.ctl.side = k > 0 ? 1 : -1; else b.ctl.roll = true; } return; }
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
    if (k === 'q' || k === 'e'){ if (down && !ev.repeat) g.players[0].ctl.side = k === 'q' ? -1 : 1; return true; }
    if (k === 'r'){ if (down && !ev.repeat) g.players[0].ctl.roll = true; return true; }
    if (k === 'f'){ if (down && !ev.repeat) g.players[0].ctl.sup = true; return true; }
    if (k === 'h' || k === 'j' || k === 'k'){ if (down && !ev.repeat) isleDo(0, k === 'h' ? 'hi5' : k === 'j' ? 'arm' : 'dance'); return true; }
    if (k === 'x'){ if (down) isleArm(); return true; }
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
    isleMusic(false);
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
      net: { on: false, p: 0, h: -9, dirty: false }, streak: {}, trail: {}, wheelSpin: {}, chat: null, met: {}, wheel: -1, press: null, frogs: isleFrogs(), frogN: 0, rode: 0, tricks: {}, hi5: [], music: 0, noteT: 0, mapT: 0, mapImg: null, prints: [], printT: {}, printSide: {}, sparkT: 0, fade: {}, treeA: 1, ddt: 0, api: { step: isleStep, draw: isleDraw, proj: isleProj, isle: ISLE }, parts: [], fly: [], balls: [], lights: [], bulbs: bulbs, cheer: {}, land: {}, miss: {}, said: {}, aim: {}, toastT: 0, padT: 0, padSay: 0, bridgeT: 0, topOn: 0, fire: 0, fired: false, nextFire: 0, endAt: 0,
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
      h('canvas', { class: 'imap', id: 'isle-map', width: 132, height: 136, 'aria-hidden': 'true' }),
      h('div', { class: 'itags', id: 'isle-ntags', 'aria-hidden': 'true' }, NPC_NAMES.map(function(L2, i){ return h('span', { class: 'itag ntag', id: 'isle-ntag' + i, style: { opacity: '0' } }, L2.icon + ' ' + L2.name); })),
      h('div', { class: 'itags', id: 'isle-emos', 'aria-hidden': 'true' }, who.concat(['x']).map(function(k, i){ return h('span', { class: 'iemo', id: 'isle-emo' + i, hidden: true }); })),
      h('div', { class: 'iwheel', id: 'isle-wheel', role: 'group', 'aria-label': 'Do something', hidden: true }, EMOTES.map(function(e, i){ var a = i / EMOTES.length * 6.2832 - Math.PI / 2; return h('button', { type: 'button', class: 'iwb', id: 'isle-emo-b' + i, 'data-act': 'isle-emo', 'data-v': e[0], 'data-slot': '0', style: { transform: 'translate(' + Math.round(Math.cos(a) * 108) + 'px,' + Math.round(Math.sin(a) * 108) + 'px)' } }, h('span', { text: e[1] }), h('small', { text: e[2] })); })),
      h('div', { class: 'itags', id: 'isle-saids', 'aria-hidden': 'true' }, who.concat(['x']).map(function(k, i){ return h('span', { class: 'isaid', id: 'isle-said' + i, hidden: true }); })),
      h('div', { class: 'ibub', id: 'isle-bub', role: 'group', 'aria-label': 'Talk', hidden: true }),
      h('div', { class: 'imeet', id: 'isle-meet', role: 'group', 'aria-label': 'Say hello', hidden: true }),
      who.map(function(k, i){
        var side = two ? (i ? 'r' : 'l') : 'l';
        return [h('div', { class: 'istick', id: 'isle-stick' + i, 'data-kid': k, 'data-side': side, 'data-float': two ? null : '1', 'aria-hidden': 'true' }, h('i', { id: 'isle-knob' + i })),
          h('button', { class: 'ijump', type: 'button', id: 'isle-jump' + i, 'data-kid': k, 'data-slot': i, 'data-side': two ? side : 'r', 'data-two': two ? '1' : '0', 'aria-label': KIDS[k].name + ': jump' }, h('span', { 'aria-hidden': 'true', text: 'Jump' })),
          two ? null : h('button', { class: 'imove', type: 'button', id: 'isle-roll' + i, 'data-slot': i, 'data-move': 'roll', 'aria-label': 'Roll. Swipe across it to side step' }, h('span', { 'aria-hidden': 'true', text: '🌀' }), h('small', { text: 'Roll' })),
          two ? null : h('button', { class: 'imove', type: 'button', id: 'isle-sup' + i, 'data-slot': i, 'data-move': 'sup', 'aria-label': 'Super jump' }, h('span', { 'aria-hidden': 'true', text: '⚡' }), h('small', { text: 'Super' }))];
      }))]);
    IG = isleGL(cv);
    if (!IG){ isleClose(); toast('This screen cannot show Star Island. Try a newer iPad or browser.'); return; }
    root._w = IS;
    IS.net.on = !!(API && NET.code && who.length === 1 && liveOpen(isleHear));       /* in the app, one child on this iPad: look for the other iPad */
    isleHud();
    isleDraw();
    IS.raf = window.requestAnimationFrame(isleLoop);
    isleMusic(true);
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
          IS.who.map(function(k){
            var cur = (V.isleSkin || {})[k] || '';
            return [h('p', { class: 'ilab', text: (IS.who.length > 1 ? KIDS[k].name + ' plays as' : 'Play as') }),
              h('div', { class: 'iskins', role: 'group', 'aria-label': KIDS[k].name + ' plays as' },
                h('button', { type: 'button', class: 'iskin', id: 'isle-skin-' + k + '-me', 'data-act': 'isle-skin', 'data-k': k, 'data-v': '', 'aria-pressed': String(!cur) }, h('span', { text: k === 'harry' ? '🦌' : '🧚' }), h('small', { text: k === 'harry' ? 'Rocket' : 'Twinkle' })),
                ANIMAL_ORDER.map(function(id){ return h('button', { type: 'button', class: 'iskin', id: 'isle-skin-' + k + '-' + id, 'data-act': 'isle-skin', 'data-k': k, 'data-v': id, 'aria-pressed': String(cur === id) }, h('span', { text: ANIMALS[id].icon }), h('small', { text: ANIMALS[id].name })); }))];
          }),
          (API && NET.code) ? h('p', { class: 'ilab2', id: 'isle-two-ipads', text: 'Two iPads? Each pick your own name and tap Go. You will see each other on the island.' }) : null,
          h('ul', { class: 'ihow' }, h('li', { text: 'Push the round stick to walk.' }), h('li', { text: 'Tap Jump to jump. Tap it again in the air to flip!' }), h('li', { text: '⚡ is a super jump. 🌀 rolls. Swipe across 🌀 to side step.' }), h('li', { text: 'Find the friends from the league and say hello.' }), h('li', { text: 'Hold your character to shout, wave or whistle. Ride the bikes and scooters!' }), h('li', { text: 'Can you find all the red-eyed tree frogs? 🐸' })),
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
