  /* ---------- The Zoo (Adam, 24 Dec 2026): 30 animals in big enclosures. Walk in and you're the zookeeper, with jobs to do –
     feeding (times and adding), counting, sweeping up (take-aways) and learning a fact about each animal. ---------- */
  /* id, name (plural), emoji, ground, shape, colours, size, food, food emoji, legs, fact */
  function zmul(c, k){ return [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)]; }
  var ZOO_ANIMALS = [
    ['lion', 'lions', '🦁', 'sav', { k: 'quad', c: [0.86, 0.62, 0.28], c2: [0.95, 0.82, 0.55], mane: [0.55, 0.3, 0.12], s: 1.25, tail: 'tuft' }, 'meat', '🥩', 4, 'Lions live in family groups called prides. A lion’s roar can be heard eight kilometres away!'],
    ['tiger', 'tigers', '🐯', 'jun', { k: 'quad', c: [0.95, 0.52, 0.12], c2: [1, 0.95, 0.88], stripes: [0.12, 0.1, 0.1], s: 1.25, tail: 'long' }, 'meat', '🥩', 4, 'Every tiger has its own pattern of stripes, just like a fingerprint.'],
    ['elephant', 'elephants', '🐘', 'sav', { k: 'quad', c: [0.58, 0.58, 0.62], c2: [0.62, 0.62, 0.66], s: 2.6, trunk: 1, ears: 'big', legs: 1.2, tail: 'short' }, 'hay', '🌾', 4, 'Elephants are the biggest animals on land. They use their trunks to drink, smell and say hello.'],
    ['giraffe', 'giraffes', '🦒', 'sav', { k: 'quad', c: [0.95, 0.75, 0.35], c2: [1, 0.92, 0.75], spots: [0.6, 0.35, 0.15], s: 1.5, neck: 2.6, legs: 1.8, tail: 'tuft', horns: 1 }, 'leaves', '🌿', 4, 'Giraffes are the tallest animals in the world. Their tongues can be half a metre long!'],
    ['zebra', 'zebras', '🦓', 'sav', { k: 'quad', c: [0.97, 0.97, 0.97], c2: [0.97, 0.97, 0.97], stripes: [0.1, 0.1, 0.12], s: 1.3, legs: 1.2, neck: 0.7, mane: [0.1, 0.1, 0.12], tail: 'tuft' }, 'grass', '🌾', 4, 'No two zebras have exactly the same stripes.'],
    ['hippo', 'hippos', '🦛', 'wat', { k: 'quad', c: [0.55, 0.47, 0.55], c2: [0.85, 0.65, 0.7], s: 2.2, legs: 0.6, ears: 'small', tail: 'short' }, 'watermelon', '🍉', 4, 'Hippos spend most of the day in water to keep cool, and can hold their breath for about five minutes.'],
    ['rhino', 'rhinos', '🦏', 'sav', { k: 'quad', c: [0.6, 0.58, 0.55], c2: [0.66, 0.64, 0.6], s: 2, legs: 0.85, horn: 1, ears: 'small', tail: 'short' }, 'grass', '🌾', 4, 'A rhino’s horn is made of keratin, the same stuff as your fingernails.'],
    ['gorilla', 'gorillas', '🦍', 'jun', { k: 'ape', c: [0.18, 0.17, 0.2], c2: [0.4, 0.38, 0.42], s: 1.5 }, 'bananas', '🍌', 2, 'Gorillas are the biggest apes. They live in families and eat mostly plants.'],
    ['monkey', 'monkeys', '🐒', 'jun', { k: 'ape', c: [0.55, 0.36, 0.2], c2: [0.95, 0.8, 0.65], s: 0.75, tail: 'curl' }, 'bananas', '🍌', 2, 'Some monkeys use their long tails like an extra hand to hold on to branches.'],
    ['panda', 'pandas', '🐼', 'bam', { k: 'quad', c: [0.97, 0.97, 0.97], c2: [0.12, 0.12, 0.14], s: 1.4, legs: 0.7, round: 1, ears: 'round', patch: 1, tail: 'short' }, 'bamboo', '🎋', 4, 'Giant pandas munch bamboo for up to twelve hours every day!'],
    ['redpanda', 'red pandas', '🦊', 'bam', { k: 'quad', c: [0.8, 0.32, 0.12], c2: [0.25, 0.12, 0.08], s: 0.7, legs: 0.7, ears: 'point', tail: 'fluffy', rings: 1 }, 'bamboo', '🎋', 4, 'Red pandas wrap their big fluffy tails round themselves like a blanket.'],
    ['penguin', 'penguins', '🐧', 'arc', { k: 'bird', c: [0.12, 0.13, 0.18], c2: [1, 1, 1], beak: [1, 0.6, 0.15], s: 0.8, up: 1 }, 'fish', '🐟', 2, 'Penguins can’t fly, but they are brilliant swimmers.'],
    ['polarbear', 'polar bears', '🐻‍❄️', 'arc', { k: 'quad', c: [0.97, 0.96, 0.92], c2: [0.97, 0.96, 0.92], s: 1.8, legs: 0.85, ears: 'round', tail: 'short' }, 'fish', '🐟', 4, 'Polar bears have black skin under their white fur to soak up the sun’s warmth.'],
    ['seal', 'seals', '🦭', 'arc', { k: 'seal', c: [0.5, 0.5, 0.55], c2: [0.62, 0.62, 0.66], s: 1.2 }, 'fish', '🐟', 0, 'Seals have a thick layer of fat called blubber to keep warm in icy water.'],
    ['kangaroo', 'kangaroos', '🦘', 'out', { k: 'roo', c: [0.75, 0.5, 0.3], c2: [0.92, 0.8, 0.65], s: 1.3 }, 'grass', '🌿', 2, 'Baby kangaroos are called joeys. They grow up in their mum’s pouch.'],
    ['koala', 'koalas', '🐨', 'out', { k: 'quad', c: [0.62, 0.62, 0.66], c2: [0.92, 0.92, 0.92], s: 0.7, legs: 0.6, round: 1, ears: 'fluffy', tail: 'none' }, 'eucalyptus leaves', '🌿', 4, 'Koalas sleep for up to twenty hours a day and eat eucalyptus leaves.'],
    ['croc', 'crocodiles', '🐊', 'wat', { k: 'croc', c: [0.3, 0.45, 0.22], c2: [0.75, 0.75, 0.5], s: 1.5 }, 'fish', '🐟', 4, 'Crocodiles have been around since the time of the dinosaurs.'],
    ['flamingo', 'flamingos', '🦩', 'wat', { k: 'bird', c: [1, 0.55, 0.65], c2: [1, 0.62, 0.72], beak: [0.15, 0.12, 0.15], s: 1, legs: 2, neck: 1 }, 'shrimps', '🦐', 2, 'Flamingos are pink because of the shrimps and tiny plants they eat.'],
    ['parrot', 'parrots', '🦜', 'jun', { k: 'bird', c: [0.9, 0.15, 0.15], c2: [0.2, 0.5, 1], beak: [0.95, 0.85, 0.5], s: 0.6, up: 1, wings: [0.2, 0.75, 0.3] }, 'seeds', '🌰', 2, 'Some parrots can copy words they hear people say.'],
    ['owl', 'owls', '🦉', 'wood', { k: 'bird', c: [0.55, 0.4, 0.25], c2: [0.9, 0.82, 0.65], beak: [0.95, 0.75, 0.2], s: 0.7, up: 1, round: 1 }, 'mice', '🐭', 2, 'Owls can turn their heads almost all the way round.'],
    ['camel', 'camels', '🐫', 'des', { k: 'quad', c: [0.85, 0.68, 0.42], c2: [0.9, 0.75, 0.5], s: 1.7, legs: 1.5, neck: 1.2, hump: 1, tail: 'tuft' }, 'hay', '🌾', 4, 'A camel’s hump stores fat, not water.'],
    ['meerkat', 'meerkats', '🦦', 'des', { k: 'roo', c: [0.82, 0.68, 0.48], c2: [0.95, 0.88, 0.72], s: 0.5, thin: 1 }, 'bugs', '🐛', 2, 'Meerkats take turns to stand on guard and watch out for danger.'],
    ['sloth', 'sloths', '🦥', 'jun', { k: 'ape', c: [0.58, 0.48, 0.36], c2: [0.85, 0.78, 0.65], s: 0.8, slow: 1 }, 'leaves', '🍃', 4, 'Sloths move so slowly that tiny green plants can grow in their fur.'],
    ['turtle', 'turtles', '🐢', 'wat', { k: 'turtle', c: [0.35, 0.55, 0.3], c2: [0.55, 0.42, 0.25], s: 1 }, 'lettuce', '🥬', 4, 'Some giant tortoises can live for more than a hundred years.'],
    ['snake', 'snakes', '🐍', 'des', { k: 'snake', c: [0.45, 0.65, 0.2], c2: [0.95, 0.8, 0.2], s: 1 }, 'eggs', '🥚', 0, 'Snakes smell with their tongues.'],
    ['wolf', 'wolves', '🐺', 'wood', { k: 'quad', c: [0.55, 0.55, 0.58], c2: [0.85, 0.85, 0.85], s: 1.1, legs: 1, ears: 'point', tail: 'fluffy', glb: 'Wolf' }, 'meat', '🥩', 4, 'Wolves live in packs and howl to talk to each other.'],
    ['fox', 'foxes', '🦊', 'wood', { k: 'quad', c: [0.92, 0.45, 0.15], c2: [1, 0.95, 0.9], s: 0.75, legs: 0.85, ears: 'point', tail: 'fluffy', glb: 'Fox' }, 'berries', '🫐', 4, 'Foxes use their bushy tails to keep warm when they curl up to sleep.'],
    ['deer', 'deer', '🦌', 'wood', { k: 'quad', c: [0.65, 0.42, 0.25], c2: [0.95, 0.88, 0.75], s: 1.2, legs: 1.4, neck: 0.8, antlers: 1, tail: 'short', glb: 'Stag' }, 'apples', '🍎', 4, 'Male deer grow brand-new antlers every year.'],
    ['alpaca', 'alpacas', '🦙', 'farm', { k: 'quad', c: [0.97, 0.92, 0.82], c2: [0.97, 0.92, 0.82], s: 1.2, legs: 1.2, neck: 1.4, ears: 'long', fluffy: 1, tail: 'short', glb: 'Alpaca' }, 'hay', '🌾', 4, 'Alpacas hum to each other, and their soft wool makes cosy jumpers.'],
    ['ostrich', 'ostriches', '🐦', 'sav', { k: 'bird', c: [0.15, 0.13, 0.13], c2: [0.95, 0.75, 0.65], beak: [0.95, 0.75, 0.55], s: 1.5, legs: 2.4, neck: 1.6 }, 'seeds', '🌾', 2, 'Ostriches are the biggest birds. They can’t fly, but they can run faster than a racehorse.']
  ];
  var ZOO_GROUND = { sav: [0.86, 0.74, 0.42], jun: [0.25, 0.5, 0.2], wat: [0.42, 0.6, 0.3], bam: [0.4, 0.6, 0.25], arc: [0.92, 0.95, 1], out: [0.82, 0.5, 0.28], wood: [0.32, 0.48, 0.22], des: [0.92, 0.8, 0.52], farm: [0.45, 0.7, 0.3] };
  var ZOO_POOL = { wat: 1, arc: 1 };
  /* the pens: 6 across, 5 down, each 17 × 17 with walkways between */
  function zooPens(){
    if (IS.zooPens) return IS.zooPens;
    var Z = ISLE.ZOO, out = [], i, c, r;
    if (!Z) return (IS.zooPens = []);
    for (i = 0; i < 30; i++){ c = i % 6; r = Math.floor(i / 6);
      var x0 = Z.x0 + 6 + c * 20.5, z0 = Z.z0 + 6 + r * 23, A = ZOO_ANIMALS[i];
      out.push({ i: i, a: A, x0: x0, x1: x0 + 17, z0: z0, z1: z0 + 17, cx: x0 + 8.5, cz: z0 + 8.5, sx: x0 + 8.5, sz: z0 + 18.6, n: 2 + ((i * 7 + 3) % 4) }); }
    return (IS.zooPens = out);
  }
  function zooPenAt(x, z){ var P = zooPens(), i; for (i = 0; i < P.length; i++) if (x >= P[i].x0 && x <= P[i].x1 && z >= P[i].z0 && z <= P[i].z1) return P[i]; return null; }
  /* the ground colour of the zoo: each pen its own habitat, a pool in the watery and icy ones, paths in between */
  function zooCellColour(x, z){
    if (!ISLE.inZoo || !ISLE.inZoo(x, z)) return null;
    var P = zooPenAt(x, z);
    if (!P) return [0.78, 0.72, 0.62];
    if (ZOO_POOL[P.a[3]] && Math.hypot(x - (P.cx + 3), z - (P.cz - 3)) < 4.2) return P.a[3] === 'arc' ? [0.55, 0.78, 0.95] : [0.3, 0.6, 0.85];
    return ZOO_GROUND[P.a[3]];
  }
  /* the animals: each pen has a few, wandering about inside */
  function zooInit(){
    IS.zooAn = [];
    zooPens().forEach(function(P){ var k; for (k = 0; k < P.n; k++) IS.zooAn.push({ pen: P, x: P.cx + (k - P.n / 2) * 2.4, z: P.cz + (k % 2) * 2, tx: P.cx, tz: P.cz, yaw: k, speed: 0, wait: k, walk: 0 }); });
  }
  function zooStepAnimals(dt, fx, fz){
    if (!IS.zooAn) zooInit();
    IS.zooAn.forEach(function(A){
      var P = A.pen, dx, dz, d, sp = A.pen.a[4].slow ? 0.35 : 1.6;
      if (Math.abs(A.x - fx) > 90 || Math.abs(A.z - fz) > 90) return;
      if (A.wait > 0){ A.wait -= dt; A.speed = 0; return; }
      dx = A.tx - A.x; dz = A.tz - A.z; d = Math.hypot(dx, dz);
      if (d < 0.4){ A.wait = 1.5 + Math.random() * 4; A.tx = P.x0 + 2.5 + Math.random() * 12; A.tz = P.z0 + 2.5 + Math.random() * 12; A.speed = 0; return; }
      A.yaw = Math.atan2(dx, dz); A.speed = sp; A.x += dx / d * sp * dt; A.z += dz / d * sp * dt; A.walk += sp * dt * 3;
    });
  }
  /* ---- drawing an animal from simple soft shapes (or a proper 3D model where we have one) ---- */
  function zooBeast(A){
    var D = A.pen.a[4], s = D.s || 1, c = D.c, c2 = D.c2 || c, L = (D.legs || 1), y0 = ISLE.groundAt(A.x, A.z), sw = A.speed > 0.1 ? Math.sin(A.walk) * 0.5 : 0, t = IS.t, dark = [0.1, 0.08, 0.1];
    if (D.glb && HD && NEW3D && hdReady(D.glb)){ hdModel(D.glb, A.x, y0, A.z, A.yaw, 1, A.speed > 0.1 ? 'Walk' : 'Idle', t + A.pen.i); return; }
    igPush(); igT(A.x, y0, A.z); igRY(A.yaw); igS(s, s, s);
    if (D.k === 'quad'){
      var bh = 0.75 * L, body = D.round ? [1.05, 0.9, 1.25] : [0.8, 0.7, 1.5];
      [[-0.28, 0.5], [0.28, 0.5], [-0.28, -0.5], [0.28, -0.5]].forEach(function(q, j){ igPush(); igT(q[0], bh, q[1]); igRX((j % 2 ? sw : -sw) * 0.6); igCyl(0, -bh / 2, 0, 0.2, bh, 0.2, D.patch ? c2 : c); igSph(0, -bh + 0.05, 0.03, 0.22, 0.12, 0.26, D.patch ? c2 : zmul(c, 0.7)); igPop(); });
      igSph(0, bh + 0.35, 0, body[0], body[1], body[2], c);
      igSph(0, bh + 0.15, 0, body[0] * 0.8, body[1] * 0.6, body[2] * 0.8, c2);
      if (D.stripes) for (var k = -2; k <= 2; k++) igCube(0, bh + 0.42, k * 0.26, body[0] * 1.02, body[1] * 0.85, 0.07, D.stripes);
      if (D.spots) for (k = 0; k < 6; k++) igSph(Math.sin(k * 2.1) * 0.38, bh + 0.5 + Math.cos(k * 1.3) * 0.15, Math.cos(k * 2.7) * 0.5, 0.16, 0.16, 0.16, D.spots);
      if (D.hump) igSph(0, bh + 0.85, -0.05, 0.45, 0.42, 0.55, c);
      if (D.fluffy) igSph(0, bh + 0.45, 0, body[0] * 1.15, body[1] * 1.1, body[2] * 1.05, c);
      var nk = D.neck || 0.4, hz = body[2] * 0.5 + 0.1, hy = bh + 0.55 + nk * 0.8;
      if (nk > 0.5){ igPush(); igT(0, bh + 0.5, hz - 0.1); igRX(-0.35); igCyl(0, nk / 2, 0, 0.26, nk, 0.26, c); if (D.mane) igCube(0, nk / 2, -0.14, 0.08, nk, 0.12, D.mane); if (D.spots) igSph(0, nk * 0.5, 0.12, 0.12, 0.12, 0.08, D.spots); igPop(); hz += Math.sin(0.35) * nk; }
      igPush(); igT(0, hy, hz); igRX(A.speed > 0.1 ? 0 : Math.sin(t * 0.8 + A.pen.i) * 0.08);
      igSph(0, 0, 0, 0.42, 0.4, 0.46, D.patch ? c : c);
      if (D.mane) igSph(0, 0, -0.08, 0.7, 0.7, 0.55, D.mane);
      igSph(0, -0.08, 0.36, 0.24, 0.2, 0.22, c2);
      igSph(0, 0.0, 0.52, 0.07, 0.06, 0.05, dark);
      igSph(-0.18, 0.12, 0.33, 0.07, 0.08, 0.05, dark); igSph(0.18, 0.12, 0.33, 0.07, 0.08, 0.05, dark);
      if (D.patch){ igSph(-0.18, 0.12, 0.3, 0.13, 0.11, 0.06, D.c2); igSph(0.18, 0.12, 0.3, 0.13, 0.11, 0.06, D.c2); }
      var ear = D.ears || 'point';
      if (ear === 'big'){ igSph(-0.5, 0.05, -0.05, 0.08, 0.55, 0.5, c); igSph(0.5, 0.05, -0.05, 0.08, 0.55, 0.5, c); }
      else if (ear === 'round' || ear === 'fluffy'){ igSph(-0.32, 0.32, -0.05, 0.17, 0.17, 0.1, D.patch ? c2 : c); igSph(0.32, 0.32, -0.05, 0.17, 0.17, 0.1, D.patch ? c2 : c); }
      else if (ear === 'long'){ igCone(-0.16, 0.42, -0.05, 0.1, 0.38, 0.08, c); igCone(0.16, 0.42, -0.05, 0.1, 0.38, 0.08, c); }
      else if (ear !== 'small'){ igCone(-0.2, 0.36, -0.05, 0.12, 0.26, 0.08, c); igCone(0.2, 0.36, -0.05, 0.12, 0.26, 0.08, c); }
      if (D.trunk){ igPush(); igT(0, -0.1, 0.45); igRX(0.5 + Math.sin(t * 1.3) * 0.15); igCyl(0, -0.4, 0, 0.16, 0.85, 0.16, c); igPop(); igCone(-0.18, -0.15, 0.48, 0.05, 0.3, 0.05, [1, 0.98, 0.9]); igCone(0.18, -0.15, 0.48, 0.05, 0.3, 0.05, [1, 0.98, 0.9]); }
      if (D.horn){ igCone(0, 0.18, 0.55, 0.1, 0.35, 0.1, [0.85, 0.82, 0.75]); }
      if (D.horns){ igCyl(-0.12, 0.45, -0.05, 0.05, 0.25, 0.05, c); igCyl(0.12, 0.45, -0.05, 0.05, 0.25, 0.05, c); igSph(-0.12, 0.58, -0.05, 0.08, 0.08, 0.08, D.spots); igSph(0.12, 0.58, -0.05, 0.08, 0.08, 0.08, D.spots); }
      if (D.antlers){ [-1, 1].forEach(function(sd){ igPush(); igT(sd * 0.15, 0.35, -0.05); igRZ(sd * -0.5); igCyl(0, 0.3, 0, 0.04, 0.6, 0.04, [0.82, 0.72, 0.55]); igCyl(sd * -0.1, 0.42, 0.05, 0.03, 0.3, 0.03, [0.82, 0.72, 0.55]); igPop(); }); }
      igPop();
      var tl = D.tail || 'short';
      if (tl !== 'none'){ igPush(); igT(0, bh + 0.5, -body[2] * 0.5); igRX(-0.6 + Math.sin(t * 3 + A.pen.i) * 0.2);
        if (tl === 'fluffy'){ igSph(0, 0, -0.45, 0.22, 0.22, 0.55, c); if (D.rings) igSph(0, 0, -0.6, 0.23, 0.23, 0.12, D.c2); igSph(0, 0, -0.9, 0.16, 0.16, 0.16, D.rings ? c : c2); }
        else if (tl === 'long' || tl === 'tuft'){ igCyl(0, 0, -0.45, 0.06, 0.06, 0.9, c); igRX(Math.PI / 2); igCyl(0, -0.45, 0, 0.06, 0.9, 0.06, c); igPop(); igPush(); if (tl === 'tuft') igSph(0, bh + 0.2, -body[2] * 0.5 - 0.6, 0.1, 0.14, 0.1, D.mane || dark); }
        else igSph(0, 0, -0.1, 0.1, 0.1, 0.14, c);
        igPop(); }
    } else if (D.k === 'bird'){
      var lg = 0.45 * (D.legs || 1), nb = D.neck || 0;
      if (!D.up){ igCyl(-0.12, lg / 2, 0, 0.05, lg, 0.05, D.beak); igCyl(0.12, lg / 2, 0, 0.05, lg, 0.05, D.beak); }
      else { igSph(-0.12, 0.05, 0.08, 0.12, 0.05, 0.16, D.beak); igSph(0.12, 0.05, 0.08, 0.12, 0.05, 0.16, D.beak); }
      var by = D.up ? 0.55 : lg + 0.35;
      igSph(0, by, 0, D.round ? 0.5 : 0.42, D.up ? 0.6 : 0.4, D.up ? 0.42 : 0.62, c);
      igSph(0, by - 0.05, 0.12, D.up ? 0.34 : 0.3, D.up ? 0.45 : 0.3, 0.32, c2);
      igSph(-0.4, by + 0.05, -0.02, 0.1, D.up ? 0.4 : 0.25, 0.32, D.wings || c); igSph(0.4, by + 0.05, -0.02, 0.1, D.up ? 0.4 : 0.25, 0.32, D.wings || c);
      var hy2 = by + (D.up ? 0.62 : 0.3 + nb * 0.9), hz2 = D.up ? 0.05 : 0.45;
      if (nb){ igPush(); igT(0, by + 0.15, 0.35); igRX(-0.25); igCyl(0, nb * 0.45, 0, 0.11, nb * 0.9, 0.11, c2); igPop(); }
      igSph(0, hy2, hz2, 0.28, 0.27, 0.28, D.up ? c : c2);
      if (D.round) igSph(0, hy2 - 0.02, hz2 + 0.12, 0.24, 0.22, 0.12, c2);
      igPush(); igT(0, hy2 - 0.03, hz2 + 0.25); igRX(Math.PI / 2 + (D.legs > 1.5 && !D.up ? 0.6 : 0)); igCone(0, 0.08, 0, 0.08, 0.2, 0.08, D.beak); igPop();
      igSph(-0.12, hy2 + 0.06, hz2 + 0.22, 0.06, 0.06, 0.04, dark); igSph(0.12, hy2 + 0.06, hz2 + 0.22, 0.06, 0.06, 0.04, dark);
    } else if (D.k === 'ape' || D.k === 'roo'){
      var roo = D.k === 'roo', th = D.thin ? 0.7 : 1, hop = roo && A.speed > 0.1 ? Math.abs(Math.sin(A.walk * 0.7)) * 0.4 : 0;
      igT(0, hop, 0);
      igCyl(-0.2, 0.3, 0, 0.18 * th, 0.6, 0.2, c); igCyl(0.2, 0.3, 0, 0.18 * th, 0.6, 0.2, c);
      igSph(0, 0.95, roo ? -0.05 : 0, 0.48 * th, roo ? 0.62 : 0.55, 0.42 * th, c); igSph(0, 0.9, 0.18, 0.3 * th, 0.42, 0.22, c2);
      igPush(); igT(-0.48 * th, 1.05, 0.05); igRX(D.k === 'ape' ? -sw : 0.6); igCyl(0, -0.3, 0, 0.12, roo ? 0.4 : 0.75, 0.12, c); igPop();
      igPush(); igT(0.48 * th, 1.05, 0.05); igRX(D.k === 'ape' ? sw : 0.6); igCyl(0, -0.3, 0, 0.12, roo ? 0.4 : 0.75, 0.12, c); igPop();
      var hy3 = roo ? 1.75 : 1.65;
      igSph(0, hy3, 0.05, 0.36, 0.34, 0.34, c); igSph(0, hy3 - 0.06, 0.25, 0.24, 0.18, 0.16, c2);
      igSph(-0.12, hy3 + 0.06, 0.3, 0.06, 0.06, 0.04, dark); igSph(0.12, hy3 + 0.06, 0.3, 0.06, 0.06, 0.04, dark);
      if (roo){ igCone(-0.16, hy3 + 0.35, 0, 0.09, 0.3, 0.06, c); igCone(0.16, hy3 + 0.35, 0, 0.09, 0.3, 0.06, c); if (!D.thin){ igPush(); igT(0, 0.45, -0.35); igRX(-1.1); igCone(0, -0.55, 0, 0.18, 1.1, 0.18, c); igPop(); } }
      else { igSph(-0.36, hy3, 0, 0.12, 0.14, 0.08, c2); igSph(0.36, hy3, 0, 0.12, 0.14, 0.08, c2); }
      if (D.tail === 'curl'){ igPush(); igT(0, 0.7, -0.35); igRX(-0.9 + Math.sin(t * 2) * 0.2); igCyl(0, 0.4, 0, 0.05, 0.8, 0.05, c); igPop(); }
    } else if (D.k === 'croc'){
      igSph(0, 0.3, 0, 0.55, 0.3, 1.4, c); igSph(0, 0.18, 0, 0.5, 0.15, 1.3, c2);
      igPush(); igT(0, 0.28, -1.3); igRY(Math.sin(t * 1.5 + A.walk) * 0.3); igCone(0, 0, -0.7, 0.32, 1.5, 0.18, c); igPop();
      igSph(0, 0.3, 1.5, 0.32, 0.18, 0.7, c); igSph(-0.16, 0.45, 1.2, 0.08, 0.08, 0.08, [0.95, 0.85, 0.2]); igSph(0.16, 0.45, 1.2, 0.08, 0.08, 0.08, [0.95, 0.85, 0.2]);
      for (k = 0; k < 4; k++) igCyl(k < 2 ? -0.5 : 0.5, 0.12, k % 2 ? 0.7 : -0.6, 0.12, 0.25, 0.12, c);
    } else if (D.k === 'turtle'){
      igSph(0, 0.35, 0, 0.75, 0.45, 0.9, c2); for (k = 0; k < 5; k++) igSph(Math.sin(k * 1.26) * 0.38, 0.62, Math.cos(k * 1.26) * 0.45, 0.2, 0.08, 0.2, zmul(c2, 1.25));
      igSph(0, 0.3, 0.95, 0.24, 0.22, 0.28, c); igSph(-0.1, 0.38, 1.12, 0.05, 0.05, 0.04, dark); igSph(0.1, 0.38, 1.12, 0.05, 0.05, 0.04, dark);
      for (k = 0; k < 4; k++) igSph(k < 2 ? -0.6 : 0.6, 0.15, k % 2 ? 0.6 : -0.55, 0.18, 0.13, 0.25, c);
    } else if (D.k === 'snake'){
      for (k = 0; k < 9; k++){ var ph = A.walk * 0.8 + k * 0.7; igSph(Math.sin(ph) * 0.4, 0.15, 1.2 - k * 0.32, 0.2 - k * 0.012, 0.18 - k * 0.01, 0.26, k % 2 ? c2 : c); }
      igSph(Math.sin(A.walk * 0.8 - 0.7) * 0.4, 0.2, 1.5, 0.24, 0.18, 0.3, c); igSph(Math.sin(A.walk * 0.8 - 0.7) * 0.4 - 0.1, 0.3, 1.68, 0.05, 0.05, 0.04, dark); igSph(Math.sin(A.walk * 0.8 - 0.7) * 0.4 + 0.1, 0.3, 1.68, 0.05, 0.05, 0.04, dark);
    } else if (D.k === 'seal'){
      igSph(0, 0.4, 0, 0.55, 0.42, 1.0, c); igSph(0, 0.28, 0.1, 0.45, 0.28, 0.8, c2);
      igPush(); igT(0, 0.55, 0.85); igRX(-0.4 + Math.sin(t * 1.2 + A.pen.i) * 0.15); igSph(0, 0.25, 0, 0.36, 0.34, 0.38, c); igSph(-0.12, 0.33, 0.3, 0.06, 0.06, 0.04, dark); igSph(0.12, 0.33, 0.3, 0.06, 0.06, 0.04, dark); igSph(0, 0.2, 0.36, 0.08, 0.06, 0.05, dark); igPop();
      igSph(-0.55, 0.15, 0.4, 0.12, 0.06, 0.35, c); igSph(0.55, 0.15, 0.4, 0.12, 0.06, 0.35, c); igSph(0, 0.2, -1.05, 0.4, 0.06, 0.25, c);
    }
    igPop();
  }
  /* the zoo itself: gate, fences, pools, rocks, plants, signs, then the animals */
  function zooDraw(fx, fz){
    var Z = ISLE.ZOO, t = IS.t;
    if (!Z || fx < Z.x0 - 80 || fx > Z.x1 + 80 || fz < Z.z0 - 80 || fz > Z.z1 + 80) return;
    var gy = 1, wood = [0.55, 0.38, 0.22], green = [0.2, 0.55, 0.25];
    /* the big entrance gate on the south side */
    var gx = (Z.x0 + Z.x1) / 2, gz = Z.z1;
    igCube(gx - 7, gy + 3.5, gz, 1.6, 7, 1.6, [0.75, 0.55, 0.32]); igCube(gx + 7, gy + 3.5, gz, 1.6, 7, 1.6, [0.75, 0.55, 0.32]);
    igCube(gx, gy + 7.4, gz, 16, 1.6, 1.8, [0.3, 0.6, 0.3]); igSph(gx - 7, gy + 7.6, gz, 1.3, 1.3, 1.3, [1, 0.75, 0.2]); igSph(gx + 7, gy + 7.6, gz, 1.3, 1.3, 1.3, [1, 0.75, 0.2]);
    igLabel(gx, gy + 9.4, gz, 2.2, 'p:🦁 ZOO 🐘', 'p', false, 1);
    /* a fence round the whole zoo, with a gap at the gate */
    var e, s2;
    for (e = Z.x0; e <= Z.x1; e += 4){ if (Math.abs(e - gx) > 6 && Math.abs(e - fx) < 70) { igCyl(e, gy + 0.8, gz, 0.15, 1.6, 0.15, wood); } if (Math.abs(e - fx) < 70 && Math.abs(Z.z0 - fz) < 70) igCyl(e, gy + 0.8, Z.z0, 0.15, 1.6, 0.15, wood); }
    for (e = Z.z0; e <= Z.z1; e += 4){ if (Math.abs(e - fz) < 70){ if (Math.abs(Z.x0 - fx) < 70) igCyl(Z.x0, gy + 0.8, e, 0.15, 1.6, 0.15, wood); if (Math.abs(Z.x1 - fx) < 70) igCyl(Z.x1, gy + 0.8, e, 0.15, 1.6, 0.15, wood); } }
    zooPens().forEach(function(P){
      if (Math.abs(P.cx - fx) > 75 || Math.abs(P.cz - fz) > 75) return;
      var A = P.a, k;
      /* low fence posts and rails, with a little gate at the front */
      for (k = 0; k <= 17; k += 2.125){ igCyl(P.x0 + k, gy + 0.6, P.z0, 0.1, 1.2, 0.1, wood); igCyl(P.x0, gy + 0.6, P.z0 + k, 0.1, 1.2, 0.1, wood); igCyl(P.x1, gy + 0.6, P.z0 + k, 0.1, 1.2, 0.1, wood); if (Math.abs(P.x0 + k - P.cx) > 1.6) igCyl(P.x0 + k, gy + 0.6, P.z1, 0.1, 1.2, 0.1, wood); }
      [0.45, 1.0].forEach(function(h2){ igCube(P.cx, gy + h2, P.z0, 17, 0.08, 0.08, wood); igCube(P.x0, gy + h2, P.cz, 0.08, 0.08, 17, wood); igCube(P.x1, gy + h2, P.cz, 0.08, 0.08, 17, wood); igCube(P.x0 + 3.6, gy + h2, P.z1, 7.3, 0.08, 0.08, wood); igCube(P.x1 - 3.6, gy + h2, P.z1, 7.3, 0.08, 0.08, wood); });
      /* inside: rocks, plants or an ice floe to suit the animal */
      var hab = A[3];
      if (hab === 'jun' || hab === 'bam' || hab === 'wood' || hab === 'out'){ [[2.5, 3], [14, 4], [3, 13.5], [14.5, 13]].forEach(function(q, j){ var tx = P.x0 + q[0], tz = P.z0 + q[1]; igCyl(tx, gy + 1.2, tz, 0.35, 2.4, 0.35, [0.45, 0.32, 0.2]);
        if (hab === 'bam'){ for (var b2 = 0; b2 < 5; b2++) igCyl(tx + Math.sin(b2 * 1.3) * 0.7, gy + 2.2, tz + Math.cos(b2 * 1.3) * 0.7, 0.12, 4.4, 0.12, [0.5, 0.75, 0.3]); }
        else { igSph(tx, gy + 3.2, tz, 1.7, 1.4, 1.7, hab === 'out' ? [0.45, 0.6, 0.45] : green); igSph(tx + 0.6, gy + 3.8, tz - 0.3, 1.1, 0.9, 1.1, zmul(hab === 'out' ? [0.45, 0.6, 0.45] : green, 1.2)); } }); }
      if (hab === 'sav' || hab === 'des' || hab === 'out'){ igRock(P.x0 + 13, gy + 0.5, P.z0 + 12.5, 1.8, 1.2, 1.5, [0.7, 0.6, 0.48]); igRock(P.x0 + 4, gy + 0.4, P.z0 + 4, 1.3, 0.9, 1.1, [0.66, 0.58, 0.46]); if (hab === 'sav'){ igCyl(P.x0 + 4, gy + 2, P.z0 + 13, 0.3, 4, 0.3, [0.45, 0.32, 0.2]); igSph(P.x0 + 4, gy + 4.2, P.z0 + 13, 2.6, 0.6, 2.6, [0.35, 0.55, 0.2]); } if (hab === 'des'){ igCyl(P.x0 + 13, gy + 1.2, P.z0 + 4, 0.4, 2.4, 0.4, [0.35, 0.6, 0.3]); igCyl(P.x0 + 13.6, gy + 1.6, P.z0 + 4, 0.2, 0.9, 0.2, [0.35, 0.6, 0.3]); } }
      if (hab === 'arc'){ igCube(P.x0 + 4, gy + 0.5, P.z0 + 12, 5, 1, 4, [0.92, 0.96, 1]); igCube(P.x0 + 4.5, gy + 1.3, P.z0 + 12.4, 2.6, 0.8, 2.2, [0.85, 0.92, 1]); }
      if (hab === 'farm'){ igCube(P.x0 + 13.5, gy + 1.2, P.z0 + 3.5, 4, 2.4, 3, [0.75, 0.25, 0.2]); igCube(P.x0 + 13.5, gy + 2.7, P.z0 + 3.5, 4.3, 0.6, 3.3, [0.95, 0.95, 0.95]); igCube(P.x0 + 3.5, gy + 0.5, P.z0 + 4, 1.6, 1, 1.6, [0.95, 0.82, 0.35]); }
      /* the sign by the gate: the animal's picture */
      igCyl(P.sx - 2.4, gy + 1.1, P.z1 + 0.6, 0.12, 2.2, 0.12, wood); igCube(P.sx - 2.4, gy + 2.35, P.z1 + 0.6, 1.9, 1.1, 0.12, [0.98, 0.94, 0.82]);
      igLabel(P.sx - 2.4, gy + 2.4, P.z1 + 0.75, 0.9, 'p:' + A[2], 'p', false, 1);
      /* food bowl, filled once they've been fed */
      igCyl(P.cx + 4, gy + 0.15, P.z1 - 2, 0.7, 0.3, 0.7, [0.6, 0.6, 0.65]); if ((IS.zooFed || {})[P.i]) igLabel(P.cx + 4, gy + 0.6, P.z1 - 2, 0.7, 'p:' + A[7], 'p', false, 1);
    });
    (IS.zooAn || []).forEach(function(A){ if (Math.abs(A.x - fx) < 70 && Math.abs(A.z - fz) < 70) zooBeast(A); });
  }
  /* ---- the zookeeper's jobs ---- */
  function zooLevel(p){ return p.kid === 'effie' && !(FR && FR.hard) ? 0 : (FR && FR.hard) ? 2 : 1; }
  function zooJobs(){
    if (IS.zooJobs) return IS.zooJobs;
    var P = zooPens(), kinds = ['feed', 'count', 'fact', 'feed', 'sweep'], used = {}, out = [];
    kinds.forEach(function(k){ var i, tries = 0; do { i = Math.floor(Math.random() * P.length); } while (used[i] && tries++ < 40); used[i] = 1; out.push({ pen: i, k: k, done: false }); });
    return (IS.zooJobs = out);
  }
  function zooJobNow(){ var J = zooJobs().filter(function(j){ return !j.done; })[0]; return J || null; }
  function zooJobText(J){ var A = zooPens()[J.pen].a; return { feed: 'Feed the ' + A[1] + ' ' + A[7], count: 'Count the ' + A[1] + ' ' + A[2], fact: 'Learn about the ' + A[1] + ' 📖', sweep: 'Sweep the ' + A[1] + '’ pen 🧹' }[J.k]; }
  function zooStep(dt){
    var p = IS.g.players.filter(function(q){ return q.local; })[0];
    if (!p || !ISLE.ZOO) return;
    var Z = ISLE.ZOO, near = p.x > Z.x0 - 60 && p.x < Z.x1 + 60 && p.z > Z.z0 - 60 && p.z < Z.z1 + 60;
    if (near) zooStepAnimals(dt, p.x, p.z);
    var inside = ISLE.inZoo(p.x, p.z);
    if (inside && !IS.zooIn){ IS.zooIn = true; var J = zooJobNow(); isleToast('🦁 Welcome, Zookeeper!', 3.5); jingle(true);
      speakAs(J ? 'Welcome to the zoo! Today you are the zookeeper! Your first job: ' + zooJobText(J).replace(/[^\w\s’']/g, '') + '. Follow the arrow, then tap the sign by their gate.' : 'Welcome back, Head Zookeeper! Tap any sign to feed the animals or learn about them.', 'guide'); }
    else if (!inside && IS.zooIn && !(p.x > Z.x0 - 8 && p.x < Z.x1 + 8 && p.z > Z.z0 - 8 && p.z < Z.z1 + 8)) IS.zooIn = false;
  }
  /* talking at a pen's sign */
  function zooOffers(i, p){
    var A = zooPens()[i].a, J = zooJobNow(), L = [['zfeed', 'Shall we feed the ' + A[1] + '? They eat ' + A[6] + '.', A[7]], ['zcount', 'Can you count the ' + A[1] + '?', '🔢'], ['zfact', 'Would you like to learn about ' + A[1] + '?', '📖'], ['zsweep', 'Shall we sweep up their pen?', '🧹']];
    if (J && J.pen === i){ var first = { feed: 0, count: 1, fact: 2, sweep: 3 }[J.k]; L.unshift(L.splice(first, 1)[0]); L[0] = [L[0][0], 'Zookeeper job! ' + L[0][1], L[0][2]]; }
    return L;
  }
  function zooQuestion(v, i, p){
    var P = zooPens()[i], A = P.a, lv = zooLevel(p), a, b, q;
    if (v === 'zfeed'){ a = lv === 0 ? Math.min(P.n, 3) : P.n; b = lv === 0 ? rint(1, 2) : lv === 1 ? rint(2, 5) : rint(3, 9);
      q = { show: a + ' ' + A[2] + ' × ' + b + ' ' + A[7], pic: lv === 0 ? Array(a + 1).join('[' + rep(A[7], b) + '] ').trim() : '', say: 'There are ' + a + ' ' + (a === 1 ? A[0] : A[1]) + '. Each one needs ' + b + ' ' + A[6] + '. How many ' + A[6] + ' altogether?', num: a * b }; }
    else if (v === 'zcount'){ if (lv === 0 || A[8] === 0) q = { show: 'How many ' + A[2] + '?', say: 'How many ' + A[1] + ' can you count in here?', num: P.n };
      else q = { show: P.n + ' ' + A[2] + ' × ' + A[8] + ' legs', say: 'There are ' + P.n + ' ' + A[1] + '. Each one has ' + A[8] + ' legs. How many legs altogether?', num: P.n * A[8] }; }
    else if (v === 'zsweep'){ a = lv === 0 ? rint(4, 8) : lv === 1 ? rint(10, 20) : rint(25, 60); b = rint(2, a - 1);
      q = { show: a + ' 🧹 − ' + b, say: 'There are ' + a + ' piles of mess to sweep. You have swept ' + b + '. How many are left?', num: a - b }; }
    return q;
  }
  function zooFoodQ(i){
    var A = zooPens()[i].a, foods = ['meat', 'fish', 'bamboo', 'bananas', 'hay', 'leaves', 'seeds', 'eggs'].filter(function(f){ return f !== A[6] && A[6].indexOf(f) < 0; }).sort(function(){ return Math.random() - 0.5; }).slice(0, 2);
    return { show: 'What do ' + A[1] + ' eat?', say: 'What do ' + A[1] + ' like to eat?', num: A[6], opts: foods.concat([A[6]]).sort(function(){ return Math.random() - 0.5; }) };
  }
  function zooJobDone(i, kind, p){
    var J = zooJobs().filter(function(j){ return !j.done && j.pen === i && j.k === kind; })[0];
    if (kind === 'feed') (IS.zooFed = IS.zooFed || {})[i] = true;
    if (!J) return;
    J.done = true; earn(p, 5, 6, '🦁 Zookeeper job'); isleConfetti(p.x, p.y + 2.5, p.z, 40); jingle(true);
    var next = zooJobNow();
    if (!next){ earn(p, 30, 20, '🏅 Head Zookeeper'); isleConfetti(p.x, p.y + 3, p.z, 120); isleSfx('boom'); p.emo = { k: 'party', t: 0, icon: '🏅' }; isleToast('🏅 Head Zookeeper! +30 coins', 4.5); setTimeout(function(){ speakAs('Amazing! You finished every job. You are the Head Zookeeper!', 'guide'); }, 1800); IS.zooJobs = null; }
    else { isleToast('✅ Job done! Next: ' + zooJobText(next), 4); setTimeout(function(){ speakAs('Job done! Next job: ' + zooJobText(next).replace(/[^\w\s’']/g, ''), 'guide'); }, 1800); }
  }
  /* the chat at a sign (called from isleChat) */
  function zooChat(v, C, p){
    var i = +C.key.slice(4), A = zooPens()[i].a;
    if (v === 'zfact'){ C.busy = true; line(C.key, A[9] + ' Now a question!', function(){ var q = zooFoodQ(i); C.q = q; C.opts = q.opts; C.step = 'quiz'; C.after = function(ok){ if (ok) zooJobDone(i, 'fact', p); line(C.key, ok ? 'That’s right! ' + A[1] + ' eat ' + A[6] + '!' : 'Not quite – ' + A[1] + ' eat ' + A[6] + '.'); }; C.busy = false; }); return true; }
    if (v === 'zfeed' || v === 'zcount' || v === 'zsweep'){
      var q = zooQuestion(v, i, p), wrong = [q.num + 1, Math.max(0, q.num - 1), q.num + (q.num > 10 ? 10 : 2)].filter(function(x, j, arr){ return x !== q.num && arr.indexOf(x) === j; }).slice(0, 2);
      C.q = q; C.opts = wrong.concat([q.num]).sort(function(){ return Math.random() - 0.5; }); C.step = 'quiz';
      C.after = function(ok){ if (ok) zooJobDone(i, { zfeed: 'feed', zcount: 'count', zsweep: 'sweep' }[v], p); line(C.key, ok ? pickNew(['Brilliant zookeeping!', 'Yes! The ' + A[1] + ' are very happy!', 'Spot on, zookeeper!'], 'zooyes') : 'Not quite – it’s ' + q.num + '. Good try!'); };
      line(C.key, q.say); return true; }
    return false;
  }
  function zooKeyNear(p){ var P = zooPens(), i; if (!ISLE.inZoo || !ISLE.inZoo(p.x, p.z)) return ''; for (i = 0; i < P.length; i++) if (Math.abs(P[i].sx - 2.4 - p.x) < 3 && Math.abs(P[i].z1 + 1.2 - p.z) < 3) return 'zoo:' + i; return ''; }
  function zooTalker(key){ var P = zooPens()[+key.slice(4)]; return P ? { name: P.a[1].charAt(0).toUpperCase() + P.a[1].slice(1), icon: P.a[2], voice: 'guide', x: P.sx - 2.4, y: 3.6, z: P.z1 + 0.6, ent: null } : null; }
  function zooGoal(p){ var J = ISLE.inZoo && ISLE.inZoo(p.x, p.z) ? zooJobNow() : null, P; if (!J) return null; P = zooPens()[J.pen]; return { x: P.sx - 2.4, z: P.z1 + 1.5, text: zooJobText(J) }; }
