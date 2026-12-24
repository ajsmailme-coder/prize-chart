  /* ================= España: drawing the hidden Spain world =================
     Buildings and anything that never moves are baked into the land once (spainMeshPart). Everything that moves
     (cars, bikes, the train, people on the beach and in the town, birds and animals) is in ES_LIVE and drawn each frame
     near the camera only. Colours come from the warm Spanish palette. */
  var ES_COL = {
    white: [0.98, 0.97, 0.93], terra: [0.82, 0.42, 0.26], terra2: [0.74, 0.34, 0.2], ochre: [0.9, 0.72, 0.42], sand: [0.98, 0.88, 0.62], blue: [0.16, 0.42, 0.82],
    green: [0.2, 0.5, 0.26], road: [0.32, 0.33, 0.36], line: [0.96, 0.96, 0.92], rail: [0.55, 0.52, 0.5], sleeper: [0.42, 0.3, 0.2], stone: [0.86, 0.8, 0.68],
    red: [0.82, 0.1, 0.14], yellow: [1, 0.78, 0.1], dark: [0.12, 0.1, 0.14], glass: [0.55, 0.75, 0.92], wood: [0.55, 0.38, 0.22], pink: [1, 0.55, 0.65]
  };
  var SKINS = [[0.98, 0.84, 0.72], [0.9, 0.7, 0.55], [0.76, 0.55, 0.4], [0.55, 0.38, 0.26], [0.99, 0.88, 0.8]];
  var SHIRTS = [[0.9, 0.2, 0.25], [0.16, 0.42, 0.82], [1, 0.78, 0.1], [0.2, 0.62, 0.42], [0.96, 0.96, 0.96], [0.62, 0.36, 0.82], [1, 0.5, 0.2], [0.1, 0.65, 0.75]];
  var HAIRS = [[0.12, 0.08, 0.06], [0.35, 0.2, 0.1], [0.75, 0.55, 0.25], [0.9, 0.85, 0.75], [0.5, 0.3, 0.15]];
  function spainPal(b){
    if (IS && IS.island === 'texas') return texasPal(b);
    b.snow = false; b.top = [0.66, 0.74, 0.38]; b.hill = [0.72, 0.62, 0.42]; b.shore = ES_COL.sand; b.pine = [0.22, 0.5, 0.24]; b.cap = [0.98, 0.98, 1];
    b.sea = [0.08, 0.52, 0.78]; b.rock = [0.74, 0.64, 0.52]; b.path = [0.9, 0.84, 0.7]; b.square = [0.92, 0.85, 0.7];
    if (b.fog) b.fog = [0.86, 0.9, 0.96];
    return b;
  }
  /* The colour of a square of ground in Spain, or null for the normal colour. */
  function spainCellColour(cx, cz, h){
    if (ISLE.onRoad(cx, cz, 0) && h >= 0.9) return ES_COL.road;
    if (ISLE.onRail(cx, cz, 0.6) && h >= 0.9) return [0.6, 0.56, 0.5];
    if (h >= 5.5) return [0.96, 0.97, 1];                                  /* snow on the top of the Sierra */
    if (h >= 4) return [0.62, 0.56, 0.5];
    if (Math.abs(cx - ISLE.ES.pitch.x) < ISLE.ES.pitch.w / 2 && Math.abs(cz - ISLE.ES.pitch.z) < ISLE.ES.pitch.d / 2 && h >= 0.9) return (Math.floor((cx - ISLE.ES.pitch.x) / 2) & 1) ? [0.3, 0.66, 0.3] : [0.34, 0.72, 0.34];
    if (Math.abs(cz - (ISLE.ES.beachZ - 1.4)) < 1.6 && h >= 0.9 && Math.abs(cx) < 100) return [0.92, 0.84, 0.72];          /* the promenade */
    return null;
  }
  /* Spain's own trees: 9 olive, 10 orange, 11 umbrella pine. Palms and cypresses use the usual kinds. */
  function spainTreeKind(o){ return o.k === 'cactus' ? 12 : o.k === 'mesq' ? 13 : o.k === 'palm' ? 6 : o.k === 'cypress' ? 1 : o.k === 'olive' ? 9 : o.k === 'orange' ? 10 : o.k === 'pinyon' ? 11 : 2; }
  function spainTree(E, kind, x, y, z, s, alpha){
    var trunk = [0.45, 0.32, 0.22], k;
    if (kind >= 12){ texasTree(E, kind, x, y, z, s, alpha); return; }
    if (kind === 9){ E('cyl', x, y + 0.7 * s, z, 0.4 * s, 1.4 * s, 0.4 * s, 0, [0.5, 0.42, 0.34], null, 0.15, alpha); E('sph', x, y + 2 * s, z, 2.6 * s, 1.5 * s, 2.4 * s, 0, [0.52, 0.6, 0.42], null, 0, alpha); E('sph', x + 0.7 * s, y + 2.4 * s, z + 0.3 * s, 1.5 * s, 1 * s, 1.5 * s, 0, [0.6, 0.68, 0.5], null, 0, alpha); }
    else if (kind === 10){ E('cyl', x, y + 0.6 * s, z, 0.3 * s, 1.2 * s, 0.3 * s, 0, trunk, null, 0, alpha); E('sph', x, y + 2 * s, z, 2.2 * s, 2 * s, 2.2 * s, 0, [0.16, 0.5, 0.2], null, 0, alpha);
      for (k = 0; k < 7; k++) E('sph', x + Math.cos(k * 0.9) * 0.95 * s, y + (1.7 + (k % 3) * 0.35) * s, z + Math.sin(k * 0.9) * 0.95 * s, 0.26 * s, 0.26 * s, 0.26 * s, 0, [1, 0.56, 0.08], null, 0, alpha); }
    else { E('cyl', x, y + 1.6 * s, z, 0.35 * s, 3.2 * s, 0.35 * s, 0, trunk, null, 0.1, alpha); E('sph', x, y + 3.6 * s, z, 3.6 * s, 1.1 * s, 3.6 * s, 0, [0.2, 0.42, 0.22], null, 0, alpha); E('sph', x + 0.8 * s, y + 3.9 * s, z - 0.4 * s, 2 * s, 0.8 * s, 2 * s, 0, [0.26, 0.5, 0.26], null, 0, alpha); }
  }
  /* A white house with a terracotta roof, blue shutters and flowers on the balcony. Four kinds. Facing +z. */
  function whouse(E, k, x, y, z){
    var W = ES_COL.white, R = k % 2 ? ES_COL.terra : ES_COL.terra2, sh = [ES_COL.blue, [0.15, 0.55, 0.45], [0.9, 0.55, 0.15], ES_COL.blue][k], tall = k === 2 ? 2 : 1, i;
    E('box', x, y + 1.4 * tall, z, 4, 2.8 * tall, 3.4, 0, W);
    E('box', x, y + 2.8 * tall + 0.25, z, 4.4, 0.5, 3.8, 0, R); E('box', x, y + 2.8 * tall + 0.6, z, 3.4, 0.4, 2.8, 0, R);
    E('box', x - 0.8, y + 0.8, z + 1.72, 0.9, 1.6, 0.08, 0, ES_COL.wood);
    for (i = 0; i < tall; i++){ E('box', x + 0.9, y + 1.6 + i * 2.8, z + 1.72, 0.8, 0.8, 0.06, 0, [0.2, 0.25, 0.35]); E('box', x + 0.35, y + 1.6 + i * 2.8, z + 1.74, 0.25, 0.85, 0.06, 0, sh); E('box', x + 1.45, y + 1.6 + i * 2.8, z + 1.74, 0.25, 0.85, 0.06, 0, sh); E('box', x + 0.9, y + 1.12 + i * 2.8, z + 1.9, 1.3, 0.18, 0.4, 0, [0.95, 0.3, 0.45]); }
    if (k === 3){ E('box', x, y + 3.6, z, 1.2, 1.2, 1.2, 0, W); E('cone', x, y + 4.5, z, 1.2, 0.7, 1.2, 0, R); }
  }
  /* Every Spanish building and thing that never moves, baked into the land. o is the decor item, y its ground height. */
  function spainMeshPart(E, box, o, y, P){
    var i, k, a, x = o.x, z = o.z, c;
    if (txOn() && texasMeshPart(E, box, o, y)) return true;
    if (o.t === 'whouse'){ whouse(E, o.k || 0, x, y, z); return true; }
    if (o.t === 'fountain'){ var s = o.s || 1; E('cyl', x, y + 0.3 * s, z, 3.4 * s, 0.6 * s, 3.4 * s, 0, ES_COL.stone); E('cyl', x, y + 0.62 * s, z, 2.9 * s, 0.06, 2.9 * s, 0, [0.3, 0.6, 0.9]); E('cyl', x, y + 1.2 * s, z, 0.4 * s, 1.4 * s, 0.4 * s, 0, ES_COL.stone); E('cyl', x, y + 1.9 * s, z, 1.4 * s, 0.25 * s, 1.4 * s, 0, ES_COL.stone); E('sph', x, y + 2.25 * s, z, 0.5 * s, 0.5 * s, 0.5 * s, 0, [0.6, 0.85, 1]); return true; }
    if (o.t === 'bench'){ E('box', x, y + 0.45, z, 2, 0.12, 0.6, 0, ES_COL.wood); E('box', x, y + 0.8, z + 0.28, 2, 0.5, 0.1, 0, ES_COL.wood); E('box', x - 0.8, y + 0.22, z, 0.12, 0.45, 0.5, 0, ES_COL.dark); E('box', x + 0.8, y + 0.22, z, 0.12, 0.45, 0.5, 0, ES_COL.dark); return true; }
    if (o.t === 'stage'){
      E('box', x, y + 0.3, z, 10, 0.6, 5, 0, ES_COL.wood); E('box', x, y + 0.62, z, 9.6, 0.04, 4.6, 0, [0.62, 0.42, 0.26]);
      E('box', x - 4.8, y + 2.4, z - 2.3, 0.3, 4.8, 0.3, 0, ES_COL.red); E('box', x + 4.8, y + 2.4, z - 2.3, 0.3, 4.8, 0.3, 0, ES_COL.red); E('box', x, y + 4.7, z - 2.3, 10, 0.5, 0.4, 0, ES_COL.red);
      E('box', x, y + 2.6, z - 2.45, 9.4, 4, 0.1, 0, [0.55, 0.08, 0.12]);
      for (i = 0; i < 9; i++) E('box', x - 4.4 + i * 1.1, y + 4.95, z - 2.1, 0.7, 0.35, 0.06, 0, i % 2 ? ES_COL.yellow : ES_COL.red);
      return true;
    }
    if (o.t === 'station'){
      /* the building faces the road; behind it a covered platform runs along the railway */
      var bz = z + 2.5;
      E('box', x, y + 3, bz, 18, 6, 4, 0, ES_COL.ochre); E('box', x, y + 6.3, bz, 18.8, 0.6, 4.6, 0, ES_COL.terra2);
      for (i = 0; i < 6; i++) E('box', x - 7.5 + i * 3, y + 2.4, bz + 2.02, 1.6, 2.6, 0.06, 0, [0.3, 0.4, 0.55]);
      E('box', x, y + 1.3, bz + 2.03, 2.4, 2.6, 0.08, 0, ES_COL.wood); E('box', x, y + 3.4, bz + 2.05, 5, 0.7, 0.08, 0, ES_COL.white); E('box', x, y + 3.4, bz + 2.1, 4.2, 0.35, 0.04, 0, ES_COL.red);
      E('box', x, y + 7.6, bz, 2.4, 2, 2.4, 0, ES_COL.ochre); E('cyl', x, y + 7.8, bz + 1.25, 0.9, 0.9, 0.1, 0, ES_COL.white); E('box', x, y + 7.95, bz + 1.32, 0.06, 0.6, 0.04, 0, ES_COL.dark); E('box', x + 0.2, y + 7.8, bz + 1.32, 0.4, 0.06, 0.04, 0, ES_COL.dark); E('cone', x, y + 9.2, bz, 2, 1.2, 2, 0, ES_COL.terra2);
      E('box', x, y + 0.25, z - 5, 24, 0.5, 2.6, 0, [0.82, 0.8, 0.76]); E('box', x, y + 0.52, z - 6.2, 24, 0.04, 0.2, 0, ES_COL.yellow);
      E('box', x, y + 0.04, z - 2, 18, 0.06, 4, 0, [0.85, 0.8, 0.72]);
      for (i = 0; i < 5; i++){ E('box', x - 10 + i * 5, y + 2.2, z - 4.2, 0.2, 3.4, 0.2, 0, [0.4, 0.4, 0.45]); } E('box', x, y + 3.95, z - 5, 24.4, 0.16, 3.4, 0, [0.7, 0.2, 0.25]);
      E('box', x - 6, y + 2.6, z - 4.2, 1.8, 0.9, 0.2, 0, ES_COL.dark); E('box', x - 6, y + 2.62, z - 4.32, 1.6, 0.7, 0.04, 0, [1, 0.6, 0.1]);
      for (i = 0; i < 3; i++) E('box', x + 2 + i * 4, y + 0.95, z - 4.4, 1.8, 0.1, 0.5, 0, ES_COL.wood);
      return true;
    }
    if (o.t === 'tunnel'){
      E('box', x, y + 3, z - 3, 4, 6, 2, 0, [0.62, 0.55, 0.48]); E('box', x, y + 3, z + 3, 4, 6, 2, 0, [0.62, 0.55, 0.48]); E('box', x, y + 5.5, z, 4, 1, 4, 0, [0.62, 0.55, 0.48]);
      E('box', x + (x < 0 ? -1.9 : 1.9), y + 2.5, z, 0.2, 5, 4, 0, [0.08, 0.07, 0.07]); E('rock', x + (x < 0 ? -3 : 3), y + 3, z, 6, 6.5, 9, 0.3, [0.6, 0.54, 0.46]);
      return true;
    }
    if (o.t === 'cathedral'){
      /* a great cathedral with tall spires, a tribute to the one in Barcelona */
      c = [0.84, 0.76, 0.6];
      E('box', x, y + 5, z, 14, 10, 8, 0, c); E('box', x, y + 10.5, z, 12, 1, 7, 0, [0.78, 0.7, 0.55]);
      E('box', x, y + 3, z + 4.05, 5, 6, 0.2, 0, [0.7, 0.62, 0.48]); E('cone', x, y + 7.2, z + 4.1, 3, 2.6, 0.4, 0, [0.7, 0.62, 0.48]);
      E('cyl', x, y + 6, z + 4.12, 1.6, 1.6, 0.06, 0, [0.95, 0.5, 0.25]); for (i = 0; i < 6; i++) E('box', x, y + 6, z + 4.15, 1.5, 0.1, 0.04, i * 0.52, [0.3, 0.55, 0.9]);
      [[-5.5, 4, 18], [-2, 4, 21], [2, 4, 21], [5.5, 4, 18], [-4, -3, 16], [4, -3, 16], [0, -1, 26]].forEach(function(q){
        var sx2 = x + q[0], sz2 = z + q[1], hh = q[2];
        E('cyl', sx2, y + hh / 2, sz2, 1.7, hh, 1.7, 0, c); E('cone', sx2, y + hh + 2.4, sz2, 1.8, 4.8, 1.8, 0, [0.88, 0.8, 0.64]);
        for (k = 1; k < 5; k++) E('box', sx2, y + hh * k / 5, sz2 + 0.86, 0.35, 0.8, 0.06, 0, [0.35, 0.3, 0.28]);
        E('sph', sx2, y + hh + 5, sz2, 0.5, 0.5, 0.5, 0, [0.98, 0.7, 0.2]);
      });
      for (i = 0; i < 8; i++) E('box', x - 6 + i * 1.7, y + 9, z + 4.05, 0.8, 2, 0.06, 0, [0.3, 0.5, 0.75]);
      return true;
    }
    if (o.t === 'windmill'){
      E('cyl', x, y + 2.6, z, 2.4, 5.2, 2.4, 0, ES_COL.white); E('cone', x, y + 5.9, z, 2.8, 1.6, 2.8, 0, [0.2, 0.22, 0.28]);
      E('box', x, y + 0.9, z + 1.2, 0.8, 1.6, 0.1, 0, [0.2, 0.3, 0.55]); E('box', x, y + 3.4, z + 1.2, 0.5, 0.5, 0.08, 0, [0.2, 0.3, 0.55]);
      return true;     /* the sails turn: they are drawn each frame */
    }
    if (o.t === 'bullsign'){
      /* a big black bull on the hill, the famous roadside sign */
      E('box', x - 2.6, y + 1.5, z, 0.3, 3, 0.3, 0, [0.4, 0.4, 0.42]); E('box', x + 2.6, y + 1.5, z, 0.3, 3, 0.3, 0, [0.4, 0.4, 0.42]);
      E('sph', x, y + 5, z, 7, 3.4, 0.3, 0, ES_COL.dark); E('sph', x + 3.4, y + 5.8, z, 2.2, 2.2, 0.3, 0, ES_COL.dark); E('box', x + 4.3, y + 6.6, z, 0.4, 1.4, 0.3, 0.6, ES_COL.dark);
      E('box', x + 3.2, y + 7.1, z, 0.3, 1.4, 0.3, -0.5, ES_COL.dark); E('box', x + 4.7, y + 7.2, z, 0.3, 1.3, 0.3, 0.6, ES_COL.dark);
      [-2.4, -1, 1.2, 2.4].forEach(function(dx){ E('box', x + dx, y + 2.6, z, 0.5, 2.4, 0.3, 0, ES_COL.dark); });
      E('box', x - 3.6, y + 5.4, z, 0.3, 2.6, 0.3, -0.5, ES_COL.dark);
      return true;
    }
    if (o.t === 'pitch'){
      var PW = ISLE.ES.pitch.w, PD = ISLE.ES.pitch.d;
      E('box', x, y + 0.02, z - PD / 2 + 0.1, PW, 0.04, 0.16, 0, ES_COL.line); E('box', x, y + 0.02, z + PD / 2 - 0.1, PW, 0.04, 0.16, 0, ES_COL.line);
      E('box', x - PW / 2 + 0.1, y + 0.02, z, 0.16, 0.04, PD, 0, ES_COL.line); E('box', x + PW / 2 - 0.1, y + 0.02, z, 0.16, 0.04, PD, 0, ES_COL.line); E('box', x, y + 0.02, z, 0.16, 0.04, PD, 0, ES_COL.line);
      E('cyl', x, y + 0.02, z, 3.2, 0.03, 3.2, 0, ES_COL.line); E('cyl', x, y + 0.03, z, 2.9, 0.03, 2.9, 0, [0.32, 0.7, 0.32]);
      [-1, 1].forEach(function(sd){ var gx = x + sd * (PW / 2 - 0.3); E('box', gx, y + 1, z - 2.2, 0.15, 2, 0.15, 0, ES_COL.white); E('box', gx, y + 1, z + 2.2, 0.15, 2, 0.15, 0, ES_COL.white); E('box', gx, y + 2, z, 0.15, 0.15, 4.5, 0, ES_COL.white); E('box', gx + sd * 0.8, y + 1, z, 0.04, 2, 4.4, 0, [0.9, 0.92, 0.95]); });
      return true;
    }
    if (o.t === 'bar'){
      /* the chiringuito: a beach bar with a straw roof */
      E('box', x, y + 0.6, z - 0.6, 6, 1.2, 2, 0, [0.95, 0.92, 0.85]); E('box', x, y + 1.24, z - 0.6, 6.2, 0.1, 2.2, 0, ES_COL.blue);
      [-2.8, 2.8].forEach(function(dx){ E('box', x + dx, y + 1.9, z - 1.4, 0.2, 2.6, 0.2, 0, ES_COL.wood); E('box', x + dx, y + 1.9, z + 1.2, 0.2, 2.6, 0.2, 0, ES_COL.wood); });
      E('cone', x, y + 3.6, z, 5.2, 1.4, 3.4, 0.785, [0.86, 0.72, 0.42]);
      for (i = 0; i < 5; i++){ E('box', x - 2 + i, y + 0.25, z + 1.8, 0.9, 0.06, 0.9, 0, ES_COL.wood); E('cyl', x - 2 + i, y + 0.12, z + 1.8, 0.1, 0.25, 0.1, 0, ES_COL.wood); E('box', x - 2 + i, y + 2.6, z + 1.8, 0.1, 2, 0.1, 0, [0.9, 0.9, 0.9]); E('cone', x - 2 + i, y + 3.3, z + 1.8, 1.4, 0.5, 1.4, 0, i % 2 ? ES_COL.red : ES_COL.yellow); }
      return true;
    }
    if (o.t === 'lifeguard'){ E('box', x, y + 1.2, z, 0.12, 2.4, 0.12, 0, ES_COL.white); E('box', x - 0.6, y + 1.2, z - 0.6, 0.12, 2.4, 0.12, 0.3, ES_COL.white); E('box', x + 0.6, y + 1.2, z - 0.6, 0.12, 2.4, 0.12, -0.3, ES_COL.white); E('box', x, y + 2.5, z - 0.3, 1.6, 0.8, 1.4, 0, ES_COL.yellow); E('box', x, y + 3.1, z - 0.3, 1.8, 0.1, 1.6, 0, ES_COL.red); E('box', x + 1.2, y + 3.2, z - 0.3, 0.06, 1.8, 0.06, 0, ES_COL.white); E('box', x + 1.6, y + 3.8, z - 0.3, 0.8, 0.5, 0.04, 0, ES_COL.red); return true; }
    if (o.t === 'net'){ E('box', x - 4.5, y + 1.3, z, 0.12, 2.6, 0.12, 0, ES_COL.white); E('box', x + 4.5, y + 1.3, z, 0.12, 2.6, 0.12, 0, ES_COL.white); E('box', x, y + 2.2, z, 9, 0.8, 0.04, 0, [0.9, 0.9, 0.92]); E('box', x, y + 2.6, z, 9, 0.08, 0.06, 0, ES_COL.white); return true; }
    if (o.t === 'pier'){ var z1 = ISLE.ES.pier.z1; E('box', x, 0.82, (z + z1) / 2, 3.2, 0.16, z1 - z, 0, ES_COL.wood); for (k = z + 2; k < z1; k += 4){ E('cyl', x - 1.5, -0.4, k, 0.25, 2.5, 0.25, 0, [0.4, 0.28, 0.18]); E('cyl', x + 1.5, -0.4, k, 0.25, 2.5, 0.25, 0, [0.4, 0.28, 0.18]); E('box', x - 1.55, 1.4, k, 0.1, 1.1, 0.1, 0, ES_COL.white); E('box', x + 1.55, 1.4, k, 0.1, 1.1, 0.1, 0, ES_COL.white); } E('box', x - 1.55, 1.9, (z + z1) / 2, 0.08, 0.08, z1 - z, 0, ES_COL.white); E('box', x + 1.55, 1.9, (z + z1) / 2, 0.08, 0.08, z1 - z, 0, ES_COL.white); return true; }
    if (o.t === 'paella'){ E('cyl', x, y + 0.4, z, 0.4, 0.8, 0.4, 0, ES_COL.dark); E('cyl', x, y + 0.86, z, 2.6, 0.12, 2.6, 0, [0.2, 0.2, 0.22]); E('cyl', x, y + 0.92, z, 2.4, 0.06, 2.4, 0, [0.98, 0.76, 0.2]);
      for (k = 0; k < 14; k++){ a = k * 2.4; E('sph', x + Math.cos(a) * (0.3 + (k % 5) * 0.2), y + 0.98, z + Math.sin(a) * (0.3 + (k % 5) * 0.2), 0.28, 0.12, 0.2, a, k % 3 ? [0.95, 0.4, 0.3] : [0.2, 0.55, 0.2]); }
      for (k = 0; k < 4; k++) E('box', x + Math.cos(k * 1.6) * 0.8, y + 1, z + Math.sin(k * 1.6) * 0.8, 0.3, 0.06, 0.12, k, [1, 0.95, 0.5]); return true; }
    if (o.t === 'sunshade'){
      /* a striped sunshade, a towel, and someone sunbathing on it */
      var cols = [[ES_COL.red, ES_COL.white], [ES_COL.blue, ES_COL.white], [ES_COL.yellow, ES_COL.red], [[0.1, 0.65, 0.6], ES_COL.white], [ES_COL.pink, ES_COL.white]][o.k || 0], yy = y;
      E('cyl', x, yy + 1.2, z, 0.08, 2.4, 0.08, 0, [0.9, 0.9, 0.9]);
      for (k = 0; k < 8; k++) E('cone', x, yy + 2.5, z, 2.8, 0.6, 2.8, k * 0.785, cols[k % 2]);
      E('box', x + 0.2, yy + 0.02, z + 1.3, 1, 0.03, 2, 0.2, cols[0]); E('box', x + 0.2, yy + 0.03, z + 1.3, 0.3, 0.03, 2, 0.2, cols[1]);
      if (o.who !== 2){
        var sk = SKINS[(Math.round(x * 3) % 5 + 5) % 5], sw = SHIRTS[(Math.round(z * 7) % 8 + 8) % 8], cs2 = Math.cos(0.2), sn2 = Math.sin(0.2);
        function at(d){ return [x + 0.2 + sn2 * d, z + 1.3 + cs2 * d]; }
        var hd = at(-0.75), bd = at(-0.1), lg = at(0.6);
        E('sph', hd[0], yy + 0.2, hd[1], 0.42, 0.36, 0.4, 0.2, sk); E('sph', hd[0], yy + 0.28, hd[1] - 0.05, 0.44, 0.22, 0.42, 0.2, HAIRS[o.k % 5]);
        E('box', bd[0], yy + 0.18, bd[1], 0.62, 0.26, 0.9, 0.2, sk); E('box', bd[0], yy + 0.24, bd[1] + 0.1, 0.64, 0.2, 0.4, 0.2, sw);
        E('box', lg[0] - 0.13, yy + 0.14, lg[1], 0.22, 0.2, 0.9, 0.2, sk); E('box', lg[0] + 0.15, yy + 0.14, lg[1], 0.22, 0.2, 0.9, 0.2, sk);
        if (o.who === 1) E('box', hd[0], yy + 0.42, hd[1] + 0.12, 0.34, 0.08, 0.04, 0.2, ES_COL.dark);
      } else { E('box', x - 0.9, yy + 0.35, z + 0.6, 0.9, 0.7, 0.6, 0.3, [0.2, 0.5, 0.85]); E('box', x - 0.9, yy + 0.72, z + 0.6, 0.94, 0.08, 0.64, 0.3, ES_COL.white); }
      return true;
    }
    return false;
  }
  /* Lines on the roads, rails on the railway, zebra crossings and the beach edge, baked in once. */
  function spainMeshRoads(E){
    var ES = ISLE.ES, x, k;
    [ES.coast, ES.north].forEach(function(R){
      for (x = R.x0; x <= R.x1; x += 4) E('box', x, 1.02, R.z, 2, 0.03, 0.16, 0, ES_COL.line);
      E('box', (R.x0 + R.x1) / 2, 1.02, R.z - 3.05, R.x1 - R.x0, 0.03, 0.12, 0, ES_COL.line); E('box', (R.x0 + R.x1) / 2, 1.02, R.z + 3.05, R.x1 - R.x0, 0.03, 0.12, 0, ES_COL.line);
      [R.x0, R.x1].forEach(function(cx){ E('cyl', cx, 1.15, R.z, 3, 0.3, 3, 0, ES_COL.stone); E('cyl', cx, 1.32, R.z, 2.7, 0.06, 2.7, 0, [0.3, 0.62, 0.3]); });
      for (x = -60; x <= 60; x += 60) for (k = 0; k < 6; k++) E('box', x, 1.02, R.z - 2.5 + k, 2.4, 0.03, 0.5, 0, ES_COL.line);       /* zebra crossings */
    });
    for (x = ES.rail.x0; x <= ES.rail.x1; x += 1.2) E('box', x, 1.04, ES.rail.z, 0.35, 0.08, 2.6, 0, ES_COL.sleeper);
    [-0.72, 0.72].forEach(function(dz){ E('box', (ES.rail.x0 + ES.rail.x1) / 2, 1.14, ES.rail.z + dz, ES.rail.x1 - ES.rail.x0, 0.12, 0.12, 0, ES_COL.rail); });
    for (x = ES.rail.x0 + 6; x < ES.rail.x1; x += 12){ E('box', x, 3.2, ES.rail.z - 2, 0.15, 4.4, 0.15, 0, [0.45, 0.45, 0.5]); E('box', x, 5.3, ES.rail.z - 1, 0.1, 0.1, 2.2, 0, [0.45, 0.45, 0.5]); }
    E('box', (ES.rail.x0 + ES.rail.x1) / 2, 5.25, ES.rail.z, ES.rail.x1 - ES.rail.x0, 0.04, 0.04, 0, [0.3, 0.3, 0.32]);
  }

  /* ---------- the people and the moving things ---------- */
  var ES_LIVE = null;
  function routeLen(pts){ var L = 0, i, a, b; for (i = 0; i < pts.length; i++){ a = pts[i]; b = pts[(i + 1) % pts.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); } return L; }
  function routeAt(pts, s){
    var L = 0, i, a, b, d, f;
    for (i = 0; i < pts.length; i++){ a = pts[i]; b = pts[(i + 1) % pts.length]; d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L + d >= s){ f = (s - L) / (d || 1); return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } L += d; }
    return { x: pts[0][0], z: pts[0][1], yaw: 0 };
  }
  function spainInit(){
    var R = ISLE.routes(), ES = ISLE.ES, r = ISLE.lcg(808), i, L;
    function look(n){ return { skin: SKINS[n % 5], shirt: SHIRTS[(n * 3) % 8], legs: [[0.2, 0.25, 0.45], [0.9, 0.85, 0.7], [0.15, 0.15, 0.18], [0.35, 0.5, 0.75]][n % 4], hair: HAIRS[(n * 7) % 5], hat: txOn() ? (n % 3 ? 'cowboy' : n % 4 ? 'cap' : '') : n % 5 === 0 ? 'cap' : n % 7 === 0 ? 'straw' : '', long: n % 3 === 1 }; }
    ES_LIVE = { cars: [], bikes: [], walkers: [], swimmers: [], gulls: [], goats: [], flamingos: [], bulls: [], boats: [], station: [], shoppers: [], kids: [], dogs: [], cats: [], storks: [], train: { s: 0, st: 'run', wait: 0, dir: 1 }, ball: { x: ES.pitch.x, z: ES.pitch.z, vx: 0, vz: 0, y: 0, vy: 0 }, vb: { t: 0 }, sails: 0, routes: R };
    [['coastCar', 6], ['northCar', 4]].forEach(function(q){ L = routeLen(R[q[0]]); for (i = 0; i < q[1]; i++) ES_LIVE.cars.push({ route: q[0], len: L, s: L * i / q[1] + r() * 6, v: 7 + r() * 3, vmax: 7 + r() * 3, col: [[0.85, 0.1, 0.12], [0.95, 0.95, 0.95], [0.12, 0.3, 0.75], [0.95, 0.75, 0.1], [0.2, 0.22, 0.25], [0.3, 0.65, 0.4], [0.6, 0.6, 0.65], [0.95, 0.5, 0.15]][(i * 3 + q[1]) % 8], kind: i % 4 === 3 ? 'van' : 'car' }); });
    [['coastBike', 3], ['northBike', 2]].forEach(function(q){ L = routeLen(R[q[0]]); for (i = 0; i < q[1]; i++) ES_LIVE.bikes.push({ route: q[0], len: L, s: L * (i + 0.5) / q[1], v: 3 + r() * 1.2, vmax: 3 + r() * 1.2, look: look(i * 5 + 2), spin: 0 }); });
    for (i = 0; i < 12; i++) ES_LIVE.walkers.push({ x: -90 + r() * 180, z: ES.beachZ - 1.4 + (r() - 0.5) * 1.6, dir: r() < 0.5 ? -1 : 1, v: 0.9 + r() * 0.6, look: look(i + 11), walk: r() * 6, ice: i % 4 === 0, dog: i % 6 === 1 });
    for (i = 0; i < 14; i++){ var sx = -95 + r() * 190, sz = 104 + r() * 10; if (ISLE.groundAt(sx, sz) > -0.2) continue; ES_LIVE.swimmers.push({ x: sx, z: sz, hx: sx, hz: sz, ph: r() * 6, look: look(i + 31), ring: i % 4 === 0 }); }
    for (i = 0; i < 10; i++) ES_LIVE.gulls.push({ cx: -80 + r() * 160, cz: 96 + r() * 20, r: 6 + r() * 8, h: 7 + r() * 6, ph: r() * 6, sp: 0.4 + r() * 0.4 });
    for (i = 0; i < 6; i++) ES_LIVE.goats.push({ x: -100 + (r() - 0.5) * 24, z: -86 + (r() - 0.5) * 24, tx: 0, tz: 0, t: 0, walk: 0, yaw: r() * 6, col: i % 2 ? [0.95, 0.93, 0.88] : [0.55, 0.38, 0.25] });
    for (i = 0; i < 9; i++) ES_LIVE.flamingos.push({ x: ES.lagoon.x + (r() - 0.5) * 12, z: ES.lagoon.z + (r() - 0.5) * 7, yaw: r() * 6, ph: r() * 6, tx: 0, tz: 0, t: r() * 5 });
    for (i = 0; i < 5; i++) ES_LIVE.bulls.push({ x: ES.bull.x - 14 + r() * 28, z: ES.bull.z + 8 + r() * 8, yaw: r() * 6, t: r() * 5, walk: 0 });
    for (i = 0; i < 5; i++) ES_LIVE.boats.push({ x: -90 + i * 45 + r() * 10, z: 118 + r() * 8, yaw: r() * 6, k: i === 2 ? 'jet' : i % 2 ? 'sail' : 'yacht', ph: r() * 6, r: 10 + r() * 6, cx: -90 + i * 45, cz: 120 });
    for (i = 0; i < 9; i++) ES_LIVE.station.push({ x: ES.station.x - 10 + i * 2.4 + r(), z: ES.station.z - 5.2 + (r() - 0.5) * 0.5, look: look(i + 51), yaw: Math.PI, on: true, bag: i % 3 === 0 });
    for (i = 0; i < 8; i++){ var A = ISLE.areaOf('snacks'); ES_LIVE.shoppers.push({ x: A.x + (r() - 0.5) * 26, z: A.z + 2 + (r() - 0.5) * 6, tx: 0, tz: 0, t: r() * 4, walk: 0, yaw: 0, look: look(i + 71) }); }
    for (i = 0; i < 8; i++) ES_LIVE.kids.push({ x: ES.pitch.x + (r() - 0.5) * 16, z: ES.pitch.z + (r() - 0.5) * 10, yaw: 0, walk: 0, team: i % 2, look: look(i + 91) });
    for (i = 0; i < 3; i++) ES_LIVE.dogs.push({ x: -60 + i * 50, z: 94 + i * 2, tx: 0, tz: 0, t: 0, walk: 0, yaw: 0, col: [[0.9, 0.8, 0.6], [0.3, 0.22, 0.16], [0.95, 0.95, 0.95]][i] });
    for (i = 0; i < 4; i++) ES_LIVE.cats.push({ x: (r() - 0.5) * 30, z: -44 + (r() - 0.5) * 10, t: 0, tx: 0, tz: 0, walk: 0, yaw: 0, col: [[1, 0.6, 0.25], [0.2, 0.2, 0.22], [0.92, 0.92, 0.92], [0.6, 0.6, 0.66]][i] });
    ES_LIVE.storks = [[-5.5, 4, 18], [2, 4, 21], [4, -3, 16]].map(function(q, i2){ return { x: ES.cathedral.x + q[0], z: ES.cathedral.z + q[1], y: ISLE.groundAt(ES.cathedral.x, ES.cathedral.z) + q[2] + 0.4, ph: i2 * 2 }; });
    ES_LIVE.flyStork = { a: 0 };
    if (txOn()) texasInit(ES_LIVE, r);
    ES_LIVE.donkey = { x: ES.windmills.x + 10, z: ES.windmills.z + 10, t: 0, tx: 0, tz: 0, walk: 0, yaw: 0 };
  }
  function wander(o, cx, cz, rad, sp, dt, avoid){
    if (kidBy(o.x, o.z, 2)){ o.moving = false; return; }      /* they stop for a child, so there's time to say hello */
    o.t -= dt;
    if (o.t <= 0){ o.tx = cx + (Math.random() - 0.5) * 2 * rad; o.tz = cz + (Math.random() - 0.5) * 2 * rad; o.t = 3 + Math.random() * 5; if (avoid && avoid(o.tx, o.tz)){ o.tx = o.x; o.tz = o.z; } }
    var dx = o.tx - o.x, dz = o.tz - o.z, d = Math.hypot(dx, dz);
    if (d > 0.3){ o.x += dx / d * sp * dt; o.z += dz / d * sp * dt; o.yaw = Math.atan2(dx, dz); o.walk += sp * dt * 3; o.moving = true; } else o.moving = false;
  }
  /* A car stops for a child on the road in front of it, and for the car in front. */
  function blockedAhead(p, x, z, yaw, dist, wide){
    var fx = Math.sin(yaw), fz = Math.cos(yaw), dx = p.x - x, dz = p.z - z, along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx);
    return along > 0 && along < dist && side < wide;
  }
  function spainStep(dt){
    var L = ES_LIVE, ES = ISLE.ES, g = IS.g, t = IS.t, kids = g.players.filter(function(q){ return q.dead <= 0; });
    if (!L) return;
    function moveOn(arr, dist){
      arr.forEach(function(c){
        var at = routeAt(L.routes[c.route], c.s), stop = kids.some(function(p){ return blockedAhead(p, at.x, at.z, at.yaw, dist, 2); }), ahead;
        ahead = arr.concat(L.cars, L.bikes).some(function(o){ if (o === c || o.route.slice(0, 5) !== c.route.slice(0, 5)) return false; var gap = (o.s - c.s + o.len) % o.len; return o.route === c.route ? gap > 0 && gap < dist + 2 : false; });
        var want = stop || ahead ? 0 : c.vmax; c.v += (want - c.v) * Math.min(1, dt * (want < c.v ? 4 : 1.2));
        if (stop && !c.honked && c.kind && Math.hypot(at.x - IS.g.players[0].x, at.z - IS.g.players[0].z) < 14){ c.honked = t; isleSfx('', [[420, 420, 0.18, 'square', 0.03], [420, 420, 0.18, 'square', 0.03, 0.25]]); }
        if (!stop && c.honked && t - c.honked > 6) c.honked = 0;
        c.s = (c.s + c.v * dt) % c.len; c.spin = (c.spin || 0) + c.v * dt * 2;
      });
    }
    moveOn(L.cars, 6); moveOn(L.bikes, 3.5);
    /* the train: out of the west tunnel, stops at the station, into the east tunnel, then round again */
    var T = L.train, len = ES.rail.x1 - ES.rail.x0 + 40;
    if (T.st === 'run'){ var front = ES.rail.x0 + T.s, wantV = 16, onLine = kids.some(function(p){ return Math.abs(p.z - ES.rail.z) < 2.4 && p.x > front - 1 && p.x < front + 30; });
      if (onLine && t - (T.toot || -9) > 3){ T.toot = t; isleSfx('', [[330, 330, 0.5, 'sawtooth', 0.045], [415, 415, 0.5, 'sawtooth', 0.04], [330, 330, 0.7, 'sawtooth', 0.045, 0.6], [415, 415, 0.7, 'sawtooth', 0.04, 0.6]]); isleToast('🚂 Toot toot! Off the track!', 2); }
      if (onLine) wantV = 0; if (front > ES.station.x + 10 && front < ES.station.x + 24 && !T.stopped) wantV = Math.max(1.5, (ES.station.x + 24 - front) * 0.9);
      T.v = (T.v || 0) + (wantV - (T.v || 0)) * Math.min(1, dt * 1.2); T.s += T.v * dt;
      if (!T.stopped && front >= ES.station.x + 23.5){ T.st = 'stop'; T.wait = 9; T.stopped = true; L.station.forEach(function(q, i){ if (i % 2 === 0) q.on = false; }); if (Math.abs(IS.g.players[0].x - ES.station.x) < 40 && Math.abs(IS.g.players[0].z - ES.station.z) < 40) isleSfx('', [[660, 660, 0.25, 'sine', 0.05], [550, 550, 0.35, 'sine', 0.05, 0.3]]); }
      if (T.s > len){ T.s = -30; T.stopped = false; L.station.forEach(function(q){ q.on = true; }); } }
    else if (T.st === 'stop'){ T.wait -= dt; if (T.wait <= 0){ T.st = 'run'; T.v = 0; if (Math.abs(IS.g.players[0].x - ES.station.x) < 50) isleSfx('', [[330, 330, 0.5, 'sawtooth', 0.025], [415, 415, 0.5, 'sawtooth', 0.02]]); } }
    L.walkers.forEach(function(w){ w.x += w.dir * w.v * dt; w.walk += w.v * dt * 3; if (w.x > 95 || w.x < -95) w.dir *= -1; var hit = kids.some(function(p){ return Math.abs(p.x - w.x - w.dir * 0.8) < 0.7 && Math.abs(p.z - w.z) < 0.9; }); if (hit) w.x -= w.dir * w.v * dt; });
    L.goats.forEach(function(o){ wander(o, -100, -86, 14, 1, dt); });
    L.flamingos.forEach(function(o){ wander(o, ES.lagoon.x, ES.lagoon.z, 6, 0.5, dt); });
    L.bulls.forEach(function(o){ wander(o, ES.bull.x, ES.bull.z + 12, 12, 0.6, dt); });
    L.shoppers.forEach(function(o){ var A = ISLE.areaOf('snacks'); wander(o, A.x, A.z + 2, 13, 1, dt); });
    L.dogs.forEach(function(o, i){ wander(o, -60 + i * 50, 96, 10, 2.6, dt); });
    L.cats.forEach(function(o){ wander(o, 0, -44, 14, 1.2, dt); });
    wander(L.donkey, ES.windmills.x + 10, ES.windmills.z + 12, 5, 0.6, dt);
    L.boats.forEach(function(b){ if (b.k === 'jet'){ b.ph += dt * 0.5; b.x = b.cx + Math.cos(b.ph) * b.r; b.z = b.cz + Math.sin(b.ph) * b.r * 0.5; b.yaw = Math.atan2(-Math.sin(b.ph), Math.cos(b.ph) * 0.5); } else { b.ph += dt * 0.05; b.x = b.cx + Math.cos(b.ph) * b.r; b.yaw = -b.ph + Math.PI; } });
    /* football: the children chase the ball and kick it about */
    var B = L.ball; B.x += B.vx * dt; B.z += B.vz * dt; B.vx *= 1 - dt * 0.8; B.vz *= 1 - dt * 0.8; B.vy -= 14 * dt; B.y = Math.max(0, B.y + B.vy * dt); if (B.y === 0) B.vy = 0;
    if (Math.abs(B.x - ES.pitch.x) > ES.pitch.w / 2 - 0.5){ B.vx = -B.vx; B.x = ES.pitch.x + Math.sign(B.x - ES.pitch.x) * (ES.pitch.w / 2 - 0.6); if (Math.abs(B.z - ES.pitch.z) < 2) { B.x = ES.pitch.x; B.z = ES.pitch.z; B.vx = B.vz = 0; } }
    if (Math.abs(B.z - ES.pitch.z) > ES.pitch.d / 2 - 0.5){ B.vz = -B.vz; B.z = ES.pitch.z + Math.sign(B.z - ES.pitch.z) * (ES.pitch.d / 2 - 0.6); }
    L.kids.forEach(function(k, i){ var tx = B.x + (i % 4 - 1.5) * (i < 2 ? 0.2 : 2.5), tz = B.z + (i % 3 - 1) * (i < 2 ? 0.2 : 2), dx = tx - k.x, dz = tz - k.z, d = Math.hypot(dx, dz), sp = i < 2 ? 3.4 : 2.2;
      if (d > 0.4){ k.x += dx / d * Math.min(d, sp * dt); k.z += dz / d * Math.min(d, sp * dt); k.yaw = Math.atan2(dx, dz); k.walk += sp * dt * 3; }
      if (Math.hypot(B.x - k.x, B.z - k.z) < 0.6 && Math.hypot(B.vx, B.vz) < 2){ var gx = ES.pitch.x + (k.team ? -1 : 1) * ES.pitch.w / 2, ang = Math.atan2(gx - k.x, ES.pitch.z + (Math.random() - 0.5) * 4 - k.z); B.vx = Math.sin(ang) * 9; B.vz = Math.cos(ang) * 9; B.vy = Math.random() < 0.3 ? 4 : 0; } });
    g.players.forEach(function(p){ if (p.local && Math.hypot(B.x - p.x, B.z - p.z) < 0.9 && Math.hypot(B.vx, B.vz) < 6){ var a2 = p.yaw; B.vx = Math.sin(a2) * 10; B.vz = Math.cos(a2) * 10; B.vy = 3; isleSfx('', [[180, 90, 0.12, 'sine', 0.08]]); } });
    L.sails += dt * 0.6;
    if (txOn()) texasStep(L, dt);
    L.vb.t += dt;
  }
  /* What stops you in España and Texas: cars, bikes, the train, and everyone out and about. */
  function spainSolids(dot, box){
    var L = ES_LIVE, ES = ISLE.ES, tx = txOn(), T, i, n, st, front, x, gy = ISLE.groundAt;
    if (!L) return;
    L.cars.forEach(function(c){ var at = routeAt(L.routes[c.route], c.s); box(at.x, at.z, at.yaw, tx ? 1.08 : 0.88, tx ? 2.55 : 1.9, 1, tx ? 2 : 1.4, 'car'); });
    L.bikes.forEach(function(c){ var at = routeAt(L.routes[c.route], c.s); box(at.x, at.z, at.yaw, 0.28, 0.8, 1, 1.8, 'person'); });
    T = L.train; front = ES.rail.x0 + T.s; n = tx ? 7 : 4; st = tx ? 7.4 : 8.4;
    for (i = 0; i < n; i++){ x = front - 4 - i * st; if (x < ES.rail.x0 - 2 || x > ES.rail.x1 + 2) continue; box(x, ES.rail.z, Math.PI / 2, 1.35, st / 2, 1, 3, 'train'); }
    L.walkers.forEach(function(w){ var y = surfY(w.x, w.z, 1); dot(w.x, w.z, 0.36, y, 1.8, 'person'); if (w.dog) dot(w.x + w.dir * 1.2, w.z + 0.6, 0.28, y, 0.7, 'pet'); });
    if (kidBy(ES.station.x, ES.station.z, 24)) L.station.forEach(function(q){ if (q.on) dot(q.x, q.z, 0.36, gy(q.x, q.z) + 0.5, 1.8, 'person'); });
    L.shoppers.forEach(function(o){ dot(o.x, o.z, 0.36, 1, 1.8, 'person'); });
    L.goats.forEach(function(o){ dot(o.x, o.z, tx ? 0.7 : 0.42, gy(o.x, o.z), tx ? 1.6 : 0.9, 'animal'); });
    L.bulls.forEach(function(o){ dot(o.x, o.z, 0.75, gy(o.x, o.z), 1.5, 'animal'); });
    L.flamingos.forEach(function(o){ dot(o.x, o.z, 0.25, Math.max(0, gy(o.x, o.z)), 1.4, 'animal'); });
    L.dogs.forEach(function(o){ dot(o.x, o.z, 0.32, gy(o.x, o.z), 0.8, 'pet'); });
    L.cats.forEach(function(o){ dot(o.x, o.z, 0.26, gy(o.x, o.z), 0.6, 'pet'); });
    [-1, 1].forEach(function(q){ dot(-50 + Math.sin(IS.t + q) * 1.5, 98 + q * 3.2, 0.36, 0.4, 1.8, 'person'); });      /* beach volleyball */
    (L.weeds || []).forEach(function(w){ dot(w.x, w.z, 0.5, gy(w.x, w.z), 1.2, 'plant'); });
    dot(L.donkey.x, L.donkey.z, 0.6, gy(L.donkey.x, L.donkey.z), 1.4, 'animal');
    if (!tx) L.kids.forEach(function(k){ dot(k.x, k.z, 0.28, 1, 1.3, 'person'); });
    var sy = gy(ES.stage.x, ES.stage.z) + 0.6;
    if (tx){ [-3, -1.5, 0, 1.5].forEach(function(dx){ dot(ES.stage.x + dx, ES.stage.z - 1.4, 0.36, sy, 1.8, 'person'); }); dot(ES.stage.x + 3.2, ES.stage.z - 1.8, 0.4, sy, 1.8, 'person'); if (L.rider) dot(ES.pitch.x + Math.cos(L.rider.a) * 8, ES.pitch.z + Math.sin(L.rider.a) * 5, 0.8, 1, 2.6, 'animal'); }
    else { dot(ES.stage.x - 1.5, ES.stage.z - 2.4, 0.6, sy, 1.8, 'person'); dot(ES.stage.x + 2, ES.stage.z - 2.2, 0.4, sy, 1.8, 'person'); }
  }
  /* A grown-up (or a child, smaller) in the street: legs, body, arms, head, hair and maybe a hat. */
  function esPerson(x, y, z, yaw, P, walk, pose, sc){
    var a = Math.sin(walk || 0) * 0.6, s = sc || 1;
    igPush(); igT(x, y, z); igRY(yaw); igS(s, s, s);
    if (pose === 'sit'){ igCube(-0.13, 0.45, 0.25, 0.2, 0.18, 0.6, P.legs); igCube(0.13, 0.45, 0.25, 0.2, 0.18, 0.6, P.legs); }
    else { [[-0.13, a], [0.13, -a]].forEach(function(l){ igPush(); igT(l[0], 0.88, 0); igRX(l[1]); igCyl(0, -0.42, 0, 0.19, 0.84, 0.19, P.legs); igSph(0, -0.86, 0.06, 0.2, 0.12, 0.3, [0.2, 0.16, 0.14]); igPop(); }); }
    igSph(0, 1.2, 0, 0.56, 0.72, 0.36, P.shirt);
    var arms = pose === 'dance' ? [-2.6 + Math.sin(walk) * 0.4, -2.6 - Math.sin(walk) * 0.4] : pose === 'guitar' ? [-1.1, -0.9] : pose === 'wave' ? [-2.8 + Math.sin(walk * 2) * 0.3, 0.1] : pose === 'cheer' ? [-2.7, -2.7] : [-a * 0.8, a * 0.8];
    [[-0.34, arms[0]], [0.34, arms[1]]].forEach(function(q){ igPush(); igT(q[0], 1.48, 0); igRX(q[1]); igCyl(0, -0.3, 0, 0.13, 0.6, 0.13, P.shirt); igSph(0, -0.64, 0, 0.13, 0.13, 0.13, P.skin); igPop(); });
    igSph(0, 1.78, 0, 0.4, 0.44, 0.4, P.skin); igSph(0, 1.9, -0.04, 0.43, 0.28, 0.43, P.hair); if (P.long) igSph(0, 1.66, -0.14, 0.4, 0.5, 0.18, P.hair);
    igCube(-0.08, 1.8, 0.19, 0.05, 0.06, 0.02, ES_COL.dark); igCube(0.08, 1.8, 0.19, 0.05, 0.06, 0.02, ES_COL.dark);
    if (P.hat === 'cap'){ igSph(0, 1.98, 0, 0.44, 0.2, 0.44, ES_COL.red); igCube(0, 1.97, 0.24, 0.3, 0.04, 0.22, ES_COL.red); }
    else if (P.hat === 'cowboy') txHat(0, 1.98, 0, [[0.6, 0.4, 0.22], [0.92, 0.86, 0.72], [0.25, 0.18, 0.12]][Math.abs(Math.round(P.shirt[0] * 7)) % 3]);
    else if (P.hat === 'straw'){ igCyl(0, 1.98, 0, 0.8, 0.04, 0.8, [0.92, 0.82, 0.5]); igCyl(0, 2.08, 0, 0.42, 0.2, 0.42, [0.92, 0.82, 0.5]); igCyl(0, 2.02, 0, 0.44, 0.06, 0.44, ES_COL.red); }
    igPop();
  }
  function esCar(c, x, y, z, yaw){
    var col = c.col, van = c.kind === 'van';
    igPush(); igT(x, y, z); igRY(yaw);
    igSph(0, 0.62, 0, 1.75, 0.62, van ? 3.9 : 3.6, col); igCube(0, 0.5, 0, 1.7, 0.4, van ? 3.9 : 3.5, col);
    if (van) igCube(0, 1.25, -0.2, 1.6, 1, 3, col); else igSph(0, 1.05, -0.2, 1.45, 0.62, 1.9, [0.3, 0.4, 0.5]);
    if (!van) igCube(0, 1.12, -0.2, 1.4, 0.3, 1.5, col);
    [[-0.86, 1.15], [0.86, 1.15], [-0.86, -1.15], [0.86, -1.15]].forEach(function(w){ igPush(); igT(w[0], 0.34, w[1]); igRX(c.spin || 0); igRZ(Math.PI / 2); igCyl(0, 0, 0, 0.66, 0.26, 0.66, ES_COL.dark); igPop(); });
    igCube(-0.55, 0.65, 1.82, 0.32, 0.16, 0.04, [1, 0.98, 0.8], 0.8); igCube(0.55, 0.65, 1.82, 0.32, 0.16, 0.04, [1, 0.98, 0.8], 0.8);
    igCube(-0.6, 0.65, -1.82, 0.3, 0.14, 0.04, [0.9, 0.1, 0.1], c.v < 1 ? 0.9 : 0.2); igCube(0.6, 0.65, -1.82, 0.3, 0.14, 0.04, [0.9, 0.1, 0.1], c.v < 1 ? 0.9 : 0.2);
    igCube(0, 0.5, 1.84, 0.5, 0.12, 0.04, [0.95, 0.95, 0.95]);
    igPop();
  }
  function esTrain(T){
    var ES = ISLE.ES, front = ES.rail.x0 + T.s, i, x, y = 1.2, z = ES.rail.z, white = [0.97, 0.97, 0.98], stripe = [0.5, 0.1, 0.45], win = [0.18, 0.24, 0.34];
    for (i = 0; i < 4; i++){
      x = front - 4 - i * 8.4; if (x < ES.rail.x0 - 2 || x > ES.rail.x1 + 2) continue;
      igPush(); igT(x, y, z); igRY(Math.PI / 2);
      if (i === 0){ igCube(0, 1.2, -1.5, 2.5, 2.2, 5, white); igSph(0, 1.05, 2.4, 2.5, 1.9, 5, white); igSph(0, 1.55, 2.2, 1.6, 0.8, 2.4, win); }
      else igCube(0, 1.2, 0, 2.5, 2.4, 8, white);
      igCube(0, 0.6, i === 0 ? -1.5 : 0, 2.56, 0.3, i === 0 ? 5 : 8, stripe); igCube(0, 1.55, i === 0 ? -2 : 0, 2.56, 0.5, i === 0 ? 3.6 : 7, win);
      igCube(0, 0.05, 0, 1.8, 0.3, i === 0 ? 6 : 7.4, ES_COL.dark);
      igPop();
    }
  }
  function esGull(o, t){ var a = t * o.sp + o.ph, x = o.cx + Math.cos(a) * o.r, z = o.cz + Math.sin(a) * o.r, y = o.h + Math.sin(t * 1.3 + o.ph) * 0.6, f = Math.sin(t * 9 + o.ph) * 0.6;
    igPush(); igT(x, y, z); igRY(-a); igSph(0, 0, 0, 0.3, 0.26, 0.7, [0.98, 0.98, 0.98]); igCube(0, 0.06, 0.38, 0.08, 0.06, 0.16, ES_COL.yellow);
    [-1, 1].forEach(function(s){ igPush(); igT(s * 0.15, 0.05, 0); igRZ(s * f); igCube(s * 0.55, 0, 0, 1, 0.04, 0.34, [0.78, 0.8, 0.84]); igPop(); }); igPop(); }
  function esFour(o, y, body, sc, legsC, head){
    var a = Math.sin(o.walk || 0) * 0.5;
    igPush(); igT(o.x, y, o.z); igRY(o.yaw || 0); igS(sc, sc, sc);
    [[-0.22, 0.4, a], [0.22, 0.4, -a], [-0.22, -0.4, -a], [0.22, -0.4, a]].forEach(function(l){ igPush(); igT(l[0], 0.55, l[1]); igRX(l[2]); igCyl(0, -0.27, 0, 0.14, 0.55, 0.14, legsC || body); igPop(); });
    igSph(0, 0.75, 0, 0.62, 0.52, 1.1, body); if (head) head(); igPop();
  }
  /* Everything in Spain that moves, drawn near the camera (fx, fz). */
  function spainDraw(fx, fz){
    var L = ES_LIVE, ES = ISLE.ES, t = IS.t, near = function(x, z, r){ return Math.abs(x - fx) < (r || 46) && Math.abs(z - fz) < (r || 46); }, y;
    if (!L) return;
    L.cars.forEach(function(c, ci){ var at = routeAt(L.routes[c.route], c.s), rk = { 1: 'pol', 4: 'amb', 7: 'fire' }[ci]; if (near(at.x, at.z)){ if (rk) rescueRide(rk, at.x, 1, at.z, at.yaw, c.s * 2.6, { on: true }); else if (txOn()) txTruck(c, at.x, 1, at.z, at.yaw); else esCar(c, at.x, 1, at.z, at.yaw); } });
    if (txOn()) texasDraw(L, near, t);
    L.bikes.forEach(function(c){ var at = routeAt(L.routes[c.route], c.s); if (!near(at.x, at.z)) return; c.spin += 0; isleRide('bike', at.x, 1, at.z, at.yaw, c.s * 2, [0.2, 0.6, 0.9], true); esPerson(at.x, 1.45, at.z, at.yaw, c.look, 0, 'sit', 0.95); });
    if (near(ES.rail.x0 + L.train.s, ES.rail.z, 70)){ if (txOn()) txTrain(L.train); else esTrain(L.train); }
    L.walkers.forEach(function(w){ if (!near(w.x, w.z)) return; y = surfY(w.x, w.z, 1); esPerson(w.x, y, w.z, w.dir > 0 ? Math.PI / 2 : -Math.PI / 2, w.look, w.walk); if (w.ice) igCone(w.x + (w.dir > 0 ? 0.2 : -0.2), y + 1.25, w.z + 0.45, 0.2, 0.4, 0.2, [0.9, 0.75, 0.5]), igSph(w.x + (w.dir > 0 ? 0.2 : -0.2), y + 1.5, w.z + 0.45, 0.24, 0.22, 0.24, [1, 0.7, 0.8]);
      if (w.dog) esFour({ x: w.x + w.dir * 1.2, z: w.z + 0.6, yaw: w.dir > 0 ? Math.PI / 2 : -Math.PI / 2, walk: w.walk * 1.5 }, y, [0.85, 0.7, 0.45], 0.45, null, function(){ igSph(0, 1.05, 0.65, 0.5, 0.45, 0.5, [0.85, 0.7, 0.45]); }); });
    L.swimmers.forEach(function(o){ if (!near(o.x, o.z)) return; var b = Math.sin(t * 2 + o.ph) * 0.08, st = Math.sin(t * 3 + o.ph);
      igSph(o.x, 0.08 + b, o.z, 0.42, 0.4, 0.42, o.look.skin); igSph(o.x, 0.2 + b, o.z - 0.04, 0.44, 0.24, 0.44, o.look.hair);
      if (o.ring){ igCyl(o.x, -0.1 + b, o.z, 1.3, 0.3, 1.3, [1, 0.4, 0.55]); }
      else { igCube(o.x - 0.4, 0.02 + b + st * 0.15, o.z + 0.3, 0.14, 0.14, 0.7, o.look.skin); igCube(o.x + 0.4, 0.02 + b - st * 0.15, o.z + 0.3, 0.14, 0.14, 0.7, o.look.skin); } });
    L.gulls.forEach(function(o){ if (near(o.cx, o.cz, 60)) esGull(o, t); });
    /* volleyball on the beach */
    if (near(-50, 98)){ var vt = L.vb.t % 3, side = Math.floor(L.vb.t / 3) % 2, bx = -50, bz = 98 + (side ? 1 : -1) * (3 - vt * 2), by = 1 + 6 * Math.sin(Math.PI * vt / 3) + 0.4;
      [[-1, 0], [1, 1]].forEach(function(q){ var pz = 98 + q[0] * 3.2, jump = (q[1] !== side && vt < 0.4) ? Math.sin(vt / 0.4 * Math.PI) * 0.8 : 0; esPerson(-50 + Math.sin(t + q[0]) * 1.5, 0.4 + jump, pz, q[0] < 0 ? 0 : Math.PI, { skin: SKINS[q[1] + 1], shirt: q[1] ? ES_COL.yellow : ES_COL.blue, legs: SKINS[q[1] + 1], hair: HAIRS[q[1] * 2], hat: '', long: !!q[1] }, t * 4, jump > 0 ? 'cheer' : null); });
      igSph(bx, by, bz, 0.4, 0.4, 0.4, [1, 1, 0.9]); }
    /* football */
    if (!txOn() && near(ES.pitch.x, ES.pitch.z)){ L.kids.forEach(function(k){ esPerson(k.x, 1, k.z, k.yaw, { skin: k.look.skin, shirt: k.team ? ES_COL.red : ES_COL.white, legs: k.team ? [0.12, 0.2, 0.55] : [0.1, 0.1, 0.12], hair: k.look.hair }, k.walk, null, 0.7); }); igSph(L.ball.x, 1.2 + L.ball.y, L.ball.z, 0.36, 0.36, 0.36, [0.98, 0.98, 0.98]); }
    /* the flamenco dancer and her guitarist */
    if (!txOn() && near(ES.stage.x, ES.stage.z)){ var sy = ISLE.groundAt(ES.stage.x, ES.stage.z) + 0.64;
      igPush(); igT(ES.stage.x - 1.5, sy, ES.stage.z - 2.4); igRY(t * 1.6);
      igCone(0, 0.55, 0, 1.6 + Math.sin(t * 6) * 0.15, 1.2, 1.6, ES_COL.red); for (var fr = 0; fr < 6; fr++) igCone(0, 0.1 + fr * 0.04, 0, 1.75 - fr * 0.05, 0.12, 1.75, fr % 2 ? ES_COL.dark : ES_COL.red);
      igSph(0, 1.35, 0, 0.5, 0.6, 0.36, ES_COL.red); [-1, 1].forEach(function(s){ igPush(); igT(s * 0.3, 1.55, 0); igRZ(s * (2.4 + Math.sin(t * 4 + s) * 0.3)); igCyl(0, -0.3, 0, 0.11, 0.6, 0.11, SKINS[1]); igPop(); });
      igSph(0, 1.95, 0, 0.38, 0.42, 0.38, SKINS[1]); igSph(0, 2.05, -0.08, 0.4, 0.3, 0.4, HAIRS[0]); igSph(0, 2.0, -0.3, 0.22, 0.22, 0.22, HAIRS[0]); igSph(0.16, 2.2, -0.12, 0.16, 0.16, 0.16, ES_COL.red); igPop();
      esPerson(ES.stage.x + 2, sy, ES.stage.z - 2.2, 0, { skin: SKINS[2], shirt: ES_COL.dark, legs: ES_COL.dark, hair: HAIRS[0] }, t * 6, 'guitar');
      igPush(); igT(ES.stage.x + 2, sy + 1.1, ES.stage.z - 1.85); igRZ(0.6); igSph(0, -0.2, 0, 0.6, 0.7, 0.2, ES_COL.wood); igCube(0.05, 0.55, 0, 0.1, 1, 0.06, [0.3, 0.2, 0.12]); igPop();
      if (Math.abs(IS.g.players[0].x - ES.stage.x) < 14 && Math.abs(IS.g.players[0].z - ES.stage.z) < 14 && ((t * 2) % 1) < 0.04) isleSfx('', [[2400, 1800, 0.04, 'square', 0.02], [2400, 1800, 0.04, 'square', 0.02, 0.12]]); }
    /* the station: people waiting with bags */
    if (near(ES.station.x, ES.station.z, 60)) L.station.forEach(function(q){ if (!q.on) return; esPerson(q.x, ISLE.groundAt(q.x, q.z) + 0.5, q.z, q.yaw, q.look, 0); if (q.bag) igCube(q.x + 0.5, ISLE.groundAt(q.x, q.z) + 0.9, q.z, 0.4, 0.6, 0.3, ES_COL.blue); });
    L.shoppers.forEach(function(o){ if (near(o.x, o.z)) esPerson(o.x, 1, o.z, o.yaw, o.look, o.walk); });
    /* the windmills' sails go round */
    [[0, 0], [7, 2], [-6, 4], [3, -7], [-4, -6]].forEach(function(q, i){ var wx = ES.windmills.x + q[0], wz = ES.windmills.z + q[1], wy = ISLE.groundAt(wx, wz); if (!near(wx, wz, 60)) return;
      if (txOn()){ igPush(); igT(wx, wy + 7.4, wz + 0.6); igRZ(L.sails * 2.5 + i); for (var k2 = 0; k2 < 12; k2++){ igPush(); igRZ(k2 * Math.PI / 6); igCube(0, 0.8, 0, 0.3, 1.3, 0.04, [0.85, 0.86, 0.9]); igPop(); } igSph(0, 0, 0, 0.3, 0.3, 0.3, TX_COL.dark); igPop(); igCube(wx, wy + 7.4, wz - 1, 0.1, 0.6, 1.8, TX_COL.steel); return; }
      igPush(); igT(wx, wy + 4.6, wz + 1.45); igRZ(L.sails + i); for (var k = 0; k < 4; k++){ igPush(); igRZ(k * Math.PI / 2); igCube(0, 1.6, 0, 0.12, 3.2, 0.08, ES_COL.wood); igCube(0.3, 1.8, 0, 0.5, 2.6, 0.03, [0.95, 0.93, 0.88]); igPop(); } igSph(0, 0, 0, 0.3, 0.3, 0.3, ES_COL.dark); igPop(); });
    /* animals */
    L.goats.forEach(function(o){ if (!near(o.x, o.z)) return; if (txOn()){ esFour(o, ISLE.groundAt(o.x, o.z), o.col, 1.15, null, function(){ igSph(0, 1.45, 0.95, 0.36, 0.4, 0.62, o.col); igCube(0, 1.35, 0.4, 0.12, 0.5, 0.7, TX_COL.dark); }); return; } esFour(o, ISLE.groundAt(o.x, o.z), o.col, 0.6, null, function(){ igSph(0, 1.15, 0.7, 0.42, 0.42, 0.5, o.col); igCone(-0.12, 1.5, 0.6, 0.1, 0.35, 0.1, [0.4, 0.35, 0.3]); igCone(0.12, 1.5, 0.6, 0.1, 0.35, 0.1, [0.4, 0.35, 0.3]); }); });
    L.bulls.forEach(function(o, bi){ if (!near(o.x, o.z)) return; var bc = txOn() ? [[0.62, 0.36, 0.2], [0.92, 0.88, 0.8], [0.45, 0.26, 0.16]][bi % 3] : [0.12, 0.1, 0.1]; esFour(o, ISLE.groundAt(o.x, o.z), bc, 1.1, null, function(){ igSph(0, 1, 0.75, 0.55, 0.5, 0.55, bc); if (txOn()){ igCube(-0.7, 1.3, 0.75, 1.1, 0.09, 0.09, [0.95, 0.92, 0.85]); igCube(0.7, 1.3, 0.75, 1.1, 0.09, 0.09, [0.95, 0.92, 0.85]); igCube(-1.25, 1.45, 0.75, 0.09, 0.3, 0.09, [0.95, 0.92, 0.85]); igCube(1.25, 1.45, 0.75, 0.09, 0.3, 0.09, [0.95, 0.92, 0.85]); } else { igCube(-0.35, 1.25, 0.75, 0.4, 0.08, 0.08, [0.95, 0.92, 0.85]); igCube(0.35, 1.25, 0.75, 0.4, 0.08, 0.08, [0.95, 0.92, 0.85]); } }); });
    L.flamingos.forEach(function(o){ if (!near(o.x, o.z)) return; var fy = Math.max(0, ISLE.groundAt(o.x, o.z)) + (ISLE.groundAt(o.x, o.z) < 0 ? -0.1 : 0);
      igPush(); igT(o.x, fy, o.z); igRY(o.yaw); igCyl(0, 0.55, 0, 0.06, 1.1, 0.06, ES_COL.pink); if (!o.moving) { igPush(); igT(0.05, 0.7, 0); igRX(1.6); igCyl(0, -0.2, 0, 0.05, 0.45, 0.05, ES_COL.pink); igPop(); } else igCyl(0.12, 0.55, 0, 0.06, 1.1, 0.06, ES_COL.pink);
      igSph(0, 1.25, 0, 0.42, 0.36, 0.66, [1, 0.5, 0.6]); igPush(); igT(0, 1.4, 0.3); igRX(-0.3 + Math.sin(t + o.ph) * 0.2); igCyl(0, 0.4, 0, 0.07, 0.8, 0.07, [1, 0.55, 0.65]); igSph(0, 0.85, 0.08, 0.16, 0.16, 0.2, [1, 0.55, 0.65]); igCube(0, 0.8, 0.26, 0.06, 0.1, 0.16, ES_COL.dark); igPop(); igPop(); });
    L.dogs.forEach(function(o){ if (!near(o.x, o.z)) return; esFour(o, Math.max(0.4, ISLE.groundAt(o.x, o.z)), o.col, 0.5, null, function(){ igSph(0, 1.1, 0.7, 0.5, 0.46, 0.5, o.col); }); });
    L.cats.forEach(function(o){ if (!near(o.x, o.z)) return; esFour(o, ISLE.groundAt(o.x, o.z), o.col, 0.35, null, function(){ igSph(0, 1.1, 0.7, 0.5, 0.46, 0.5, o.col); igCone(-0.15, 1.42, 0.7, 0.12, 0.2, 0.1, o.col); igCone(0.15, 1.42, 0.7, 0.12, 0.2, 0.1, o.col); }); });
    if (near(L.donkey.x, L.donkey.z)) esFour(L.donkey, ISLE.groundAt(L.donkey.x, L.donkey.z), [0.55, 0.5, 0.48], 0.9, null, function(){ igSph(0, 1.15, 0.8, 0.42, 0.5, 0.62, [0.55, 0.5, 0.48]); igCone(-0.14, 1.65, 0.7, 0.1, 0.45, 0.08, [0.5, 0.45, 0.42]); igCone(0.14, 1.65, 0.7, 0.1, 0.45, 0.08, [0.5, 0.45, 0.42]); });
    /* storks on their nests on top of the cathedral spires, and one flying round */
    if (!txOn() && near(ES.cathedral.x, ES.cathedral.z, 70)){ L.storks.forEach(function(s2){ igCyl(s2.x, s2.y - 0.1, s2.z, 1.4, 0.3, 1.4, [0.55, 0.42, 0.28]); igSph(s2.x, s2.y + 0.5, s2.z, 0.36, 0.4, 0.7, [0.98, 0.98, 0.98]); igCyl(s2.x, s2.y + 1, s2.z + 0.25, 0.06, 0.6, 0.06, [0.98, 0.98, 0.98]); igCube(s2.x, s2.y + 1.25, s2.z + 0.55, 0.06, 0.06, 0.5, [0.95, 0.4, 0.2]); igCube(s2.x, s2.y + 0.55, s2.z - 0.4, 0.5, 0.1, 0.4, ES_COL.dark); });
      var fa = t * 0.35, fx2 = ES.cathedral.x + Math.cos(fa) * 14, fz2 = ES.cathedral.z + Math.sin(fa) * 14, ff = Math.sin(t * 5) * 0.5;
      igPush(); igT(fx2, ISLE.groundAt(ES.cathedral.x, ES.cathedral.z) + 24, fz2); igRY(-fa); igSph(0, 0, 0, 0.4, 0.36, 1, [0.98, 0.98, 0.98]); igCube(0, 0, 0.75, 0.06, 0.06, 0.6, [0.95, 0.4, 0.2]); [-1, 1].forEach(function(s){ igPush(); igRZ(s * ff); igCube(s * 1, 0, 0, 1.9, 0.05, 0.6, [0.98, 0.98, 0.98]); igCube(s * 1.7, 0, 0, 0.6, 0.06, 0.6, ES_COL.dark); igPop(); }); igPop(); }
    /* boats out at sea */
    L.boats.forEach(function(b){ if (!near(b.x, b.z, 80)) return; var bob = Math.sin(t * 1.5 + b.ph) * 0.12, rock = Math.sin(t * 1.1 + b.ph) * 0.06;
      igPush(); igT(b.x, bob, b.z); igRY(b.yaw); igRZ(rock);
      if (b.k === 'sail'){ igSph(0, 0.2, 0, 1.6, 0.8, 4.4, ES_COL.white); igCyl(0, 3, 0, 0.1, 5.6, 0.1, ES_COL.wood); igPush(); igT(0, 2.6, -0.4); igRY(Math.PI / 2); igCone(0, 0, 0, 0.06, 4.4, 2.4, [0.98, 0.98, 0.95]); igPop(); }
      else if (b.k === 'jet'){ igSph(0, 0.25, 0, 0.8, 0.5, 2, ES_COL.yellow); esPerson(0, 0.3, -0.2, 0, { skin: SKINS[0], shirt: ES_COL.red, legs: ES_COL.dark, hair: HAIRS[1] }, 0, 'sit', 0.8); igCone(0, 0.05, -1.4, 0.6, 0.2, 2, [0.9, 0.96, 1], 0, 0.6); }
      else { igSph(0, 0.4, 0, 2.6, 1.2, 7, ES_COL.white); igCube(0, 1.4, -0.5, 2, 0.9, 3, ES_COL.white); igCube(0, 1.5, 0.4, 1.9, 0.4, 1, [0.2, 0.3, 0.45]); igCube(0, 0.5, 0, 2.62, 0.14, 6.6, ES_COL.blue); }
      igPop(); });
  }
  /* Harry and Effie dress for the sun in Spain: a straw hat and sunglasses. */
  function spainOutfit(p, top, skin){
    if (txOn()){ texasOutfit(p, top, skin); return; }
    igCyl(0, top + 0.05, 0, 1.1, 0.05, 1.1, [0.93, 0.83, 0.52]); igCyl(0, top + 0.2, 0, 0.6, 0.3, 0.6, [0.93, 0.83, 0.52]); igCyl(0, top + 0.12, 0, 0.62, 0.08, 0.62, p.kid === 'effie' ? [1, 0.45, 0.65] : ES_COL.red);
    if (p.kid === 'effie') igSph(0.3, top + 0.2, 0.25, 0.2, 0.2, 0.2, [1, 0.85, 0.2]);
    if (!skin) igCube(0, p.kid === 'harry' ? 1.56 : 1.5, 0.33, 0.56, 0.13, 0.03, [0.08, 0.08, 0.14]);
  }
  /* ---------- learning in Spain: Lola the guide, the info spots and the market in euros ---------- */
  var LOLA = { who: 'Lola, your guide', icon: '💃', lang: 'Spanish', voice: 'lola', hi: '¡Hola {name}! Soy Lola, your guide. Welcome to Spain! Shall we learn some Spanish?', cool: '¡Estupendo! You are a star. ¡Eres una estrella!',
    nums: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte'],
    words: [['hello', 'hola'], ['good morning', 'buenos días'], ['goodnight', 'buenas noches'], ['please', 'por favor'], ['thank you', 'gracias'], ['how are you?', '¿qué tal?'], ['my name is…', 'me llamo…'],
      ['the beach', 'la playa'], ['the sun', 'el sol'], ['the sea', 'el mar'], ['the train', 'el tren'], ['the station', 'la estación'], ['the car', 'el coche'], ['the market', 'el mercado'], ['ice cream', 'el helado'],
      ['orange juice', 'el zumo de naranja'], ['water', 'el agua'], ['the bill, please', 'la cuenta, por favor'], ['how much is it?', '¿cuánto cuesta?'], ['I would like…', 'quiero…'], ['left', 'a la izquierda'], ['right', 'a la derecha'],
      ['straight on', 'todo recto'], ['where is…?', '¿dónde está…?'], ['the church', 'la iglesia'], ['the bull', 'el toro'], ['the bird', 'el pájaro'], ['hot', 'caliente'], ['cold', 'frío'], ['Monday', 'lunes'], ['Friday', 'viernes'], ['Saturday', 'sábado'], ['friend', 'amigo / amiga']] };
  var LOLA_LOOK = { skin: [0.9, 0.72, 0.58], shirt: [0.86, 0.12, 0.2], legs: [0.12, 0.1, 0.14], hair: [0.12, 0.08, 0.06], hat: '', long: true };
  var MENU_STAR = null;
  var MENU_ES = {
    juice: [['zn', '🍊', 'zumo de naranja', 2], ['lim', '🍋', 'limonada', 2]], taco: [['pa', '🥘', 'paella', 6], ['tor', '🍳', 'tortilla', 3]],
    ice: [['hel', '🍦', 'helado', 3], ['gra', '🍧', 'granizado', 2]], pop: [['chu', '🥨', 'churros con chocolate', 4], ['pan', '🥖', 'pan con tomate', 2]]
  };
  var LANG_ES_STAR = null;
  /* Swap the Spanish teacher for Lola and the snacks for the Spanish market when in Spain, and back again. */
  function spainWords(on){
    if (!LANG_ES_STAR) LANG_ES_STAR = LANG.es;
    if (!MENU_STAR){ MENU_STAR = {}; Object.keys(MENU).forEach(function(k){ MENU_STAR[k] = MENU[k]; }); }
    esTheme(IS && IS.island); LANG.es = on ? LOLA : LANG_ES_STAR;
    Object.keys(MENU).forEach(function(k){ MENU[k] = on ? MENU_ES[k] : MENU_STAR[k]; });
  }
  /* Places with something to find out, and a question about it. Walk up to the blue ℹ️ post to hear it. */
  var ES_INFO = [
    { k: 'cathedral', x: 90, z: -55, name: 'La Catedral', icon: '⛪', fact: 'This cathedral is like the Sagrada Família in Barcelona. Building started in 1882, and it is still being finished today!',
      h: { show: '2026 − 1882', say: 'How many years is it since 1882? 2026 take away 1882.', num: 144, opts: [144, 154, 134] }, e: { show: '⛪ 7 spires', say: 'Count the tall spires on the cathedral. How many?', num: 7, opts: [5, 7, 9] } },
    { k: 'windmills', x: 52, z: -44, name: 'The Windmills', icon: '🌬️', fact: 'In La Mancha, windmills grind wheat into flour. In a famous story, a knight called Don Quixote thought they were giants!',
      h: { show: '5 × 4', say: 'There are 5 windmills, and each has 4 sails. How many sails altogether?', num: 20 }, e: { show: '🌬️🌬️🌬️🌬️🌬️', say: 'How many windmills are on the hill?', num: 5 } },
    { k: 'station', x: 62, z: -82, name: 'The Fast Train', icon: '🚄', fact: 'The AVE is Spain’s high-speed train. It can go 300 kilometres in one hour! El tren means the train.',
      h: { show: '300 × 2', say: 'The train goes 300 kilometres in an hour. How far does it go in 2 hours?', num: 600, opts: [600, 500, 302] }, e: { show: '🚃🚃🚃🚃 + 🚃🚃', say: 'The train has 4 carriages. 2 more join on. How many now?', num: 6 } },
    { k: 'beach', x: 6, z: 88, name: 'La Playa', icon: '🏖️', fact: 'Spain has lots of sunny beaches. La playa means the beach, and el sol means the sun. Don’t forget your suncream!',
      h: { show: '12 ÷ 4', say: 'There are 12 sunshades in rows of 4. How many rows?', num: 3 }, e: { show: '⛱️⛱️⛱️ + ⛱️⛱️', say: '3 sunshades and 2 more. How many sunshades?', num: 5 } },
    { k: 'paella', x: 8, z: -60, name: 'Paella', icon: '🥘', fact: 'Paella comes from Valencia. It is rice cooked in a big flat pan, made yellow with saffron. ¡Qué rico! That means yummy!',
      h: { show: '24 ÷ 8', say: 'One pan of paella feeds 8 people. How many pans for 24 people?', num: 3 }, e: { show: '🦐🦐🦐🦐🦐🦐🦐🦐', say: 'Half of 8 prawns is how many?', num: 4 } },
    { k: 'flamenco', x: 84, z: -30, name: 'Flamenco', icon: '💃', fact: 'Flamenco is a dance from Andalusia, with a guitar, stamping and clapping. Everyone shouts ¡Olé!',
      h: { show: '3 × 6', say: 'The dancer claps 3 times in each bar, for 6 bars. How many claps?', num: 18 }, e: { show: '👏👏 + 👏👏', say: 'Clap 2, then clap 2 more. How many claps?', num: 4 } },
    { k: 'football', x: -96, z: 15, name: 'Fútbol', icon: '⚽', fact: 'In Spain football is called fútbol. Spain won the World Cup in 2010!',
      h: { show: '90 ÷ 2', say: 'A football match is 90 minutes. How long is each half?', num: 45 }, e: { show: '⚽⚽ + ⚽⚽⚽', say: '2 goals and then 3 goals. How many goals?', num: 5 } },
    { k: 'bull', x: -60, z: 46, name: 'El Toro', icon: '🐂', fact: 'That big black bull is a famous sign on Spanish hills. Toro means bull!',
      h: { show: 'toro = ?', say: 'What does toro mean in English?', num: 'bull', opts: ['bull', 'cat', 'sun'] }, e: { show: '🐂 = ?', say: 'Toro is Spanish for which animal?', num: 'bull', opts: ['bull', 'cat', 'fish'] } },
    { k: 'lagoon', x: 76, z: 52, name: 'Flamingos', icon: '🦩', fact: 'Flamingos are pink because they eat tiny pink shrimps! They often stand on one leg.',
      h: { show: '9 × 1', say: '9 flamingos each stand on one leg. How many legs are touching the water?', num: 9 }, e: { show: '🦩🦩🦩🦩🦩🦩', say: 'Count the flamingos. How many?', num: 6 } },
    { k: 'sierra', x: -76, z: -70, name: 'Sierra Nevada', icon: '🏔️', fact: 'The Sierra Nevada mountains have snow on top, even near the sunny beaches! Nevada means snowy.',
      h: { show: '3479 → nearest 1000', say: 'The highest peak is 3,479 metres. What is that to the nearest thousand?', num: 3000, opts: [3000, 4000, 3500] }, e: { show: '❄️ = ?', say: 'Nevada means snowy. What colour is snow?', num: 'white', opts: ['white', 'green', 'red'] } }
  ];
  function esInfoNear(p){ var i, q; for (i = 0; i < ES_INFO.length; i++){ q = ES_INFO[i]; if (Math.abs(p.x - q.x) < 2.6 && Math.abs(p.z - q.z) < 2.6) return 'inf:' + i; } return ''; }
  function esInfoPosts(E){ ES_INFO.forEach(function(q){ var y = ISLE.groundAt(q.x, q.z); E('cyl', q.x, y + 1.1, q.z, 0.14, 2.2, 0.14, 0, [0.85, 0.85, 0.9]); E('box', q.x, y + 2.4, q.z, 1, 1, 0.12, 0, [0.14, 0.4, 0.9]); E('box', q.x, y + 2.52, q.z + 0.07, 0.14, 0.5, 0.02, 0, [1, 1, 1]); E('box', q.x, y + 2.15, q.z + 0.07, 0.14, 0.12, 0.02, 0, [1, 1, 1]); }); }
  function esInfoQ(i, kid){ var Q = ES_INFO[i][kid === 'harry' ? 'h' : 'e']; return { show: Q.show, say: Q.say, num: Q.num, opts: Q.opts ? Q.opts.slice().sort(function(){ return Math.random() - 0.5; }) : null }; }
