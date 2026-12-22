    /* ================= España: a hidden world, opened later with a secret key =================
       The same island in the middle (rings, stones and the Star Tree), and all round it Spain: a long sandy beach
       along the south with sunbathers and swimmers, a coast road and a north road with cars and bikes, a high-speed
       train in and out of the mountains, the snowy Sierra, windmills on a hill, a great cathedral, a white village,
       the market, Plaza de España, a flamenco stage, a football pitch and a flamingo lagoon. Everything here is plain
       numbers; the drawing is in the page part. */
    var SPAIN = false, TEXAS = false;
    var ES = {
      coast: { z: 80, x0: -100, x1: 100 },                 /* the coast road: two lanes, round the roundabouts at each end */
      north: { z: -78, x0: -70, x1: 100 },                 /* the north road, past the market and the station */
      rail: { z: -100, x0: -78, x1: 84, stop: 50 },        /* the railway: out of the tunnel in the Sierra, a stop at the station, into the tunnel in the east */
      beachZ: 86,
      pitch: { x: -96, z: 4, w: 24, d: 16 },
      cathedral: { x: 90, z: -64 },
      windmills: { x: 52, z: -58 },
      bull: { x: -60, z: 40 },
      lagoon: { x: 76, z: 62 },
      bar: { x: -20, z: 94 },
      pier: { x: 40, z0: 100, z1: 124 },
      town: [[14, 64], [22, 66], [30, 64], [38, 66], [46, 64], [54, 66], [18, 72], [34, 72], [50, 72]],
      plaza: { x: -84, z: -38 }, stage: { x: 84, z: -38 }, station: { x: 50, z: -92 }
    };
    /* The places that go somewhere new in Spain, and what they are called there. */
    var ES_PLACES = {
      spanish: [-84, -34, 'Plaza de España', '🇪🇸'], french: [84, -34, 'Flamenco Stage', '💃'], german: [50, -92, 'Estación de tren', '🚄'],
      library: [-50, -62, 'Biblioteca', '📚'], wall: [-20, -88, 'Muro de escribir', '✏️'], snacks: [0, -66, 'El Mercado', '🧺'], meadow: [76, 62, 'Flamingo Lagoon', '🦩']
    };
    var ES_STANDS = { juice: ['Zumos', '🍊'], taco: ['Paella', '🥘'], ice: ['Helados', '🍦'], pop: ['Churros', '🥨'] };
    /* Texas uses the same plan, with its own names. */
    var TX_PLACES = {
      spanish: [-84, -34, 'Ranch Square', '🤠'], french: [84, -34, 'Country Stage', '🎸'], german: [50, -92, 'Train Depot', '🚂'],
      library: [-50, -62, 'Library', '📚'], wall: [-20, -88, 'Writing Wall', '✏️'], snacks: [0, -66, 'BBQ Market', '🍖'], meadow: [76, 62, 'Longhorn Lake', '🐂']
    };
    var TX_STANDS = { juice: ['Lemonade', '🍋'], taco: ['BBQ Pit', '🍖'], ice: ['Ice Cream', '🍦'], pop: ['Taco Truck', '🌮'] };
    var TX_PUMPS = [[60, 40], [70, 34], [86, 36], [96, 44], [64, 48]];
    function onRoad(x, z, pad){
      var w = 3.2 + (pad || 0), r;
      if (Math.abs(z - ES.coast.z) < w && x > ES.coast.x0 - 1 && x < ES.coast.x1 + 1) return true;
      if (Math.abs(z - ES.north.z) < w && x > ES.north.x0 - 1 && x < ES.north.x1 + 1) return true;
      for (r = 0; r < 4; r++){ var cx = r % 2 ? ES.coast.x1 : ES.coast.x0, cz = r < 2 ? ES.coast.z : ES.north.z; if (r >= 2) cx = r % 2 ? ES.north.x1 : ES.north.x0; var d = Math.sqrt((x - cx) * (x - cx) + (z - cz) * (z - cz)); if (d < 7.5 + (pad || 0) && d > 1.5) return true; }
      return false;
    }
    function onRail(x, z, pad){ return Math.abs(z - ES.rail.z) < 1.8 + (pad || 0) && x > ES.rail.x0 - 2 && x < ES.rail.x1 + 2; }
    function onBeach(x, z){ return SPAIN && z > ES.beachZ; }
    /* The land in Spain: the beach is sand, roads and the railway are kept flat over any hill. */
    function spainLand(cx, cz, h){
      if (cz > ES.beachZ && h >= 1) return 0.4;
      if (h > 1 && (onRoad(cx, cz, 1) || onRail(cx, cz, 1.5))) return 1;
      return h;
    }
    /* Car and bike routes: each is a loop of points, driving on the right. Cars go round the roundabouts at the ends. */
    function loopRoute(R, lane){
      var pts = [], a, n = 12, rx = 4.5 + lane * 0.6;
      pts.push([R.x0, R.z + lane], [R.x1, R.z + lane]);
      for (a = 1; a < n; a++) pts.push([R.x1 + Math.sin(Math.PI * a / n) * rx, R.z + Math.cos(Math.PI * a / n) * lane]);
      pts.push([R.x1, R.z - lane], [R.x0, R.z - lane]);
      for (a = 1; a < n; a++) pts.push([R.x0 - Math.sin(Math.PI * a / n) * rx, R.z - Math.cos(Math.PI * a / n) * lane]);
      return pts;
    }
    function routes(){
      return { coastCar: loopRoute(ES.coast, 1.5), northCar: loopRoute(ES.north, 1.5), coastBike: loopRoute(ES.coast, 2.8), northBike: loopRoute(ES.north, 2.8),
        prom: [[-96, ES.beachZ - 1.4], [96, ES.beachZ - 1.4]], rail: [[ES.rail.x0, ES.rail.z], [ES.rail.x1, ES.rail.z]] };
    }
    /* Spain's scenery: trees that fit (palms by the sea, orange and olive trees, cypresses), and the buildings. */
    function spainDecor(out){
      var r = lcg(DSEED), tries = 0, x, z, i, n0 = out.length, k;
      function clear(x, z, gap, sand){
        var h = groundAt(x, z);
        if (!(h === 1 || (sand && h === 0.4))) return false;
        if (groundAt(x + 1.6, z) < 0.3 || groundAt(x - 1.6, z) < 0.3 || groundAt(x, z + 1.6) < 0.3 || groundAt(x, z - 1.6) < 0.3) return false;
        if (Math.abs(x) < 30 && Math.abs(z) < 26) return false;
        if (Math.abs(x - VILLAGE.x) < 20 && Math.abs(z - VILLAGE.z) < 9) return false;
        if (Math.abs(x - PARK.x) < 19 && Math.abs(z - PARK.z) < 11) return false;
        if (inArea(x, z, 3) || onRoad(x, z, 1.5) || onRail(x, z, 2.5)) return false;
        if (riverR(x, z) < RIVER.r1 + 5) return false;
        if (Math.abs(x - FOREST.x) < 16 && Math.abs(z - FOREST.z) < 16) return false;
        if (Math.abs(x - YARD.x) < 14 && Math.abs(z - YARD.z) < 10) return false;
        if (Math.abs(x - MINE.x) < 14 && Math.abs(z - MINE.z) < 14) return false;
        if (Math.abs(x - TELE.x) < 3 && Math.abs(z - TELE.z) < 3) return false;
        if (Math.abs(x - ES.pitch.x) < ES.pitch.w / 2 + 3 && Math.abs(z - ES.pitch.z) < ES.pitch.d / 2 + 3) return false;
        if (Math.abs(x - ES.cathedral.x) < 13 && Math.abs(z - ES.cathedral.z) < 11) return false;
        if (Math.abs(x - ES.windmills.x) < 12 && Math.abs(z - ES.windmills.z) < 12) return false;
        if (Math.abs(x - ES.bull.x) < 6 && Math.abs(z - ES.bull.z) < 4) return false;
        if (ES.town.some(function(q){ return Math.abs(x - q[0]) < 4 && Math.abs(z - q[1]) < 4; })) return false;
        if (GEMS.some(function(g){ return Math.abs(x - g[0]) < 2.4 && Math.abs(z - g[1]) < 2.4; })) return false;
        if (NPC_HOMES.some(function(g){ return Math.abs(x - g[0]) < 3 && Math.abs(z - g[1]) < 3; })) return false;
        if (Math.abs(x) < 2.5 || Math.abs(z) < 2.5) return false;
        return !out.some(function(o){ var dx = o.x - x, dz = o.z - z; return dx * dx + dz * dz < gap * gap; });
      }
      function tree(x, z){ if (TEXAS) return z > 74 ? 'palm' : r() < 0.6 ? 'cactus' : 'mesq'; return z > 40 ? (r() < 0.75 ? 'palm' : 'orange') : z < -84 ? (r() < 0.6 ? 'pinyon' : 'cypress') : x > 60 && z < -40 ? 'cypress' : (r() < 0.5 ? 'olive' : r() < 0.6 ? 'orange' : 'cypress'); }
      while (out.length < n0 + 190 && tries++ < 20000){ x = Math.round((r() * 2 - 1) * 116 * 10) / 10; z = Math.round((r() * 2 - 1) * 118 * 10) / 10; if (clear(x, z, 4.4)) out.push({ t: 'pine', k: tree(x, z), x: x, z: z, s: 0.85 + Math.round(r() * 50) / 100 }); }
      /* palms all along the promenade, between the road and the sand */
      for (x = -94; x <= 94; x += 9){ z = ES.beachZ - 2.4; if (Math.abs(x - ES.bar.x) > 5 && groundAt(x, z) >= 0.4) out.push({ t: 'pine', k: 'palm', x: x, z: z, s: 1.1 }); }
      /* olive groves in rows in the south-west, and orange trees in rows by the village */
      for (x = -110; x <= -88; x += 5) for (z = 62; z <= 72; z += 5) if (clear(x, z, 2)) out.push({ t: 'pine', k: TEXAS ? 'cactus' : 'olive', x: x, z: z, s: 0.8 });
      for (x = 24; x <= 40; x += 5) for (z = -60; z <= -48; z += 6) if (clear(x, z, 2)) out.push({ t: 'pine', k: TEXAS ? 'cactus' : 'orange', x: x, z: z, s: 0.8 });
      if (TEXAS){ TX_PUMPS.forEach(function(q){ out.push({ t: 'pumpjack', x: q[0], z: q[1], s: 1 }); }); out.push({ t: 'watertower', x: VILLAGE.x + 26, z: -46, s: 1 }); }
      n0 = out.length; tries = 0;
      while (out.length < n0 + 70 && tries++ < 8000){ x = Math.round((r() * 2 - 1) * 116 * 10) / 10; z = Math.round((r() * 2 - 1) * 118 * 10) / 10; if (z > 70) continue; if (clear(x, z, 3)) out.push({ t: 'rock', x: x, z: z, s: 0.5 + Math.round(r() * 50) / 100 }); }
      n0 = out.length; tries = 0;
      while (out.length < n0 + 60 && tries++ < 8000){ x = Math.round((r() * 2 - 1) * 116 * 10) / 10; z = Math.round((r() * 2 - 1) * 118 * 10) / 10; if (z > 70) continue; if (clear(x, z, 2.6)) out.push({ t: 'bush', x: x, z: z, s: 0.8 + Math.round(r() * 50) / 100 }); }
      /* the white village (the houses round the old village square) and a seaside town */
      [[-14, -48], [-6, -50], [6, -50], [14, -48], [-16, -40], [16, -40]].forEach(function(q){ out.push({ t: 'whouse', x: VILLAGE.x + q[0], z: q[1], s: 1, k: Math.abs(q[0] * 3 + q[1]) % 4 }); });
      ES.town.forEach(function(q, i2){ out.push({ t: 'whouse', x: q[0], z: q[1], s: 1, k: i2 % 4, town: true, k2: i2 }); });
      [[-10, -38], [10, -38]].forEach(function(q){ out.push({ t: 'lamp', x: q[0], z: q[1], s: 1 }); });
      out.push({ t: 'fountain', x: VILLAGE.x, z: VILLAGE.z + 2, s: 0.8 });
      for (i = 0; i < PARK_STEPS.length; i++) out.push({ t: 'step', x: PARK_STEPS[i][0], z: PARK_STEPS[i][1], h: PARK_STEPS[i][2], s: PARK_STEPS[i][3] });
      /* the market, the learning places and the work places */
      STANDS.forEach(function(st){ out.push({ t: 'stand', x: st.x, z: st.z - 1.2, s: 1, k: st.k }); });
      out.push({ t: 'paella', x: 0, z: areaOf('snacks').z - 5, s: 1 });
      OAKS.forEach(function(q, i2){ out.push({ t: 'oak', x: q[0], z: q[1], s: 1, i: i2 }); });
      GOLD.forEach(function(q, i2){ out.push({ t: 'goldrock', x: q[0], z: q[1], s: 1, i: i2 }); });
      out.push({ t: 'forge', x: FORGE.x, z: FORGE.z, s: 1 }, { t: 'yardsign', x: YARD.x, z: YARD.z + 6, s: 1 }, { t: 'tele', x: TELE.x, z: TELE.z, s: 1 }, { t: 'mineentry', x: MINE.x - 6, z: MINE.z + 8, s: 1 });
      out.push({ t: 'library', x: areaOf('library').x, z: areaOf('library').z - 5, s: 1 }, { t: 'wall', x: areaOf('wall').x, z: areaOf('wall').z - 4, s: 1 });
      out.push({ t: 'flag', x: ES.plaza.x - 8, z: ES.plaza.z - 4, s: 1, k: 'spanish' });
      out.push({ t: 'fountain', x: ES.plaza.x, z: ES.plaza.z + 2, s: 1.3 });
      for (k = 0; k < 6; k++) out.push({ t: 'bench', x: ES.plaza.x - 10 + k * 4, z: ES.plaza.z + 9, s: 1 });
      out.push({ t: 'stage', x: ES.stage.x, z: ES.stage.z - 2, s: 1 });
      out.push({ t: 'station', x: ES.station.x, z: ES.station.z, s: 1 });
      out.push({ t: 'tunnel', x: ES.rail.x0, z: ES.rail.z, s: 1 }, { t: 'tunnel', x: ES.rail.x1, z: ES.rail.z, s: 1 });
      out.push({ t: 'cathedral', x: ES.cathedral.x, z: ES.cathedral.z, s: 1 });
      [[0, 0], [7, 2], [-6, 4], [3, -7], [-4, -6]].forEach(function(q){ out.push({ t: 'windmill', x: ES.windmills.x + q[0], z: ES.windmills.z + q[1], s: 1 }); });
      out.push({ t: 'bullsign', x: ES.bull.x, z: ES.bull.z, s: 1 });
      out.push({ t: 'pitch', x: ES.pitch.x, z: ES.pitch.z, s: 1 });
      out.push({ t: 'bar', x: ES.bar.x, z: ES.bar.z, s: 1 }, { t: 'lifeguard', x: 18, z: 96, s: 1 }, { t: 'lifeguard', x: -70, z: 96, s: 1 }, { t: 'net', x: -50, z: 98, s: 1 }, { t: 'pier', x: ES.pier.x, z: ES.pier.z0, s: 1 });
      /* sunbathers on towels under sunshades along the beach */
      r = lcg(DSEED + 7);
      for (i = 0; i < 46; i++){ x = -100 + r() * 200; z = ES.beachZ + 4 + r() * 13; if (Math.abs(x - ES.bar.x) < 7 || Math.abs(x - ES.pier.x) < 4 || Math.abs(x + 50) < 6 || groundAt(x, z) < 0.3 || groundAt(x, z + 2) < 0.3) continue; out.push({ t: 'sunshade', x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, s: 1, k: i % 5, who: Math.floor(r() * 3) }); }
      /* lamps along the promenade and round the roundabouts */
      for (x = -90; x <= 90; x += 18) out.push({ t: 'lamp', x: x + 4.5, z: ES.coast.z - 4.6, s: 1 });
      [[ES.coast.x0, ES.coast.z], [ES.coast.x1, ES.coast.z], [ES.north.x0, ES.north.z], [ES.north.x1, ES.north.z]].forEach(function(q){ out.push({ t: 'pine', k: 'palm', x: q[0], z: q[1], s: 1.2 }); });
    }
    /* Anything left in a bad spot when the places move (in the sea, on a road or the railway) goes to the nearest good spot. */
    function esBuilt(x, z){
      function box(cx, cz, hw, hd){ return Math.abs(x - cx) < hw && Math.abs(z - cz) < hd; }
      return box(ES.cathedral.x, ES.cathedral.z, 10, 8) || box(ES.windmills.x, ES.windmills.z, 10, 10) || box(ES.station.x, ES.station.z - 1, 12, 6) || box(ES.pitch.x, ES.pitch.z, ES.pitch.w / 2 + 1, ES.pitch.d / 2 + 1) ||
        box(ES.bull.x, ES.bull.z, 5, 2) || box(ES.bar.x, ES.bar.z, 4, 3) || box(ES.stage.x, ES.stage.z - 2, 6, 4) || ES.town.some(function(q){ return box(q[0], q[1], 3, 3); }) ||
        [[-14, -48], [-6, -50], [6, -50], [14, -48], [-16, -40], [16, -40]].some(function(q){ return box(q[0], q[1], 3, 3); });
    }
    function nudge(q){
      var x = q[0], z = q[1], a, d, nx, nz;
      function ok(x2, z2){ return groundAt(x2, z2) >= 0.4 && (!SPAIN || (!onRoad(x2, z2, 1) && !onRail(x2, z2, 2) && !inArea(x2, z2, 1) && !esBuilt(x2, z2))); }
      if (core(x, z) || ok(x, z)) return q;
      for (d = 2; d < 40; d += 2) for (a = 0; a < 12; a++){ nx = Math.round(x + Math.cos(a / 12 * 6.283) * d); nz = Math.round(z + Math.sin(a / 12 * 6.283) * d); if (ok(nx, nz)){ q[0] = nx; q[1] = nz; return q; } }
      return q;
    }
