  /* ================= Star Island: the drawing, the controls and the screens ================= */
  /* A small 3D drawing kit of its own, so the page needs nothing from outside: boxes with a sun, soft shadows and mist.
     Everything on the island is made of boxes. The numbers and letters are painted onto one sheet and stuck on as labels. */
  var IS = null, IG = null;
  var IMC = new Float32Array(16), IMS = [], IMP = 0;
  var IB = { n: 0, max: 2400, m: new Float32Array(38400), c: new Float32Array(14400), k: new Uint8Array(2400), v: null };      /* this frame's boxes: where, then colour, glow, see-through and shadow */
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
  function igBox(c, glow, alpha, flat){ igPrim(0, c, glow, alpha, flat); }
  /* kind: 0 box, 1 smooth ball, 2 smooth cylinder, 3 cone, 4 rock (a faceted ball) */
  function igPrim(kind, c, glow, alpha, flat){
    var o;
    if (IB.n >= IB.max) return;
    IB.k[IB.n] = kind;
    IB.m.set(IMC, IB.n * 16); o = IB.n * 6;
    IB.c[o] = c[0]; IB.c[o + 1] = c[1]; IB.c[o + 2] = c[2]; IB.c[o + 3] = glow || 0; IB.c[o + 4] = alpha == null ? 1 : alpha; IB.c[o + 5] = flat ? 0 : 1;
    IB.n++;
  }
  function igSph(x, y, z, sx, sy, sz, c, glow, alpha){ igPush(); igT(x, y, z); igS(sx, sy, sz); igPrim(1, c, glow, alpha); igPop(); }
  function igCyl(x, y, z, sx, sy, sz, c, glow, alpha){ igPush(); igT(x, y, z); igS(sx, sy, sz); igPrim(2, c, glow, alpha); igPop(); }
  function igCone(x, y, z, sx, sy, sz, c, glow, alpha){ igPush(); igT(x, y, z); igS(sx, sy, sz); igPrim(3, c, glow, alpha); igPop(); }
  function igRock(x, y, z, sx, sy, sz, c, yaw){ igPush(); igT(x, y, z); if (yaw) igRY(yaw); igS(sx, sy, sz); igPrim(4, c); igPop(); }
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
  /* Round shapes, unit size (fits a 1x1x1 box), as position + normal. Smooth ones share normals so they look seamless; the rock is faceted. */
  function primSphere(seg, ring, facet){
    var out = [], i, j, p = [];
    function pt(i2, j2){ var th = j2 / ring * Math.PI, ph = i2 / seg * 6.2832, r = Math.sin(th), w = facet ? 1 + 0.18 * Math.sin(i2 * 2.3 + j2 * 1.7) : 1; return [Math.cos(ph) * r * 0.5 * w, Math.cos(th) * 0.5 * w, Math.sin(ph) * r * 0.5 * w]; }
    function tri(a, b, c){ var n; if (facet){ var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; var l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l]; [a, b, c].forEach(function(q){ out.push(q[0], q[1], q[2], n[0], n[1], n[2]); }); }
      else [a, b, c].forEach(function(q){ var l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2]) || 1; out.push(q[0], q[1], q[2], q[0] / l, q[1] / l, q[2] / l); }); }
    for (j = 0; j < ring; j++) for (i = 0; i < seg; i++){ var a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); if (j > 0) tri(a, c, b); if (j < ring - 1) tri(a, d, c); }
    void p; return out;
  }
  function primCyl(seg){
    var out = [], i, a0, a1, c0, s0, c1, s1;
    for (i = 0; i < seg; i++){
      a0 = i / seg * 6.2832; a1 = (i + 1) / seg * 6.2832; c0 = Math.cos(a0) * 0.5; s0 = Math.sin(a0) * 0.5; c1 = Math.cos(a1) * 0.5; s1 = Math.sin(a1) * 0.5;
      out.push(c0, -0.5, s0, c0 * 2, 0, s0 * 2, c1, 0.5, s1, c1 * 2, 0, s1 * 2, c1, -0.5, s1, c1 * 2, 0, s1 * 2, c0, -0.5, s0, c0 * 2, 0, s0 * 2, c0, 0.5, s0, c0 * 2, 0, s0 * 2, c1, 0.5, s1, c1 * 2, 0, s1 * 2);
      out.push(0, 0.5, 0, 0, 1, 0, c1, 0.5, s1, 0, 1, 0, c0, 0.5, s0, 0, 1, 0, 0, -0.5, 0, 0, -1, 0, c0, -0.5, s0, 0, -1, 0, c1, -0.5, s1, 0, -1, 0);
    }
    return out;
  }
  function primCone(seg){
    var out = [], i, a0, a1, c0, s0, c1, s1, ny = 0.45;
    for (i = 0; i < seg; i++){
      a0 = i / seg * 6.2832; a1 = (i + 1) / seg * 6.2832; c0 = Math.cos(a0); s0 = Math.sin(a0); c1 = Math.cos(a1); s1 = Math.sin(a1);
      out.push(c0 * 0.5, -0.5, s0 * 0.5, c0, ny, s0, 0, 0.5, 0, (c0 + c1) / 2, ny, (s0 + s1) / 2, c1 * 0.5, -0.5, s1 * 0.5, c1, ny, s1);
      out.push(0, -0.5, 0, 0, -1, 0, c1 * 0.5, -0.5, s1 * 0.5, 0, -1, 0, c0 * 0.5, -0.5, s0 * 0.5, 0, -1, 0);
    }
    return out;
  }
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
      ' float lum = dot(col, vec3(0.299, 0.587, 0.114)); col = mix(vec3(lum), col, 1.3);' +
      ' vec3 lit = col * (mix(uGndC, uSkyC, n.y * 0.5 + 0.5) + uSunC * d * sh); vec3 vd = normalize(uCam - vW); float rim = pow(1.0 - max(dot(n, vd), 0.0), 3.0); lit += (uSkyC * 0.35 + 0.08) * rim * (0.4 + 0.6 * sh); lit = mix(lit, col, uGlow);' +
      ' float f = clamp((distance(vW, uCam) - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0); vec3 o = mix(lit, uFogC, f * f); float L2 = dot(o, vec3(0.299, 0.587, 0.114)); o = clamp(mix(vec3(L2), o, 1.3), 0.0, 1.0); o = mix(o, o * o * (3.0 - 2.0 * o), 0.3); gl_FragColor = vec4(o, uAlpha); }',
      ['aPos', 'aNor', 'aCol']);
    o.PD = igProgram(gl, 'attribute vec3 aPos; uniform mat4 uVP; uniform mat4 uM; void main(){ gl_Position = uVP * (uM * vec4(aPos, 1.0)); }',
      hi + 'void main(){ vec4 e = fract(gl_FragCoord.z * vec4(1.0, 255.0, 65025.0, 16581375.0)); e -= e.yzww * vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0); gl_FragColor = e; }', ['aPos']);
    o.PT = igProgram(gl, 'attribute vec3 aPos; attribute vec2 aUV; uniform mat4 uVP; uniform mat4 uM; uniform vec4 uRect; varying vec2 vUV; varying vec3 vW; void main(){ vec4 w = uM * vec4(aPos, 1.0); vW = w.xyz; vUV = uRect.xy + aUV * uRect.zw; gl_Position = uVP * w; }',
      'precision mediump float; uniform sampler2D uTex; uniform vec3 uFogC; uniform vec3 uCam; uniform vec2 uFog; uniform float uAlpha; varying vec2 vUV; varying vec3 vW;' +
      'void main(){ vec4 t = texture2D(uTex, vUV) * uAlpha; if (t.a < 0.02) discard; float f = clamp((distance(vW, uCam) - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0); vec3 o = mix(t.rgb, uFogC * t.a, f * f); float L2 = dot(o, vec3(0.299, 0.587, 0.114)); o = clamp(mix(vec3(L2), o, 1.3), 0.0, 1.0); o = mix(o, o * o * (3.0 - 2.0 * o), 0.38); gl_FragColor = vec4(o * 0.97, t.a); }', ['aPos', 'aUV']);
    if (!o.P3 || !o.PD || !o.PT) return null;
    o.U3 = igUni(gl, o.P3, 'uVP uM uLVP uTint uSun uSunC uSkyC uGndC uFogC uCam uFog uGlow uShOn uWater uTime uAlpha uSh');
    o.UD = igUni(gl, o.PD, 'uVP uM');
    o.UT = igUni(gl, o.PT, 'uVP uM uRect uTex uFogC uCam uFog uAlpha');
    /* one box, as 12 triangles: for each side its direction, then its 4 corners */
    F = [[0, 1, 0, -1, 1, 1, 1, 1, 1, 1, 1, -1, -1, 1, -1], [0, -1, 0, -1, -1, -1, 1, -1, -1, 1, -1, 1, -1, -1, 1], [0, 0, 1, -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1],
      [0, 0, -1, 1, -1, -1, -1, -1, -1, -1, 1, -1, 1, 1, -1], [1, 0, 0, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1, 1, 1], [-1, 0, 0, -1, -1, -1, -1, -1, 1, -1, 1, 1, -1, 1, -1]];
    for (i = 0; i < 6; i++){ q = [0, 1, 2, 0, 2, 3]; for (j = 0; j < 6; j++){ k = 3 + q[j] * 3; cube.push(F[i][k] * 0.5, F[i][k + 1] * 0.5, F[i][k + 2] * 0.5, F[i][0], F[i][1], F[i][2]); } }
    o.cube = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.cube); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cube), gl.STATIC_DRAW);
    o.prims = [{ buf: o.cube, n: 36 }].concat([primSphere(14, 10, false), primCyl(12), primCone(10), primSphere(7, 5, true)].map(function(a){ var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return { buf: b, n: a.length / 6 }; }));
    o.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0, 0, 1, 0.5, -0.5, 0, 1, 1, 0.5, 0.5, 0, 1, 0, -0.5, -0.5, 0, 0, 1, 0.5, 0.5, 0, 1, 0, -0.5, 0.5, 0, 0, 0]), gl.STATIC_DRAW);
    n = isleMesh();
    o.land = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.land); gl.bufferData(gl.ARRAY_BUFFER, n, gl.STATIC_DRAW); o.landN = n.length / 9; o.landArr = n;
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
    if (A.full){ var fc = A.full.getContext('2d'), cx0 = (best % 8) * 128, cy0 = Math.floor(best / 8) * 128; fc.clearRect(cx0, cy0, 128, 128); fc.drawImage(A.cv, cx0, cy0); IG.atlasDirty = true; }
    gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, (best % 8) * 128, Math.floor(best / 8) * 128, gl.RGBA, gl.UNSIGNED_BYTE, A.cv);
    return best;
  }

  /* ---------- the land, the trees and everything else that never moves, built once ---------- */
  function islePal(){
    var isl = (IS && IS.island) || 'star', b, k;
    if (isl !== 'star'){
      b = islePalBase(); 
      if (isl === 'texas') return texasPal(b);
      if (esWorld(isl)) return spainPal(b);
      if (isl === 'ice'){ b.snow = true; b.top = [0.86, 0.94, 1]; b.hill = [0.78, 0.9, 1]; b.shore = [0.7, 0.85, 0.98]; b.pine = [0.36, 0.72, 0.95]; b.cap = [0.92, 0.98, 1]; b.sea = [0.12, 0.36, 0.7]; b.rock = [0.62, 0.78, 0.95]; }
      if (isl === 'jungle'){ b.snow = false; b.top = [0.3, 0.68, 0.28]; b.hill = [0.24, 0.6, 0.24]; b.shore = [0.95, 0.85, 0.55]; b.pine = [0.06, 0.42, 0.2]; b.cap = [0.4, 0.78, 0.2]; b.sea = [0.05, 0.6, 0.62]; b.rock = [0.5, 0.46, 0.4]; }
      if (isl === 'volcano'){ b.snow = false; b.top = [0.42, 0.34, 0.32]; b.hill = [0.36, 0.28, 0.26]; b.shore = [0.3, 0.24, 0.24]; b.pine = [0.32, 0.18, 0.14]; b.cap = [1, 0.46, 0.12]; b.sea = [0.95, 0.36, 0.08]; b.rock = [0.3, 0.26, 0.26]; }
      if (b.fog) b.fog = isl === 'volcano' ? [0.55, 0.32, 0.26] : isl === 'jungle' ? [0.62, 0.84, 0.78] : [0.78, 0.88, 1]; void k;
      return b;
    }
    return islePalBase();
  }
  function islePalBase(){
    var snow = festive(Date.now()) && !NEW3D;      /* the new look is a green summer meadow, like Adam's picture */
    return snow ? { snow: true, top: [0.9, 0.93, 1], hill: [0.84, 0.89, 0.99], shore: [0.74, 0.84, 0.97], path: [0.8, 0.7, 0.58], square: [0.88, 0.8, 0.69], sideA: [0.64, 0.68, 0.8], sideB: [0.4, 0.44, 0.6], rock: [0.7, 0.72, 0.8], pine: [0.06, 0.5, 0.32], cap: [0.97, 0.98, 1], sea: [0.1, 0.5, 0.95], fog: [0.62, 0.82, 1] }
      : NEW3D ? { snow: false, top: [0.34, 0.6, 0.2], hill: [0.3, 0.54, 0.2], shore: [0.86, 0.78, 0.55], path: [0.56, 0.5, 0.42], square: [0.66, 0.6, 0.5], sideA: [0.5, 0.4, 0.28], sideB: [0.34, 0.26, 0.18], rock: [0.55, 0.55, 0.58], pine: [0.12, 0.42, 0.2], cap: [0.2, 0.5, 0.24], sea: [0.12, 0.45, 0.7], fog: [0.62, 0.76, 0.74] }
      : { snow: false, top: [0.47, 0.76, 0.36], hill: [0.42, 0.7, 0.34], shore: [0.94, 0.86, 0.62], path: [0.82, 0.72, 0.58], square: [0.88, 0.8, 0.69], sideA: [0.62, 0.48, 0.34], sideB: [0.4, 0.3, 0.22], rock: [0.66, 0.66, 0.7], pine: [0.1, 0.5, 0.3], cap: [0.16, 0.58, 0.34], sea: [0.1, 0.55, 0.95], fog: [0.62, 0.83, 1] };
  }
  /* ---------- seamless shapes for the scenery: the same round pieces, baked into the ground mesh or drawn each frame ---------- */
  var PRIM = null;
  function prims(){ if (!PRIM && NEW3D) PRIM = { sph: primSphere(20, 13, false), cyl: primCyl(18), cone: primCone(16), rock: primSphere(9, 6, true), box: primRoundBox(0.09) };      /* the new look: smoother shapes and softly rounded boxes */
    if (!PRIM) PRIM = { sph: primSphere(12, 8, false), cyl: primCyl(10), cone: primCone(9), rock: primSphere(7, 5, true), box: (function(){ var F = [[0, 1, 0, -1, 1, 1, 1, 1, 1, 1, 1, -1, -1, 1, -1], [0, -1, 0, -1, -1, -1, 1, -1, -1, 1, -1, 1, -1, -1, 1], [0, 0, 1, -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1], [0, 0, -1, 1, -1, -1, -1, -1, -1, -1, 1, -1, 1, 1, -1], [1, 0, 0, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1, 1, 1], [-1, 0, 0, -1, -1, -1, -1, -1, 1, -1, 1, 1, -1, 1, -1]], o = [], i, j, k, q = [0, 1, 2, 0, 2, 3]; for (i = 0; i < 6; i++) for (j = 0; j < 6; j++){ k = 3 + q[j] * 3; o.push(F[i][k] * 0.5, F[i][k + 1] * 0.5, F[i][k + 2] * 0.5, F[i][0], F[i][1], F[i][2]); } return o; })() }; return PRIM; }
  /* A unit box with softly rounded edges and corners (position + normal), for the new look. */
  function primRoundBox(r){
    var out = [], G = [-0.5, -0.5 + r * 0.38, -0.5 + r, 0.5 - r, 0.5 - r * 0.38, 0.5], F = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
    function pt(ax, sg, u, v){ var p = [0, 0, 0], a1 = (ax + 1) % 3, a2 = (ax + 2) % 3; p[ax] = 0.5 * sg; p[a1] = u; p[a2] = v * sg;
      var q = p.map(function(c){ return Math.max(-0.5 + r, Math.min(0.5 - r, c)); }), d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) || 1;
      d = [d[0] / l, d[1] / l, d[2] / l]; return [q[0] + d[0] * r, q[1] + d[1] * r, q[2] + d[2] * r, d[0], d[1], d[2]]; }
    F.forEach(function(f){ var i, j; for (i = 0; i < 5; i++) for (j = 0; j < 5; j++){
      var a = pt(f[0], f[1], G[i], G[j]), b = pt(f[0], f[1], G[i + 1], G[j]), c = pt(f[0], f[1], G[i + 1], G[j + 1]), d2 = pt(f[0], f[1], G[i], G[j + 1]);
      [a, b, c, a, c, d2].forEach(function(q){ out.push.apply(out, q); }); } });
    return out;
  }
  /* Puts one shape into a vertex list (position, normal, colour). top: a colour for faces that point up (snow on top). */
  function meshPut(v, kind, x, y, z, sx, sy, sz, yaw, col, top, tilt){
    var a = prims()[kind], cs = Math.cos(yaw || 0), sn = Math.sin(yaw || 0), ct = Math.cos(tilt || 0), st = Math.sin(tilt || 0), i, px, py, pz, nx, ny, nz, c, t;
    for (i = 0; i < a.length; i += 6){
      px = a[i] * sx; py = a[i + 1] * sy; pz = a[i + 2] * sz; nx = a[i + 3] / sx; ny = a[i + 4] / sy; nz = a[i + 5] / sz;
      t = py * ct - px * st; px = px * ct + py * st; py = t; t = ny * ct - nx * st; nx = nx * ct + ny * st; ny = t;
      var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
      c = (top && ny > 0.55) ? top : col;
      v.push(x + px * cs + pz * sn, y + py, z - px * sn + pz * cs, nx * cs + nz * sn, ny, -nx * sn + nz * cs, c[0], c[1], c[2]);
    }
  }
  /* The same, drawn this frame. */
  var IGK = { box: 0, sph: 1, cyl: 2, cone: 3, rock: 4 };
  function drawPut(kind, x, y, z, sx, sy, sz, yaw, col, top, tilt, alpha){ igPush(); igT(x, y, z); if (yaw) igRY(yaw); if (tilt) igRZ(-tilt); igS(sx, sy, sz); igPrim(IGK[kind], col, 0, alpha == null ? 1 : alpha); igPop(); if (top && (kind === 'cone' || kind === 'sph')){ igPush(); igT(x, y + sy * (kind === 'cone' ? 0.25 : 0.32), z); if (yaw) igRY(yaw); igS(sx * (kind === 'cone' ? 0.52 : 0.72), sy * (kind === 'cone' ? 0.52 : 0.42), sz * (kind === 'cone' ? 0.52 : 0.72)); igPrim(IGK[kind], top, 0, alpha == null ? 1 : alpha); igPop(); } }
  /* Nine kinds of tree. E is meshPut (bound to a list) or drawPut. */
  var TREE_KINDS = 9;
  function treeShape(E, kind, x, y, z, s, snow, pal, alpha){
    var trunk = [0.42, 0.28, 0.18], cap = snow ? [0.97, 0.98, 1] : null, g1 = pal.pine, g2 = [pal.pine[0] * 1.25, pal.pine[1] * 1.15, pal.pine[2] * 1.1], k;
    if (kind === 0){ E('cyl', x, y + 0.6 * s, z, 0.35 * s, 1.2 * s, 0.35 * s, 0, trunk, null, 0, alpha); [[2.6, 1.6, 1.6], [2.0, 1.4, 2.5], [1.3, 1.2, 3.3]].forEach(function(q, n){ E('cone', x, y + q[2] * s, z, q[0] * s, q[1] * s, q[0] * s, n, n % 2 ? g2 : g1, cap, 0, alpha); }); }
    else if (kind === 1){ E('cyl', x, y + 0.5 * s, z, 0.3 * s, 1 * s, 0.3 * s, 0, trunk, null, 0, alpha); E('cone', x, y + 2.6 * s, z, 1.5 * s, 4.2 * s, 1.5 * s, 0, [g1[0] * 0.85, g1[1] * 0.9, g1[2] * 0.95], cap, 0, alpha); }
    else if (kind === 2){ E('cyl', x, y + 1 * s, z, 0.45 * s, 2 * s, 0.45 * s, 0, trunk, null, 0, alpha); E('sph', x, y + 2.8 * s, z, 2.8 * s, 2.2 * s, 2.8 * s, 0, snow ? [0.55, 0.62, 0.5] : [0.32, 0.62, 0.28], cap, 0, alpha); E('sph', x + 0.8 * s, y + 3.3 * s, z + 0.3 * s, 1.6 * s, 1.4 * s, 1.6 * s, 0, snow ? [0.6, 0.66, 0.55] : [0.38, 0.7, 0.32], cap, 0, alpha); }
    else if (kind === 3){ E('cyl', x, y + 1.4 * s, z, 0.25 * s, 2.8 * s, 0.25 * s, 0, [0.95, 0.94, 0.9], null, 0, alpha); E('sph', x, y + 3 * s, z, 1.6 * s, 2 * s, 1.6 * s, 0, [0.6, 0.8, 0.3], cap, 0, alpha); E('sph', x - 0.5 * s, y + 2.4 * s, z, 1.1 * s, 1.2 * s, 1.1 * s, 0, [0.7, 0.85, 0.35], cap, 0, alpha); }
    else if (kind === 4){ E('cyl', x, y + 0.9 * s, z, 0.35 * s, 1.8 * s, 0.35 * s, 0, [0.4, 0.26, 0.2], null, 0, alpha); E('sph', x, y + 2.5 * s, z, 2.4 * s, 1.8 * s, 2.4 * s, 0, [1, 0.72, 0.82], cap, 0, alpha); E('sph', x + 0.6 * s, y + 2.9 * s, z - 0.4 * s, 1.4 * s, 1.2 * s, 1.4 * s, 0, [1, 0.8, 0.88], null, 0, alpha); }
    else if (kind === 5){ E('cyl', x, y + 0.9 * s, z, 0.4 * s, 1.8 * s, 0.4 * s, 0, trunk, null, 0, alpha); E('sph', x, y + 2.5 * s, z, 2.4 * s, 2 * s, 2.4 * s, 0, [0.95, 0.55, 0.15], cap, 0, alpha); E('sph', x - 0.7 * s, y + 2.9 * s, z + 0.3 * s, 1.4 * s, 1.3 * s, 1.4 * s, 0, [0.9, 0.3, 0.15], null, 0, alpha); }
    else if (kind === 6){ for (k = 0; k < 4; k++) E('cyl', x + k * 0.18 * s, y + (0.5 + k) * s, z, 0.32 * s, 1.05 * s, 0.32 * s, 0, [0.6, 0.45, 0.3], null, -0.18, alpha); for (k = 0; k < 6; k++) E('cone', x + 0.7 * s + Math.cos(k) * 0.9 * s, y + 4.1 * s, z + Math.sin(k) * 0.9 * s, 0.6 * s, 0.2 * s, 2.2 * s, k * 1.05, [0.2, 0.62, 0.25], null, 0.5, alpha); }
    else if (kind === 7){ E('cyl', x, y + 1.1 * s, z, 0.45 * s, 2.2 * s, 0.45 * s, 0, trunk, null, 0, alpha); E('sph', x, y + 3 * s, z, 2.8 * s, 1.6 * s, 2.8 * s, 0, [0.45, 0.66, 0.3], cap, 0, alpha); for (k = 0; k < 7; k++) E('cone', x + Math.cos(k * 0.9) * 1.2 * s, y + 1.9 * s, z + Math.sin(k * 0.9) * 1.2 * s, 0.5 * s, -1.8 * s, 0.5 * s, 0, [0.5, 0.72, 0.32], null, 0, alpha); }
    else { E('cyl', x, y + 0.4 * s, z, 0.3 * s, 0.8 * s, 0.3 * s, 0, trunk, null, 0, alpha); [[2.4, 1.3, 1.2], [1.9, 1.2, 1.9], [1.4, 1.1, 2.6], [0.8, 1, 3.3]].forEach(function(q, n){ E('cone', x, y + q[2] * s, z, q[0] * s, q[1] * s, q[0] * s, n, [0.25, 0.5, 0.55], cap, 0, alpha); }); }
  }
  /* Nine kinds of house. Facing +z (the door side). */
  function houseShape(E, kind, x, y, z, col, t){
    var white = [0.98, 0.96, 0.9], door = [0.45, 0.28, 0.16], win = [0.6, 0.82, 1], roof = [0.8, 0.3, 0.28], k;
    function prism(px, py, pz, w, hgt, d, c){ E('box', px, py, pz, w * 0.72, w * 0.72, d, 0, c, null, Math.PI / 4); }
    if (kind === 0){ E('box', x, y + 1.2, z, 3.2, 2.4, 3, 0, [0.98, 0.9, 0.78]); prism(x, y + 2.4, z, 3.4, 1.6, 3.3, roof); E('box', x, y + 0.75, z + 1.52, 0.8, 1.5, 0.08, 0, door); E('box', x + 1, y + 1.5, z + 1.52, 0.6, 0.6, 0.08, 0, win); E('box', x - 1, y + 1.5, z + 1.52, 0.6, 0.6, 0.08, 0, win); E('box', x + 0.9, y + 3.3, z - 0.4, 0.4, 1, 0.4, 0, [0.6, 0.35, 0.3]); }
    else if (kind === 1){ E('cyl', x, y + 1.2, z, 3.4, 2.4, 3.4, 0, [0.85, 0.72, 0.5]); E('cone', x, y + 3.2, z, 4.2, 1.8, 4.2, 0, [0.9, 0.78, 0.35]); E('box', x, y + 0.75, z + 1.66, 0.8, 1.5, 0.1, 0, door); }
    else if (kind === 2){ E('box', x, y + 2.4, z, 2.6, 4.8, 2.6, 0, col || [0.55, 0.75, 0.95]); E('box', x, y + 4.9, z, 2.8, 0.2, 2.8, 0, [0.4, 0.4, 0.45]); for (k = 0; k < 3; k++){ E('box', x - 0.6, y + 1.3 + k * 1.3, z + 1.32, 0.6, 0.7, 0.06, 0, win); E('box', x + 0.6, y + 1.3 + k * 1.3, z + 1.32, 0.6, 0.7, 0.06, 0, win); } E('box', x, y + 0.6, z + 1.32, 0.7, 1.2, 0.06, 0, door); }
    else if (kind === 3){ E('box', x, y + 1.4, z, 3.6, 2.8, 3.2, 0, [0.78, 0.18, 0.15]); prism(x, y + 2.8, z, 3.8, 2, 3.4, [0.35, 0.3, 0.3]); E('box', x, y + 1, z + 1.62, 1.6, 2, 0.06, 0, white); E('box', x, y + 1, z + 1.66, 1.4, 0.12, 0.04, 0, [0.78, 0.18, 0.15]); }
    else if (kind === 4){ E('sph', x, y, z, 3.6, 3.2, 3.6, 0, [0.94, 0.97, 1]); E('cyl', x, y + 0.5, z + 1.7, 1.2, 1.2, 1.2, 0, [0.9, 0.95, 1]); E('box', x, y + 0.5, z + 2.3, 0.7, 0.9, 0.06, 0, [0.25, 0.35, 0.5]); }
    else if (kind === 5){ for (k = 0; k < 4; k++) E('cyl', x, y + 0.8 + k * 1.6, z, 1.8 - k * 0.12, 1.6, 1.8 - k * 0.12, 0, k % 2 ? [0.9, 0.2, 0.2] : white); E('cyl', x, y + 7.2, z, 1.4, 0.8, 1.4, 0, [1, 0.9, 0.5]); E('cone', x, y + 8.1, z, 1.8, 1, 1.8, 0, [0.2, 0.25, 0.35]); }
    else if (kind === 6){ E('cyl', x, y + 2.2, z, 2.4, 4.4, 2.4, 0, [0.92, 0.88, 0.8]); E('cone', x, y + 5, z, 2.8, 1.4, 2.8, 0, [0.55, 0.3, 0.2]); for (k = 0; k < 4; k++){ var a = (t || 0) * 0.8 + k * Math.PI / 2; E('box', x + Math.cos(a) * 1.4, y + 4.4 + Math.sin(a) * 1.4, z + 1.35, 0.5, 2.6, 0.08, 0, [0.95, 0.95, 0.9], null, -a + Math.PI / 2); } E('box', x, y + 0.75, z + 1.2, 0.8, 1.5, 0.08, 0, door); }
    else if (kind === 7){ E('cyl', x, y + 2.6, z, 3, 5.2, 3, 0, [0.7, 0.7, 0.72]); for (k = 0; k < 8; k++) E('box', x + Math.cos(k * 0.785) * 1.35, y + 5.4, z + Math.sin(k * 0.785) * 1.35, 0.5, 0.5, 0.5, 0, [0.62, 0.62, 0.66]); E('cyl', x, y + 6.6, z, 0.08, 2, 0.08, 0, [0.4, 0.4, 0.4]); E('box', x + 0.4, y + 7.2, z, 0.8, 0.5, 0.04, 0, col || [0.9, 0.2, 0.25]); E('box', x, y + 0.9, z + 1.5, 0.9, 1.8, 0.1, 0, door); }
    else { E('cyl', x, y + 1.2, z, 2, 2.4, 2, 0, [0.98, 0.94, 0.84]); E('sph', x, y + 2.6, z, 4.2, 2.6, 4.2, 0, [0.9, 0.18, 0.18]); [[0.8, 3.4, 0.9], [-1, 3.1, 0.6], [0.2, 3.7, -0.8], [-0.3, 3.5, 1.4]].forEach(function(q){ E('sph', x + q[0], y + q[1], z + q[2], 0.5, 0.3, 0.5, 0, white); }); E('box', x, y + 0.65, z + 1, 0.7, 1.3, 0.06, 0, door); }
  }
  /* The four snack stands, each its own shape. */
  function standShape(E, k, x, y, z){
    var white = [1, 1, 1];
    if (k === 'juice'){ E('cyl', x, y + 0.6, z, 3, 1.2, 1.6, 0, [1, 0.62, 0.15]); E('cyl', x, y + 1.24, z, 3.2, 0.1, 1.8, 0, white); E('cyl', x - 1.2, y + 2, z - 0.4, 0.12, 1.6, 0.12, 0, white); E('cyl', x + 1.2, y + 2, z - 0.4, 0.12, 1.6, 0.12, 0, white); E('sph', x, y + 3.4, z - 0.2, 2, 1.8, 2, 0, [1, 0.6, 0.1]); E('box', x + 0.2, y + 4.35, z - 0.2, 0.5, 0.15, 0.25, 0, [0.3, 0.7, 0.2]); }
    else if (k === 'taco'){ E('box', x, y + 1.3, z - 0.3, 3.4, 2, 2, 0, [0.98, 0.82, 0.3]); E('box', x, y + 2.4, z - 0.3, 3.5, 0.2, 2.1, 0, [0.3, 0.7, 0.3]); [-1.2, 1.2].forEach(function(dx){ E('cyl', x + dx, y + 0.35, z + 0.72, 0.7, 0.3, 0.7, 0, [0.15, 0.15, 0.18], null, Math.PI / 2); E('cyl', x + dx, y + 0.35, z - 1.32, 0.7, 0.3, 0.7, 0, [0.15, 0.15, 0.18], null, Math.PI / 2); }); E('box', x, y + 1.5, z + 0.72, 2.4, 0.9, 0.06, 0, [0.35, 0.25, 0.2]); E('box', x, y + 1.1, z + 0.9, 2.6, 0.08, 0.5, 0, white); }
    else if (k === 'ice'){ E('box', x, y + 0.6, z, 3, 1.2, 1.4, 0, [0.98, 0.94, 0.98]); E('box', x, y + 1.24, z, 3.2, 0.1, 1.6, 0, [1, 0.55, 0.75]); E('cone', x, y + 2.6, z - 0.3, 1.1, -2.2, 1.1, 0, [0.9, 0.7, 0.4]); E('sph', x, y + 3.8, z - 0.3, 1.3, 1.1, 1.3, 0, [1, 0.8, 0.88]); E('sph', x, y + 4.5, z - 0.3, 1, 0.9, 1, 0, [0.6, 0.38, 0.25]); E('sph', x, y + 5.05, z - 0.3, 0.3, 0.3, 0.3, 0, [0.9, 0.15, 0.2]); }
    else { E('box', x, y + 0.8, z, 2.6, 1.2, 1.3, 0, [0.92, 0.2, 0.25]); for (var s2 = 0; s2 < 5; s2++) E('box', x - 1 + s2 * 0.5, y + 0.8, z + 0.66, 0.24, 1.2, 0.02, 0, white); [-1, 1].forEach(function(dx){ E('cyl', x + dx * 1.1, y + 0.3, z, 0.6, 0.18, 0.6, 0, [0.15, 0.15, 0.18], null, Math.PI / 2); }); E('cyl', x, y + 2, z - 0.2, 1, 1.2, 1, 0, [0.92, 0.2, 0.25]); E('sph', x, y + 2.7, z - 0.2, 1.2, 0.7, 1.2, 0, [1, 0.97, 0.82]); }
  }
  var AREA_FLOOR = [[0.9, 0.86, 0.8], [0.84, 0.8, 0.74]];
  var STAND_COL = { juice: [1, 0.6, 0.1], taco: [0.95, 0.75, 0.2], ice: [1, 0.55, 0.75], pop: [0.92, 0.2, 0.25] };
  var FLAG_COL = { french: [[0.1, 0.25, 0.65], [1, 1, 1], [0.9, 0.15, 0.2]], spanish: [[0.78, 0.1, 0.12], [1, 0.78, 0.1], [0.78, 0.1, 0.12]], german: [[0.08, 0.08, 0.08], [0.85, 0.1, 0.12], [1, 0.8, 0.1]] };
  /*__SPAIN_UI__*/
  /*__TEXAS_UI__*/
  /*__HD_UI__*/
  /*__FRIEND_UI__*/
  /*__ROOMS_UI__*/
  /*__BOARD_UI__*/
  /*__ZOO_UI__*/
  /*__CURR_UI__*/
  /*__TITLE_UI__*/
  /*__SHOP_UI__*/
  /*__SOLID_UI__*/
  /*__SKY_UI__*/
  /*__MAP_UI__*/
  /*__MINE_UI__*/
  /*__RESCUE_UI__*/
  /*__CARS_UI__*/
  /*__STORES_UI__*/
  /*__GROW_UI__*/
  /*__ADV_UI__*/
  /*__ADV2_UI__*/
  /* the ground of the four lands */
  var ZONE_GROUND = { snow: [0.92, 0.95, 1], mega: [0.66, 0.6, 0.95], forest: [0.24, 0.52, 0.24], wood: [0.6, 0.64, 0.3], zoo: [0.78, 0.72, 0.62] };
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
    /* Smooth ground: every corner takes the average height and colour of the squares round it, with a gentle wobble,
       so hills roll, shores slope into the water and nothing looks like blocks. */
    var CW = GW + 1, CH2 = new Float32Array(CW * (GH + 1)), CC = new Float32Array(CW * (GH + 1) * 3), cellCol = [], ci, cj, sum, cnt, hh2, nn, cc2, wob;
    function cellColour(i2, j2){
      var h2 = H[j2 * GW + i2], cx2 = ISLE.X0 + i2 * 2 + 1, cz2 = ISLE.Z0 + j2 * 2 + 1, c3;
      if (h2 < 0) return h2 > -1 ? mul(P.shore, 0.82) : mul(P.shore, 0.7);
      cx = cx2; cz = cz2; h = h2;
      if (ISLE.onBridge(cx2, cz2) && h2 >= 1 && cx2 * cx2 + cz2 * cz2 > 100 * 100) return P.path;      /* the long bridges out to the four lands */
      var ZC = zooCellColour(cx2, cz2); if (ZC) return ZC;
      if (ISLE.onTiles && ISLE.onTiles(cx2, cz2)) return [[1, 0.45, 0.45], [1, 0.75, 0.3], [1, 0.92, 0.4], [0.5, 0.88, 0.5], [0.45, 0.7, 1], [0.75, 0.55, 1]][Math.floor((Math.round((cx2 - 95) / 2)) / 3) % 6];      /* the rainbow stepping tiles */
      var ZN = ISLE.zoneOf(cx2, cz2);
      if (ZN){ c3 = ZONE_GROUND[ZN.id]; if (h2 < 0.5) return ZN.id === 'snow' ? [0.86, 0.92, 1] : P.shore; if (h2 >= 2) return mul(c3, ZN.id === 'snow' ? 1.02 : 0.9); return mul(c3, 0.96 + ((i2 * 7 + j2 * 13) % 5) * 0.015); }
      if (ISLE.spain()){ c3 = txOn() ? texasCellColour(cx2, cz2, h2) : spainCellColour(cx2, cz2, h2); if (c3) return c3; }
      c3 = (cx * cx + cz * cz < 44 && h === 1) ? P.square : isPath(cx, cz) ? P.path : (h === 1 && ISLE.inArea(cx, cz, -1)) ? AREA_FLOOR[((i >> 1) + (j >> 1)) & 1] : h < 0.5 ? P.shore : (h > 0.8 && h < 0.95) ? P.rock : h >= 2 ? mul(P.hill, h >= 4 ? 1.04 : h >= 3 ? 0.985 : 0.93) : P.top;
      return c3;
    }
    for (j = 0; j < GH; j++) for (i = 0; i < GW; i++) cellCol.push(cellColour(i, j));
    for (cj = 0; cj <= GH; cj++) for (ci = 0; ci <= GW; ci++){
      sum = 0; cnt = 0; cc2 = [0, 0, 0]; var mn = 99, mx = -99;
      [[ci - 1, cj - 1], [ci, cj - 1], [ci - 1, cj], [ci, cj]].forEach(function(q){ var hq = at(q[0], q[1]); if (hq < 0) hq = hq > -1 ? hq : -0.9; sum += hq; cnt++; mn = Math.min(mn, hq); mx = Math.max(mx, hq); if (q[0] >= 0 && q[1] >= 0 && q[0] < GW && q[1] < GH){ var c4 = cellCol[q[1] * GW + q[0]]; cc2[0] += c4[0]; cc2[1] += c4[1]; cc2[2] += c4[2]; } else { cc2[0] += P.shore[0] * 0.7; cc2[1] += P.shore[1] * 0.7; cc2[2] += P.shore[2] * 0.7; } });
      hh2 = sum / cnt; x0 = ISLE.X0 + ci * 2; z0 = ISLE.Z0 + cj * 2;
      wob = Math.sin(x0 * 0.37 + z0 * 0.21) * Math.sin(z0 * 0.29 - x0 * 0.13);
      if (mn === mx && mn >= 1 && !isPath(x0, z0) && !ISLE.inArea(x0, z0, 1) && x0 * x0 + z0 * z0 > 80) hh2 += wob * 0.14;     /* gentle bumps on open ground */
      CH2[cj * CW + ci] = hh2;
      nn = 0.93 + wob * 0.05 + rnd() * 0.03;
      CC[(cj * CW + ci) * 3] = cc2[0] / 4 * nn; CC[(cj * CW + ci) * 3 + 1] = cc2[1] / 4 * nn; CC[(cj * CW + ci) * 3 + 2] = cc2[2] / 4 * nn;
    }
    IS.surf = { CH: CH2, CW: CW };
    function cnorm(ci2, cj2){ var l = CH2[cj2 * CW + Math.max(0, ci2 - 1)], r = CH2[cj2 * CW + Math.min(GW, ci2 + 1)], u = CH2[Math.max(0, cj2 - 1) * CW + ci2], d2 = CH2[Math.min(GH, cj2 + 1) * CW + ci2], nx = l - r, nz = u - d2, ny = 4, L = Math.sqrt(nx * nx + ny * ny + nz * nz); return [nx / L, ny / L, nz / L]; }
    function vtx(ci2, cj2){ var k2 = cj2 * CW + ci2, n2 = cnorm(ci2, cj2); v.push(ISLE.X0 + ci2 * 2, CH2[k2], ISLE.Z0 + cj2 * 2, n2[0], n2[1], n2[2], CC[k2 * 3], CC[k2 * 3 + 1], CC[k2 * 3 + 2]); }
    for (j = 0; j < GH; j++) for (i = 0; i < GW; i++){
      if (CH2[j * CW + i] < -0.6 && CH2[j * CW + i + 1] < -0.6 && CH2[(j + 1) * CW + i] < -0.6 && CH2[(j + 1) * CW + i + 1] < -0.6) continue;      /* open water: the sea covers it */
      vtx(i, j + 1); vtx(i + 1, j + 1); vtx(i + 1, j); vtx(i, j + 1); vtx(i + 1, j); vtx(i, j);
    }
    void k; void lo; void nb;
    /* little things on the ground: pebbles, grass tufts or snow lumps, and puddles */
    (function(){ var r2 = ISLE.lcg(77), ii, jj, hh, gx, gz, kk;
      for (jj = 0; jj < GH; jj++) for (ii = 0; ii < GW; ii++){
        hh = H[jj * GW + ii]; if (hh !== 1 || r2() > 0.09) continue;
        gx = ISLE.X0 + ii * 2 + 0.3 + r2() * 1.4; gz = ISLE.Z0 + jj * 2 + 0.3 + r2() * 1.4; if (isPath(gx, gz) || ISLE.inArea(gx, gz, 0) || gx * gx + gz * gz < 60) continue; kk = r2();
        if (kk < 0.4) box(gx, 1.04, gz, 0.22 + r2() * 0.2, 0.1, 0.18 + r2() * 0.2, mul(P.rock, 0.85 + r2() * 0.2), null, r2() * 3);
        else if (kk < 0.8){ if (P.snow) box(gx, 1.05, gz, 0.5, 0.12, 0.4, [1, 1, 1], null, r2() * 3); else { box(gx, 1.12, gz, 0.06, 0.26, 0.06, mul(P.top, 0.75)); box(gx + 0.1, 1.09, gz + 0.05, 0.06, 0.2, 0.06, mul(P.top, 0.82)); box(gx - 0.08, 1.1, gz + 0.06, 0.06, 0.22, 0.06, mul(P.top, 0.7)); } }
        else box(gx, 1.008, gz, 0.9 + r2() * 0.6, 0.02, 0.6 + r2() * 0.5, P.snow ? [0.78, 0.88, 1] : mul(P.sea, 1.15), null, r2() * 3);
      }
      if (P.snow) ISLE.ICE.forEach(function(c2){ var a2; for (a2 = 0; a2 < 8; a2++) box(c2[0] + Math.cos(a2) * c2[2] * 0.35, 1.012, c2[1] + Math.sin(a2 * 1.3) * c2[2] * 0.35, c2[2] * 1.15, 0.02, c2[2] * 1.05, [0.72, 0.88, 1], [0.86, 0.95, 1], a2 * 0.4); });
    })();
    var ESP = ISLE.spain(), EM = function(k2, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10){ meshPut(v, k2, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10); };
    if (ESP){ spainMeshRoads(EM); esInfoPosts(EM); }
    ISLE.decor().forEach(function(o){
      var y = ISLE.groundAt(o.x, o.z), s = o.s, yaw = rnd() * 1.5, col;
      if (ESP && spainMeshPart(EM, box, o, y, P)) return;
      if (o.t === 'rock'){ meshPut(v, 'rock', o.x, y + s * 0.4, o.z, s * 2.2, s * 1.5, s * 1.9, yaw, mul(P.rock, 0.82), P.snow ? P.cap : null); meshPut(v, 'rock', o.x + s * 0.9, y + s * 0.2, o.z + s * 0.5, s * 1.1, s * 0.8, s, yaw + 0.7, mul(P.rock, 0.75), P.snow ? P.cap : null); }
      else if (o.t === 'bush'){ meshPut(v, 'sph', o.x, y + 0.36 * s, o.z, 1.3 * s, 0.95 * s, 1.25 * s, yaw, mul(P.pine, 1.2), P.snow ? P.cap : null); meshPut(v, 'sph', o.x + 0.55 * s, y + 0.26 * s, o.z + 0.3 * s, 0.85 * s, 0.65 * s, 0.85 * s, yaw, mul(P.pine, 1.05), P.snow ? P.cap : null); }
      else if (o.t === 'lamp'){ meshPut(v, 'cyl', o.x, y + 1.4, o.z, 0.16, 2.8, 0.16, 0, [0.1, 0.13, 0.36]); meshPut(v, 'cyl', o.x, y + 0.12, o.z, 0.5, 0.24, 0.5, 0, [0.1, 0.13, 0.36]); meshPut(v, 'cone', o.x, y + 3.35, o.z, 0.8, 0.35, 0.8, 0, [0.1, 0.13, 0.36]); }
      else if (o.t === 'gift'){
        col = [[0.9, 0.28, 0.3], [0.14, 0.28, 1], [1, 0.78, 0.24], [0.05, 0.65, 0.63]][o.c || 0];
        box(o.x, y + 0.3 * s, o.z, 0.92 * s, 0.6 * s, 0.92 * s, col, null, yaw * 0.3); box(o.x, y + 0.31 * s, o.z, 0.96 * s, 0.62 * s, 0.2 * s, [1, 1, 1], null, yaw * 0.3); box(o.x, y + 0.31 * s, o.z, 0.2 * s, 0.62 * s, 0.96 * s, [1, 1, 1], null, yaw * 0.3);
        if (NEW3D){ meshPut(v, 'sph', o.x - 0.15 * s, y + 0.68 * s, o.z, 0.3 * s, 0.18 * s, 0.16 * s, yaw * 0.3, [1, 1, 1], null, 0.5); meshPut(v, 'sph', o.x + 0.15 * s, y + 0.68 * s, o.z, 0.3 * s, 0.18 * s, 0.16 * s, yaw * 0.3, [1, 1, 1], null, -0.5); meshPut(v, 'sph', o.x, y + 0.64 * s, o.z, 0.13 * s, 0.11 * s, 0.13 * s, 0, [0.95, 0.95, 0.95]); }      /* a bow on top */
      } else if (o.t === 'house'){
        houseShape(function(k2, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10){ meshPut(v, k2, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10); }, (Math.abs(Math.round(o.x * 7 + o.z * 3))) % 9, o.x, y, o.z, null, 0);
      } else if (o.t === 'house_old'){
        box(o.x, y + 1.2, o.z, 3, 2.4, 2.8, [0.98, 0.93, 0.82]); box(o.x, y + 2.75, o.z, 3.5, 0.7, 3.3, [0.86, 0.3, 0.3], P.cap); box(o.x, y + 3.4, o.z, 2.3, 0.6, 2.2, [0.86, 0.3, 0.3], P.cap); box(o.x, y + 4, o.z, 1.1, 0.6, 1.1, [0.86, 0.3, 0.3], P.cap);
        box(o.x - 0.2, y + 0.75, o.z + 1.42, 0.8, 1.5, 0.1, [0.14, 0.28, 1]); box(o.x + 0.95, y + 1.5, o.z + 1.42, 0.6, 0.6, 0.1, [1, 0.86, 0.4]);
      } else if (o.t === 'library'){
        box(o.x, y + 2.6, o.z, 14, 5.2, 7, [0.96, 0.92, 0.84]); box(o.x, y + 5.6, o.z, 15, 0.8, 8, [0.62, 0.3, 0.26], P.snow ? P.cap : null); box(o.x, y + 6.4, o.z, 11, 0.8, 6, [0.62, 0.3, 0.26], P.snow ? P.cap : null);
        [-5, -2.5, 2.5, 5].forEach(function(dx){ box(o.x + dx, y + 2.4, o.z + 3.7, 0.6, 4.8, 0.6, [1, 1, 1]); });
        box(o.x, y + 1.3, o.z + 3.52, 2, 2.6, 0.1, [0.45, 0.28, 0.16]); box(o.x, y + 3.6, o.z + 3.55, 3.4, 1, 0.12, [0.14, 0.28, 1]); box(o.x - 0.9, y + 3.6, o.z + 3.62, 1.2, 0.7, 0.08, [1, 1, 1]); box(o.x + 0.9, y + 3.6, o.z + 3.62, 1.2, 0.7, 0.08, [1, 1, 1]);
        [-4.5, 4.5].forEach(function(dx){ box(o.x + dx, y + 3.2, o.z + 3.52, 1.4, 1.4, 0.08, [0.55, 0.78, 1]); });
      } else if (o.t === 'wall'){
        box(o.x, y + 2, o.z, 16, 4, 0.6, [0.78, 0.42, 0.34], P.snow ? P.cap : null); box(o.x, y + 2.1, o.z + 0.31, 15, 3.4, 0.04, [1, 1, 0.97]);
        for (col = 0; col < 8; col++) box(o.x - 7.5 + col * 2.14, y + 4.1, o.z, 1.9, 0.25, 0.7, [0.7, 0.36, 0.3]);
      } else if (o.t === 'stand'){
        standShape(function(k2, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10){ meshPut(v, k2, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10); }, o.k, o.x, y, o.z);
      } else if (o.t === 'stand_old'){
        col = STAND_COL[o.k] || [0.9, 0.3, 0.3];
        box(o.x, y + 0.55, o.z, 3.2, 1.1, 1.4, [0.98, 0.95, 0.9]); box(o.x, y + 1.12, o.z, 3.4, 0.08, 1.6, col);
        [-1.5, 1.5].forEach(function(dx){ box(o.x + dx, y + 1.9, o.z - 0.6, 0.12, 1.6, 0.12, [0.85, 0.85, 0.9]); });
        for (col = 0; col < 6; col++) box(o.x - 1.45 + col * 0.58, y + 2.75, o.z + 0.1, 0.58, 0.14, 2, col % 2 ? [1, 1, 1] : (STAND_COL[o.k] || [0.9, 0.3, 0.3]));
      } else if (o.t === 'stall'){
        col = FLAG_COL[o.k];
        box(o.x, y + 0.5, o.z, 2.8, 1, 1.2, [0.9, 0.82, 0.68]); [-1.3, 1.3].forEach(function(dx){ box(o.x + dx, y + 1.6, o.z - 0.5, 0.1, 1.4, 0.1, [0.6, 0.5, 0.4]); });
        for (var cc = 0; cc < 3; cc++) box(o.x - 0.95 + cc * 0.95, y + 2.35, o.z, 0.95, 0.12, 1.6, col[cc]);
      } else if (o.t === 'flag'){
        box(o.x, y + 3.5, o.z, 0.16, 7, 0.16, [0.85, 0.85, 0.9]); col = FLAG_COL[o.k];
        if (o.k === 'french') for (var fi = 0; fi < 3; fi++) box(o.x + 0.55 + fi * 0.7, y + 6.2, o.z, 0.7, 1.4, 0.06, col[fi]);
        else for (var fj = 0; fj < 3; fj++) box(o.x + 1.15, y + 6.7 - fj * (o.k === 'spanish' && fj === 1 ? 0.5 : 0.45) - (o.k === 'spanish' && fj === 2 ? 0.25 : 0), o.z, 2.1, o.k === 'spanish' && fj === 1 ? 0.7 : 0.46, 0.06, col[fj]);
      } else if (o.t === 'forge'){
        box(o.x, y + 0.6, o.z, 2.4, 1.2, 2, [0.4, 0.38, 0.42]); box(o.x, y + 1.25, o.z, 1.6, 0.1, 1.2, [1, 0.5, 0.15]); box(o.x - 0.6, y + 2.2, o.z - 0.6, 0.5, 2, 0.5, [0.35, 0.33, 0.36]); box(o.x + 1.6, y + 0.45, o.z, 0.9, 0.5, 0.5, [0.2, 0.2, 0.24]);
      } else if (o.t === 'yardsign' || o.t === 'mineentry'){
        if (o.t === 'mineentry'){ box(o.x, y + 1.6, o.z, 4, 3.2, 1.6, [0.45, 0.4, 0.38]); box(o.x, y + 1.2, o.z + 0.81, 2, 2.4, 0.04, [0.08, 0.07, 0.07]); box(o.x, y + 2.5, o.z + 0.85, 2.4, 0.25, 0.2, [0.5, 0.32, 0.18]); [-1.1, 1.1].forEach(function(dx){ box(o.x + dx, y + 1.2, o.z + 0.85, 0.25, 2.4, 0.2, [0.5, 0.32, 0.18]); }); }
        else { box(o.x - 2, y + 0.9, o.z, 0.2, 1.8, 0.2, [0.5, 0.32, 0.18]); box(o.x + 2, y + 0.9, o.z, 0.2, 1.8, 0.2, [0.5, 0.32, 0.18]); box(o.x, y + 1.7, o.z, 4.4, 0.8, 0.12, [0.95, 0.8, 0.3]); for (var lg3 = 0; lg3 < 5; lg3++) box(o.x + 3 + (lg3 % 3) * 0.3, y + 0.15 + Math.floor(lg3 / 3) * 0.28, o.z - 1, 0.28, 0.28, 1.4, [0.55, 0.36, 0.2]); }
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
  function isleLook(kid){ if (FR && FR.band === kid) return friendIsleLook(); var l = lookOf(kid), c = COLS[kid][l.col] || COLS[kid][0], sk = (V.isleSkin || {})[kid]; return { col: l.col || 0, a: isleHex(c[1]), b: isleHex(c[2] || '#f6dfc2'), wear: l.wear || {}, skin: ANIMALS[sk] ? sk : '', base: kid }; }
  function isleLookOf(kid, lk){ var base = lk && (lk.base === 'harry' || lk.base === 'effie') ? lk.base : kid, c = COLS[base][lk && lk.col] || COLS[base][0], w = (lk && lk.wear && typeof lk.wear === 'object') ? lk.wear : {}; return { col: (lk && isNum(lk.col)) ? lk.col : 0, a: isleHex(c[1]), b: isleHex(c[2] || '#f6dfc2'), wear: { hat: String(w.hat || ''), neck: String(w.neck || ''), face: String(w.face || '') }, skin: lk && ANIMALS[lk.skin] ? lk.skin : '', base: base, hero: lk && typeof lk.hero === 'string' && /^[A-Za-z_]{2,30}$/.test(lk.hero) ? lk.hero : '', on: shopLookIn(lk && lk.on), grow: growIn(lk && lk.grow) }; }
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
    function limb(x, y, z, rx, rz, sx, sy, sz, c){ igPush(); igT(x, y, z); igRX(rx); igRZ(rz); igT(0, -sy / 2, 0); igPush(); igS(sx * 1.05, sy, sz * 1.05); igPrim(2, c); igPop(); igT(0, -sy / 2, 0); igS(sx * 1.05, sx * 1.05, sz * 1.05); igPrim(1, c); igPop(); }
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
  function igRound(x, y, z, sx, sy, sz, c, glow, alpha){ igSph(x, y, z, sx * 1.1, sy * 1.1, sz * 1.1, c, glow, alpha); }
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
  /* The height of the smooth ground drawn at x, z (the walking is worked out on the squares underneath). */
  function surfY(x, z, y){
    var S = IS.surf, fx, fz, i, j, a, b, c, d, h;
    if (!S) return y;
    fx = (x - ISLE.X0) / 2; fz = (z - ISLE.Z0) / 2; i = Math.floor(fx); j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= ISLE.GW || j >= ISLE.GH) return y;
    fx -= i; fz -= j; a = S.CH[j * S.CW + i]; b = S.CH[j * S.CW + i + 1]; c = S.CH[(j + 1) * S.CW + i]; d = S.CH[(j + 1) * S.CW + i + 1];
    h = (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
    return Math.abs(h - y) < 0.75 ? h : y;
  }
  function isleAvatar(p){
    var t = IS.t, L = IS.look[p.id] || IS.look[p.kid], sw = Math.min(1, (p.speed || 0) / 4), a = Math.sin(p.walk) * 0.8 * sw, cheer = (IS.cheer[p.id] || 0) > t, up = cheer || (!p.ground && !p.trick), dark = [0.12, 0.1, 0.2], cream = [0.96, 0.87, 0.76];
    var yy = (p.ground && !(p.ride >= 0 && (rideOf(p) === 'bike' || rideOf(p) === 'plane' || rideOf(p) === 'boat')) && !(p.rideK === 'plane' || p.rideK === 'boat') ? surfY(p.x, p.z, p.y) : p.y) + (cheer ? Math.abs(Math.sin(t * 9)) * 0.45 : 0) + (p.ground ? Math.abs(Math.sin(p.walk)) * 0.07 * sw + Math.sin(t * 2.2 + p.slot * 2) * 0.012 : 0);
    var sq = 1 - 0.2 * Math.max(0, 1 - (t - (IS.land[p.id] || -9)) / 0.16), blink = ((t * 0.31 + p.slot * 0.37) % 1) > 0.965 ? 0.15 : 1, fur = L.a, skin = [0.95, 0.97, 1], arm = up ? -2.75 : 0, w = L.wear, top = 1.75;
    function limb(x, y, z, rx, rz, sx, sy, sz, c){ igPush(); igT(x, y, z); igRX(rx); igRZ(rz); igT(0, -sy / 2, 0); igPush(); igS(sx * 1.05, sy, sz * 1.05); igPrim(2, c); igPop(); igT(0, -sy / 2, 0); igS(sx * 1.05, sx * 1.05, sz * 1.05); igPrim(1, c); igPop(); }
    var P2 = actPose(p.act || (p.emo && EMO_POSE[p.emo.k] ? { k: EMO_POSE[p.emo.k], t: p.emo.t } : null), t, a, up, arm), aL = P2.l, aR = P2.r, hoof = [0.3, 0.19, 0.1], rk = rideOf(p);
    if (rk && !p.act){ aL = aR = rk === 'pram' ? -1.35 : -1.15; if (rk === 'bike'){ yy += 0.5; a = Math.sin(IS.wheelSpin[p.id] || 0) * 0.7; } else if (rk === 'scooter'){ yy += 0.26; a = 0.25; } else if (rk === 'plane'){ yy += 0.42; a = 0; aL = aR = -1.4; } else if (rk === 'boat'){ yy = p.y + 0.38 + Math.sin(t * 3) * 0.05; a = 0; aL = aR = -1.3; } }
    if (p.dead > 0) return;
    if (p.trick && p.trick.k === 'roll') yy = p.y;
    if (hdPerson(p, yy, cheer, rk)) return;      /* the new look: an animated 3D person instead of the block one */
    if (RESCUE[rk]) return;      /* inside the cab */
    if (p.slip > 0){ aL = aR = -2.6 + Math.sin(t * 20) * 0.5; }
    else if (p.ice && (p.speed || 0) > 1.5){ aL = -1.6 + Math.sin(t * 12) * 0.6; aR = -1.6 - Math.sin(t * 12) * 0.6; }
    igPush(); igT(p.x, yy + P2.bob * AV, p.z); igRY(p.yaw + (cheer ? Math.sin(t * 8) * 0.6 : 0) + P2.turn + (p.slip > 0 ? (1.1 - p.slip) * 9 : 0)); igS(AV, AV, AV); igTrick(p.trick); if (p.slip > 0 && p.slip < 0.6) igRX(-Math.min(1.3, (0.6 - p.slip) * 5)); if (P2.lean) igRX(P2.lean); igS(1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6);
    if (L.skin && ANIMALS[L.skin]) top = isleAnimal(L.skin, a, aL, aR, blink, t, p.speed || 0);
    else if ((L.base || p.kid) === 'harry'){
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
    if (rk && rk !== 'pram') isleHelmet(top, (L.base || p.kid) === 'harry' ? [0.15, 0.55, 1] : [0.75, 0.4, 1]); else if (esWorld(IS.island)) spainOutfit(p, top, L.skin); else if (w.hat) isleHat(w.hat, top);
    if (w.neck === 'scarf'){ igCube(0, 1.14, 0, 0.56, 0.12, 0.5, [0.86, 0.2, 0.22]); igCube(0.16, 0.96, 0.24, 0.14, 0.3, 0.06, [0.86, 0.2, 0.22]); }
    else if (w.neck === 'bow') igCube(0, 1.12, 0.23, 0.3, 0.12, 0.06, [0.14, 0.28, 1]);
    else if (w.neck === 'medal') igCube(0, 0.98, 0.225, 0.16, 0.16, 0.04, [1, 0.78, 0.24], 0.4);
    if (L.skin || esWorld(IS.island)){}       /* an animal keeps its own face; in Spain the sunglasses are on already */
    else if (w.face === 'shades') igCube(0, (L.base || p.kid) === 'harry' ? 1.56 : 1.5, 0.33, 0.56, 0.13, 0.03, [0.08, 0.08, 0.14]);
    else if (w.face === 'specs') igCube(0, (L.base || p.kid) === 'harry' ? 1.56 : 1.5, 0.33, 0.56, 0.05, 0.03, [1, 0.45, 0.7]);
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
    if (BOTS[n.i] && hdNpcModel(BOTS[n.i].id, n.x, n.y, n.z, n.yaw || 0, n.speed || 0, n.st === 'meet')) return;
    var t = IS.t, K = NPC_LOOK[n.i], sw = Math.min(1, (n.speed || 0) / 2.5), a = Math.sin(n.walk) * 0.75 * sw, dark = [0.12, 0.1, 0.2], P2, blink, x = K.x, sleepy = x === 'sleepy', y, wob = 0;
    function limb(lx, ly, lz, rx, rz, sx, sy, sz, c){ igPush(); igT(lx, ly, lz); igRX(rx); igRZ(rz); igT(0, -sy / 2, 0); igPush(); igS(sx * 1.05, sy, sz * 1.05); igPrim(2, c); igPop(); igT(0, -sy / 2, 0); igS(sx * 1.05, sx * 1.05, sz * 1.05); igPrim(1, c); igPop(); }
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
    /* round snowballs, a knitted scarf, coal eyes and buttons, a carrot nose and a top hat */
    igSph(0, 0.62, 0, 1.5, 1.3, 1.45, white); igSph(0, 1.62, 0, 1.12, 1.0, 1.08, white); igSph(0, 2.42, 0, 0.84, 0.8, 0.82, white);
    igCyl(0, 2.03, 0, 0.98, 0.2, 0.96, scarf); igCube(0.3, 1.78, 0.46, 0.22, 0.46, 0.08, scarf);
    igSph(-0.17, 2.52, 0.37, 0.11, 0.11, 0.06, dark); igSph(0.17, 2.52, 0.37, 0.11, 0.11, 0.06, dark);
    igPush(); igT(0, 2.4, 0.42); igRX(Math.PI / 2); igCone(0, 0.18, 0, 0.13, 0.38, 0.13, [1, 0.5, 0.1]); igPop();
    igSph(0, 1.75, 0.54, 0.1, 0.1, 0.05, dark); igSph(0, 1.5, 0.56, 0.1, 0.1, 0.05, dark);
    igCyl(0, 2.8, 0, 0.95, 0.07, 0.95, dark); igCyl(0, 3.06, 0, 0.58, 0.48, 0.58, dark); igCyl(0, 2.88, 0, 0.6, 0.09, 0.6, [0.85, 0.2, 0.25]);
    igPush(); igT(-0.62, 1.6, 0); igRZ(0.7); igT(-0.3, 0, 0); igS(0.66, 0.09, 0.09); igBox([0.45, 0.28, 0.14]); igPop();
    igPush(); igT(0.62, 1.6, 0); igRZ(-0.7); igT(0.3, 0, 0); igS(0.66, 0.09, 0.09); igBox([0.45, 0.28, 0.14]); igPop();
    igCube(0, 1.12, 0.68, 1.42, 1.24, 0.1, [0.14, 0.28, 1]);
    igPop();
    if (out < 0.05) igLabel(x + shake, y + 1.12 * k, z + 0.74 * k, 1.16 * k, 'p:' + text, 'p', false, 1);
  }
  function isleScene(){
    if (IS.ridePlay){ if (IS.ridePlay.adv) advDraw(); else mineDraw(); return; }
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
      var sY = Math.sin(IS.yaw || 0), cY = Math.cos(IS.yaw || 0), hide = loc.some(function(p){ var ax = x - p.x, az = z - p.z, dz = ax * sY + az * cY, lat = ax * cY - az * sY; return p.dead <= 0 && dz > 0.5 && dz < tall * 1.15 + 1.2 && Math.abs(lat) < w * 0.85 + 0.4; }), a = IS.fade[key] == null ? 1 : IS.fade[key];
      a += ((hide ? 0.3 : 1) - a) * Math.min(1, (IS.ddt || 0) * 9 + (IS.fade[key] == null ? 1 : 0)); IS.fade[key] = a;
      return a > 0.985 ? 1 : a;
    }
    g.players.forEach(isleAvatar);
    (g.rides || []).forEach(function(r){ if (RESCUE[r.k]){ if (!r.by && Math.abs(r.x - fx) < 95 && Math.abs(r.z - fz) < 95) rescueRide(r.k, r.x, rescueFloor(r.x, r.z), r.z, r.yaw, 0); return; } if (r.by || Math.abs(r.x - fx) > 36 || Math.abs(r.z - fz) > 36) return; isleRide(r.k, r.x, r.k === 'boat' ? 0.05 + Math.sin(t * 2 + r.i) * 0.06 : ISLE.groundAt(r.x, r.z), r.z, r.yaw, 0, RIDE_COL[r.i % RIDE_COL.length]); });
    g.players.forEach(function(p){ var k = rideOf(p), fw = k === 'pram' ? (NEW3D && HD ? RF.pram.fw : 0.95 * AV + 0.25) : 0; if (k && RESCUE[k]){ if (p.dead <= 0){ var RR = IS.rescue; rescueRide(k, p.x, p.y, p.z, p.yaw, IS.wheelSpin[p.id] || 0, { on: true, jet: p.turbo > 0, who: p.id, steer: p.steer || 0, aim: k === 'fire' && RR && RR.p === p && RR.st === 'scene' && RR.tgt ? Math.atan2(RR.tgt.x - p.x - Math.sin(p.yaw) * 1.6, RR.tgt.z - p.z - Math.cos(p.yaw) * 1.6) - p.yaw : null }); } } else if (k && p.dead <= 0) isleRide(k, p.x + Math.sin(p.yaw) * fw, p.y, p.z + Math.cos(p.yaw) * fw, p.yaw, IS.wheelSpin[p.id] || 0, RIDE_COL[(p.ride >= 0 ? p.ride : p.slot) % RIDE_COL.length]); });
    shopDraw(); prickDraw(); swirlDraw(); skyDraw();      /* pets, and rides from the coin shop; prickles from a cactus */
    if (IS.flag){ var fy = ISLE.groundAt(IS.flag.x, IS.flag.z); igCube(IS.flag.x, fy + 1.6, IS.flag.z, 0.12, 3.2, 0.12, [0.9, 0.9, 0.95]); igPush(); igT(IS.flag.x, fy + 2.8, IS.flag.z); igRY(Math.sin(t * 3) * 0.3); igT(0.5, 0, 0); for (j = 0; j < 4; j++) for (k = 0; k < 3; k++) igCube(-0.375 + j * 0.25, 0.25 - k * 0.25, 0, 0.25, 0.25, 0.04, (j + k) % 2 ? [0.1, 0.1, 0.12] : [1, 1, 1]); igPop(); igCube(IS.flag.x, fy + 0.03, IS.flag.z, 3.2, 0.05, 3.2, [1, 0.78, 0.24], 0.7, 0.35 + Math.sin(t * 4) * 0.1, true); beam(IS.flag.x, fy, IS.flag.z, [1, 0.78, 0.24]); }
    islePlaces(fx, fz); mineOutside(fx, fz); rescueDraw(fx, fz);
    g.players.forEach(function(p){ if (p.swim && p.dead <= 0) isleRing(p); });
    if (IS.wiz) isleWizard();
    (IS.pets || []).forEach(function(P2){ if (Math.abs(P2.x - fx) < 30 && Math.abs(P2.z - fz) < 30) islePet(P2); });
    if (Math.abs(fx - WALL().x) < 32 && Math.abs(fz - WALL().z) < 32 && (V.wall || []).length) isleWallNames();
    isleLandmark(fx, fz);
    if (esWorld(IS.island)) spainDraw(fx, fz);
    roomsDraw(fx, fz);
    Object.keys(IS.teach).forEach(function(k){ var T = IS.teach[k]; if (Math.abs(T.x - fx) < 34 && Math.abs(T.z - fz) < 34) isleTeacher(k); });
    g.players.forEach(function(p){ isleHeld(p); if (p.medal && p.dead <= 0) isleMedal(p.x, p.y, p.z, p.yaw, AV, 0.95); });
    (g.npcs || []).forEach(function(n){ if (n.medal && Math.abs(n.x - fx) < 34 && Math.abs(n.z - fz) < 34) isleMedal(n.x, n.y, n.z, n.yaw, 0.82, 0.95); });
    IS.treats.forEach(function(q){ if (Math.abs(q.x - fx) < 30 && Math.abs(q.z - fz) < 30) isleTreat(q); });
    IS.frogs.forEach(function(f){ if (Math.abs(f.x - fx) < 24 && Math.abs(f.z - fz) < 24) isleFrog(f); });
    (g.npcs || []).forEach(function(n){ if (Math.abs(n.x - fx) < 34 && Math.abs(n.z - fz) < 34) isleNpc(n); });
    g.players.forEach(function(p){ if (p.act && p.act.k === 'arm' && g.npcs && g.npcs[p.act.n]) isleArmTable(p, g.npcs[p.act.n]); });
    u = ghost('tree', T.x, T.z, 2.6, 7.4);
    igCyl(T.x, gy + 0.8, T.z, 1, 1.6, 1, [0.45, 0.3, 0.2], 0, u);
    [[5.8, 0], [4.6, 1.3], [3.4, 2.6], [2.2, 3.9]].forEach(function(q, n){ igCone(T.x, gy + 2.2 + q[1], T.z, q[0], 2.2, q[0], n % 2 ? [0.08, 0.42, 0.3] : P.pine, 0, u); if (P.snow) igCone(T.x, gy + 2.75 + q[1], T.z, q[0] * 0.5, 1.1, q[0] * 0.5, P.cap, 0, u); });
    IS.treeA = u;
    ISLE.decor().forEach(function(o, n){
      var y0, a, kind;
      if (o.t !== 'pine' || hdOwnTrees() || (o.x - fx) * (o.x - fx) + (o.z - fz) * (o.z - fz) > 1900) return;      /* the new look draws its own leafy trees */        /* about 44 blocks round the middle of the view */
      if (roomClear(o.x, o.z)) return;      /* no trees growing through the houses and the castle */
      y0 = ISLE.groundAt(o.x, o.z); a = ghost('p' + n, o.x, o.z, 1.3 * o.s, 3.6 * o.s);
      if (esWorld(IS.island)){ kind = spainTreeKind(o); if (kind >= 9) spainTree(drawPut, kind, o.x, y0, o.z, o.s * 0.95, a < 1 ? a : null); else treeShape(drawPut, kind, o.x, y0, o.z, o.s * 0.95, false, P, a < 1 ? a : null); return; }
      kind = o.k != null ? o.k : IS.island === 'jungle' ? [6, 2, 6, 7, 3, 6, 2, 4, 6][n % 9] : P.snow ? [0, 1, 8, 0, 3, 1, 0, 8, 2][n % 9] : (n * 7) % TREE_KINDS;
      treeShape(drawPut, kind, o.x, y0, o.z, o.s * 0.95, o.snow != null ? (o.snow || P.snow) : P.snow, P, a < 1 ? a : null);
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
        if (L.st === 'idle'){ igCyl(s[0], -0.18, s[1], 1.9, 0.5, 1.9, grey); continue; }
        u = isleEase((t - m - k * 0.06) / 0.4); y = -0.18 + u * 0.43;
        if (L.gone[k][j]){ u = IS.sink[key] ? (t - IS.sink[key]) / 0.5 : 2; if (u >= 1) continue; igCyl(s[0], 0.25 - u * 1.2, s[1], 1.9, 0.5, 1.9, [0.9, 0.3, 0.3]); continue; }
        lit = k < L.n && j === L.right[k] && (k <= L.at || L.st === 'done');
        igCyl(s[0], y, s[1], 1.95, 0.5, 1.95, lit ? gold : cream, lit ? 0.25 : 0);
        if (k < L.n && L.vals[k][j] !== '') igLabel(s[0], y + 0.262, s[1], 1.5, 'i:' + L.vals[k][j], 'i', true, 1);
      }
    }
    ISLE.CROSS.forEach(function(c2){ if (wants(c2.id)) beam(c2.x0 - c2.dx * 1.1, 0.4, 0, blue); });
    /* the hill and its three floating answers */
    if (wants('hill') && !H.owner) beam(ISLE.HILL.x, 4, ISLE.HILL.z, blue);
    for (j = 0; j < 3; j++){
      s = ISLE.HILL.plats[j]; u = IS.plat[j] ? (t - IS.plat[j]) / 0.6 : 0;
      if (H.gone[j]){ if (u >= 1 || !IS.plat[j]) continue; igCyl(s[0], ISLE.HILL.py - 0.22 - u * u * 6, s[1], 2.6, 0.45, 2.6, [0.9, 0.3, 0.3]); continue; }
      igCyl(s[0], ISLE.HILL.py - 0.225, s[1], 2.6, 0.45, 2.6, H.gold === j ? gold : H.q ? cream : grey, H.gold === j ? 0.3 : 0);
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
    ISLE.decor().forEach(function(o){ if (o.t === 'lamp' && Math.abs(o.x - fx) < 50 && Math.abs(o.z - fz) < 50) igSph(o.x, ISLE.groundAt(o.x, o.z) + 2.95, o.z, 0.5, 0.55, 0.5, [1, 0.9, 0.55], 0.9); });
    /* gems */
    for (j = 0; j < ISLE.GEMS.length; j++) if (!g.gems[j]){
      s = ISLE.GEMS[j]; if (Math.abs(s[0] - fx) > 44 || Math.abs(s[1] - fz) > 44) continue;
      igPush(); igT(s[0], ISLE.groundAt(s[0], s[1]) + 0.95 + Math.sin(t * 2.5 + j) * 0.12, s[1]); igRY(t * 2 + j); igRX(0.7); igRZ(0.7); igS(0.34, 0.34, 0.34); igBox([0.3, 0.9, 1], 0.75, 1, true); igPop();
    }
    /* stars flying to the tree, snowballs, sparkles */
    IS.fly.forEach(function(f){ var q = Math.max(0, Math.min(1, (t - f.t0) / f.dur)), e = q * q * (3 - 2 * q); isleStar(f.x0 + (f.x1 - f.x0) * e, f.y0 + (f.y1 - f.y0) * e + Math.sin(q * Math.PI) * 5, f.z0 + (f.z1 - f.z0) * e, 0.9 - q * 0.4, t * 9, f.col, 1); });
    IS.balls.forEach(function(b){ var q = Math.max(0, Math.min(1, (t - b.t0) / b.dur)); igCube(b.x0 + (b.x1 - b.x0) * q, b.y0 + (b.y1 - b.y0) * q + Math.sin(q * Math.PI) * 1.1, b.z0 + (b.z1 - b.z0) * q, 0.34, 0.34, 0.34, [1, 1, 1], 0.4); });
    (IS.prints || []).forEach(function(f){ var a = Math.max(0, 1 - (t - f.t) / 5) * 0.35; if (a > 0.01){ igPush(); igT(f.x, f.y + 0.03, f.z); igRY(f.yaw); if (NEW3D && HD){ igS(0.12, 0.012, 0.2); igPrim(1, [0.16, 0.22, 0.12], 0, a * 0.7); } else { igS(0.22, 0.02, 0.32); igBox([0.35, 0.42, 0.6], 0, a, true); } igPop(); } });      /* footprints: soft dark ovals in the new look */
    IS.parts.forEach(function(q){ var e = q.s * Math.min(1, q.life / (q.max * 0.5));
      if (q.e){ igPush(); igT(q.x, q.y, q.z); igRY(IG.yawNow || 0); igLabel(0, 0, 0, e * 1.5, 'i:' + q.e, 'i', false, Math.min(1, q.life / (q.max * 0.4))); igPop(); return; }
      igPush(); igT(q.x, q.y, q.z); igRY(q.flat ? 0.785 : q.life * 6); igS(e, e, e); igBox(q.c, q.glow, 1, true); igPop(); });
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
  /* Where a character you can talk to is. */
  function talkPos(k){
    var g = IS.g, n;
    if (k === 'wiz') return IS.wiz && IS.wiz.st !== 'sleep' ? { x: IS.wiz.x, y: IS.wiz.y + 2.7, z: IS.wiz.z } : null;
    if (/^n\d$/.test(k)){ n = g.npcs && g.npcs[+k.slice(1)]; return n ? { x: n.x, y: n.y + 2.4, z: n.z } : null; }
    if (IS.teach && IS.teach[k]){ n = IS.teach[k]; return { x: n.x, y: n.y + 2.6, z: n.z }; }
    if (k.indexOf('zoo:') === 0){ n = zooTalker(k); return n ? { x: n.x, y: 4, z: n.z } : null; }
    return null;
  }
  /* A big round button floats over the heads of characters near you: tap it to talk, no need to walk right up to them. */
  function talkTaps(busyK){
    var box = $('isle-taps'), me = IS.g.players.filter(function(q){ return q.local; })[0], L = [], i, el, s;
    if (!box || !me) return;
    if (!busyK && !(IS.pitch != null && IS.pitch < 0)){      /* (not while they are looking up at the sky) */
      ['wiz'].concat((IS.g.npcs || []).map(function(n){ return 'n' + n.i; })).concat(Object.keys(IS.teach || {})).concat(zooTalkKeys(me)).forEach(function(k){ var q = talkPos(k); if (!q) return; var d = Math.hypot(q.x - me.x, q.z - me.z); if (d < 16) L.push({ k: k, q: q, d: d }); });      /* right up close too: on Mild the circle is the only way to start a chat */
      L.sort(function(a, b){ return a.d - b.d; }); L = L.slice(0, 3);
    }
    for (i = 0; i < 3; i++){
      el = box.children[i];
      if (!el){ el = h('button', { type: 'button', class: 'itap', 'data-act': 'isle-call', 'aria-label': 'Talk' }); box.appendChild(el); }
      s = L[i] ? isleProj(L[i].q.x, L[i].q.y, L[i].q.z) : null;
      if (!s || s[0] < 30 || s[0] > IG.cw - 30 || s[1] < 70){ if (el.style.display !== 'none') el.style.display = 'none'; continue; }
      if (el.getAttribute('data-k') !== L[i].k){ el.setAttribute('data-k', L[i].k); el.textContent = talker(L[i].k).icon || '💬'; }
      el.style.display = ''; el.style.transform = 'translate(' + s[0].toFixed(0) + 'px,' + s[1].toFixed(0) + 'px) translate(-50%,-100%)';
    }
  }
  function isleProj(x, y, z){
    var m = IG.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (w <= 0.01) return null;
    return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * IG.cw, (1 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5 + 0.5)) * IG.ch];
  }
  function isleCam(dt){
    if (IS.ridePlay){ if (IS.ridePlay.adv) advCam(dt); else mineCam(dt); return; }
    var YW, PT, g = IS.g, C = IS.cam, n = 0, x = 0, y = 0, z = 0, sep = 0, a = null, i, p, d, asp = IG.w / IG.h, k = dt <= 0 ? 1 : Math.min(1, dt * 5), hs, a0;
    for (i = 0; i < g.players.length; i++){ p = g.players[i]; if (!p.local) continue; x += p.x; z += p.z; y += Math.max(0, p.dead > 0 ? p.safe.y : p.y); n++; if (a) sep = Math.sqrt((a.x - p.x) * (a.x - p.x) + (a.z - p.z) * (a.z - p.z)); a = p; }
    x /= n; y /= n; z /= n; YW = IS.yaw || 0; PT = IS.pitch != null ? IS.pitch : (HD && NEW3D ? 0.3 : IPITCH); if (!(HD && NEW3D)){ x -= Math.sin(YW) * (n > 1 ? 1.6 : 2.6); z -= Math.cos(YW) * (n > 1 ? 1.6 : 2.6); }      /* look a little ahead, the way the camera faces */
    d = (n > 1 ? Math.max(14.5, Math.min(40, 12.5 + sep * 0.95)) : 12.5) * (IS.zoom || 1);
    if (HD && NEW3D) d = (n > 1 ? Math.max(9, Math.min(30, 8 + sep * 0.8)) : 7.2) * (IS.zoom || 1);      /* the new look: close behind the player */
    IS.lookUp = HD && NEW3D ? 1.7 : 1; var DV = rescueSolo(); if (DV){ DV = RESCUE[rideOf(DV)]; d *= DV.cam; if (HD && NEW3D) IS.lookUp = DV.up; }      /* further back from something as big as a fire engine */
    if (PT < 0.3){ a0 = 0.3 - PT; PT = 0.3 - Math.min(0.2, a0 * 0.5); IS.lookUp += Math.tan(Math.min(1.15, Math.max(0, a0 - 0.05))) * d; }      /* looking up: the camera stays low behind them and tips back to the sky */
    if ((IS.shopUI || (IS.title && IS.title.pick)) && n > 1 && shopMe()){ a = shopMe(); x = a.x; z = a.z; y = Math.max(0, a.y); }      /* two on one iPad: look at the one who is choosing */
    if (IS.title){ var TC = titleCam(YW, PT, d, IS.lookUp); YW = TC[0]; PT = TC[1]; d = TC[2]; IS.lookUp = TC[3]; }      /* the start-up screen: a slow circle round the hero */
    else if (IS.shopUI && a){ var SV = shopView($('isle-shop'), null); YW = (shopMe() || a).yaw + 0.55; PT = 0.24; d = SV[0]; IS.lookUp = SV[1]; }      /* in the shop: round to the front, to see what you're trying on */
    IG.yawNow = YW;
    if (IS.fired && IS.t < (IS.endAt || 0)){ x = ISLE.TREE.x; z = ISLE.TREE.z + 1; y = ISLE.groundAt(x, z) + 5.5; d = 22; }        /* the end: step back and look at the whole tree */
    var ZF = zooFocusPos(); if (ZF){ x = ZF[0]; z = ZF[1]; y = 1; d = 17; YW = 0; PT = 0.62; }      /* in a pen: look over the whole enclosure */
    var GV = growView(); if (GV > 1.02 && !IS.shopUI){ d *= 1 + (GV - 1) * 0.72; IS.lookUp *= 1 + (GV - 1) * 0.7; }      /* giants need more room */
    var RC = growCam() || rescueCam(), rk1 = IS.rcK || 0; rk1 = dt <= 0 ? (RC ? 1 : 0) : rk1 + ((RC ? 1 : 0) - rk1) * Math.min(1, dt * 3.4); IS.rcK = rk1; if (RC) IS.rcLast = RC;
    if (rk1 > 0.01 && IS.rcLast){ RC = IS.rcLast; x += (RC.x - x) * rk1; y += (RC.y - y) * rk1; z += (RC.z - z) * rk1; d += (RC.d - d) * rk1; YW += Math.atan2(Math.sin(RC.yaw - YW), Math.cos(RC.yaw - YW)) * rk1; PT += (RC.pitch - PT) * rk1; IS.lookUp += (RC.up - IS.lookUp) * rk1; IG.yawNow = YW; }      /* at a fire, or with someone who is hurt: look at them */
    if (asp < 1.15) d *= 1.15 / Math.max(0.5, asp);
    if (GV > 1.02 && !IS.shopUI && !IS.title) PT = giantPitch(x, y, z, d, YW, PT, GV, dt); else IS.gPT = 0;
    if (!C){ C = IS.cam = { x: x, y: y, z: z, d: d }; k = 1; }
    C.x += (x - C.x) * k; C.y += (y - C.y) * k * 0.6; C.z += (z - C.z) * k; C.d += (d - C.d) * k * 0.7;
    IG.fx = C.x; IG.fz = C.z;
    IG.eye[0] = C.x + Math.sin(YW) * Math.cos(PT) * C.d; IG.eye[1] = C.y + Math.sin(PT) * C.d; IG.eye[2] = C.z + Math.cos(YW) * Math.cos(PT) * C.d;
    var SN = IS.station; if (SN) for (i = 0; i < 9 && Math.abs(IG.eye[0] - SN.x) < 7.4 && IG.eye[2] > SN.z - 4.7 && IG.eye[2] < SN.z + 3.2 && IG.eye[1] < SN.y + 5.4; i++){ IG.eye[0] += (C.x - IG.eye[0]) * 0.16; IG.eye[1] += 0.35; IG.eye[2] += (C.z - IG.eye[2]) * 0.16; }      /* never inside the rescue station */
    if (HD && NEW3D){ var gy = ISLE.groundAt(IG.eye[0], IG.eye[2]); if (gy > -5 && IG.eye[1] < gy + 1.2) IG.eye[1] = gy + 1.2; }      /* never under a hill */
    igLook(IG.V, IG.eye[0], IG.eye[1], IG.eye[2], C.x, C.y + IS.lookUp, C.z);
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
    var kd, gl = IG.gl, cv = $('isle-cv'), U = IG.U3, P = IS.pal, sc, w, h2, i, o, sh, C;
    if (!cv) return;
    IG.frame++;
    IG.cw = cv.clientWidth || 1; IG.ch = cv.clientHeight || 1;
    sc = Math.min(window.devicePixelRatio || 1, IS.q.scale);
    w = Math.max(2, Math.round(IG.cw * sc)); h2 = Math.max(2, Math.round(IG.ch * sc));
    if (cv.width !== w || cv.height !== h2){ cv.width = w; cv.height = h2; }
    IG.w = w; IG.h = h2;
    IS.ddt = IS.camDt || 0; isleCam(IS.ddt); IS.camDt = 0; C = IS.cam;
    IB.n = 0; IL.n = 0; igIdent(); HDM.n = 0;
    isleScene(); IS.boxes = IB.n;
    if (HD && IS.ridePlay){ hdFrame(); return; }
    if (HD){ hdFrame(); isleTags(); isleNpcTags(); isleEmoTags(); isleSayTags(); isleBubPlace(); isleCoinPops(); isleNpcSays(); return; }
    sh = IS.q.sh && IG.shOk;
    gl.disable(gl.BLEND); gl.depthMask(true);
    if (sh){
      gl.bindFramebuffer(gl.FRAMEBUFFER, IG.shBuf); gl.viewport(0, 0, 1024, 1024); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(IG.PD); gl.uniformMatrix4fv(IG.UD.uVP, false, IG.LVP);
      gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
      gl.bindBuffer(gl.ARRAY_BUFFER, IG.land); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0);
      gl.uniformMatrix4fv(IG.UD.uM, false, IG.ID); gl.drawArrays(gl.TRIANGLES, 0, IG.landN);
      for (kd = 0; kd < IG.prims.length; kd++){
        gl.bindBuffer(gl.ARRAY_BUFFER, IG.prims[kd].buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
        for (i = 0; i < IB.n; i++) if (IB.k[i] === kd && IB.c[i * 6 + 5] > 0.5){ gl.uniformMatrix4fv(IG.UD.uM, false, IB.v[i]); gl.drawArrays(gl.TRIANGLES, 0, IG.prims[kd].n); }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, w, h2); gl.clearColor(P.fog[0], P.fog[1], P.fog[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(IG.P3);
    gl.uniformMatrix4fv(U.uVP, false, IG.VP); gl.uniformMatrix4fv(U.uLVP, false, IG.LVP);
    gl.uniform3f(U.uSun, ISUN[0], ISUN[1], ISUN[2]); gl.uniform3f(U.uSunC, 0.6, 0.54, 0.42); gl.uniform3f(U.uSkyC, 0.48, 0.56, 0.74); gl.uniform3f(U.uGndC, 0.38, 0.35, 0.4);
    gl.uniform3f(U.uFogC, P.fog[0], P.fog[1], P.fog[2]); gl.uniform3f(U.uCam, IG.eye[0], IG.eye[1], IG.eye[2]); gl.uniform2f(U.uFog, C.d + 24, C.d + 72);
    gl.uniform1f(U.uShOn, sh ? 1 : 0); gl.uniform1f(U.uTime, IS.t); gl.uniform1f(U.uGlow, 0); gl.uniform1f(U.uWater, 0); gl.uniform1f(U.uAlpha, 1); gl.uniform3f(U.uTint, 1, 1, 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, IG.shTex); gl.uniform1i(U.uSh, 0);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.uniformMatrix4fv(U.uM, false, IG.ID);
    gl.bindBuffer(gl.ARRAY_BUFFER, IG.land); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 36, 24);
    gl.drawArrays(gl.TRIANGLES, 0, IG.landN);
    gl.bindBuffer(gl.ARRAY_BUFFER, IG.sea); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 36, 24);
    gl.uniform1f(U.uWater, 1); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.uniform1f(U.uWater, 0);
    gl.disableVertexAttribArray(2); gl.vertexAttrib3f(2, 1, 1, 1);
    for (kd = 0; kd < IG.prims.length; kd++){
      gl.bindBuffer(gl.ARRAY_BUFFER, IG.prims[kd].buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      for (i = 0; i < IB.n; i++){
        o = i * 6; if (IB.k[i] !== kd || IB.c[o + 4] < 0.99) continue;
        gl.uniformMatrix4fv(U.uM, false, IB.v[i]); gl.uniform3f(U.uTint, IB.c[o], IB.c[o + 1], IB.c[o + 2]); gl.uniform1f(U.uGlow, IB.c[o + 3]); gl.drawArrays(gl.TRIANGLES, 0, IG.prims[kd].n);
      }
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    for (kd = 0; kd < IG.prims.length; kd++){
      gl.bindBuffer(gl.ARRAY_BUFFER, IG.prims[kd].buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      for (i = 0; i < IB.n; i++){
        o = i * 6; if (IB.k[i] !== kd || IB.c[o + 4] >= 0.99) continue;
        gl.depthMask(IB.c[o + 5] > 0.5);
        gl.uniformMatrix4fv(U.uM, false, IB.v[i]); gl.uniform3f(U.uTint, IB.c[o], IB.c[o + 1], IB.c[o + 2]); gl.uniform1f(U.uGlow, IB.c[o + 3]); gl.uniform1f(U.uAlpha, IB.c[o + 4]); gl.drawArrays(gl.TRIANGLES, 0, IG.prims[kd].n);
      }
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
    isleTags(); isleNpcTags(); isleEmoTags(); isleSayTags(); isleBubPlace(); isleCoinPops(); isleNpcSays();
  }

  /* ---------- the game on the screen ---------- */
  /* Every sound goes through one master volume. Short effects get a little random pitch and loudness each time so repeats sound
     natural; pickups climb a semitone for each one in a row (up to 12), and the climb resets after a short pause. */
  var SFXM = null, COMBO = { n: 0, at: 0 }, NOISE = null;
  var SFX_VARY = { hop: 1, gem: 1, step: 1, pop: 1, flip: 1, whoosh: 1, thud: 1, coin: 1, clap: 1, jump: 1, hurt: 1 };
  function sfxMaster(){ if (!SFXM || SFXM.context !== AC){ SFXM = AC.createGain(); SFXM.gain.value = 0.9; SFXM.connect(AC.destination); } return SFXM; }
  function sfxNoise(){ if (!NOISE || NOISE.sampleRate !== AC.sampleRate){ NOISE = AC.createBuffer(1, AC.sampleRate * 0.6, AC.sampleRate); var d = NOISE.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NOISE; }
  function isleSfx(kind, list){
    var N, t, pf = 1, vf = 1, now;
    if (!V.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended' && AC.resume) AC.resume();
      t = AC.currentTime; now = Date.now();
      if (kind === 'boom'){ var s2 = AC.createBufferSource(), g2 = AC.createGain(), lp = AC.createBiquadFilter(); s2.buffer = sfxNoise(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(120, t + 0.45); g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.32, t + 0.01); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); s2.connect(lp); lp.connect(g2); g2.connect(sfxMaster()); s2.start(t); s2.stop(t + 0.55); return; }
      if (kind === 'gem' || kind === 'coin'){ COMBO.n = now - COMBO.at < 2500 ? Math.min(12, COMBO.n + 1) : 0; if (now - COMBO.at < 90 && COMBO.n){ COMBO.at = now; return; } COMBO.at = now; }
      if (SFX_VARY[kind]){ pf *= 1 + (Math.random() * 0.2 - 0.1); vf = 0.82 + Math.random() * 0.18; }
      N = list || { hop: [[300, 540, 0.12, 'sine', 0.09]], jump: [[330, 760, 0.11, 'square', 0.035]], hurt: [[150, 70, 0.18, 'sawtooth', 0.07]], coin: [[392, 392, 0.1, 'sine', 0.05], [587, 587, 0.14, 'sine', 0.035, 0.06]], gem: [[440, 440, 0.1, 'sine', 0.045], [659, 659, 0.14, 'sine', 0.03, 0.06]], step: [[520, 800, 0.1, 'triangle', 0.11]], crack: [[220, 80, 0.25, 'sawtooth', 0.08]], no: [[250, 170, 0.22, 'triangle', 0.09]],
        flip: [[380, 980, 0.2, 'sine', 0.09]], super: [[180, 1300, 0.4, 'triangle', 0.1]], whoosh: [[600, 180, 0.18, 'sine', 0.07]], thud: [[140, 60, 0.18, 'sine', 0.12]], clap: [[2200, 900, 0.05, 'square', 0.05], [1800, 700, 0.05, 'square', 0.04, 0.04]],
        n1: [[523, 523, 0.18, 'triangle', 0.06]], n2: [[659, 659, 0.18, 'triangle', 0.06]], n3: [[784, 784, 0.18, 'triangle', 0.06]], n4: [[659, 659, 0.18, 'triangle', 0.06]],
        yes: [[660, 880, 0.1, 'triangle', 0.12], [880, 1320, 0.16, 'triangle', 0.11, 0.09]], pop: [[420, 660, 0.08, 'sine', 0.09]], bridge: [[392, 392, 0.12, 'triangle', 0.1], [523, 523, 0.12, 'triangle', 0.1, 0.12], [659, 659, 0.22, 'triangle', 0.1, 0.24]] }[kind] || [];
      N.forEach(function(n){
        var o = AC.createOscillator(), g = AC.createGain(), s = t + (n[5] || 0);
        o.type = n[3]; o.frequency.setValueAtTime(n[0] * pf, s); o.frequency.exponentialRampToValueAtTime(n[1] * pf, s + n[2]);
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(n[4] * vf, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + n[2] + 0.05);
        o.connect(g); g.connect(sfxMaster()); o.start(s); o.stop(s + n[2] + 0.1);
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
  function voxOf(p){ var L = IS.look[p.id] || {}; return VOX[L.skin] || VOX[L.base || p.kid] || VOX.harry; }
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
  /* Our own gentle tunes, played by a little band: a tune on marimba, flute, music box or a soft pluck, a bouncy bass, warm chords,
     a soft drum and shaker, and a touch of echo. A new tune every minute, quietly, so it never gets annoying. */
  var TUNES = [
    { name: 'Sunny Stroll', bpm: 100, inst: 'marimba', chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C'],
      mel: 'E4 - G4 - C5 - E5 D5|D5 - B4 - G4 - - -|C5 - A4 - E4 - A4 B4|C5 - - - A4 - F4 -|G4 - E4 G4 C5 - E5 -|D5 - B4 - D5 - G4 -|A4 - C5 - F5 E5 D5 C5|C5 - - - - - - -' },
    { name: 'Lazy Lagoon', bpm: 84, inst: 'flute', chords: ['F', 'Am', 'Bb', 'F', 'Dm', 'Gm', 'C', 'F'],
      mel: 'A4 - - C5 - - A4 -|E5 - - C5 - - A4 -|D5 - - F5 - D5 Bb4 -|C5 - - - A4 - - -|F5 - - D5 - - A4 -|Bb4 - - D5 - G5 F5 -|E5 - D5 - C5 - Bb4 -|A4 - - - - - - -' },
    { name: 'Bouncy Boots', bpm: 108, inst: 'pluck', chords: ['G', 'C', 'D', 'G', 'Em', 'C', 'D', 'G'],
      mel: 'G4 B4 D5 - B4 - G4 -|E5 - C5 - G4 - E4 -|F#4 A4 D5 - C5 - A4 -|B4 - G4 - - - D4 -|E4 G4 B4 - E5 - B4 -|C5 - E5 - G5 - E5 -|D5 C5 B4 A4 F#4 - A4 -|G4 - - - - - - -' },
    { name: 'Snowglobe', bpm: 76, inst: 'box', chords: ['D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'D'],
      mel: 'F#5 - A5 - D6 - A5 -|E5 - A5 - C#6 - A5 -|D6 - B5 - F#5 - D5 -|B5 - - - G5 - - -|A5 - F#5 - D5 - F#5 -|E5 - C#5 - E5 - A5 -|G5 - B5 - A5 - G5 -|F#5 - - - - - - -' },
    { name: 'Picnic Parade', bpm: 104, inst: 'marimba', chords: ['A', 'D', 'E', 'A', 'F#m', 'D', 'E', 'A'],
      mel: 'E4 - A4 - C#5 - A4 -|F#4 - A4 - D5 - - -|B4 - G#4 - E4 - B4 -|C#5 - A4 - - - E4 -|F#4 A4 C#5 - F#5 - C#5 -|D5 - F#5 - A5 - F#5 -|E5 D5 C#5 B4 G#4 - B4 -|A4 - - - - - - -' },
    { name: 'Sleepy Meadow', bpm: 72, inst: 'flute', chords: ['C', 'Em', 'F', 'C', 'Am', 'F', 'G', 'C'],
      mel: 'G4 - - - E4 - G4 -|B4 - - - G4 - E4 -|A4 - - - C5 - F5 -|E5 - - - - - - -|C5 - - - E5 - A4 -|A4 - C5 - F4 - A4 -|B4 - D5 - G4 - B4 -|C5 - - - - - - -' },
    { name: 'Puddle Hop', bpm: 96, inst: 'pluck', chords: ['F', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Bb', 'F'],
      mel: 'A4 - C5 - A4 G4 F4 -|D4 - F4 - A4 - G4 -|F4 - D5 - C5 Bb4 A4 -|G4 - A4 Bb4 C5 - - -|A4 - C5 - D5 C5 A4 -|F4 - G4 - A4 - D4 -|Bb4 A4 G4 F4 G4 - A4 -|F4 - - - - - - -' },
    { name: 'Treehouse', bpm: 90, inst: 'box', chords: ['G', 'Em', 'C', 'D', 'G', 'Em', 'C', 'G'],
      mel: 'B5 - D6 B5 A5 - G5 -|E5 G5 B5 - A5 - - -|C6 - E6 C6 B5 A5 G5 -|A5 - B5 C6 D6 - - -|B5 D6 G6 D6 B5 - G5 -|E5 - G5 A5 B5 - E5 -|C6 B5 A5 G5 A5 - D6 -|G5 - - - - - - -' }
  ];
  var CHORD = { C: [48, 52, 55], Am: [45, 48, 52], F: [41, 45, 48], G: [43, 47, 50], Em: [40, 43, 47], Dm: [38, 41, 45], Bb: [46, 50, 53], D: [38, 42, 45], Bm: [47, 50, 54], A: [45, 49, 52], Gm: [43, 46, 50], E: [40, 44, 47], 'F#m': [42, 45, 49] };
  function midi(n){ var m = /^([A-G])([#b]?)(\d)$/.exec(n), base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; return m ? 12 * (+m[3] + 1) + base[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : 0; }
  function hz(m){ return 440 * Math.pow(2, (m - 69) / 12); }
  var MUS = null;
  function env(g, at, a, peak, len){ g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + a); g.gain.setTargetAtTime(0.0001, at + a, len); }
  function osc(type, f, at, end, out, det){ var o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at); if (det) o.detune.setValueAtTime(det, at); o.connect(out); o.start(at); o.stop(end); return o; }
  /* One note of the tune, in the voice of this tune's instrument. */
  function musLead(inst, f, at, len){
    var g = AC.createGain(), end = at + len + 1.2, lp, v, lf, lg;
    g.connect(MUS.bus);
    if (inst === 'marimba'){ env(g, at, 0.005, 0.13, 0.22); osc('sine', f, at, end, g); var g2 = AC.createGain(); env(g2, at, 0.003, 0.03, 0.05); g2.connect(MUS.bus); osc('sine', f * 4, at, at + 0.4, g2); }
    else if (inst === 'flute'){ env(g, at, 0.07, 0.07, len * 0.5); v = osc('sine', f, at, end, g); osc('triangle', f * 2, at, end, g, 3);
      lf = AC.createOscillator(); lg = AC.createGain(); lf.frequency.value = 5; lg.gain.value = 7; lf.connect(lg); lg.connect(v.detune); lf.start(at); lf.stop(end); }
    else if (inst === 'box'){ env(g, at, 0.004, 0.06, 0.5); osc('sine', f, at, end, g); osc('sine', f * 2.01, at, end, g); }
    else { lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2600, at); lp.frequency.exponentialRampToValueAtTime(500, at + 0.4); lp.connect(g); env(g, at, 0.005, 0.09, 0.2); osc('triangle', f, at, end, lp); osc('sine', f * 2, at, at + 0.3, lp); }
  }
  function musBass(f, at, len){ var g = AC.createGain(), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; g.connect(MUS.dry); lp.connect(g); env(g, at, 0.01, 0.12, len * 0.45); osc('triangle', f, at, at + len + 0.6, lp); }
  function musPad(ch, at, len){ var g = AC.createGain(); g.connect(MUS.bus); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.018, at + 0.4); g.gain.setTargetAtTime(0.0001, at + len - 0.2, 0.25); ch.forEach(function(m){ osc('sine', hz(m + 12), at, at + len + 1, g, -5); osc('sine', hz(m + 12), at, at + len + 1, g, 5); }); }
  function musKick(at, lv){ var g = AC.createGain(), o = AC.createOscillator(); o.frequency.setValueAtTime(110, at); o.frequency.exponentialRampToValueAtTime(45, at + 0.14); env(g, at, 0.004, lv || 0.16, 0.06); o.connect(g); g.connect(MUS.dry); o.start(at); o.stop(at + 0.4); }
  function musShake(at, v){ var s2 = AC.createBufferSource(), g = AC.createGain(), hp = AC.createBiquadFilter(); s2.buffer = MUS.noise; hp.type = 'highpass'; hp.frequency.value = 7000; s2.connect(hp); hp.connect(g); g.connect(MUS.dry); env(g, at, 0.003, v, 0.025); s2.start(at); s2.stop(at + 0.12); }
  /* A hand clap on the backbeat and a little bell sparkle: the tunes sound happy and bouncy, not sleepy. */
  function musPluck(f, at){ var g = AC.createGain(); g.connect(MUS.bus); env(g, at, 0.004, 0.045, 0.35); osc('triangle', f, at, at + 1.1, g); osc('sine', f * 2, at, at + 0.4, g); }
  function musClap(at){ var s2 = AC.createBufferSource(), g = AC.createGain(), bp = AC.createBiquadFilter(); s2.buffer = MUS.noise; bp.type = 'bandpass'; bp.frequency.value = 1600; bp.Q.value = 0.9; s2.connect(bp); bp.connect(g); g.connect(MUS.dry); env(g, at, 0.002, 0.07, 0.05); s2.start(at); s2.stop(at + 0.18); }
  function musSparkle(f, at){ var g = AC.createGain(); g.connect(MUS.bus); env(g, at, 0.003, 0.018, 0.12); osc('sine', f, at, at + 0.5, g); }
  /* Spain has its own tunes: Spanish guitar on the Andalusian chords, and a sunny plaza waltz. */
  var TUNES_ES = [
    { name: 'Costa del Sol', bpm: 104, inst: 'pluck', chords: ['Am', 'G', 'F', 'E', 'Am', 'G', 'F', 'E'],
      mel: 'E5 - D5 C5 B4 - A4 -|D5 - C5 B4 A4 - G4 -|C5 - B4 A4 G4 - F4 -|E4 - F4 G#4 B4 - - -|A4 C5 E5 - D5 C5 B4 -|B4 D5 G5 - F5 E5 D5 -|C5 - A4 - F5 - E5 D5|E5 - - - G#4 - - -' },
    { name: 'Plaza Mayor', bpm: 92, inst: 'marimba', chords: ['Dm', 'C', 'Bb', 'A', 'Dm', 'C', 'Bb', 'A'],
      mel: 'A4 - D5 - F5 - E5 D5|E5 - C5 - G4 - - -|F4 - Bb4 - D5 - C5 Bb4|A4 - C#5 - E5 - - -|D5 F5 A5 - G5 F5 E5 -|E5 G5 C5 - E5 D5 C5 -|Bb4 - D5 - G5 F5 E5 D5|C#5 - - - A4 - - -' },
    { name: 'Siesta', bpm: 70, inst: 'flute', chords: ['C', 'Am', 'Dm', 'G', 'C', 'Am', 'F', 'G'],
      mel: 'E5 - - D5 C5 - - -|A4 - - C5 E5 - - -|F5 - - E5 D5 - - -|B4 - - - G4 - - -|C5 - E5 - G5 - - E5|A4 - C5 - E5 - - -|F5 - E5 - D5 - C5 -|D5 - - - - - - -' }
  ];
  function tuneOf(k){ var LIST = (IS && IS.island === 'texas') ? TUNES_TX : (IS && IS.island === 'spain') ? TUNES_ES : TUNES, T = LIST[k % LIST.length]; if (!T.notes) T.notes = T.mel.replace(/\|/g, ' ').trim().split(/\s+/); return T; }
  /* The background: a real little tune (Dec 2026 – Adam: "the pulse is horrible"). Each tune plays its own melody on its own
     instrument (marimba, flute, music box, soft pluck) over a bouncy bass, warm chords and a light drum – like a kids' cartoon.
     The tune changes every couple of loops. It drops to half volume while a chat, a question or a house is open, and speeds up
     a little when the Star Tree is nearly lit. */
  function musicStep(){
    var T = tuneOf(MUS.k), g = IS && IS.g, near = g && !g.lit && g.need > 2 && g.got >= g.need - 2, step, i, at, ch, b, bar, n, len, j, duck;
    duck = !!(IS && (IS.chat || IS.ridePlay || IS.inside || IS.qq || IS.book || IS.typing));
    if (MUS.duck !== duck){ MUS.duck = duck; try { MUS.out.gain.setTargetAtTime(duck ? 0.5 : 1, AC.currentTime, 0.25); } catch (e) {} }
    if (musicTrackStep()) return;      /* the real music tracks; the little tune below only plays if they can't be loaded */
    while (MUS.next < AC.currentTime + 0.5){
      if (MUS.i > 0 && MUS.i % (T.notes.length * 2) === 0){ MUS.k++; MUS.i = 0; T = tuneOf(MUS.k); }
      step = 60 / ((T.bpm || 96) * (near ? 1.12 : 1)) / 2;
      i = MUS.i; b = i % 8; bar = Math.floor(i / 8); at = MUS.next; ch = CHORD[T.chords[bar % T.chords.length]];
      /* the tune */
      n = T.notes[i % T.notes.length];
      if (n && n !== '-'){ len = 1; for (j = i + 1; j < i + 8 && T.notes[j % T.notes.length] === '-'; j++) len++; musLead(T.inst, hz(midi(n)), at, step * len); }
      /* chords: soft, once a bar */
      if (b === 0) musPad(ch, at, step * 8);
      /* bass: root on 1, fifth on 3, octave bounce */
      if (b === 0) musBass(hz(ch[0]), at, step * 1.6);
      if (b === 3) musBass(hz(ch[0] + 7), at, step * 0.9);
      if (b === 4) musBass(hz(ch[0] + 12), at, step * 1.6);
      if (b === 6) musBass(hz(ch[0] + 7), at, step * 0.9);
      /* light drums: kick on 1 and 3, clap on 2 and 4, shaker on the off-beats */
      if (b === 0 || b === 4) musKick(at, 0.11);
      if (b === 2 || b === 6) musClap(at);
      if (b % 2) musShake(at, 0.012);
      MUS.i++; MUS.next += step;
    }
  }
  /* Proper music (Dec 2026, made with vidIQ, royalty-free): one track for Star Island, and one for each kind of land.
     Loaded once, looped, and crossfaded when you walk from one land into another. */
  var TRACKS = {};
  function trackFor(){
    var z = IS && IS.zoneIn, isl = IS && IS.island;
    if (z === 'snow' || isl === 'ice') return 'snow';
    if (z === 'mega' || isl === 'volcano') return 'mega';
    if (z === 'forest' || z === 'wood' || isl === 'jungle') return 'woods';
    return 'star';
  }
  /* A different track every minute, starting with the one for the land you are in (Adam, 27 Dec 2026: "After 1 minute can you change the music"). */
  var TRACK_ALL = ['star', 'woods', 'mega', 'snow'];
  function trackNow(){ var home = trackFor(), L; if (MUS.home !== home){ MUS.home = home; MUS.homeAt = AC.currentTime; } L = [home].concat(TRACK_ALL.filter(function(q){ return q !== home; })); return L[Math.floor((AC.currentTime - MUS.homeAt) / 60) % L.length]; }
  function musicTrackStep(){
    var k = trackNow(), T = TRACKS[k], src, g, old;
    if (!T){ T = TRACKS[k] = { loading: true };
      try { fetch('music/' + k + '.mp3').then(function(r){ if (!r.ok) throw new Error('no'); return r.arrayBuffer(); }).then(function(ab){ return new Promise(function(res, rej){ AC.decodeAudioData(ab, res, rej); }); }).then(function(b){ T.buf = b; T.loading = false; }).catch(function(){ T.failed = true; }); } catch (e) { T.failed = true; } }
    if (T.failed) return !!MUS.src;
    if (!T.buf) return true;                 /* quiet for a moment while it loads */
    if (MUS.trackK === k) return true;
    old = MUS.src; MUS.trackK = k;
    if (old){ try { old.g.gain.setTargetAtTime(0.0001, AC.currentTime, 0.6); old.s.stop(AC.currentTime + 3); } catch (e) {} }
    src = AC.createBufferSource(); src.buffer = T.buf; src.loop = true; g = AC.createGain(); g.gain.value = 0.0001; src.connect(g); g.connect(MUS.out);
    g.gain.setTargetAtTime(0.42, AC.currentTime + 0.05, 0.6); src.start(AC.currentTime + 0.05);
    MUS.src = { s: src, g: g }; Object.keys(TRACKS).forEach(function(q){ if (q !== k && TRACKS[q].buf) delete TRACKS[q]; });      /* only one kept ready, so the iPad has room */
    return true;
  }
  function isleMusic(on){
    var d, fb, wet, i, data;
    if (MUS && MUS.src){ try { MUS.src.s.stop(AC.currentTime + 1); } catch (e) {} }
    if (MUS){ clearInterval(MUS.timer); try { MUS.out.gain.setTargetAtTime(0.0001, AC.currentTime, 0.3); } catch (e) {} MUS = null; }
    if (!on || !V.sound || still()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended' && AC.resume) AC.resume();
      MUS = { k: Math.floor(Math.random() * TUNES.length), i: 0, next: AC.currentTime + 0.4, began: AC.currentTime, out: AC.createGain(), bus: AC.createGain(), dry: AC.createGain() };
      MUS.out.gain.value = 1; MUS.out.connect(sfxMaster());
      d = AC.createBiquadFilter(); d.type = 'lowpass'; d.frequency.value = 2600; d.connect(MUS.out);
      MUS.dry.connect(d); MUS.bus.connect(d);
      fb = AC.createDelay(1); fb.delayTime.value = 60 / Math.max(116, tuneOf(MUS.k).bpm * 1.25) * 0.75; wet = AC.createGain(); wet.gain.value = 0.22; var loop = AC.createGain(); loop.gain.value = 0.3;
      MUS.bus.connect(fb); fb.connect(loop); loop.connect(fb); fb.connect(wet); wet.connect(d);
      MUS.noise = AC.createBuffer(1, AC.sampleRate * 0.2, AC.sampleRate); data = MUS.noise.getChannelData(0); for (i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      MUS.timer = setInterval(function(){ if (!IS || IS.step !== 'play'){ isleMusic(false); return; } if (MUS) musicStep(); }, 150);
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
      s = isleProj(p.x, p.y + 2.3 * AV + 0.9 + growOver(p), p.z); if (!s){ el.hidden = true; continue; }
      if (el.textContent !== p.emo.icon) el.textContent = p.emo.icon;
      el.hidden = false; el.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px) translate(-50%,-100%) scale(' + Math.min(1, p.emo.t * 6).toFixed(2) + ')';
    }
  }
  /* ---------- bikes, scooters and prams ---------- */
  function wheel(x, y, z, r, spin, c){ igPush(); igT(x, y, z); igRX(spin); igCube(0, 0, 0, 0.06, r * 2, r * 0.8, c); igCube(0, 0, 0, 0.06, r * 0.8, r * 2, c); igCube(0, 0, 0, 0.065, r * 1.6, r * 1.6, c); igCube(0, 0, 0, 0.07, r * 0.4, r * 0.4, [0.8, 0.8, 0.85]); igPop(); }
  function wheel3(x, y, z, r, spin, w){
    var i;
    igPush(); igT(x, y, z); igRZ(Math.PI / 2);
    igCyl(0, 0, 0, r * 2, w, r * 2, [0.1, 0.1, 0.13]); igCyl(0, 0, 0, r * 1.62, w * 1.06, r * 1.62, [0.82, 0.84, 0.88]); igCyl(0, 0, 0, r * 1.44, w * 1.1, r * 1.44, [0.16, 0.17, 0.22]); igCyl(0, 0, 0, r * 0.36, w * 1.5, r * 0.36, [0.8, 0.8, 0.85]);
    igPop();
    igPush(); igT(x, y, z); igRX(spin);
    for (i = 0; i < 3; i++){ igPush(); igRX(i * Math.PI / 3); igCube(0, 0, 0, w * 0.5, r * 1.5, 0.022, [0.85, 0.86, 0.9]); igPop(); }
    igPop();
  }
  /* The new look's bike, scooter and pram are sized for the heroes (about 1.45 tall, legs 0.45 long). The riding poses (hdRidePose)
     read these same numbers, so hands meet grips and feet meet pedals. y is up from the ground, z is forwards from the rider. */
  var RF = {
    bike: { R: 0.29, zr: -0.44, zf: 0.5, bb: [0.31, -0.02], cr: 0.1, px: 0.135, gear: 0.3, hip: [0.63, -0.17], sad: [0.585, -0.19], bar: [0.85, 0.33], grip: 0.2 },
    scoot: { R: 0.075, zr: -0.3, zf: 0.45, deck: 0.1, bar: [0.7, 0.37], grip: 0.17 },
    pram: { fw: 0.82, bar: [0.62, -0.45], grip: 0.15 }
  };
  function tube(x0, y0, z0, x1, y1, z1, w, c){      /* a round bar from one point to another */
    var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, l = Math.sqrt(dx * dx + dy * dy + dz * dz);
    igPush(); igT((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    if (Math.abs(dx) > l * 0.999) igRZ(-Math.PI / 2 * (dx > 0 ? 1 : -1)); else { igRX(Math.atan2(dz, dy)); if (dx) igRZ(-Math.asin(Math.max(-1, Math.min(1, dx / l)))); }
    igCyl(0, 0, 0, w, l, w, c); igPop();
  }
  function isleRide(k, x, y, z, yaw, spin, col, old){
    igPush(); igT(x, y, z); igRY(yaw);
    if (k === 'boat'){
      /* a speed boat: pointed hull, a windscreen, a stripe and an engine on the back */
      var hull2 = [0.98, 0.98, 1];
      igRound(0, 0.3, 0, 1.6, 0.7, 3.8, hull2); igRound(0, 0.32, 1.7, 1.0, 0.6, 1.2, hull2); igCube(0, 0.42, 0, 1.64, 0.14, 3.4, col);
      igCube(0, 0.72, -0.4, 1.3, 0.12, 2, [0.25, 0.25, 0.3]); igCube(0, 1.0, 0.75, 1.3, 0.45, 0.06, [0.6, 0.85, 1], 0, 0.6);
      igCube(0, 0.7, -1.95, 0.5, 0.7, 0.5, [0.15, 0.15, 0.18]); igCube(0, 0.25, -2.2, 0.15, 0.6, 0.2, [0.3, 0.3, 0.35]);
      if (spin) for (var wk = 0; wk < 3; wk++) igCube(0, 0.02, -2.6 - wk * 0.7, 1.2 + wk * 0.5, 0.04, 0.5, [0.92, 0.97, 1], 0, 0.6 - wk * 0.17);
      igPop(); return;
    }
    if (k === 'plane'){
      /* a little stunt plane: bright body, two wings, a tail and a spinning propeller */
      var wc = [Math.min(1, col[0] * 0.75 + 0.25), Math.min(1, col[1] * 0.75 + 0.25), Math.min(1, col[2] * 0.75 + 0.25)];
      igRound(0, 0.75, 0, 0.95, 0.85, 3.4, col); igRound(0, 0.75, 1.7, 0.7, 0.62, 0.7, [0.95, 0.95, 0.98]);
      igCube(0, 0.62, 0.3, 5.6, 0.14, 1.2, wc); igCube(0, 1.5, 0.3, 4.6, 0.1, 1, wc); [-1.8, 1.8].forEach(function(dx){ igCube(dx, 1.06, 0.3, 0.08, 0.86, 0.08, [0.3, 0.3, 0.35]); });
      igCube(0, 1.3, -1.6, 0.1, 1, 0.8, col); igCube(0, 0.95, -1.65, 2, 0.1, 0.6, wc);
      igPush(); igT(0, 0.75, 2.08); igRZ((IS.t || 0) * 28); igCube(0, 0, 0, 2, 0.16, 0.05, [0.2, 0.2, 0.24]); igPop(); igSph(0, 0.75, 2.1, 0.18, 0.18, 0.18, [0.9, 0.2, 0.2]);
      [-0.7, 0.7].forEach(function(dx){ igCube(dx, 0.32, 0.8, 0.06, 0.5, 0.06, [0.3, 0.3, 0.35]); wheel(dx, 0.2, 0.8, 0.2, spin, [0.12, 0.12, 0.16]); });
      igCube(0, 1.18, 0.4, 0.7, 0.3, 0.06, [0.6, 0.85, 1], 0, 0.6);
      igPop(); return;
    }
    if (k === 'bike' && IS && IS.island === 'texas'){
      /* in Texas the bikes are horses */
      var hc = [[0.5, 0.3, 0.16], [0.92, 0.9, 0.86], [0.25, 0.18, 0.14], [0.7, 0.5, 0.3]][Math.abs(Math.round(col[0] * 10 + col[2] * 7)) % 4], la = Math.sin(spin * 1.5) * 0.5;
      [[-0.22, 0.45, la], [0.22, 0.45, -la], [-0.22, -0.45, -la], [0.22, -0.45, la]].forEach(function(l){ igPush(); igT(l[0], 0.62, l[1]); igRX(l[2]); igCube(0, -0.3, 0, 0.14, 0.62, 0.14, hc); igCube(0, -0.6, 0.02, 0.16, 0.1, 0.18, [0.15, 0.12, 0.1]); igPop(); });
      igRound(0, 0.86, 0, 0.62, 0.52, 1.3, hc); igPush(); igT(0, 1.1, 0.62); igRX(-0.7); igCube(0, 0.25, 0, 0.3, 0.6, 0.34, hc); igPop(); igRound(0, 1.42, 0.92, 0.32, 0.32, 0.62, hc);
      igCube(0, 1.3, 0.55, 0.08, 0.5, 0.6, [0.15, 0.12, 0.1]); igCube(0, 0.9, -0.72, 0.1, 0.5, 0.12, [0.15, 0.12, 0.1]); igCube(0, 1.12, -0.05, 0.66, 0.1, 0.5, [0.55, 0.2, 0.15]);
      igPop(); return;
    }
    if (k === 'bike' && NEW3D && HD && !old){
      /* a proper child's bike in the new look: round tyres with spokes, a frame, saddle, handlebars with grips, a chain, and pedals
         that go round with the wheels. It is sized for the heroes, and the rider's hands, seat and feet use these same numbers (RF) */
      var F = RF.bike, R = F.R, by = F.bb[0], bz = F.bb[1], hy = F.bar[0], hz = F.bar[1], steel = [0.8, 0.82, 0.87], dk = [0.13, 0.13, 0.17], ph = spin * F.gear,
        ax = function(y){ return F.zf + (hz - F.zf) * (y - R) / (hy - R); }, h0 = R * 2 + 0.02, h1 = hy - 0.11,
        sy = F.sad[0] - 0.03, sz = F.sad[1] + 0.02, cy = by + (sy - by) * 0.7, cz = bz + (sz - bz) * 0.7;
      wheel3(0, R, F.zf, R, spin * 1.25, 0.065); wheel3(0, R, F.zr, R, spin * 1.25, 0.065);
      tube(0, by, bz, 0, sy, sz, 0.055, col); tube(0, cy, cz, 0, h1 - 0.02, ax(h1 - 0.02), 0.055, col); tube(0, by, bz, 0, h0 + 0.03, ax(h0 + 0.03), 0.06, col);      /* seat tube, top tube, down tube */
      tube(0, h0 - 0.02, ax(h0 - 0.02), 0, h1 + 0.02, ax(h1 + 0.02), 0.075, col);      /* head tube */
      [-0.05, 0.05].forEach(function(dx){ tube(dx, by, bz, dx, R, F.zr, 0.03, col); tube(dx, cy, cz, dx, R, F.zr, 0.028, col); tube(dx, h0, ax(h0), dx, R, F.zf, 0.035, steel); });      /* stays and the fork */
      igCube(0, h0 - 0.01, ax(h0 - 0.01), 0.14, 0.035, 0.05, steel);
      tube(0, h1, ax(h1), 0, hy, hz, 0.04, steel); tube(-0.26, hy, hz, 0.26, hy, hz, 0.038, steel);      /* stem and handlebars */
      igRound(-F.grip, hy, hz, 0.11, 0.058, 0.058, dk); igRound(F.grip, hy, hz, 0.11, 0.058, 0.058, dk);
      igRound(0, F.sad[0], F.sad[1] - 0.03, 0.15, 0.05, 0.24, dk); igRound(0, F.sad[0] - 0.004, F.sad[1] + 0.09, 0.085, 0.042, 0.12, dk);      /* saddle */
      igPush(); igT(0.05, by, bz); igRZ(Math.PI / 2); igCyl(0, 0, 0, 0.17, 0.02, 0.17, steel); igPop();      /* chainring and chain */
      igPush(); igT(0.05, R, F.zr); igRZ(Math.PI / 2); igCyl(0, 0, 0, 0.08, 0.02, 0.08, steel); igPop();
      tube(0.05, by + 0.08, bz, 0.05, R + 0.036, F.zr, 0.014, dk); tube(0.05, by - 0.08, bz, 0.05, R - 0.036, F.zr, 0.014, dk);
      igPush(); igT(0, by, bz); igRX(ph);      /* cranks and pedals */
      igCube(0.085, 0, F.cr / 2, 0.024, 0.034, F.cr + 0.02, steel); igCube(-0.085, 0, -F.cr / 2, 0.024, 0.034, F.cr + 0.02, steel);
      igPush(); igT(F.px, 0, F.cr); igRX(-ph); igRound(0, 0, 0, 0.1, 0.028, 0.08, dk); igPop(); igPush(); igT(-F.px, 0, -F.cr); igRX(-ph); igRound(0, 0, 0, 0.1, 0.028, 0.08, dk); igPop();
      igPop();
      igCube(0, R * 2 + 0.035, F.zr - 0.03, 0.05, 0.012, 0.2, col); igCube(0, R + 0.03, F.zr - R - 0.012, 0.045, 0.04, 0.012, [0.95, 0.15, 0.15], 0.6);      /* a little back mudguard and a red reflector */
    } else if (k === 'bike'){
      wheel(0, 0.36, 0.62, 0.36, spin, [0.15, 0.15, 0.2]); wheel(0, 0.36, -0.62, 0.36, spin, [0.15, 0.15, 0.2]);
      igCube(0, 0.62, 0, 0.08, 0.08, 1.2, col); igPush(); igT(0, 0.55, -0.3); igRX(0.5); igCube(0, 0, 0, 0.08, 0.5, 0.08, col); igPop(); igPush(); igT(0, 0.6, 0.5); igRX(-0.35); igCube(0, 0.1, 0, 0.08, 0.6, 0.08, col); igPop();
      igCube(0, 0.86, -0.36, 0.2, 0.08, 0.32, [0.15, 0.15, 0.2]); igCube(0, 0.98, 0.58, 0.62, 0.07, 0.07, [0.3, 0.3, 0.35]); igCube(0, 0.36, 0, 0.12, 0.12, 0.12, [0.5, 0.5, 0.55]);
    } else if (k === 'scooter' && NEW3D && HD && !old){
      /* a kick scooter: a low deck between two small wheels, a tall steering column and a T-bar with grips */
      var G = RF.scoot, st2 = [0.82, 0.84, 0.89], dk2 = [0.13, 0.13, 0.17], gy = G.bar[0], gz = G.bar[1], zm = (G.zr + G.zf) / 2 - 0.04;
      wheel3(0, G.R, G.zf, G.R, spin * 2, 0.045); wheel3(0, G.R, G.zr, G.R, spin * 2, 0.045);
      igRound(0, G.deck - 0.02, zm, 0.17, 0.036, G.zf - G.zr - 0.2, col); igRound(0, G.deck - 0.004, zm, 0.12, 0.02, G.zf - G.zr - 0.3, dk2);      /* deck and its grip tape */
      igPush(); igT(0, G.R * 2 + 0.012, G.zr + 0.01); igRX(0.35); igRound(0, 0, 0, 0.075, 0.018, 0.15, col); igPop();      /* back mudguard (the brake) */
      tube(0, G.deck - 0.02, G.zf - 0.2, 0, G.R * 2 + 0.05, G.zf - 0.03, 0.06, col);      /* the neck up to the steering column */
      [-0.04, 0.04].forEach(function(dx){ igCube(dx, G.R + 0.03, G.zf, 0.012, G.R * 2 + 0.02, 0.05, st2); });
      tube(0, G.R * 2 + 0.02, G.zf - 0.01, 0, gy, gz, 0.042, st2); igPush(); igT(0, gy * 0.56, G.zf - 0.01 + (gz - G.zf + 0.01) * 0.52); igRX(Math.atan2(gz - G.zf + 0.01, gy - G.R * 2 - 0.02)); igCyl(0, 0, 0, 0.06, 0.07, 0.06, col); igPop();      /* column and its clamp */
      tube(-0.22, gy, gz, 0.22, gy, gz, 0.038, st2); igRound(-G.grip, gy, gz, 0.1, 0.058, 0.058, dk2); igRound(G.grip, gy, gz, 0.1, 0.058, 0.058, dk2);
    } else if (k === 'scooter'){
      wheel(0, 0.13, 0.42, 0.13, spin, [0.15, 0.15, 0.2]); wheel(0, 0.13, -0.42, 0.13, spin, [0.15, 0.15, 0.2]);
      igCube(0, 0.2, 0, 0.3, 0.06, 0.82, col); igCube(0, 0.62, 0.46, 0.07, 0.86, 0.07, [0.75, 0.75, 0.8]); igCube(0, 1.04, 0.46, 0.56, 0.07, 0.07, col); igCube(-0.28, 1.04, 0.46, 0.08, 0.1, 0.1, [0.15, 0.15, 0.2]); igCube(0.28, 1.04, 0.46, 0.08, 0.1, 0.1, [0.15, 0.15, 0.2]);
    } else if (NEW3D && HD && !old){
      /* a dolly's pram: four round wheels, a rounded body with a trim, a hood at the pushing end, the baby tucked in, and a handle at hand height */
      var Q = RF.pram, st3 = [0.8, 0.82, 0.87], cream = [1, 0.97, 0.9], hood = [col[0] * 0.78, col[1] * 0.78, col[2] * 0.78], qy = Q.bar[0], qz = Q.bar[1];
      [-1, 1].forEach(function(s2){ wheel3(s2 * 0.2, 0.1, 0.2, 0.1, spin * 1.6, 0.045); wheel3(s2 * 0.2, 0.1, -0.2, 0.1, spin * 1.6, 0.045); tube(s2 * 0.17, 0.1, 0.2, s2 * 0.15, 0.3, -0.06, 0.022, st3); tube(s2 * 0.17, 0.1, -0.2, s2 * 0.15, 0.3, 0.06, 0.022, st3); });
      tube(-0.2, 0.1, 0.2, 0.2, 0.1, 0.2, 0.02, st3); tube(-0.2, 0.1, -0.2, 0.2, 0.1, -0.2, 0.02, st3);
      igRound(0, 0.4, 0.02, 0.4, 0.24, 0.62, col); igRound(0, 0.485, 0.02, 0.41, 0.05, 0.63, cream);      /* the body and its trim */
      igRound(0, 0.5, 0.16, 0.3, 0.07, 0.3, [0.72, 0.86, 1]);      /* blanket */
      igSph(0, 0.55, -0.02, 0.17, 0.17, 0.17, [0.98, 0.86, 0.74]); igCube(-0.035, 0.56, 0.062, 0.022, 0.028, 0.008, [0.12, 0.1, 0.2]); igCube(0.035, 0.56, 0.062, 0.022, 0.028, 0.008, [0.12, 0.1, 0.2]); igSph(0, 0.615, -0.07, 0.165, 0.1, 0.14, cream);      /* the baby and a bonnet */
      igPush(); igT(0, 0.5, -0.17); igRX(-0.35); igSph(0, 0, 0, 0.43, 0.46, 0.34, hood); igCube(0, 0.02, 0.165, 0.42, 0.02, 0.02, cream); igPop();      /* hood */
      [-1, 1].forEach(function(s2){ tube(s2 * Q.grip, 0.36, -0.24, s2 * Q.grip, qy, qz, 0.024, st3); });
      tube(-Q.grip - 0.02, qy, qz, Q.grip + 0.02, qy, qz, 0.03, st3); igRound(0, qy, qz, Q.grip * 2 - 0.04, 0.05, 0.05, [0.13, 0.13, 0.17]);      /* the handle */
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
  function bubbleUp(){ var b = document.querySelector('#isle .ibub'); return !!(b && b.childNodes.length && b.style.display !== 'none' && !b.hidden); }
  /* What happened in the last moment, turned into sparkles, sounds and words. */
  function isleEvents(){
    var g = IS.g, t = IS.t, T = ISLE.TREE, gy = ISLE.groundAt(T.x, T.z), ev, p, R, m, i, s, L, c, n;
    while (g.ev.length){
      ev = g.ev.shift(); p = ev.p ? ISLE.byId(g, ev.p) : null;
      if (ev.k === 'jump'){ isleVoice(p, 'jump'); if (p.local) isleSfx('jump'); }
      else if (ev.k === 'bump') bumpFx(ev, p);
      else if (ev.k === 'ouch') ouchFx(ev, p);
      else if (ev.k === 'land'){ growLand(p, ev.big); IS.land[p.id] = t; islePuff(p.x, p.y + 0.1, p.z, ev.big ? 14 : 5, [1, 1, 1], ev.big ? 2.4 : 1.2, 0, ev.big ? 0.2 : 0.14); isleVoice(p, 'land'); }
      else if (ev.k === 'trick'){
        if (ev.t === 'flip' || ev.t === 'back') growTask(p, 'flip');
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
      else if (ev.k === 'race'){ L = NPC_NAMES[ev.n]; IS.flag = { x: ev.x, z: ev.z, t: t }; isleToast('Ready… steady… GO! 🏁 Race ' + L.name + ' to the flag!', 2.4); speakOk('Ready, steady, go!', BOTS[ev.n].id); }
      else if (ev.k === 'raced'){ L = NPC_NAMES[ev.n]; IS.flag = null; if (ev.won){ isleSfx('yes'); jingle(false); isleConfetti(p.x, p.y + 2, p.z, 40); isleFlash(); IS.cheer[p.id] = t + 1.5; isleToast(nameOf(p) + ' won the race! 🏆', 3); speakOk('You beat me! You are so fast!', BOTS[ev.n].id); } else { isleSfx('no'); isleToast(L.name + ' won the race! Have another go! 🏁', 3); speakOk('I won! Want to race again?', BOTS[ev.n].id); } }
      else if (ev.k === 'wheee'){ isleSfx('', [[500, 1400, 0.6, 'sine', 0.06]]); if (p.local) kidSay(p, pickNew(['Wheeeee!', 'Woohoo! So fast!', 'Zoooom!', 'Faster faster!'], 'whee'), false); }
      else if (ev.k === 'slip'){ IS.slips = (IS.slips || 0) + 1; isleSfx('', [[700, 300, 0.5, 'sine', 0.07], [300, 900, 0.3, 'sine', 0.05, 0.45]]); if (p.local) kidSay(p, pickNew(['Whoaaa!', 'Wheeee! Oops!', 'Slippy slidey!', 'Woah, it’s icy!', 'Uh-oh! Bump!'], 'slip'), false); islePuff(p.x, p.y + 0.2, p.z, 10, [0.9, 0.96, 1], 2, 0.3, 0.12); }
      else if (ev.k === 'horn'){ if (isCar(ev.r)) carTurbo(p); else rescueSiren(ev.r); }
      else if (ev.k === 'beep'){ if (p && p.local) rescueJam(p); if (p && p.local) isleSfx('', [[980, 980, 0.16, 'square', 0.014], [980, 980, 0.16, 'square', 0.014, 0.34], [980, 980, 0.16, 'square', 0.014, 0.68]]); }
      else if (ev.k === 'ride'){ isleSfx(ev.on ? 'yes' : 'pop'); if (ev.on && p.local){ growTask(p, 'ride'); IS.rode = (IS.rode || 0) + 1; if (isCar(ev.r)) isleToast('🏎️ ' + RESCUE[ev.r].name + '! Tap Turbo to zoom!', 3); else if (RESCUE[ev.r]){} else if (ev.r === 'plane') isleToast('✈️ Go fast to take off! Tap Jump to fly higher. Slow down to land.', 4); else if (ev.r === 'boat') isleToast('🚤 Vroom! Tap Jump to go faster!', 3); else if (IS.rode < 4) isleToast(ev.r === 'pram' ? 'Pushing the pram! 👶' : ev.r === 'bike' && IS.island === 'texas' ? 'Giddy up! 🐎 Yee-haw!' : ev.r === 'bike' ? 'On the bike! 🚲 Zoom!' : 'On the scooter! 🛴', 2); } }
      else if (ev.k === 'arm'){
        L = NPC_NAMES[ev.n];
        if (ev.won){ isleSfx('yes'); jingle(false); isleConfetti(p.x, p.y + 2, p.z, 36); isleFlash(); isleToast(nameOf(p) + ' beat ' + L.name + '! 💪', 3); if (V.sound && canSay()) say('You won! You are so strong!'); }
        else { isleSfx('no'); isleToast(L.name + ' won this time. Have another go!', 3); }
      }
      else if (ev.k === 'splash'){ sfx('splat'); if (p.local) isleSfx('hurt'); islePuff(ev.x, 0.2, ev.z, 16, [0.85, 0.95, 1], 5, 0.3, 0.2); }
      else if (ev.k === 'back') islePuff(p.x, p.y + 0.8, p.z, 8, [1, 1, 1], 2, 0.6, 0.16);
      else if (ev.k === 'ask'){
        isleSfx('pop'); IS.miss[p.id] = 0;
        if (ev.st === 'hill'){ IS.plat = [0, 0, 0]; IS.platText = g.hill.opts.map(String); }
        else { R = g.rings.filter(function(x){ return x.id === ev.st; })[0]; IS.men[R.id] = R.opts.map(function(v){ return { up: t, out: 0, how: '', text: String(v), kid: p.kid }; }); }
      }
      else if (ev.k === 'right'){
        if (p.local) stat(p, 'm');
        IS.streak[p.id] = (IS.streak[p.id] || 0) + 1; isleConfetti(p.x, p.y + 1.6, p.z, 18);
        if (IS.streak[p.id] === 3 || IS.streak[p.id] === 5 || IS.streak[p.id] === 10){ isleToast((g.players.length > 1 ? nameOf(p) + ': ' : '') + IS.streak[p.id] + ' in a row! 🔥', 2); isleConfetti(p.x, p.y + 2, p.z, 30); }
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
        IS.cheer[p.id] = t + 1.7; jingle(false); isleToast('A star for ' + nameOf(p) + '!'); earn(p, 5, 20);
      }
      else if (ev.k === 'lane'){
        IS.rise[ev.ci + '|' + ev.li] = t; isleSfx('pop');
      }
      else if (ev.k === 'step'){ isleSfx('step'); islePuff(p.x, 0.7, p.z, 7, [1, 0.78, 0.24], 3, 1, 0.13); }
      else if (ev.k === 'crack'){ isleSfx('crack'); IS.sink[ev.ci + '|' + ev.li + '|' + ev.col + '|' + ev.row] = t; }
      else if (ev.k === 'gem'){ isleSfx('gem'); if (p.local) isleShake(); s = ISLE.GEMS[ev.i]; islePuff(s[0], p.y + 1, s[1], 8, [0.3, 0.9, 1], 3, 1, 0.12); if (p.local && !IS.free && !IS.qq && !IS.chat && !freePlay() && IS.t - (IS.lastQQ || -99) > qv(300, 180, 75) && (IS.gemQ = (IS.gemQ || 0) + 1) % qv(4, 3, 2) === 0) qqStart(p, 'gem'); else if (p.local) earn(p, 1, 3); }
      else if (ev.k === 'bridge'){ IS.bridgeT = t; isleSfx('bridge'); isleToast(g.players.length > 1 ? 'Team work! A bridge!' : 'A bridge!'); }
      else if (ev.k === 'team'){ IS.topOn = t + 1.5; IS.fly.push({ x0: ISLE.TEAM.x, y0: 2.7, z0: ISLE.TEAM.z, x1: T.x, y1: gy + 7.35, z1: T.z, t0: t, dur: 1.5, col: [1, 0.78, 0.24] }); jingle(true); isleToast('You found the team star!', 3); g.players.forEach(function(q){ IS.cheer[q.id] = t + 2; }); }
      else if (ev.k === 'lit'){ IS.fire = t + 1.6; IS.endAt = t + 8.5; setTimeout(function(){ isleSfx('boom'); }, 1600); setTimeout(function(){ isleSfx('boom'); }, 2300); }
      else if (ev.k === 'leash') isleToast('Stay together!');
      else if (ev.k === 'peer'){ isleTagEls(); isleToast(nameOfId(ev.p) + (ev.on ? ' is here!' : ' has gone.'), 3); if (ev.on) isleSfx('yes'); }
      if (IS.net.on && (ev.k === 'star' || ev.k === 'gem' || ev.k === 'bridge' || ev.k === 'team' || ev.k === 'lane' || ev.k === 'step' || ev.k === 'crack' || ev.k === 'peer')) IS.net.dirty = true;
    }
  }
  /* ---------- two iPads: each child walks on their own screen and sees the other ---------- */
  function isleTagEls(){
    var el = $('isle-tags');
    if (!el) return;
    el.textContent = '';
    add(el, IS.g.players.map(function(p, i){ return h('span', { class: 'itag', id: 'isle-tag' + i, 'data-kid': p.kid }, h('i'), nameOf(p)); }));
    el.style.display = IS.g.players.length > 1 ? '' : 'none';      /* no name over your own head when you are on your own */
  }
  function isleHear(name, d){
    var g, p;
    if (!IS || IS.step !== 'play' || !d || !bandOf(d.k)) return;
    g = IS.g;
    if (d.k === g.players[0].id) return;                    /* the same child on two screens: each plays alone */
    if (name === 'bye'){ ISLE.dropRemote(g, d.k); return; }
    p = ISLE.byId(g, d.k);
    if (!p){ p = ISLE.addRemote(g, d.k, bandOf(d.k)); if (!p) return; IS.look[d.k] = isleLookOf(bandOf(d.k), d.lk); IS.net.dirty = true; }
    p.seen = IS.t;
    if (name === 'p'){
      p.tx = +d.x || 0; p.ty = +d.y || 0; p.tz = +d.z || 0; p.tyaw = +d.w || 0; p.speed = +d.s || 0; p.ground = !!d.g; p.dead = d.d ? 1 : 0;
      if (ISLE.TRICK_T[d.tk]){ if (!p.trick || p.trick.k !== d.tk || p.trick.t > +d.tt + 0.3) p.trick = { k: d.tk, t: +d.tt || 0, d: +d.td || 0 }; } else p.trick = null;
      p.rideK = ISLE.RIDE_SPEED[d.rk] ? d.rk : ''; p.mount = ISLE.MOUNT_SPEED[d.mt] ? d.mt : '';
      if (PET_ICON[d.pk] && !petOf(p)){ IS.pets.push({ i: IS.pets.length, k: d.pk, name: nameOf(p) + '’s ' + d.pk, x: p.x, z: p.z, y: p.y, hx: p.x, hz: p.z, yaw: 0, owner: p.id, love: 2, walk: 0, speed: 0, next: 1e9, remote: true }); }
      else if (!PET_ICON[d.pk] && petOf(p) && petOf(p).remote){ IS.pets = IS.pets.filter(function(q){ return q.owner !== p.id; }); }
      if (d.em && (!p.emo || p.emo.k !== d.em) && +d.et < 0.5){ var E2 = EMOTES.filter(function(e){ return e[0] === d.em; })[0]; if (E2){ p.emo = { k: d.em, t: +d.et || 0, icon: E2[1] }; emoteFx(p, d.em); } }
      if (ISLE.ACT_T[d.ak]){ if (!p.act || p.act.k !== d.ak) p.act = { k: d.ak, t: +d.at || 0, n: -1, pos: +d.ap || 0 }; p.act.pos = +d.ap || 0; } else p.act = null;
    }
    else if (name === 'say' && KID_SAY[+d.i]){ kidSay(p, KID_SAY[+d.i], false); }
    else if (name === 'team' && TEAM_SAY[d.topic] && isNum(d.seed)){ teamStart(p, d.topic, d.seed, false); }
    else if (name === 'teamA' && IS.team && isNum(d.j) && d.n === IS.team.n + 1){ teamAnswer(p, d.j, false); }
    else if (name === 'give' && d.to === g.players[0].id && Array.isArray(d.item)){ g.players[0].hold = { k: String(d.item[0]).slice(0, 6), icon: String(d.item[1]).slice(0, 4), name: String(d.item[2]).slice(0, 30), n: 1 }; isleToast(nameOf(p) + ' gave you ' + d.item[1] + '!', 2.4); }
    else if (name === 'x' && d.to === g.players[0].id){ hi5Pair(ISLE.byId(g, d.k), g.players[0], true); }
    else if (name === 'h'){ if (d.lk) IS.look[d.k] = isleLookOf(bandOf(d.k), d.lk); ISLE.merge(g, d.k, d); }
  }
  function isleTell(full){
    var g = IS.g, p = g.players[0], d;
    function r2(v){ return Math.round(v * 100) / 100; }
    if (full){ d = ISLE.share(g, p); d.lk = { col: IS.look[p.id].col, wear: IS.look[p.id].wear, skin: IS.look[p.id].skin || '', base: IS.look[p.id].base || p.kid, hero: NEW3D ? heroOf(p.id) : '', on: shopOnList(p), grow: growSend(p) }; liveCast('h', d); IS.net.h = IS.t; IS.net.dirty = false; }
    liveCast('p', { k: p.id, x: r2(p.x), y: r2(p.y), z: r2(p.z), w: r2(p.yaw), s: r2(p.speed || 0), g: p.ground ? 1 : 0, d: p.dead > 0 ? 1 : 0, tk: p.trick ? p.trick.k : '', tt: p.trick ? r2(p.trick.t) : 0, td: p.trick && p.trick.d ? p.trick.d : 0, ak: p.act ? p.act.k : '', at: p.act ? r2(p.act.t) : 0, ap: p.act ? r2(p.act.pos || 0) : 0, pk: petOf(p) ? petOf(p).k : '', rk: p.ride >= 0 ? g.rides[p.ride].k : '', em: p.emo ? p.emo.k : '', et: p.emo ? r2(p.emo.t) : 0, mt: p.mount || '' });
    IS.net.p = IS.t;
  }
  function isleLink(dt){
    var g = IS.g, t = IS.t, me = g.players[0], i, q, k, d;
    if (t - IS.net.h > 2 || (IS.net.dirty && t - IS.net.h > 0.3)) isleTell(true);
    else if (t - IS.net.p > (((me.speed || 0) > 0.3 || !me.ground) ? 0.16 : 1)) isleTell(false);
    for (i = g.players.length - 1; i >= 0; i--){
      q = g.players[i]; if (q.local) continue;
      if (t - q.seen > 7){ ISLE.dropRemote(g, q.id); continue; }
      if (Math.abs(q.tx - q.x) + Math.abs(q.tz - q.z) > 22){ islePuff(q.x, q.y + 1, q.z, 14, [0.5, 0.95, 1], 4, 0.9, 0.16); q.x = q.tx; q.y = q.ty; q.z = q.tz; IS.swirl = IS.swirl || {}; IS.swirl[q.id] = t; }      /* they used the map: gone in a swirl, and here in a swirl */
      k = Math.min(1, dt * 10); q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k; q.z += (q.tz - q.z) * k;
      d = q.tyaw - q.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; q.yaw += d * k;
      if (q.ground) q.walk += (q.speed || 0) * dt * 1.9;
      if (q.trick){ q.trick.t += dt; if (q.trick.t > (ISLE.TRICK_T[q.trick.k] || 1) + 0.2) q.trick = null; }
      if (q.act && q.act.n === -2){ q.act.t += dt; if (q.act.t > 1.3) q.act = null; }
    }
  }
  /* ---------- who is playing now: shown on the island picker and the friends' home screen ---------- */
  function lobbyLines(){
    var now = lobbyNow(), mine = (IS && IS.step === 'play' && IS.g) ? IS.g.players.filter(function(p){ return p.local; }).map(function(p){ return p.id; }) : [];
    if (mine.length) now[IS.island] = (now[IS.island] || []).concat(mine.filter(function(k){ return (now[IS.island] || []).indexOf(k) < 0; }));
    return Object.keys(ISLANDS).filter(function(isl){ return now[isl] && now[isl].length; }).map(function(isl){ return { isl: isl, ks: now[isl] }; });
  }
  function lobbyFill(el){
    var L = lobbyLines();
    el.textContent = '';
    add(el, [h('p', { class: 'lobh', text: '🟢 Playing now' }),
      L.length ? L.map(function(x){ return h('p', { class: 'lobrow', 'data-isl': x.isl }, h('span', { class: 'lobic', text: ISLANDS[x.isl].icon }), h('b', { text: ISLANDS[x.isl].name }), ' ' + x.ks.map(nameOfId).join(', ')); })
        : h('p', { class: 'lobrow lobnone', text: liveKey() ? 'Nobody else is on the islands right now.' : 'Connecting…' })]);
  }
  function lobbyBox(){ if (!API) return null; var el = h('div', { class: 'lobby', id: 'lobby-now', role: 'status' }); lobbyFill(el); return el; }
  function lobbyChanged(){ var el = $('lobby-now'); if (el) lobbyFill(el); }
  if (boot) setInterval(function(){ if ($('lobby-now')) lobbyChanged(); }, 3000);
  function isleStep(dt){
    IS.dtLast = dt;
    var g = IS.g, K = IS.keys, two = IS.who.length > 1, t, i, p, pd, mx, mz, b, q, T = ISLE.TREE;
    IS.t += dt; t = IS.t; IS.camDt = (IS.camDt || 0) + dt;
    lbSync(false);
    if (t - (IS.lobT || -9) > 4){ IS.lobT = t; lobbyCast(g.players.filter(function(q){ return q.local; }).map(function(q){ return q.id; }), IS.island); }
    if (!IS.freeTold && t > 2){ IS.freeTold = 1; isleToast(IS.free ? '🏃 Free play! Say ✅ to win coins 🪙' : qLevel() === 0 ? '🙂 Explore and play! Tap someone’s circle to talk' : '🎉 Run, ride and explore for ' + Math.round(freeT() / 60) + ' minutes!', 4.5); }
    else if (IS.freeTold === 1 && !IS.free && t >= freeT()){ IS.freeTold = 2; isleToast('⭐ Question time! Find blue rings and gems to win stars', 4); }
    for (i = 0; i < g.players.length; i++){
      p = g.players[i]; pd = IS.pad[i]; if (!p.local || !pd) continue; mx = pd.mx; mz = pd.mz;
      if (i === 0 || !two){ mx += (K.d ? 1 : 0) - (K.a ? 1 : 0); mz += (K.s ? 1 : 0) - (K.w ? 1 : 0); }
      if (i === 1 || !two){ mx += (K.arrowright ? 1 : 0) - (K.arrowleft ? 1 : 0); mz += (K.arrowdown ? 1 : 0) - (K.arrowup ? 1 : 0); }
      if (IS.inside || IS.zooUI || IS.title || IS.shopUI || IS.mapUI || IS.ridePlay || rescueScene() || growBusy()){ mx = 0; mz = 0; if (rescueScene() || growBusy()) p.ctl.jump = p.ctl.jump2 = false; }
      b = IS.yaw || 0; p.ctl.mx = mx * Math.cos(b) + mz * Math.sin(b); p.ctl.mz = -mx * Math.sin(b) + mz * Math.cos(b);      /* push up = away from the camera, wherever it faces */
      if (p.ctl.side && p.ctl.sx == null){ p.ctl.sx = Math.cos(b) * p.ctl.side; p.ctl.sz = -Math.sin(b) * p.ctl.side; }       /* a side step goes left or right on the screen */
    }
    if (IS.title) titleStep(dt);
    solidStep();
    ISLE.tick(g, dt);
    if (IS.ridePlay) (IS.ridePlay.adv ? advStep : mineStep)(dt); else { roomsStep(); mineNear(); storeNear(); rescueStep(dt); } storeStep(); roomTick(dt); zoneStep(); shopStep(dt); skyStep(dt); growStep(dt);
    if (IS.net.on) isleLink(dt);
    for (i = IS.balls.length - 1; i >= 0; i--){ b = IS.balls[i]; if (t - b.t0 >= b.dur){ IS.balls.splice(i, 1); IS.aim[b.p] = 0; ISLE.answer(g, b.p, b.j); } }
    isleEvents();
    IS.prints = IS.prints || [];
    g.players.forEach(function(q){
      if (!q.ground || q.dead > 0 || (q.speed || 0) < 1.2 || q.ride >= 0 || q.rideK) return;      /* wheels leave no footprints */
      if (t - (IS.printT[q.id] || 0) < 0.28) return;
      IS.printT[q.id] = t; IS.printSide[q.id] = !IS.printSide[q.id];
      var sd = IS.printSide[q.id] ? 0.16 : -0.16, cs = Math.cos(q.yaw), sn = Math.sin(q.yaw);
      IS.prints.push({ x: q.x + cs * sd, y: q.y, z: q.z - sn * sd, yaw: q.yaw, t: t });
      if (IS.prints.length > 70) IS.prints.shift();
    });
    g.players.forEach(function(q){ if (q.emo){ q.emo.t += dt; if (q.emo.t > 2.4) q.emo = null; } IS.wheelSpin[q.id] = (IS.wheelSpin[q.id] || 0) + (q.speed || 0) * dt * 2.6; });
    if (esWorld(IS.island)) spainStep(dt);
    frogStep(dt); wizStep(dt); teachStep(dt); treatStep(dt); petStep(dt); npcChatter();
    if (IS.saveAt && t >= IS.saveAt){ IS.saveAt = 0; savePrefs(); }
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
    if (IS.fire && t >= IS.fire && !IS.fired){ IS.fired = true; jingle(true); isleToast('You lit the Star Tree!', 5); g.players.forEach(function(q2){ IS.cheer[q2.id] = t + 6; }); }
    if (IS.fired && t < IS.endAt - 0.6 && t >= (IS.nextFire || 0)){
      IS.nextFire = t + 0.32;
      islePuff(T.x + (Math.random() - 0.5) * 18, 6 + Math.random() * 5, T.z + 1 + (Math.random() - 0.5) * 7, 30, [[1, 0.78, 0.24], [0.14, 0.4, 1], [0.05, 0.75, 0.6], [1, 0.4, 0.5], [0.56, 0.4, 0.96]][Math.floor(Math.random() * 5)], 5, 1, 0.42);
      if (!still()) isleSfx('pop');
    }
    if (!g.bridge && g.players.length > 1 && (g.pad[0] !== g.pad[1])){ if (!IS.padT) IS.padT = t; else if (t - IS.padT > 1.2 && t >= (IS.padSay || 0)){ IS.padSay = t + 5; isleToast('You both need a yellow square!', 3); } } else IS.padT = 0;
    isleHud();
    if (IS.endAt && t >= IS.endAt && !IS.afterLit){ IS.afterLit = true; isleToast('⭐ Keep exploring! Tap × when you’ve finished', 5); }      /* back to the player: the game carries on after the tree is lit */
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
    var g = IS.g, best = null, bd = 1e9, two = g.players.length > 1, ZG = zooGoal(p);
    if (ZG) return ZG;      /* in the zoo: the next zookeeper job */
    if (IS.quest && IS.quest.p === p){ var QP = IS.quest.pts[IS.quest.i]; return { x: QP[0], z: QP[1], text: IS.quest.q.icon + ' Follow the sparkles' }; }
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
    if (c){ o.big = c.show; o.sub = 'Help ' + nameOf(c) + ' with this one!'; o.say = 'Help ' + nameOf(c) + '. ' + c.say; return o; }
    if (IS.free) return o;      /* free play: no nagging about rings */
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
    isleToast(heard ? nameOf(a) + ' gave you a high five! ✋' : 'High five! ✋', 1.8);
    if (!heard && IS.net.on && !b.local) liveCast('x', { k: a.id, to: b.id, a: 'hi5' });
  }
  function isleDo(slot, kind){
    var g = IS && IS.g, p = g && g.players[slot], n, o;
    if (!p || !p.local || IS.step !== 'play') return;
    if (kind === 'pal'){ o = isleOther(p); if (o) hi5Pair(p, o, false); return; }
    n = ISLE.meet(g, p); if (n && kind === 'race'){ if (!ISLE.startRace(g, p, n)) isleToast('No room to race here. Try somewhere else!', 2); return; } if (n) ISLE.startAct(g, p, n, kind);
  }
  function isleArm(){
    var g = IS && IS.g, i, p;
    if (!g) return;
    for (i = 0; i < g.players.length; i++){ p = g.players[i]; if (p.local && p.act && p.act.k === 'arm' && !p.act.done && ISLE.armTap(g, p)){ if (Math.random() < 0.5) isleSfx('pop'); return; } }
  }
  /* ---------- talking: friends, the Wizard, the language teachers and the snack stands all chat in their own voices ---------- */
  var BOT_TALK = {
    tilly: { greet: ['Hiya {name}! I’m Turbo Tilly, the fastest rocket on the whole island!', 'Whoosh! Hello {name}! Did you see how fast I just went?'], like: 'Going super fast! Have you tried the super jump? It’s just like blasting off!' },
    sevens: { greet: ['Ahoy there, {name}! Captain Sevens at your service!', 'Ahoy {name}! Have you seen any treasure today?'], like: 'Sevens, of course! Seven seas, seven days in a week, and seven colours in the rainbow!' },
    counts: { greet: ['Good day to you, {name}! Sir Counts-a-Lot, at your service. One, two, three, hello!', 'Ah, {name}! I was just counting the trees. I got to a very big number!'], like: 'Counting things! I counted every snowflake this morning. Well, nearly every one.' },
    wobble: { greet: ['Hoo hoo! Hello {name}. Professor Wobble here. Have you learned something new today?', 'Hoo! Why hello {name}. Lovely weather for thinking, isn’t it?'], like: 'Books! And owls. And owls reading books. Hoo hoo! Have you been to the library?' },
    betty: { greet: ['Beep boop! Hello {name}! Betty is very happy to see you!', 'Beep! Friend detected! Hello {name}!'], like: 'Beep! I like adding things up. And dancing! Beep boop boop!' },
    fizzy: { greet: ['Pop! Fizz! Hi {name}, I’m Fizzy Fives!', 'Fizz fizz! Hello {name}! Five, ten, fifteen, hello!'], like: 'Counting in fives! Five, ten, fifteen, twenty! And juice from the Juice Bar! It makes me all fizzy!' },
    dizzy: { greet: ['Whoa! Hello {name}! I’m Dizzy Divider. Is everything spinning, or is it just me?', 'Hello {name}! Round and round I go!'], like: 'Sharing things out fairly! One for you, one for me, one for you, one for me!' },
    sprocket: { greet: ['Yaaawn. Oh! Hello {name}. Sleepy Sprocket here.', 'Mmm? Oh, hello {name}. I was just having a little nap.'], like: 'Naps. Long, cosy naps. And popcorn. Zzz.' }
  };
  var AGAIN = ['Oh hello again, {name}! Back for more fun?', '{name}! My favourite explorer!', 'Welcome back, {name}! Ready for a sum?', 'Hiya {name}! What shall we do now?', 'Look who it is! It’s {name} the {what}!', 'Ooh, {name}! I was hoping you’d come back!', 'Hello hello, {name}! Fancy a challenge?', 'There you are, {name}! I’ve got a tricky one for you!', 'Yay, it’s {name}! Shall we play?', 'Good to see you again, {name}! You look super today!', '{name}! Did you find any frogs yet?', 'Back again, {name}? Brilliant! Let’s do some maths!'];
  var HELLO_BACK = ['Hello {name}! You’re a brilliant {what}!', 'Hello again, {name}! It’s lovely to see you!', 'Hi {name}! Shall we play together?', 'Hello hello! You make me smile, {name}!', 'Hi {name}! Have you been to Snack Street yet?', 'Hello! Did you know the Wizard knows every sum in the world?'];
  var PRAISE = ['Yes! Brilliant, {name}!', 'That’s right! You’re so clever!', 'Wow! Spot on, {name}!', 'Correct! High five for that one!', 'Super! You’re a maths star, {name}!', 'Yes yes yes! Amazing!'];
  var KID_SAY = ['Hi! 👋', 'Follow me!', 'Let’s race!', 'Help me!', 'Well done!', 'Look at me!', 'You’re my best friend!', 'Over here!'];
  function pickNew(list, key){ var k, n = 0; do { k = Math.floor(Math.random() * list.length); } while (IS.lastPick[key] === k && list.length > 1 && n++ < 8); IS.lastPick[key] = k; return list[k]; }
  function rint(a, b){ return a + Math.floor(Math.random() * (b - a + 1)); }
  /* Questions: Harry's are Year 2 work and a bit beyond; Effie's are for a five-year-old. hard = the Wizard pushing them a step further. */
  var EMO = ['🍎', '🐶', '⭐', '🍓', '🐸', '🎈', '🍪', '🚗', '🐟', '🌸'], EMO_NAME = { '🍎': 'apples', '🐶': 'puppies', '⭐': 'stars', '🍓': 'strawberries', '🐸': 'frogs', '🎈': 'balloons', '🍪': 'cookies', '🚗': 'cars', '🐟': 'fish', '🌸': 'flowers' };
  function rep(e, n){ return new Array(n + 1).join(e); }
  var SHAPES = [['🔺', 'triangle', 3], ['🟥', 'square', 4], ['⭐', 'star', 5], ['⬢', 'hexagon', 6]];
  /* Questions: Harry's are Year 2 work and a bit beyond, with real-life problems; Effie's are for a five-year-old, with pictures to count. hard = the Wizard pushing a step further. */
  function chatQ(p, hard){
    var t, a, b, c, x, e, s2, Y = yearOf(p), PQ = rint(0, 3) === 0 ? quizPackQ(p) : null;
    if (PQ) return PQ;
    if (Y >= 5) return currMaths(p, hard);                                       /* the ten-year-olds: Year 5 work, a little Year 6 */
    if (Y === 2 && p.kid !== 'effie' && rint(0, 2) === 0) return currMaths(p, hard);      /* the sevens: the wider Year 2 topics beside tables and sums */
    if (Y === 1 && p.kid === 'effie' && rint(0, 3) === 0) return currMaths(p, hard);      /* the fives: time, coins, shapes, halves */
    if (p.kid === 'effie'){
      e = EMO[rint(0, EMO.length - 1)];
      t = hard ? rint(0, 5) : rint(0, 11);
      if (hard){
        if (t === 0){ a = rint(3, 9); b = rint(2, 6); return { show: a + ' + ' + b, pic: rep(e, a) + ' ➕ ' + rep(e, b), say: 'What is ' + a + ' add ' + b + '?', num: a + b }; }
        if (t === 1){ a = rint(2, 10); return { show: 'Double ' + a, pic: rep(e, a) + ' ' + rep(e, a), say: 'What is double ' + a + '?', num: a * 2 }; }
        if (t === 2){ a = rint(1, 9) * 5; return { show: a + ', ' + (a + 5) + ', ?', pic: '🖐️ 5s', say: 'Count in fives. ' + a + ', ' + (a + 5) + '. What comes next?', num: a + 10 }; }
        if (t === 3){ a = rint(2, 6) * 2; return { show: 'Share between 2. How many each?', pic: rep(e, a) + ' ➗ 👧👦', say: 'Share ' + a + ' ' + EMO_NAME[e] + ' between two friends. How many does each one get?', num: a / 2 }; }
        if (t === 4){ a = rint(8, 15); b = rint(2, 6); return { show: a + ' − ' + b, pic: rep(e, Math.min(a, 15)), say: 'You have ' + a + ' ' + EMO_NAME[e] + '. ' + b + ' go away. How many are left?', num: a - b }; }
        a = rint(11, 19); return { show: 'One more than ' + a, pic: '➕1️⃣', say: 'What is one more than ' + a + '?', num: a + 1 };
      }
      if (t === 0){ a = rint(2, 9); return { show: 'How many?', pic: rep(e, a), say: 'How many ' + EMO_NAME[e] + ' can you see? Count them!', num: a }; }
      if (t === 1){ a = rint(1, 5); b = rint(1, 4); return { show: a + ' + ' + b, pic: rep(e, a) + ' ➕ ' + rep(e, b), say: a + ' ' + EMO_NAME[e] + ' add ' + b + ' more. How many altogether?', num: a + b }; }
      if (t === 2){ a = rint(3, 8); b = rint(1, Math.min(3, a - 1)); return { show: a + ' − ' + b, pic: rep(e, a) + ' ➖ ' + rep('❌', b), say: 'There are ' + a + ' ' + EMO_NAME[e] + '. ' + b + ' go away. How many are left?', num: a - b }; }
      if (t === 3){ a = rint(1, 9); return { show: 'One more than ' + a, pic: rep(e, a) + ' ➕ ' + e, say: 'What is one more than ' + a + '?', num: a + 1 }; }
      if (t === 4){ a = rint(2, 10); return { show: 'One less than ' + a, pic: rep(e, a) + ' ➖ ' + e, say: 'What is one less than ' + a + '?', num: a - 1 }; }
      if (t === 5){ a = rint(1, 5); return { show: 'Double ' + a, pic: rep(e, a) + ' ' + rep(e, a), say: 'What is double ' + a + '? Count them all!', num: a * 2 }; }
      if (t === 6){ a = rint(1, 9); return { show: a + ' and ? make 10', pic: rep('🔵', a) + rep('⚪', 10 - a), say: a + ' and what make ten? Count the white ones!', num: 10 - a }; }
      if (t === 7){ a = rint(1, 7) * 10; return { show: (a > 10 ? (a - 10) + ', ' : '') + a + ', ?', pic: '🔟', say: 'Count in tens. ' + (a > 10 ? (a - 10) + ', ' : '') + a + '. What comes next?', num: a + 10 }; }
      if (t === 8){ a = rint(1, 8) * 2; return { show: a + ', ' + (a + 2) + ', ?', pic: '👟👟', say: 'Count in twos. ' + a + ', ' + (a + 2) + '. What comes next?', num: a + 4 }; }
      if (t === 9){ s2 = SHAPES[rint(0, SHAPES.length - 1)]; return { show: 'How many sides?', pic: s2[0], say: 'How many sides does a ' + s2[1] + ' have?', num: s2[2] }; }
      if (t === 10){ a = rint(1, 9); b = rint(1, 9); if (a === b) b = a === 9 ? 8 : a + 1; return { show: 'Which is more?', pic: a + ' 🆚 ' + b, say: 'Which number is bigger, ' + a + ' or ' + b + '?', num: Math.max(a, b), opts: [a, b, Math.min(a, b) === 1 ? 10 : Math.min(a, b) - 1].sort(function(){ return Math.random() - 0.5; }) }; }
      a = rint(1, 3); b = rint(1, 3); return { show: 'How many legs?', pic: rep('🐔', a), say: 'A chicken has two legs. How many legs do ' + a + (a === 1 ? ' chicken' : ' chickens') + ' have?', num: a * 2 };
    }
    if (hard){
      t = rint(0, 7); x = [6, 7, 8, 9, 11, 12, 4, 3];
      if (t <= 1){ a = x[rint(0, x.length - 1)]; b = rint(3, 12); return { show: b + ' × ' + a, say: 'What is ' + b + ' times ' + a + '?', num: a * b }; }
      if (t === 2){ a = x[rint(0, x.length - 1)]; b = rint(2, 12); return { show: (a * b) + ' ÷ ' + a, say: 'What is ' + (a * b) + ' divided by ' + a + '?', num: b }; }
      if (t === 3){ a = rint(24, 78); b = rint(11, 21); return { show: a + ' + ' + b, say: 'What is ' + a + ' add ' + b + '?', num: a + b }; }
      if (t === 4){ a = rint(41, 99); b = rint(12, 29); return { show: a + ' − ' + b, say: 'What is ' + a + ' take away ' + b + '?', num: a - b }; }
      if (t === 5){ a = rint(2, 9) * 4; return { show: 'A quarter of ' + a, say: 'What is a quarter of ' + a + '?', num: a / 4 }; }
      if (t === 6){ a = rint(1, 9) * 10; return { show: a + ' + ? = 100', say: a + ' and what make one hundred?', num: 100 - a }; }
      a = rint(3, 6); b = rint(2, 4); c = a * b; return { show: b + ' comics cost £' + c + '. One costs £?', say: b + ' comics cost ' + c + ' pounds altogether. How much is one comic?', num: a };
    }
    t = rint(0, 15); x = (p.tables && p.tables.length ? p.tables : [2, 3, 4, 5, 10]).concat([2, 5, 10, 3, 4]);
    if (t <= 2){ a = x[rint(0, x.length - 1)]; b = rint(2, 12); return { show: b + ' × ' + a, say: 'What is ' + b + ' times ' + a + '?', num: a * b }; }
    if (t === 3){ a = x[rint(0, x.length - 1)]; b = rint(2, 12); return { show: (a * b) + ' ÷ ' + a, say: 'What is ' + (a * b) + ' divided by ' + a + '?', num: b }; }
    if (t === 4){ a = rint(12, 69); b = rint(1, 3) * 10; return { show: a + ' + ' + b, say: 'What is ' + a + ' add ' + b + '?', num: a + b }; }
    if (t === 5){ a = rint(31, 95); b = rint(2, 9); return { show: a + ' − ' + b, say: 'What is ' + a + ' take away ' + b + '?', num: a - b }; }
    if (t === 6){ a = rint(11, 25); return { show: 'Double ' + a, say: 'What is double ' + a + '?', num: a * 2 }; }
    if (t === 7){ a = rint(5, 25) * 2; return { show: 'Half of ' + a, say: 'What is half of ' + a + '?', num: a / 2 }; }
    if (t === 8){ a = rint(3, 9); b = rint(2, 5); return { show: b + ' bags of ' + a + ' 🍬', say: 'There are ' + b + ' bags with ' + a + ' sweets in each. How many sweets altogether?', num: a * b }; }
    if (t === 9){ a = rint(12, 88); return { show: '10 more than ' + a, say: 'What is ten more than ' + a + '?', num: a + 10 }; }
    if (t === 10){ a = rint(1, 4); b = rint(2, 9) * 10; return { show: '🍭 costs ' + b + 'p. Pay £1. Change in pence?', say: 'A lolly costs ' + b + 'p. You pay with one pound. How much change do you get, in pence?', num: 100 - b }; }
    if (t === 11){ a = rint(1, 11); b = rint(1, 3); return { show: a + ' o’clock ➡ ' + b + (b === 1 ? ' hour' : ' hours') + ' later?', say: 'It is ' + a + ' o’clock. What time will it be in ' + b + (b === 1 ? ' hour?' : ' hours?') + ' Just say the number.', num: (a + b - 1) % 12 + 1 }; }
    if (t === 12){ a = rint(21, 98); return { show: 'Tens in ' + a, say: 'How many tens are in ' + a + '?', num: Math.floor(a / 10) }; }
    if (t === 13){ a = rint(2, 6); return { show: rep('🐶', a) + ' How many legs?', say: 'A dog has four legs. How many legs do ' + a + ' dogs have?', num: a * 4 }; }
    if (t === 14){ a = rint(2, 5); b = a * rint(2, 4); return { show: b + ' 🍕 slices ÷ ' + a + ' friends', say: 'There are ' + b + ' slices of pizza shared fairly between ' + a + ' friends. How many slices each?', num: b / a }; }
    a = rint(15, 45); b = rint(5, 15); return { show: '🚌 ' + a + ' people. ' + b + ' get off. Left?', say: 'There are ' + a + ' people on a bus. ' + b + ' get off. How many are left on the bus?', num: a - b };
  }
  /* English: Effie reads simple words with a picture and hears first sounds; Harry spells, rhymes and makes plurals. */
  var READ_WORDS = [['🐱', 'cat'], ['🐶', 'dog'], ['☀️', 'sun'], ['🎩', 'hat'], ['🐷', 'pig'], ['🛏️', 'bed'], ['🚌', 'bus'], ['🦊', 'fox'], ['🐸', 'frog'], ['⭐', 'star'], ['🍎', 'apple'], ['🐟', 'fish'], ['🥚', 'egg'], ['🦆', 'duck'], ['🌳', 'tree']];
  var HARRY_WORDS = ['friend', 'because', 'school', 'people', 'water', 'again', 'house', 'where', 'animal', 'Christmas', 'beautiful', 'garden', 'children', 'clothes', 'money'];
  function wordQ(p){
    var t = rint(0, 2), w, o, a, k, Y = yearOf(p);
    if (Y >= 5 || (Y === 2 && p.kid !== 'effie' && rint(0, 1)) || (Y === 1 && p.kid === 'effie' && rint(0, 2) === 0)) return currWords(p);      /* spelling, grammar and word work for their school year */
    if (p.kid === 'effie'){
      if (t <= 1){ w = READ_WORDS[rint(0, READ_WORDS.length - 1)]; o = READ_WORDS.filter(function(x){ return x !== w; }).sort(function(){ return Math.random() - 0.5; }).slice(0, 2).map(function(x){ return x[1]; }); return { show: 'Which word?', pic: w[0], say: 'Which word says ' + w[1] + '?', num: w[1], opts: o.concat([w[1]]).sort(function(){ return Math.random() - 0.5; }) }; }
      w = READ_WORDS[rint(0, READ_WORDS.length - 1)]; a = w[1].charAt(0); o = 'satpinmdgocbfhr'.split('').filter(function(c){ return c !== a; }).sort(function(){ return Math.random() - 0.5; }).slice(0, 2); return { show: 'First sound?', pic: w[0], say: 'What sound does ' + w[1] + ' start with?', num: a, opts: o.concat([a]).sort(function(){ return Math.random() - 0.5; }) };
    }
    if (t === 0){ w = HARRY_WORDS[rint(0, HARRY_WORDS.length - 1)]; k = rint(1, w.length - 2); a = w.charAt(k).toLowerCase(); o = 'aeiourstnlm'.split('').filter(function(c){ return c !== a; }).sort(function(){ return Math.random() - 0.5; }).slice(0, 2); return { show: w.slice(0, k) + '_' + w.slice(k + 1), say: 'Which letter is missing from ' + w + '?', num: a, opts: o.concat([a]).sort(function(){ return Math.random() - 0.5; }) }; }
    if (t === 1){ w = [['cat', 'hat', ['dog', 'cup']], ['ring', 'king', ['ran', 'kind']], ['light', 'night', ['lake', 'nose']], ['snow', 'grow', ['snap', 'grab']], ['moon', 'spoon', ['mouse', 'spin']], ['tree', 'bee', ['trip', 'bed']], ['cake', 'lake', ['coat', 'look']]][rint(0, 6)]; return { show: 'Rhymes with ' + w[0] + '?', say: 'Which word rhymes with ' + w[0] + '?', num: w[1], opts: w[2].concat([w[1]]).sort(function(){ return Math.random() - 0.5; }) }; }
    w = [['fox', 'foxes', ['foxs', 'foxies']], ['baby', 'babies', ['babys', 'babyes']], ['mouse', 'mice', ['mouses', 'meese']], ['child', 'children', ['childs', 'childes']], ['box', 'boxes', ['boxs', 'boxen']], ['puppy', 'puppies', ['puppys', 'pupps']], ['tooth', 'teeth', ['tooths', 'toothes']]][rint(0, 6)];
    return { show: 'One ' + w[0] + ', two…', say: 'One ' + w[0] + '. Two what?', num: w[1], opts: w[2].concat([w[1]]).sort(function(){ return Math.random() - 0.5; }) };
  }
  function earBtn(q){ return q && (q.say || q.show) && V.sound && canSay() ? h('button', { class: 'iear2', type: 'button', 'data-act': 'hear', 'data-say': spoken(q.say || q.show), 'aria-label': 'Hear the question' }, icon('say')) : null; }
  function chatOpts(q){ if (q.opts) return q.opts.slice(); var o = [q.num], d = [1, -1, 2, -2, 10, -10, 3], k = 0, v; while (o.length < 3 && k < 30){ v = typeof q.num === 'number' ? q.num + d[k % d.length] * (k > 6 ? 2 : 1) : null; k++; if (v != null && v >= 0 && o.indexOf(v) < 0) o.push(v); } return o.sort(function(){ return Math.random() - 0.5; }); }
  /* Harry and Effie together: ten questions on a topic they pick. Both iPads make the same questions from one seed. */
  var TEAM_TOPICS = [['x2', '✖️ 2 times tables'], ['x3', '✖️ 3 times tables'], ['x5', '✖️ 5 times tables'], ['x10', '✖️ 10 times tables'], ['add', '➕ Adding'], ['c10', '🔟 Counting in tens'], ['dbl', '✌️ Doubles']];
  function teamQ(topic, rnd){
    var a = 1 + Math.floor(rnd() * 10), b = 1 + Math.floor(rnd() * 5), m = /^x(\d+)$/.exec(topic);
    if (m) return { show: a + ' × ' + m[1], say: 'What is ' + a + ' times ' + m[1] + '?', num: a * +m[1] };
    if (topic === 'add') return { show: a + ' + ' + b, say: 'What is ' + a + ' add ' + b + '?', num: a + b };
    if (topic === 'c10') return { show: (a * 10) + ', ?', say: 'Count in tens. ' + (a * 10) + '. What comes next?', num: a * 10 + 10 };
    return { show: 'Double ' + a, say: 'What is double ' + a + '?', num: a * 2 };
  }
  var TEAM_SAY = { x2: 'the 2 times tables', x3: 'the 3 times tables', x5: 'the 5 times tables', x10: 'the 10 times tables', add: 'some adding', c10: 'counting in tens', dbl: 'doubles' };
  /* ---------- the Wizard, the three language teachers and the snack stands ---------- */
  var WIZ_ROBE = { star: [0.3, 0.25, 0.75], ice: [0.35, 0.65, 0.95], jungle: [0.15, 0.55, 0.3], volcano: [0.75, 0.18, 0.15] };
  var LANG = {
    fr: { who: 'Monsieur Grenouille', icon: '🐸', lang: 'French', voice: 'fr', hi: 'Bonjour {name}! I am Monsieur Grenouille. Shall we learn some French?', cool: 'Magnifique! You are très cool!',
      nums: ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'],
      words: [['hello', 'bonjour'], ['goodbye', 'au revoir'], ['please', 's’il vous plaît'], ['thank you', 'merci'], ['yes', 'oui'], ['no', 'non'], ['cat', 'le chat'], ['dog', 'le chien'], ['red', 'rouge'], ['blue', 'bleu'], ['friend', 'l’ami']] },
    es: { who: 'Señor Toro', icon: '🐂', lang: 'Spanish', voice: 'es', hi: '¡Hola {name}! I am Señor Toro. Let’s learn some Spanish! ¡Olé!', cool: '¡Fantástico! ¡Muy bien!',
      nums: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'],
      words: [['hello', 'hola'], ['goodbye', 'adiós'], ['please', 'por favor'], ['thank you', 'gracias'], ['yes', 'sí'], ['no', 'no'], ['cat', 'el gato'], ['dog', 'el perro'], ['red', 'rojo'], ['blue', 'azul'], ['friend', 'amigo']] },
    de: { who: 'Herr Würstchen', icon: '🌭', lang: 'German', voice: 'de', hi: 'Hallo {name}! I am Herr Würstchen, the coolest hot dog in Germany! Shall we learn some German?', cool: 'Wunderbar! Super cool!',
      nums: ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'],
      words: [['hello', 'hallo'], ['goodbye', 'tschüss'], ['please', 'bitte'], ['thank you', 'danke'], ['yes', 'ja'], ['no', 'nein'], ['cat', 'die Katze'], ['dog', 'der Hund'], ['red', 'rot'], ['blue', 'blau'], ['friend', 'der Freund']] }
  };
  var MENU = {
    juice: [['oj', '🧃', 'orange juice', 2], ['sm', '🍓', 'strawberry smoothie', 3]], taco: [['tc', '🌮', 'taco', 3], ['na', '🧀', 'nachos', 2]],
    ice: [['ic', '🍦', 'ice cream', 2], ['su', '🍨', 'sundae', 4]], pop: [['pc', '🍿', 'popcorn', 1], ['tp', '🍯', 'toffee popcorn', 2]]
  };
  var THANKS = ['Ooh, {item}! Thank you so much, {name}!', 'For me? {item}! You’re the kindest, {name}!', 'Yummy! I love {item}! Thank you!', 'Wow, {item}! You’re a super friend, {name}!'];
  /* Nothing is said out of the blue (Adam, 24 Dec 2026): words are only spoken when the player has gone to someone – a chat with
     the Wizard, a teacher or another character, a teacher's house, a story, or a 'hear it' button. Everything else is quiet
     (it still shows as a message on the screen). ask: 1 = the player asked for this (it waits its turn if someone else is
     talking); 2 = the one they are talking to (always heard). Only one voice at a time. */
  var SAY = { end: 0, who: '' };
  function speakAs(text, who, done, ask){
    var clean = text.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').trim(), now = Date.now();
    if (!ask || !V.sound || !clean || (ask < 2 && SAY.end > now && SAY.who !== who)){ if (done) setTimeout(done, 700 + text.length * 55); return; }
    SAY.end = now + 700 + clean.length * 62; SAY.who = who; say(clean, who, done);
  }
  function speakOk(text, who, done){ speakAs(text, who, done, 1); }
  /* each child speaks with their own voice – a girl's voice for the girls, a boy's for the boys – whatever character they've picked */
  var OWN_VOICE = { harry: 1, effie: 1, marni: 1, josie: 1, alfie: 1, emily: 1, olivia: 1, harley: 1 };
  function voiceOf(p){ var L = IS.look[p.id] || {}; return OWN_VOICE[p.id] ? p.id : L.skin || L.base || p.kid; }
  function whatOf(p){ var L = IS.look[p.id] || {}; return L.skin ? ANIMALS[L.skin].name.toLowerCase() : (L.base || p.kid) === 'harry' ? 'reindeer' : 'snow fairy'; }
  function fill(s, p){ return s.replace(/\{name\}/g, nameOf(p)).replace(/\{what\}/g, whatOf(p)); }
  function kidSay(p, text, send, done){
    p.said = { text: text, t: IS.t };
    if (done) setTimeout(done, 500);      /* the players don't talk out loud – only the wizard and the characters do (Adam, 24 Dec 2026) */
    if (send && IS.net.on) liveCast('say', { k: p.id, i: KID_SAY.indexOf(text) });
  }
  /* A chat stays with the one you started it with until you say bye or walk off. */
  function chatNear(key, p){ var T; try { T = talker(key); } catch (e) { return false; } return Math.abs(T.x - p.x) < 6 && Math.abs(T.z - p.z) < 6; }
  /* Who a chat is with: n0..n7 the league friends, wiz, fr/es/de, st:<stand>, lib, wall. */
  function LIB(){ return ISLE.areaOf('library'); }
  function WALL(){ return ISLE.areaOf('wall'); }
  function talker(key){
    var i, n, A, y;
    if (/^n\d$/.test(key)){ i = +key.slice(1); n = IS.g.npcs[i]; return { name: NPC_NAMES[i].name, icon: NPC_NAMES[i].icon, voice: BOTS[i].id, x: n.x, y: n.y + 2.15, z: n.z, ent: n }; }
    if (key === 'wiz'){ n = IS.wiz; return { name: 'Wizard Whizzbang', icon: '🧙', voice: 'wizard', x: n.x, y: n.y + 3.3, z: n.z, ent: n }; }
    if (LANG[key]){ n = IS.teach[key]; return { name: LANG[key].who, icon: LANG[key].icon, voice: LANG[key].voice, x: n.x, y: n.y + 2.4, z: n.z, ent: n }; }
    if (key.indexOf('st:') === 0){ A = ISLE.STANDS.filter(function(q){ return 'st:' + q.k === key; })[0]; y = ISLE.groundAt(A.x, A.z); return { name: A.name, icon: A.icon, voice: { juice: 'juice', taco: 'taco', ice: 'icecream', pop: 'popcorn' }[A.k] || 'seller', x: A.x, y: y + 3.2, z: A.z - 1.2, ent: null }; }
    if (key.indexOf('oak:') === 0){ A = ISLE.OAKS[+key.slice(4)]; return { name: 'Big Oak Tree', icon: '🌳', voice: 'guide', x: A[0], y: ISLE.groundAt(A[0], A[1]) + 5.2, z: A[1], ent: null }; }
    if (key.indexOf('gold:') === 0){ A = ISLE.GOLD[+key.slice(5)]; return { name: 'Gold Mine', icon: '⛏️', voice: 'wizard', x: A[0], y: ISLE.groundAt(A[0], A[1]) + 2, z: A[1], ent: null }; }
    if (key === 'forge') return { name: 'Medal Maker', icon: '🥇', voice: 'seller', x: ISLE.FORGE.x, y: ISLE.groundAt(ISLE.FORGE.x, ISLE.FORGE.z) + 2.6, z: ISLE.FORGE.z, ent: null };
    if (key === 'yard') return { name: 'Builder’s Yard', icon: '🏠', voice: 'seller', x: ISLE.YARD.x, y: ISLE.groundAt(ISLE.YARD.x, ISLE.YARD.z + 6) + 2.4, z: ISLE.YARD.z + 6, ent: null };
    if (key === 'tele') return { name: 'Transporter', icon: '✨', voice: 'wizard', x: ISLE.TELE.x, y: 3, z: ISLE.TELE.z, ent: null };
    if (key.indexOf('pet:') === 0){ n = IS.pets[+key.slice(4)]; return { name: n.name + ' the ' + n.k, icon: PET_ICON[n.k], voice: 'guide', x: n.x, y: n.y + 1.2, z: n.z, ent: null }; }
    if (key.indexOf('zoo:') === 0) return zooTalker(key);
    if (key.indexOf('inf:') === 0){ A = ES_INFO[+key.slice(4)]; return { name: A.name, icon: A.icon, voice: 'lola', x: A.x, y: ISLE.groundAt(A.x, A.z) + 3.3, z: A.z, ent: null }; }
    if (key === 'lib') return { name: 'Library', icon: '📚', voice: 'guide', x: LIB().x, y: ISLE.groundAt(LIB().x, LIB().z) + 7.2, z: LIB().z - 1.4, ent: null };
    return { name: 'Writing Wall', icon: '✏️', voice: 'guide', x: WALL().x, y: ISLE.groundAt(WALL().x, WALL().z - 2) + 4.6, z: WALL().z - 3.4, ent: null };
  }
  function line(key, text, then){
    var C = IS.chat, T;
    if (!C || C.key !== key) return;
    T = talker(key); C.line = text; C.busy = true; if (T.ent) T.ent.talk = IS.t + 0.7 + text.length * 0.06;
    if (C.quiet){ setTimeout(function(){ if (IS && IS.chat === C){ C.busy = false; if (then) then(); } }, 150); return; }      /* a sign: nothing said, the card just appears */
    var spoken = text;      /* questions come up in the box; they aren't read out (Adam, 24 Dec 2026) */
    if (C.step === 'quiz' && C.q && C.q.say && text.indexOf(C.q.say) >= 0) spoken = text.replace(C.q.say, '').trim();
    speakAs(spoken, T.voice, function(){ if (IS && IS.chat === C){ C.busy = false; if (then) then(); } }, C.quiet ? 0 : 2);
  }
  function startChat(key, slot){
    var p = IS.g.players[slot], again = (IS.met[key] || -99) > IS.t - 90, n, L, T;
    IS.chat = { key: key, slot: slot, line: '', busy: false, step: 'menu', q: null, opts: null };
    IS.met[key] = IS.t;
    if (/^n\d$/.test(key)){ T = BOT_TALK[BOTS[+key.slice(1)].id]; line(key, again ? fill(pickNew(AGAIN, 'again'), p) : fill(T.greet[Math.floor(Math.random() * T.greet.length)], p)); }
    else if (key === 'wiz') line(key, again ? fill('Hello {name}!', p) : fill('Hello {name}! I am Wizard Whizzbang.', p));
    else if (key.indexOf('zoo:') === 0){ IS.chat.quiet = true; line(key, zooGreet(key)); }
    else if (LANG[key]) line(key, again ? fill(pickNew(['Ah, {name}! Again! Très bien!', 'Welcome back, {name}!', '{name}! My favourite student!'], 'langagain'), p) : fill(LANG[key].hi, p));
    else if (key.indexOf('st:') === 0){ L = talker(key); line(key, fill(pickNew(['Hello {name}! Welcome to the ' + L.name + '! What would you like?', 'Hi {name}! What can I get you today?', 'Ooh, a customer! Hello {name}! Have a look at the menu!'], 'shop'), p)); }
    else if (key.indexOf('pet:') === 0){ n = IS.pets[+key.slice(4)]; petNoise(n); C0line(key, n); }
    else if (key.indexOf('oak:') === 0) line(key, fill(pickNew(['A big oak tree, {name}! Shall we chop it down for logs?', 'Ooh, this tree would make lovely logs!'], 'oak'), p));
    else if (key.indexOf('gold:') === 0) line(key, fill('Something sparkly in this rock, {name}! Shall we dig for gold?', p));
    else if (key === 'forge'){ n = stashOf(p.kid); line(key, fill('Hello {name}! I make gold medals. You have ' + n.gold + (n.gold === 1 ? ' nugget.' : ' nuggets.'), p)); }
    else if (key === 'yard'){ n = stashOf(p.kid); line(key, fill('Hello {name}! Welcome to the Builder’s Yard! You have ' + n.logs + (n.logs === 1 ? ' log.' : ' logs.') + ' A house needs 10.', p)); }
    else if (key === 'tele') line(key, fill('The transporter! Where would you like to go, {name}?', p));
    else if (key.indexOf('inf:') === 0) line(key, ES_INFO[+key.slice(4)].fact);
    else if (key === 'lib') line(key, 'Shh! This is the library. Would you like a story, or some typing practice?');
    else line(key, fill('Hello {name}! Would you like to write your name on the wall?', p));
    if (offersFor(key, p) && IS.chat){ IS.chat.offer = 0; line(key, IS.chat.line + ' ' + offersFor(key, p)[0][1]); }      /* say hello, then offer one thing */
    void n;
  }
  /* Talking to a character (Adam, Dec 2026: "say words and just give them a choice"): they say one thing they could do, out loud,
     and the screen shows just a picture of it with ✅ and ❌. ❌ and they offer the next thing; after the last one they say bye. */
  function offersFor(key, p){
    var effie = p && p.kid === 'effie' && !(FR && FR.hard);
    if (key === 'wiz') return [['quest', 'Would you like a quest? I’ll show you the way!', '🗺'], ['hard', 'Would you like to do some sums?', '🔢'], ['lead', 'Shall I help you find a star?', '⭐'], ['words', 'How about a word game?', '🔤'], ['hardten', 'Shall we do ten wizard sums?', '🔟'], ['go', 'Shall I take you somewhere?', '🗺']];
    if (/^n\d$/.test(key)) return [['quest', 'Shall I give you a quest?', '🗺'], ['sum', 'Shall I ask you a sum?', '🔢'], ['words', effie ? 'Can you read a word for me?' : 'Shall we play a word game?', '🔤'], ['race', 'Do you want to race me?', '🏁', 1], ['hi5', 'High five?', '✋', 1], ['ten', 'Shall we do ten sums?', '🔟'], ['joke', 'Do you want to hear a joke?', '😂']];
    if (key && key.indexOf('zoo:') === 0) return zooOffers(key, p);
    if (key && key.indexOf('inf:') === 0) return [['infq', 'Shall I ask you a question about it?', '❓'], ['inft', 'Shall I tell you again?', '🔁']];
    if (LANG[key]) return [['word', 'Shall I teach you a new word?', '👋'], ['count', 'Shall we count to ten?', '🔢'], ['cool', 'Shall I tell you something cool?', '😎']];      /* the teachers teach, they don't quiz (Adam, 24 Dec 2026) */
    return null;
  }
  function offerRow(tgt, C, sl, give){
    var L = offersFor(tgt.key, tgt.p), o = L[Math.min(C.offer || 0, L.length - 1)];
    return [C.teach && LANG[tgt.key] ? h('div', { class: 'iteach' }, h('span', { text: C.teach[0] }), h('b', { text: '→ ' + C.teach[1] })) : null, h('div', { class: 'iinv ioffer' },
      h('span', { class: 'ioffi', 'aria-hidden': 'true', text: o[2] }),
      h('button', { type: 'button', class: 'iinvb yes', id: 'isle-offer-yes', 'data-act': o[3] ? 'isle-do' : 'isle-chat', 'data-slot': sl, 'data-v': o[0], disabled: !!C.busy, 'aria-label': 'Yes: ' + o[1], text: '✅' }),
      h('button', { type: 'button', class: 'iinvb no', id: 'isle-offer-no', 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': 'offno', disabled: !!C.busy, 'aria-label': 'No thanks', text: '❌' }),
      give ? h('button', { type: 'button', class: 'iinvb', id: 'isle-chat-give', 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': 'give', 'aria-label': 'Give ' + tgt.p.hold.name, text: '🎁' }) : null)];
  }
  function askSum(key, p, intro, hard){
    var C = IS.chat, q;
    if (!C || C.key !== key) return;
    q = C.words ? wordQ(p) : chatQ(p, hard); C.step = 'quiz'; C.q = q; C.opts = chatOpts(q); C.asked = IS.t; C.hinted = false;
    line(key, intro + q.say);
  }
  function isleChat(slot, v){
    var C = IS && IS.chat, g = IS && IS.g, p = g && g.players[slot], key, T, j, o, L, item;
    if (!p || !p.local) return;
    if (/^qq\d$/.test(v)){ qqAnswer(p, +v.slice(2)); return; }
    if (v === 'qqskip'){ IS.qq = null; qqPaint(); return; }
    if (v === 'qqyes' && IS.qq){ IS.qq.ask = false; qqPaint(); return; }
    if (/^zp:/.test(v)){ zooPanelAct(p, v.slice(3)); return; }
    if (v === 'missions'){ growPanel(shopLocals()[0]); return; }
    if (v === 'qlevel'){ IS.qlev = (qLevel() + 1) % 3; var nl = QLEVELS[IS.qlev], qb = $('isle-qlev'); if (qb){ qb.textContent = nl[1]; qb.setAttribute('aria-label', 'Questions: ' + nl[0]); qb.setAttribute('data-lv', nl[0]); } isleToast(['🙂 Mild – just play. Tap someone’s circle to talk', '😊 Medium – more questions, 1½ × coins!', '🔥 Max – lots of questions, double coins!'][IS.qlev], 3); isleSfx('pop'); if (IS.qlev === 0) IS.quiet = IS.t + 60; return; }
    if (/^say\d$/.test(v)){ kidSay(p, KID_SAY[+v.slice(3)], true); return; }
    if (/^team:/.test(v)){ teamStart(p, v.slice(5), Math.floor(Math.random() * 1e9), true); return; }
    if (/^ta\d$/.test(v)){ teamAnswer(p, +v.slice(2), true); return; }
    if (v === 'eat'){ eatHeld(p); return; }
    if (v === 'give'){ giveHeld(p); return; }
    if (v === 'release'){ release(p); return; }
    if (v === 'offno' && C && offersFor(C.key, p)){ var OL = offersFor(C.key, p); C.offer = (C.offer || 0) + 1; isleSfx('pop'); if (C.offer >= OL.length){ C.offer = 0; v = 'bye'; } else { C.busy = false; line(C.key, OL[C.offer][1]); return; } }
    if (v === 'bye' && C){ IS.byeKey = C.key; kidSay(p, 'Bye bye!', false); if (C.key === 'wiz'){ IS.wiz.st = 'idle'; IS.wiz.to = null; IS.wiz.roam = IS.t; } speakOk(pickNew(['Bye bye! See you soon!', 'Goodbye! Have fun!', 'Bye! Come back any time!'], 'bye'), talker(C.key).voice); IS.chat = null; return; }
    if (!C || C.busy) return;
    if (C.key.indexOf('zoo:') === 0 && /^z[a-z]+$/.test(v)){ C.quiet = false; if (zooChat(v, C, p)) return; }
    if (v === 'quest'){ var qk = C.key; IS.byeKey = qk; IS.chat = null; if (qk === 'wiz'){ IS.wiz.st = 'idle'; IS.wiz.to = null; IS.wiz.roam = IS.t; } kidSay(p, 'Yes please!', false); questStart(p, talker(qk).voice); return; }
    if (/^pay\d$/.test(v) && C.pay){ payAnswer(p, C.opts[+v.slice(3)]); return; }
    if (v === 'tap' && C.step === 'tap'){ C.taps++; isleSfx('', [[220, 120, 0.1, 'square', 0.06]]); if (/^oak:/.test(C.key)) IS.shake[+C.key.slice(4)] = IS.t; else islePuff(p.x, p.y + 1, p.z, 5, [0.6, 0.55, 0.5], 2, 0, 0.1); if (C.taps >= 3){ C.step = 'menu'; C.onTaps(); } return; }
    if (/^a\d$/.test(v) && C.step === 'quiz' && C.after){ j = C.opts[+v.slice(1)]; C.busy = true; C.step = 'menu'; kidSay(p, String(j), false, function(){ var fn = C.after, ok = String(j) === String(C.q.num); C.after = null; if (ok){ isleSfx('yes'); earn(p, 1); mission(p, 'sums'); isleConfetti(p.x, p.y + 2, p.z, 12); } else isleSfx('no'); fn(ok); }); return; }
    if (placeChat(C.key, p, v)) return;
    key = C.key; C.busy = true; if (C.step !== 'quiz') C.line = '';
    if (v === 'hello') kidSay(p, 'Hello!', false, function(){ line(key, fill(pickNew(HELLO_BACK, 'hello'), p)); });
    else if (v === 'like') kidSay(p, 'What do you like best?', false, function(){ line(key, BOT_TALK[BOTS[+key.slice(1)].id].like); });
    else if (v === 'joke'){ j = JOKES[Math.floor(Math.random() * JOKES.length)]; kidSay(p, 'Tell me a joke!', false, function(){ line(key, j[0], function(){ setTimeout(function(){ line(key, j[1], function(){ isleVoice(p, 'laugh'); }); }, 700); }); }); }
    else if (v === 'sum' || v === 'ten' || v === 'hard' || v === 'hardten' || v === 'words'){
      C.round = (v === 'ten' || v === 'hardten') ? { n: 0, right: 0 } : null; C.hard = v === 'hard' || v === 'hardten'; C.words = v === 'words';
      kidSay(p, C.words ? 'Let’s play a word game!' : C.round ? 'Let’s do ten sums!' : C.hard ? 'Give me a harder one!' : 'Ask me a sum!', false, function(){ askSum(key, p, C.round ? 'Ten sums! Here’s the first one. ' : C.hard ? pickNew(['Ooh, a hard one! Ready? ', 'Let’s stretch that brain! ', 'A tricky wizard sum! '], 'hardIntro') : pickNew(['Here’s one for you. ', 'Ooh, try this! ', 'Ready? ', 'A tricky one! '], 'sumIntro'), C.hard); });
    }
    else if (/^a\d$/.test(v) && C.step === 'quiz'){
      j = C.opts[+v.slice(1)]; C.step = 'menu';
      kidSay(p, String(j), false, function(){
        var ok = String(j) === String(C.q.num), R = C.round, more, T2 = talker(key);
        if (R){ R.n++; if (ok) R.right++; }
        more = R && R.n < 10;
        if (ok){ isleSfx('yes'); isleConfetti(p.x, p.y + 2, p.z, 14); IS.cheer[p.id] = IS.t + 0.8; earn(p, C.q.pack ? 4 : C.hard || LANG[key] ? 2 : 1); mission(p, LANG[key] ? 'lang' : 'sums'); } else isleSfx('no');
        if (R && !more) earn(p, 3, 10);
        if (more) line(key, (ok ? pickNew(['Yes! ', 'Correct! ', 'Brilliant! ', 'Spot on! '], 'yes') : 'Not quite, it’s ' + C.q.num + '. ') + 'Number ' + (R.n + 1) + '. ', function(){ askSum(key, p, '', C.hard); });
        else if (R){ C.round = null; isleConfetti(p.x, p.y + 2, p.z, 40); line(key, 'That’s ten! You got ' + R.right + ' right. ' + (R.right >= 8 ? 'Amazing! High five!' : R.right >= 5 ? 'Well done! High five!' : 'Good trying! High five!'), function(){ if (/^n\d$/.test(key)) ISLE.startAct(g, p, g.npcs[+key.slice(1)], 'hi5'); else { IS.hi5.push({ x: (p.x + T2.x) / 2, y: p.y + 1.8, z: (p.z + T2.z) / 2, at: IS.t + 0.2 }); p.act = { k: 'hi5', t: 0, n: -2, pos: 0 }; } }); }
        else if (ok){ line(key, key === 'wiz' ? pickNew(['Abracadabra! Correct! You’re a maths wizard too!', 'Ho ho! Brilliant! Even I had to think about that one!', 'Spot on! Shall we try an even harder one?'], 'wizyes') : fill(pickNew(PRAISE, 'praise'), p)); if (T2.ent && T2.ent !== IS.wiz && T2.ent.act !== undefined) T2.ent.act = { k: 'cheer', t: 0 }; }
        else line(key, 'Not quite! It’s ' + C.q.num + '. Want another one?');
      });
    }
    /* the Wizard */
    else if (v === 'lead') kidSay(p, 'Help me find a star!', false, function(){ C.busy = false; wizLead(p); });
    else if (v === 'silly') kidSay(p, 'Do something silly!', false, function(){ wizSilly(); });
    else if (v === 'go'){ C.step = 'go'; C.busy = false; C.line = 'Where shall we go? Follow me!'; }
    else if (/^go:/.test(v)){ C.step = 'menu'; C.busy = false; wizTake(p, v.slice(3)); }
    else if (v === 'inft' && key.indexOf('inf:') === 0) line(key, ES_INFO[+key.slice(4)].fact);
    else if (v === 'infq' && key.indexOf('inf:') === 0){ o = +key.slice(4); kidSay(p, 'Ask me a question!', false, function(){ C.q = esInfoQ(o, p.kid); C.opts = C.q.opts || chatOpts(C.q); C.step = 'quiz'; C.round = null; C.after = function(ok){ if (ok){ earn(p, 1, 6); mission(p, typeof C.q.num === 'string' ? 'lang' : 'sums'); } line(key, ok ? pickNew(['¡Muy bien! That’s right!', '¡Perfecto! Well done!', '¡Olé! Correct!'], 'esyes') : 'Not quite. It’s ' + C.q.num + '. ¡No pasa nada! Never mind!'); }; line(key, C.q.say); }); }
    /* the language teachers */
    else if (v === 'count'){ L = LANG[key]; C.count = 0; kidSay(p, 'Can we count to ten?', false, function(){ line(key, 'Of course! Count with me in ' + (L.countLang || L.lang) + '!', function(){ countOn(key, L); }); }); }
    else if (v === 'word'){ L = LANG[key]; C.wi = ((C.wi == null ? rint(0, L.words.length - 1) : C.wi) + 1) % L.words.length; o = L.words[C.wi]; C.teach = o; kidSay(p, C.taught ? 'Another one!' : 'Teach me a word!', false, function(){ C.taught = true; earn(p, 1, 4); mission(p, 'lang'); line(key, 'In ' + L.lang + ', ' + o[0] + ' is... ' + o[1] + '! Say it with me: ' + o[1] + '! Another word?'); }); }
    else if (v === 'lq'){ L = LANG[key]; o = rint(0, 1) ? L.words[rint(0, L.words.length - 1)] : (function(k){ return [String(k + 1), L.nums[k]]; })(rint(0, 9)); kidSay(p, 'Quiz me!', false, function(){ var wrong = L.words.concat(L.nums.map(function(w, k){ return [String(k + 1), w]; })).filter(function(w){ return w[1] !== o[1]; }).sort(function(){ return Math.random() - 0.5; }).slice(0, 2).map(function(w){ return w[1]; }); C.q = { show: '“' + o[0] + '” in ' + L.lang + '?', num: o[1] }; C.opts = wrong.concat([o[1]]).sort(function(){ return Math.random() - 0.5; }); C.step = 'quiz'; C.round = null; line(key, 'How do you say ' + o[0] + ' in ' + L.lang + '?'); }); }
    else if (v === 'cool'){ L = LANG[key]; kidSay(p, 'Say something cool!', false, function(){ line(key, L.cool); }); }
    /* the snack stands: a sum to pay */
    else if (/^buy:/.test(v)){
      item = MENU[key.slice(3)].filter(function(m){ return m[0] === v.slice(4); })[0];
      j = p.kid === 'effie' ? rint(1, 3) : rint(2, 5); o = p.kid === 'effie' ? Math.min(item[3], 2) : item[3];
      C.buy = { item: item, qty: j };
      kidSay(p, 'Please can I have ' + (j === 1 ? 'a' : j) + ' ' + item[2] + (j > 1 && !/s$/.test(item[2]) ? 's' : '') + '?', false, function(){
        C.q = { show: j + ' × ' + o + ' coins', num: j * o }; C.opts = chatOpts(C.q); C.step = 'quiz'; C.round = null; C.pay = true;
        line(key, IS.island === 'texas' ? 'Howdy! Sure thing! One ' + item[2] + ' costs ' + o + ' dollars. That’s ' + o + ' coins. You want ' + j + '. How many coins altogether?' : IS.island === 'spain' ? '¡Hola! ¡Claro! One ' + item[2] + ' cuesta ' + o + ' euros. That’s ' + o + ' coins. You want ' + j + '. How many coins altogether?' : 'Yes! One ' + item[2] + ' costs ' + o + (o === 1 ? ' coin' : ' coins') + '. You want ' + j + '. How many coins is that altogether?');
      });
    }
    else if (v === 'cuddle'){ o = IS.pets[+key.slice(4)]; o.love++; petNoise(o); islePuff(o.x, o.y + 1, o.z, 10, [1, 0.3, 0.45], 3, 0.8, 0.16); p.emo = { k: 'love', t: 0, icon: '❤️' }; line(key, o.name + pickNew([' loves cuddles!', ' is wagging with happiness!', ' wants to be your friend!', ' gives you a big lick!'], 'cud')); }
    else if (v === 'adopt'){ o = IS.pets[+key.slice(4)]; C.busy = false; adopt(p, o); IS.chat = null; }
    else { C.busy = false; }
  }
  function C0line(key, n){ line(key, n.name + ' the ' + n.k + (n.k === 'dog' ? ' wags its tail. Woof!' : n.k === 'cat' ? ' purrs and rubs your leg.' : n.k === 'frog' ? ' blinks its big red eyes. Ribbit!' : ' flicks its tongue. Hello!')); }
  function countOn(key, L){
    var C = IS.chat; if (!C || C.key !== key) return;
    if (C.count >= 10){ earn(IS.g.players[C.slot], 2, 8); line(key, L.cool); return; }
    C.count++; line(key, C.count + '. ' + L.nums[C.count - 1] + '!', function(){ setTimeout(function(){ countOn(key, L); }, 150); });
  }
  /* A paid order: the answer is checked like any sum, then the food is handed over. */
  function payAnswer(p, j){
    var C = IS.chat, ok = String(j) === String(C.q.num), B = C.buy;
    C.busy = true;
    kidSay(p, j + ' coins!', false, function(){
      if (ok && !spend(p, C.q.num)){ isleSfx('no'); C.pay = false; C.step = 'menu'; line(C.key, 'That’s right, it’s ' + C.q.num + ' coins! But you’ve only got ' + coinsOf(p.kid) + '. Do some sums with the Wizard or the friends to earn more coins!'); return; }
      if (ok){ isleSfx('yes'); C.pay = false; C.step = 'menu'; p.hold = { k: B.item[0], icon: B.item[1], name: B.item[2], n: B.qty }; IS.cheer[p.id] = IS.t + 0.8; line(C.key, 'That’s right! Here you go. ' + (B.qty > 1 ? B.qty + ' ' + B.item[2] + '! Share them with your friends!' : 'Enjoy your ' + B.item[2] + '!')); }
      else { isleSfx('no'); C.opts = chatOpts(C.q); line(C.key, 'Hmm, not quite. ' + B.qty + ' lots of ' + (C.q.num / B.qty) + '. Have another go!'); }
    });
  }
  function eatHeld(p){
    var H2 = p.hold; if (!H2) return;
    if (H2.k === 'medal'){ p.medal = true; p.hold = null; kidSay(p, 'Look at my gold medal!', false); isleSfx('yes'); isleConfetti(p.x, p.y + 1.5, p.z, 20); return; }
    H2.n--; if (H2.n <= 0) p.hold = null;
    isleSfx('', /juice|smooth/.test(H2.name) ? [[300, 500, 0.15, 'sine', 0.06], [320, 520, 0.15, 'sine', 0.06, 0.2], [340, 560, 0.15, 'sine', 0.06, 0.4]] : [[200, 120, 0.08, 'square', 0.04], [210, 130, 0.08, 'square', 0.04, 0.15], [220, 140, 0.08, 'square', 0.04, 0.3]]);
    kidSay(p, /juice|smooth/.test(H2.name) ? 'Mmm, delicious! Slurp!' : 'Yum yum yum!', false); islePuff(p.x, p.y + 1.4, p.z, 8, [1, 0.8, 0.4], 2, 0.6, 0.12);
  }
  function giveHeld(p){
    var H2 = p.hold, g = IS.g, n = ISLE.meet(g, p), o = isleOther(p), wz = IS.wiz, T2, key;
    if (!H2) return;
    if (o){ o.hold = { k: H2.k, icon: H2.icon, name: H2.name, n: 1 }; H2.n--; if (H2.n <= 0) p.hold = null; kidSay(p, 'This ' + H2.name + ' is for you!', true); if (IS.net.on && !o.local) liveCast('give', { k: p.id, to: o.id, item: [H2.k, H2.icon, H2.name] }); return; }
    key = n ? 'n' + n.i : (wz && Math.abs(wz.x - p.x) + Math.abs(wz.z - p.z) < 4) ? 'wiz' : IS.chat ? IS.chat.key : '';
    if (!key || key.indexOf('st:') === 0) return;
    H2.n--; if (H2.n <= 0) p.hold = null;
    T2 = talker(key);
    kidSay(p, 'This is for you!', false, function(){
      if (!IS.chat || IS.chat.key !== key) startChat(key, p.slot);
      line(key, fill(pickNew(THANKS, 'thanks'), p).replace('{item}', (/^[aeiou]/.test(H2.name) ? 'an ' : 'a ') + H2.name));
      if (T2.ent && T2.ent.act !== undefined && /^n\d$/.test(key)) T2.ent.act = { k: 'cheer', t: 0 };
      if (H2.k === 'medal' && T2.ent && /^n\d$/.test(key)) T2.ent.medal = true;
      isleConfetti(T2.x, T2.y - 0.4, T2.z, 16); isleSfx('yes');
    });
  }
  /* Harry and Effie's ten questions together */
  function teamStart(p, topic, seed, send){
    var o = isleOther(p) || IS.g.players.filter(function(q){ return q !== p; })[0];
    if (!TEAM_SAY[topic] || !o) return;
    IS.team = { topic: topic, rnd: ISLE.lcg(seed), n: 0, right: 0, by: p.id, with: o.id };
    teamNext();
    kidSay(p, 'Maybe we should try ' + TEAM_SAY[topic] + ' together!', false, function(){});
    if (send && IS.net.on) liveCast('team', { k: p.id, topic: topic, seed: seed });
  }
  function teamNext(){ var T = IS.team, r = T.rnd; T.q = teamQ(T.topic, r); T.opts = (function(q){ var o = [q.num], d = [1, -1, 2, -2, 3]; d.forEach(function(x, k){ var v = q.num + x * (q.num > 20 ? (k % 2 ? 2 : 1) : 1); if (o.length < 3 && v >= 0 && o.indexOf(v) < 0) o.push(v); }); return o.sort(function(a, b){ return (a * 7 + T.n) % 5 - (b * 7 + T.n) % 5; }); })(T.q); }
  function teamAnswer(p, j, send){
    var T = IS.team, v, ok, g = IS.g, a, b;
    if (!T || T.wait) return;
    v = T.opts[j]; ok = v === T.q.num; T.n++; if (ok) T.right++;
    if (send && IS.net.on) liveCast('teamA', { k: p.id, j: j, n: T.n });
    if (ok){ isleSfx('yes'); isleConfetti(p.x, p.y + 2, p.z, 10); IS.g.players.forEach(function(q){ if (q.local) earn(q, 1); }); } else isleSfx('no');
    kidSay(p, String(v), false);
    if (T.n >= 10){
      a = ISLE.byId(g, T.by); b = ISLE.byId(g, T.with); T.done = true;
      setTimeout(function(){ if (!IS || !IS.team) return; isleToast('Team work! ' + T.right + ' out of 10! ✋', 3); speakOk('Ten done! ' + T.right + ' out of ten! High five!', 'wizard'); if (a && b) hi5Pair(a, b, false); isleConfetti(p.x, p.y + 2.5, p.z, 50); IS.team = null; }, 900);
      return;
    }
    T.wait = true;
    setTimeout(function(){ if (!IS || IS.team !== T) return; T.wait = false; teamNext(); speakOk(ok ? pickNew(['Yes!', 'Correct!', 'Great team work!'], 'tyes') : 'It was ' + T.q.num + '.', 'wizard'); }, 900);
  }
  /* ---------- the Wizard: leads the way, helps with the answer, and keeps nodding off ---------- */
  function wizInit(){ IS.wiz = { x: 7, z: 5, hx: 7, hz: 5, y: ISLE.groundAt(7, 5), yaw: 0, st: 'idle', walk: 0, speed: 0, nap: 60 + Math.random() * 40, talk: 0 }; }
  /* Someone is already being talked to (or doing a quiz, a race, an arm wrestle): nobody else chips in. */
  function busyNow(){ var g = IS.g; return !!(IS.ridePlay || IS.hub || rescueScene() || growBusy() || IS.chat || IS.team || IS.book || IS.typing || g.players.some(function(q){ return q.local && (q.act || q.race || q.task); })); }
  function wizLead(p){
    var g = IS.g, best = null, bd = 1e9, kid = p.kid, n;
    g.rings.forEach(function(R){ var d = (R.x - p.x) * (R.x - p.x) + (R.z - p.z) * (R.z - p.z); if (!ISLE.has(g, p, R.id) && d < bd){ bd = d; best = R; } });
    if (!best){ line('wiz', fill('You’ve got all the ring stars, {name}! Try the Jump Hill or the stepping stones!', p)); return; }
    n = p.tables && p.tables.length ? p.tables[rint(0, p.tables.length - 1)] : 3;
    IS.wiz.st = 'lead'; IS.wiz.to = { x: best.x, z: best.z + 2.6, ring: best.id, for: p.id };
    line('wiz', kid === 'harry' ? 'Follow me to do our ' + n + ' times tables!' : fill('Follow me, {name}! Let’s go and do some counting!', p));
  }
  var WIZ_PLACES = [['library', '📚 Library'], ['wall', '✏️ Writing Wall'], ['snacks', '🍿 Snack Street'], ['french', '🇫🇷 France'], ['spanish', '🇪🇸 Spain'], ['german', '🇩🇪 Germany'], ['meadow', '🐸 Frog Meadow'], ['river', '🛟 Lazy River'], ['forest', '🌳 Forest'], ['mine', '⛏️ Gold Mine'], ['tele', '✨ Transporter']];
  function EXTRA(id){ return id === 'river' ? { x: ISLE.RIVER.x, z: ISLE.RIVER.z + 12, d: 0, name: 'Center Parcs Lazy River' } : id === 'forest' ? { x: ISLE.FOREST.x, z: ISLE.FOREST.z - 14, d: 0, name: 'Forest' } : id === 'mine' ? { x: ISLE.FORGE.x + (ISLE.MINE.x < 0 ? -6 : 6), z: ISLE.MINE.z + 4, d: 0, name: 'Gold Mine' } : id === 'tele' ? { x: 0, z: 20, d: 0, name: 'Transporter' } : null; }
  function wizTake(p, id){
    var A = ISLE.AREAS.filter(function(a){ return a.id === id; })[0] || EXTRA(id);
    if (!A) return;
    IS.wiz.st = 'lead'; IS.wiz.to = { x: A.x, z: A.z + A.d / 2 - 2, place: A.name, for: p.id };
    line('wiz', 'To the ' + (id === 'french' || id === 'spanish' || id === 'german' ? A.name + ' corner' : A.name) + '! Follow me! Off we go!');
  }
  function wizSilly(){
    var W = IS.wiz;
    isleSfx('', [[400, 1600, 0.3, 'sine', 0.07], [1600, 200, 0.4, 'sawtooth', 0.04, 0.3], [300, 900, 0.2, 'square', 0.04, 0.7]]);
    islePuff(W.x, W.y + 3, W.z, 20, [0.8, 0.6, 1], 3, 1, 0.2);
    line('wiz', pickNew(['Boing boing! Wibble wobble! Hee hee!', 'Abraca-DOODLE! Oops, wrong spell!', 'Ploop! Fizzle! Pop! Ha ha!', 'Hocus pocus, I’ve lost my focus!'], 'silly'), function(){ W.st = 'sleep'; W.sleepT = 4; });
  }
  function wizStep(dt){
    var W = IS.wiz, g = IS.g, p = g.players.filter(function(q){ return q.local; })[0], dx, dz, d, sp = 0, tx, tz, f, R, A;
    if (!W || !p) return;
    W.speed = 0;
    dx = p.x - W.x; dz = p.z - W.z; d = Math.sqrt(dx * dx + dz * dz);
    if (W.st !== 'lead' && d > 60 && Math.abs(W.x - (W.hx || 7)) + Math.abs(W.z - (W.hz || 5)) > 40){ W.x = W.hx || 7; W.z = W.hz || 5; W.y = ISLE.groundAt(W.x, W.z); return; }
    if (W.st === 'sleep'){
      W.sleepT -= dt;
      if (t2(W, 'zz', 1.2)) isleSfx('', [[180, 140, 0.6, 'sine', 0.04]]);
      if (W.sleepT <= 0){ W.st = 'idle'; W.nap = 70 + Math.random() * 60; isleSfx('', [[300, 1200, 0.15, 'square', 0.05]]); if (d < 10 && !busyNow()) speakAs(pickNew(['Oops! I’ve done it again!', 'Wha? Oh! Oops, I’ve done it again!', 'Snort! Oh dear, I’ve done it again! Hee hee!'], 'oops'), 'wizard'); }
      return;
    }
    if (W.st === 'idle' && !(IS.chat && IS.chat.key === 'wiz')){ W.nap -= dt; if (W.nap <= 0 && d < 14){ W.st = 'sleep'; W.sleepT = 5; return; } }
    if (W.st === 'lead' && W.to){
      tx = W.to.x - W.x; tz = W.to.z - W.z; f = Math.sqrt(tx * tx + tz * tz);
      if (f < 0.8){
        W.st = 'idle';
        if (W.to.ring){ R = g.rings.filter(function(q){ return q.id === W.to.ring; })[0]; if (R && !R.owner) speakOk('Here we are! Stand in the blue ring!', 'wizard'); }
        else speakOk('Here we are! The ' + W.to.place + '!', 'wizard');
        W.to = null; return;
      }
      if (d > 9){ W.yaw = Math.atan2(dx, dz); if (d > 40){ W.st = 'idle'; W.to = null; return; } if (t2(W, 'wait', 25) && !busyNow()) speakOk(fill(pickNew(['Come on, {name}! This way!', 'Over here, {name}!', 'Follow me! Not far now!'], 'come'), p), 'wizard'); return; }
      sp = 5.6; W.x += tx / f * Math.min(f, sp * dt); W.z += tz / f * Math.min(f, sp * dt); W.yaw = Math.atan2(tx, tz);
    } else if (!(IS.chat && IS.chat.key === 'wiz')){
      /* he wanders about on his own, never far from the middle of things, and pops up now and then */
      /* he potters about near the Star Tree, and keeps out of the way: he never walks up to them, they come to him */
      if (!W.rt || Math.abs(W.rt.x - W.x) + Math.abs(W.rt.z - W.z) < 0.6 || IS.t > (W.rtT || 0)){ var ang = Math.random() * 6.283, rd = 3 + Math.random() * 9; W.rt = { x: (W.hx || 7) + Math.cos(ang) * rd, z: (W.hz || 5) + Math.sin(ang) * rd }; W.rtT = IS.t + 10; if (ISLE.groundAt(W.rt.x, W.rt.z) < 0.3 || Math.hypot(W.rt.x - p.x, W.rt.z - p.z) < 7) W.rt = null; }
      if (W.rt && d < 6 && Math.hypot(W.rt.x - p.x, W.rt.z - p.z) < d + 1) W.rt = null;
      if (W.rt){ tx = W.rt.x - W.x; tz = W.rt.z - W.z; f = Math.sqrt(tx * tx + tz * tz) || 1; sp = 2.4; W.x += tx / f * Math.min(f, sp * dt); W.z += tz / f * Math.min(f, sp * dt); W.yaw = Math.atan2(tx, tz); }
    } else W.yaw += (Math.atan2(dx, dz) - W.yaw) * Math.min(1, dt * 2) * (Math.abs(Math.atan2(dx, dz) - W.yaw) < 3 ? 1 : 0);
    if (sp){ A = ISLE.groundAt(W.x, W.z); if (A >= 0.3) W.y = A; W.speed = sp; W.walk += sp * dt * 1.6; }
    /* help at the rings: no answer for a while, and the Wizard says it */
    g.players.forEach(function(q){
      var R2 = q.local && q.task ? g.rings.filter(function(r){ return r.id === q.task && r.owner === q.id; })[0] : null, k;
      if (!R2 || !R2.q || R2.wait > 0){ return; }
      k = R2.id + '|' + R2.q.id + '|' + R2.by[q.id];
      if (IS.askAt[k] == null) IS.askAt[k] = IS.t;
      if (IS.t - IS.askAt[k] > qv(60, 40, 15) && !IS.hinted[k] && !IS.chat && Math.abs(W.x - q.x) + Math.abs(W.z - q.z) < 30){ IS.hinted[k] = true; IS.hint = { pid: q.id, ring: R2.id, j: R2.opts.indexOf(R2.q.num), until: IS.t + 6 }; speakAs(fill(pickNew(['Psst, {name}! I think it’s ' + R2.q.num + '!', 'Hmm, let me think. It’s ' + R2.q.num + '!', 'Wizard tip! The answer is ' + R2.q.num + '!'], 'hint'), q), 'wizard'); }
    });
  }
  function t2(o, key, every){ var k = '_' + key; if ((o[k] || 0) <= IS.t){ o[k] = IS.t + every; return true; } return false; }
  /* The teachers stay in their corners, turning to whoever comes near. */
  function teachInit(){ IS.teach = {}; ISLE.TEACHERS.forEach(function(T){ IS.teach[T.id] = { x: T.x, z: T.z, y: ISLE.groundAt(T.x, T.z), yaw: 0, talk: 0, walk: 0 }; outOfWall(IS.teach[T.id]); }); }
  function teachStep(dt){ var g = IS.g, p = g.players[0]; Object.keys(IS.teach).forEach(function(k){ var T = IS.teach[k], dx = p.x - T.x, dz = p.z - T.z; if (dx * dx + dz * dz < 400) T.yaw += (Math.atan2(dx, dz) - T.yaw) * Math.min(1, dt * 3) * (Math.abs(Math.atan2(dx, dz) - T.yaw) < 3 ? 1 : 0); }); }
  /* ---------- the speech bubble: over a friend, the Wizard, a teacher, a stand, the library, the wall, the other child or a bike ---------- */
  function isleMeetCard(){
    var g = IS.g, el = $('isle-meet'), bub = $('isle-bub'), i, p, n, o, A, sig, who = null, tgt = null, rr, key, W = IS.wiz, d, C;
    if (!el || !bub) return;
    for (i = 0; i < g.players.length && !who; i++){
      p = g.players[i]; if (!p.local || p.dead > 0) continue;
      A = p.act;
      if (A && A.k === 'arm' && !A.done){ who = { p: p, i: i, arm: true, n: A.n }; break; }
      if (p.ride >= 0){ who = { p: p, i: i, off: g.rides[p.ride].k }; break; }
      if (p.race){ who = { p: p, i: i, race: p.race.n }; break; }
      if (A || p.task) continue;
      if (IS.team){ tgt = { p: p, i: i, team: true, o: isleOther(p) || g.players.filter(function(q){ return q !== p; })[0] }; break; }
      key = '';
      if (IS.zooUI) continue;      /* inside a pen: no one else comes up */
      if (IS.chat && IS.chat.slot === i && IS.chat.key !== IS.byeKey && chatNear(IS.chat.key, p)){ tgt = { p: p, i: i, key: IS.chat.key }; break; }
      if (IS.chatEnd && IS.t - IS.chatEnd < 1.2) continue;
      if (IS.callKey && p.local){ var cp = talkPos(IS.callKey); if (cp && Math.abs(cp.x - p.x) < 18 && Math.abs(cp.z - p.z) < 18) key = IS.callKey; else IS.callKey = ''; }      /* you tapped the circle over their head */
      if (!key && p.local){ key = zooKeyNear(p); if (key && !IS.chat) IS.okKey = key; }      /* a zoo sign: straight to talking, no hello first */
      n = !key && ISLE.meet(g, p); if (n && Math.hypot(n.x - p.x, n.z - p.z) < 2.4) key = 'n' + n.i;      /* only when you walk right up to them */
      if (!key && W && W.st !== 'sleep' && Math.abs(W.x - p.x) < 3.4 && Math.abs(W.z - p.z) < 3.4) key = 'wiz';
      if (!key) Object.keys(IS.teach).forEach(function(k){ var T = IS.teach[k]; if (Math.abs(T.x - p.x) < 3.4 && Math.abs(T.z - p.z) < 3.4) key = k; });
      if (!key) ISLE.OAKS.forEach(function(q, k){ if (!key && (IS.chop[k] == null || (IS.chat && IS.chat.key === 'oak:' + k)) && Math.abs(q[0] - p.x) < 2 && Math.abs(q[1] - p.z) < 2) key = 'oak:' + k; });
      if (!key) ISLE.GOLD.forEach(function(q, k){ if (!key && (IS.dug[k] == null || (IS.chat && IS.chat.key === 'gold:' + k)) && Math.abs(q[0] - p.x) < 2.3 && Math.abs(q[1] - p.z) < 2.3) key = 'gold:' + k; });
      if (!key && Math.abs(p.x - ISLE.FORGE.x) < 2.6 && Math.abs(p.z - ISLE.FORGE.z) < 2.6) key = 'forge';
      if (!key && Math.abs(p.x - ISLE.YARD.x) < 4 && Math.abs(p.z - ISLE.YARD.z - 6) < 2.5) key = 'yard';
      if (!key && Math.abs(p.x - ISLE.TELE.x) < 1.6 && Math.abs(p.z - ISLE.TELE.z) < 1.6) key = 'tele';
      if (!key && esWorld(IS.island)) key = esInfoNear(p);
      if (!key) ISLE.STANDS.forEach(function(s2){ if (Math.abs(s2.x - p.x) < 2.2 && p.z > s2.z - 0.6 && p.z < s2.z + 3) key = 'st:' + s2.k; });
      if (!key) (IS.pets || []).forEach(function(P2){ if (!key && !P2.owner && Math.abs(P2.x - p.x) < 2.8 && Math.abs(P2.z - p.z) < 2.8) key = 'pet:' + P2.i; });
      if (!key && Math.abs(p.x - LIB().x) < 4 && p.z > LIB().z - 2 && p.z < LIB().z + 4) key = 'lib';
      if (!key && Math.abs(p.x - WALL().x) < 7.5 && p.z > WALL().z - 4 && p.z < WALL().z) key = 'wall';
      if (key && key !== IS.callKey && (PEOPLE_KEY.test(key) || key === 'wiz' || LANG[key]) && (qLevel() === 0 || (IS.quiet || 0) > IS.t)) key = '';      /* on Mild nobody pops up – tap the circle over their head to talk; on the others there's a quiet spell after a chat or a ❌ (Adam, 24 Dec 2026) */
      if (key && key === IS.byeKey) key = '';
      else if (!key && IS.byeKey) IS.byeKey = '';
      if (key){ tgt = { p: p, i: i, key: key }; break; }
      o = isleOther(p); rr = ISLE.rideNear(g, p);
      if (o) tgt = { p: p, i: i, o: o };
      else if (rr) tgt = { p: p, i: i, r: rr };
      if (tgt) break;
    }
    /* the box at the bottom */
    var held = !who && g.players.filter(function(q){ return q.local && (q.hold || petOf(q)); })[0], hp = held ? petOf(held) : null;
    sig = who ? [who.i, who.off || '', who.race != null ? 'race' + who.race : '', who.arm ? (who.p.act.t < 0.8 ? 'r' : 'g') : ''].join('|') : held ? 'hold|' + (held.hold ? held.hold.k + held.hold.n : '') + '|' + (hp ? hp.name : '') : '';
    paint(el, sig, function(){
      if (held && !who) return [h('div', { class: 'imb' },
        held.hold ? h('button', { type: 'button', id: 'isle-eat', 'data-act': 'isle-chat', 'data-slot': String(held.slot), 'data-v': 'eat', text: held.hold.k === 'medal' ? '🥇 Wear the medal' : (/juice|smooth/.test(held.hold.name) ? '😋 Drink the ' : '😋 Eat the ') + held.hold.name + (held.hold.n > 1 ? ' (' + held.hold.n + ')' : '') }) : null,
        hp ? h('button', { type: 'button', class: 'pet', id: 'isle-release', 'data-act': 'isle-chat', 'data-slot': String(held.slot), 'data-v': 'release', text: '👋 Let ' + hp.name + ' go' }) : null)];
      if (!who) return [];
      if (who.race != null) return [h('p', { class: 'imt', text: '🏁 Race ' + NPC_NAMES[who.race].name + ' to the flag!' })];
      if (who.off) return [h('div', { class: 'imb' }, h('button', { type: 'button', id: 'isle-ride-off', 'data-act': 'isle-ride', 'data-slot': String(who.i), 'data-v': 'off', text: RESCUE[who.off] ? '🛑 Get out' : '🛑 Get off the ' + (who.off === 'bike' && IS.island === 'texas' ? 'horse' : who.off) }))];
      return [h('p', { class: 'imt', text: '💪 ' + NPC_NAMES[who.n].name }), h('div', { class: 'iarmbar' }, h('i', { id: 'isle-armpos' }), h('b')),
        h('button', { class: 'iarmgo', type: 'button', id: 'isle-armtap', 'data-act': 'isle-arm', text: who.p.act.t < 0.8 ? 'Ready…' : 'TAP! TAP! TAP!' })];
    });
    el.hidden = !who && !held;
    if (who && who.arm){ A = $('isle-armpos'); if (A) A.style.left = ((who.p.act.pos + 1) * 50).toFixed(1) + '%'; }
    /* the speech bubble */
    if (who) tgt = null;
    /* first just a hello: their name, ✅ to talk, ❌ to be left alone. Nothing opens until ✅. */
    var invK = tgt && !tgt.team && !tgt.r ? (tgt.key || (tgt.o ? 'o:' + tgt.o.id : '')) : '';
    if (IS.okKey && invK !== IS.okKey) IS.okKey = '';
    if (invK && ((IS.inv || {})[invK] || 0) > IS.t) tgt = null;
    else if (invK && invK !== IS.okKey){ tgt.inv = invK; if (IS.invSaid !== invK){ IS.invSaid = invK; inviteHello(tgt); } }
    if (!invK) IS.invSaid = '';
    /* whoever is talking to you stands still, so they're easy to tap */
    var holdK = (IS.chat && IS.chat.key) || invK;
    if (holdK){ if (holdK === 'wiz' && IS.wiz){ IS.wiz.st = 'idle'; IS.wiz.to = null; IS.wiz.roam = IS.t + 3; } else if (/^n\d$/.test(holdK) && g.npcs[+holdK.slice(1)]){ var hn = g.npcs[+holdK.slice(1)]; hn.st = 'idle'; hn.wait = 2; hn.speed = 0; } }
    talkTaps(holdK);
    if (!tgt || !tgt.key || tgt.inv){ if (IS.chat){ IS.chat = null; IS.chatEnd = IS.t; IS.quiet = IS.t + qv(120, 75, 30); } }
    else if (!IS.chat || IS.chat.key !== tgt.key) startChat(tgt.key, tgt.i);
    C = IS.chat;
    sig = !tgt ? '' : tgt.inv ? 'inv|' + tgt.inv + '|' + tgt.i : tgt.team ? ['t', IS.team.n, IS.team.wait ? 1 : 0, tgt.i].join('|') : tgt.key ? [tgt.key, tgt.i, C.line, C.step, C.busy ? 1 : 0, tgt.p.hold ? tgt.p.hold.k + tgt.p.hold.n : ''].join('|') : tgt.o ? ['o', tgt.o.id, tgt.i, tgt.p.hold ? 1 : 0].join('|') : ['r', tgt.r.i, tgt.i].join('|');
    paint(bub, sig, function(){
      var T, sl = String(tgt && tgt.i), give = tgt && tgt.p.hold && tgt.key && tgt.key.indexOf('st:') !== 0 && tgt.key !== 'lib' && tgt.key !== 'wall' && !LANG[tgt.key];
      function b(v, text, cls, off){ return h('button', { type: 'button', class: 'ibb' + (cls ? ' ' + cls : ''), id: 'isle-chat-' + v.replace(/[^a-z0-9]/gi, ''), 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': v, disabled: !!off, text: text }); }
      function act(v, text){ return h('button', { type: 'button', class: 'ibb act', id: 'isle-do-' + v, 'data-act': 'isle-do', 'data-slot': sl, 'data-v': v, text: text }); }
      if (!tgt) return [];
      if (tgt.inv) return inviteCard(tgt);
      if (tgt.team){ var TM = IS.team; return [h('p', { class: 'ibn', text: '🤝 Harry and Effie · ' + (TM.n + 1) + ' of 10' }), h('p', { class: 'ibq', text: TM.q.show }), h('div', { class: 'ibr' }, TM.opts.map(function(v, k){ return b('ta' + k, String(v), 'ans', TM.wait); }))]; }
      if (tgt.r) return [h('button', { type: 'button', class: 'ibb big', id: 'isle-ride-on', 'data-act': 'isle-ride', 'data-slot': sl, 'data-v': 'on', text: RESCUE[tgt.r.k] ? RESCUE[tgt.r.k].on : tgt.r.k === 'boat' ? '🚤 Drive the speed boat' : tgt.r.k === 'plane' ? '✈️ Fly the plane' : tgt.r.k === 'bike' && IS.island === 'texas' ? '🐎 Ride the horse' : tgt.r.k === 'bike' ? '🚲 Ride the bike' : tgt.r.k === 'scooter' ? '🛴 Ride the scooter' : '👶 Push the pram' })];
      if (tgt.o) return [h('p', { class: 'ibn', text: '👋 ' + nameOf(tgt.o) }),
        h('div', { class: 'ibr' }, TEAM_TOPICS.filter(function(q){ return tgt.p.kid === 'harry' || /^(add|c10|dbl|x2|x10)$/.test(q[0]); }).slice(0, 5).map(function(q){ return b('team:' + q[0], q[1] + ' together', 'act'); })),
        h('div', { class: 'ibr' }, act('pal', '✋ High five'), tgt.p.hold ? b('give', '🎁 Give ' + tgt.p.hold.icon) : null, KID_SAY.map(function(t2, k){ return b('say' + k, t2); }))];
      T = talker(tgt.key);
      var top = [h('p', { class: 'ibn', text: T.icon + ' ' + T.name }), C.line && !(V.sound && canSay()) ? h('p', { class: 'ibl', id: 'isle-bub-line', text: C.line }) : null];      /* with sound on, the words are spoken, not written */
      if (C.step === 'quiz') return top.concat([C.q.pic ? h('p', { class: 'ibpic', text: C.q.pic }) : null, h('p', { class: 'ibq' + (C.q.show.length > 26 ? ' long' : ''), text: C.q.show + (C.round ? '  ' + (C.round.n + 1) + '/10' : '') }, earBtn(C.q)), h('div', { class: 'ibr' }, C.opts.map(function(v, k){ return b((C.pay ? 'pay' : 'a') + k, String(v) + (C.pay ? ' 🪙' : ''), 'ans', C.busy); }))]);
      if (C.step === 'go') return top.concat([h('div', { class: 'ibr' }, WIZ_PLACES.map(function(q){ return b('go:' + q[0], q[1], 'act'); }))]);
      if (C.step === 'menu' && offersFor(tgt.key, tgt.p)) return offerRow(tgt, C, sl, give);
      if (/^n\d$/.test(tgt.key)) return top.concat([h('div', { class: 'ibr' }, [['sum', '🔢 Ask me a sum'], ['ten', '🔟 Ten sums!'], ['words', tgt.p.kid === 'effie' ? '🔤 Read a word' : '🔤 Word game'], ['hello', '👋 Hello!'], ['joke', '😂 Joke'], ['like', '❓ What do you like?'], ['bye', '👋 Bye!']].map(function(q){ return b(q[0], q[1], '', C.busy); }).concat(give ? [b('give', '🎁 Give ' + tgt.p.hold.icon)] : [])),
        h('div', { class: 'ibr' }, [['hi5', '✋ High five'], ['arm', '💪 Arm wrestle'], ['race', '🏁 Race'], ['dance', '💃 Dance']].map(function(q){ return act(q[0], q[1]); }))]);
      if (tgt.key === 'wiz') return top.concat([h('div', { class: 'ibr' }, [['lead', '⭐ Help me find a star'], ['hard', '🧙 A harder one!'], ['hardten', '🔟 Ten wizard sums'], ['words', '🔤 Word game'], ['go', '🗺 Take me somewhere'], ['silly', '😂 Be silly!'], ['bye', '👋 Bye!']].map(function(q){ return b(q[0], q[1], q[0] === 'lead' || q[0] === 'hard' ? 'act' : '', C.busy); }).concat(give ? [b('give', '🎁 Give ' + tgt.p.hold.icon)] : []))]);
      if (tgt.key.indexOf('inf:') === 0) return top.concat([h('div', { class: 'ibr' }, [['infq', '❓ Ask me a question'], ['inft', '🔁 Tell me again'], ['bye', '👋 Bye!']].map(function(q){ return b(q[0], q[1], q[0] === 'infq' ? 'act' : '', C.busy); }))]);
      if (LANG[tgt.key]) return top.concat([h('div', { class: 'ibr' }, [['count', '🔢 Count to 10'], ['word', '👋 Teach me a word'], ['lq', '❓ Quiz me'], ['cool', '😎 Say something cool'], ['bye', '👋 Bye!']].map(function(q){ return b(q[0], q[1], '', C.busy); }))]);
      if (tgt.key.indexOf('st:') === 0) return top.concat([h('div', { class: 'ibr' }, MENU[tgt.key.slice(3)].map(function(m){ return b('buy:' + m[0], m[1] + ' ' + m[2] + ' · ' + m[3] + ' 🪙', 'act', C.busy); }))]);
      if (C.step === 'tap') return top.concat([h('div', { class: 'ibr' }, b('tap', C.tapLabel + ' ' + C.taps + '/3', 'ans'))]);
      if (tgt.key.indexOf('oak:') === 0) return top.concat([h('div', { class: 'ibr' }, b('chop', '🪓 Chop it down', 'act', C.busy))]);
      if (tgt.key.indexOf('gold:') === 0) return top.concat([h('div', { class: 'ibr' }, b('mine', '⛏️ Dig for gold', 'act', C.busy))]);
      if (tgt.key === 'forge') return top.concat([h('div', { class: 'ibr' }, b('medal', '🥇 Make a gold medal (5 🟡)', 'act', C.busy))]);
      if (tgt.key === 'yard') return top.concat([h('div', { class: 'ibr' }, b('build', '🏠 Build a house (10 🪵)', 'act', C.busy))]);
      if (tgt.key === 'tele') return top.concat([h('div', { class: 'ibr' }, isleOrder().map(function(id){ var need = TELE_LV[id], lk = lvOf(xpOf(tgt.p.kid)) < need; return b('warp:' + id, ISLANDS[id].icon + ' ' + ISLANDS[id].name + (lk ? ' 🔒 Level ' + need : ''), lk ? '' : 'act', C.busy); }))]);
      if (tgt.key.indexOf('pet:') === 0){ var P3 = IS.pets[+tgt.key.slice(4)]; return top.concat([h('div', { class: 'ibr' }, b('cuddle', '❤️ Give ' + P3.name + ' a cuddle', 'act', C.busy), P3.love ? b('adopt', '🐾 Be my companion!', 'act', C.busy) : null)]); }
      if (tgt.key === 'lib') return top.concat([h('div', { class: 'ibr' }, h('button', { type: 'button', class: 'ibb act', id: 'isle-lib-open', 'data-act': 'isle-lib', 'data-slot': sl, text: '📖 Read a story' }), h('button', { type: 'button', class: 'ibb act', id: 'isle-type-open', 'data-act': 'isle-type', 'data-slot': sl, text: '⌨️ Typing practice' }))]);
      return top.concat([h('div', { class: 'ibr' }, h('button', { type: 'button', class: 'ibb act', id: 'isle-wall-open', 'data-act': 'isle-wall', 'data-slot': sl, text: '✏️ Write my name' }))]);
    });
    bub.hidden = !tgt; IS.bubAt = tgt;
  }
  /* Keeps the speech bubble over the head it belongs to; runs after each picture is drawn. */
  /* The little hello card over a character, and what ✅ / ❌ do. */
  var PEOPLE_KEY = /^(n\d|wiz|fr|es|de)$/;
  function inviteHello(tgt){
    var T;
    if (tgt.o || !tgt.key) return;
    T = talker(tgt.key);
    if (T.ent) T.ent.talk = IS.t + 1.2;      /* a little wave – they only speak once you say ✅ (Adam, 24 Dec 2026) */
  }
  function inviteCard(tgt){
    var T = tgt.key ? talker(tgt.key) : { icon: '👋', name: nameOf(tgt.o) }, k = tgt.inv, sl = String(tgt.i);
    return [h('div', { class: 'iinv', id: 'isle-inv' },
      h('span', { class: 'iinvn', 'aria-label': T.name, text: T.icon }),      /* just their picture: they say their name out loud */
      h('button', { type: 'button', class: 'iinvb yes', id: 'isle-inv-yes', 'data-act': 'isle-inv', 'data-k': k, 'data-slot': sl, 'data-v': 'yes', 'aria-label': 'Yes, talk to ' + T.name, text: '✅' }),
      h('button', { type: 'button', class: 'iinvb no', id: 'isle-inv-no', 'data-act': 'isle-inv', 'data-k': k, 'data-slot': sl, 'data-v': 'no', 'aria-label': 'No thanks', text: '❌' }))];
  }
  function isleInvite(k, yes){
    if (!IS || !k) return;
    if (yes){ IS.okKey = k; isleSfx('', [[660, 660, 0.06, 'triangle', 0.05], [880, 880, 0.08, 'triangle', 0.05, 0.06]]); }
    else { IS.inv = IS.inv || {}; IS.inv[k] = IS.t + 120; IS.okKey = ''; IS.quiet = IS.t + qv(150, 90, 40); isleSfx('pop'); }
    isleMeetCard();
  }
  function isleBubPlace(){
    var bub = $('isle-bub'), T = IS.bubAt, s, w, hgt, P0;
    if (!bub || !T || bub.hidden || !IG.cw) return;
    if (T.key){ P0 = talker(T.key); T.x = P0.x; T.y = P0.y; T.z = P0.z; }
    else if (T.o){ T.x = T.o.x; T.y = T.o.y + 2.2 * AV + 0.4; T.z = T.o.z; }
    else if (T.r){ T.x = T.r.x; T.y = ISLE.groundAt(T.r.x, T.r.z) + 1.4; T.z = T.r.z; }
    s = isleProj(T.x, T.y, T.z); if (!s) return;
    w = bub.offsetWidth || 300; hgt = bub.offsetHeight || 150;
    s[0] = Math.max(w / 2 + 8, Math.min(IG.cw - w / 2 - 8, s[0])); s[1] = Math.max(hgt + 70, Math.min(IG.ch - 20, s[1]));
    bub.style.transform = 'translate(' + s[0].toFixed(0) + 'px,' + s[1].toFixed(0) + 'px) translate(-50%,-100%)';
  }
  /* ---------- drawing the Wizard, the teachers and what the children carry ---------- */
  function isleWizard(){
    if (IS.wiz && hdNpcModel('wiz', IS.wiz.x, IS.wiz.y, IS.wiz.z, IS.wiz.yaw, IS.wiz.st === 'sleep' ? 0 : IS.wiz.speed || 0, (IS.wiz.talk || 0) > IS.t)) return;
    var W = IS.wiz, t = IS.t, robe = WIZ_ROBE[IS.island] || WIZ_ROBE.star, sw = Math.min(1, W.speed / 4), a = Math.sin(W.walk) * 0.6 * sw, sleep = W.st === 'sleep', talk = (W.talk || 0) > t, beard = [0.96, 0.96, 0.98], skin = [0.98, 0.84, 0.72], gold = [1, 0.8, 0.25], k;
    igPush(); igT(W.x, W.y + (sleep ? 0 : Math.abs(Math.sin(W.walk)) * 0.06), W.z); igRY(W.yaw); igS(1.05, 1.05, 1.05);
    if (sleep) igRZ(0.12 + Math.sin(t * 1.5) * 0.04);
    igCube(-0.18, 0.2, 0.05 + a * 0.15, 0.24, 0.4, 0.34, [0.3, 0.2, 0.15]); igCube(0.18, 0.2, 0.05 - a * 0.15, 0.24, 0.4, 0.34, [0.3, 0.2, 0.15]);
    igRound(0, 0.75, 0, 1, 0.9, 0.8, robe); igRound(0, 1.45, 0, 0.84, 0.7, 0.66, robe); igCube(0, 1.0, 0.36, 0.86, 0.1, 0.1, gold);
    for (k = 0; k < 4; k++) igCube(-0.3 + k * 0.2, 0.5 + (k % 2) * 0.5, 0.41, 0.1, 0.1, 0.02, gold, 0.6);
    igPush(); igT(-0.5, 1.65, 0); igRX(sleep ? 0.2 : talk ? -0.6 - Math.sin(t * 6) * 0.3 : -0.2 + a * 0.3); igCube(0, -0.35, 0, 0.24, 0.7, 0.26, robe); igCube(0, -0.75, 0, 0.18, 0.16, 0.18, skin); igPop();
    igPush(); igT(0.5, 1.65, 0); igRX(-0.4); igCube(0, -0.35, 0, 0.24, 0.7, 0.26, robe); igCube(0, -0.72, 0.05, 0.18, 0.16, 0.18, skin);
    igCube(0, -0.2, 0.18, 0.09, 2.6, 0.09, [0.55, 0.36, 0.2]); igCube(0, 1.15, 0.18, 0.3, 0.3, 0.3, [0.6, 0.85, 1], 0.9 + Math.sin(t * 4) * 0.1); igPop();
    igPush(); igT(0, 2.15, 0); if (sleep) igRX(0.35); else if (talk) igRX(Math.sin(t * 9) * 0.06);
    igRound(0, 0, 0, 0.66, 0.62, 0.62, skin); igRound(0, -0.32, 0.22, 0.6, 0.5, 0.3, beard); igRound(0, -0.62, 0.24, 0.36, 0.34, 0.22, beard); igCube(0, -0.06, 0.34, 0.5, 0.1, 0.06, beard);
    igRound(0, 0.02, 0.34, 0.14, 0.12, 0.1, [0.98, 0.66, 0.6]);
    if (sleep) { igCube(-0.15, 0.14, 0.315, 0.13, 0.03, 0.02, [0.15, 0.12, 0.2]); igCube(0.15, 0.14, 0.315, 0.13, 0.03, 0.02, [0.15, 0.12, 0.2]); }
    else igEyes(0.14, 0.15, 0.315, ((t * 0.3) % 1) > 0.96 ? 0.15 : 1, [0.2, 0.4, 0.8]);
    igCube(-0.15, 0.26, 0.32, 0.16, 0.04, 0.02, beard); igCube(0.15, 0.26, 0.32, 0.16, 0.04, 0.02, beard);
    igCube(0, 0.34, 0, 0.98, 0.1, 0.94, robe); igCube(0, 0.58, -0.02, 0.62, 0.4, 0.6, robe); igCube(0, 0.92, -0.06, 0.42, 0.36, 0.42, robe); igCube(0, 1.22, -0.12, 0.24, 0.3, 0.24, robe); igCube(0, 1.42, -0.18, 0.12, 0.16, 0.12, gold, 0.8);
    igCube(0.2, 0.62, 0.29, 0.1, 0.1, 0.02, gold, 0.8); igCube(-0.16, 0.86, 0.2, 0.08, 0.08, 0.02, [1, 1, 0.7], 0.8);
    igPop(); igPop();
    if (sleep && !still()){ var zz = (t % 1.6) / 1.6; igLabel(W.x + 0.5, W.y + 3 + zz * 1.4, W.z, 0.5 + zz * 0.4, 'p:z', 'p', false, 1 - zz); }
  }
  function isleTeacher(key){
    if (key === 'es' && esWorld(IS.island)){ var TL = IS.teach.es; esPerson(TL.x, TL.y, TL.z, TL.yaw, LOLA_LOOK, IS.t * 3, (TL.talk || 0) > IS.t ? 'wave' : null); igSph(TL.x + Math.sin(TL.yaw) * 0.1, TL.y + 1.92, TL.z, 0.18, 0.18, 0.18, [1, 0.4, 0.5]); return; }
    var T = IS.teach[key], t = IS.t, talk = (T.talk || 0) > t, bob = talk ? Math.abs(Math.sin(t * 10)) * 0.06 : Math.sin(t * 2) * 0.02, dark = [0.1, 0.1, 0.14], shades = [0.06, 0.06, 0.1];
    function limb(x, y, z, rx, rz, sx, sy, sz, c){ igPush(); igT(x, y, z); igRX(rx); igRZ(rz); igT(0, -sy / 2, 0); igPush(); igS(sx * 1.05, sy, sz * 1.05); igPrim(2, c); igPop(); igT(0, -sy / 2, 0); igS(sx * 1.05, sx * 1.05, sz * 1.05); igPrim(1, c); igPop(); }
    igPush(); igT(T.x, T.y + bob, T.z); igRY(T.yaw); igS(0.95, 0.95, 0.95);
    if (key === 'fr'){
      var g2 = [0.3, 0.75, 0.3];
      limb(-0.2, 0.5, 0, 0, -0.15, 0.2, 0.46, 0.22, g2); limb(0.2, 0.5, 0, 0, 0.15, 0.2, 0.46, 0.22, g2); igCube(-0.26, 0.05, 0.12, 0.36, 0.08, 0.42, g2); igCube(0.26, 0.05, 0.12, 0.36, 0.08, 0.42, g2);
      igRound(0, 0.84, 0, 0.74, 0.62, 0.48, [1, 1, 1]); for (var st = 0; st < 4; st++) igCube(0, 0.6 + st * 0.15, 0, 0.76, 0.06, 0.5, [0.12, 0.2, 0.6]);
      limb(-0.44, 1.08, 0, talk ? -1.2 - Math.sin(t * 6) * 0.5 : 0.1, -0.1, 0.18, 0.5, 0.2, g2); limb(0.44, 1.08, 0, -0.6, 0.1, 0.18, 0.5, 0.2, g2);
      igPush(); igT(0.44, 1.08, 0); igRX(-0.6); igCube(0, -0.55, 0.3, 0.12, 0.12, 0.9, [0.85, 0.62, 0.3]); igPop();
      igRound(0, 1.36, 0.02, 0.86, 0.48, 0.62, g2); [-1, 1].forEach(function(k){ igRound(k * 0.22, 1.66, 0.12, 0.26, 0.22, 0.24, g2); });
      igCube(0, 1.66, 0.25, 0.72, 0.12, 0.04, shades); igCube(0, 1.18, 0.33, 0.44, 0.05, 0.02, [0.85, 0.35, 0.4]);
      igCube(0.06, 1.86, -0.04, 0.6, 0.12, 0.56, dark); igCube(0.06, 1.94, -0.04, 0.08, 0.1, 0.08, dark);
    } else if (key === 'es'){
      var br = [0.42, 0.26, 0.16];
      limb(-0.18, 0.52, 0, 0, 0, 0.24, 0.48, 0.26, br); limb(0.18, 0.52, 0, 0, 0, 0.24, 0.48, 0.26, br); igCube(-0.18, 0.05, 0.03, 0.26, 0.1, 0.3, dark); igCube(0.18, 0.05, 0.03, 0.26, 0.1, 0.3, dark);
      igRound(0, 0.88, 0, 0.78, 0.72, 0.52, br); igCube(0, 1.2, 0.2, 0.5, 0.16, 0.2, [0.85, 0.1, 0.15]); igCube(0.05, 1.05, 0.29, 0.16, 0.24, 0.04, [0.85, 0.1, 0.15]);
      limb(-0.48, 1.12, 0, talk ? -2.4 + Math.sin(t * 8) * 0.3 : 0.1, -0.1, 0.2, 0.5, 0.22, br); limb(0.48, 1.12, 0, talk ? -2.4 - Math.sin(t * 8) * 0.3 : 0.1, 0.1, 0.2, 0.5, 0.22, br);
      igRound(0, 1.5, 0.04, 0.72, 0.62, 0.66, br); igRound(0, 1.36, 0.36, 0.44, 0.3, 0.22, [0.82, 0.62, 0.5]); igCube(-0.08, 1.34, 0.475, 0.06, 0.08, 0.02, dark); igCube(0.08, 1.34, 0.475, 0.06, 0.08, 0.02, dark); igCube(0, 1.26, 0.47, 0.22, 0.04, 0.04, [0.9, 0.8, 0.3]);
      igCube(0, 1.6, 0.375, 0.66, 0.12, 0.04, shades);
      [-1, 1].forEach(function(k){ igCube(k * 0.42, 1.78, 0, 0.26, 0.1, 0.1, [0.98, 0.94, 0.85]); igCube(k * 0.56, 1.92, 0, 0.1, 0.24, 0.1, [0.98, 0.94, 0.85]); igCube(k * 0.4, 1.62, -0.05, 0.14, 0.1, 0.12, br); });
    } else {
      var bun = [0.92, 0.72, 0.42], sau = [0.78, 0.32, 0.22];
      limb(-0.16, 0.5, 0, 0, 0, 0.18, 0.46, 0.2, [0.25, 0.3, 0.2]); limb(0.16, 0.5, 0, 0, 0, 0.18, 0.46, 0.2, [0.25, 0.3, 0.2]); igCube(-0.16, 0.05, 0.03, 0.22, 0.1, 0.3, dark); igCube(0.16, 0.05, 0.03, 0.22, 0.1, 0.3, dark);
      igRound(-0.32, 1.3, 0, 0.26, 1.5, 0.5, bun); igRound(0.32, 1.3, 0, 0.26, 1.5, 0.5, bun); igRound(0, 1.38, 0, 0.44, 1.8, 0.42, sau);
      for (var m = 0; m < 5; m++) igCube((m % 2 ? 0.07 : -0.07), 0.72 + m * 0.28, 0.22, 0.2, 0.08, 0.02, [1, 0.85, 0.15]);
      igCube(0, 1.78, 0.215, 0.42, 0.12, 0.04, shades); igCube(0, 1.52, 0.215, 0.18, 0.04, 0.02, dark);
      limb(-0.52, 1.25, 0, talk ? -1.8 + Math.sin(t * 6) * 0.4 : 0.1, -0.2, 0.14, 0.5, 0.16, sau); limb(0.52, 1.25, 0, 0.1, 0.2, 0.14, 0.5, 0.16, sau);
      igCube(0, 2.32, 0, 0.6, 0.08, 0.6, [0.2, 0.42, 0.22]); igCube(0, 2.46, 0, 0.36, 0.22, 0.36, [0.2, 0.42, 0.22]); igCube(0.22, 2.5, 0, 0.04, 0.36, 0.04, [0.95, 0.4, 0.3]);
    }
    igPop();
  }
  /* What a child is holding: a drink, a snack or a gold medal. Drawn at the right hand. */
  function isleHeld(p){
    var H = p.hold, k = H && H.k, s = AV;
    if (!H || p.dead > 0) return;
    igPush(); igT(p.x, p.y, p.z); igRY(p.yaw); igS(s, s, s); igT(0.46, 0.62, 0.28);
    if (k === 'oj' || k === 'sm'){ igCube(0, 0, 0, 0.2, 0.28, 0.2, k === 'oj' ? [1, 0.62, 0.1] : [1, 0.4, 0.55]); igCube(0.05, 0.2, 0, 0.04, 0.2, 0.04, [1, 1, 1]); }
    else if (k === 'tc'){ igCube(0, 0, 0, 0.32, 0.16, 0.16, [0.95, 0.78, 0.3]); igCube(0, 0.06, 0, 0.26, 0.08, 0.1, [0.4, 0.75, 0.25]); }
    else if (k === 'na'){ igCube(0, 0, 0, 0.3, 0.1, 0.3, [0.98, 0.8, 0.3]); igCube(0, 0.06, 0, 0.2, 0.05, 0.2, [1, 0.6, 0.1]); }
    else if (k === 'ic' || k === 'su'){ igCube(0, -0.05, 0, 0.14, 0.24, 0.14, [0.9, 0.7, 0.4]); igRound(0, 0.12, 0, 0.2, 0.18, 0.2, k === 'ic' ? [1, 0.85, 0.9] : [0.6, 0.35, 0.25]); igCube(0, 0.24, 0, 0.06, 0.06, 0.06, [0.9, 0.15, 0.2]); }
    else if (k === 'pc' || k === 'tp'){ igCube(0, 0, 0, 0.22, 0.26, 0.22, [0.92, 0.2, 0.25]); igRound(0, 0.16, 0, 0.24, 0.12, 0.24, k === 'pc' ? [1, 0.98, 0.85] : [0.9, 0.62, 0.25]); }
    else if (k === 'medal'){ igCube(0, 0, 0, 0.24, 0.24, 0.05, [1, 0.8, 0.2], 0.4); igCube(0, 0.2, 0, 0.1, 0.18, 0.03, [0.9, 0.2, 0.25]); }
    else if (k === 'log'){ igCube(0, 0, 0, 0.18, 0.18, 0.5, [0.55, 0.36, 0.2]); }
    igPop();
  }
  /* A gold medal worn on the chest, by a child or a friend. */
  function isleMedal(x, y, z, yaw, sc, h){ igPush(); igT(x, y, z); igRY(yaw); igS(sc, sc, sc); igCube(0, h, 0.25, 0.2, 0.2, 0.04, [1, 0.8, 0.2], 0.5); igCube(-0.12, h + 0.2, 0.22, 0.05, 0.3, 0.03, [0.9, 0.2, 0.25]); igCube(0.12, h + 0.2, 0.22, 0.05, 0.3, 0.03, [0.2, 0.4, 0.9]); igPop(); }
  /* ---------- every five minutes something happens: jelly babies, marshmallows or oranges fall from the sky ---------- */
  var TREAT = { volcano: ['jelly', 'The volcano is erupting! It’s raining jelly babies! 🍬', 'Jelly babies'], ice: ['marsh', 'A snow drift! Marshmallows everywhere! ☁️', 'Marshmallows'], star: ['marsh', 'A snow drift! Marshmallows everywhere! ☁️', 'Marshmallows'], jungle: ['orange', 'A tropical storm! Oranges falling from the sky! 🍊', 'Oranges'] };
  var JELLY = [[0.95, 0.2, 0.25], [1, 0.6, 0.1], [1, 0.85, 0.2], [0.3, 0.8, 0.3], [0.6, 0.3, 0.9], [1, 0.45, 0.7]];
  function treatStorm(){
    var g = IS.g, p = g.players.filter(function(q){ return q.local; })[0], T = TREAT[IS.island] || TREAT.star, i, a, d;
    if (!p) return;
    IS.storm = { k: T[0], t: IS.t, until: IS.t + 9 };
    isleToast(T[1], 4); isleFlash(T[0] === 'orange' ? 'rgba(40,60,90,.45)' : T[0] === 'jelly' ? 'rgba(255,120,40,.5)' : 'rgba(255,255,255,.6)');
    isleSfx('', T[0] === 'jelly' ? [[80, 40, 1.2, 'sawtooth', 0.08], [120, 60, 0.9, 'square', 0.04, 0.2]] : T[0] === 'orange' ? [[90, 50, 1.4, 'sawtooth', 0.06], [2000, 400, 0.6, 'sine', 0.02, 0.1]] : [[800, 200, 1.2, 'sine', 0.04]]);
    speakAs(T[0] === 'jelly' ? 'Kaboom! The volcano is erupting! Catch the jelly babies!' : T[0] === 'orange' ? 'Ooh, a tropical storm! Catch the oranges!' : 'Whoosh! A snow drift! Catch the marshmallows!', 'wizard');
    if (T[0] === 'jelly') for (i = 0; i < 6; i++) islePuff(ISLE.HILL.x, 6, ISLE.HILL.z, 30, [1, 0.4 + Math.random() * 0.3, 0.1], 9, 1, 0.4);
    for (i = 0; i < 70; i++){ a = Math.random() * 6.283; d = 2 + Math.random() * 16; IS.treats.push({ x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d, y: 14 + Math.random() * 14, vy: 0, k: T[0], c: JELLY[i % JELLY.length], land: 0, spin: Math.random() * 6 }); }
    if (IS.treats.length > 200) IS.treats.splice(0, IS.treats.length - 200);
  }
  function treatStep(dt){
    var t = IS.t, g = IS.g, i, q, gy;
    if (t >= IS.nextStorm){ IS.nextStorm = t + 300; treatStorm(); }
    for (i = IS.treats.length - 1; i >= 0; i--){
      q = IS.treats[i];
      if (!q.land){ q.vy -= 14 * dt; q.y += q.vy * dt; gy = ISLE.groundAt(q.x, q.z); if (q.y <= Math.max(gy, 0) + 0.15){ if (gy < 0.3){ IS.treats.splice(i, 1); continue; } q.y = gy + 0.15; q.land = t; } }
      else if (t - q.land > 70){ IS.treats.splice(i, 1); continue; }
      g.players.forEach(function(p){ if (p.local && q && Math.abs(p.x - q.x) < 0.9 && Math.abs(p.z - q.z) < 0.9 && Math.abs(p.y - q.y) < 2){ IS.treatN = (IS.treatN || 0) + 1; isleSfx('gem'); islePuff(q.x, q.y + 0.3, q.z, 4, q.k === 'orange' ? [1, 0.6, 0.1] : q.k === 'marsh' ? [1, 1, 1] : q.c, 2, 0.6, 0.1); IS.treats.splice(i, 1); q = null; if (IS.treatN % 10 === 0){ isleToast(IS.treatN + ' ' + (TREAT[IS.island] || TREAT.star)[2].toLowerCase() + '! Yum!', 1.6); } } });
    }
  }
  function isleTreat(q){
    igPush(); igT(q.x, q.y, q.z); igRY(q.spin + IS.t * (q.land ? 0 : 3));
    if (q.k === 'jelly'){ igRound(0, 0.16, 0, 0.18, 0.32, 0.16, q.c, 0.15); igRound(0, 0.38, 0, 0.16, 0.14, 0.14, q.c, 0.15); }
    else if (q.k === 'orange'){ igRound(0, 0.18, 0, 0.34, 0.32, 0.34, [1, 0.58, 0.1]); igCube(0.04, 0.38, 0, 0.12, 0.04, 0.06, [0.2, 0.6, 0.2]); }
    else { igRound(0, 0.16, 0, 0.3, 0.3, 0.3, [1, 0.97, 0.95]); igCube(0, 0.32, 0, 0.26, 0.02, 0.26, [1, 0.85, 0.9]); }
    igPop();
  }
  /* ---------- coins and XP: earned only by finishing a task. 25 coins = 1 point on the chart. ---------- */
  var XP_LV = [0, 30, 80, 150, 250, 400, 600, 850, 1150, 1500, 2000];
  function lvOf(xp){ var n = 1; while (n < XP_LV.length && xp >= XP_LV[n]) n++; return n; }
  function coinsOf(kid){ return (V.coins || {})[kid] || 0; }
  function xpOf(kid){ return (V.xp || {})[kid] || 0; }
  /* ---------- learning while running about: today's missions, gem questions and ride tickets ---------- */
  var MISS = {
    harry: [['sums', '🔢', 'Get 10 sums right', 10], ['gems', '💎', 'Answer 3 gem questions', 3], ['read', '📖', 'Answer 3 story questions', 3], ['write', '✏️', 'Write or type 3 words', 3], ['lang', '🌍', 'Learn 2 language words', 2]],
    effie: [['sums', '🔢', 'Get 8 sums right', 8], ['gems', '💎', 'Answer 3 gem questions', 3], ['read', '📖', 'Answer 3 story questions', 3], ['write', '✏️', 'Write or type 2 words', 2], ['lang', '🌍', 'Learn 2 language words', 2]]
  };
  function missOf(kid){ var d = today(), m; V.missions = V.missions || {}; m = V.missions[kid]; if (!m || m.day !== d || typeof m.c !== 'object') m = V.missions[kid] = { day: d, c: {}, done: false }; return m; }
  function missDone(kid){ var m = missOf(kid); return MISS[kid].filter(function(q){ return (m.c[q[0]] || 0) >= q[3]; }).length; }
  function mission(p, k, n){
    var m, L, before;
    if (!p || !p.local || !MISS[p.kid]) return;
    if (k === 'sums') stat(p, 'm', n || 1); else if (k === 'lang') stat(p, 'l', n || 1);
    growCount(p, 'a', 1);
    m = missOf(p.kid); L = MISS[p.kid]; before = m.c[k] || 0; m.c[k] = before + (n || 1);
    L.forEach(function(q){ if (q[0] === k && m.c[k] >= q[3] && before < q[3]) isleToast('🎯 Mission done: ' + q[2] + '! ' + q[1], 2.8); });
    if (!m.done && L.every(function(q){ return (m.c[q[0]] || 0) >= q[3]; })){
      m.done = true; earn(p, 15, 40); jingle(true); isleConfetti(p.x, p.y + 2, p.z, 80);
      isleToast('🏆 ' + nameOf(p) + ' finished all of today’s missions! +' + coinsFor(15) + ' 🪙', 4.5);
      speakAs('Amazing, ' + nameOf(p) + '! You finished all of today’s missions!', 'wizard');
    }
    IS.saveAt = IS.t + 2; missPaint();
  }
  function missPaint(){
    var el = $('isle-miss'), box = $('isle-misslist'), p = IS && IS.g && IS.g.players.filter(function(q){ return q.local; })[0], m, L;
    if (!el || !p || !MISS[p.kid]) return;
    m = missOf(p.kid); L = MISS[p.kid]; growPill();
    if (!box) return;
    box.hidden = !IS.missOpen;
    if (IS.missOpen){ box.textContent = ''; add(box, [h('p', { class: 'mh', text: 'Today’s missions · finish them all for ' + coinsFor(15) + ' 🪙' })].concat(L.map(function(q){ var have = Math.min(q[3], m.c[q[0]] || 0); return h('p', { class: have >= q[3] ? 'ok' : '' , text: (have >= q[3] ? '✅ ' : q[1] + ' ') + q[2] + '  ' + have + '/' + q[3] }); }))); }
  }
  /* A quick question in the middle of play: a gem to open, or a ticket for a bike, scooter or pram. */
  /* The first three minutes are free play: run, ride and explore. After that a question pops up only now and then. */
  var FREE_T = 360, RIDE_COST = { bike: 2, scooter: 2, pram: 1, plane: 5, boat: 4 };
  function freePlay(){ return !!IS && !IS.free && IS.t < freeT(); }
  /* How many questions: Mild / Medium / Max, picked with the button at the top (Adam, 24 Dec 2026).
     Every game starts on Mild, so nobody is swamped: no pop-up questions, nobody talks until you go to them. Medium and Max
     bring more questions and win more coins. */
  var QLEVELS = [['mild', '🙂 Mild'], ['medium', '😊 Medium ×1.5'], ['max', '🔥 Max ×2']];
  function qLevel(){ return IS && IS.qlev ? IS.qlev : 0; }
  function qv(a, b, c){ return [a, b, c][qLevel()]; }
  function freeT(){ return qv(1e9, 360, 120); }
  function qLevelBtn(){ var L = QLEVELS[qLevel()]; return h('button', { class: 'iqlev', type: 'button', id: 'isle-qlev', 'data-act': 'isle-chat', 'data-slot': '0', 'data-v': 'qlevel', 'aria-label': 'Questions: ' + L[0], 'data-lv': L[0], text: L[1] }); }
  function qqStart(p, why, then){
    var q = chatQ(p, false);
    IS.lastQQ = IS.t;
    IS.qq = { pid: p.id, slot: IS.g.players.indexOf(p), why: why, q: q, opts: chatOpts(q), then: then || null, right: 0, msg: '', wait: false, ask: true };
    qqPaint(); speakAs(why === 'ride' ? 'Ride ticket! Want to try?' : 'Gem question! Want to try?', 'guide');
  }
  function qqPaint(){
    var el = $('isle-qq'), Q = IS.qq, p, sl;
    if (!el) return;
    if (!Q){ el.hidden = true; el.textContent = ''; return; }
    p = ISLE.byId(IS.g, Q.pid); sl = String(Q.slot);
    el.textContent = ''; el.hidden = false;
    if (Q.ask){ add(el, [h('h4', { text: Q.why === 'ride' ? '🎟 Ride ticket?' : '💎 Gem question?' }), h('div', { class: 'row' }, h('button', { type: 'button', class: 'iinvb yes', id: 'isle-qq-yes', 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': 'qqyes', text: '✅' }), h('button', { type: 'button', class: 'iinvb no', id: 'isle-qq-skip', 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': 'qqskip', text: '❌' }))]); return; }
    add(el, [h('h4', { text: Q.why === 'ride' ? '🎟 Ride ticket · ' + (Q.right + 1) + ' of 2' : '💎 Gem question!' }),
      Q.q.pic ? h('p', { class: 'qpic', text: Q.q.pic }) : null,
      h('p', { class: 'q', text: Q.q.show }, earBtn(Q.q)),
      Q.msg ? h('p', { class: 'msg', text: Q.msg }) : h('div', { class: 'row' }, Q.opts.map(function(v, k){ return h('button', { type: 'button', id: 'isle-qq' + k, 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': 'qq' + k, disabled: Q.wait, text: String(v) }); })),
      Q.why === 'gem' && !Q.msg ? h('button', { type: 'button', class: 'skip', id: 'isle-qq-skip', 'data-act': 'isle-chat', 'data-slot': sl, 'data-v': 'qqskip', text: 'Not now' }) : null]);
  }
  function qqAnswer(p, k){
    var Q = IS.qq, ok, v;
    if (!Q || Q.wait || Q.msg || p.id !== Q.pid) return;
    v = Q.opts[k]; ok = String(v) === String(Q.q.num); Q.wait = true; qqPaint();
    kidSay(p, String(v), false);
    if (ok){ isleSfx('yes'); isleConfetti(p.x, p.y + 2, p.z, 14); Q.right++; Q.msg = pickNew(['Yes! ', 'Correct! ', 'Brilliant! '], 'qqyes') + (Q.why === 'gem' ? '+' + coinsFor(1) + ' 🪙' : ''); if (Q.why === 'gem'){ earn(p, 1, 4); mission(p, 'gems'); } else mission(p, 'sums'); }
    else { isleSfx('no'); Q.msg = 'Not quite. It’s ' + Q.q.num + '.'; }
    qqPaint();
    setTimeout(function(){
      if (!IS || IS.qq !== Q) return;
      if (Q.why === 'ride' && Q.right < 2){ var q = chatQ(p, false); Q.q = q; Q.opts = chatOpts(q); Q.msg = ''; Q.wait = false; qqPaint(); return; }
      IS.qq = null; qqPaint(); if (Q.then) Q.then();
    }, 1500);
  }
  /* Bikes, scooters and prams need a ride ticket: two sums right, then it lasts five minutes. */
  /* A tiny screen shake for a pickup or a win: a quick nudge of the picture, nothing that changes the game. */
  function isleShake(){ var cv = $('isle-cv'); if (!cv || still()) return; cv.classList.remove('ishk'); void cv.offsetWidth; cv.classList.add('ishk'); }
  function isleRideOn(g, p){
    var r = ISLE.rideNear(g, p);
    if (!r || IS.qq) return;
    if (p.mount){ p.mount = ''; shopHud(); }
    if (RESCUE[r.k] || freePlay() || (IS.ticket || {})[p.kid] > IS.t){ ISLE.getOn(g, p, r); return; }      /* helping people is always free */
    var cost = RIDE_COST[r.k] || 2;
    if (spend(p, cost)){ IS.ticket = IS.ticket || {}; IS.ticket[p.kid] = IS.t + 600; isleToast('🎟 ' + cost + ' 🪙 paid. Ride anything for 10 minutes!', 2.6); isleSfx('', [[1320, 1320, 0.06, 'square', 0.03], [990, 990, 0.1, 'square', 0.03, 0.07]]); ISLE.getOn(g, p, r); }
    else { isleToast('You need ' + cost + ' 🪙 to ride. Say ✅ to a challenge or try the Sum Shack to win coins!', 4.5); speakAs('You need ' + cost + ' coins to ride. Do a challenge to win some coins!', 'guide'); }
  }
  function coinsFor(n){ return n > 0 ? Math.round(n * qv(1, 1.5, 2)) : n; }      /* what a prize comes to on this question level: the number to show in messages */
  function earn(p, coins, xp, why){
    var was, qm = qv(1, 1.5, 2);      /* more coins and points on Medium and Max (Adam, 24 Dec 2026) */
    if (!p || !p.local) return;
    if (coins > 0) coins = Math.round(coins * qm); if (xp > 0) xp = Math.round(xp * qm);
    V.coins = V.coins || {}; V.xp = V.xp || {};
    if (coins > 0){ stat(p, 'c', coins); growCount(p, 'c', coins); }
    was = lvOf(xpOf(p.kid));
    V.coins[p.kid] = Math.max(0, coinsOf(p.kid) + coins); V.xp[p.kid] = xpOf(p.kid) + (xp == null ? Math.max(1, coins) * 2 : xp);
    if (coins > 0){ IS.coinPop.push({ x: p.x, y: p.y + 2.4, z: p.z, t: IS.t, n: coins }); isleSfx('coin'); IS.won = IS.won || {}; IS.won[p.kid] = (IS.won[p.kid] || 0) + coins; }
    if (lvOf(xpOf(p.kid)) > was){ isleToast('⭐ ' + nameOf(p) + ' is now Level ' + lvOf(xpOf(p.kid)) + '! You’re getting cleverer!', 3.2); jingle(true); isleConfetti(p.x, p.y + 2, p.z, 50); }
    IS.saveAt = IS.t + 2;
  }
  function spend(p, n){ if (coinsOf(p.kid) < n) return false; V.coins[p.kid] -= n; IS.saveAt = IS.t + 2; return true; }
  /* Whole points go to the chart when the game ends: on the family app they are saved straight away, like a game code. */
  function bankCoins(){
    var out = [];
    (IS.g ? IS.g.players : []).forEach(function(p){ var c = (IS.won || {})[p.kid] || 0, pts = Math.min(8, Math.floor(c / 25)); if (!p.local || pts < 1) return; IS.won[p.kid] = 0; V.coinBank = (V.coinBank || []).concat([{ kid: p.kid, pts: pts, at: Date.now() }]); out.push(nameOf(p) + ': ' + c + ' coins won = ' + pts + (pts === 1 ? ' point' : ' points') + ', and the coins are yours to spend'); });      /* every 25 coins won this game is a point on the chart (8 at most); the coins stay for the shop */
    savePrefs();
    return out;
  }
  /* ---------- the library: a quiet place to read a short story and answer questions about it ---------- */
  var STORIES = [
    { id: 'pip', for: 'effie', title: 'Pip’s Red Hat', icon: '🐧', pages: ['Pip is a little penguin.', 'Pip has a red hat.', 'The wind blows. Whoosh! The hat flies away!', 'Pip’s friend Fox finds the hat in the snow.', 'Pip says thank you. Now Pip is warm and happy.'],
      qs: [['What colour is Pip’s hat?', 'red', ['blue', 'green']], ['Who finds the hat?', 'Fox', ['Bear', 'Owl']], ['How does Pip feel at the end?', 'happy', ['sad', 'cross']]] },
    { id: 'ben', for: 'effie', title: 'Ben and the Big Cake', icon: '🐻', pages: ['Ben the bear makes a big cake.', 'He puts six strawberries on top.', 'His sister Bella eats one. Yum!', 'Now there are five strawberries.', 'They share the cake with all their friends.'],
      qs: [['Who makes the cake?', 'Ben the bear', ['a frog', 'a cat']], ['How many strawberries were on top at the start?', '6', ['5', '3']], ['What do they do with the cake?', 'share it', ['hide it', 'drop it']]] },
    { id: 'zip', for: 'harry', title: 'The Robot Who Counted Stars', icon: '🤖', pages: ['Every night, a little robot called Zip climbed the tallest hill to count the stars.', 'One night, Zip counted ninety-nine stars. But one star was missing!', 'Zip looked behind the moon and under the clouds. Where could it be?', 'Then Zip saw a tiny light shining in the lake below. It was the last star’s reflection!', '“One hundred stars,” said Zip with a smile, and he rolled home to bed.'],
      qs: [['What was the robot called?', 'Zip', ['Bolt', 'Max']], ['How many stars did Zip count at first?', '99', ['100', '50']], ['Where did Zip find the last star?', 'in the lake', ['in a tree', 'under the bed']]] },
    { id: 'map', for: 'harry', title: 'Captain Sevens and the Lost Map', icon: '🦜', pages: ['Captain Sevens had a treasure map, but a gust of wind blew it into the sea.', 'His friend Dizzy dived in to save it, but the map had floated away.', '“Don’t worry,” said Sevens. “I remember the clues. Seven steps east and three steps north!”', 'They counted the steps together and dug a deep hole in the sand.', 'Inside was a chest full of shiny gold coins! They shared them fairly, half each.'],
      qs: [['What blew the map into the sea?', 'the wind', ['a dog', 'the rain']], ['How many steps east did they take?', '7', ['3', '10']], ['How did they share the coins?', 'half each', ['Sevens kept them', 'they lost them']]] },
    { id: 'frog', for: 'all', title: 'The Frog Who Wanted to Fly', icon: '🐸', pages: ['Fern was a red-eyed tree frog who lived in a tall green tree.', 'Every day she watched the birds and wished she could fly too.', 'So she climbed to the very top leaf and jumped as far as she could!', 'She did not fly. But she landed on a soft lily pad with a big SPLASH.', '“That was even better than flying!” laughed Fern.'],
      qs: [['What colour were Fern’s eyes?', 'red', ['blue', 'yellow']], ['What did Fern wish she could do?', 'fly', ['swim', 'sing']], ['Where did Fern land?', 'on a lily pad', ['on a bird', 'in a nest']]] }
  ];
  function isleLibOpen(slot){
    var p = IS.g.players[slot], el;
    if (!p) return;
    el = $('isle-book'); if (!el){ el = h('div', { class: 'ibook', id: 'isle-book' }); $('isle').appendChild(el); }
    IS.book = { slot: slot, kid: p.kid, story: null, page: 0, qi: 0, right: 0 }; IS.hushed = true; if (MUS) MUS.out.gain.setTargetAtTime(0.05, AC.currentTime, 0.4);
    bookPaint();
  }
  function bookClose(){ var el = $('isle-book'); if (el) el.remove(); IS.book = null; IS.hushed = false; if (MUS) MUS.out.gain.setTargetAtTime(0.4, AC.currentTime, 0.8); }
  function bookPaint(){
    var B = IS.book, el = $('isle-book'), S, list;
    if (!B || !el) return;
    el.textContent = '';
    if (!B.story){
      list = STORIES.filter(function(s2){ return s2.for === B.kid || s2.for === 'all'; }).concat(STORIES.filter(function(s2){ return s2.for !== B.kid && s2.for !== 'all'; }));
      add(el, h('div', { class: 'ibk' }, h('h3', { text: '📚 Pick a story' }), h('p', { class: 'ibk-s', text: 'Shh! It’s a quiet library. Read the story, then answer the questions.' }),
        h('div', { class: 'ibk-list' }, list.map(function(s2){ return h('button', { type: 'button', class: 'ibk-pick', id: 'isle-story-' + s2.id, 'data-act': 'isle-book', 'data-v': 'pick:' + s2.id }, h('span', { text: s2.icon }), s2.title); })),
        h('button', { type: 'button', class: 'ibk-x', id: 'isle-book-x', 'data-act': 'isle-book', 'data-v': 'close', text: 'Close' })));
      return;
    }
    S = STORIES.filter(function(s2){ return s2.id === B.story; })[0];
    if (B.page < S.pages.length){
      add(el, h('div', { class: 'ibk' }, h('p', { class: 'ibk-s', text: S.icon + ' ' + S.title + ' · page ' + (B.page + 1) + ' of ' + S.pages.length }), h('p', { class: 'ibk-page', id: 'isle-book-page', text: S.pages[B.page] }),
        h('div', { class: 'ibk-row' }, h('button', { type: 'button', class: 'ibb', id: 'isle-book-hear', 'data-act': 'isle-book', 'data-v': 'hear', text: '🔊 Read it to me' }), h('button', { type: 'button', class: 'ibb act', id: 'isle-book-next', 'data-act': 'isle-book', 'data-v': 'next', text: B.page < S.pages.length - 1 ? 'Next page ›' : 'Questions ›' })),
        h('button', { type: 'button', class: 'ibk-x', 'data-act': 'isle-book', 'data-v': 'close', text: 'Close' })));
      return;
    }
    if (B.qi < S.qs.length){
      var Q = S.qs[B.qi], opts = B.opts || (B.opts = [Q[1]].concat(Q[2]).sort(function(){ return Math.random() - 0.5; }));
      add(el, h('div', { class: 'ibk' }, h('p', { class: 'ibk-s', text: 'Question ' + (B.qi + 1) + ' of ' + S.qs.length }), h('p', { class: 'ibk-page', text: Q[0] }),
        h('div', { class: 'ibk-row' }, opts.map(function(o, k){ return h('button', { type: 'button', class: 'ibb ans', id: 'isle-book-a' + k, 'data-act': 'isle-book', 'data-v': 'a' + k, disabled: !!B.wait, text: o }); })),
        B.msg ? h('p', { class: 'ibk-s', id: 'isle-book-msg', text: B.msg }) : null));
      return;
    }
    add(el, h('div', { class: 'ibk' }, h('h3', { text: '🌟 You read the whole story!' }), h('p', { class: 'ibk-page', text: B.right + ' out of ' + S.qs.length + ' questions right.' }),
      h('div', { class: 'ibk-row' }, h('button', { type: 'button', class: 'ibb act', 'data-act': 'isle-book', 'data-v': 'again', text: 'Another story' }), h('button', { type: 'button', class: 'ibb', 'data-act': 'isle-book', 'data-v': 'close', text: 'Back to the island' }))));
  }
  function isleBook(v){
    var B = IS && IS.book, S, Q, p, ok;
    if (!B) return;
    p = IS.g.players[B.slot]; S = B.story ? STORIES.filter(function(s2){ return s2.id === B.story; })[0] : null;
    if (v === 'close'){ bookClose(); return; }
    if (v === 'again'){ B.story = null; B.page = 0; B.qi = 0; B.right = 0; bookPaint(); return; }
    if (/^pick:/.test(v)){ B.story = v.slice(5); B.page = 0; S = STORIES.filter(function(s2){ return s2.id === B.story; })[0]; speakOk(S.title + '. ' + S.pages[0], 'guide'); bookPaint(); return; }
    if (v === 'hear' && S){ speakOk(S.pages[B.page], 'guide'); return; }
    if (v === 'next' && S){ B.page++; if (B.page < S.pages.length) speakOk(S.pages[B.page], 'guide'); else { B.opts = null; speakOk(S.qs[0][0], 'guide'); } bookPaint(); return; }
    if (/^a\d$/.test(v) && S && !B.wait){
      Q = S.qs[B.qi]; ok = B.opts[+v.slice(1)] === Q[1];
      if (ok){ B.right++; isleSfx('yes'); earn(p, 2, 6); mission(p, 'read'); B.msg = 'Yes! ' + Q[1] + '.'; } else { isleSfx('no'); B.msg = 'Not quite. It was ' + Q[1] + '.'; }
      B.wait = true; bookPaint(); speakOk(B.msg, 'guide');
      setTimeout(function(){ if (IS.book !== B) return; B.wait = false; B.msg = ''; B.qi++; B.opts = null; if (B.qi < S.qs.length) speakOk(S.qs[B.qi][0], 'guide'); else { earn(p, 3, 10); speakOk('Well done! You read the whole story!', 'guide'); isleConfetti(p.x, p.y + 2, p.z, 30); } bookPaint(); }, 1600);
    }
  }
  /* ---------- the writing wall: write your name with a finger; it stays on the wall ---------- */
  /* The names on the wall, as little 3D strokes on its white board. */
  /* Each island's own landmark: smoke and glowing lava in the Volcano, a flag on top of the Snowy Peak. */
  function isleLandmark(fx, fz){
    var L = ISLE.landmark(), t = IS.t, y, i, u;
    if (!L || Math.abs(L.x - fx) > 70 || Math.abs(L.z - fz) > 70) return;
    y = ISLE.groundAt(L.x, L.z);
    if (L.k === 'volcano'){
      igCyl(L.x, y + 0.08, L.z, 6.5, 0.1, 6.5, [1, 0.42 + Math.sin(t * 2) * 0.08, 0.08], 0.9);
      for (i = 0; i < 8; i++){ u = (t * 0.25 + i / 8) % 1; igSph(L.x + Math.sin(i * 2.3) * 1.5 * u, y + 1 + u * 14, L.z + Math.cos(i * 1.7) * 1.5 * u, 1.4 + u * 3, 1.4 + u * 3, 1.4 + u * 3, [0.4 + u * 0.3, 0.36 + u * 0.3, 0.36 + u * 0.3], 0, 1 - u, true); }
      if (((t * 1.3) % 6) < 0.05) islePuff(L.x, y + 1, L.z, 14, [1, 0.5, 0.1], 6, 4, 0.3);
    } else if (L.k === 'peak'){
      igCyl(L.x, y + 1.8, L.z, 0.14, 3.6, 0.14, [0.85, 0.85, 0.9]);
      igPush(); igT(L.x, y + 3.2, L.z); igRY(Math.sin(t * 2.4) * 0.25); igCube(0.7, 0, 0, 1.4, 0.8, 0.06, [0.14, 0.4, 1]); igCube(0.7, 0, 0.04, 0.5, 0.3, 0.02, [1, 1, 1]); igPop();
    } else if (L.k === 'lagoon'){
      for (i = 0; i < 3; i++){ u = t * 0.3 + i * 2.1; igCyl(L.x + Math.cos(u) * 5, 0.05, L.z + Math.sin(u) * 3, 0.9, 0.18, 0.9, [[1, 0.4, 0.5], [1, 0.8, 0.2], [0.3, 0.8, 1]][i]); }
    }
  }
  function isleWallNames(){
    var list = V.wall || [], WX = WALL().x, WZ = WALL().z - 4, y0 = ISLE.groundAt(WX, WZ), i, n, sx, sy, k, q, a, b, dx, dy, len;
    for (n = 0; n < list.length; n++){
      sx = WX - 7.2 + (n % 4) * 3.6 + 0.2; sy = y0 + 3.4 - Math.floor(n / 4) * 1.6;
      for (k = 0; k < list[n].s.length; k++){
        q = list[n].s[k];
        for (i = 1; i < q.length; i++){
          a = q[i - 1]; b = q[i]; dx = (b[0] - a[0]) * 3.2; dy = -(b[1] - a[1]) * 1.3; len = Math.sqrt(dx * dx + dy * dy); if (len < 0.01) continue;
          igPush(); igT(sx + (a[0] + b[0]) / 2 * 3.2, sy - (a[1] + b[1]) / 2 * 1.3, WZ + 0.36); igRZ(Math.atan2(dy, dx)); igS(len + 0.05, 0.07, 0.03); igBox(ICOL[list[n].kid] || [0.1, 0.2, 0.6], 0, 1, true); igPop();
        }
      }
    }
  }
  /* +1 🪙 floating up when a coin is earned, and the level next to each name. */
  function isleCoinPops(){
    var box = $('isle-coins'), i, c, el, sp, g = IS.g;
    if (!box) return;
    for (i = IS.coinPop.length - 1; i >= 0; i--){
      c = IS.coinPop[i]; if (!c.el){ c.el = h('span', { class: 'icoin', text: '+' + c.n + ' 🪙' }); box.appendChild(c.el); }
      sp = isleProj(c.x, c.y + (IS.t - c.t) * 1.2, c.z);
      if (IS.t - c.t > 1.3 || !sp){ c.el.remove(); IS.coinPop.splice(i, 1); continue; }
      c.el.style.opacity = String(Math.max(0, 1 - (IS.t - c.t) / 1.3)); c.el.style.transform = 'translate(' + sp[0].toFixed(0) + 'px,' + sp[1].toFixed(0) + 'px) translate(-50%,-100%)';
    }
    for (i = 0; i < g.players.length; i++){ el = $('isle-lv' + i); if (el){ c = '⭐' + lvOf(xpOf(g.players[i].kid)); if (el.textContent !== c) el.textContent = c; } }
  }
  /* ---------- companions: give one a cuddle and it follows you about until you let it go ---------- */
  var PET_LIST = [['dog', 'Biscuit', 6, 16], ['dog', 'Scruffy', -20, 34], ['dog', 'Bonnie', 14, -54], ['cat', 'Whiskers', -16, -52], ['cat', 'Luna', 20, 26], ['cat', 'Pepper', -48, -82],
    ['frog', 'Hoppy', 70, 72], ['frog', 'Ribbit', 82, 70], ['frog', 'Splash', -94, 52], ['lizard', 'Zigzag', 90, 30], ['lizard', 'Spike', -60, 60], ['lizard', 'Scales', 40, -84]];
  var PET_ICON = { dog: '🐶', cat: '🐱', frog: '🐸', lizard: '🦎' };
  function petsInit(){
    IS.pets = PET_LIST.map(function(q, i){ var x = ISLE.mir(q[2], q[3]), z = q[3], y = ISLE.groundAt(x, z); if (y < 0.3){ x = 4 + i; z = 14; y = ISLE.groundAt(x, z); } return { i: i, k: q[0], name: q[1], x: x, z: z, y: Math.max(y, 0.4), hx: x, hz: z, yaw: i, owner: '', love: 0, walk: 0, speed: 0, next: 1 + i * 0.3, hop: 0 }; });
    IS.g.players.forEach(function(p){ var want = (V.pet || {})[p.kid], P2 = want ? IS.pets.filter(function(q){ return q.name === want; })[0] : null; if (P2 && p.local){ P2.owner = p.id; P2.love = 2; P2.x = p.x + 1.5; P2.z = p.z + 1; P2.y = p.y; } });
    IS.pets.forEach(function(P2){ if (!P2.owner) outOfWall(P2); });
  }
  function petOf(p){ return (IS.pets || []).filter(function(q){ return q.owner === p.id; })[0] || null; }
  function adopt(p, P2){
    var old = petOf(p);
    if (old){ old.owner = ''; old.hx = old.x; old.hz = old.z; }
    P2.owner = p.id; V.pet = V.pet || {}; V.pet[p.kid] = P2.name; savePrefs();
    isleToast(P2.name + ' the ' + P2.k + ' is your companion now! ' + PET_ICON[P2.k], 2.6); isleConfetti(P2.x, P2.y + 1, P2.z, 20); petNoise(P2);
  }
  function release(p){
    var P2 = petOf(p); if (!P2) return;
    P2.owner = ''; P2.hx = P2.x; P2.hz = P2.z; P2.love = 0; if (V.pet) delete V.pet[p.kid]; savePrefs();
    kidSay(p, 'Bye bye, ' + P2.name + '! Off you go!', false); petNoise(P2);
  }
  function petNoise(P2){ isleSfx('', P2.k === 'dog' ? VOX.dog[2] : P2.k === 'cat' ? VOX.cat[2] : P2.k === 'frog' ? VOX.frog[2] : [[2200, 2600, 0.05, 'sine', 0.04], [2400, 2800, 0.05, 'sine', 0.04, 0.08]]); }
  function petStep(dt){
    var g = IS.g, t = IS.t;
    (IS.pets || []).forEach(function(P2){
      var o = P2.owner ? ISLE.byId(g, P2.owner) : null, tx, tz, dx, dz, d, sp, f, side, rk;
      P2.speed = 0;
      if (o && o.dead <= 0){
        rk = rideOf(o); side = rk === 'pram' ? 1.1 : 0.9;
        tx = o.x - Math.sin(o.yaw) * (rk === 'pram' ? 0.2 : 1.3) + Math.cos(o.yaw) * side; tz = o.z - Math.cos(o.yaw) * (rk === 'pram' ? 0.2 : 1.3) - Math.sin(o.yaw) * side;
        dx = tx - P2.x; dz = tz - P2.z; d = Math.sqrt(dx * dx + dz * dz);
        if (d > 25){ P2.x = tx; P2.z = tz; P2.y = o.y; return; }
        if (d > 0.25){ sp = Math.min(d * 4, (o.speed || 0) + 3 + d); P2.x += dx / d * Math.min(d, sp * dt); P2.z += dz / d * Math.min(d, sp * dt); P2.yaw = Math.atan2(dx, dz); P2.speed = sp; P2.walk += sp * dt * 3; }
        else P2.yaw = o.yaw;
        f = ISLE.groundAt(P2.x, P2.z); P2.y += ((f < 0.3 ? o.y : f) - P2.y) * Math.min(1, dt * 12);
        return;
      }
      var near = g.players.filter(function(q){ return q.local && q.dead <= 0 && Math.abs(q.x - P2.x) < 5 && Math.abs(q.z - P2.z) < 5; })[0];
      if (near){ P2.tx = null; P2.next = t + 3; P2.yaw += (Math.atan2(near.x - P2.x, near.z - P2.z) - P2.yaw) * Math.min(1, dt * 4) * (Math.abs(Math.atan2(near.x - P2.x, near.z - P2.z) - P2.yaw) < 3 ? 1 : 0); return; }
      if (t > P2.next){ P2.next = t + 2 + Math.random() * 4; P2.tx = P2.hx + (Math.random() - 0.5) * 8; P2.tz = P2.hz + (Math.random() - 0.5) * 8; if (ISLE.groundAt(P2.tx, P2.tz) < 0.3) P2.tx = null; }
      if (P2.tx != null){ dx = P2.tx - P2.x; dz = P2.tz - P2.z; d = Math.sqrt(dx * dx + dz * dz); if (d > 0.3){ sp = P2.k === 'lizard' ? 2.6 : 1.6; P2.x += dx / d * sp * dt; P2.z += dz / d * sp * dt; P2.yaw = Math.atan2(dx, dz); P2.speed = sp; P2.walk += sp * dt * 3; f = ISLE.groundAt(P2.x, P2.z); if (f >= 0.3) P2.y = f; } else P2.tx = null; }
    });
  }
  function isleHelmet(y, col){ igCube(0, y + 0.08, 0, 0.82, 0.22, 0.8, col); igCube(0, y + 0.26, -0.02, 0.62, 0.18, 0.62, col); igCube(0, y + 0.3, -0.02, 0.1, 0.08, 0.66, [1, 1, 1]); igCube(0, y + 0.06, 0.38, 0.5, 0.06, 0.12, [0.15, 0.15, 0.2]); }
  function islePet(P2){
    var t = IS.t, a = Math.sin(P2.walk) * 0.7 * Math.min(1, P2.speed / 2), o = P2.owner ? ISLE.byId(IS.g, P2.owner) : null, helm = o && (rideOf(o) === 'bike' || rideOf(o) === 'scooter'), wag = Math.sin(t * (P2.owner ? 16 : 6)) * 0.6, k = P2.k, dark = [0.1, 0.08, 0.1], c, hy = 0.62;
    igPush(); igT(P2.x, P2.y, P2.z); igRY(P2.yaw); igS(0.55, 0.55, 0.55);
    if (k === 'dog' || k === 'cat'){
      c = k === 'dog' ? [0.82, 0.6, 0.36] : [0.6, 0.6, 0.66];
      [[-0.2, 0.3, a], [0.2, 0.3, -a], [-0.2, -0.3, -a], [0.2, -0.3, a]].forEach(function(l){ igPush(); igT(l[0], 0.42, l[1]); igRX(l[2]); igCube(0, -0.2, 0, 0.16, 0.42, 0.16, c); igPop(); });
      igRound(0, 0.56, 0, 0.5, 0.42, 0.9, c); igRound(0, 0.88, 0.5, 0.48, 0.44, 0.44, c);
      igEyes(0.96, 0.11, 0.725, ((t * 0.4 + P2.i * 0.3) % 1) > 0.95 ? 0.15 : 1, null, 0.7); igCube(0, 0.86, 0.74, 0.12, 0.08, 0.04, k === 'dog' ? dark : [1, 0.6, 0.7]);
      if (k === 'dog'){ [-1, 1].forEach(function(s){ igCube(s * 0.26, 0.92, 0.46, 0.1, 0.3, 0.2, [0.55, 0.36, 0.2]); }); igCube(0, 0.74, 0.7, 0.2, 0.1, 0.12, [0.95, 0.88, 0.8]); }
      else { [-1, 1].forEach(function(s){ igCube(s * 0.15, 1.14, 0.48, 0.12, 0.16, 0.08, c); }); [-1, 1].forEach(function(s){ igCube(s * 0.32, 0.84, 0.72, 0.2, 0.02, 0.02, dark); }); for (var st = 0; st < 3; st++) igCube(0, 0.78, -0.2 + st * 0.22, 0.52, 0.04, 0.08, [0.4, 0.4, 0.46]); }
      igPush(); igT(0, 0.7, -0.44); igRY(wag * 0.5); igRX(k === 'cat' ? -1.2 : -0.7); igCube(0, 0, -0.22, 0.1, 0.1, 0.44, c); igPop();
      hy = 1.08;
    } else if (k === 'frog'){
      igRound(0, 0.3, 0, 0.6, 0.38, 0.66, [0.25, 0.82, 0.3]); igCube(-0.31, 0.28, 0, 0.04, 0.2, 0.42, [0.2, 0.45, 0.95]); igCube(0.31, 0.28, 0, 0.04, 0.2, 0.42, [0.2, 0.45, 0.95]);
      [-1, 1].forEach(function(s){ igRound(s * 0.2, 0.58, 0.3, 0.2, 0.2, 0.2, [0.95, 0.12, 0.1], 0.2); igCube(s * 0.2, 0.58, 0.405, 0.04, 0.14, 0.02, dark); igCube(s * 0.32, 0.06, 0.3, 0.12, 0.08, 0.1, [1, 0.55, 0.1]); igCube(s * 0.34, 0.06, -0.26, 0.16, 0.08, 0.2, [1, 0.55, 0.1]); });
      hy = 0.66;
    } else {
      c = [0.35, 0.75, 0.25];
      igRound(0, 0.2, 0, 0.32, 0.22, 0.8, c); igRound(0, 0.24, 0.5, 0.28, 0.2, 0.3, c);
      [-1, 1].forEach(function(s){ igCube(s * 0.1, 0.32, 0.6, 0.06, 0.06, 0.02, dark); [0.25, -0.25].forEach(function(zz, n){ igPush(); igT(s * 0.18, 0.18, zz); igRY(s * (a * (n ? -1 : 1))); igCube(s * 0.1, -0.08, 0, 0.2, 0.06, 0.08, c); igPop(); }); });
      igPush(); igT(0, 0.18, -0.38); igRY(Math.sin(t * 5 + P2.i) * 0.4); igCube(0, 0, -0.3, 0.12, 0.1, 0.6, c); igCube(0, 0, -0.66, 0.07, 0.06, 0.3, c); igPop();
      for (var sp2 = 0; sp2 < 4; sp2++) igCube(0, 0.33, 0.25 - sp2 * 0.2, 0.05, 0.08, 0.08, [1, 0.6, 0.2]);
      hy = 0.36;
    }
    if (helm){ igPush(); igT(0, 0, k === 'lizard' ? 0.5 : k === 'frog' ? 0.1 : 0.5); igS(0.6, 0.6, 0.6); isleHelmet(hy / 0.6, [1, 0.3, 0.3]); igPop(); }
    igPop();
    if (o && rideOf(o) === 'pram'){   /* the lead, from the pram handle to the collar */
      var hx = o.x + Math.sin(o.yaw) * 0.3, hz = o.z + Math.cos(o.yaw) * 0.3, hy2 = o.y + (NEW3D && HD ? RF.pram.bar[0] : 0.8), cx = P2.x, cz = P2.z, cy = P2.y + 0.45, dx = cx - hx, dz = cz - hz, dy = cy - hy2, L = Math.sqrt(dx * dx + dy * dy + dz * dz);
      igPush(); igT((hx + cx) / 2, (hy2 + cy) / 2, (hz + cz) / 2); igRY(Math.atan2(dx, dz)); igRX(-Math.atan2(dy, Math.sqrt(dx * dx + dz * dz))); igS(0.04, 0.04, L); igBox([0.9, 0.2, 0.3]); igPop();
    }
  }
  /* ---------- forest, builder's yard, gold mine, forge and transporter ---------- */
  function stashOf(kid){ V.stash = V.stash || {}; if (!V.stash[kid]) V.stash[kid] = { logs: 0, gold: 0 }; return V.stash[kid]; }
  function tapTask(key, label, then){ var C = IS.chat; C.step = 'tap'; C.taps = 0; C.tapLabel = label; C.onTaps = then; C.busy = false; }
  function countTask(key, p, icon, n, word, after){
    var C = IS.chat;
    C.q = { show: new Array(n + 1).join(icon), say: 'How many ' + word + ' did you get? Count them!', num: n }; C.opts = chatOpts(C.q); C.step = 'quiz'; C.round = null;
    C.after = function(ok){ after(); line(key, ok ? pickNew(['Yes! ' + n + ' ' + word + '!', 'Well counted! ' + n + ' ' + word + '!'], 'cnt') : 'Let’s count together: ' + Array.apply(null, Array(n)).map(function(_, k){ return k + 1; }).join(', ') + '. ' + n + ' ' + word + '!'); };
    line(key, C.q.say);
  }
  function placeChat(key, p, v){
    var C = IS.chat, S = stashOf(p.kid), i, n, have, P2;
    if (key.indexOf('oak:') === 0){
      i = +key.slice(4);
      if (v === 'chop'){ C.busy = false; tapTask(key, '🪓 Chop!', function(){ IS.chop[i] = IS.t; isleSfx('', [[180, 60, 0.5, 'sawtooth', 0.06]]); islePuff(ISLE.OAKS[i][0], 2, ISLE.OAKS[i][1], 20, [0.4, 0.7, 0.3], 3, 0, 0.2); n = rint(2, 5); countTask(key, p, '🪵', n, 'logs', function(){ S.logs += n; IS.saveAt = IS.t + 1; }); }); C.line = 'Tap the axe three times to chop the tree down!'; return true; }
    }
    if (key.indexOf('gold:') === 0){
      i = +key.slice(5);
      if (v === 'mine'){ C.busy = false; tapTask(key, '⛏️ Dig!', function(){ IS.dug[i] = IS.t; isleSfx('', [[900, 1400, 0.2, 'triangle', 0.06], [1400, 1900, 0.2, 'triangle', 0.05, 0.15]]); islePuff(ISLE.GOLD[i][0], 1.4, ISLE.GOLD[i][1], 20, [1, 0.8, 0.2], 3, 1, 0.14); n = rint(1, 4); countTask(key, p, '🟡', n, 'gold nuggets', function(){ S.gold += n; IS.saveAt = IS.t + 1; }); }); C.line = 'Tap the pickaxe three times to dig for gold!'; return true; }
    }
    if (key === 'yard' && v === 'build'){
      have = S.logs;
      kidSay(p, 'Let’s build a house!', false, function(){
        if (have >= 10){ C.q = { show: have + ' − 10', num: have - 10 }; C.opts = chatOpts(C.q); C.step = 'quiz'; C.round = null; C.after = function(ok){ S.logs -= 10; n = (V.houses || []).length; V.houses = (V.houses || []).concat([{ kid: p.kid, at: Date.now() }]).slice(-ISLE.PLOTS.length); IS.saveAt = IS.t + 1; earn(p, 5, 20); isleConfetti(p.x, p.y + 2, p.z, 50); jingle(true); line(key, (ok ? 'Yes! ' : 'It’s ' + (have - 10) + '. ') + 'Bang, bang, hammer! Your house is built! Look at it!'); }; line(key, 'A house uses 10 logs. You have ' + have + '. How many logs will be left?'); }
        else { C.q = { show: '10 − ' + have, num: 10 - have }; C.opts = chatOpts(C.q); C.step = 'quiz'; C.round = null; C.after = function(ok){ line(key, (ok ? 'Yes! ' : 'It’s ' + (10 - have) + '. ') + 'Go to the forest and chop some trees to get ' + (10 - have) + ' more logs!'); }; line(key, 'A house needs 10 logs. You have ' + have + '. How many more logs do you need?'); }
      });
      return true;
    }
    if (key === 'forge' && v === 'medal'){
      have = S.gold;
      kidSay(p, 'Can you make me a gold medal?', false, function(){
        if (have >= 5){ C.q = { show: have + ' − 5', num: have - 5 }; C.opts = chatOpts(C.q); C.step = 'quiz'; C.round = null; C.after = function(ok){ S.gold -= 5; IS.saveAt = IS.t + 1; p.hold = { k: 'medal', icon: '🥇', name: 'gold medal', n: 1 }; earn(p, 3, 12); isleSfx('yes'); line(key, (ok ? 'Correct! ' : 'It’s ' + (have - 5) + '. ') + 'Clang, clang! A shiny gold medal! Wear it, or give it to a friend!'); }; line(key, 'A medal takes 5 gold nuggets. You have ' + have + '. How many will be left?'); }
        else { C.q = { show: '5 − ' + have, num: 5 - have }; C.opts = chatOpts(C.q); C.step = 'quiz'; C.round = null; C.after = function(ok){ line(key, (ok ? 'Yes! ' : 'It’s ' + (5 - have) + '. ') + 'Dig in the gold mine to find ' + (5 - have) + ' more nuggets!'); }; line(key, 'A medal needs 5 gold nuggets. You have ' + have + '. How many more do you need?'); }
      });
      return true;
    }
    if (key === 'tele' && /^warp:/.test(v)){
      n = v.slice(5); P2 = TELE_LV[n] || 1;
      if (lvOf(xpOf(p.kid)) < P2){ C.busy = false; line(key, ISLANDS[n].name + ' opens at Level ' + P2 + '. You are Level ' + lvOf(xpOf(p.kid)) + '. Do more sums, reading and writing to grow your XP!'); return true; }
      if (n === IS.island){ C.busy = false; line(key, 'You’re already on ' + ISLANDS[n].name + '!'); return true; }
      if (sheetLocked(n, [p.kid])){ C.busy = false; line(key, ISLANDS[n].name + ' opens when today’s sheet is done! Your sheet is ' + sheetToday(p.kid) + '. Print it, do it, take a photo and show a grown-up. Close the game and pick ' + ISLANDS[n].name + ' to start.'); return true; }
      C.busy = false; isleWarp(n); return true;
    }
    return false;
  }
  var TELE_LV = { star: 1, ice: 2, jungle: 3, volcano: 4, spain: 1 };
  /* Off to another island without leaving the game: same map, new colours, new questions, new friends nearby. */
  function isleWarp(id){
    var gl = IG.gl, n, q;
    IS.island = id; V.isleLast = id; savePrefs(); IS.pal = islePal(); IS.mapImg = null; IS.g.icy = !!IS.pal.snow;
    ISLE.setIsland(id); IS.chat = null; IS.team = null; IS.treats = [];
    IS.g.rides.forEach(function(r){ if (!r.by){ r.x = ISLE.RIDES[r.i].x; r.z = ISLE.RIDES[r.i].z; } });
    IS.g.npcs.forEach(function(q){ var hm = ISLE.NPC_HOMES[q.i]; q.act = null; q.x = hm[0]; q.z = hm[1]; q.tx = hm[0]; q.tz = hm[1]; q.y = ISLE.groundAt(hm[0], hm[1]); q.st = 'idle'; q.wait = 1; });
    roomsInit(); roomPaint();
    IS.frogs = isleFrogs(); IS.frogs.forEach(outOfWall); teachInit(); petsInit(); wizInit(); IS.chop = {}; IS.dug = {}; ES_LIVE = null; spainWords(esWorld(id)); if (esWorld(id)) spainInit();
    IS.sky = null;
    n = isleMesh(); gl.bindBuffer(gl.ARRAY_BUFFER, IG.land); gl.bufferData(gl.ARRAY_BUFFER, n, gl.STATIC_DRAW); IG.landN = n.length / 9; IG.landArr = n;
    if (HD && !hdWanted(id)) hdStop();
    else if (HD){ hdIsleReset(); hdLand(n); hdSea(); HD.sc.fog.color.setRGB(IS.pal.fog[0], IS.pal.fog[1], IS.pal.fog[2], HD.T.SRGBColorSpace); }
    else hdTry();
    q = IS.pal.sea; gl.bindBuffer(gl.ARRAY_BUFFER, IG.sea);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-260, 0, 260, 0, 1, 0, q[0], q[1], q[2], 260, 0, 260, 0, 1, 0, q[0], q[1], q[2], 260, 0, -260, 0, 1, 0, q[0], q[1], q[2], -260, 0, 260, 0, 1, 0, q[0], q[1], q[2], 260, 0, -260, 0, 1, 0, q[0], q[1], q[2], -260, 0, -260, 0, 1, 0, q[0], q[1], q[2]]), gl.STATIC_DRAW);
    IS.g.players.forEach(function(p){ var o; if (!p.local) return; o = isleLevel(p.kid) || {}; p.tables = o.tables && o.tables.length ? o.tables : p.tables; p.skills = o.skills || []; p.steps = o.steps || null; p.words = o.words || null; p.op = o.op || 'both'; p.spell = !!o.spell; p.qs = []; p.qi = 0; });
    if (IS.net.on){ try { liveCast('bye', { k: IS.g.players[0].id }); liveClose(); } catch (e) {} IS.net.on = !!(API && liveKey() && IS.who.length === 1 && liveOpen(isleHear)); }
    isleFlash('rgba(140,220,255,.8)'); isleSfx('', [[200, 1600, 0.6, 'sine', 0.08], [400, 2400, 0.5, 'triangle', 0.04, 0.2]]);
    var LM = ISLE.landmark(); isleToast('✨ Welcome to ' + ISLANDS[id].name + '! ' + ISLANDS[id].icon + (LM ? ' Can you find ' + LM.name + '? ' + LM.icon : ''), 4); speakAs('Welcome to ' + ISLANDS[id].name + '!', 'wizard');
    IS.nextStorm = IS.t + 60;
  }
  /* Trees that can be chopped, rocks with gold, the forge, the yard, the transporter and the houses that have been built. */
  function islePlaces(fx, fz){
    var t = IS.t, i, q, y, u, fell, sh;
    if (Math.abs(fx - ISLE.FOREST.x) < 50 && Math.abs(fz - ISLE.FOREST.z) < 50) for (i = 0; i < ISLE.OAKS.length; i++){
      q = ISLE.OAKS[i]; y = ISLE.groundAt(q[0], q[1]); fell = IS.chop[i] != null ? t - IS.chop[i] : -1; if (fell > 90){ IS.chop[i] = null; fell = -1; }
      igCube(q[0], y + 0.4, q[1], 0.8, 0.8, 0.8, [0.5, 0.33, 0.2]);
      if (fell >= 0 && fell < 1.2){ u = fell / 1.2; igPush(); igT(q[0], y + 0.8, q[1]); igRZ(u * u * 1.5); igCube(0, 1.4, 0, 0.7, 2.8, 0.7, [0.5, 0.33, 0.2]); igRound(0, 3.4, 0, 2.6, 2, 2.6, [0.25, 0.6, 0.25]); igPop(); }
      else if (fell < 0){ sh = (IS.shake[i] || -9) > t - 0.25 ? Math.sin(t * 60) * 0.08 : 0; igPush(); igT(q[0], y + 0.8, q[1]); igRZ(sh); igCube(0, 1.4, 0, 0.7, 2.8, 0.7, [0.5, 0.33, 0.2]); igRound(0, 3.6, 0, 3, 2.2, 3, [0.28, 0.64, 0.26]); igRound(0.4, 4.6, 0.2, 1.8, 1.4, 1.8, [0.34, 0.7, 0.3]); if (IS.pal.snow) igCube(0, 4.75, 0, 2.6, 0.14, 2.6, [1, 1, 1]); igPop(); }
      else if (fell < 3){ for (var lg = 0; lg < 3; lg++) igCube(q[0] + 1 + lg * 0.3, y + 0.15 + lg * 0.1, q[1] + 0.5, 0.6, 0.25, 0.25, [0.55, 0.36, 0.2]); }
    }
    if (Math.abs(fx - ISLE.MINE.x) < 50 && Math.abs(fz - ISLE.MINE.z) < 50) for (i = 0; i < ISLE.GOLD.length; i++){
      q = ISLE.GOLD[i]; y = ISLE.groundAt(q[0], q[1]); fell = IS.dug[i] != null ? t - IS.dug[i] : -1; if (fell > 60){ IS.dug[i] = null; fell = -1; }
      igRound(q[0], y + 0.6, q[1], 1.8, 1.2, 1.6, [0.45, 0.42, 0.45]);
      if (fell < 0){ igCube(q[0] - 0.3, y + 1.05, q[1] + 0.55, 0.3, 0.22, 0.12, [1, 0.8, 0.2], 0.7 + Math.sin(t * 5 + i) * 0.3); igCube(q[0] + 0.4, y + 0.7, q[1] + 0.8, 0.22, 0.18, 0.1, [1, 0.8, 0.2], 0.6); igCube(q[0] + 0.1, y + 1.22, q[1] - 0.3, 0.2, 0.1, 0.2, [1, 0.85, 0.3], 0.8); }
    }
    q = ISLE.TELE; y = Math.max(ISLE.groundAt(q.x, q.z), 0.4);
    if (Math.abs(fx - q.x) < 50 && Math.abs(fz - q.z) < 50){ igCube(q.x, y + 0.08, q.z, 3, 0.16, 3, [0.35, 0.3, 0.75]); igCube(q.x, y + 0.18, q.z, 2.4, 0.06, 2.4, [0.6, 0.85, 1], 0.9, 0.85 + Math.sin(t * 4) * 0.15, true); for (i = 0; i < 6; i++){ u = (t * 0.6 + i / 6) % 1; igCube(q.x + Math.cos(i + t) * 0.9, y + 0.3 + u * 3, q.z + Math.sin(i + t) * 0.9, 0.12, 0.12, 0.12, [0.7, 0.9, 1], 1, 1 - u, true); } }
    (V.houses || []).forEach(function(hs, k){ var P3 = ISLE.PLOTS[k % ISLE.PLOTS.length], hy = ISLE.groundAt(P3[0], P3[1]);
      if (Math.abs(fx - P3[0]) > 50 || Math.abs(fz - P3[1]) > 50) return;
      houseShape(drawPut, k % 9, P3[0], hy, P3[1], hs.kid === 'harry' ? [0.3, 0.75, 0.55] : [0.7, 0.55, 0.95], t); });
  }
  /* Rubber ring for anyone floating round the lazy river. */
  function isleRing(p){ var y = Math.max(p.y, -0.6) + 0.55; igPush(); igT(p.x, Math.max(-0.05, y - 0.55 + 0.55), p.z); for (var k = 0; k < 8; k++){ var a = k / 8 * 6.283; igCube(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55, 0.36, 0.28, 0.36, k % 2 ? [1, 1, 1] : [1, 0.45, 0.2]); } igPop(); }
  /* ---------- typing: the iPad keyboard comes up, each right letter lights up with a ding, then the word is read out ---------- */
  var TYPE_WORDS = { effie: ['cat', 'dog', 'sun', 'hat', 'pig', 'bed', 'red', 'mum', 'dad', 'cup', 'map', 'fox', 'bus', 'zoo', 'frog', 'star', 'Effie'], harry: ['rocket', 'island', 'friend', 'school', 'penguin', 'because', 'wizard', 'snowman', 'Harry', 'treasure', 'dinosaur', 'December', 'football', 'kitchen', 'Christmas'] };
  function isleTypeOpen(slot){
    var p = IS.g.players[slot], el, inp, T;
    if (!p) return;
    el = h('div', { class: 'itype', id: 'isle-type' }, h('div', { class: 'itype-box' },
      h('p', { class: 'ibk-s', text: '⌨️ Type the word on the keyboard. Each right letter lights up!' }), h('div', { class: 'itype-word', id: 'isle-type-word' }),
      h('p', { class: 'itype-score', id: 'isle-type-score' }), h('input', { id: 'isle-type-in', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Type here' }),
      h('div', { class: 'ibk-row' }, h('button', { type: 'button', class: 'ibb', id: 'isle-type-hear', text: '🔊 Hear the word' }), h('button', { type: 'button', class: 'ibb', id: 'isle-type-x', text: 'Finish' }))));
    $('isle').appendChild(el);
    T = IS.typing = { slot: slot, kid: p.kid, word: '', at: 0, done: 0 };
    inp = $('isle-type-in');
    function next(){ var list = TYPE_WORDS[p.kid], w; do { w = list[rint(0, list.length - 1)]; } while (w === T.word && list.length > 1); T.word = w; T.at = 0; paintWord(); speakOk('Type ' + w + '.', 'guide'); }
    function paintWord(){ var box = $('isle-type-word'); box.textContent = ''; add(box, T.word.split('').map(function(ch, k){ return h('span', { class: k < T.at ? 'on' : k === T.at ? 'next' : '', text: ch }); })); $('isle-type-score').textContent = T.done ? '⭐ ' + T.done + (T.done === 1 ? ' word' : ' words') + ' typed' : ''; }
    inp.addEventListener('input', function(){
      var v = inp.value, ch = v.slice(-1); inp.value = '';
      if (!ch || !T.word) return;
      if (ch.toLowerCase() === T.word.charAt(T.at).toLowerCase()){
        T.at++; isleSfx('', [[600 + T.at * 90, 700 + T.at * 90, 0.09, 'triangle', 0.06]]); paintWord();
        if (T.at >= T.word.length){ T.done++; earn(p, 2, 6); mission(p, 'write'); isleSfx('yes'); speakOk(T.word + '! ' + pickNew(['Well done!', 'Brilliant typing!', 'Super speedy fingers!', 'You spelled it!'], 'type'), 'guide', function(){ if (IS && IS.typing === T) next(); }); }
      } else { isleSfx('no'); var box = $('isle-type-word'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
    });
    el.addEventListener('click', function(ev){ if (ev.target.tagName !== 'BUTTON') inp.focus(); });
    $('isle-type-hear').addEventListener('click', function(){ speakOk(T.word, 'guide'); inp.focus(); });
    $('isle-type-x').addEventListener('click', function(){ el.remove(); IS.typing = null; });
    inp.focus(); next();
  }
  /* ---------- the writing wall: full screen, handwriting lines, stay inside the grey letters ---------- */
  function isleWallOpen(slot){
    var p = IS.g.players[slot], el, cv, gc, ctx, W2, H2, strokes = [], cur = null, mask, mctx, fs, font, name = nameOf(p), base, xh, demo = 0;
    if (!p) return;
    el = h('div', { class: 'iwall full', id: 'isle-write' }, h('div', { class: 'iwall-top' }, h('p', { class: 'ibk-s', id: 'isle-write-say', text: p.kid === 'harry' ? 'Write your name in joined-up writing. Stay inside the grey letters!' : 'Write your name. Stay inside the grey letters!' }),
      h('div', { class: 'ibk-row' }, h('button', { type: 'button', class: 'ibb', id: 'isle-write-show', text: '👀 Show me how' }), h('button', { type: 'button', class: 'ibb', id: 'isle-write-clear', text: 'Rub out' }), h('button', { type: 'button', class: 'ibb', id: 'isle-write-x', text: 'Cancel' }), h('button', { type: 'button', class: 'ibb act', id: 'isle-write-done', text: '✓ Finished' }))),
      h('div', { class: 'iwall-area' }, h('canvas', { id: 'isle-write-guide' }), h('canvas', { id: 'isle-write-cv' })));
    $('isle').appendChild(el);
    cv = $('isle-write-cv'); gc = $('isle-write-guide'); W2 = cv.clientWidth; H2 = cv.clientHeight;
    [cv, gc].forEach(function(c){ c.width = W2 * 2; c.height = H2 * 2; c.getContext('2d').scale(2, 2); });
    ctx = cv.getContext('2d'); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    font = p.kid === 'harry' ? "italic 700 FSpx 'Snell Roundhand','Apple Chancery','Segoe Script',cursive" : "700 FSpx Grandstander, 'Comic Sans MS', sans-serif";
    fs = Math.min(H2 * 0.55, 1.6 * W2 / Math.max(3, name.length)); base = H2 * 0.68; xh = fs * 0.5;
    function setFont(c){ c.font = font.replace('FS', Math.round(fs)); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; }
    function guide(fillTo){
      var g2 = gc.getContext('2d');
      g2.clearRect(0, 0, W2, H2);
      [[base - fs * 0.72, '#c9d4ee', 2], [base - xh, '#9fb4e6', 2], [base, '#2348FF', 3], [base + fs * 0.24, '#c9d4ee', 2]].forEach(function(l){ g2.strokeStyle = l[1]; g2.lineWidth = l[2]; g2.setLineDash(l[1] === '#9fb4e6' ? [10, 8] : []); g2.beginPath(); g2.moveTo(20, l[0]); g2.lineTo(W2 - 20, l[0]); g2.stroke(); });
      g2.setLineDash([]); setFont(g2); g2.fillStyle = '#e1e6f2'; g2.fillText(name, W2 / 2, base);
      g2.lineWidth = 2; g2.strokeStyle = '#b9c3db'; g2.setLineDash([4, 6]); g2.strokeText(name, W2 / 2, base); g2.setLineDash([]);
      if (fillTo){ g2.save(); g2.beginPath(); g2.rect(0, 0, fillTo, H2); g2.clip(); g2.fillStyle = IHEX[p.kid]; g2.fillText(name, W2 / 2, base); g2.restore(); }
    }
    guide(0);
    /* what counts as inside: the letters made a little fatter */
    mask = document.createElement('canvas'); mask.width = W2; mask.height = H2; mctx = mask.getContext('2d'); setFont(mctx); mctx.fillStyle = '#000'; mctx.strokeStyle = '#000'; mctx.lineWidth = Math.max(14, fs * 0.16); mctx.fillText(name, W2 / 2, base); mctx.strokeText(name, W2 / 2, base);
    function inside(q){ var d = mctx.getImageData(Math.max(0, Math.min(W2 - 1, Math.round(q[0] * W2))), Math.max(0, Math.min(H2 - 1, Math.round(q[1] * H2))), 1, 1).data; return d[3] > 0; }
    function at(ev){ var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height]; }
    function draw(){ ctx.clearRect(0, 0, W2, H2); ctx.lineWidth = Math.max(8, fs * 0.08); strokes.forEach(function(s2){ ctx.beginPath(); s2.forEach(function(q, i){ ctx.strokeStyle = IHEX[p.kid]; if (i) ctx.lineTo(q[0] * W2, q[1] * H2); else ctx.moveTo(q[0] * W2, q[1] * H2); }); ctx.stroke(); }); }
    function say2(t){ $('isle-write-say').textContent = t; speakOk(t, 'guide'); }
    function showHow(){ var x0 = W2 / 2 - fs * name.length * 0.32, x1 = W2 / 2 + fs * name.length * 0.32, st = performance.now(); demo++; var me = demo; say2('Watch me! Start at the left and follow the grey letters.');
      (function step(){ if (me !== demo || !document.getElementById('isle-write')) return; var u = Math.min(1, (performance.now() - st) / 3500); guide(x0 + (x1 - x0) * u); if (u < 1) requestAnimationFrame(step); else setTimeout(function(){ if (me === demo){ guide(0); say2('Now you try! Stay inside the lines.'); } }, 900); })(); }
    cv.addEventListener('pointerdown', function(ev){ demo++; guide(0); cur = [at(ev)]; strokes.push(cur); ev.preventDefault(); if (cv.setPointerCapture) cv.setPointerCapture(ev.pointerId); });
    cv.addEventListener('pointermove', function(ev){ if (!cur) return; var q = at(ev), l = cur[cur.length - 1]; if (Math.abs(q[0] - l[0]) + Math.abs(q[1] - l[1]) > 0.004){ cur.push(q); draw(); } ev.preventDefault(); });
    cv.addEventListener('pointerup', function(){ cur = null; });
    $('isle-write-show').addEventListener('click', showHow);
    $('isle-write-clear').addEventListener('click', function(){ strokes = []; draw(); });
    $('isle-write-x').addEventListener('click', function(){ demo++; el.remove(); });
    $('isle-write-done').addEventListener('click', function(){
      var all = [], ins = 0, keep;
      strokes.forEach(function(s2){ s2.forEach(function(q){ all.push(q); if (inside(q)) ins++; }); });
      if (all.length < 25){ say2('Write all of your name first, then tap Finished!'); return; }
      if (ins / all.length < 0.72){ isleSfx('no'); strokes = []; draw(); say2('Oops! Some of that went outside the lines. Let me show you how.'); setTimeout(showHow, 1800); return; }
      keep = strokes.filter(function(s2){ return s2.length > 1; }).map(function(s2){ var out = [], i, sp = Math.max(1, Math.floor(s2.length / 14)); for (i = 0; i < s2.length; i += sp) out.push([Math.round(s2[i][0] * 100) / 100, Math.round(s2[i][1] * 100) / 100]); out.push([Math.round(s2[s2.length - 1][0] * 100) / 100, Math.round(s2[s2.length - 1][1] * 100) / 100]); return out; });
      demo++; el.remove();
      V.wall = (V.wall || []).concat([{ kid: p.kid, s: keep.slice(0, 30), at: Date.now() }]).slice(-8); savePrefs();
      earn(p, 5, 15); mission(p, 'write', 3); isleConfetti(WALL().x, ISLE.groundAt(WALL().x, WALL().z - 2) + 3, WALL().z - 3.4, 40); isleSfx('yes');
      speakOk(ins / all.length > 0.9 ? 'Wow! Perfect writing! You stayed inside the lines! It’s on the wall now!' : 'Lovely writing! It’s on the wall now!', 'guide');
    });
  }
  /* ---------- the friends chat to each other when they meet, with a sum or two in it ---------- */
  var NPC_CHATS = [['Hello! What is five add five?', 'Ten! Easy peasy!'], ['Have you seen the Wizard?', 'He’s asleep again! Hee hee!'], ['How many legs does a spider have?', 'Eight! Wiggly wiggly!'], ['I counted twenty trees today!', 'Twenty? Wow! Two tens!'],
    ['Shall we share these sweets?', 'Yes! Half each!'], ['What comes after nineteen?', 'Twenty!'], ['I love the library!', 'Me too! Stories are the best!'], ['What is double six?', 'Twelve!'], ['Bonjour! That’s hello in French!', 'Hola! That’s hello in Spanish!'], ['Race you to the tree!', 'You’re on!']];
  function npcChatter(){
    var g = IS.g, t = IS.t, i, j, a, b, p = g.players.filter(function(q){ return q.local; })[0], C, d;
    if (!p || t < (IS.chatterT == null ? 20 : IS.chatterT)) return;
    if (busyNow()){ IS.chatterT = t + 10; return; }
    IS.chatterT = t + 3;
    for (i = 0; i < g.npcs.length; i++) for (j = i + 1; j < g.npcs.length; j++){
      a = g.npcs[i]; b = g.npcs[j];
      if (a.act || b.act || (IS.chat && (IS.chat.key === 'n' + i || IS.chat.key === 'n' + j))) continue;
      d = Math.hypot(a.x - b.x, a.z - b.z); if (d > 7 || Math.hypot(a.x - p.x, a.z - p.z) > 18) continue;
      C = NPC_CHATS[Math.floor(Math.random() * NPC_CHATS.length)]; IS.chatterT = t + 40;
      a.say = { text: C[0], t: t }; a.st = 'idle'; a.wait = 8; b.st = 'idle'; b.wait = 8; a.yaw = Math.atan2(b.x - a.x, b.z - a.z); b.yaw = Math.atan2(a.x - b.x, a.z - b.z);
      speakAs(C[0], BOTS[i].id, function(){ if (!IS) return; b.say = { text: C[1], t: IS.t }; speakAs(C[1], BOTS[j].id); });
      return;
    }
  }
  function isleNpcSays(){
    var g = IS.g, i, n, el, s2;
    for (i = 0; i < (g.npcs || []).length; i++){
      n = g.npcs[i]; el = $('isle-nsay' + i); if (!el) continue;
      if (!n.say || IS.t - n.say.t > 4){ if (!el.hidden) el.hidden = true; continue; }
      s2 = isleProj(n.x, n.y + 2.9, n.z); if (!s2){ el.hidden = true; continue; }
      if (el.textContent !== n.say.text) el.textContent = n.say.text;
      el.hidden = false; el.style.transform = 'translate(' + s2[0].toFixed(0) + 'px,' + s2[1].toFixed(0) + 'px) translate(-50%,-100%)';
    }
  }
  /* The children's own words, in a bubble over their heads for a few seconds. */
  function isleSayTags(){
    var g = IS.g, i, p, el, s;
    for (i = 0; i < g.players.length; i++){
      p = g.players[i]; el = $('isle-said' + i); if (!el) continue;
      if (!p.said || IS.t - p.said.t > 3.5 || p.dead > 0){ if (!el.hidden) el.hidden = true; continue; }
      s = isleProj(p.x, p.y + 2.3 * AV + 0.35 + growOver(p), p.z); if (!s){ el.hidden = true; continue; }
      if (el.textContent !== p.said.text) el.textContent = p.said.text;
      el.hidden = false; el.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px) translate(-50%,-100%)';
    }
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
        var hh = H[j * ISLE.GW + i], zn = hh >= 1 && ISLE.zoneOf(ISLE.X0 + i * 2 + 1, ISLE.Z0 + j * 2 + 1); col = hh < 0 ? P.sea : hh < 0.5 ? P.shore : zn ? ZONE_GROUND[zn.id] : hh >= 2 ? P.hill : P.top;
        m.fillStyle = 'rgb(' + Math.round(col[0] * 255) + ',' + Math.round(col[1] * 255) + ',' + Math.round(col[2] * 255) + ')';
        m.fillRect(Math.floor(i * 2 * sx), Math.floor(j * 2 * sz), Math.ceil(2 * sx) + 1, Math.ceil(2 * sz) + 1);
      }
    }
    function X(x){ return (x - ISLE.X0) * sx; } function Z(z){ return (z - ISLE.Z0) * sz; }
    function dot(x, z, r, fill, line){ c.beginPath(); c.arc(X(x), Z(z), r, 0, 6.2832); c.fillStyle = fill; c.fill(); if (line){ c.lineWidth = 1.5; c.strokeStyle = line; c.stroke(); } }
    c.clearRect(0, 0, W2, H2);
    var MK = 1, me = g.players.filter(function(q){ return q.local; })[0] || g.players[0];
    if (NEW3D && me){ MK = 3.2; c.save(); c.beginPath(); c.arc(W2 / 2, H2 / 2, Math.min(W2, H2) / 2, 0, 6.2832); c.clip(); c.translate(W2 / 2, H2 / 2); c.scale(MK, MK); c.translate(-X(me.x), -Z(me.z)); }      /* the new look: a round map that follows you, like the picture */
    c.drawImage(IS.mapImg, 0, 0);
    if (NEW3D){ (IS.rooms || []).forEach(function(R){ dot(R.x, R.z, 2.6 / MK * 1.6, '#ffffff', '#c0392b'); }); if (IS.quest){ var qe = IS.quest.pts[IS.quest.pts.length - 1]; dot(qe[0], qe[1], 4 / MK * 1.6, '#FFD23F', '#7a5a00'); } }
    g.rings.forEach(function(R){ if (g.players.some(function(q){ return q.local && !ISLE.has(g, q, R.id); })) dot(R.x, R.z, 3, '#2348FF'); });
    dot(ISLE.TREE.x, ISLE.TREE.z, 3.2, '#FFC83D', '#7a5a00');
    (g.npcs || []).forEach(function(n){ dot(n.x, n.z, 2.2, '#E85D75'); });
    g.players.forEach(function(q){ dot(q.x, q.z, NEW3D ? 4.2 / MK * 1.4 : 4.2, IHEX[q.kid], '#fff'); });
    if (IS.cam){ var yw = IS.yaw || 0, cmy = NEW3D && me ? me : IS.cam, cx2 = X(cmy.x), cz2 = Z(cmy.z), cr = NEW3D && me ? 16 / MK * 1.8 : 16; c.beginPath(); c.moveTo(cx2, cz2); c.arc(cx2, cz2, cr, -Math.PI / 2 - yw - 0.45, -Math.PI / 2 - yw + 0.45); c.closePath(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(); }      /* the way you're looking – the way "up" on the stick takes you (fixed 24 Dec 2026: it pointed backwards) */
    if (NEW3D && me){ var fa = Math.PI / 2 - me.yaw, ar = 5 / MK * 1.6; c.save(); c.translate(X(me.x), Z(me.z)); c.rotate(fa); c.beginPath(); c.moveTo(ar * 1.3, 0); c.lineTo(-ar * 0.8, ar * 0.8); c.lineTo(-ar * 0.4, 0); c.lineTo(-ar * 0.8, -ar * 0.8); c.closePath(); c.fillStyle = '#ffffff'; c.strokeStyle = '#0A1A5C'; c.lineWidth = 0.6 / MK * 1.6; c.fill(); c.stroke(); c.restore(); }      /* an arrow for the way you're facing */
    if (NEW3D && me) c.restore();
    /* a little tab that says it opens */
    var tw = 50, th = 21, ty = H2 - th - 5, tx = W2 / 2 - tw / 2; c.beginPath(); c.moveTo(tx + 10, ty); c.arcTo(tx + tw, ty, tx + tw, ty + th, 10); c.arcTo(tx + tw, ty + th, tx, ty + th, 10); c.arcTo(tx, ty + th, tx, ty, 10); c.arcTo(tx, ty, tx + tw, ty, 10); c.closePath(); c.fillStyle = 'rgba(255,255,255,.94)'; c.fill(); c.fillStyle = '#0A1A5C'; c.font = '900 14px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAP', W2 / 2, ty + th / 2 + 1);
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
  /* The top bar grows as the game goes on: more children in it, bigger numbers, frogs and treats. When it no longer fits on one
     line it is set in smaller type (two steps down); if it still needs a second line, everything that sits under the bar moves down
     by the extra height (--barx). The Missions pill keeps its own space in the row (body.html), so nothing lands on top of anything
     else. (24 Dec 2026: with three or more children in a game the Shop button slid underneath the Missions pill.) */
  function isleBarFit(){
    var bar = $('isle-stars'), root = $('isle'), base, hs = [], k, x, pick = 0;
    if (!bar || !root) return;
    bar.removeAttribute('data-fit');
    if (!bar.offsetHeight) return;      /* not on show (the start-up screen): measured again as soon as it is */
    base = parseFloat(window.getComputedStyle(bar).minHeight) || 50;
    for (k = 0; k < 3; k++){
      if (k) bar.setAttribute('data-fit', String(k));
      hs[k] = bar.offsetHeight;
      if (hs[k] <= base + 6) break;      /* one line: the biggest type that fits */
    }
    if (k === 3) pick = hs[1] <= hs[2] + 16 ? 1 : 2;      /* more than one line whatever the size: the middle size, unless the smallest saves a whole line */
    else pick = k;
    if (pick) bar.setAttribute('data-fit', String(pick)); else bar.removeAttribute('data-fit');
    x = Math.max(0, Math.round(bar.offsetHeight - base));
    if (IS.barX !== x){ IS.barX = x; root.style.setProperty('--barx', x + 'px'); }
  }
  function isleHud(){
    var g = IS.g, t = IS.t, el, i, p, o, sig, said;
    var fitSig = IG ? IG.cw + 'x' + IG.ch + (IS.title ? 't' : '') : '';
    if (paint($('isle-stars'), g.got + '|' + g.need + '|' + g.players.map(function(q){ return q.stars; }).join(',') + '|' + g.gemN + '|' + IS.frogN + '|' + IS.treatN + '|' + g.players.map(function(q){ return coinsOf(q.kid); }).join(','), function(){
      return [NEW3D && g.players[0] ? h('span', { class: 'iport', 'aria-hidden': 'true', text: (HEROES.filter(function(q){ return q[0] === heroOf(g.players[0].id); })[0] || ['', '⭐'])[1] }) : null, icon('star'), h('b', { id: 'isle-got', text: g.got }), h('span', { text: 'of ' + g.need }),
        g.players.length > 1 ? g.players.map(function(q){ return h('span', { class: 'iwho2', 'data-kid': q.kid }, h('i'), nameOf(q) + ' ' + q.stars); }) : null,
        h('span', { class: 'igem', id: 'isle-gems' }, h('i'), g.gemN + (g.gemN === 1 ? ' gem' : ' gems')), IS.frogN ? h('span', { id: 'isle-frogs', text: '🐸 ' + IS.frogN }) : null, IS.treatN ? h('span', { id: 'isle-treats', text: '🍬 ' + IS.treatN }) : null, h('span', { id: 'isle-coin-n', text: '🪙 ' + g.players.filter(function(q){ return q.local; }).map(function(q){ return coinsOf(q.kid); }).join(' · ') })];
    }) || IS.fitSig !== fitSig){ IS.fitSig = fitSig; isleBarFit(); }
    for (i = 0; i < g.players.length; i++){
      p = g.players[i]; if (!p.local) continue;
      o = isleCard(p); el = $('isle-q' + i); said = IS.said[p.id];
      sig = [o.opts ? o.opts.join(',') + o.gone.join(',') + o.wait + (IS.hint && IS.hint.pid === p.id && t < IS.hint.until ? 'h' + IS.hint.j : '') : '', o.big, o.sub, o.pips, o.fix, o.word ? o.word.n : '', (said && t - said.t < 1.1) ? said.text : ''].join('|');
      paint(el, sig, function(){
        var long = o.big.length > 14, word = null, yes = said && t - said.t < 1.1;
        if (o.word) word = h('p', { class: 'ibigq iword', id: 'isle-word' + i, 'aria-label': o.word.hide ? 'Spell the word' : 'The word is ' + o.word.w }, o.word.w.split('').map(function(ch, ix){ return h('span', { class: ix < o.word.n ? 'got' : '', text: (o.word.hide && ix >= o.word.n) ? '_' : ch }); }));
        return [g.players.length > 1 ? h('span', { class: 'iname', text: nameOf(p) }) : null,
          yes ? h('p', { class: 'ibigq yes', id: 'isle-yes' + i, text: said.text }) : word ? word : o.big ? h('p', { class: 'ibigq' + (long ? ' long' : ''), id: 'isle-big' + i, text: o.big }) : null,
          h('p', { class: 'isub', id: 'isle-sub' + i }, o.arrow ? h('i', { class: 'iarr', id: 'isle-arr' + i }) : null, yes ? 'Yes!' : o.sub),
          (o.fix && !yes) ? h('p', { class: 'ifix', id: 'isle-fix' + i, text: o.fix }) : null,
          (o.opts && !yes) ? h('div', { class: 'ians' }, o.opts.map(function(v, j){ return h('button', { class: 'ians-b' + (IS.hint && IS.hint.pid === p.id && o.ring && IS.hint.ring === o.ring.id && IS.hint.j === j && t < IS.hint.until ? ' hint' : ''), type: 'button', id: 'isle-ans' + i + '-' + j, 'data-act': 'isle-ans', 'data-slot': String(i), 'data-j': String(j), disabled: o.gone[j] || o.wait, text: String(v) }); })) : null,
          o.pips >= 0 ? h('p', { class: 'ipips', role: 'img', 'aria-label': o.pips + ' out of 3 done' }, [0, 1, 2].map(function(n){ return h('i', { class: n < o.pips ? 'on' : '' }); })) : null,
          (o.say && canSay()) ? h('button', { class: 'iear', type: 'button', id: 'isle-ear' + i, 'data-act': 'hear', 'data-say': spoken(o.say), 'aria-label': 'Hear it' }, icon('say')) : null];
      });
      el = $('isle-q' + i); if (el) el.hidden = !o.big && !o.sub && !o.word && !o.opts;
      if (o.arrow){ el = $('isle-arr' + i); if (el) el.style.transform = 'rotate(' + Math.round(Math.atan2(o.arrow.z - p.z, o.arrow.x - p.x) * 57.3) + 'deg)'; }
    }
    el = $('isle-toast'); if (el && !el.hidden && t >= IS.toastT) el.hidden = true;
    if (el && !el.hidden){ var bu = bubbleUp() ? '0' : ''; if (el.style.opacity !== bu) el.style.opacity = bu; }      /* one thing at a time: the banner waits while someone's talking to you */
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
    el = $('isle-tags'); if (el){ s = g.players.length > 1 ? '' : 'none'; if (el.style.display !== s) el.style.display = s; }
    for (i = 0; i < g.players.length; i++){
      p = g.players[i]; el = $('isle-tag' + i); if (!el) continue;
      s = p.dead > 0 ? null : isleProj(p.x, p.y + 2.3 * AV + 0.25 + growOver(p), p.z);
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
    if (best && bd < Math.max(60, (IS.px || 30) * 2.1)){ IS.tap2 = null; isleThrow(best[0], best[1], best[2]); }
    else if (IS.who.length === 1) isleTap2(0, x, y);
  }
  /* A quick double tap on the ground, or on your own hero, is a somersault too (the Jump button twice does the same). */
  function isleTap2(slot, x, y){
    var L = IS.tap2, now = Date.now(), p = IS.g.players[slot];
    if (L && L.slot === slot && now - L.t < 420 && Math.abs(L.x - x) + Math.abs(L.y - y) < 90){ IS.tap2 = null; if (p && p.local && !(p.dead > 0)){ p.ctl.jump = true; p.ctl.jump2 = true; } }
    else IS.tap2 = { slot: slot, t: now, x: x, y: y };
  }
  function isleDown(ev){
    var t = ev.target, b, i, r, pd, x = ev.clientX, y = ev.clientY, zone, p;
    if (!IS || IS.step !== 'play' || !t || !t.closest) return;
    if (t.id === 'isle-map'){ ev.preventDefault(); mapOpen(); return; }
    if (t.closest('[data-act]')) return;
    if (IS.title || IS.shopUI || IS.mapUI || IS.ridePlay || IS.growUI) return;
    b = t.closest('.ijump');
    if (b){ i = +b.getAttribute('data-slot'); if (IS.g.players[i]){ if (IS.g.players[i].ctl.jump) IS.g.players[i].ctl.jump2 = true; IS.g.players[i].ctl.jump = true; } ev.preventDefault(); return; }
    b = t.closest('.imove');
    if (b){
      i = +b.getAttribute('data-slot'); p = IS.g.players[i];
      if (p && b.getAttribute('data-move') === 'roar') growRoar(p);
      else if (p && b.getAttribute('data-move') === 'sup') p.ctl.sup = true;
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
      if (IS.drag && IS.drag.pid !== (ev.pointerId == null ? 'm' : ev.pointerId)){ IS.pinch = { pid: ev.pointerId, x: x, y: y, d0: Math.hypot(x - IS.drag.x, y - IS.drag.y), z0: IS.zoom || 1 }; ev.preventDefault(); return; }      /* a second finger: pinch to zoom */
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
    if (!IS || IS.step !== 'play' || IS.title) return;
    if (IS.press && IS.press.pid === id && Math.abs(ev.clientX - IS.press.x) + Math.abs(ev.clientY - IS.press.y) > 14){ IS.press = null; IS.drag = { pid: id, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t0: 0 }; L = IS.drag; }
    if (IS.pinch && L && (id === IS.pinch.pid || id === L.pid)){
      if (id === IS.pinch.pid){ IS.pinch.x = ev.clientX; IS.pinch.y = ev.clientY; } else { L.x = ev.clientX; L.y = ev.clientY; }
      IS.zoom = Math.max(0.35, Math.min(2.4, IS.pinch.z0 * IS.pinch.d0 / Math.max(20, Math.hypot(IS.pinch.x - L.x, IS.pinch.y - L.y)))); ev.preventDefault(); return;
    }
    if (L && L.pid === id){
      IS.yaw = (IS.yaw || 0) - (ev.clientX - L.x) * 0.009; IS.lookT = IS.t + 2.2;
      IS.pitch = Math.max(-0.8, Math.min(1.15, (IS.pitch != null ? IS.pitch : HD && NEW3D ? 0.3 : IPITCH) + (ev.clientY - L.y) * 0.005)); if (IS.pitch < -0.1) IS.lookedUp = true;      /* slide up to look at the sky */
      L.x = ev.clientX; L.y = ev.clientY; ev.preventDefault(); return;
    }
    for (i = 0; i < IS.pad.length; i++) if (IS.pad[i].pid === id){ IS.pad[i].moved = Math.max(IS.pad[i].moved || 0, Math.abs(ev.clientX - IS.pad[i].ox) + Math.abs(ev.clientY - IS.pad[i].oy)); isleStick(i, ev.clientX, ev.clientY); ev.preventDefault(); }
  }
  function isleUp(ev){
    var i, id = ev.pointerId == null ? 'm' : ev.pointerId, k, L, pd, b;
    if (!IS || IS.step !== 'play' || IS.title) return;
    if (IS.press && IS.press.pid === id){ k = IS.press; IS.press = null; isleTap2(k.slot, k.x, k.y); return; }
    if (IS.pinch && (id === IS.pinch.pid || (IS.drag && IS.drag.pid === id))){ IS.pinch = null; if (IS.drag && IS.drag.pid === id) IS.drag = null; return; }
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
    if (IS.title){ if ((k === 'enter' || k === ' ') && down) titlePlay(false); return true; }
    if ($('adv-map')) return false;
    if (IS.ridePlay && IS.ridePlay.adv) return advKey(k, down, ev.repeat);
    if (IS.ridePlay && down && (k === 'arrowleft' || k === 'a' || k === 'arrowright' || k === 'd')) minePick(k === 'arrowleft' || k === 'a' ? 'L' : 'R');      /* on the mine cart: the arrow keys pick the way (and lean) */
    g = IS.g; two = IS.who.length > 1;
    if (k === ' ' || k === 'spacebar'){ if (down && !ev.repeat){ if (g.players[0].ctl.jump) g.players[0].ctl.jump2 = true; g.players[0].ctl.jump = true; } return true; }
    if (k === 'enter'){ if (down && !ev.repeat){ var pj = g.players[two ? 1 : 0]; if (pj.ctl.jump) pj.ctl.jump2 = true; pj.ctl.jump = true; } return true; }
    if (k === 'q' || k === 'e'){ if (down && !ev.repeat) g.players[0].ctl.side = k === 'q' ? -1 : 1; return true; }
    if (k === 'm'){ if (down && !ev.repeat){ if (IS.mapUI) mapClose(); else mapOpen(); } return true; }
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
    volcano: { name: 'Volcano', icon: '🌋', what: 'Dividing and sharing', how: 'Share it out! Win a star at every blue light. Then light the Star Tree!' },
    texas: { name: 'Texas', icon: '🤠', what: 'Dollars, big sums and Texas words', how: 'Howdy! Explore hot, dusty Texas: the BBQ market, the rodeo, the Alamo, big trucks and a city of skyscrapers. Find Tex at Ranch Square.' },
    spain: { name: 'España', icon: '🇪🇸', what: 'Spanish, euros and bigger sums', how: '¡Hola! Explore Spain: the beach, the market, the cathedral and the trains. Talk to Lola in the Plaza to learn Spanish.' }
  };
  var ISLE_ORDER = ['star', 'ice', 'jungle', 'volcano', 'texas'];
  /* Spain is hidden until it is unlocked with the secret key. The key works from Christmas Day; before that it opens
     Spain for this visit only, so a grown-up can look round it. Only a scrambled check of the key is kept here. */
  var SPAIN_KEY = '2frem3cur38', SPAIN_DAY = '2026-12-25';
  function spainOpen(){ return !!((V.worlds || {}).spain || V.spainPreview); }
  function isleOrder(){ return spainOpen() ? ISLE_ORDER.concat(['spain']) : ISLE_ORDER; }
  function spainKey(){
    var typed = window.prompt('Secret key?'), k;
    if (typed == null) return;
    k = String(typed).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (hash('spain|' + k) !== SPAIN_KEY){ toast('That isn’t the secret key.', 3000); return; }
    if (today() >= SPAIN_DAY){ V.worlds = V.worlds || {}; V.worlds.spain = true; savePrefs(); toast('🇪🇸 ¡Feliz Navidad! España is open!', 6000); }
    else { V.spainPreview = true; toast('🇪🇸 Grown-up preview of España (just for this visit).', 5000); }
    if (IS && IS.step === 'setup'){ IS.island = 'spain'; isleBuild(); }
  }
  var TABLES_LV = [[2, 5, 10], [3, 4, 2, 5], [6, 8, 3, 4], [7, 9, 6, 8], [11, 12, 7, 9]];
  var EFFIE_LV = { ice: [['c2', 'c10'], ['c5', 'dbl'], ['grp', 'dbl', 'c5'], ['grp', 'c2', 'c5', 'c10']], volcano: [['hlf'], ['shr'], ['hlf', 'shr'], ['shr', 'grp', 'hlf']] };
  var JWORDS = {
    effie: [['cat', 'dog', 'sun', 'pig', 'hat', 'bed', 'cup', 'fox', 'hen', 'bus', 'red', 'map'], ['ship', 'chip', 'frog', 'duck', 'fish', 'moon', 'star', 'tree', 'snow', 'king'], ['the', 'was', 'you', 'they', 'said', 'come', 'some', 'here', 'there', 'house']],
    harry: [['frog', 'snow', 'train', 'sleep', 'night', 'light', 'cake', 'boat'], ['jumper', 'winter', 'candle', 'rocket', 'garden', 'monkey'], ['floor', 'climb', 'great', 'could', 'water', 'people', 'pretty', 'money']]
  };
  function lvMax(island, kid){ return island === 'jungle' ? JWORDS[kid].length : (island === 'star' || esWorld(island)) ? 1 : kid === 'harry' ? TABLES_LV.length : EFFIE_LV[island].length; }
  function isleLvOf(kid, island){ var n = (V.isleLv || {})[kid + '|' + island] || 1; return Math.max(1, Math.min(lvMax(island, kid), n)); }
  function isleLevel(kid){
    var isl = (IS && IS.island) || 'star', lv = isleLvOf(kid, isl);
    if (esWorld(isl)) return kid === 'harry' ? { tables: [6, 7, 8, 9, 12], op: 'both', steps: [6, 7] } : { skills: ['dbl', 'grp', 'hlf'], steps: [2, 5, 10] };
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
    IS = { step: 'setup', who: FR ? [FR.band] : V.view === 'both' ? ['harry', 'effie'] : [KIDS[V.kid] ? V.kid : 'harry'] };
    $('isle').hidden = false;
    document.body.classList.add('lock');
    IS.island = V.isleLast || 'star'; if (!ISLANDS[IS.island] || (IS.island === 'spain' && !spainOpen()) || sheetLocked(IS.island, IS.who)) IS.island = 'star';
    if (titleWanted() && !/[?&]notitle/.test(location.search || '')){ IS.wantTitle = true; IS.free = false; isleStart(); return; }      /* the start-up screen, in the world itself */
    isleBuild();
  }
  function isleStop(){
    var x;
    if (IS && IS.g && IS.step === 'play') lobbyCast(IS.g.players.filter(function(q){ return q.local; }).map(function(q){ return q.id; }), '');
    if (IS && IS.net && IS.net.on){ liveCast('bye', { k: IS.g.players[0].id }); liveClose(); IS.net.on = false; }
    if (IS && IS.raf) window.cancelAnimationFrame(IS.raf);
    isleMusic(false); hdStop();
    if (IG){ try { x = IG.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {} IG = null; }
  }
  function isleClose(){
    var el = $('isle');
    isleStop();
    IS = null;
    el.hidden = true; el.textContent = ''; el._w = null;
    document.body.classList.remove('lock');
    if (FR){ friendHome(); return; }      /* a friend's iPad has no chart behind the island */
    render();
    setTimeout(autoBank, 250);
  }
  function isleStart(){
    var free = !!IS.free, who = IS.who, island = IS.island || 'star', root = $('isle'), opts = {}, two = who.length > 1, cv, bulbs = [], n, wantTitle = !!IS.wantTitle;
    who.forEach(function(k){ opts[k] = friendLevel(k, isleLevel(k)); });
    V.isleLast = island; ISLE.setIsland(island);
    IS = { step: 'play', island: island, who: who, g: ISLE.newGame(who, opts, Math.random), pal: islePal(), t: 0, last: 0, raf: 0, hold: false, camDt: 0, cam: null, px: 30, keys: {}, look: {}, men: {}, sink: {}, rise: {}, plat: [0, 0, 0], platText: null,
      net: { on: false, p: 0, h: -9, dirty: false }, streak: {}, trail: {}, wheelSpin: {}, chat: null, met: {}, lastPick: {}, askAt: {}, hinted: {}, hint: null, team: null, wiz: null, teach: {}, treats: [], treatN: 0, storm: null, nextStorm: 120, coinPop: [], saveAt: 0, book: null, hushed: false, chop: {}, dug: {}, shake: {}, typing: null, wheel: -1, press: null, frogs: isleFrogs(), frogN: 0, rode: 0, tricks: {}, hi5: [], music: 0, noteT: 0, mapT: 0, mapImg: null, prints: [], printT: {}, printSide: {}, sparkT: 0, fade: {}, treeA: 1, ddt: 0, api: { V: V, adv: { start: function(l, f){ advTitleOff(); return advStart(shopMe(), l, f); }, of: advOf, pick: advPick, hub: advHub, defs: ADV, kinds: ADVK, enter: advEnter, sec: advSec, paint: advPaint, off: function(){ advTitleOff(); } }, grow: { of: growOf, m: growM, task: growTask, count: growCount }, reach: rescueReach, aim: rescueAim, step: isleStep, draw: isleDraw, proj: isleProj, isle: ISLE, fit: function(){ isleBarFit(); }, hd: function(){ return HD; }, prims: function(){ return IB; }, models: function(){ return HDM; }, light: function(n){ if (HD){ hdLook(); hdLight(n); } }, warp: function(id){ isleWarp(id); }, ask: function(k, a){ var p0 = IS.g.players[0]; return k === 'chat' ? chatQ(p0, a) : k === 'word' ? wordQ(p0) : k === 'words' ? wordsQ(p0) : k === 'zone' ? zoneQ(a, p0) : k === 'zoo' ? zooQ(a, zooPens()[a === 'build' ? 0 : rint(0, 29)], p0) : k === 'year' ? yearOf(p0) : null; } }, parts: [], fly: [], balls: [], lights: [], bulbs: bulbs, cheer: {}, land: {}, miss: {}, said: {}, aim: {}, toastT: 0, padT: 0, padSay: 0, bridgeT: 0, topOn: 0, fire: 0, fired: false, nextFire: 0, endAt: 0,
      pad: who.map(function(){ return { pid: null, mx: 0, mz: 0, ox: 0, oy: 0, R: 50 }; }), q: { scale: 2, sh: true, acc: 0, n: 0 } };
    who.forEach(function(k){ IS.look[k] = isleLook(k); });
    IS.free = free; IS.okKey = ''; IS.inv = {};
    if (FR){ IS.g.players[0].id = FR.id; IS.look[FR.id] = friendIsleLook(); }      /* a friend plays under their own name */
    roomsInit();
    wizInit(); teachInit(); petsInit(); IS.g.icy = !!IS.pal.snow; IS.qq = null; ES_LIVE = null; spainWords(esWorld(island)); if (esWorld(island)) spainInit(); IS.ticket = {}; IS.missOpen = false;
    /* where the lights sit on the Star Tree: along the front and round the sides of each layer */
    [[5, 1.35, 6], [3.9, 2.65, 4], [2.8, 3.95, 3], [1.7, 5.25, 2]].forEach(function(t){ for (n = 0; n < t[2]; n++) bulbs.push([(n + 0.5) / t[2] * t[0] - t[0] / 2, t[1], t[0] / 2 + 0.12]); });
    root.textContent = '';
    cv = h('canvas', { id: 'isle-cv', role: 'img', 'aria-label': ISLANDS[island].name });
    add(root, [cv, h('div', { class: 'iflash', id: 'isle-flash', 'aria-hidden': 'true' }), (IS.pal.snow || island === 'volcano') ? h('div', { class: 'isnow', 'data-island': island, 'aria-hidden': 'true' }, Array.apply(null, Array(36)).map(function(_, n){ var r = ISLE.lcg(n + 7); return h('i', { style: { left: (r() * 100).toFixed(1) + '%', animationDuration: (5 + r() * 6).toFixed(1) + 's', animationDelay: (-r() * 10).toFixed(1) + 's', width: (4 + r() * 6).toFixed(0) + 'px', height: (4 + r() * 6).toFixed(0) + 'px', opacity: (0.55 + r() * 0.45).toFixed(2) } }); })) : null, h('div', { class: 'ihud', id: 'isle-hud', 'data-two': two ? '1' : '0' },
      h('div', { class: 'itags', id: 'isle-tags', 'aria-hidden': 'true' }, who.map(function(k, i){ return h('span', { class: 'itag', id: 'isle-tag' + i, 'data-kid': k }, h('i'), whoName(k), h('b', { class: 'ilv', id: 'isle-lv' + i, text: '⭐' + lvOf(xpOf(k)) })); })),
      h('div', { class: 'itags', id: 'isle-coins', 'aria-hidden': 'true' }),
      h('div', { class: 'itop' },
        h('button', { class: 'ibtn', type: 'button', id: 'isle-x', 'data-act': 'isle-quit', 'aria-label': 'Stop the game', text: '×' }),
        h('div', { class: 'istars', id: 'isle-stars', role: 'status' }), shopBtnDom(),
        h('div', { class: 'izoom' }, h('button', { class: 'ibtn sm', type: 'button', id: 'isle-zin', 'data-act': 'isle-zoom', 'data-v': 'in', 'aria-label': 'Zoom in', text: '＋' }), h('button', { class: 'ibtn sm', type: 'button', id: 'isle-zout', 'data-act': 'isle-zoom', 'data-v': 'out', 'aria-label': 'Zoom out', text: '－' })),
        h('button', { class: 'ibtn', type: 'button', id: 'isle-sound', 'data-act': 'isle-sound', 'aria-label': 'Sound', 'aria-pressed': String(!!V.sound) }, icon('say'))),
      who.map(function(k, i){ return h('div', { class: 'iq', id: 'isle-q' + i, 'data-kid': k, 'data-side': two ? (i ? 'r' : 'l') : 'c' }); }),
      h('p', { class: 'itoast', id: 'isle-toast', role: 'status', hidden: true }),
      h('canvas', { class: 'imap', id: 'isle-map', width: NEW3D ? 136 : 132, height: 136, role: 'button', 'data-act': 'map-open', 'aria-label': 'Open the map' }),
      h('div', { class: 'itags', id: 'isle-ntags', 'aria-hidden': 'true' }, NPC_NAMES.map(function(L2, i){ return h('span', { class: 'itag ntag', id: 'isle-ntag' + i, style: { opacity: '0' } }, L2.icon + ' ' + L2.name); })),
      h('div', { class: 'itags', id: 'isle-emos', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4, 5].map(function(k, i){ return h('span', { class: 'iemo', id: 'isle-emo' + i, hidden: true }); })),
      h('div', { class: 'iwheel', id: 'isle-wheel', role: 'group', 'aria-label': 'Do something', hidden: true }, EMOTES.map(function(e, i){ var a = i / EMOTES.length * 6.2832 - Math.PI / 2; return h('button', { type: 'button', class: 'iwb', id: 'isle-emo-b' + i, 'data-act': 'isle-emo', 'data-v': e[0], 'data-slot': '0', style: { transform: 'translate(' + Math.round(Math.cos(a) * 108) + 'px,' + Math.round(Math.sin(a) * 108) + 'px)' } }, h('span', { text: e[1] }), h('small', { text: e[2] })); })),
      h('div', { class: 'itags', id: 'isle-saids', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4, 5].map(function(k, i){ return h('span', { class: 'isaid', id: 'isle-said' + i, hidden: true }); }), NPC_NAMES.map(function(x, i){ return h('span', { class: 'isaid', id: 'isle-nsay' + i, hidden: true }); })),
      h('button', { class: 'imiss', type: 'button', id: 'isle-miss', 'data-act': 'isle-chat', 'data-slot': '0', 'data-v': 'missions', text: '🎯 Missions' }),
      h('div', { class: 'imisslist', id: 'isle-misslist', hidden: true }),
      qLevelBtn(), shopHudDom(),
      h('div', { class: 'iqq', id: 'isle-qq', role: 'group', 'aria-label': 'Quick question', hidden: true }),
      h('div', { class: 'ibub', id: 'isle-bub', role: 'group', 'aria-label': 'Talk', hidden: true }),
      h('div', { class: 'itaps', id: 'isle-taps' }),
      h('div', { class: 'imeet', id: 'isle-meet', role: 'group', 'aria-label': 'Say hello', hidden: true }),
      who.map(function(k, i){
        var side = two ? (i ? 'r' : 'l') : 'l';
        return [h('div', { class: 'istick', id: 'isle-stick' + i, 'data-kid': k, 'data-side': side, 'data-float': two ? null : '1', 'aria-hidden': 'true' }, h('i', { id: 'isle-knob' + i })),
          h('button', { class: 'ijump', type: 'button', id: 'isle-jump' + i, 'data-kid': k, 'data-slot': i, 'data-side': two ? side : 'r', 'data-two': two ? '1' : '0', 'aria-label': whoName(k) + ': jump' }, h('span', { 'aria-hidden': 'true', text: 'Jump' })),
          two ? null : h('button', { class: 'imove', type: 'button', id: 'isle-roll' + i, 'data-slot': i, 'data-move': 'roll', 'aria-label': 'Roll. Swipe across it to side step' }, h('span', { 'aria-hidden': 'true', text: '🌀' }), h('small', { text: 'Roll' })),
          two ? null : h('button', { class: 'imove', type: 'button', id: 'isle-sup' + i, 'data-slot': i, 'data-move': 'sup', 'aria-label': 'Super jump' }, h('span', { 'aria-hidden': 'true', text: '⚡' }), h('small', { text: 'Super' })),
          two ? null : h('button', { class: 'imove', type: 'button', id: 'isle-roar' + i, 'data-slot': i, 'data-move': 'roar', 'aria-label': 'Roar' }, h('span', { 'aria-hidden': 'true', text: '📣' }), h('small', { text: 'Roar' }))];
      }))]);
    IG = isleGL(cv);
    if (!IG){ isleClose(); toast('This screen cannot show Star Island. Try a newer iPad or browser.'); return; }
    root._w = IS;
    IS.net.on = !!(API && liveKey() && who.length === 1 && liveOpen(isleHear));       /* in the app, one child on this iPad: look for the other iPad */
    isleHud(); missPaint(); shopActs(); mapActs(); shopHud();
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if (IS && IS.step === 'play') isleBarFit(); }); } catch (e) {}      /* the game's own lettering can arrive a moment late: measure the bar again when it has */
    root.classList.remove('titled', 'loading', 'leaving', 'picking', 'shopping'); if (wantTitle) titleBegin();
    isleDraw();
    hdTry();
    IS.raf = window.requestAnimationFrame(isleLoop);
    isleMusic(true);
  }
  /* The game is over, or they chose to stop: every child with a star gets a code, like any other game. */
  function isleFinish(){
    var g = IS.g, dom = new Date().getDate(), res = [];
    isleStop();
    g.players.forEach(function(p){
      var r = { kid: p.kid, id: p.id, stars: p.stars, right: p.right, answered: p.answered, gems: p.gems, code: '' };
      if (p.local && p.stars > 0 && !FR){ r.code = freshCode(ISLE.code(p.kid, p.stars, p.answered, p.right, dom, g.players.length > 1)); V.waiting.push({ code: r.code, kid: p.kid, at: Date.now() }); }
      res.push(r);
    });
    V.waiting = V.waiting.slice(-12);
    var isl = IS.island || 'star', ups = [], banked = FR ? [] : bankCoins();
    if (g.lit && isl !== 'star'){ V.isleLv = V.isleLv || {}; g.players.forEach(function(p){ var key = p.kid + '|' + isl, was = isleLvOf(p.kid, isl); if (p.local && was < lvMax(isl, p.kid)){ V.isleLv[key] = was + 1; ups.push(nameOf(p) + ' is now on Level ' + (was + 1)); } }); }
    savePrefs();
    IS = { step: 'done', island: isl, banked: banked, ups: ups, who: IS.who, res: res, lit: g.lit, got: g.got, need: g.need, gems: g.gemN };
    isleBuild();
    if (res.some(function(r){ return r.code; })){ burst(160); jingle(true); }
  }
  /* ---------- the sheet gate: the other islands open each day once that day's sheet is printed, done, photographed and checked by a grown-up ---------- */
  function sheetToday(kid){
    var pv = planView(kid, entriesFor(STATE, kid), Date.now()), i = pv.cur >= 0 ? pv.cur : pv.before ? 0 : pv.weeks.length - 1, w = pv.weeks[i],
      m = w.missions.filter(function(x){ return x.kind === 'sheet' && !x.done && /^(H|E)[1-5]$/.test(String(x.v)); })[0];
    return m ? String(m.v) : (kid === 'harry' ? 'HW' : 'EW') + Math.min(6, w.n);
  }
  function sheetOk(kid){ var o = (V.sheetOk || {})[kid]; return !!o && o.day === today(); }
  function sheetLocked(island, who){ return !FR && island !== 'star' && !(island === 'spain' && V.spainPreview) && who.some(function(k){ return !sheetOk(k); }); }
  function sheetGate(){
    var who = IS.who.filter(function(k){ return !sheetOk(k); });
    return h('div', { class: 'igate', id: 'isle-gate' },
      h('p', { class: 'gh', text: '🔒 ' + ISLANDS[IS.island].name + ' opens when today’s sheet is done' }),
      h('p', { class: 'gs', text: '1. Print it  2. Do it  3. Take a photo  4. Show a grown-up. Star Island is always open.' }),
      who.map(function(k){
        var id = sheetToday(k), ph = (V.sheetPhoto || {})[k], have = ph && ph.day === today();
        return h('div', { class: 'grow', id: 'isle-gate-' + k },
          h('b', { text: whoName(k) + ' · sheet ' + id }),
          h('div', { class: 'gbtns' },
            h('button', { type: 'button', class: 'gbtn', id: 'isle-gate-print-' + k, 'data-act': 'print', 'data-v': id, text: '🖨 Print ' + id }),
            h('label', { class: 'gbtn', id: 'isle-gate-snap-' + k }, have ? '📷 Take it again' : '📷 Photo of my sheet', h('input', { type: 'file', accept: 'image/*', capture: 'environment', id: 'isle-photo-' + k, 'data-k': k, class: 'gfile' })),
            h('button', { type: 'button', class: 'gbtn go', id: 'isle-gate-ask-' + k, 'data-act': 'sheet-ask', 'data-k': k, 'data-v': id, disabled: !have, text: '✋ Ask a grown-up' })),
          have ? h('img', { class: 'gimg', id: 'isle-gate-img-' + k, src: ph.img, alt: 'Photo of ' + whoName(k) + '’s sheet' }) : null);
      }));
  }
  /* The photo stays on this iPad, made small, and is only kept for today. */
  function sheetPhotoIn(k, file){
    var rd = new FileReader();
    rd.onload = function(){
      var im = new Image();
      im.onload = function(){
        var sc = Math.min(1, 640 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        V.sheetPhoto = V.sheetPhoto || {}; V.sheetPhoto[k] = { day: today(), id: sheetToday(k), img: c.toDataURL('image/jpeg', 0.75) };
        if (IS && IS.step === 'setup') isleBuild();
        toast('Photo taken! Now show a grown-up.', 3000);
      };
      im.src = rd.result;
    };
    rd.readAsDataURL(file);
  }
  function isleBuild(){
    var root = $('isle'), how, any;
    IS.island = IS.island || V.isleLast || 'star'; if (!ISLANDS[IS.island] || (IS.island === 'spain' && !spainOpen())) IS.island = 'star'; how = ISLANDS[IS.island].how;
    root.textContent = ''; root._w = IS;
    if (IS.step === 'setup'){
      add(root, h('div', { class: 'icard', id: 'isle-setup' },
        h('div', { class: 'ihero', 'data-island': IS.island }, h('h2', { id: 'isle-title', text: ISLANDS[IS.island].name }), h('p', { id: 'isle-how', text: ADV_ON ? 'Follow the trail. Beat all ten baddies!' : ISLANDS[IS.island].how }), hear('isle-hear', 4, ADV_ON ? 'Follow the trail. Beat all ten baddies!' : ISLANDS[IS.island].how)),
        h('div', { class: 'ibody' },
          lobbyBox(),
          API ? lbBox() : null,
          ADV_ON ? null : h('p', { class: 'ilab', text: 'Which island?' }),
          ADV_ON ? null : h('div', { class: 'iisles', role: 'group', 'aria-label': 'Which island' }, isleOrder().map(function(id){
            var I = ISLANDS[id];
            return h('button', { type: 'button', class: 'iisle', id: 'isle-pick-' + id, 'data-act': 'isle-pick', 'data-v': id, 'data-island': id, 'aria-pressed': String(IS.island === id) },
              h('span', { class: 'iic', 'aria-hidden': 'true', text: I.icon }), h('b', { text: I.name }), h('small', { text: I.what }),
              id === 'star' ? null : h('small', { class: 'ilv', id: 'isle-lv-' + id, text: IS.who.map(function(k){ return (IS.who.length > 1 ? whoName(k) + ' ' : '') + 'Level ' + isleLvOf(k, id); }).join(' · ') }));
          })),
          sheetLocked(IS.island, IS.who) ? sheetGate() : null,
          FR ? friendSetupBits() : null,
          FR ? null : h('p', { class: 'ilab', text: 'Who is playing?' }),
          FR ? null : h('div', { class: 'iwho', role: 'group', 'aria-label': 'Who is playing' }, [['harry'], ['effie'], ['harry', 'effie']].map(function(w){
            return h('button', { type: 'button', id: 'isle-who-' + (w.length > 1 ? 'both' : w[0]), 'data-act': 'isle-who', 'data-v': w.join(','), 'aria-pressed': String(w.join(',') === IS.who.join(',')) },
              h('span', { class: 'idolls', 'aria-hidden': 'true' }, w.map(function(k){ return dollEl(k, 'sm'); })), w.length > 1 ? 'Both' : whoName(w[0]));
          })),
          NEW3D ? (FR ? [FR.id] : IS.who).map(function(k){
            var cur = heroOf(k);
            return [h('p', { class: 'ilab', text: (IS.who.length > 1 ? whoName(k) + '’s hero' : 'Pick your hero') }),
              h('div', { class: 'iskins', role: 'group', 'aria-label': 'Pick your hero' }, HEROES.map(function(q){
                return h('button', { type: 'button', class: 'iskin', id: 'isle-hero-' + k + '-' + q[0], 'data-act': 'isle-hero', 'data-k': k, 'data-v': q[0], 'aria-pressed': String(cur === q[0]) }, h('span', { text: q[1] }), h('small', { text: q[2] })); }))];
          }) : null,
          (FR || NEW3D) ? null : IS.who.map(function(k){
            var cur = (V.isleSkin || {})[k] || '';
            return [h('p', { class: 'ilab', text: (IS.who.length > 1 ? whoName(k) + ' plays as' : 'Play as') }),
              h('div', { class: 'iskins', role: 'group', 'aria-label': whoName(k) + ' plays as' },
                h('button', { type: 'button', class: 'iskin', id: 'isle-skin-' + k + '-me', 'data-act': 'isle-skin', 'data-k': k, 'data-v': '', 'aria-pressed': String(!cur) }, h('span', { text: k === 'harry' ? '🦌' : '🧚' }), h('small', { text: k === 'harry' ? 'Rocket' : 'Twinkle' })),
                ANIMAL_ORDER.map(function(id){ return h('button', { type: 'button', class: 'iskin', id: 'isle-skin-' + k + '-' + id, 'data-act': 'isle-skin', 'data-k': k, 'data-v': id, 'aria-pressed': String(cur === id) }, h('span', { text: ANIMALS[id].icon }), h('small', { text: ANIMALS[id].name })); }))];
          }),
          (API && liveKey() && !FR) ? h('p', { class: 'ilab2', id: 'isle-two-ipads', text: 'Two iPads? Each pick your own name and tap Go. You will see each other on the island.' }) : null,
          ADV_ON ? null : h('ul', { class: 'ihow' }, h('li', { text: 'Push the round stick to walk.' }), h('li', { text: 'Tap Jump to jump. Tap it again in the air to flip!' }), h('li', { text: '⚡ is a super jump. 🌀 rolls. Swipe across 🌀 to side step.' }), h('li', { text: 'Find the friends from the league and say hello.' }), h('li', { text: 'Hold your character to shout, wave or whistle. Ride the bikes and scooters!' }), h('li', { text: 'Can you find all the red-eyed tree frogs? 🐸' })),
          h('div', { class: 'irow' }, h('button', { class: 'ibig ghost', type: 'button', id: 'isle-back', 'data-act': 'isle-close', text: 'Back' }), h('button', { class: 'ikey', type: 'button', id: 'isle-key', 'data-act': 'isle-key', 'aria-label': 'Secret key', text: '🔑' }), sheetLocked(IS.island, IS.who) ? h('button', { class: 'ibig', type: 'button', id: 'isle-go-star', 'data-act': 'isle-pick', 'data-v': 'star', text: '🏝️ Star Island' }) : [ADV_ON ? null : h('button', { class: 'ibig free', type: 'button', id: 'isle-go-free', 'data-act': 'isle-go', 'data-v': 'free', text: '🏃 Free play' }), h('button', { class: 'ibig', type: 'button', id: 'isle-go', 'data-act': 'isle-go', text: ADV_ON ? '▶ Play' : '⭐ Star hunt' })]))));
      IS.who.forEach(function(k){ var inp = $('isle-photo-' + k); if (inp) inp.addEventListener('change', function(){ if (inp.files && inp.files[0]) sheetPhotoIn(k, inp.files[0]); }); });
      return;
    }
    any = IS.res.some(function(r){ return r.code; });
    add(root, h('div', { class: 'icard', id: 'isle-end' },
      h('div', { class: 'ihero' }, h('h2', { id: 'isle-title', text: IS.lit ? 'You lit the Star Tree!' : 'Well played!' }),
        (IS.banked && IS.banked.length) ? h('p', { class: 'ilvup', id: 'isle-coins-banked', text: '🪙 ' + IS.banked.join('. ') + (V.writer ? ' — added to the chart!' : '') }) : null,
        (IS.ups && IS.ups.length) ? h('p', { class: 'ilvup', id: 'isle-lvup', text: '⬆️ ' + IS.ups.join('. ') + ' on ' + ISLANDS[IS.island].name + '!' }) : null,
        h('p', { class: 'ifig', id: 'isle-total' }, h('b', { text: IS.got }), ' of ' + IS.need + ' stars'), h('p', { id: 'isle-gemline', text: IS.gems + ' of ' + ISLE.GEMS.length + ' gems found' })),
      h('div', { class: 'ibody' },
        IS.res.map(function(r){
          var worth = r.code ? gameWorth(r.kid, r.code) : 0;
          return h('div', { class: 'ires', id: 'isle-res-' + r.kid, 'data-kid': r.kid },
            h('b', { text: nameOf(r) + ': ' + r.stars + (r.stars === 1 ? ' star' : ' stars') }),
            h('span', { text: r.answered ? r.right + ' out of ' + r.answered + ' right first time' : 'No stars yet. Have another go!' }),
            r.code ? h('span', { class: 'iworth', id: 'isle-worth-' + r.kid, text: worth ? 'Worth ' + pts(worth) : 'Counts for stickers. 3 games have won points today.' }) : null,
            (r.code && !V.writer) ? h('span', { class: 'codebig', id: 'isle-code-' + r.kid, text: fmtCode(r.code) }) : null);
        }),
        any ? h('p', { class: 'ilab', id: 'isle-end-how', text: V.writer ? 'Tap Finish to save the points.' : 'Show a grown-up the code to get the points.' }) : null,
        h('div', { class: 'irow' }, h('button', { class: 'ibig ghost', type: 'button', id: 'isle-done', 'data-act': 'isle-close', text: 'Finish' }), h('button', { class: 'ibig', type: 'button', id: 'isle-more', 'data-act': 'isle-new', text: 'Play again' })))));
  }
