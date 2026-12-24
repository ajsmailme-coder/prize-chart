  /* ================= Texas: a hot desert world with BBQ, big trucks, cowboys, longhorns and a city of skyscrapers =================
     It is built on the same ground plan as España (roads, railway, beach, town), dressed for Texas: red mesas, cactuses,
     tumbleweeds, pickup trucks, a freight train, the Alamo, oil pumps, a rodeo ring, a country music stage and BBQ smokers.
     The guide is Tex the cowboy, who teaches the words Americans use (fries, cookies, sidewalk…) and counts in Spanish,
     like lots of Texans do. The market is in dollars. */
  var TX_COL = { sand: [0.93, 0.76, 0.5], red: [0.78, 0.36, 0.22], mesa: [0.8, 0.44, 0.28], brown: [0.48, 0.3, 0.18], dark: [0.12, 0.1, 0.12], glass: [0.42, 0.66, 0.9], glass2: [0.3, 0.5, 0.78], steel: [0.62, 0.64, 0.7],
    white: [0.97, 0.96, 0.92], blue: [0.1, 0.24, 0.6], flagred: [0.78, 0.1, 0.16], stone: [0.88, 0.8, 0.64], tan: [0.86, 0.72, 0.52], green: [0.24, 0.56, 0.3], cactus: [0.22, 0.58, 0.3], yellow: [1, 0.8, 0.12] };
  function txOn(){ return !!(ISLE.texas && ISLE.texas()); }
  function esWorld(isl){ return isl === 'spain' || isl === 'texas'; }
  function texasPal(b){
    b.snow = false; b.top = [0.92, 0.74, 0.46]; b.hill = [0.82, 0.46, 0.28]; b.shore = [0.97, 0.86, 0.6]; b.pine = [0.22, 0.56, 0.3]; b.cap = [0.86, 0.5, 0.32];
    b.sea = [0.06, 0.55, 0.82]; b.rock = [0.76, 0.46, 0.32]; b.path = [0.86, 0.66, 0.44]; b.square = [0.9, 0.78, 0.6];
    if (b.fog) b.fog = [0.7, 0.84, 1];
    return b;
  }
  function texasCellColour(cx, cz, h){
    if (ISLE.onRoad(cx, cz, 0) && h >= 0.9) return [0.26, 0.26, 0.28];
    if (ISLE.onRail(cx, cz, 0.6) && h >= 0.9) return [0.56, 0.48, 0.4];
    if (h >= 4) return h >= 5.5 ? [0.72, 0.36, 0.22] : [0.84, 0.48, 0.3];           /* red mesas, flat on top */
    if (h >= 2) return (Math.floor(h * 3) % 2) ? [0.86, 0.52, 0.32] : [0.8, 0.44, 0.28];  /* striped rock */
    if (Math.abs(cx - ISLE.ES.pitch.x) < ISLE.ES.pitch.w / 2 && Math.abs(cz - ISLE.ES.pitch.z) < ISLE.ES.pitch.d / 2 && h >= 0.9) return [0.7, 0.52, 0.34];      /* the rodeo ring: dirt */
    if (Math.abs(cz - (ISLE.ES.beachZ - 1.4)) < 1.6 && h >= 0.9 && Math.abs(cx) < 100) return [0.84, 0.8, 0.74];
    if (h >= 0.9 && ((Math.floor(cx / 6) * 7 + Math.floor(cz / 6) * 3) % 5 === 0)) return [0.9, 0.7, 0.42];          /* patches in the desert sand */
    return null;
  }
  /* Saguaro cactus (12) and a desert bush (13). */
  function texasTree(E, kind, x, y, z, s, alpha){
    var C = TX_COL.cactus, D = [0.18, 0.5, 0.26];
    if (kind === 12){
      E('cyl', x, y + 1.8 * s, z, 0.55 * s, 3.6 * s, 0.55 * s, 0, C, null, 0, alpha); E('sph', x, y + 3.6 * s, z, 0.56 * s, 0.4 * s, 0.56 * s, 0, C, null, 0, alpha);
      E('cyl', x + 0.75 * s, y + 1.6 * s, z, 0.4 * s, 0.32 * s, 0.4 * s, 0, D, null, 0, alpha); E('cyl', x + 1.05 * s, y + 2.2 * s, z, 0.36 * s, 1.3 * s, 0.36 * s, 0, C, null, 0, alpha); E('sph', x + 1.05 * s, y + 2.85 * s, z, 0.37 * s, 0.3 * s, 0.37 * s, 0, C, null, 0, alpha);
      E('cyl', x - 0.7 * s, y + 2.2 * s, z, 0.36 * s, 0.3 * s, 0.36 * s, 0, D, null, 0, alpha); E('cyl', x - 0.95 * s, y + 2.7 * s, z, 0.32 * s, 1, 0.32 * s, 0, C, null, 0, alpha); E('sph', x - 0.95 * s, y + 3.2 * s, z, 0.33 * s, 0.28 * s, 0.33 * s, 0, C, null, 0, alpha);
      E('sph', x, y + 3.95 * s, z, 0.22 * s, 0.18 * s, 0.22 * s, 0, [1, 0.85, 0.3], null, 0.4, alpha);
    } else {
      E('sph', x, y + 0.5 * s, z, 1.6 * s, 0.9 * s, 1.6 * s, 0, [0.52, 0.56, 0.3], null, 0, alpha); E('sph', x + 0.5 * s, y + 0.7 * s, z + 0.3 * s, 1 * s, 0.7 * s, 1 * s, 0, [0.6, 0.62, 0.34], null, 0, alpha);
    }
  }
  /* A skyscraper of glass and steel. h: how tall. */
  function txTower(E, x, y, z, w, d, h, k){
    var G = [TX_COL.glass, TX_COL.glass2, [0.7, 0.74, 0.8], [0.86, 0.72, 0.42], [0.36, 0.62, 0.64]][k % 5], i;
    E('box', x, y + h / 2, z, w, h, d, 0, G);
    for (i = 2; i < h; i += 2.2) E('box', x, y + i, z, w + 0.08, 0.2, d + 0.08, 0, TX_COL.steel);
    E('box', x, y + h + 0.6, z, w * 0.7, 1.2, d * 0.7, 0, TX_COL.steel);
    if (k % 3 === 0){ E('box', x, y + h + 2.6, z, 0.2, 2.8, 0.2, 0, TX_COL.steel); E('sph', x, y + h + 4.1, z, 0.25, 0.25, 0.25, 0, [1, 0.2, 0.2]); }
    if (k % 3 === 1) E('cone', x, y + h + 2.4, z, w * 0.6, 2.4, d * 0.6, 0.785, TX_COL.glass);
  }
  /* A ranch house: wood walls, a porch with a rocking chair, a red tin roof. */
  function txRanch(E, k, x, y, z){
    var W = [[0.9, 0.82, 0.68], [0.78, 0.6, 0.42], [0.95, 0.92, 0.85], [0.7, 0.5, 0.36]][k % 4], R = k % 2 ? [0.7, 0.18, 0.16] : [0.36, 0.38, 0.42];
    E('box', x, y + 1.4, z, 4.6, 2.8, 3.6, 0, W); E('box', x, y + 3.05, z, 5.2, 0.5, 4.2, 0, R); E('box', x, y + 3.45, z, 3.6, 0.4, 3, 0, R);
    E('box', x, y + 0.15, z + 2.4, 4.6, 0.3, 1.4, 0, TX_COL.brown); E('box', x - 2.1, y + 1.4, z + 3, 0.15, 2.6, 0.15, 0, TX_COL.brown); E('box', x + 2.1, y + 1.4, z + 3, 0.15, 2.6, 0.15, 0, TX_COL.brown); E('box', x, y + 2.7, z + 2.5, 4.8, 0.15, 1.6, 0, R);
    E('box', x - 0.8, y + 1, z + 1.82, 0.9, 1.6, 0.08, 0, TX_COL.brown); E('box', x + 1, y + 1.6, z + 1.82, 1, 0.8, 0.06, 0, [0.3, 0.45, 0.6]);
    E('box', x + 1.2, y + 0.6, z + 2.6, 0.6, 0.6, 0.6, 0, TX_COL.brown);
  }
  function texasMeshPart(E, box, o, y){
    var i, k, x = o.x, z = o.z;
    if (o.t === 'whouse'){ if (o.town){ var hh = [16, 26, 12, 34, 20, 14, 22, 30, 18][o.k2 % 9]; txTower(E, x, y, z, 5, 5, hh, o.k2); } else txRanch(E, o.k || 0, x, y, z); return true; }
    if (o.t === 'cathedral'){
      /* the Alamo: the famous old mission with the curved top */
      var c = TX_COL.stone;
      E('box', x, y + 4, z, 16, 8, 6, 0, c); E('box', x, y + 8.6, z + 2.6, 7, 1.4, 0.8, 0, c); E('cyl', x, y + 9.6, z + 2.6, 2.4, 1.2, 0.8, 0, c); E('box', x, y + 9.4, z + 2.6, 3.4, 1.2, 0.8, 0, c);
      E('box', x, y + 2.2, z + 3.05, 2.6, 4.4, 0.2, 0, [0.4, 0.28, 0.18]); E('cyl', x, y + 4.4, z + 3.05, 1.3, 0.2, 1.3, 0, [0.4, 0.28, 0.18]);
      [-4.5, 4.5].forEach(function(dx){ E('box', x + dx, y + 3, z + 3.06, 1, 1.8, 0.1, 0, [0.3, 0.26, 0.22]); E('box', x + dx, y + 6, z + 3.06, 0.9, 1.4, 0.1, 0, [0.3, 0.26, 0.22]); E('box', x + dx * 1.2, y + 4, z + 3.1, 0.5, 8, 0.4, 0, [0.84, 0.76, 0.6]); });
      E('box', x + 12, y + 1.2, z, 8, 2.4, 0.8, 0, c); E('box', x - 12, y + 1.2, z, 8, 2.4, 0.8, 0, c);
      E('box', x + 3.5, y + 11, z + 2.6, 0.1, 3, 0.1, 0, TX_COL.steel); E('box', x + 4.2, y + 12, z + 2.6, 1.4, 0.9, 0.05, 0, TX_COL.flagred); E('box', x + 3.75, y + 12, z + 2.62, 0.5, 0.9, 0.06, 0, TX_COL.blue);
      return true;
    }
    if (o.t === 'windmill'){
      /* a farm windmill: a steel tower with a water tank; the fan turns (drawn each frame) */
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(q){ E('box', x + q[0] * 0.9, y + 3.5, z + q[1] * 0.9, 0.12, 7, 0.12, 0, TX_COL.steel, null, q[0] * 0.12); });
      for (k = 1; k < 4; k++) E('box', x, y + k * 1.8, z, 2 - k * 0.3, 0.08, 2 - k * 0.3, 0, TX_COL.steel);
      E('cyl', x + 3, y + 1, z, 1.6, 2, 1.6, 0, [0.6, 0.62, 0.66]); E('cyl', x + 3, y + 2.02, z, 1.5, 0.04, 1.5, 0, [0.3, 0.55, 0.85]);
      return true;
    }
    if (o.t === 'bullsign'){
      /* a giant Lone Star sign on the hill */
      E('box', x - 3, y + 2, z, 0.3, 4, 0.3, 0, TX_COL.steel); E('box', x + 3, y + 2, z, 0.3, 4, 0.3, 0, TX_COL.steel);
      E('box', x, y + 5.4, z, 9, 3.2, 0.3, 0, TX_COL.white); E('box', x - 3, y + 5.4, z + 0.18, 3, 3.2, 0.06, 0, TX_COL.blue); E('box', x + 1.5, y + 6.2, z + 0.18, 6, 1.6, 0.06, 0, TX_COL.white); E('box', x + 1.5, y + 4.6, z + 0.18, 6, 1.6, 0.06, 0, TX_COL.flagred);
      for (k = 0; k < 5; k++) E('box', x - 3, y + 5.4, z + 0.22, 0.25, 1.4, 0.04, k * 1.2566, TX_COL.white);
      return true;
    }
    if (o.t === 'pitch'){
      /* the rodeo ring: a wooden fence round the dirt, a chute and a scoreboard */
      var PW = ISLE.ES.pitch.w, PD = ISLE.ES.pitch.d;
      for (k = 0; k < 2; k++){ E('box', x, y + 0.6 + k * 0.5, z - PD / 2, PW, 0.14, 0.14, 0, TX_COL.brown); E('box', x, y + 0.6 + k * 0.5, z + PD / 2, PW, 0.14, 0.14, 0, TX_COL.brown); E('box', x - PW / 2, y + 0.6 + k * 0.5, z, 0.14, 0.14, PD, 0, TX_COL.brown); E('box', x + PW / 2, y + 0.6 + k * 0.5, z, 0.14, 0.14, PD, 0, TX_COL.brown); }
      for (k = -PW / 2; k <= PW / 2; k += 3){ E('box', x + k, y + 0.7, z - PD / 2, 0.2, 1.4, 0.2, 0, TX_COL.brown); E('box', x + k, y + 0.7, z + PD / 2, 0.2, 1.4, 0.2, 0, TX_COL.brown); }
      E('box', x, y + 4, z - PD / 2 - 1, 6, 2.4, 0.3, 0, TX_COL.dark); E('box', x, y + 4, z - PD / 2 - 0.84, 5.4, 1.8, 0.04, 0, [0.9, 0.5, 0.1]); E('box', x, y + 1.4, z - PD / 2 - 1, 0.3, 2.8, 0.3, 0, TX_COL.steel);
      return true;
    }
    if (o.t === 'stage'){
      /* the country music stage, with a big star */
      E('box', x, y + 0.4, z, 10, 0.8, 5, 0, TX_COL.brown); E('box', x - 4.8, y + 2.6, z - 2.3, 0.4, 4.6, 0.4, 0, TX_COL.brown); E('box', x + 4.8, y + 2.6, z - 2.3, 0.4, 4.6, 0.4, 0, TX_COL.brown);
      E('box', x, y + 5, z - 2.3, 10.4, 0.6, 0.5, 0, TX_COL.brown); E('box', x, y + 2.8, z - 2.45, 9.4, 4, 0.1, 0, TX_COL.blue);
      for (k = 0; k < 5; k++) E('box', x, y + 3.2, z - 2.35, 0.3, 2.2, 0.06, k * 1.2566, TX_COL.white);
      for (i = 0; i < 9; i++) E('sph', x - 4.4 + i * 1.1, y + 5.5, z - 2, 0.2, 0.2, 0.2, 0, i % 2 ? TX_COL.yellow : TX_COL.flagred);
      return true;
    }
    if (o.t === 'bar'){
      /* a BBQ shack by the beach */
      E('box', x, y + 1.3, z - 0.6, 6, 2.6, 2.4, 0, [0.6, 0.38, 0.22]); E('box', x, y + 2.8, z - 0.6, 6.6, 0.3, 3, 0, [0.7, 0.18, 0.16]);
      E('box', x, y + 2.2, z + 0.62, 4, 0.7, 0.08, 0, TX_COL.white); E('box', x, y + 2.2, z + 0.66, 3.4, 0.3, 0.04, 0, TX_COL.flagred);
      E('cyl', x + 3.8, y + 0.8, z + 1, 0.9, 1.6, 0.9, 0, TX_COL.dark); E('box', x + 3.8, y + 2, z + 1, 0.2, 1.4, 0.2, 0, TX_COL.dark);
      for (i = 0; i < 3; i++){ E('box', x - 2 + i * 2, y + 0.7, z + 2.4, 1.6, 0.1, 1, 0, TX_COL.brown); E('box', x - 2 + i * 2, y + 0.35, z + 2.4, 0.15, 0.7, 0.15, 0, TX_COL.brown); }
      return true;
    }
    if (o.t === 'paella'){
      /* a giant BBQ smoker, puffing away */
      E('cyl', x, y + 1.2, z, 1.4, 3.4, 1.4, 0, TX_COL.dark, null, Math.PI / 2);
      E('box', x + 1.9, y + 1.3, z, 0.9, 1.8, 0.9, 0, TX_COL.dark); E('cyl', x + 1.9, y + 2.8, z, 0.18, 1.4, 0.18, 0, TX_COL.dark);
      [-1, 1].forEach(function(s){ E('box', x + s * 1.2, y + 0.3, z, 0.15, 0.6, 1.2, 0, TX_COL.steel); });
      E('cyl', x - 1.4, y + 0.3, z + 0.8, 0.3, 0.6, 0.3, 0, TX_COL.steel);
      return true;
    }
    if (o.t === 'flag'){
      /* the Lone Star flag of Texas */
      E('box', x, y + 3.5, z, 0.16, 7, 0.16, 0, [0.85, 0.85, 0.9]);
      E('box', x + 0.55, y + 6.2, z, 0.9, 1.6, 0.06, 0, TX_COL.blue); E('box', x + 1.8, y + 6.6, z, 1.6, 0.8, 0.06, 0, TX_COL.white); E('box', x + 1.8, y + 5.8, z, 1.6, 0.8, 0.06, 0, TX_COL.flagred);
      for (k = 0; k < 5; k++) E('box', x + 0.55, y + 6.2, z + 0.05, 0.12, 0.6, 0.03, k * 1.2566, TX_COL.white);
      return true;
    }
    if (o.t === 'pumpjack'){
      /* an oil pump nodding up and down (the arm is drawn each frame) */
      E('box', x, y + 0.2, z, 4, 0.4, 1.4, 0, [0.4, 0.4, 0.44]); E('box', x - 0.6, y + 1.6, z, 0.25, 2.8, 0.9, 0, [0.85, 0.6, 0.1]); E('box', x + 1.6, y + 0.8, z, 0.8, 1.2, 0.8, 0, [0.3, 0.3, 0.34]);
      return true;
    }
    if (o.t === 'watertower'){
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(q){ E('box', x + q[0] * 1.4, y + 4, z + q[1] * 1.4, 0.2, 8, 0.2, 0, TX_COL.steel); });
      E('cyl', x, y + 9.5, z, 3.2, 3, 3.2, 0, TX_COL.white); E('cone', x, y + 11.6, z, 3.3, 1.2, 3.3, 0, TX_COL.steel); E('box', x, y + 9.5, z + 1.6, 3.2, 1, 0.06, 0, TX_COL.blue); E('box', x, y + 9.5, z + 1.64, 2.6, 0.4, 0.04, 0, TX_COL.white);
      return true;
    }
    if (o.t === 'tunnel'){
      E('box', x, y + 3, z - 3, 4, 6, 2, 0, TX_COL.mesa); E('box', x, y + 3, z + 3, 4, 6, 2, 0, TX_COL.mesa); E('box', x, y + 5.5, z, 4, 1, 4, 0, TX_COL.mesa);
      E('box', x + (x < 0 ? -1.9 : 1.9), y + 2.5, z, 0.2, 5, 4, 0, [0.08, 0.07, 0.07]); E('rock', x + (x < 0 ? -3 : 3), y + 3, z, 6, 6.5, 9, 0.3, TX_COL.mesa);
      return true;
    }
    return false;
  }
  /* Tex, the cowboy guide at Ranch Square. */
  var TEX = { who: 'Tex, your guide', icon: '🤠', lang: 'Texas', countLang: 'Spanish, like lots of Texans', voice: 'taco', hi: 'Howdy {name}! I’m Tex, your guide. Welcome to Texas, partner! Want to learn some Texas words?', cool: 'Yee-haw! You’re a real star, partner!',
    nums: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'],
    words: [['hello', 'howdy'], ['you all', 'y’all'], ['chips', 'fries'], ['crisps', 'chips'], ['biscuits', 'cookies'], ['sweets', 'candy'], ['lorry', 'truck'], ['pavement', 'sidewalk'], ['trousers', 'pants'], ['jumper', 'sweater'],
      ['football', 'soccer'], ['holiday', 'vacation'], ['rubbish', 'trash'], ['lift', 'elevator'], ['flat', 'apartment'], ['petrol', 'gas'], ['queue', 'line'], ['mum', 'mom'], ['torch', 'flashlight'], ['autumn', 'fall'],
      ['friend', 'partner'], ['a big hat', 'a Stetson'], ['a car park', 'a parking lot'], ['the motorway', 'the freeway'], ['lemonade', 'soda']] };
  var TEX_LOOK = { skin: [0.92, 0.74, 0.6], shirt: [0.2, 0.36, 0.7], legs: [0.18, 0.24, 0.5], hair: [0.4, 0.26, 0.14], hat: 'cowboy', long: false };
  var MENU_TX = {
    juice: [['lem', '🍋', 'lemonade', 2], ['tea', '🧋', 'sweet tea', 1]], taco: [['rib', '🍖', 'plate of BBQ ribs', 6], ['bri', '🥩', 'brisket sandwich', 5]],
    ice: [['ice', '🍦', 'ice cream', 3], ['sno', '🍧', 'snow cone', 2]], pop: [['tac', '🌮', 'taco', 3], ['kol', '🥐', 'kolache', 2]]
  };
  var TX_INFO = [
    { k: 'alamo', x: 90, z: -55, name: 'The Alamo', icon: '🏰', fact: 'The Alamo is a famous old mission in San Antonio, Texas. It was built about 300 years ago!',
      h: { show: '2026 − 1724', say: 'The Alamo church was started in 1724. How many years ago is that? 2026 take away 1724.', num: 302, opts: [302, 312, 292] }, e: { show: '🏰 + 🏰', say: 'One mission and one more. How many?', num: 2 } },
    { k: 'windmills', x: 52, z: -44, name: 'Farm Windmills', icon: '🌬️', fact: 'On Texas ranches, windmills pump water up from under the ground for the cows to drink.',
      h: { show: '5 × 18', say: 'There are 5 windmills, and each fan has 18 blades. How many blades altogether?', num: 90, opts: [90, 80, 23] }, e: { show: '🌬️🌬️🌬️🌬️🌬️', say: 'How many windmills are there?', num: 5 } },
    { k: 'station', x: 62, z: -82, name: 'The Freight Train', icon: '🚂', fact: 'Long freight trains carry things right across America. Some are more than 100 wagons long!',
      h: { show: '100 − 37', say: 'A train has 100 wagons. 37 are left at the depot. How many keep going?', num: 63, opts: [63, 73, 67] }, e: { show: '🚃🚃🚃 + 🚃🚃🚃', say: '3 wagons and 3 more. How many wagons?', num: 6 } },
    { k: 'beach', x: 6, z: 88, name: 'The Gulf Coast', icon: '🏖️', fact: 'Texas has long sandy beaches on the Gulf of Mexico. The water is warm nearly all year!',
      h: { show: '$4 × 6', say: 'A sun umbrella costs 4 dollars. How much for 6 umbrellas?', num: 24 }, e: { show: '⛱️⛱️⛱️⛱️ − ⛱️', say: '4 umbrellas and 1 blows away. How many now?', num: 3 } },
    { k: 'bbq', x: 8, z: -60, name: 'Texas BBQ', icon: '🍖', fact: 'Texas is famous for BBQ. Brisket is cooked slowly in a smoker for about 12 hours!',
      h: { show: '12 ÷ 3', say: 'The brisket cooks for 12 hours. It has been 3 hours. What fraction is done? How many 3s go into 12?', num: 4 }, e: { show: '🍖🍖🍖🍖🍖🍖', say: 'Half of 6 ribs is how many?', num: 3 } },
    { k: 'country', x: 84, z: -30, name: 'Country Music', icon: '🎸', fact: 'Country music has guitars, fiddles and banjos. Lots of people do line dancing to it!',
      h: { show: '4 × 8', say: 'A line dance has 4 walls and 8 steps on each wall. How many steps?', num: 32 }, e: { show: '🎸🎸 + 🎸🎸🎸', say: '2 guitars and 3 more. How many guitars?', num: 5 } },
    { k: 'rodeo', x: -96, z: 15, name: 'The Rodeo', icon: '🤠', fact: 'At a rodeo, cowboys and cowgirls ride horses and catch calves with a rope called a lasso.',
      h: { show: '8 s × 3', say: 'A cowboy rides for 8 seconds, 3 times. How many seconds altogether?', num: 24 }, e: { show: '🐎🐎🐎 + 🐎', say: '3 horses and 1 more. How many horses?', num: 4 } },
    { k: 'star', x: -60, z: 46, name: 'The Lone Star', icon: '⭐', fact: 'Texas is called the Lone Star State because its flag has one big white star.',
      h: { show: '50 states', say: 'America has 50 states. Texas is the second biggest. Half of 50 is?', num: 25 }, e: { show: '⭐ = ?', say: 'How many stars are on the Texas flag?', num: 1, opts: [1, 2, 5] } },
    { k: 'oil', x: 76, z: 52, name: 'Oil Pumps', icon: '🛢️', fact: 'These nodding pumps bring oil up from deep under the ground. Some people call them nodding donkeys!',
      h: { show: '6 × 7', say: '6 pumps each fill 7 barrels a day. How many barrels?', num: 42 }, e: { show: '🛢️🛢️🛢️🛢️', say: 'Count the barrels. How many?', num: 4 } },
    { k: 'city', x: 34, z: 58, name: 'Big City', icon: '🏙️', fact: 'Houston and Dallas are huge cities with skyscrapers. Some are taller than 300 metres!',
      h: { show: '300 + 75', say: 'A tower is 300 metres, with a 75 metre spike on top. How tall altogether?', num: 375, opts: [375, 385, 365] }, e: { show: '🏙️🏙️🏙️ + 🏙️🏙️', say: '3 tall towers and 2 more. How many?', num: 5 } }
  ];
  /* Country tunes: banjo-ish plucks, bright and bouncy. */
  var TUNES_TX = [
    { name: 'Yee-Haw Hoedown', bpm: 122, inst: 'pluck', chords: ['G', 'G', 'C', 'G', 'D', 'D', 'G', 'G'],
      mel: 'G4 B4 D5 B4 G4 B4 D5 -|G5 - E5 D5 B4 - G4 -|C5 E5 G5 E5 C5 E5 G5 -|D5 B4 G4 B4 D5 - - -|A4 C5 D5 F#5 A5 - F#5 -|D5 C5 A4 F#4 A4 - D5 -|B4 D5 G5 D5 B4 G4 B4 -|G4 - - - - - - -' },
    { name: 'Dusty Trail', bpm: 112, inst: 'marimba', chords: ['D', 'G', 'A', 'D', 'D', 'G', 'A', 'D'],
      mel: 'F#4 - A4 - D5 - A4 -|G4 - B4 - D5 - B4 -|A4 - C#5 - E5 - C#5 -|D5 - - - A4 - - -|F#5 - E5 - D5 - A4 -|B4 - D5 - G5 - D5 -|E5 - C#5 - A4 - C#5 -|D5 - - - - - - -' },
    { name: 'Rodeo Romp', bpm: 128, inst: 'pluck', chords: ['C', 'F', 'G', 'C', 'Am', 'F', 'G', 'C'],
      mel: 'E5 D5 C5 - G4 - C5 -|A4 C5 F5 - C5 - A4 -|B4 D5 G5 - D5 - B4 -|C5 - E5 - G5 - - -|A4 C5 E5 - C5 - A4 -|F4 A4 C5 - F5 - C5 -|D5 E5 F5 E5 D5 - B4 -|C5 - - - - - - -' }
  ];
  var ES_INFO_SP = null, LOLA_SP = null, LOLA_LOOK_SP = null, MENU_ES_SP = null;
  /* Dress the España machinery for Spain or for Texas. */
  function esTheme(isl){
    if (!ES_INFO_SP){ ES_INFO_SP = ES_INFO; LOLA_SP = LOLA; LOLA_LOOK_SP = LOLA_LOOK; MENU_ES_SP = MENU_ES; }
    var tx = isl === 'texas';
    ES_INFO = tx ? TX_INFO : ES_INFO_SP; LOLA = tx ? TEX : LOLA_SP; LOLA_LOOK = tx ? TEX_LOOK : LOLA_LOOK_SP; MENU_ES = tx ? MENU_TX : MENU_ES_SP;
  }
  /* A cowboy hat, for the people in Texas and for the children too. */
  function txHat(x, y, z, col){ igCyl(x, y, z, 0.85, 0.05, 0.85, col); igCyl(x, y + 0.2, z, 0.44, 0.34, 0.5, col); igCyl(x, y + 0.08, z, 0.46, 0.07, 0.52, TX_COL.dark); }
  function texasOutfit(p, top, skin){
    txHat(0, top + 0.04, 0, p.kid === 'effie' ? [0.95, 0.5, 0.7] : [0.6, 0.4, 0.22]);
    if (!skin) igCube(0, p.kid === 'harry' ? 1.12 : 1.1, 0.26, 0.5, 0.16, 0.06, p.kid === 'effie' ? [0.6, 0.2, 0.8] : TX_COL.flagred);
  }
  function txTruck(c, x, y, z, yaw){
    var col = c.col;
    igPush(); igT(x, y, z); igRY(yaw);
    igCube(0, 0.85, 0, 2.1, 0.7, 5, col); igCube(0, 1.6, 0.6, 2, 0.9, 1.8, col); igCube(0, 1.62, 0.6, 2.04, 0.5, 1.5, [0.3, 0.42, 0.55]);
    igCube(0, 1.25, -1.5, 2.1, 0.12, 2, TX_COL.dark); igCube(-1, 1.3, -1.5, 0.1, 0.4, 2, col); igCube(1, 1.3, -1.5, 0.1, 0.4, 2, col);
    igCube(0, 0.8, 2.52, 1.9, 0.45, 0.06, TX_COL.steel); igCube(-0.7, 0.95, 2.53, 0.34, 0.2, 0.04, [1, 0.98, 0.8], 0.8); igCube(0.7, 0.95, 2.53, 0.34, 0.2, 0.04, [1, 0.98, 0.8], 0.8);
    [[-1, 1.6], [1, 1.6], [-1, -1.6], [1, -1.6]].forEach(function(w){ igPush(); igT(w[0], 0.48, w[1]); igRX(c.spin || 0); igRZ(Math.PI / 2); igCyl(0, 0, 0, 0.95, 0.4, 0.95, TX_COL.dark); igPop(); });
    igPop();
  }
  function txTrain(T){
    var ES = ISLE.ES, front = ES.rail.x0 + T.s, i, x, y = 1.2, z = ES.rail.z, cols = [[0.85, 0.6, 0.12], [0.7, 0.2, 0.16], [0.3, 0.45, 0.6], [0.55, 0.36, 0.22], [0.3, 0.5, 0.32], [0.7, 0.2, 0.16]];
    for (i = 0; i < 7; i++){
      x = front - 4 - i * 7.4; if (x < ES.rail.x0 - 2 || x > ES.rail.x1 + 2) continue;
      igPush(); igT(x, y, z); igRY(Math.PI / 2);
      if (i === 0){ igCube(0, 1.4, 0, 2.6, 2.6, 7, [0.95, 0.78, 0.1]); igCube(0, 2.4, 2.2, 2.4, 1, 2, [0.2, 0.25, 0.32]); igCube(0, 0.9, 3.4, 2.6, 0.8, 0.4, TX_COL.flagred); }
      else igCube(0, 1.5, 0, 2.6, 2.8, 6.6, cols[i % cols.length]);
      igCube(0, 0.05, 0, 1.8, 0.3, 6.8, TX_COL.dark);
      igPop();
    }
  }
  /* What moves in Texas, as well as the España things: tumbleweeds, the oil pumps, line dancers and a rider in the rodeo ring. */
  function texasInit(L, r){
    var i;
    L.weeds = []; for (i = 0; i < 8; i++) L.weeds.push({ x: -110 + r() * 220, z: -70 + r() * 130, v: 2 + r() * 2.5, rot: 0, ph: r() * 6 });
    L.rider = { a: 0 };
  }
  function texasStep(L, dt){
    (L.weeds || []).forEach(function(w){ if (kidBy(w.x + 0.8, w.z, 1.1)) return;      /* a tumbleweed stops against a child, and rolls on when they move */
      w.x += w.v * dt; w.rot += w.v * dt * 1.4; if (w.x > 118){ w.x = -118; w.z = -70 + Math.random() * 130; } });
    if (L.rider){ var na = L.rider.a + 0.32; if (!kidBy(ISLE.ES.pitch.x + Math.cos(na) * 8, ISLE.ES.pitch.z + Math.sin(na) * 5, 2.2)) L.rider.a += dt * 0.7; }      /* he reins in for a child in front of him */
  }
  function texasDraw(L, near, t){
    var ES = ISLE.ES, y;
    (L.weeds || []).forEach(function(w){ if (!near(w.x, w.z)) return; y = ISLE.groundAt(w.x, w.z); if (y < 0.5) return; var b = Math.abs(Math.sin(t * 3 + w.ph)) * 0.5;
      igPush(); igT(w.x, y + 0.6 + b, w.z); igRZ(-w.rot); igSph(0, 0, 0, 1.1, 1.1, 1.1, [0.7, 0.56, 0.34], 0, 0.85); igSph(0.2, 0.1, 0.1, 0.8, 0.8, 0.8, [0.58, 0.44, 0.26], 0, 0.8); igPop(); });
    ISLE.TX_PUMPS.forEach(function(q, i){ if (!near(q[0], q[1], 60)) return; var py = ISLE.groundAt(q[0], q[1]), a = Math.sin(t * 1.6 + i) * 0.35;
      igPush(); igT(q[0] - 0.6, py + 3.1, q[1]); igRZ(a); igCube(0, 0, 0, 4.4, 0.35, 0.4, [0.15, 0.15, 0.18]); igCube(-2.3, -0.3, 0, 0.6, 1, 0.5, [0.85, 0.6, 0.1]); igPop();
      igCube(q[0] - 2.9, py + 1.4 - a * 1.6, q[1], 0.08, 2.6, 0.08, TX_COL.steel); });
    if (near(ES.stage.x, ES.stage.z)){ var sy = ISLE.groundAt(ES.stage.x, ES.stage.z) + 0.82;
      [-3, -1.5, 0, 1.5].forEach(function(dx, i){ var st = Math.floor(t * 2 + i * 0.25) % 4; esPerson(ES.stage.x + dx + (st === 1 ? 0.3 : st === 3 ? -0.3 : 0), sy, ES.stage.z - 1.4, st === 2 ? 0.5 : 0, { skin: SKINS[i % 5], shirt: [[0.8, 0.2, 0.2], [0.2, 0.4, 0.8], [0.95, 0.75, 0.2], [0.3, 0.6, 0.35]][i], legs: [0.18, 0.24, 0.5], hair: HAIRS[i % 5], hat: 'cowboy', long: i % 2 === 1 }, t * 5, 'cheer'); });
      esPerson(ES.stage.x + 3.2, sy, ES.stage.z - 1.8, 0, { skin: SKINS[2], shirt: [0.95, 0.95, 0.95], legs: [0.18, 0.24, 0.5], hair: HAIRS[1], hat: 'cowboy' }, t * 6, 'guitar');
      igPush(); igT(ES.stage.x + 3.2, sy + 1.1, ES.stage.z - 1.45); igRZ(0.6); igSph(0, -0.2, 0, 0.6, 0.7, 0.2, [0.75, 0.45, 0.2]); igCube(0.05, 0.55, 0, 0.1, 1, 0.06, [0.3, 0.2, 0.12]); igPop();
      if (Math.abs(IS.g.players[0].x - ES.stage.x) < 14 && Math.abs(IS.g.players[0].z - ES.stage.z) < 14 && ((t * 2) % 1) < 0.04) isleSfx('', [[1200, 900, 0.05, 'triangle', 0.03], [900, 1200, 0.05, 'triangle', 0.03, 0.12]]); }
    if (L.rider && near(ES.pitch.x, ES.pitch.z)){ var a2 = L.rider.a, rx = ES.pitch.x + Math.cos(a2) * 8, rz = ES.pitch.z + Math.sin(a2) * 5, ry = ISLE.groundAt(rx, rz), yaw = Math.atan2(-Math.sin(a2) * 8, Math.cos(a2) * 5);
      var hs = { x: rx, z: rz, yaw: yaw, walk: t * 8 };
      esFour(hs, ry, [0.5, 0.3, 0.16], 1.2, null, function(){ igSph(0, 1.5, 0.95, 0.36, 0.4, 0.62, [0.5, 0.3, 0.16]); igCube(0, 1.4, 0.4, 0.12, 0.5, 0.7, TX_COL.dark); });
      esPerson(rx, ry + 0.9, rz, yaw, { skin: SKINS[1], shirt: [0.8, 0.2, 0.2], legs: [0.18, 0.24, 0.5], hair: HAIRS[0], hat: 'cowboy' }, 0, 'wave');
      var la = t * 6; igPush(); igT(rx, ry + 3.6, rz); igRY(la); igCyl(0.8, 0, 0, 0.9, 0.05, 0.9, [0.85, 0.75, 0.5]); igPop(); }
  }
