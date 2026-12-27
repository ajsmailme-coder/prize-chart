  /* ================= Star Island: a small 3D world the two of them explore together ================= */
  /* This part is plain sums with no drawing: the map, walking and jumping, the places to win stars and their questions.
     The drawing and the controls are further down, in the page part. Distances are in blocks; x runs east, z runs south, y is up. */
  var ISLE = (function(){
    var CELL = 2, X0 = -390, Z0 = -392, GW = 390, GH = 392, DEEP = -3, STEP = 0.65, RAD = 0.3, TALL = 1.35, SPEED = 7.4, JUMP = 8.3, GRAV = 23, LEASH = 26, STONE = 0.5;
    var STAR_IDS = ['r1', 'r2', 'r3', 'r4', 'hill', 'river', 'words'];
    var RINGS = [{ id: 'r1', x: -11, z: -3 }, { id: 'r2', x: 11, z: -3 }, { id: 'r3', x: -11, z: 10 }, { id: 'r4', x: 11, z: 10 }];
    var MEN = [[-3, -4.6], [0, -5.2], [3, -4.6]];                                 /* where a ring's three snowmen stand, from its middle */
    var CROSS = [
      { id: 'river', kind: 'count', x0: 23, dx: 2, cols: 6, lanes: [-4, 4] },     /* stepping stones east, to the East Isle */
      { id: 'words', kind: 'spell', x0: -23, dx: -2, cols: 7, lanes: [-4, 4] }    /* letter stones west, to the Word Islet */
    ];
    var HILL = { x: 0, z: -15, top: 4, py: 4.4, half: 1.2, plats: [[-4.3, -19.4], [0, -21.1], [4.3, -19.4]], steps: [[-7.5, 1], [-9.5, 2], [-11.5, 3]] };      /* steps: half-height blocks up the front, so the hill can be walked up */
    var PADS = [[37, -7], [45, -7]], BRIDGE = [[41, -11], [41, -13], [41, -15]], TEAM = { x: 41, z: -18 };
    var SPAWN = [[-2, 8], [2, 8], [-5, 9.5], [5, 9.5], [-8, 11], [8, 11]], TREE = { x: 0, z: -2 };
    var GEMS = [[-2, 5], [2, 5], [6, 0], [10, 0], [14, 0], [18, 0], [-6, 0], [-10, 0], [-14, 0], [-18, 0], [0, -6], [0, -8.6], [0, -10.6], [-6.5, 8.5], [6.5, 8.5], [-6.5, -4.2], [6.5, -4.2],
      [40, 3], [44, 2], [37, 0], [-41, 2.2], [-43, 2.2], [-41, -2.2], [-43, -2.2],
      [-24, -40], [-8, -46], [8, -46], [24, -40], [70, -10], [-70, -10], [100, 20], [-100, 0], [90, -70], [-90, -70], [0, -100], [20, 80], [-30, 112], [86, -86], [-88, 84], [104, 60], [60, 40], [-60, 40], [0, 110], [-40, -60], [-30, 30], [30, 30], [0, 48], [-44, -26], [44, -26], [-46, 28], [46, 28], [0, -56], [-14, 36], [14, 36]];
    /* The big outside: the Snow Village to the north and the Trick Park to the south, joined to the old island all round the bays. */
    var VILLAGE = { x: 0, z: -44 }, PARK = { x: 0, z: 40 };
    /* The places round the big land: each language has its own corner, and there is a library, a writing wall and the snack stands. */
    var AREAS = [
      { id: 'french', x: 84, z: -34, w: 26, d: 20, name: 'France', icon: '🇫🇷' },
      { id: 'spanish', x: -84, z: -34, w: 26, d: 20, name: 'Spain', icon: '🇪🇸' },
      { id: 'german', x: 50, z: -92, w: 26, d: 20, name: 'Germany', icon: '🇩🇪' },
      { id: 'library', x: -50, z: -92, w: 24, d: 18, name: 'Library', icon: '📚' },
      { id: 'wall', x: -70, z: 78, w: 22, d: 14, name: 'Writing Wall', icon: '✏️' },
      { id: 'snacks', x: 0, z: -66, w: 32, d: 14, name: 'Snack Street', icon: '🍿' },
      { id: 'meadow', x: 76, z: 78, w: 22, d: 18, name: 'Frog Meadow', icon: '🐸' }
    ];
    var PONDS = [[76, 92, 7, 4.5], [-100, 40, 6, 9], [30, 104, 9, 5]];
    /* The Center Parcs lazy river: a ring of water you float round in a rubber ring. Steps down from the bank both sides. */
    var RIVER = { x: -34, z: 92, r0: 7, r1: 10 };
    function riverR(x, z){ return Math.sqrt((x - RIVER.x) * (x - RIVER.x) + (z - RIVER.z) * (z - RIVER.z)); }
    function inRiver(x, z){ var r = riverR(x, z); return r > RIVER.r0 - 1.2 && r < RIVER.r1 + 1.2; }
    var FOREST = { x: 96, z: 42 }, YARD = { x: 96, z: 18 }, MINE = { x: -102, z: 66 }, FORGE = { x: -88, z: 66 }, TELE = { x: 0, z: 17 };
    var OAKS = [[88, 34], [92, 40], [100, 36], [104, 44], [90, 48], [98, 50], [86, 42], [106, 52], [94, 56], [102, 30]];
    var GOLD = [[-108, 60], [-104, 72], [-98, 58], [-96, 70], [-100, 76], [-106, 54]];
    /* Ice patches: on the snowy islands you slide about on them, and sometimes slip over. */
    /* Big rolling hills for whizzing down on bikes and scooters. Heights go up in half-steps you can walk up. */
    var HILLS = [[44, -44, 22, 4], [-56, 46, 22, 4], [40, 62, 20, 3.5]];
    function hillAt(x, z){ var best = 0, i, d, k; for (i = 0; i < HILLS.length; i++){ d = Math.sqrt((x - HILLS[i][0]) * (x - HILLS[i][0]) + (z - HILLS[i][1]) * (z - HILLS[i][1])); if (d < HILLS[i][2]){ k = HILLS[i][3] * 0.5 * (1 + Math.cos(Math.PI * d / HILLS[i][2])); if (ISL === 'volcano' && i === 0 && d < 4) k = HILLS[i][3] - 2.5; if (k > best) best = k; } } return Math.round(best * 2) / 2; }
    var ICE = [[10, 24, 3.5], [-12, 22, 3], [24, -30, 4], [-26, -26, 3.5], [40, 50, 4], [-46, 30, 3.5], [60, -60, 4.5], [-60, -48, 4], [8, -82, 4], [70, 0, 3], [-30, 60, 3.5], [100, 80, 4]];
    function onIce(x, z){ for (var i = 0; i < ICE.length; i++){ var dx = x - ICE[i][0], dz = z - ICE[i][1]; if (dx * dx + dz * dz < ICE[i][2] * ICE[i][2]) return true; } return false; }
    var PLOTS = [[88, 12], [94, 10], [100, 10], [106, 12], [88, 24], [106, 24], [92, 28], [102, 28]];
    var STANDS = [{ k: 'juice', x: -12, z: -66, name: 'Juice Bar', icon: '🧃' }, { k: 'taco', x: -4, z: -66, name: 'Taco Stand', icon: '🌮' }, { k: 'ice', x: 4, z: -66, name: 'Ice Cream', icon: '🍦' }, { k: 'pop', x: 12, z: -66, name: 'Popcorn', icon: '🍿' }];
    var TEACHERS = [{ id: 'fr', x: 84, z: -30 }, { id: 'es', x: -84, z: -30 }, { id: 'de', x: 50, z: -88 }];
    function inArea(x, z, pad){ return AREAS.some(function(A){ return Math.abs(x - A.x) < A.w / 2 + (pad || 0) && Math.abs(z - A.z) < A.d / 2 + (pad || 0); }); }
    var PARK_STEPS = [[-6, 34, 1, 2.2], [-3.6, 34, 2, 2.2], [-1.2, 34, 3, 2.2], [1.2, 34, 4, 2.2], [4, 34, 3, 2.2], [7, 34, 2, 2.2], [9.4, 34, 1, 2.2],
      [-7, 42, 1.2, 2.4], [-3, 44, 2.4, 2.4], [1, 46, 3.6, 2.4], [5, 44, 4.8, 2.4], [9, 42, 6, 2.6], [12.6, 39, 4.6, 2.4], [-11, 38, 2, 2.4]];
    /* Bikes, scooters and prams left about: walk up to one to ride it (or push it). */
    var RIDES = [{ k: 'bike', x: 5, z: 12 }, { k: 'scooter', x: -5, z: 12 }, { k: 'pram', x: -8, z: -40 }, { k: 'bike', x: -12, z: -38.5 }, { k: 'bike', x: 12, z: -38.5 }, { k: 'scooter', x: 8, z: -40 },
      { k: 'scooter', x: -16, z: 30 }, { k: 'bike', x: 16, z: 30 }, { k: 'scooter', x: 18, z: 48 }, { k: 'pram', x: -20, z: 48 }, { k: 'bike', x: -40, z: 22 }, { k: 'scooter', x: 40, z: 22 }, { k: 'plane', x: 30, z: 36 }, { k: 'plane', x: -30, z: 36 }, { k: 'boat', x: 0, z: 120 }, { k: 'boat', x: 110, z: 0 }, { k: 'boat', x: -110, z: -20 },
      { k: 'pol', x: 14, z: 20 }, { k: 'fire', x: 18, z: 20 }, { k: 'amb', x: 22, z: 20 }, { k: 'zip', x: 14, z: 20 }, { k: 'bolt', x: 18, z: 20 }, { k: 'comet', x: 22, z: 20 }];      /* the police car, the fire engine and the ambulance wait at the rescue station, which the game places on each island */
    var RIDE_SPEED = { bike: 1.75, scooter: 1.45, pram: 0.85, plane: 2.5, boat: 2.3, pol: 2.15, fire: 1.8, amb: 1.95, zip: 3, bolt: 3, comet: 3 };
    /* The big ones: how wide and long they are (half of it), so they stop at a wall with their nose and not with their driver's. */
    var BIGS = { pol: { w: 0.95, l: 2.3 }, fire: { w: 1.1, l: 3.1 }, amb: { w: 1.05, l: 2.7 }, zip: { w: 0.98, l: 2.35, car: 1 }, bolt: { w: 0.98, l: 2.35, car: 1 }, comet: { w: 0.98, l: 2.35, car: 1 } };
    var MOUNT_SPEED = { board: 1.5, pony: 1.6, deer: 1.7, unicorn: 1.8 };      /* a child's own ride from the coin shop: on whenever p.mount is set */
    /* A boat starts on the water just off the nearest beach to where it is listed. */
    function toWater(rd){
      var best = null, bd = 1e9, x, z, a, d;
      for (d = 0; d < 90 && !best; d += 3) for (a = 0; a < 24; a++){ x = Math.round(rd.x * (1 - d / 140) + Math.sin(a / 24 * 6.283) * d); z = Math.round(rd.z * (1 - d / 140) + Math.cos(a / 24 * 6.283) * d);
        if (groundAt(x, z) < -0.6 && (groundAt(x + 2.5, z) >= 0.3 || groundAt(x - 2.5, z) >= 0.3 || groundAt(x, z + 2.5) >= 0.3 || groundAt(x, z - 2.5) >= 0.3)){ var dd = (x - rd.x) * (x - rd.x) + (z - rd.z) * (z - rd.z); if (dd < bd){ bd = dd; best = [x, z]; } } }
      if (best){ rd.x = best[0]; rd.z = best[1]; }
    }
    var NPC_HOMES = [[-30, -30], [26, -34], [-36, 18], [34, 22], [-10, -44], [12, -50], [-18, 40], [20, 44]];
    var LOOKALIKE = { a: 'eo', b: 'dp', c: 'eo', d: 'bp', e: 'ai', f: 'tl', g: 'qy', h: 'nk', i: 'lj', j: 'iy', k: 'hx', l: 'it', m: 'nw', n: 'mu', o: 'ac', p: 'qb', q: 'pg', r: 'nv', s: 'zc', t: 'fl', u: 'nv', v: 'uw', w: 'vm', x: 'kz', y: 'gv', z: 'sx' };
    var HGT = null, DECOR = null, SOLID = null, PF = 0, PW = false, PS = false;

    /* ---------- the map: one height for every 2 by 2 square. Water is anything below 0. ---------- */
    function cellH(cx, cz){
      var d = Math.sqrt(cx * cx + cz * cz * 1.08), a = Math.atan2(cz, cx), edge = 21.6 + 1.2 * Math.sin(3 * a + 0.6) + 0.8 * Math.sin(5 * a + 2.1), h = DEEP, ax = Math.abs(cx), az = Math.abs(cz), dh;
      if (d < edge) h = d > edge - 3 ? 0.4 : 1;
      if (az < 9 && ax < 22) h = Math.max(h, ax > 19 ? 0.4 : 1);                               /* straight shores where the stones start */
      if (az < 10 && ax > 22 && ax < 34) h = DEEP;                                             /* the two channels */
      dh = Math.sqrt(cx * cx + (cz + 15) * (cz + 15));
      if (h >= 1){ if (dh < 2.9) h = 4; else if (dh < 5.2) h = 3; else if (dh < 7.6) h = 2; }  /* Jump Hill */
      if (cx > 34 && cx < 48 && az < 10) h = (cx < 36 || cx > 46 || az > 8) ? 0.4 : 1;         /* East Isle */
      if (cx > 38 && cx < 44 && cz > -20 && cz < -16) h = 0.9;                                 /* Star Rock */
      if (cx < -36 && cx > -48 && az < 8) h = (cx > -38 || cx < -46 || az > 6) ? 0.4 : 1;      /* Word Islet */
      return bigLand(cx, cz, h);
    }
    /* The big land round the old island: a wide rounded square, with the two bays left as water so the islets stay islands. */
    function bigLand(cx, cz, h){
      var a = Math.atan2(cz, cx), ex = Math.abs(cx) / (118 + 4 * Math.sin(4 * a + 1)), ez = Math.abs(cz) / (120 + 4 * Math.sin(3 * a + 2)), e = ex * ex * ex * ex + ez * ez * ez * ez, az = Math.abs(cz), ax = Math.abs(cx);
      if (h >= 0) return h;
      if (onTiles(cx, cz)) return 1;
      if (e >= 1) return zoneLand(cx, cz, h);
      var rr = riverR(cx, cz);
      if (rr < RIVER.r1 + 2.5){ if (rr < RIVER.r0 - 2) return 1; if (rr < RIVER.r0 - 1) return 0.4; if (rr < RIVER.r0) return -0.1; if (rr < RIVER.r1) return -0.6; if (rr < RIVER.r1 + 1) return -0.1; if (rr < RIVER.r1 + 2) return 0.4; return 1; }
      if (az < 14 && ax > 21 && ax < 56) return h;                                              /* the bays */
      if (ax > 56 && ax < 60 && az < 14) return 0.4;                                            /* a beach at the end of each bay */
      for (var w = 0; w < PONDS.length; w++){ var pd = PONDS[w], qx = (cx - pd[0]) / pd[2], qz = (cz - pd[1]) / pd[3]; if (qx * qx + qz * qz < 1) return qx * qx + qz * qz > 0.6 ? 0.4 : h; }
      if (cx > 30 && cx < 52 && cz > -24 && cz < -10) return h;                                 /* water round Star Rock */
      if (e > 0.86 || (az < 17 && ax > 21 && ax < 59)) return 0.4;
      return SPAIN ? spainLand(cx, cz, 1 + hillAt(cx, cz)) : 1 + hillAt(cx, cz);
    }
    /* ---------- the four lands round the island (Adam, Dec 2026: "the map 10 times bigger", "areas with things to do") ----------
       Across a channel from the old island, reached by four long bridges on the main paths, a wide ring of land three times
       further out (about ten times the ground): Snowy Subtractions to the north, Megaland Multiplication to the east,
       the Maths Forest to the south and Woodland Words to the west. Each has its own ground, trees and houses of questions. */
    var ZONES = [
      { id: 'snow', name: 'Snowy Subtractions', icon: '❄️', q: 'sub', a: -Math.PI / 2 },
      { id: 'mega', name: 'Megaland Multiplication', icon: '✖️', q: 'mult', a: 0 },
      { id: 'forest', name: 'Maths Forest', icon: '🌲', q: 'add', a: Math.PI / 2 },
      { id: 'wood', name: 'Woodland Words', icon: '📚', q: 'words', a: Math.PI }
    ];
    function superE(cx, cz, rx, rz){ var ex = Math.abs(cx) / rx, ez = Math.abs(cz) / rz; return ex * ex * ex * ex + ez * ez * ez * ez; }
    function outerE(cx, cz){ var a = Math.atan2(cz, cx); return superE(cx, cz, 366 + 10 * Math.sin(5 * a + 0.4), 366 + 10 * Math.sin(4 * a + 1.3)); }
    /* The Zoo (Adam, 24 Dec 2026): a big square of land in the north-west, between the snow and the woods. */
    var ZOO = { id: 'zoo', name: 'Zoo', icon: '🦁', q: 'zoo', x0: -326, x1: -144, z0: -276, z1: -144 };
    function inZoo(x, z){ return x > ZOO.x0 && x < ZOO.x1 && z > ZOO.z0 && z < ZOO.z1; }
    function zoneOf(x, z){
      if (superE(x, z, 150, 150) < 1 || outerE(x, z) >= 1) return null;
      if (inZoo(x, z)) return ZOO;
      var a = Math.atan2(z, x), best = null, bd = 9;
      ZONES.forEach(function(Z){ var d = Math.abs(Math.atan2(Math.sin(a - Z.a), Math.cos(a - Z.a))); if (d < bd){ bd = d; best = Z; } });
      return best;
    }
    function onBridge(cx, cz){ var ax = Math.abs(cx), az = Math.abs(cz); return (az < 4 && ax > 100 && ax < 170) || (ax < 4 && az > 100 && az < 170); }
    /* Stepping tiles across the water to Wonderland (south-east): jump from tile to tile; a splash puts you back on the last one. */
    function onTiles(cx, cz){ var ix = Math.round((cx - 95) / 2), iz = Math.round((cz - 95) / 2); if (ix < 0 || iz < 0 || ix > 18 || iz > 18) return false; return ix % 3 < 2 && iz % 3 < 2 && Math.floor(ix / 3) === Math.floor(iz / 3); }
    var WONDER = { x: 152, z: 152 };
    function zoneLand(cx, cz, h){
      var ei = superE(cx, cz, 150, 150), eo = outerE(cx, cz), hh;
      if (onTiles(cx, cz)) return 1;
      if (onBridge(cx, cz) && ei < 1.35) return (Math.abs(cx) < 4 ? Math.abs(cx) : Math.abs(cz)) < 3.2 ? 1 : 0.4;
      if (ei < 1 || eo >= 1) return h;
      if (ei < 1.12 || eo > 0.86) return 0.4;                                                       /* beaches */
      hh = Math.sin(cx * 0.031 + 1.2) * Math.cos(cz * 0.027 - 0.4) + Math.sin(cx * 0.013 - cz * 0.017) * 0.6;
      var Z = zoneOf(cx, cz);
      if (Z && Z.id === 'zoo') return 1;                                                           /* the zoo is flat */
      if (Z && Z.id === 'snow' && hh > 0.95) return 3;                                              /* snowy hills to slide about on */
      return hh > 1.05 ? 2 : 1;
    }
    /* trees for the four lands: snowy pines, a thick forest, autumn woodland and giant Megaland trees */
    function zoneDecor(out){
      var r = lcg(DSEED * 7 + 3), n0 = out.length, tries = 0, x, z, Z, gap, k, grid = {};
      var KIND = { snow: [0, 1, 8], forest: [0, 2, 7, 1, 2], wood: [5, 3, 5, 2, 4], mega: [4, 6, 2, 3] };
      while (out.length < n0 + 2600 && tries++ < 40000){
        x = Math.round((r() * 2 - 1) * 370 * 10) / 10; z = Math.round((r() * 2 - 1) * 370 * 10) / 10; Z = zoneOf(x, z);
        if (!Z || Z.id === 'zoo' || groundAt(x, z) < 1 || groundAt(x + 1.8, z) < 1 || groundAt(x - 1.8, z) < 1 || groundAt(x, z + 1.8) < 1 || groundAt(x, z - 1.8) < 1) continue;
        if (Math.abs(x) < 6 || Math.abs(z) < 6) continue;                                                 /* the long paths stay open */
        gap = Z.id === 'forest' ? 3.4 : Z.id === 'mega' ? 9 : 5.2;
        if (Z.id !== 'forest' && r() < 0.55) continue;
        var gk = Math.floor(x / 10) + ',' + Math.floor(z / 10), near = false, gi, gj;
        for (gi = -1; gi <= 1 && !near; gi++) for (gj = -1; gj <= 1 && !near; gj++) (grid[(Math.floor(x / 10) + gi) + ',' + (Math.floor(z / 10) + gj)] || []).forEach(function(o){ var dx = o.x - x, dz = o.z - z; if (dx * dx + dz * dz < gap * gap) near = true; });
        if (near) continue;
        k = KIND[Z.id]; (grid[gk] = grid[gk] || []).push({ x: x, z: z }); out.push({ t: 'pine', x: x, z: z, s: (Z.id === 'mega' ? 2.1 : 0.9) + Math.round(r() * 60) / 100, k: k[Math.floor(r() * k.length)], snow: Z.id === 'snow', zn: Z.id });
      }
    }
    /* ---------- each island has its own layout ----------
       The big places swap sides on the Ice Cave and the Volcano (a left-right mirror keeps every door facing the same way),
       and each island has its own hills, lakes, ice and scattering of trees, with a landmark of its own: the Snowy Peak,
       the Jungle Lagoon or the Volcano. The middle island with the rings stays the same everywhere. */
    var ISL = 'star', MX = 1, LANDMARK = null, DSEED = 29;
    var LAYOUT = {
      star: { mx: 1, hills: [[44, -44, 22, 4], [-56, 46, 22, 4], [40, 62, 20, 3.5]], ponds: [[76, 92, 7, 4.5], [-100, 40, 6, 9], [30, 104, 9, 5]], ice: [], seed: 29, mark: null },
      ice: { mx: -1, hills: [[-86, -66, 18, 6], [24, 96, 16, 3.5], [-88, 10, 14, 3]], ponds: [[76, 92, 7, 4.5], [-100, 40, 6, 9]], ice: [[66, -74, 13], [-30, -92, 5], [60, 20, 5], [-50, 104, 4]], seed: 61, mark: { k: 'peak', x: -86, z: -66, name: 'Snowy Peak', icon: '🏔️' } },
      jungle: { mx: 1, hills: [[-84, -66, 18, 5], [80, -70, 15, 4], [40, 62, 20, 3.5]], ponds: [[76, 92, 7, 4.5], [24, 96, 13, 8], [-88, 12, 9, 7], [-100, 40, 6, 9]], ice: [], seed: 83, mark: { k: 'lagoon', x: 24, z: 96, name: 'Jungle Lagoon', icon: '🌴' } },
      spain: { mx: 1, spain: true, hills: [[-100, -86, 22, 7], [-80, -112, 12, 3], [52, -58, 16, 4], [-60, 40, 16, 3.5]], ponds: [[76, 62, 9, 6]], ice: [], seed: 151, mark: { k: 'cathedral', x: 90, z: -64, name: 'La Catedral', icon: '⛪' },
        groups: { mine: [0, -20], river: [-30, 58] } },
      texas: { mx: 1, spain: true, texas: true, hills: [[-100, -86, 22, 6], [-80, -112, 12, 3], [52, -58, 16, 4], [-60, 40, 14, 3], [100, -100, 14, 5]], ponds: [[76, 62, 9, 6]], ice: [], seed: 233, mark: { k: 'cathedral', x: 90, z: -64, name: 'The Alamo', icon: '🏰' },
        groups: { mine: [0, -20], river: [-30, 58] } },
      volcano: { mx: -1, hills: [[78, -70, 18, 8], [-86, 12, 14, 3], [24, 96, 16, 3]], ponds: [[76, 92, 7, 4.5], [-100, 40, 6, 9]], ice: [], seed: 107, mark: { k: 'volcano', x: 78, z: -70, name: 'The Volcano', icon: '🌋' } }
    };
    var BASE = null;
    function core(x, z){ return Math.abs(x) < 50 && Math.abs(z) < 26; }
    function mir(x, z){ return MX < 0 && !core(x, z) ? -x : x; }
    function fill(arr, list){ arr.length = 0; list.forEach(function(q){ arr.push(q.slice()); }); }
    function moveAll(arr, list){ fill(arr, list); arr.forEach(function(q){ q[0] = mir(q[0], q[1]); }); }
    function moveObj(o, b){ o.x = mir(b.x, b.z); o.z = b.z; }
    function setIsland(id){
      var L = LAYOUT[id] || LAYOUT.star, ice0;
      if (!BASE){ ice0 = ICE.map(function(q){ return q.slice(); });
        BASE = { areas: AREAS.map(function(a){ return { x: a.x, z: a.z, name: a.name, icon: a.icon }; }), teach: TEACHERS.map(function(a){ return { id: a.id, x: a.x, z: a.z }; }), stands: STANDS.map(function(a){ return { x: a.x, z: a.z, name: a.name, icon: a.icon }; }),
          rides: RIDES.map(function(a){ return { x: a.x, z: a.z }; }), river: { x: RIVER.x, z: RIVER.z }, forest: { x: FOREST.x, z: FOREST.z }, yard: { x: YARD.x, z: YARD.z }, mine: { x: MINE.x, z: MINE.z }, forge: { x: FORGE.x, z: FORGE.z },
          oaks: OAKS.map(function(q){ return q.slice(); }), gold: GOLD.map(function(q){ return q.slice(); }), plots: PLOTS.map(function(q){ return q.slice(); }), homes: NPC_HOMES.map(function(q){ return q.slice(); }), gems: GEMS.map(function(q){ return q.slice(); }), ice: ice0 }; }
      ISL = LAYOUT[id] ? id : 'star'; MX = L.mx; DSEED = L.seed; SPAIN = !!L.spain; TEXAS = !!L.texas; var PL = TEXAS ? TX_PLACES : ES_PLACES, SN = TEXAS ? TX_STANDS : ES_STANDS;
      LANDMARK = L.mark ? { k: L.mark.k, x: mir(L.mark.x, L.mark.z), z: L.mark.z, name: L.mark.name, icon: L.mark.icon } : null;
      AREAS.forEach(function(a, i){ moveObj(a, BASE.areas[i]); a.name = BASE.areas[i].name; a.icon = BASE.areas[i].icon; if (SPAIN && PL[a.id]){ a.x = PL[a.id][0]; a.z = PL[a.id][1]; a.name = PL[a.id][2]; a.icon = PL[a.id][3]; } });
      TEACHERS.length = 0; BASE.teach.forEach(function(b){ if (SPAIN && b.id !== 'es') return; var o = { id: b.id, x: b.x, z: b.z }; moveObj(o, b); if (SPAIN){ o.x = ES_PLACES.spanish[0] + 6; o.z = ES_PLACES.spanish[1] + 2; } TEACHERS.push(o); });
      STANDS.forEach(function(a, i){ moveObj(a, BASE.stands[i]); a.name = SPAIN ? SN[a.k][0] : BASE.stands[i].name; a.icon = SPAIN ? SN[a.k][1] : BASE.stands[i].icon; }); RIDES.forEach(function(a, i){ moveObj(a, BASE.rides[i]); });
      moveObj(RIVER, BASE.river); moveObj(FOREST, BASE.forest); moveObj(YARD, BASE.yard); moveObj(MINE, BASE.mine); moveObj(FORGE, BASE.forge);
      moveAll(OAKS, BASE.oaks); moveAll(GOLD, BASE.gold); moveAll(PLOTS, BASE.plots); moveAll(NPC_HOMES, BASE.homes); moveAll(GEMS, BASE.gems);
      moveAll(HILLS, L.hills); moveAll(PONDS, L.ponds); moveAll(ICE, BASE.ice.concat(L.ice));
      if (SPAIN && L.groups){ var gm = L.groups.mine; MINE.z += gm[1]; FORGE.z += gm[1]; GOLD.forEach(function(q){ q[1] += gm[1]; }); RIVER.x = L.groups.river[0]; RIVER.z = L.groups.river[1]; }
      HGT = null; DECOR = null; setWalls(null, null);
      RIDES.forEach(function(rd, i){ if (rd.k === 'boat'){ rd.x = BASE.rides[i].x; rd.z = BASE.rides[i].z; toWater(rd); } });
      if (SPAIN){ GEMS.forEach(nudge); NPC_HOMES.forEach(nudge); RIDES.forEach(function(rd){ var q = nudge([rd.x, rd.z]); rd.x = q[0]; rd.z = q[1]; }); }
      return ISL;
    }
    function areaOf(id){ return AREAS.filter(function(a){ return a.id === id; })[0]; }
  /*__SPAIN_LOGIC__*/
    function heights(){
      var i, j;
      if (!HGT){ HGT = []; for (j = 0; j < GH; j++) for (i = 0; i < GW; i++) HGT.push(cellH(X0 + CELL * i + 1, Z0 + CELL * j + 1)); }
      return HGT;
    }
    function groundAt(x, z){
      var i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL);
      return (i < 0 || j < 0 || i >= GW || j >= GH) ? DEEP : heights()[j * GW + i];
    }
    function lcg(seed){ var s = seed >>> 0; return function(){ s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
    /* Trees, rocks, lamps and presents. They are the same every game, and stay off the paths and away from the places to play. */
    function decor(){
      var r, out, tries, a, d, x, z;
      function free(x, z, gap, tall){
        var h = groundAt(x, z);
        if (tall && z > -8.5 && z < 14.5 && Math.abs(x) < 15.5) return false;                                       /* tall trees keep to the edges, out of the way of the view */
        if ((h !== 1 && h !== 0.4) || groundAt(x + 1.3, z) < 0.3 || groundAt(x - 1.3, z) < 0.3 || groundAt(x, z + 1.3) < 0.3 || groundAt(x, z - 1.3) < 0.3) return false;
        if (Math.abs(z) < 3 || (Math.abs(x) < 3 && z < 11) || x * x + z * z < 64) return false;                    /* the paths and the square */
        if (Math.abs(z) < 9.2 && Math.abs(x) > 15.5) return false;                                                  /* the shores by the stones */
        if (x * x + (z + 15) * (z + 15) < 88) return false;                                                         /* the hill */
        if (RINGS.some(function(g){ return Math.abs(x - g.x) < 5.6 && z > g.z - 7.6 && z < g.z + 5; })) return false;
        if (Math.abs(x) < 6 && z > 4 && z < 12) return false;                                                       /* where they start */
        if (GEMS.some(function(g){ return Math.abs(x - g[0]) < 1.9 && Math.abs(z - g[1]) < 1.9; })) return false;
        return !out.some(function(o){ var dx = o.x - x, dz = o.z - z; return dx * dx + dz * dz < gap * gap; });
      }
      if (DECOR) return DECOR;
      r = lcg(11); out = []; tries = 0;
      while (out.length < 22 && tries++ < 1500){ a = r() * 6.2832; d = 8 + r() * 13; x = Math.round(Math.cos(a) * d * 10) / 10; z = Math.round(Math.sin(a) * d * 10) / 10; if (free(x, z, 3.4, true)) out.push({ t: 'pine', x: x, z: z, s: 0.85 + Math.round(r() * 50) / 100 }); }
      tries = 0;
      while (out.length < 30 && tries++ < 1500){ a = r() * 6.2832; d = 8 + r() * 13; x = Math.round(Math.cos(a) * d * 10) / 10; z = Math.round(Math.sin(a) * d * 10) / 10; if (free(x, z, 2.6)) out.push({ t: 'rock', x: x, z: z, s: 0.5 + Math.round(r() * 35) / 100 }); }
      tries = 0; a = out.length + 10;
      while (out.length < a && tries++ < 1500){ d = r() * 6.2832; x = Math.round(Math.cos(d) * (7 + r() * 12) * 10) / 10; z = Math.round(Math.sin(d) * (7 + r() * 12) * 10) / 10; if (free(x, z, 2.4)) out.push({ t: 'bush', x: x, z: z, s: 0.8 + Math.round(r() * 40) / 100 }); }
      out.push({ t: 'pine', x: 45.2, z: 5.6, s: 1.05 }, { t: 'pine', x: 37.6, z: 6.4, s: 0.9 }, { t: 'rock', x: 44.6, z: -2.4, s: 0.6 },
        { t: 'pine', x: -39.6, z: -5.4, s: 1 }, { t: 'house', x: -44.8, z: -4.4, s: 1 }, { t: 'chest', x: -42, z: 0, s: 1 },
        { t: 'lamp', x: -5.6, z: 5.4, s: 1 }, { t: 'lamp', x: 5.6, z: 5.4, s: 1 }, { t: 'lamp', x: -5.6, z: -6.4, s: 1 }, { t: 'lamp', x: 5.6, z: -6.4, s: 1 },
        { t: 'lamp', x: 18.4, z: -7.6, s: 1 }, { t: 'lamp', x: -18.4, z: -7.6, s: 1 }, { t: 'lamp', x: 37, z: -3.4, s: 1 },
        { t: 'gift', x: -2.5, z: 0.3, s: 1, c: 0 }, { t: 'gift', x: 2.4, z: 0.1, s: 0.9, c: 1 }, { t: 'gift', x: -1.3, z: 1, s: 0.8, c: 2 }, { t: 'gift', x: 1.5, z: 1.1, s: 1.05, c: 3 });
      if (SPAIN) spainDecor(out); else bigDecor(out);
      zoneDecor(out);
      return (DECOR = out);
    }
    function bigDecor(out){
      var r = lcg(DSEED), tries = 0, a, d, x, z, i, n0 = out.length, NP = ISL === 'jungle' ? 300 : ISL === 'volcano' ? 120 : 230, NR = ISL === 'volcano' ? 120 : 60;
      function clear(x, z, gap){
        var h = groundAt(x, z);
        if (h !== 1 || groundAt(x + 1.6, z) !== 1 || groundAt(x - 1.6, z) !== 1 || groundAt(x, z + 1.6) !== 1 || groundAt(x, z - 1.6) !== 1) return false;
        if (Math.abs(x) < 30 && Math.abs(z) < 26) return false;                                   /* the old island keeps its own trees */
        if (Math.abs(x - VILLAGE.x) < 20 && Math.abs(z - VILLAGE.z) < 9) return false;
        if (Math.abs(x - PARK.x) < 19 && Math.abs(z - PARK.z) < 11) return false;
        if (inArea(x, z, 3)) return false;
        if (riverR(x, z) < RIVER.r1 + 5) return false;
        if (Math.abs(x - FOREST.x) < 16 && Math.abs(z - FOREST.z) < 16) return false;
        if (Math.abs(x - YARD.x) < 14 && Math.abs(z - YARD.z) < 10) return false;
        if (Math.abs(x - MINE.x) < 14 && Math.abs(z - MINE.z) < 14) return false;
        if (Math.abs(x - TELE.x) < 3 && Math.abs(z - TELE.z) < 3) return false;
        if (GEMS.some(function(g){ return Math.abs(x - g[0]) < 2.4 && Math.abs(z - g[1]) < 2.4; })) return false;
        if (NPC_HOMES.some(function(g){ return Math.abs(x - g[0]) < 3 && Math.abs(z - g[1]) < 3; })) return false;
        if (Math.abs(x) < 2.5 || Math.abs(z) < 2.5) return false;                                 /* the long paths */
        if (LANDMARK && LANDMARK.k !== 'lagoon' && Math.abs(x - LANDMARK.x) < 6 && Math.abs(z - LANDMARK.z) < 6) return false;
        return !out.some(function(o){ var dx = o.x - x, dz = o.z - z; return dx * dx + dz * dz < gap * gap; });
      }
      while (out.length < n0 + NP && tries++ < 20000){ x = Math.round((r() * 2 - 1) * 116 * 10) / 10; z = Math.round((r() * 2 - 1) * 118 * 10) / 10; if (clear(x, z, 4.2)) out.push({ t: 'pine', x: x, z: z, s: 0.9 + Math.round(r() * 60) / 100 }); }
      n0 = out.length; tries = 0;
      while (out.length < n0 + NR && tries++ < 8000){ x = Math.round((r() * 2 - 1) * 116 * 10) / 10; z = Math.round((r() * 2 - 1) * 118 * 10) / 10; if (clear(x, z, 3)) out.push({ t: 'rock', x: x, z: z, s: 0.5 + Math.round(r() * 50) / 100 }); }
      n0 = out.length; tries = 0;
      while (out.length < n0 + 70 && tries++ < 8000){ x = Math.round((r() * 2 - 1) * 116 * 10) / 10; z = Math.round((r() * 2 - 1) * 118 * 10) / 10; if (clear(x, z, 2.6)) out.push({ t: 'bush', x: x, z: z, s: 0.8 + Math.round(r() * 50) / 100 }); }
      /* the Snow Village: houses round a little square with lamps */
      [[-14, -48], [-6, -50], [6, -50], [14, -48]].forEach(function(q){ out.push({ t: 'house', x: VILLAGE.x + q[0], z: q[1], s: 1 }); });
      [[-10, -40], [10, -40], [-3.5, -40], [3.5, -40]].forEach(function(q){ out.push({ t: 'lamp', x: q[0], z: q[1], s: 1 }); });
      out.push({ t: 'gift', x: -1.6, z: -44.6, s: 1.1, c: 1 }, { t: 'gift', x: 1.4, z: -44.2, s: 0.9, c: 2 });
      /* the Trick Park: blocks to jump up, for super jumps and flips */
      for (i = 0; i < PARK_STEPS.length; i++) out.push({ t: 'step', x: PARK_STEPS[i][0], z: PARK_STEPS[i][1], h: PARK_STEPS[i][2], s: PARK_STEPS[i][3] });
      [[-14, 32], [14, 32], [-14, 47], [14, 47]].forEach(function(q){ out.push({ t: 'lamp', x: q[0], z: q[1], s: 1 }); });
      STANDS.forEach(function(st){ out.push({ t: 'stand', x: st.x, z: st.z - 1.2, s: 1, k: st.k }); });
      OAKS.forEach(function(q, i){ out.push({ t: 'oak', x: q[0], z: q[1], s: 1, i: i }); });
      GOLD.forEach(function(q, i){ out.push({ t: 'goldrock', x: q[0], z: q[1], s: 1, i: i }); });
      out.push({ t: 'forge', x: FORGE.x, z: FORGE.z, s: 1 }, { t: 'yardsign', x: YARD.x, z: YARD.z + 6, s: 1 }, { t: 'tele', x: TELE.x, z: TELE.z, s: 1 }, { t: 'mineentry', x: MINE.x - 6 * MX, z: MINE.z + 8, s: 1 });
      out.push({ t: 'library', x: areaOf('library').x, z: areaOf('library').z - 5, s: 1 }, { t: 'wall', x: areaOf('wall').x, z: areaOf('wall').z - 4, s: 1 });
      [['french', areaOf('french').x, areaOf('french').z - 8], ['spanish', areaOf('spanish').x, areaOf('spanish').z - 8], ['german', areaOf('german').x, areaOf('german').z - 8]].forEach(function(q){ out.push({ t: 'flag', x: q[1], z: q[2], s: 1, k: q[0] }); out.push({ t: 'stall', x: q[1] - 6, z: q[2] + 2, s: 1, k: q[0] }, { t: 'stall', x: q[1] + 6, z: q[2] + 2, s: 1, k: q[0] }); });
      [[-6, -60], [6, -60], [-18, -66], [18, -66]].forEach(function(q){ out.push({ t: 'lamp', x: q[0], z: q[1], s: 1 }); });
    }
    /* The things you cannot walk through, as boxes: [x0, x1, z0, z1, y0, y1]. */
    /* setWalls: the game tells the rules about what it builds itself – the houses, the castle, fences, treasure chests (add: more
       boxes) – and about trees it leaves out to make room for them (skip), so nothing is invisible and nothing can be walked through. */
    var WALL_SKIP = null, WALL_ADD = [], SG = null, CACTI = null;
    function setWalls(skip, add){ WALL_SKIP = skip || null; WALL_ADD = add || []; SOLID = null; SG = null; CACTI = null; }
    function gridSolids(){
      var S = solids(), i, b, a, c, k;
      SG = {};
      for (i = 0; i < S.length; i++){ b = S[i]; for (a = Math.floor(b[0] / 8); a <= Math.floor(b[1] / 8); a++) for (c = Math.floor(b[2] / 8); c <= Math.floor(b[3] / 8); c++){ k = a * 1000 + c; (SG[k] || (SG[k] = [])).push(b); } }
      return SG;
    }
    function solids(){
      if (SOLID) return SOLID;
      SG = null; CACTI = null;
      SOLID = [[TREE.x - 1.5, TREE.x + 1.5, TREE.z - 1.5, TREE.z + 1.5, 0, 9]];
      WALL_ADD.forEach(function(b){ SOLID.push(b); });
      HILL.steps.forEach(function(s){ SOLID.push([HILL.x - 1, HILL.x + 1, s[0] - 0.5, s[0] + 0.5, s[1], s[1] + 0.5]); });
      decor().forEach(function(o){
        var y = groundAt(o.x, o.z);
        if (WALL_SKIP && WALL_SKIP(o)) return;
        if (o.t === 'step'){ SOLID.push([o.x - o.s / 2, o.x + o.s / 2, o.z - o.s / 2, o.z + o.s / 2, y, y + o.h]); return; }
        if (o.t === 'library'){ SOLID.push([o.x - 7, o.x + 7, o.z - 3.5, o.z + 3.5, y, y + 7]); return; }
        if (o.t === 'wall'){ SOLID.push([o.x - 8, o.x + 8, o.z - 0.4, o.z + 0.4, y, y + 4]); return; }
        if (o.t === 'stand'){ SOLID.push([o.x - 1.6, o.x + 1.6, o.z - 0.7, o.z + 0.7, y, y + 1.2]); return; }
        if (o.t === 'stall'){ SOLID.push([o.x - 1.4, o.x + 1.4, o.z - 0.6, o.z + 0.6, y, y + 1.1]); return; }
        if (o.t === 'oak'){ SOLID.push([o.x - 0.4, o.x + 0.4, o.z - 0.4, o.z + 0.4, y, y + 1.2]); return; }
        if (o.t === 'goldrock'){ SOLID.push([o.x - 0.8, o.x + 0.8, o.z - 0.8, o.z + 0.8, y, y + 1.2]); return; }
        if (o.t === 'forge'){ SOLID.push([o.x - 1.2, o.x + 1.2, o.z - 1, o.z + 1, y, y + 1.4]); return; }
        if (o.t === 'tele' || o.t === 'yardsign' || o.t === 'mineentry') return;
        if (o.t === 'whouse'){ SOLID.push([o.x - 2.1, o.x + 2.1, o.z - 1.8, o.z + 1.8, y, y + 5]); return; }
        if (o.t === 'fountain'){ SOLID.push([o.x - 1.7 * o.s, o.x + 1.7 * o.s, o.z - 1.7 * o.s, o.z + 1.7 * o.s, y, y + 0.7]); return; }
        if (o.t === 'stage'){ SOLID.push([o.x - 5, o.x + 5, o.z - 3, o.z + 2, y, y + 0.6]); return; }
        if (o.t === 'station'){ SOLID.push([o.x - 9, o.x + 9, o.z + 0.5, o.z + 4.5, y, y + 6]); SOLID.push([o.x - 12, o.x + 12, o.z - 6.3, o.z - 3.7, y, y + 0.5]); return; }
        if (o.t === 'tunnel'){ SOLID.push([o.x - 2, o.x + 2, o.z - 4, o.z - 2, y, y + 6]); SOLID.push([o.x - 2, o.x + 2, o.z + 2, o.z + 4, y, y + 6]); return; }
        if (o.t === 'cathedral'){ SOLID.push([o.x - 8, o.x + 8, o.z - 6, o.z + 5, y, y + 22]); return; }
        if (o.t === 'windmill'){ SOLID.push([o.x - 1.3, o.x + 1.3, o.z - 1.3, o.z + 1.3, y, y + 6]); return; }
        if (o.t === 'bullsign'){ SOLID.push([o.x - 4, o.x + 4, o.z - 0.3, o.z + 0.3, y, y + 9]); return; }
        if (o.t === 'bar'){ SOLID.push([o.x - 3, o.x + 3, o.z - 1.6, o.z + 0.4, y, y + 1.2]); return; }
        if (o.t === 'lifeguard'){ SOLID.push([o.x - 0.7, o.x + 0.7, o.z - 0.7, o.z + 0.7, y, y + 3]); return; }
        if (o.t === 'pier'){ SOLID.push([o.x - 1.6, o.x + 1.6, o.z, ES.pier.z1, DEEP, 0.9]); return; }
        if (o.t === 'paella'){ SOLID.push([o.x - 1.3, o.x + 1.3, o.z - 1.3, o.z + 1.3, y, y + 0.9]); return; }
        if (o.t === 'sunshade' || o.t === 'net' || o.t === 'pitch' || o.t === 'bench') return;
        if (o.t === 'flag'){ SOLID.push([o.x - 0.2, o.x + 0.2, o.z - 0.2, o.z + 0.2, y, y + 7]); return; }
        if (o.k === 'mesq'){ SOLID.push([o.x - 0.7 * o.s, o.x + 0.7 * o.s, o.z - 0.7 * o.s, o.z + 0.7 * o.s, y, y + 0.95 * o.s]); return; }      /* a desert bush is low: you can jump over it */
        var w = o.t === 'pine' ? 0.5 * o.s : o.t === 'bush' ? 0.5 * o.s : o.t === 'rock' ? o.s : o.t === 'lamp' ? 0.22 : o.t === 'house' ? 1.6 : o.t === 'chest' ? 0.8 : 0.46 * o.s;
        var top = o.t === 'pine' ? 4 : o.t === 'bush' ? 0.75 * o.s : o.t === 'rock' ? o.s * 1.15 : o.t === 'lamp' ? 3 : o.t === 'house' ? 5 : o.t === 'chest' ? 0.9 : 0.6 * o.s;
        SOLID.push([o.x - w, o.x + w, o.z - w, o.z + w, y, y + top]);
      });
      return SOLID;
    }

    /* ---------- standing, walls and falling ---------- */
    function stoneUp(L, col, row){ return L.st !== 'idle' && !L.gone[col][row]; }
    function stoneSafe(L, col, row){ return L.st === 'done' || col >= L.n || (col <= L.at && row === L.right[col]); }
    /* One point on the map. Sets PF, the highest floor that can be stepped onto from height y, and PW, whether something stands in the way. */
    function probe(g, x, z, y){
      if (!SOLID) solids();
      var S = (SG || gridSolids())[Math.floor(x / 8) * 1000 + Math.floor(z / 8)], i, b, h = groundAt(x, z), L, c, col, row, top;
      PF = DEEP; PW = false; PS = false;
      if (h > y + STEP) PW = true; else { PF = h; PS = h >= 0.3; }
      if (S) for (i = 0; i < S.length; i++){
        b = S[i];
        if (x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3]){ if (b[5] > y + STEP){ if (b[4] < y + TALL) PW = true; } else if (b[5] > PF){ PF = b[5]; PS = false; } }
      }
      if (!g) return;
      for (i = 0; i < g.lanes.length; i++){
        L = g.lanes[i]; c = CROSS[L.ci]; col = Math.round((x - c.x0) / c.dx); row = Math.round((z - L.z) / 2) + 1;
        if (col >= 0 && col < c.cols && row >= 0 && row <= 2 && stoneUp(L, col, row)){ if (STONE > y + STEP) PW = true; else if (STONE > PF){ PF = STONE; PS = stoneSafe(L, col, row); } }
      }
      if (g.bridge) for (i = 0; i < BRIDGE.length; i++){
        b = BRIDGE[i];
        if (Math.abs(x - b[0]) <= 1 && Math.abs(z - b[1]) <= 1){ if (STONE > y + STEP) PW = true; else if (STONE > PF){ PF = STONE; PS = true; } }
      }
      for (i = 0; i < 3; i++){
        b = HILL.plats[i]; top = HILL.py;
        if (!g.hill.gone[i] && Math.abs(x - b[0]) <= HILL.half && Math.abs(z - b[1]) <= HILL.half){ if (top > y + STEP){ if (top - 0.45 < y + TALL) PW = true; } else if (top > PF){ PF = top; PS = false; } }
      }
    }
    var RING9 = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
    function floorAt(g, x, z, y){
      var best = DEEP, i;
      for (i = 0; i < 9; i++){ probe(g, x + RING9[i][0] * RAD * 0.9, z + RING9[i][1] * RAD * 0.9, y); if (PF > best) best = PF; }
      return best;
    }
    function blockedAt(g, x, z, y){
      var i;
      for (i = 0; i < 5; i++){ probe(g, x + RING9[i][0] * RAD, z + RING9[i][1] * RAD, y); if (PW) return true; }
      return false;
    }
    /* ---------- things that stop you which aren't walls: people, animals, cars, parked bikes, bushes ----------
       The game fills g.round every step with whatever is near the children playing on this iPad: a circle { x, z, r }, or a box that can
       face any way { x, z, yaw, hw, hl }, each from height y0 to y1. You stop at it, or slide round it; it never moves out of your way. */
    function roundOut(g, p, ox, oz){
      var L = g.round, i, c, dx, dz, d, R0 = p.ride >= 0 && BIGS[g.rides[p.ride].k] ? BIGS[g.rides[p.ride].k].w + 0.25 : p.ride >= 0 || p.mount ? 0.5 : Math.max(RAD, p.big || 0), nx, nz, ux, uz, vn, cs, sn, lx, lz, qx, qz, hit = null, pass;
      if (!L || !L.length) return null;
      for (pass = 0; pass < 2; pass++) for (i = 0; i < L.length; i++){
        c = L[i];
        if (p.y > c.y1 - 0.02 || p.y + TALL < c.y0) continue;
        if (c.k === 'plant' && R0 > 0.8) continue;      /* a fire engine brushes through the bushes */
        dx = p.x - c.x; dz = p.z - c.z;
        if (c.hw){
          sn = Math.sin(c.yaw); cs = Math.cos(c.yaw); lx = dx * cs - dz * sn; lz = dx * sn + dz * cs;
          qx = Math.max(-c.hw, Math.min(c.hw, lx)); qz = Math.max(-c.hl, Math.min(c.hl, lz)); ux = lx - qx; uz = lz - qz; d = Math.sqrt(ux * ux + uz * uz);
          if (d >= R0) continue;
          if (c.k === 'train'){ ux = lx < 0 ? -1 : 1; uz = 0; lx = ux * (c.hw + R0); }
          else if (d > 1e-4){ ux /= d; uz /= d; lx = qx + ux * R0; lz = qz + uz * R0; }
          else if (c.hw - Math.abs(lx) < c.hl - Math.abs(lz)){ ux = lx < 0 ? -1 : 1; uz = 0; lx = ux * (c.hw + R0); }      /* right inside (a train ran into them): out by the nearest side */
          else { ux = 0; uz = lz < 0 ? -1 : 1; lz = uz * (c.hl + R0); }
          nx = c.x + lx * cs + lz * sn; nz = c.z - lx * sn + lz * cs; d = ux * cs + uz * sn; uz = -ux * sn + uz * cs; ux = d;
        } else {
          d = Math.sqrt(dx * dx + dz * dz); if (d >= c.r + R0) continue;
          if (d > 1e-4){ ux = dx / d; uz = dz / d; } else { ux = -Math.sin(p.yaw); uz = -Math.cos(p.yaw); }
          nx = c.x + ux * (c.r + R0); nz = c.z + uz * (c.r + R0);
        }
        if (blockedAt(g, nx, nz, p.y)){ if (blockedAt(g, ox, oz, p.y)) continue; nx = ox; nz = oz; }      /* a wall behind them: stay where they were */
        p.x = nx; p.z = nz; vn = p.vx * ux + p.vz * uz;
        if (vn < 0){ if (!hit || -vn > hit.v) hit = { c: c, v: -vn, ux: ux, uz: uz }; p.vx -= vn * ux; p.vz -= vn * uz; }
      }
      return hit;
    }
    /* A police car, fire engine or ambulance: is its nose (or its tail, or a side) in a wall there? */
    function bigHit(g, x, z, y, yaw, B){      /* how many of its corners and sides are in something */
      var fx = Math.sin(yaw), fz = Math.cos(yaw), i, q, n = 0;
      for (i = 0; i < 7; i++){ q = [[0.95, 0], [0.88, 0.7], [0.88, -0.7], [0.3, 0.8], [0.3, -0.8], [-0.8, 0.6], [-0.8, -0.6]][i]; probe(g, x + fx * B.l * q[0] + fz * B.w * q[1], z + fz * B.l * q[0] - fx * B.w * q[1], y + 0.25); if (PW || PF < -0.25) n++; }
      return n;
    }
    /* A giant (p.big = how wide): how much of them would be inside a real wall there? Steps and kerbs don't count. */
    function fatHit(g, p, x, z){ var i, n = 0; for (i = 0; i < 8; i++){ probe(g, x + RING8[i][0] * p.big, z + RING8[i][1] * p.big, p.y + 1); if (PW) n++; } return n; }
    var RING8 = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
    /* Which way can it go? Straight on, or – so nobody gets stuck on a tree – the smallest turn that takes it past. Null: there is no way round. */
    function bigWay(g, p, B, step){
      var was = bigHit(g, p.x, p.z, p.y, p.yaw, B), sd = p.steer < 0 ? -1 : 1, i, a, yw, x, z, k;
      for (i = 0; i < 11; i++){ a = i ? Math.ceil(i / 2) * 0.27 * (i % 2 ? sd : -sd) : 0; yw = p.yaw + a; k = Math.max(step * Math.cos(a), step * 0.35); x = p.x + Math.sin(yw) * k; z = p.z + Math.cos(yw) * k; if (!blockedAt(g, x, z, p.y) && floorAt(g, x, z, p.y) > -0.2 && bigHit(g, x, z, p.y, yw, B) <= was) return { x: x, z: z, a: a }; }
      return null;
    }
    /* Is there a cactus right where they bumped into something? (Texas) */
    function cactusBy(x, z){
      var i, o, d;
      if (!CACTI) CACTI = decor().filter(function(q){ return q.k === 'cactus' && q.t === 'pine' && !(WALL_SKIP && WALL_SKIP(q)); });
      for (i = 0; i < CACTI.length; i++){ o = CACTI[i]; d = 0.5 * o.s + RAD + 0.22; if (Math.abs(x - o.x) < d && Math.abs(z - o.z) < d) return o; }
      return null;
    }
    function turnTo(a, b, k){ var d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * Math.min(1, k); }
    /* ---------- tricks: flips, super jumps, rolls and side steps ---------- */
    var TRICK_T = { flip: 0.62, back: 0.66, sup: 1.05, roll: 0.5, side: 0.3 };
    var ACT_T = { hi5: 1.3, dance: 4.5, arm: 14, cheer: 1.6 };
    function tricks(g, p, c, m){
      var on = p.ground || p.coy > 0, dir;
      if (p.ride >= 0 && BIGS[g.rides[p.ride].k]){ c.sup = c.roll = false; c.side = 0; return; }      /* no super jumps in a fire engine */
      if (c.sup){ c.sup = false; if (on){ p.vy = JUMP * 1.6; p.ground = false; p.coy = 0; p.air = 0; p.dbl = false; p.trick = { k: 'sup', t: 0 }; g.ev.push({ k: 'trick', p: p.id, t: 'sup' }); } }
      if (c.roll && (p.ride >= 0 || p.mount)) c.roll = false;
      if (c.roll){ c.roll = false; if (p.ground && !(p.roll > 0)){ if (m > 0.2) p.yaw = Math.atan2(c.mx, c.mz); p.roll = 0.42; p.trick = { k: 'roll', t: 0 }; g.ev.push({ k: 'trick', p: p.id, t: 'roll' }); } }
      if (c.side){ dir = c.side; c.side = 0; if (p.ground && !(p.dash > 0)){ p.dash = 0.2; p.dvx = (c.sx != null ? c.sx : -Math.cos(p.yaw) * dir) * 11; p.dvz = (c.sz != null ? c.sz : Math.sin(p.yaw) * dir) * 11; c.sx = c.sz = null; p.trick = { k: 'side', t: 0, d: dir }; g.ev.push({ k: 'trick', p: p.id, t: 'side' }); } }
    }
    /* The somersault: a second tap of Jump in the air. Running, it is a forward flip; standing, a back flip. */
    function flipNow(g, p, m){
      p.dbl = true; p.vy = JUMP * 0.85; p.jbuf = 0;
      p.trick = { k: m > 0.3 ? 'flip' : 'back', t: 0 };
      if (p.trick.k === 'back'){ p.vx -= Math.sin(p.yaw) * 2.5; p.vz -= Math.cos(p.yaw) * 2.5; }
      g.ev.push({ k: 'trick', p: p.id, t: p.trick.k });
    }
    /* One player, one small step of time: walk, bump into things, jump, fall, and pop back to dry land after a splash. */
    function stepPlayer(g, p, dt){
      var c = p.ctl, m = Math.sqrt(c.mx * c.mx + c.mz * c.mz), k = Math.min(1, dt * 12), tx, tz, nx, nz, f, sp;
      if (p.dead > 0){
        p.dead -= dt;
        if (p.dead <= 0){ p.x = p.safe.x; p.y = p.safe.y; p.z = p.safe.z; p.vx = p.vy = p.vz = 0; p.ground = true; p.dead = 0; g.ev.push({ k: 'back', p: p.id }); }
        return;
      }
      if (m > 1){ c.mx /= m; c.mz /= m; m = 1; }
      if (p.trick){ p.trick.t += dt; if (p.trick.t >= TRICK_T[p.trick.k]) p.trick = null; }
      if (p.act){ p.act.t += dt; if (p.act.k === 'dance' && m > 0.5 && p.act.t > 0.5) p.act.t = 99; if (p.act.k !== 'arm' && p.act.t >= ACT_T[p.act.k]) endAct(g, p); }
      if (p.act){ c.mx = c.mz = 0; m = 0; c.jump = c.roll = c.sup = false; c.side = 0; }
      if (p.hurt > 0){ p.hurt -= dt; if (p.hurt > 0.75){ c.mx = c.mz = 0; m = 0; c.jump = c.jump2 = c.roll = c.sup = false; c.side = 0; p.jbuf = p.fbuf = 0; } }
      tricks(g, p, c, m);
      tx = c.mx * SPEED; tz = c.mz * SPEED; if (p.fast && !(p.ride >= 0) && !p.mount){ tx *= p.fast; tz *= p.fast; }
      if (p.ride >= 0){ f = RIDE_SPEED[g.rides[p.ride].k] || 1; var ahead = groundAt(p.x + p.vx * 0.25, p.z + p.vz * 0.25), here = groundAt(p.x, p.z); if (p.ground && ahead < here - 0.1){ p.boost = Math.min(2.2, (p.boost || 1) + dt * 1.6); } else p.boost = Math.max(1, (p.boost || 1) - dt * (ahead > here + 0.1 ? 2 : 0.8)); f *= p.boost; if (p.boost > 1.8 && !p.wheee){ p.wheee = true; g.ev.push({ k: 'wheee', p: p.id }); } else if (p.boost < 1.3) p.wheee = false; tx *= f; tz *= f; }
      else if (p.mount && MOUNT_SPEED[p.mount]){ tx *= MOUNT_SPEED[p.mount]; tz *= MOUNT_SPEED[p.mount]; }
      var BG = p.ride >= 0 ? BIGS[g.rides[p.ride].k] : null;
      if (BG){      /* they steer like a car: the wheels turn the nose round, and it goes the way the nose points */
        if (p.turbo > -3) p.turbo -= dt;
        if (c.jump || c.jump2){ c.jump = c.jump2 = false; if (!BG.car) g.ev.push({ k: 'horn', p: p.id, r: g.rides[p.ride].k }); else if (!(p.turbo > -1.5)){ p.turbo = 1.8; g.ev.push({ k: 'horn', p: p.id, r: g.rides[p.ride].k }); } }      /* Jump is the siren */
        c.sup = c.roll = false; c.side = 0; p.steer = 0;
        if (m > 0.05){
          var go = Math.atan2(tx, tz), ty = turnTo(p.yaw, go, 1) - p.yaw, tm = Math.min(Math.abs(ty), dt * (p.speed > 2 ? 3 : 4.2)), pw = Math.sqrt(tx * tx + tz * tz) * Math.max(0.3, Math.cos(Math.min(1.5, Math.abs(ty)))); if (BG.car) pw = Math.min(SPEED * 4.6, pw * (p.turbo > 0 ? 1.5 : 1));
          if (p.rev > 0){ p.rev -= dt; pw = -5; }      /* nose against something: back out, still turning the way they want to go */
          p.yaw += ty < 0 ? -tm : tm; p.steer = Math.max(-1, Math.min(1, ty * 1.6)); tx = Math.sin(p.yaw) * pw; tz = Math.cos(p.yaw) * pw;
        }
      }
      if (p.roll > 0){ p.roll -= dt; tx = Math.sin(p.yaw) * SPEED * 1.9; tz = Math.cos(p.yaw) * SPEED * 1.9; k = Math.min(1, dt * 20); }
      else if (p.dash > 0){ p.dash -= dt; tx = p.dvx; tz = p.dvz; k = Math.min(1, dt * 30); }
      else if (BG){ k = Math.min(1, dt * (m > 0.05 ? 3.6 : 5)); var vf = p.vx * Math.sin(p.yaw) + p.vz * Math.cos(p.yaw); p.vx = Math.sin(p.yaw) * vf; p.vz = Math.cos(p.yaw) * vf; }      /* no sliding sideways */
      else k = Math.min(1, dt * (m > 0.05 ? 9 : 14));          /* speeds up smoothly, stops quickly when the stick is let go */
      p.ice = !!g.icy && p.ground && onIce(p.x, p.z) && p.ride < 0;
      if (p.ice){ k = Math.min(1, dt * 1.3); if (!(p.slip > 0) && Math.sqrt(p.vx * p.vx + p.vz * p.vz) > 3.5 && g.rnd() < dt * 0.6){ p.slip = 1.1; g.ev.push({ k: 'slip', p: p.id }); } }
      if (p.slip > 0){ p.slip -= dt; tx = p.vx * 0.97; tz = p.vz * 0.97; k = 1; }
      if (p.hurt > 0.75) k = Math.min(1, dt * 2.2);      /* bounced off something prickly: they fly back a little way before their feet are their own again */
      p.vx += (tx - p.vx) * k; p.vz += (tz - p.vz) * k;
      var BT = p.ride >= 0 && g.rides[p.ride].k === 'boat', ox = p.x, oz = p.z, PL = p.ride >= 0 && g.rides[p.ride].k === 'plane', v0 = Math.sqrt(p.vx * p.vx + p.vz * p.vz), wx = p.vx, wz = p.vz, stuck = false, hit = null, cac;
      if (BG){
        var bs = Math.sqrt(p.vx * p.vx + p.vz * p.vz) * dt, bw, bk = p.vx * Math.sin(p.yaw) + p.vz * Math.cos(p.yaw) < 0;
        if (bk){      /* going backwards */
          nx = p.x + p.vx * dt; nz = p.z + p.vz * dt;
          if (blockedAt(g, nx, nz, p.y) || floorAt(g, nx, nz, p.y) < -0.2 || bigHit(g, nx, nz, p.y, p.yaw, BG) > bigHit(g, p.x, p.z, p.y, p.yaw, BG)){ p.rev = 0; p.vx = p.vz = 0; p.jam = 0; } else { p.x = nx; p.z = nz; }
        } else if (bs > 1e-4){
          bw = bigWay(g, p, BG, bs);
          if (!bw){ stuck = true; p.vx *= 0.3; p.vz *= 0.3; }
          else { p.x = bw.x; p.z = bw.z; if (bw.a){ p.yaw += Math.max(-dt * 5, Math.min(dt * 5, bw.a)); bs = bs / dt * Math.max(0.93, 1 - dt * 2); p.vx = Math.sin(p.yaw) * bs; p.vz = Math.cos(p.yaw) * bs; } }
        }
      } else {
      var FT = p.big > 0.32 && !(p.ride >= 0) ? fatHit(g, p, p.x, p.z) : -1;
      nx = p.x + p.vx * dt; if (!blockedAt(g, nx, p.z, p.y) && (FT < 0 || !p.vx || fatHit(g, p, nx, p.z) <= FT)) p.x = nx; else { p.vx = 0; stuck = true; }
      nz = p.z + p.vz * dt; if (!blockedAt(g, p.x, nz, p.y) && (FT < 0 || !p.vz || fatHit(g, p, p.x, nz) <= Math.max(FT, fatHit(g, p, p.x, p.z)))) p.z = nz; else { p.vz = 0; stuck = true; }
      }
      if (!BT && !(PL && p.alt > 1.6)) hit = roundOut(g, p, ox, oz);
      if (BG){ if (m > 0.3 && !(p.rev > 0) && Math.abs(p.x - ox) + Math.abs(p.z - oz) < dt * 1.6) p.jam = (p.jam || 0) + dt; else p.jam = 0; if (p.jam > 0.3){ p.jam = 0; p.rev = 0.9; g.ev.push({ k: 'beep', p: p.id }); } }
      if (stuck && v0 > 1.2 && !(p.hurt > 0) && !(PL && p.alt > 1.6) && (cac = cactusBy(p.x, p.z))){      /* ouch! */
        var cx1 = p.x - cac.x, cz1 = p.z - cac.z, cl = Math.sqrt(cx1 * cx1 + cz1 * cz1) || 1;
        p.hurt = 1.4; p.roll = 0; p.dash = 0; p.trick = null; p.vx = cx1 / cl * 7; p.vz = cz1 / cl * 7;
        if (p.ride < 0 && p.ground){ p.vy = 5; p.ground = false; p.coy = 0; p.air = 0; p.dbl = true; }
        g.ev.push({ k: 'ouch', p: p.id, x: cac.x, z: cac.z, w: 'cactus' });
      } else if ((stuck || hit) && v0 > 4.6 && !(p.bump > 0) && !(p.hurt > 0) && Math.sqrt(p.vx * p.vx + p.vz * p.vz) < v0 * 0.45){ p.bump = 0.9; g.ev.push({ k: 'bump', p: p.id, x: p.x + wx / v0 * 0.5, z: p.z + wz / v0 * 0.5, w: hit ? hit.c.k : 'wall' }); }
      if (p.bump > 0) p.bump -= dt;
      if (BT){
        /* the speed boat stays on the water: it stops at the shore */
        if (groundAt(p.x, p.z) > -0.25){ p.x = ox; p.z = oz; p.vx *= -0.2; p.vz *= -0.2; }
        if (Math.abs(p.x) > 388 || Math.abs(p.z) > 388){ p.x = Math.max(-388, Math.min(388, p.x)); p.z = Math.max(-388, Math.min(388, p.z)); }
        if (c.jump){ c.jump = false; p.vx *= 1.3; p.vz *= 1.3; }
        p.y = 0.05; p.vy = 0; p.ground = true; p.air = 0; p.jbuf = 0; p.coy = 0; PL = true;
      } else if (PL){
        /* the little plane: speed up and it takes off, slow down and it lands; Jump climbs higher. Over the sea it never comes down. */
        var gh = groundAt(p.x, p.z), base = Math.max(gh, 0, floorAt(g, p.x, p.z, p.y)), sp0 = Math.sqrt(p.vx * p.vx + p.vz * p.vz), want = sp0 > 4 ? 9 : 0;
        if (c.jump){ c.jump = false; p.climb = 1.2; }
        if (p.climb > 0){ p.climb -= dt; want += 6; }
        if (gh < 0.3) want = Math.max(want, 4);
        p.alt = Math.max(0, p.y - base);      /* how high above whatever is underneath: the ground, or a roof */
        p.alt += (want - p.alt) * Math.min(1, dt * (want > p.alt ? 0.9 : 0.6));
        p.y = base + p.alt; p.vy = 0; p.ground = p.alt < 0.25; p.air = 0; p.jbuf = 0; p.coy = 0;
      } else {
        if (c.jump2){ c.jump2 = false; p.fbuf = 0.35; }      /* two taps landed in the same moment (a slow iPad): the second is a somersault waiting to happen */
        if (c.jump){
          c.jump = false;
          if (!p.ground && p.coy <= 0 && !p.dbl && p.air > 0.06) flipNow(g, p, m);      /* a second tap in the air: a flip, and a little more height */
          else {
            if (p.jbuf > 0 || (!p.ground && p.coy <= 0 && !p.dbl)) p.fbuf = 0.35;      /* the second tap of a quick double tap came before they were properly off the ground: the flip follows in a moment */
            p.jbuf = 0.16;
          }
        } else if (p.jbuf > 0) p.jbuf -= dt;
        if (p.fbuf > 0){ p.fbuf -= dt; if (!p.ground && p.coy <= 0 && !p.dbl && p.air > 0.06){ p.fbuf = 0; flipNow(g, p, m); } }
        f = floorAt(g, p.x, p.z, p.y);
        if (p.ground){
          if (f < p.y - STEP){ p.ground = false; p.coy = 0.12; p.vy = 0; }
          else p.y = f;
        }
        if (!p.ground){
          if (p.coy > 0) p.coy -= dt;
          p.vy -= GRAV * dt; p.y += p.vy * dt; p.air += dt;
          f = floorAt(g, p.x, p.z, p.y);
          if (p.vy <= 0 && p.y <= f){ p.y = f; p.vy = 0; p.ground = true; p.dbl = false; if (p.trick && p.trick.k !== 'roll' && p.trick.k !== 'side') p.trick = null; if (p.air > 0.25) g.ev.push({ k: 'land', p: p.id, big: p.air > 0.9 }); p.air = 0; }
        }
        if (p.jbuf > 0 && (p.ground || p.coy > 0)){ p.vy = JUMP * (p.ride >= 0 ? 1 : p.hop || 1); p.ground = false; p.coy = 0; p.jbuf = 0; p.air = 0; g.ev.push({ k: 'jump', p: p.id }); }
      }
      sp = Math.sqrt(p.vx * p.vx + p.vz * p.vz);
      if (sp > 0.6 && !BG && !(p.dash > 0) && !(p.trick && p.trick.k === 'back')){ p.yaw = turnTo(p.yaw, Math.atan2(p.vx, p.vz), dt * 11); if (p.ground) p.walk += sp * dt * 1.9; }
      p.speed = sp;
      if (p.ground){ probe(g, p.x, p.z, p.y); if (PS && Math.abs(PF - p.y) < 0.02){ p.safe.x = p.x; p.safe.y = p.y; p.safe.z = p.z; } }
      if (p.ride >= 0){ var R2 = g.rides[p.ride]; R2.x = p.x; R2.z = p.z; R2.yaw = p.yaw; }
      if (inRiver(p.x, p.z) && p.ground && p.y < 0){ var rx = p.x - RIVER.x, rz = p.z - RIVER.z, rl = Math.sqrt(rx * rx + rz * rz) || 1, cur = p.y < -0.3 ? 3.4 : 1.2, nx2 = p.x - rz / rl * cur * dt, nz2 = p.z + rx / rl * cur * dt;      /* the current carries you round */
        if (!blockedAt(g, nx2, nz2, p.y)){ p.x = nx2; p.z = nz2; } p.swim = true; } else p.swim = false;
      if (!PL && p.y < -0.45 && !inRiver(p.x, p.z)){ if (p.ride >= 0) getOff(g, p, true); p.dead = 0.8; p.vx = p.vz = 0; p.splashes++; g.ev.push({ k: 'splash', p: p.id, x: p.x, z: p.z }); }
    }

    /* ---------- questions ---------- */
    function nextQ(g, p){
      if (p.qi >= p.qs.length){ p.qs = (p.qgen && !p.spell) ? p.qgen(12, g.rnd) :      /* questions made for this child's school year */
        p.spell ? spellGame(p, g.rnd) : p.kid === 'harry' ? harryGame({ tables: p.tables, op: p.op || 'both', questions: 12 }, g.rnd) : effieGame({ skills: p.skills, questions: 12 }, g.rnd); p.qi = 0; }
      return p.qs[p.qi++];
    }
    /* Three answers: the right one and two near misses. */
    /* Jungle: a word with one letter missing; the answers are letters. */
    function spellGame(p, rnd){
      var pool = wordPool(p), out = [], i, w, k, last = '';
      for (i = 0; i < 12 && pool.length; i++){
        w = pool[Math.floor(rnd() * pool.length)]; if (w === last && pool.length > 1){ i--; continue; } last = w;
        k = 1 + Math.floor(rnd() * (w.length - 1)); if (w.length <= 3) k = 1;
        out.push({ id: 'sp-' + w + k, letter: true, num: w.charAt(k), show: w.slice(0, k) + ' _ ' + w.slice(k + 1), say: 'Which letter is missing? ' + w + '.', fix: w });
      }
      return out;
    }
    function three(q, rnd){ if (q.opts && q.opts.length === 3) return shuffle(q.opts.slice(), rnd);      /* a question that brings its own three answers */
      if (q.letter){ var l = letterWrong(q.num, rnd, '').slice(0, 2); l.push(q.num); return shuffle(l, rnd); } var o = snowOptions(q, rnd).filter(function(v){ return v !== q.num; }).slice(0, 2); o.push(q.num); return shuffle(o, rnd); }
    /* Two wrong numbers for a counting stone: counting on by one by mistake, and one other near miss.
       A wrong stone never shows a number from the count itself, so the next number is only ever on the next row of stones. */
    function countWrong(v, s, rnd){
      var seen = {}, rest = [v - s + 1, v + 1, v - 1, v + 2, v - 2, v + 3].filter(function(x){ var ok = x > 0 && x % s !== 0 && !seen[x]; seen[x] = 1; return ok; }), a = rest.shift();
      return [a, pick(rest.slice(0, 3), rnd)];
    }
    /* Two wrong letters: one that looks or sounds like the right one, and one other. Never a letter that comes just before or after in the word. */
    function letterWrong(ch, rnd, avoid){
      var no = ch + (avoid || ''), like = (LOOKALIKE[ch] || 'ae').split('').filter(function(x){ return no.indexOf(x) < 0; }), abc = 'abcdefghijklmnopqrstuvwxyz', a = like.length ? like[Math.floor(rnd() * like.length)] : '', b = '', n = 0;
      while ((!a || no.indexOf(a) >= 0) && n++ < 60) a = abc.charAt(Math.floor(rnd() * 26));
      n = 0;
      while ((!b || b === a || no.indexOf(b) >= 0) && n++ < 60) b = abc.charAt(Math.floor(rnd() * 26));
      return [a, b];
    }
    function wordPool(p){ return (p.words && p.words.length ? p.words : TWORDS[p.kid]).filter(function(w){ return w.length >= 3 && w.length <= 7; }); }
    function stoneXZ(L, col, row){ var c = CROSS[L.ci]; return [c.x0 + c.dx * col, L.z + (row - 1) * 2]; }
    /* Sets a row of stones up for one child: counting in steps for the river, or the letters of a word for the Word Islet.
       The right stone in each row is never more than one place across from the last, so there is always a way to walk on. */
    function openLane(g, L, p){
      var c = CROSS[L.ci], r = g.rnd, seq = [], i, row, v, w, col, opt;
      if (c.kind === 'count'){ L.step = pick(p.steps && p.steps.length ? p.steps : (p.kid === 'harry' ? [3, 4] : [10, 2, 5]), r); for (i = 1; i <= c.cols; i++) seq.push(i * L.step); L.word = ''; }
      else { L.word = pick(wordPool(p), r); seq = L.word.split(''); L.step = 0; }
      L.n = seq.length; L.seq = seq; L.vals = []; L.right = []; L.gone = []; L.miss = []; L.at = -1; L.owner = p.id; L.st = 'live';
      row = Math.floor(r() * 3);
      for (col = 0; col < c.cols; col++){
        if (col < L.n){
          if (col){ opt = [row - 1, row, row + 1].filter(function(x){ return x >= 0 && x <= 2; }); row = pick(opt, r); }
          w = c.kind === 'count' ? countWrong(seq[col], L.step, r) : letterWrong(seq[col], r, (seq[col - 1] || '') + (seq[col + 1] || ''));
          v = [w[0], w[1], w[1]]; if (row === 0) v = [seq[col], w[0], w[1]]; else if (row === 1) v = [w[0], seq[col], w[1]]; else v = [w[0], w[1], seq[col]];
          L.vals.push(v); L.right.push(row);
        } else { L.vals.push(['', '', '']); L.right.push(-1); }
        L.gone.push([false, false, false]); L.miss.push(0);
      }
      g.ev.push({ k: 'lane', p: p.id, ci: L.ci, li: L.li });
    }

    /* ---------- a game ---------- */
    function newPlayer(kid, slot, o){
      var sp = SPAWN[slot] || SPAWN[0], y = groundAt(sp[0], sp[1]);
      o = o || {};
      return { id: kid, kid: kid, slot: slot, local: true, x: sp[0], y: y, z: sp[1], vx: 0, vy: 0, vz: 0, yaw: 0, speed: 0, ground: true, coy: 0, jbuf: 0, air: 0, dead: 0, ctl: { mx: 0, mz: 0, jump: false, roll: false, sup: false, side: 0 }, trick: null, act: null, ride: -1, emo: null, race: null, slip: 0, ice: false, dbl: false, roll: 0, dash: 0, dvx: 0, dvz: 0, safe: { x: sp[0], y: y, z: sp[1] },
        walk: 0, stars: 0, answered: 0, right: 0, gems: 0, splashes: 0, task: '', tables: (o.tables && o.tables.length) ? o.tables : [3], skills: o.skills || [], steps: o.steps || null, words: o.words || null, op: o.op || 'both', spell: !!o.spell, qgen: typeof o.qgen === 'function' ? o.qgen : null, qs: [], qi: 0 };
    }
    function newGame(kids, opts, rnd){
      var g = { t: 0, rnd: rnd || Math.random, players: [], stars: {}, got: 0, need: 0, team: false, bridge: false, lit: false, pad: [false, false], gems: {}, gemN: 0, ev: [], rings: [], lanes: [], lead: 0,
        hill: { owner: '', q: null, opts: [], gone: [false, false, false], gold: -1, miss: 0 } };
      opts = opts || {};
      kids.forEach(function(k, i){ g.players.push(newPlayer(k, i, opts[k])); });
      g.need = kids.length * STAR_IDS.length + 1;
      RINGS.forEach(function(r){ g.rings.push({ id: r.id, x: r.x, z: r.z, owner: '', q: null, opts: [], gone: [true, true, true], miss: 0, wait: 0, by: {} }); });
      RIDES.forEach(function(rd){ if (rd.k === 'boat' && groundAt(rd.x, rd.z) >= -0.6) toWater(rd); });
      g.rides = RIDES.map(function(r, i){ return { i: i, k: r.k, x: r.x, z: r.z, yaw: i * 1.3, by: '' }; });
      g.npcs = NPC_HOMES.map(function(hm, i){ return { i: i, x: hm[0], y: groundAt(hm[0], hm[1]), z: hm[1], yaw: i, tx: hm[0], tz: hm[1], st: 'idle', wait: 1 + i * 0.4, walk: 0, speed: 0, act: null, wins: 0 }; });
      CROSS.forEach(function(c, ci){ c.lanes.forEach(function(lz, li){ g.lanes.push({ ci: ci, li: li, z: lz, st: 'idle', owner: '', n: 0, seq: [], vals: [], right: [], gone: [], miss: [], at: -1, word: '', step: 0 }); }); });
      return g;
    }
    /* ---------- the friends from the league, out walking ---------- */
    function npcTarget(g, n){
      var hm = NPC_HOMES[n.i], k, a, d, x, z;
      for (k = 0; k < 12; k++){
        a = g.rnd() * 6.2832; d = 3 + g.rnd() * 11; x = hm[0] + Math.cos(a) * d; z = hm[1] + Math.sin(a) * d;
        if (groundAt(x, z) >= 0.9 && groundAt(x, z) <= 1 && !blockedAt(null, x, z, groundAt(x, z))){ n.tx = x; n.tz = z; return; }
      }
      n.tx = hm[0]; n.tz = hm[1];
    }
    function stepNpc(g, n, dt){
      var near = null, nd = 1e9, i, p, dx, dz, d, sp, nx, nz, f;
      for (i = 0; i < g.players.length; i++){ p = g.players[i]; if (p.dead > 0) continue; d = Math.sqrt((p.x - n.x) * (p.x - n.x) + (p.z - n.z) * (p.z - n.z)); if (d < nd){ nd = d; near = p; } }
      n.speed = 0;
      if (n.act && n.act.k === 'race'){
        n.act.t += dt; if (n.act.t < 1.6 || n.act.done) return;                                         /* "Ready, steady, go!" */
        dx = n.act.x - n.x; dz = n.act.z - n.z; d = Math.sqrt(dx * dx + dz * dz);
        if (d < 0.6){ n.act.done = true; return; }
        sp = RACE_SPEED[n.i]; n.x += dx / d * Math.min(d, sp * dt); n.z += dz / d * Math.min(d, sp * dt); n.y = groundAt(n.x, n.z); n.speed = sp; n.walk += sp * dt * 1.9; n.yaw = Math.atan2(dx, dz);
        return;
      }
      if (n.act){ n.act.t += dt; if (near && n.act.k !== 'cheer' && n.act.k !== 'sad') n.yaw = turnTo(n.yaw, Math.atan2(near.x - n.x, near.z - n.z), dt * 8); if (n.act.k !== 'arm' && n.act.t >= (ACT_T[n.act.k] || 1.6)) n.act = null; return; }
      if (near && nd < 3.6){ n.st = 'meet'; n.yaw = turnTo(n.yaw, Math.atan2(near.x - n.x, near.z - n.z), dt * 6); return; }
      if (n.st === 'meet'){ n.st = 'idle'; n.wait = 0.8; }
      if (n.st === 'idle'){ n.wait -= dt; if (n.wait <= 0){ npcTarget(g, n); n.st = 'walk'; } return; }
      dx = n.tx - n.x; dz = n.tz - n.z; d = Math.sqrt(dx * dx + dz * dz);
      if (d < 0.4){ n.st = 'idle'; n.wait = 1.5 + g.rnd() * 3; return; }
      sp = n.i === 7 ? 1.3 : n.i === 0 ? 3.4 : 2.2;                           /* Sleepy Sprocket dawdles; Turbo Tilly hurries */
      nx = n.x + dx / d * sp * dt; nz = n.z + dz / d * sp * dt; f = groundAt(nx, nz);
      if (f < 0.3 || f > n.y + STEP || blockedAt(null, nx, nz, n.y)){ n.st = 'idle'; n.wait = 0.5; return; }
      n.x = nx; n.z = nz; n.y = f; n.speed = sp; n.walk += sp * dt * 1.9; n.yaw = turnTo(n.yaw, Math.atan2(dx, dz), dt * 6);
    }
    /* The friend near enough to say hello to, or null. */
    function meet(g, p){ var best = null, bd = 3.6, i, n, d; if (!g.npcs || !p || p.dead > 0) return null; for (i = 0; i < g.npcs.length; i++){ n = g.npcs[i]; d = Math.sqrt((p.x - n.x) * (p.x - n.x) + (p.z - n.z) * (p.z - n.z)); if (d < bd){ bd = d; best = n; } } return best; }
    /* High five, dance or arm wrestle with a friend. Arm wrestling is a tapping race: each tap pulls one way, the friend pulls back. */
    var NPC_PULL = [0.62, 0.5, 0.42, 0.3, 0.6, 0.48, 0.38, 0.22];
    function startAct(g, p, n, k){
      if (!p || !n || p.act || n.act || p.ride >= 0 || p.dead > 0 || !p.ground || ['hi5', 'dance', 'arm'].indexOf(k) < 0) return false;
      p.vx = p.vz = 0; p.yaw = Math.atan2(n.x - p.x, n.z - p.z); p.trick = null;
      p.act = { k: k, t: 0, n: n.i, pos: 0 }; n.act = { k: k, t: 0, with: p.id };
      if (k === 'arm' || k === 'hi5'){ var dx = n.x - p.x, dz = n.z - p.z, d = Math.sqrt(dx * dx + dz * dz) || 1, want = k === 'arm' ? 1.5 : 1.15; n.x = p.x + dx / d * want; n.z = p.z + dz / d * want; n.yaw = Math.atan2(p.x - n.x, p.z - n.z); }
      g.ev.push({ k: 'act', p: p.id, a: k, n: n.i });
      return true;
    }
    /* A race to a flag: the friend picks a clear straight run, counts down, then off you both go. */
    var RACE_SPEED = [8.1, 6.6, 6.2, 5.6, 6.9, 6.4, 6, 4.6];
    function raceSpot(g, n){
      var k, a, d, x, z, ok, s;
      for (k = 0; k < 24; k++){
        a = g.rnd() * 6.2832; d = 18 + g.rnd() * 8; x = n.x + Math.sin(a) * d; z = n.z + Math.cos(a) * d; ok = true;
        for (s = 1; s <= 12 && ok; s++){ var sx = n.x + (x - n.x) * s / 12, sz = n.z + (z - n.z) * s / 12, h = groundAt(sx, sz); if (h < 0.9 || h > 1 || blockedAt(null, sx, sz, h)) ok = false; }
        if (ok) return [x, z];
      }
      return null;
    }
    function startRace(g, p, n){
      var at;
      if (!p || !n || p.act || n.act || p.race || p.ride >= 0 || p.dead > 0) return false;
      at = raceSpot(g, n); if (!at) return false;
      p.race = { n: n.i, x: at[0], z: at[1], t: 0 }; n.act = { k: 'race', t: 0, with: p.id, x: at[0], z: at[1] };
      g.ev.push({ k: 'race', p: p.id, n: n.i, x: at[0], z: at[1] });
      return true;
    }
    function raceStep(g, p, dt){
      var R = p.race, n, d;
      if (!R) return;
      R.t += dt; n = g.npcs[R.n];
      d = Math.sqrt((p.x - R.x) * (p.x - R.x) + (p.z - R.z) * (p.z - R.z));
      if (R.t > 1.6 && d < 1.6){ g.ev.push({ k: 'raced', p: p.id, n: R.n, won: true }); p.race = null; n.act = { k: 'sad', t: 0 }; n.wins = n.wins || 0; return; }
      if (n.act && n.act.k === 'race' && n.act.done){ g.ev.push({ k: 'raced', p: p.id, n: R.n, won: false }); p.race = null; n.act = { k: 'cheer', t: 0 }; return; }
      if (R.t > 40){ p.race = null; n.act = null; }
    }
    function armTap(g, p){ if (!p || !p.act || p.act.k !== 'arm' || p.act.done) return false; p.act.pos = Math.min(1, p.act.pos + 0.085); return true; }
    function armStep(g, p, dt){
      var A = p.act, n;
      if (!A || A.k !== 'arm' || A.done) return;
      if (A.t < 0.8) return;                                                  /* "Ready... go!" */
      if (A.pos < 1) A.pos -= NPC_PULL[A.n] * dt * (1 + Math.min(1, (A.t - 0.8) / 8) * 0.5);      /* a tap that reached the end wins straight away */
      if (A.pos >= 1 || A.pos <= -1 || A.t > 13){
        A.done = true; A.won = A.pos > 0; n = g.npcs[A.n];
        if (A.won) n.wins = (n.wins || 0) + 1;
        g.ev.push({ k: 'arm', p: p.id, won: A.won, n: A.n });
        p.act = { k: A.won ? 'cheer' : 'hi5', t: 0, n: A.n }; n.act = { k: A.won ? 'sad' : 'cheer', t: 0 };
      }
    }
    /* The bike, scooter or pram near enough to get on, or null. */
    function rideNear(g, p){ var best = null, bd = 9, i, r, d; if (!g.rides || p.ride >= 0 || p.dead > 0) return null; for (i = 0; i < g.rides.length; i++){ r = g.rides[i]; if (r.by) continue; d = Math.sqrt((p.x - r.x) * (p.x - r.x) + (p.z - r.z) * (p.z - r.z)); if (d < bd && d < (r.k === 'boat' ? 3.8 : BIGS[r.k] ? BIGS[r.k].l + 1.1 : 2.2)){ bd = d; best = r; } } return best; }
    function getOn(g, p, r){ if (!r || r.by || p.ride >= 0 || p.act || !p.ground) return false; r.by = p.id; p.ride = r.i; p.rev = p.jam = 0; p.x = r.x; p.z = r.z; p.yaw = r.yaw; p.trick = null; g.ev.push({ k: 'ride', p: p.id, on: true, r: r.k }); return true; }
    function getOff(g, p, quiet){
      var r = p.ride >= 0 ? g.rides[p.ride] : null, a, d, x, z;
      if (!r) return false;
      if (r.k === 'plane' && !quiet && (p.alt || 0) > 0.6) return false;      /* land first: slow down */
      if (r.k === 'boat' && !quiet){ var land = null; for (d = 1; d < 5 && !land; d += 0.5) for (a = 0; a < 16 && !land; a++){ x = p.x + Math.sin(a / 16 * 6.283) * d; z = p.z + Math.cos(a / 16 * 6.283) * d; if (groundAt(x, z) >= 0.4 && !blockedAt(g, x, z, 1)) land = [x, z]; }
        if (!land) return false; r.by = ''; p.ride = -1; p.alt = 0; r.x = p.x; r.z = p.z; p.x = land[0]; p.z = land[1]; p.y = groundAt(land[0], land[1]); g.ev.push({ k: 'ride', p: p.id, on: false, r: r.k }); return true; }
      r.by = ''; p.ride = -1; p.alt = 0;
      if (!quiet){ for (d = 0; d < 4; d++){ a = p.yaw + Math.PI / 2 + d * Math.PI / 2; var far = BIGS[r.k] ? (d % 2 ? BIGS[r.k].l : BIGS[r.k].w) + 0.75 : 1.1; x = p.x + Math.sin(a) * far; z = p.z + Math.cos(a) * far; if (groundAt(x, z) >= 0.3 && !blockedAt(g, x, z, p.y)){ p.x = x; p.z = z; break; } } g.ev.push({ k: 'ride', p: p.id, on: false, r: r.k }); }
      else { r.x = RIDES[r.i].x; r.z = RIDES[r.i].z; }        /* rode into the sea: the bike goes back where it was found */
      return true;
    }
    function endAct(g, p){ var n = p.act && g.npcs ? g.npcs[p.act.n] : null; if (n && n.act && n.act.with === p.id) n.act = null; p.act = null; }
    function byId(g, id){ var i; for (i = 0; i < g.players.length; i++) if (g.players[i].id === id) return g.players[i]; return null; }
    function near(p, x, z, r){ var dx = p.x - x, dz = p.z - z; return dx * dx + dz * dz < r * r; }
    function has(g, p, id){ return !!g.stars[id + '|' + p.id]; }
    function starsOf(g, pid){ var n = 0, k; for (k in g.stars) if (k.split('|')[1] === pid) n++; return n; }
    function allIn(g){ var i; if (!g.team) return false; for (i = 0; i < g.players.length; i++) if (starsOf(g, g.players[i].id) < STAR_IDS.length) return false; return true; }
    function giveStar(g, p, id){
      var k = id + '|' + p.id;
      if (g.stars[k]) return;
      g.stars[k] = 1; g.got++; p.stars = starsOf(g, p.id) + (g.team ? 1 : 0);
      g.ev.push({ k: 'star', p: p.id, st: id });
      if (!g.lit && allIn(g)){ g.lit = true; g.ev.push({ k: 'lit' }); }
    }
    function askRing(g, R, p){ R.q = nextQ(g, p); R.opts = three(R.q, g.rnd); R.gone = [false, false, false]; R.miss = 0; R.wait = 0; g.ev.push({ k: 'ask', p: p.id, st: R.id }); }
    /* A snowman was hit, by a tap or by walking into it. */
    function answer(g, pid, i){
      var p = byId(g, pid), R, n;
      if (!p || !p.task || p.task === 'hill') return false;
      R = g.rings.filter(function(x){ return x.id === p.task; })[0];
      if (!R || R.owner !== pid || !R.q || R.wait > 0 || R.gone[i] || i < 0 || i > 2) return false;
      if (R.opts[i] === R.q.num){
        p.answered++; if (!R.miss) p.right++;
        n = R.by[pid] = (R.by[pid] || 0) + 1;
        g.ev.push({ k: 'right', p: pid, st: R.id, i: i, q: R.q, first: !R.miss });
        R.gone = [true, true, true];
        if (n >= 3){ R.owner = ''; R.q = null; p.task = ''; giveStar(g, p, R.id); } else R.wait = 1;
      } else { R.gone[i] = true; R.miss++; g.ev.push({ k: 'wrong', p: pid, st: R.id, i: i, q: R.q }); }
      return true;
    }
    /* Everything that is not walking: rings, stones, the hill, the gems, the two squares and the bridge. */
    function places(g, dt){
      var H = g.hill, i, j, p, R, L, c, col, row, s, zx, k, on, n;
      function locals(fn){ var a; for (a = 0; a < g.players.length; a++) if (g.players[a].local && g.players[a].dead <= 0) fn(g.players[a]); }
      /* rings: one child at a time. Stand in the ring and three snowmen pop up. Three right answers win the star. */
      for (i = 0; i < g.rings.length; i++){
        R = g.rings[i];
        if (R.owner){
          p = byId(g, R.owner);
          if (!p || has(g, p, R.id) || !near(p, R.x, R.z, 7.5)){ if (p && p.task === R.id) p.task = ''; R.owner = ''; R.q = null; R.gone = [true, true, true]; g.ev.push({ k: 'left', st: R.id }); continue; }
          if (R.wait > 0){ R.wait -= dt; if (R.wait <= 0) askRing(g, R, p); continue; }
          for (j = 0; j < 3; j++) if (!R.gone[j] && p.dead <= 0 && near(p, R.x + MEN[j][0], R.z + MEN[j][1], 1.15)){ answer(g, p.id, j); break; }
        } else locals(function(q){ if (!R.owner && !q.task && q.ground && near(q, R.x, R.z, 1.9) && !has(g, q, R.id)){ R.owner = q.id; q.task = R.id; askRing(g, R, q); } });
      }
      /* stepping stones */
      for (i = 0; i < g.lanes.length; i++){
        L = g.lanes[i]; c = CROSS[L.ci]; zx = c.x0 - c.dx;
        if (L.st === 'idle'){
          locals(function(q){
            if (L.st === 'idle' && q.ground && Math.abs(q.x - zx) < 1.6 && Math.abs(q.z - L.z) < 3.1 && !has(g, q, c.id) && !g.lanes.some(function(o){ return o.ci === L.ci && o.st === 'live' && o.owner === q.id; })) openLane(g, L, q);
          });
        } else if (L.st === 'live'){
          p = byId(g, L.owner);
          if (!p || !p.local || p.dead > 0 || !p.ground || Math.abs(p.y - STONE) > 0.12) continue;
          col = Math.round((p.x - c.x0) / c.dx) + 0; row = Math.round((p.z - L.z) / 2) + 1;      /* adding 0 turns a minus nought into a plain nought */
          if (col < 0 || col >= L.n || row < 0 || row > 2 || L.gone[col][row]) continue;
          s = stoneXZ(L, col, row);
          if (Math.abs(p.x - s[0]) > 0.72 || Math.abs(p.z - s[1]) > 0.72) continue;
          if (row === L.right[col]){
            if (col > L.at){
              for (k = L.at + 1; k <= col; k++){ p.answered++; if (!L.miss[k]) p.right++; }
              L.at = col; g.ev.push({ k: 'step', p: p.id, ci: L.ci, li: L.li, col: col, row: row, v: L.seq[col] });
              if (col === L.n - 1){
                L.st = 'done';
                for (k = 0; k < L.n; k++) for (j = 0; j < 3; j++) L.gone[k][j] = j !== L.right[k];
                giveStar(g, p, c.id);
              }
            }
          } else { L.gone[col][row] = true; L.miss[col]++; g.ev.push({ k: 'crack', p: p.id, ci: L.ci, li: L.li, col: col, row: row }); }
        }
      }
      /* the hill: get to the top, then jump onto the right answer */
      if (H.owner){
        p = byId(g, H.owner);
        if (!p || has(g, p, 'hill') || !near(p, HILL.x, HILL.z, 16)){ if (p && p.task === 'hill') p.task = ''; H.owner = ''; H.q = null; }
        else if (p.ground && p.dead <= 0 && Math.abs(p.y - HILL.py) < 0.12) for (j = 0; j < 3; j++){
          if (!H.gone[j] && Math.abs(p.x - HILL.plats[j][0]) < HILL.half - 0.15 && Math.abs(p.z - HILL.plats[j][1]) < HILL.half - 0.15){
            if (H.opts[j] === H.q.num){ p.answered++; if (!H.miss) p.right++; H.gold = j; g.ev.push({ k: 'right', p: p.id, st: 'hill', i: j, q: H.q, first: !H.miss }); H.owner = ''; H.q = null; p.task = ''; giveStar(g, p, 'hill'); }
            else { H.gone[j] = true; H.miss++; g.ev.push({ k: 'wrong', p: p.id, st: 'hill', i: j, q: H.q }); }
            break;
          }
        }
      } else locals(function(q){
        if (!H.owner && !q.task && q.ground && q.y > HILL.top - 0.1 && Math.abs(q.x - HILL.x) < 2.1 && Math.abs(q.z - HILL.z) < 3.1 && !has(g, q, 'hill')){
          H.owner = q.id; q.task = 'hill'; H.q = nextQ(g, q); H.opts = three(H.q, g.rnd); H.gone = [false, false, false]; H.gold = -1; H.miss = 0; g.ev.push({ k: 'ask', p: q.id, st: 'hill' });
        }
      });
      /* gems */
      locals(function(q){
        var a, gy;
        for (a = 0; a < GEMS.length; a++) if (!g.gems[a] && near(q, GEMS[a][0], GEMS[a][1], 1.05)){ gy = groundAt(GEMS[a][0], GEMS[a][1]); if (q.y > gy - 0.6 && q.y < gy + 1.8){ g.gems[a] = q.id; g.gemN++; q.gems++; g.ev.push({ k: 'gem', p: q.id, i: a }); } }
      });
      /* the two yellow squares: everyone playing has to stand on one at the same time, then the bridge stays for good */
      on = [false, false]; n = 0;
      for (i = 0; i < g.players.length; i++){ p = g.players[i]; if (p.dead <= 0) for (j = 0; j < 2; j++) if (!on[j] && near(p, PADS[j][0], PADS[j][1], 1.1) && Math.abs(p.y - 1) < 0.3){ on[j] = true; n++; break; } }
      g.pad = on;
      if (!g.bridge && n >= Math.min(2, g.players.length)){ g.bridge = true; g.ev.push({ k: 'bridge' }); }
      if (g.bridge && !g.team) for (i = 0; i < g.players.length; i++){
        p = g.players[i];
        if (p.dead <= 0 && near(p, TEAM.x, TEAM.z, 1.4)){
          g.team = true; g.got++;
          for (j = 0; j < g.players.length; j++) g.players[j].stars = starsOf(g, g.players[j].id) + 1;
          g.ev.push({ k: 'team', p: p.id });
          if (!g.lit && allIn(g)){ g.lit = true; g.ev.push({ k: 'lit' }); }
          break;
        }
      }
    }
    /* One small step of time for the whole island. Two children on one screen are kept within sight of each other. */
    function tick(g, dt){
      var loc = [], was = [], i, a, b, d0, d1;
      g.t += dt;
      for (i = 0; i < g.players.length; i++) if (g.players[i].local){ loc.push(g.players[i]); was.push([g.players[i].x, g.players[i].z]); }
      for (i = 0; i < loc.length; i++){ stepPlayer(g, loc[i], dt); armStep(g, loc[i], dt); raceStep(g, loc[i], dt); }
      if (g.npcs) for (i = 0; i < g.npcs.length; i++) stepNpc(g, g.npcs[i], dt);
      if (loc.length === 2 && loc[0].dead <= 0 && loc[1].dead <= 0){
        a = loc[0]; b = loc[1];
        d1 = Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.z - b.z) * (a.z - b.z));
        if (d1 > LEASH){
          d0 = Math.sqrt((was[0][0] - was[1][0]) * (was[0][0] - was[1][0]) + (was[0][1] - was[1][1]) * (was[0][1] - was[1][1]));
          if (d1 > d0){ a.x = was[0][0]; a.z = was[0][1]; b.x = was[1][0]; b.z = was[1][1]; a.vx = a.vz = b.vx = b.vz = 0; if (g.t - g.lead > 4){ g.lead = g.t; g.ev.push({ k: 'leash' }); } }
        }
      }
      places(g, dt);
    }

    /* ---------- two iPads in one island: the other child is drawn here, but is walked on their own iPad ---------- */
    function recount(g){
      var i, p;
      g.need = g.players.length * STAR_IDS.length + 1; g.got = g.team ? 1 : 0;
      for (i = 0; i < g.players.length; i++){ p = g.players[i]; p.stars = starsOf(g, p.id) + (g.team ? 1 : 0); g.got += starsOf(g, p.id); }
      if (!g.lit && allIn(g)){ g.lit = true; g.ev.push({ k: 'lit' }); }
    }
    /* Another iPad's child: Harry, Effie, or one of their friends from far away. `band` is which age the questions suit (harry or effie). Up to six on an island. */
    function addRemote(g, kid, band){
      var p = byId(g, kid);
      if (p) return p.local ? null : p;
      if (g.players.length >= 6 || g.lit) return null;
      p = newPlayer(band || kid, g.players.length, {}); p.id = kid; p.local = false; p.tx = p.x; p.ty = p.y; p.tz = p.z; p.tyaw = 0; p.seen = g.t;
      g.players.push(p); recount(g); g.ev.push({ k: 'peer', p: kid, on: true });
      return p;
    }
    function dropRemote(g, kid){
      var i;
      for (i = 0; i < g.players.length; i++) if (g.players[i].id === kid && !g.players[i].local){
        g.players.splice(i, 1);
        g.lanes.forEach(function(L){ if (L.owner === kid && L.st === 'live'){ L.st = 'idle'; L.owner = ''; } });
        g.ev.push({ k: 'peer', p: kid, on: false }); recount(g);
        return true;
      }
      return false;
    }
    /* What this iPad tells the other about its own child. */
    /* A sum another child is working on, near enough for this child to help with. */
    function helpFor(g, p){
      var i, o, R, Q, rr;
      for (i = 0; i < g.players.length; i++){
        o = g.players[i]; if (o === p) continue;
        Q = null;
        if (o.local){ R = o.task ? g.rings.filter(function(x){ return x.id === o.task && x.owner === o.id; })[0] : null; if (R && R.q) Q = { st: R.id, show: R.q.show, say: R.q.say || R.q.show }; }
        else Q = o.helpQ || null;
        if (!Q) continue;
        rr = RINGS.filter(function(r){ return r.id === Q.st; })[0];
        if (rr && Math.sqrt((p.x - rr.x) * (p.x - rr.x) + (p.z - rr.z) * (p.z - rr.z)) < 9) return { kid: o.kid, id: o.id, show: Q.show, say: Q.say };
      }
      return null;
    }
    function share(g, p){
      var st = [], gm = [], ln = [], k;
      for (k in g.stars) if (k.split('|')[1] === p.id) st.push(k.split('|')[0]);
      for (k in g.gems) gm.push(+k);
      g.lanes.forEach(function(L){ if (L.owner === p.id && L.st !== 'idle') ln.push({ ci: L.ci, li: L.li, st: L.st, n: L.n, seq: L.seq, vals: L.vals, right: L.right, gone: L.gone, at: L.at, word: L.word, step: L.step }); });
      var R = p.task ? g.rings.filter(function(x){ return x.id === p.task && x.owner === p.id; })[0] : null;
      return { k: p.id, st: st, gm: gm, br: g.bridge, tm: g.team, n: p.answered, r: p.right, ln: ln, q: R && R.q ? { st: R.id, show: String(R.q.show), say: String(R.q.say || R.q.show) } : null };
    }
    /* What the other iPad says its child has won. Stars, gems, the bridge and the team star are only ever added, so the two iPads always end up agreeing. */
    function merge(g, kid, d){
      var p = byId(g, kid);
      if (!p || p.local || !d) return;
      (Array.isArray(d.st) ? d.st : []).forEach(function(id){ var k = id + '|' + kid; if (STAR_IDS.indexOf(id) >= 0 && !g.stars[k]){ g.stars[k] = 1; g.ev.push({ k: 'star', p: kid, st: id }); } });
      (Array.isArray(d.gm) ? d.gm : []).forEach(function(n){ if (isNum(n) && n >= 0 && n < GEMS.length && !g.gems[n]){ g.gems[n] = kid; g.gemN++; } });
      if (d.br && !g.bridge){ g.bridge = true; g.ev.push({ k: 'bridge' }); }
      if (d.tm && !g.team){ g.team = true; g.ev.push({ k: 'team', p: kid }); }
      if (isNum(d.n)) p.answered = d.n;
      if (isNum(d.r)) p.right = d.r;
      p.helpQ = d.q && typeof d.q === 'object' && RINGS.some(function(r){ return r.id === d.q.st; }) && typeof d.q.show === 'string' ? { st: d.q.st, show: d.q.show.slice(0, 30), say: String(d.q.say || '').slice(0, 80) } : null;      /* the sum the other child is doing, so this one can help */
      (Array.isArray(d.ln) ? d.ln : []).forEach(function(m){
        var L = m ? g.lanes.filter(function(x){ return x.ci === m.ci && x.li === m.li; })[0] : null, c = L ? CROSS[L.ci] : null;
        if (!L || (m.st !== 'live' && m.st !== 'done') || !Array.isArray(m.vals) || !Array.isArray(m.right) || !Array.isArray(m.gone) || m.vals.length !== c.cols || m.right.length !== c.cols || m.gone.length !== c.cols) return;
        if (L.st !== 'idle' && L.owner !== kid && (L.st === 'done' || L.owner < kid)) return;       /* both took the same stones at once: the first name in the alphabet keeps them */
        L.st = m.st; L.owner = kid; L.n = +m.n || 0; L.seq = m.seq || []; L.vals = m.vals; L.right = m.right; L.gone = m.gone; L.miss = L.right.map(function(){ return 0; }); L.at = isNum(m.at) ? m.at : -1; L.word = String(m.word || ''); L.step = +m.step || 0;
      });
      recount(g);
    }

    /* ---------- the result, as a code like every other game ---------- */
    /* Stars and how many questions go in the spare bits. Harry's code is marked by its place bits; Effie's by the top bit. Bit 9 says they played together. */
    function isleCode(kid, stars, answered, right, dom, team){
      var m = Math.max(0, Math.min(8, stars)) | (Math.max(0, Math.min(31, answered)) << 4) | (team ? 512 : 0), g = { kid: kid, right: Math.max(0, Math.min(31, right, answered)), day: dom, nonce: 0 };
      if (kid === 'harry'){ g.qsel = 3; g.op = 2; g.fast = true; g.mask = m; } else { g.qsel = 0; g.op = 0; g.fast = false; g.mask = 1024 | m; }
      return g;
    }
    function isleDetail(g, d){
      var m = g.mask & 511, stars = m & 15, n = m >> 4;
      if (stars < 1 || stars > 8 || !(g.right >= 0) || g.right > n || !(g.day >= 1) || g.day > 31) return null;
      if (g.kid === 'harry' ? (g.mask > 1023 || g.qsel !== 3 || g.op !== 2 || !g.fast) : (g.mask < 1024 || g.qsel !== 0 || g.op !== 0 || g.fast)) return null;
      d.place = 'isle'; d.stars = stars; d.questions = n; d.fast = false; d.team = !!(g.mask & 512);
      if (g.kid === 'harry'){ d.tables = []; d.op = 'isle'; } else d.skills = [];
      return d;
    }
    function isleScore(d){
      var p = Math.ceil(d.stars / 2), parts = [[d.stars + (d.stars === 1 ? ' star' : ' stars') + ' on Star Island', String(p)]];
      if (d.stars >= 8){ p += 1; parts.push(['Lit the Star Tree', '+ 1']); }
      return { points: p, parts: parts };
    }
    return { CELL: CELL, X0: X0, Z0: Z0, GW: GW, GH: GH, STEP: STEP, SPEED: SPEED, LEASH: LEASH, STONE: STONE, STAR_IDS: STAR_IDS, RINGS: RINGS, MEN: MEN, CROSS: CROSS, HILL: HILL, PADS: PADS, BRIDGE: BRIDGE, TEAM: TEAM, SPAWN: SPAWN, TREE: TREE, GEMS: GEMS,
      startRace: startRace, RACE_SPEED: RACE_SPEED,
      RIDES: RIDES, RIDE_SPEED: RIDE_SPEED, BIGS: BIGS, bigHit: bigHit, MOUNT_SPEED: MOUNT_SPEED, rideNear: rideNear, getOn: getOn, getOff: getOff,
      HILLS: HILLS, hillAt: hillAt, ICE: ICE, onIce: onIce, RIVER: RIVER, inRiver: inRiver, FOREST: FOREST, YARD: YARD, MINE: MINE, FORGE: FORGE, TELE: TELE, OAKS: OAKS, GOLD: GOLD, PLOTS: PLOTS,
      AREAS: AREAS, STANDS: STANDS, setIsland: setIsland, ES: ES, onRoad: onRoad, onRail: onRail, onBeach: onBeach, routes: routes, spain: function(){ return SPAIN; }, texas: function(){ return TEXAS; }, TX_PUMPS: TX_PUMPS, areaOf: areaOf, mir: mir, landmark: function(){ return LANDMARK; }, island: function(){ return ISL; }, TEACHERS: TEACHERS, PONDS: PONDS, inArea: inArea,
      VILLAGE: VILLAGE, PARK: PARK, NPC_HOMES: NPC_HOMES, TRICK_T: TRICK_T, ACT_T: ACT_T, meet: meet, startAct: startAct, armTap: armTap, endAct: endAct,
      heights: heights, groundAt: groundAt, zoneOf: zoneOf, ZONES: ZONES, ZOO: ZOO, inZoo: inZoo, onBridge: onBridge, onTiles: onTiles, WONDER: WONDER, decor: decor, solids: solids, setWalls: setWalls, roundOut: roundOut, cactusBy: cactusBy, floorAt: floorAt, blockedAt: blockedAt, stoneXZ: stoneXZ, stoneUp: stoneUp, newGame: newGame, tick: tick, answer: answer, byId: byId, has: has, starsOf: starsOf,
      countWrong: countWrong, letterWrong: letterWrong, three: three, lcg: lcg, code: isleCode, detail: isleDetail, score: isleScore, addRemote: addRemote, dropRemote: dropRemote, share: share, helpFor: helpFor, nextQ: nextQ, merge: merge };
  })();
