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
  /* Animals you can choose for a pen you build yourself (Adam, 24 Dec 2026: "pick from a list of animals to put in"). */
  var ZOO_EXTRA = [
    ['horse', 'horses', '🐴', 'farm', { k: 'quad', c: [0.55, 0.36, 0.22], c2: [0.6, 0.4, 0.25], s: 1.4, legs: 1.5, neck: 1, mane: [0.2, 0.12, 0.08], tail: 'tuft', glb: 'Horse' }, 'carrots', '🥕', 4, 'Horses can sleep standing up!'],
    ['cow', 'cows', '🐄', 'farm', { k: 'quad', c: [0.97, 0.97, 0.95], c2: [0.97, 0.97, 0.95], spots: [0.12, 0.1, 0.1], s: 1.5, legs: 1, horns: 1, tail: 'tuft', glb: 'Cow' }, 'grass', '🌾', 4, 'Cows have four parts to their tummy and chew their food twice.'],
    ['donkey', 'donkeys', '🫏', 'farm', { k: 'quad', c: [0.55, 0.52, 0.5], c2: [0.85, 0.82, 0.8], s: 1.2, legs: 1.1, ears: 'long', tail: 'tuft', glb: 'Donkey' }, 'hay', '🌾', 4, 'Donkeys have huge ears to help them hear and to keep cool.'],
    ['husky', 'huskies', '🐕', 'arc', { k: 'quad', c: [0.45, 0.45, 0.5], c2: [0.97, 0.97, 0.97], s: 0.85, legs: 0.9, ears: 'point', tail: 'fluffy', glb: 'Husky' }, 'meat', '🥩', 4, 'Huskies love the snow and can pull sledges a very long way.'],
    ['cheetah', 'cheetahs', '🐆', 'sav', { k: 'quad', c: [0.95, 0.75, 0.35], c2: [1, 0.92, 0.75], spots: [0.15, 0.1, 0.08], s: 1.05, legs: 1.2, tail: 'long' }, 'meat', '🥩', 4, 'Cheetahs are the fastest animals on land – as fast as a car on a motorway!'],
    ['bear', 'brown bears', '🐻', 'wood', { k: 'quad', c: [0.45, 0.28, 0.15], c2: [0.55, 0.36, 0.2], s: 1.7, legs: 0.85, ears: 'round', round: 1, tail: 'short' }, 'honey', '🍯', 4, 'Brown bears sleep through most of the winter. That’s called hibernating.'],
    ['rabbit', 'rabbits', '🐰', 'farm', { k: 'quad', c: [0.97, 0.95, 0.92], c2: [1, 0.85, 0.85], s: 0.45, legs: 0.6, round: 1, ears: 'long', tail: 'short' }, 'carrots', '🥕', 4, 'Rabbits’ teeth never stop growing, so they chew a lot!'],
    ['pig', 'pigs', '🐷', 'farm', { k: 'quad', c: [1, 0.72, 0.75], c2: [1, 0.8, 0.82], s: 1, legs: 0.6, round: 1, ears: 'point', tail: 'short' }, 'apples', '🍎', 4, 'Pigs are very clever – cleverer than dogs!'],
    ['sheep', 'sheep', '🐑', 'farm', { k: 'quad', c: [0.97, 0.96, 0.92], c2: [0.25, 0.22, 0.22], s: 1, legs: 0.8, fluffy: 1, ears: 'small', tail: 'short' }, 'grass', '🌾', 4, 'Sheep’s wool keeps growing, so farmers trim it every year.'],
    ['goat', 'goats', '🐐', 'farm', { k: 'quad', c: [0.95, 0.93, 0.88], c2: [0.95, 0.93, 0.88], s: 0.9, legs: 1, horns: 1, ears: 'long', tail: 'short' }, 'hay', '🌾', 4, 'Goats are brilliant climbers and can even climb trees!'],
    ['chicken', 'chickens', '🐔', 'farm', { k: 'bird', c: [0.97, 0.95, 0.9], c2: [0.97, 0.95, 0.9], beak: [1, 0.7, 0.2], s: 0.5, up: 1 }, 'corn', '🌽', 2, 'Chickens lay about one egg a day.'],
    ['duck', 'ducks', '🦆', 'wat', { k: 'bird', c: [0.55, 0.45, 0.3], c2: [0.3, 0.6, 0.35], beak: [1, 0.7, 0.2], s: 0.55, up: 1 }, 'peas', '🫛', 2, 'Ducks have waterproof feathers, so they stay dry in the pond.']
  ];
  [['Horse', 1.7], ['Cow', 1.5], ['Donkey', 1.4], ['Husky', 0.8]].forEach(function(q){ if (HD_MODELS) HD_MODELS[q[0]] = HD_MODELS[q[0]] || { url: 'models/' + q[0] + '.glb', h: q[1] }; });
  var ZOO_GROUND = { sav: [0.86, 0.74, 0.42], jun: [0.25, 0.5, 0.2], wat: [0.42, 0.6, 0.3], bam: [0.4, 0.6, 0.25], arc: [0.92, 0.95, 1], out: [0.82, 0.5, 0.28], wood: [0.32, 0.48, 0.22], des: [0.92, 0.8, 0.52], farm: [0.45, 0.7, 0.3] };
  var ZOO_POOL = { wat: 1, arc: 1 };
  var ZPX = -276, ZGATE = -210;      /* the 30 big pens start here; the gate stays where the path comes in */
  function zooAnimal(id){ var L = ZOO_ANIMALS.concat(ZOO_EXTRA), i; for (i = 0; i < L.length; i++) if (L[i][0] === id) return L[i]; return null; }
  function zooSave(){ V.zoo = V.zoo || { built: {}, extra: {} }; V.zoo.built = V.zoo.built || {}; V.zoo.extra = V.zoo.extra || {}; return V.zoo; }
  /* the build plots, 2 across and 5 down on the west side of the zoo */
  function zooPlots(){ var Z = ISLE.ZOO, out = [], k; if (!Z) return out; for (k = 0; k < 10; k++){ var x0 = Z.x0 + 5 + (k % 2) * 21, z0 = Z.z0 + 6 + Math.floor(k / 2) * 23; out.push({ k: k, x0: x0, x1: x0 + 17, z0: z0, z1: z0 + 17, cx: x0 + 8.5, cz: z0 + 8.5, sx: x0 + 8.5, sz: z0 + 18.6 }); } return out; }
  /* the pens: 6 across, 5 down, each 17 × 17 with walkways between – plus any the children have built */
  function zooPens(){
    if (IS.zooPens) return IS.zooPens;
    var Z = ISLE.ZOO, out = [], i, c, r, S = zooSave();
    if (!Z) return (IS.zooPens = []);
    for (i = 0; i < 30; i++){ c = i % 6; r = Math.floor(i / 6);
      var x0 = ZPX + 6 + c * 20.5, z0 = Z.z0 + 6 + r * 23, A = ZOO_ANIMALS[i];
      out.push({ i: i, a: A, x0: x0, x1: x0 + 17, z0: z0, z1: z0 + 17, cx: x0 + 8.5, cz: z0 + 8.5, sx: x0 + 8.5, sz: z0 + 18.6, n: Math.min(8, 2 + ((i * 7 + 3) % 4) + (S.extra[A[0]] || 0)) }); }
    zooPlots().forEach(function(P){ var id = S.built[P.k], A = id && zooAnimal(id); if (!A) return;
      out.push({ i: 30 + P.k, a: A, built: true, x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z1, cx: P.cx, cz: P.cz, sx: P.sx, sz: P.sz, n: Math.min(8, 2 + (S.extra[A[0]] || 0)) }); });
    return (IS.zooPens = out);
  }
  function zooPen(i){ var P = zooPens(), k; for (k = 0; k < P.length; k++) if (P[k].i === i) return P[k]; return null; }
  function zooPenAt(x, z){ var P = zooPens(), i; for (i = 0; i < P.length; i++) if (x >= P[i].x0 && x <= P[i].x1 && z >= P[i].z0 && z <= P[i].z1) return P[i]; return null; }
  function zooPlotAt(x, z){ var L = zooPlots(), i; for (i = 0; i < L.length; i++) if (x >= L[i].x0 && x <= L[i].x1 && z >= L[i].z0 && z <= L[i].z1) return L[i]; return null; }
  /* the ground colour of the zoo: each pen its own habitat, a pool in the watery and icy ones, paths in between */
  function zooCellColour(x, z){
    if (!ISLE.inZoo || !ISLE.inZoo(x, z)) return null;
    var P = zooPenAt(x, z);
    if (!P){ var PL = zooPlotAt(x, z); return PL ? (IS.zooBuild && IS.zooBuild.k === PL.k ? [0.62, 0.48, 0.32] : [0.55, 0.62, 0.38]) : [0.8, 0.74, 0.64]; }
    if (ZOO_POOL[P.a[3]] && Math.hypot(x - (P.cx + 3), z - (P.cz - 3)) < 4.2) return P.a[3] === 'arc' ? [0.55, 0.78, 0.95] : [0.3, 0.6, 0.85];
    return ZOO_GROUND[P.a[3]];
  }
  /* ---- the animals: each pen has a few, wandering about inside ---- */
  function zooInit(){
    IS.zooAn = []; IS.zooPoo = IS.zooPoo || {};
    zooPens().forEach(function(P){ var k; if (IS.zooPoo[P.i] == null) IS.zooPoo[P.i] = 1 + (P.i % 3); for (k = 0; k < P.n; k++) IS.zooAn.push({ pen: P, x: P.cx + (k - P.n / 2) * 2, z: P.cz + (k % 2) * 2, tx: P.cx, tz: P.cz, yaw: k, speed: 0, wait: k, walk: 0 }); });
  }
  function zooBowl(P){ return [P.cx + 4, P.z1 - 2]; }
  function zooStepAnimals(dt, fx, fz){
    if (!IS.zooAn) zooInit();
    IS.zooAn.forEach(function(A){
      var P = A.pen, dx, dz, d, sp = P.a[4].slow ? 0.35 : 1.6, fed = (IS.zooFed || {})[P.i];
      if (Math.abs(A.x - fx) > 90 || Math.abs(A.z - fz) > 90) return;
      var KB = kidBy(A.x, A.z, zooBeastR(P.a[4]) + 1.5);
      if (KB){ A.speed = 0; if (!A.look) A.look = true; A.wait = Math.max(A.wait, 0.6); return; }      /* someone has come to see them: stand still */
      if (A.wait > 0){ A.wait -= dt; A.speed = 0; return; }
      dx = A.tx - A.x; dz = A.tz - A.z; d = Math.hypot(dx, dz);
      if (d < 0.4){
        A.speed = 0;
        if (fed && IS.t - fed < 25){ var B = zooBowl(P), ang = Math.random() * 6.28; A.tx = B[0] + Math.cos(ang) * 1.6; A.tz = B[1] - 0.5 + Math.sin(ang) * 1.2; A.wait = 2 + Math.random() * 2; A.yaw = Math.atan2(B[0] - A.x, B[1] - A.z); return; }      /* dinner time: everyone round the bowl */
        A.wait = 1.5 + Math.random() * 4; A.tx = P.x0 + 2.5 + Math.random() * 12; A.tz = P.z0 + 2.5 + Math.random() * 12; return; }
      A.yaw = Math.atan2(dx, dz); A.speed = sp; A.x += dx / d * sp * dt; A.z += dz / d * sp * dt; A.walk += sp * dt * 3;
    });
    /* a little more poo now and then – somebody has to clear it up! */
    if (!IS.zooPooT || IS.t > IS.zooPooT){ IS.zooPooT = IS.t + 60; zooPens().forEach(function(P){ if (Math.random() < 0.25) IS.zooPoo[P.i] = Math.min(4, (IS.zooPoo[P.i] || 0) + 1); }); }
  }
  /* ---- people: families with balloons, and zookeepers tidying up ---- */
  function zooWalkPoints(){
    if (IS.zooPts) return IS.zooPts;
    var Z = ISLE.ZOO, xs = [Z.x0 + 2.5, ZPX + 2.5], zs = [], c, r, out = [];
    for (c = 0; c < 6; c++) xs.push(ZPX + 6 + c * 20.5 + 18.75);
    xs.push(Z.x0 + 23.75);
    for (r = 0; r < 5; r++) zs.push(Z.z0 + 6 + r * 23 + 20);
    zs.push(Z.z0 + 3);
    xs.forEach(function(x){ zs.forEach(function(z){ out.push([x, z]); }); });
    return (IS.zooPts = out);
  }
  var ZOO_PEOPLE = ['Casual_Male', 'Casual3_Female', 'Suit_Male', 'Doctor_Female_Young', 'Chef_Female'];
  var BALLOONS = [[1, 0.25, 0.3], [0.25, 0.55, 1], [1, 0.8, 0.15], [0.35, 0.85, 0.4], [0.85, 0.4, 1]];
  function zooFolkInit(){
    var P = zooWalkPoints(), i, out = [];
    for (i = 0; i < 18; i++){ var q = P[(i * 13) % P.length], kid = i % 3 === 1, keeper = i >= 15;
      out.push({ i: i, x: q[0], z: q[1], tx: q[0], tz: q[1], yaw: 0, sp: 0, wait: i * 0.4, model: keeper ? 'Worker_Male' : ZOO_PEOPLE[i % ZOO_PEOPLE.length], s: kid ? 0.62 : 1, kid: kid, keeper: keeper, balloon: kid || i % 4 === 0 ? BALLOONS[i % BALLOONS.length] : null, ph: i, broom: 0 }); }
    IS.zooFolk = out;
  }
  function zooFolkStep(dt){
    if (!IS.zooFolk) zooFolkInit();
    var P = zooWalkPoints();
    IS.zooFolk.forEach(function(F){
      if (F.wait > 0){ F.wait -= dt; F.sp = 0; if (F.broom > 0) F.broom -= dt; return; }
      var KF = kidBy(F.x, F.z, 1.5); if (KF){ F.sp = 0; F.yaw = Math.atan2(KF.x - F.x, KF.z - F.z); F.wait = 0.4; return; }
      var dx = F.tx - F.x, dz = F.tz - F.z, d = Math.hypot(dx, dz);
      if (d < 0.3){
        /* pick a neighbouring crossing: along the same row or column */
        var opts = P.filter(function(q){ return (Math.abs(q[0] - F.x) < 0.5 || Math.abs(q[1] - F.z) < 0.5) && Math.hypot(q[0] - F.x, q[1] - F.z) > 1 && Math.hypot(q[0] - F.x, q[1] - F.z) < 26; });
        var q = opts[Math.floor(Math.random() * opts.length)] || P[0];
        F.tx = q[0]; F.tz = q[1]; F.wait = Math.random() < 0.35 ? 2 + Math.random() * 4 : 0;
        if (F.keeper && Math.random() < 0.5){ F.wait = 4; F.broom = 4; var near = zooPens().filter(function(P2){ return Math.abs(P2.sx - F.x) < 14 && Math.abs(P2.sz - F.z) < 14 && (IS.zooPoo[P2.i] || 0) > 2; })[0]; if (near) IS.zooPoo[near.i]--; }      /* the other keepers help tidy up */
        return; }
      F.sp = F.kid ? 1.7 : 1.3; F.yaw = Math.atan2(dx, dz); F.x += dx / d * F.sp * dt; F.z += dz / d * F.sp * dt; F.ph += dt;
    });
  }
  function zooFolkDraw(fx, fz){
    (IS.zooFolk || []).forEach(function(F){
      if (Math.abs(F.x - fx) > 60 || Math.abs(F.z - fz) > 60) return;
      var y = ISLE.groundAt(F.x, F.z), hgt = F.s * 1.7;
      if (!(HD && NEW3D && hdReady(F.model) && hdModel(F.model, F.x, y, F.z, F.yaw, F.s, F.sp > 0.1 ? 'Walk' : 'Idle', F.ph))){
        var sw = F.sp > 0.1 ? Math.sin(F.ph * 7) * 0.4 : 0, col = F.keeper ? [0.3, 0.55, 0.3] : BALLOONS[F.i % BALLOONS.length];
        igPush(); igT(F.x, y, F.z); igRY(F.yaw); igS(F.s, F.s, F.s);
        igPush(); igT(-0.15, 0.75, 0); igRX(sw); igCyl(0, -0.37, 0, 0.12, 0.75, 0.12, [0.25, 0.3, 0.45]); igPop(); igPush(); igT(0.15, 0.75, 0); igRX(-sw); igCyl(0, -0.37, 0, 0.12, 0.75, 0.12, [0.25, 0.3, 0.45]); igPop();
        igSph(0, 1.1, 0, 0.32, 0.45, 0.24, col); igSph(0, 1.72, 0, 0.24, 0.26, 0.24, [0.95, 0.78, 0.62]); igSph(0, 1.86, -0.03, 0.25, 0.14, 0.25, [0.35, 0.22, 0.12]);
        igPop(); }
      if (F.keeper){ igSph(F.x, y + hgt + 0.08, F.z, 0.3 * F.s, 0.12, 0.3 * F.s, [0.25, 0.5, 0.25]); if (F.broom > 0){ var bx = F.x + Math.cos(F.yaw) * 0.5, bz = F.z - Math.sin(F.yaw) * 0.5, sw2 = Math.sin(IS.t * 6) * 0.3; igPush(); igT(bx, y, bz); igRZ(sw2); igCyl(0, 0.7, 0, 0.04, 1.4, 0.04, [0.6, 0.45, 0.25]); igCube(0, 0.08, 0, 0.4, 0.16, 0.12, [0.85, 0.7, 0.3]); igPop(); } }
      if (F.balloon){ var hx = F.x + Math.cos(F.yaw) * 0.35 * F.s, hz = F.z - Math.sin(F.yaw) * 0.35 * F.s, by = y + hgt + 1.1 + Math.sin(IS.t * 2 + F.i) * 0.08;
        igCyl(hx, y + hgt * 0.55 + (by - y - hgt * 0.55) / 2, hz, 0.012, by - y - hgt * 0.55, 0.012, [0.95, 0.95, 0.95]); igSph(hx, by + 0.3, hz, 0.32, 0.38, 0.32, F.balloon, 0.15); }
    });
  }
  /* ---- the zoo itself: gate, fences, pools, rocks, plants, signs, kiosks, then the animals ---- */
  var ZOO_KIOSKS = [{ id: 'ice', name: 'Ice creams', icon: '🍦', x: ZGATE - 26, z: -152, c: [1, 0.55, 0.75] }, { id: 'food', name: 'Snack bar', icon: '🌭', x: ZGATE + 26, z: -152, c: [1, 0.75, 0.2] }];
  function zooKiosk(K, gy){
    igCube(K.x, gy + 1.2, K.z, 3.6, 2.4, 2.6, [0.98, 0.96, 0.92]);
    for (var k = 0; k < 6; k++) igCube(K.x - 1.5 + k * 0.6, gy + 2.6, K.z + 1.55, 0.6, 0.18, 1.2, k % 2 ? [1, 1, 1] : K.c);      /* striped awning */
    igCube(K.x, gy + 2.55, K.z, 4, 0.2, 3, K.c);
    igCube(K.x, gy + 1.15, K.z + 1.35, 3.2, 0.15, 0.4, [0.6, 0.42, 0.25]);
    if (K.id === 'ice'){ igPush(); igT(K.x, gy + 3.4, K.z); igRX(Math.PI); igCone(0, 0, 0, 0.45, 1.1, 0.45, [0.92, 0.72, 0.45]); igPop(); igSph(K.x, gy + 3.55, K.z, 0.52, 0.48, 0.52, [1, 0.7, 0.8]); igSph(K.x, gy + 3.95, K.z, 0.4, 0.38, 0.4, [0.98, 0.96, 0.88]); igSph(K.x, gy + 4.32, K.z, 0.12, 0.12, 0.12, [0.85, 0.1, 0.15]); }
    else { igCyl(K.x, gy + 3.4, K.z, 0.35, 0.3, 1.3, [0.95, 0.8, 0.5]); igCyl(K.x, gy + 3.45, K.z, 0.22, 0.24, 1.55, [0.75, 0.32, 0.2]); igCube(K.x, gy + 3.62, K.z, 0.08, 0.04, 1.3, [1, 0.85, 0.1]); }
    igLabel(K.x, gy + 5, K.z, 1, 'p:' + K.icon, 'p', false, 1);
  }
  function zooFence(P, gy, wood, upTo){
    var k, st = upTo == null ? 3 : upTo;
    if (st >= 1) for (k = 0; k <= 17; k += 2.125){ igCyl(P.x0 + k, gy + 0.6, P.z0, 0.1, 1.2, 0.1, wood); igCyl(P.x0, gy + 0.6, P.z0 + k, 0.1, 1.2, 0.1, wood); igCyl(P.x1, gy + 0.6, P.z0 + k, 0.1, 1.2, 0.1, wood); if (Math.abs(P.x0 + k - P.cx) > 1.6) igCyl(P.x0 + k, gy + 0.6, P.z1, 0.1, 1.2, 0.1, wood); }
    if (st >= 2) [0.45, 1.0].forEach(function(h2){ igCube(P.cx, gy + h2, P.z0, 17, 0.08, 0.08, wood); igCube(P.x0, gy + h2, P.cz, 0.08, 0.08, 17, wood); igCube(P.x1, gy + h2, P.cz, 0.08, 0.08, 17, wood); igCube(P.x0 + 3.6, gy + h2, P.z1, 7.3, 0.08, 0.08, wood); igCube(P.x1 - 3.6, gy + h2, P.z1, 7.3, 0.08, 0.08, wood); });
  }
  /* What stops you in the zoo: the gate, the kiosks, every fence (the gap at the front is the way in), the signs, and the trees, rocks and barns inside. */
  function zooWalls(A){
    var Z = ISLE.ZOO, gy = 1, e;
    function box(x, z, hx, hz, h){ A.push([x - hx, x + hx, z - hz, z + hz, gy, gy + h]); }
    box(ZGATE - 7, Z.z1, 0.8, 0.8, 7); box(ZGATE + 7, Z.z1, 0.8, 0.8, 7);
    ZOO_KIOSKS.forEach(function(K){ box(K.x, K.z + 0.12, 1.85, 1.45, 3); });
    for (e = Z.x0; e <= Z.x1; e += 4){ if (Math.abs(e - ZGATE) > 6) box(e, Z.z1, 0.12, 0.12, 1.6); box(e, Z.z0, 0.12, 0.12, 1.6); }
    for (e = Z.z0; e <= Z.z1; e += 4){ box(Z.x0, e, 0.12, 0.12, 1.6); box(Z.x1, e, 0.12, 0.12, 1.6); }
    zooPlots().forEach(function(PL){ if (!zooSave().built[PL.k]) box(PL.sx - 2.4, PL.z1 + 0.6, 0.14, 0.14, 2.9); });
    zooPens().forEach(function(P){
      var hab = P.a[3], x = P.x0, z = P.z0;
      box(P.cx, P.z0, 8.55, 0.1, 1.2); box(P.x0, P.cz, 0.1, 8.55, 1.2); box(P.x1, P.cz, 0.1, 8.55, 1.2); box(P.x0 + 3.6, P.z1, 3.7, 0.1, 1.2); box(P.x1 - 3.6, P.z1, 3.7, 0.1, 1.2);
      box(P.sx - 2.4, P.z1 + 0.6, 0.14, 0.14, 2.9);
      if (hab === 'jun' || hab === 'bam' || hab === 'wood' || hab === 'out') [[2.5, 3], [14, 4], [3, 13.5], [14.5, 13]].forEach(function(q){ box(x + q[0], z + q[1], hab === 'bam' ? 0.75 : 0.22, hab === 'bam' ? 0.75 : 0.22, 2.4); });
      if (hab === 'sav' || hab === 'des' || hab === 'out'){ box(x + 13, z + 12.5, 0.85, 0.7, 1.1); box(x + 4, z + 4, 0.6, 0.5, 0.85); if (hab === 'sav') box(x + 4, z + 13, 0.18, 0.18, 4); if (hab === 'des') box(x + 13, z + 4, 0.24, 0.24, 2.4); }
      if (hab === 'arc') box(x + 4, z + 12, 2.5, 2, 1);
      if (hab === 'farm'){ box(x + 13.5, z + 3.5, 2, 1.5, 3); box(x + 3.5, z + 4, 0.8, 0.8, 1); }
    });
  }
  function zooBeastR(D){ var s = D.s || 1; if (D.glb) return 0.55; return Math.min(1.5, D.k === 'quad' || D.k === 'seal' ? s * 0.55 : D.k === 'croc' ? 0.95 : D.k === 'snake' ? 0.5 : D.k === 'turtle' ? 0.6 : s * 0.42); }
  function zooSolids(dot){
    var Z = ISLE.ZOO;
    if (!kidBy((Z.x0 + Z.x1) / 2, (Z.z0 + Z.z1) / 2, Math.max(Z.x1 - Z.x0, Z.z1 - Z.z0) / 2 + 8)) return;
    (IS.zooAn || []).forEach(function(A){ var D = A.pen.a[4]; dot(A.x, A.z, zooBeastR(D), ISLE.groundAt(A.x, A.z), 1.2 * (D.s || 1), 'animal'); });
    (IS.zooFolk || []).forEach(function(F){ dot(F.x, F.z, 0.36 * F.s, 1, 1.8 * F.s, 'person'); });
  }
  function zooPooDraw(P, gy){
    var n = IS.zooPoo[P.i] || 0, k;
    for (k = 0; k < n; k++){ var px = P.x0 + 3 + ((P.i * 37 + k * 53) % 11), pz = P.z0 + 3 + ((P.i * 19 + k * 29) % 10), br = [0.38, 0.24, 0.12];
      igSph(px, gy + 0.12, pz, 0.32, 0.14, 0.32, br); igSph(px, gy + 0.26, pz, 0.22, 0.12, 0.22, br); igSph(px, gy + 0.37, pz, 0.12, 0.1, 0.12, br);
      igSph(px + Math.sin(IS.t * 5 + k) * 0.35, gy + 0.75 + Math.sin(IS.t * 7 + k) * 0.1, pz + Math.cos(IS.t * 5 + k) * 0.35, 0.04, 0.04, 0.04, [0.1, 0.1, 0.1]); }      /* and a fly buzzing round it */
  }
  function zooDraw(fx, fz){
    var Z = ISLE.ZOO, t = IS.t;
    if (!Z || fx < Z.x0 - 80 || fx > Z.x1 + 80 || fz < Z.z0 - 80 || fz > Z.z1 + 80) return;
    var gy = 1, wood = [0.55, 0.38, 0.22], green = [0.2, 0.55, 0.25];
    if (!IS.zooAn) zooInit();      /* the camera can reach the zoo before the player does */
    /* the big entrance gate on the south side */
    var gx = ZGATE, gz = Z.z1;
    igCube(gx - 7, gy + 3.5, gz, 1.6, 7, 1.6, [0.75, 0.55, 0.32]); igCube(gx + 7, gy + 3.5, gz, 1.6, 7, 1.6, [0.75, 0.55, 0.32]);
    igCube(gx, gy + 7.4, gz, 16, 1.6, 1.8, [0.3, 0.6, 0.3]); igSph(gx - 7, gy + 7.6, gz, 1.3, 1.3, 1.3, [1, 0.75, 0.2]); igSph(gx + 7, gy + 7.6, gz, 1.3, 1.3, 1.3, [1, 0.75, 0.2]);
    igLabel(gx, gy + 9.4, gz, 2.2, 'p:🦁 ZOO 🐘', 'p', false, 1);
    /* a fence round the whole zoo, with a gap at the gate */
    var e;
    for (e = Z.x0; e <= Z.x1; e += 4){ if (Math.abs(e - gx) > 6 && Math.abs(e - fx) < 70) igCyl(e, gy + 0.8, gz, 0.15, 1.6, 0.15, wood); if (Math.abs(e - fx) < 70 && Math.abs(Z.z0 - fz) < 70) igCyl(e, gy + 0.8, Z.z0, 0.15, 1.6, 0.15, wood); }
    for (e = Z.z0; e <= Z.z1; e += 4){ if (Math.abs(e - fz) < 70){ if (Math.abs(Z.x0 - fx) < 70) igCyl(Z.x0, gy + 0.8, e, 0.15, 1.6, 0.15, wood); if (Math.abs(Z.x1 - fx) < 70) igCyl(Z.x1, gy + 0.8, e, 0.15, 1.6, 0.15, wood); } }
    ZOO_KIOSKS.forEach(function(K){ if (Math.abs(K.x - fx) < 70 && Math.abs(K.z - fz) < 70) zooKiosk(K, gy); });
    /* empty plots to build on */
    var S = zooSave();
    zooPlots().forEach(function(PL){
      if (S.built[PL.k] || Math.abs(PL.cx - fx) > 75 || Math.abs(PL.cz - fz) > 75) return;
      var B = IS.zooBuild && IS.zooBuild.k === PL.k ? IS.zooBuild : null;
      if (B){ zooFence(PL, gy, wood, B.step); igCube(PL.cx - 5, gy + 0.4, PL.cz + 4, 2, 0.8, 1.2, [0.7, 0.5, 0.3]); igCube(PL.cx - 5, gy + 0.95, PL.cz + 4, 1.6, 0.3, 1, [0.6, 0.42, 0.25]); }
      else { [[PL.x0, PL.z0], [PL.x1, PL.z0], [PL.x0, PL.z1], [PL.x1, PL.z1]].forEach(function(q){ igCone(q[0], gy + 0.4, q[1], 0.3, 0.8, 0.3, [1, 0.55, 0.1]); }); }      /* traffic cones mark the plot */
      igCyl(PL.sx - 2.4, gy + 1.1, PL.z1 + 0.6, 0.12, 2.2, 0.12, wood); igCube(PL.sx - 2.4, gy + 2.35, PL.z1 + 0.6, 1.9, 1.1, 0.12, [1, 0.85, 0.2]);
      igLabel(PL.sx - 2.4, gy + 2.4, PL.z1 + 0.75, 0.9, 'p:' + (B ? '🔨' : '🏗️'), 'p', false, 1);
    });
    zooPens().forEach(function(P){
      if (Math.abs(P.cx - fx) > 75 || Math.abs(P.cz - fz) > 75) return;
      var A = P.a;
      zooFence(P, gy, wood);
      /* inside: rocks, plants or an ice floe to suit the animal */
      var hab = A[3];
      if (hab === 'jun' || hab === 'bam' || hab === 'wood' || hab === 'out'){ [[2.5, 3], [14, 4], [3, 13.5], [14.5, 13]].forEach(function(q){ var tx = P.x0 + q[0], tz = P.z0 + q[1]; igCyl(tx, gy + 1.2, tz, 0.35, 2.4, 0.35, [0.45, 0.32, 0.2]);
        if (hab === 'bam'){ for (var b2 = 0; b2 < 5; b2++) igCyl(tx + Math.sin(b2 * 1.3) * 0.7, gy + 2.2, tz + Math.cos(b2 * 1.3) * 0.7, 0.12, 4.4, 0.12, [0.5, 0.75, 0.3]); }
        else { igSph(tx, gy + 3.2, tz, 1.7, 1.4, 1.7, hab === 'out' ? [0.45, 0.6, 0.45] : green); igSph(tx + 0.6, gy + 3.8, tz - 0.3, 1.1, 0.9, 1.1, zmul(hab === 'out' ? [0.45, 0.6, 0.45] : green, 1.2)); } }); }
      if (hab === 'sav' || hab === 'des' || hab === 'out'){ igRock(P.x0 + 13, gy + 0.5, P.z0 + 12.5, 1.8, 1.2, 1.5, [0.7, 0.6, 0.48]); igRock(P.x0 + 4, gy + 0.4, P.z0 + 4, 1.3, 0.9, 1.1, [0.66, 0.58, 0.46]); if (hab === 'sav'){ igCyl(P.x0 + 4, gy + 2, P.z0 + 13, 0.3, 4, 0.3, [0.45, 0.32, 0.2]); igSph(P.x0 + 4, gy + 4.2, P.z0 + 13, 2.6, 0.6, 2.6, [0.35, 0.55, 0.2]); } if (hab === 'des'){ igCyl(P.x0 + 13, gy + 1.2, P.z0 + 4, 0.4, 2.4, 0.4, [0.35, 0.6, 0.3]); igCyl(P.x0 + 13.6, gy + 1.6, P.z0 + 4, 0.2, 0.9, 0.2, [0.35, 0.6, 0.3]); } }
      if (hab === 'arc'){ igCube(P.x0 + 4, gy + 0.5, P.z0 + 12, 5, 1, 4, [0.92, 0.96, 1]); igCube(P.x0 + 4.5, gy + 1.3, P.z0 + 12.4, 2.6, 0.8, 2.2, [0.85, 0.92, 1]); }
      if (hab === 'farm'){ igCube(P.x0 + 13.5, gy + 1.2, P.z0 + 3.5, 4, 2.4, 3, [0.75, 0.25, 0.2]); igCube(P.x0 + 13.5, gy + 2.7, P.z0 + 3.5, 4.3, 0.6, 3.3, [0.95, 0.95, 0.95]); igCube(P.x0 + 3.5, gy + 0.5, P.z0 + 4, 1.6, 1, 1.6, [0.95, 0.82, 0.35]); }
      /* the sign by the gate: the animal's picture */
      igCyl(P.sx - 2.4, gy + 1.1, P.z1 + 0.6, 0.12, 2.2, 0.12, wood); igCube(P.sx - 2.4, gy + 2.35, P.z1 + 0.6, 1.9, 1.1, 0.12, [0.98, 0.94, 0.82]);
      igLabel(P.sx - 2.4, gy + 2.4, P.z1 + 0.75, 0.9, 'p:' + A[2], 'p', false, 1);
      /* food bowl, filled once they've been fed; water spray while they're washed; poo to clear up */
      var B = zooBowl(P); igCyl(B[0], gy + 0.15, B[1], 0.7, 0.3, 0.7, [0.6, 0.6, 0.65]); if ((IS.zooFed || {})[P.i] && IS.t - IS.zooFed[P.i] < 60) igLabel(B[0], gy + 0.6, B[1], 0.7, 'p:' + A[6], 'p', false, 1);
      zooPooDraw(P, gy);
      if ((IS.zooWash || {})[P.i] > IS.t && Math.random() < 0.5) (IS.zooAn || []).forEach(function(An){ if (An.pen === P && Math.random() < 0.4) islePuff(An.x, ISLE.groundAt(An.x, An.z) + 1.8 * (P.a[4].s || 1), An.z, 2, Math.random() < 0.5 ? [0.6, 0.85, 1] : [1, 1, 1], -1.5, 1, 0.12); });
    });
    (IS.zooAn || []).forEach(function(A){ if (Math.abs(A.x - fx) < 70 && Math.abs(A.z - fz) < 70) zooBeast(A); });
    zooFolkDraw(fx, fz);
  }
  /* ---- how many questions in the zoo follows the Mild / Medium / Max button ---- */
  function zooLevel(p){ var Y = yearOf(p); return Y >= 5 ? 2 : Y === 2 ? 1 : 0; }
  function zooAsk(){ var L = qLevel(); return L === 2 ? true : L === 1 ? Math.random() < 0.34 : false; }
  /* The zoo's sums, by school year: counting and small sums for the fives, tables and two-digit sums for the sevens, and
     Year 5 work for the tens – decimals, area and perimeter (every pen is 17 m square), percentages and scaling. */
  function zooQ(kind, P, p){
    var A = P.a, lv = zooLevel(p), a, b, n = Math.min(P.n, lv === 0 ? 3 : 8), k = rint(0, 2);
    if (lv === 2){
      if (kind === 'feed'){
        if (k === 0){ a = cpick([15, 25, 35, 45, 12, 18]); return cq('Each ' + A[2] + ' eats ' + cdec(a / 10) + ' kg a day. ' + n + ' ' + A[2] + ' eat?', 'Each one eats ' + cdec(a / 10) + ' kilograms a day. How much do ' + n + ' of them eat?', cdec(a * n / 10) + ' kg', [cdec(a * n / 10 + 1) + ' kg', cdec(a * n / 100) + ' kg', cdec(a * (n + 1) / 10) + ' kg']); }
        if (k === 1){ a = cpick([20, 40, 60, 80, 120]); b = cpick([[1, 4, '¼'], [3, 4, '¾'], [1, 2, '½'], [3, 5, '⅗'], [2, 5, '⅖']]); return cq('A sack of ' + A[6] + ' weighs ' + a + ' kg. ' + b[2] + ' of it is?', 'A sack weighs ' + a + ' kilograms. How much is ' + b[0] + ' over ' + b[1] + ' of it?', (a / b[1] * b[0]) + ' kg', [(a / b[1]) + ' kg', (a / b[1] * b[0] + 10) + ' kg', (a - b[0] * 10) + ' kg']); }
        a = rint(12, 24); b = rint(3, 9); return cq(a + ' ' + A[6] + ' in a box. ' + b + ' boxes?', 'There are ' + a + ' in a box. How many in ' + b + ' boxes?', a * b, [a * b + b, a * b - 10, a * b + 10]);
      }
      if (kind === 'wash'){
        if (k === 0){ a = cpick([12, 15, 18, 25]); b = cpick([5, 10, 15, 20]); return cq('🚿 ' + a + ' litres a minute for ' + b + ' minutes?', 'The hose uses ' + a + ' litres a minute. How many litres in ' + b + ' minutes?', cnum(a * b), [cnum(a * b + a), cnum(a + b), cnum(a * b - b)]); }
        if (k === 1){ a = cpick([15, 25, 35, 45, 75]); return cq('🪣 ' + cdec(a / 10) + ' litres = ? ml', 'How many millilitres are in ' + cdec(a / 10) + ' litres?', cnum(a * 100), [cnum(a * 10), cnum(a * 1000), cnum(a * 100 + 500)]); }
        a = cpick([10, 20, 25, 50]); b = cpick([40, 60, 80, 120, 200]); return cq('🧼 ' + a + '% of ' + b + ' litres of soap?', 'What is ' + a + ' per cent of ' + b + ' litres?', (b * a / 100) + ' litres', [(b * a / 100 + 5) + ' litres', (b / (a === 50 ? 4 : 2)) + ' litres', (b - a) + ' litres']);
      }
      if (kind === 'poo'){
        if (k === 0){ a = rint(8, 20); b = rint(5, 12); return cq('Hose down a yard ' + a + ' m by ' + b + ' m. Its area?', 'The yard is ' + a + ' metres by ' + b + ' metres. What is its area?', (a * b) + ' m²', [(2 * (a + b)) + ' m²', (a + b) + ' m²', (a * b + a) + ' m²']); }
        if (k === 1){ a = cpick([25, 20, 15]); b = a * rint(3, 8); return cq('🛒 A barrow holds ' + a + ' kg. Loads for ' + b + ' kg?', 'A wheelbarrow holds ' + a + ' kilograms. How many loads to move ' + b + ' kilograms?', b / a, [b / a + 1, b / a - 1, b / a + 2]); }
        a = rint(30, 90); b = rint(11, a - 9); return cq(a + ' kg to clear. ' + b + ' kg done. Left?', 'There are ' + a + ' kilograms to clear and ' + b + ' kilograms are done. How much is left?', (a - b) + ' kg', [(a - b + 10) + ' kg', (a - b - 1) + ' kg', (a + b) + ' kg']);
      }
      if (kind === 'add'){ a = cpick([125, 250, 375, 450, 620]); return cq('A new ' + A[2] + ' costs £' + a + ' to bring here. Two of them?', 'It costs ' + a + ' pounds to bring one new animal here. How much for two?', '£' + (a * 2), ['£' + (a * 2 + 100), '£' + (a + 2), '£' + (a * 2 - 50)]); }
      if (kind === 'count') return A[7] ? cq(P.n + ' ' + A[2] + ' × ' + A[7] + ' legs, + ' + P.n + ' tails?', 'Count every leg and every tail. How many altogether?', P.n * A[7] + P.n, [P.n * A[7], P.n * A[7] + 1, P.n * (A[7] + 2)]) : cq('How many ' + A[2] + '?', 'How many ' + A[1] + ' can you see?', P.n, [P.n + 1, P.n + 2, P.n > 1 ? P.n - 1 : 4]);
      if (k === 0){ a = cpick([12, 15, 17, 20, 25]); return cq('Fence all 4 sides of a ' + a + ' m square pen?', 'How much fence goes all the way round a square pen with sides of ' + a + ' metres?', (a * 4) + ' m', [(a * 2) + ' m', (a * a) + ' m', (a * 4 - 4) + ' m']); }
      if (k === 1){ a = cpick([25, 20, 5]); b = a * rint(2, 6); return cq('Panels are ' + cdec(a / 10) + ' m long. How many for ' + cdec(b / 10) + ' m?', 'Each fence panel is ' + cdec(a / 10) + ' metres long. How many panels for ' + cdec(b / 10) + ' metres?', b / a, [b / a + 1, b / a + 2, b / a > 1 ? b / a - 1 : 5]); }
      a = rint(4, 9); b = cpick([12, 15, 18, 24]); return cq(a + ' posts at £' + b + ' each?', a + ' fence posts cost ' + b + ' pounds each. How much altogether?', '£' + (a * b), ['£' + (a * b + b), '£' + (a * b - 10), '£' + (a + b)]);
    }
    if (kind === 'feed' && lv === 0){ b = rint(1, 2); return { show: n + ' lots of ' + b, pic: Array(n + 1).join('[' + rep(A[6], b) + '] ').trim(), say: n + ' ' + A[1] + ', ' + b + ' ' + A[5] + ' each. How many altogether?', num: n * b }; }
    if (kind === 'feed'){ b = rint(2, 5); return { show: n + ' ' + A[2] + ' × ' + b + ' ' + A[6], say: n + ' ' + A[1] + ', ' + b + ' ' + A[5] + ' each. How many altogether?', num: n * b }; }
    if (kind === 'wash'){ a = lv === 0 ? rint(1, 4) : rint(5, 15); b = lv === 0 ? rint(1, 4) : rint(4, 15); return { show: a + ' 🪣 + ' + b + ' 🪣', say: 'How many buckets of water?', num: a + b }; }
    if (kind === 'poo'){ a = lv === 0 ? rint(4, 8) : rint(10, 30); b = rint(1, a - 1); return { show: a + ' 💩 − ' + b, say: 'How many are left to scoop?', num: a - b }; }
    if (kind === 'add'){ return { show: P.n + ' ' + A[2] + ' + 1', say: 'How many will there be?', num: P.n + 1 }; }
    if (kind === 'count'){ return lv === 0 || !A[7] ? { show: 'How many ' + A[2] + '?', say: 'How many ' + A[1] + ' can you see?', num: P.n } : { show: P.n + ' ' + A[2] + ' × ' + A[7] + ' legs', say: 'How many legs altogether?', num: P.n * A[7] }; }
    a = lv === 0 ? rint(1, 5) : rint(6, 20); b = lv === 0 ? rint(1, 4) : rint(5, 20);
    return { show: a + ' 🪵 + ' + b + ' 🪵', say: 'How many planks do we need?', num: a + b };      /* building */
  }
  function zooOpts(n){ var w = [n + 1, Math.max(0, n - 1), n + (n > 10 ? 10 : 2)].filter(function(x, j, arr){ return x !== n && arr.indexOf(x) === j; }).slice(0, 2); return w.concat([n]).sort(function(){ return Math.random() - 0.5; }); }
  /* ---- the zookeeper's jobs ---- */
  function zooJobs(){
    if (IS.zooJobs) return IS.zooJobs;
    var P = zooPens(), kinds = ['feed', 'wash', 'poo', 'stroke', qLevel() > 0 ? 'count' : 'feed'], used = {}, out = [];
    kinds.forEach(function(k){ var j, tries = 0; do { j = Math.floor(Math.random() * Math.min(30, P.length)); } while (used[j] && tries++ < 40); used[j] = 1; out.push({ pen: P[j].i, k: k, done: false }); });
    return (IS.zooJobs = out);
  }
  function zooJobNow(){ return zooJobs().filter(function(j){ return !j.done; })[0] || null; }
  function zooJobText(J){ var P = zooPen(J.pen), A = P ? P.a : ZOO_ANIMALS[0]; return { feed: 'Feed the ' + A[1] + ' ' + A[6], wash: 'Wash the ' + A[1] + ' 🚿', poo: 'Clear up the ' + A[1] + '’ poo 💩', stroke: 'Give the ' + A[1] + ' a stroke ✋', count: 'Count the ' + A[1] + ' ' + A[2] }[J.k]; }
  function zooJobDone(i, kind, p){
    var J = zooJobs().filter(function(j){ return !j.done && j.pen === i && j.k === kind; })[0];
    if (!J) return;
    J.done = true; earn(p, 5, 6, '🦁 Zookeeper job'); isleConfetti(p.x, p.y + 2.5, p.z, 40); jingle(true);
    var next = zooJobNow();
    if (!next){ earn(p, 30, 20, '🏅 Head Zookeeper'); isleConfetti(p.x, p.y + 3, p.z, 120); isleSfx('boom'); p.emo = { k: 'party', t: 0, icon: '🏅' }; isleToast('🏅 Head Zookeeper! Bonus coins', 4.5); setTimeout(function(){ speakAs('Amazing! You finished every job. You are the Head Zookeeper!', 'guide'); }, 1800); IS.zooJobs = null; }
    else { isleToast('✅ Job done! Next: ' + zooJobText(next), 4); setTimeout(function(){ speakAs('Job done! Next job: ' + zooJobText(next).replace(/[^\w\s’']/g, ''), 'guide'); }, 1800); }
  }
  function zooStep(dt){
    var p = IS.g.players.filter(function(q){ return q.local; })[0];
    if (!p || !ISLE.ZOO) return;
    var Z = ISLE.ZOO, near = p.x > Z.x0 - 60 && p.x < Z.x1 + 60 && p.z > Z.z0 - 60 && p.z < Z.z1 + 60;
    if (near){ zooStepAnimals(dt, p.x, p.z); zooFolkStep(dt); }
    var inside = ISLE.inZoo(p.x, p.z);
    if (inside && !IS.zooIn){ IS.zooIn = true; var J = zooJobNow(); isleToast('🦁 Welcome, Zookeeper!', 3.5); jingle(true);
      speakAs(J ? 'Welcome to the zoo, zookeeper! First job: ' + zooJobText(J).replace(/[^\w\s’']/g, '') + '. Follow the arrow to the sign by their gate.' : 'Welcome back, Head Zookeeper!', 'guide'); }
    else if (!inside && IS.zooIn && !(p.x > Z.x0 - 8 && p.x < Z.x1 + 8 && p.z > Z.z0 - 8 && p.z < Z.z1 + 8)) IS.zooIn = false;
    if (IS.zooUI && !$('isle-zoo')) zooPaint();
  }
  /* ---- the pen screen: go in and look after the animals (Adam, 24 Dec 2026) ---- */
  function zooFocusPos(){ var U = IS.zooUI; if (!U) return null; if (U.mode === 'pen'){ var P = zooPen(U.i); return P ? [P.cx, P.cz + 3] : null; } var PL = zooPlots()[U.k]; return PL ? [PL.cx, PL.cz + 3] : null; }
  function zooHappy(P){ var t = IS.t, n = 1; if ((IS.zooFed || {})[P.i] && t - IS.zooFed[P.i] < 300) n++; if ((IS.zooWashed || {})[P.i] && t - IS.zooWashed[P.i] < 300) n++; if (!(IS.zooPoo[P.i] > 0)) n++; if ((IS.zooStroke || {})[P.i] && t - IS.zooStroke[P.i] < 180) n++; return n; }
  function zooOpen(mode, i, p){ IS.zooUI = { mode: mode, i: mode === 'pen' ? i : null, k: mode === 'pen' ? null : i, q: null, pid: p.id }; IS.yaw = 0; IS.chat = null; IS.byeKey = 'zoo:' + (mode === 'pen' ? i : 'b' + i); zooPaint(); }
  function zooClose(){ IS.zooUI = null; zooPaint(); }
  function zooPaint(){
    var root = $('isle'), el = $('isle-zoo'), U = IS.zooUI;
    if (!U){ if (el) el.remove(); return; }
    if (!el && root){ el = h('div', { class: 'izoo', id: 'isle-zoo' }); root.appendChild(el); }
    if (!el) return;
    var kids = [], b = function(v, text, off, big){ return h('button', { type: 'button', class: 'izb' + (big ? ' big' : ''), 'data-act': 'isle-chat', 'data-slot': '0', 'data-v': 'zp:' + v, disabled: !!off, text: text }); };
    if (U.q){ kids.push(U.q.pic ? h('p', { class: 'izpic', text: U.q.pic }) : null, h('p', { class: 'izq' + (U.q.show.length > 22 ? ' long' : ''), text: U.q.show }, earBtn(U.q)), h('div', { class: 'izr' }, U.q.opts.map(function(v, j){ return b('a' + j, String(v), false, true); }))); }
    else if (U.mode === 'pen'){
      var P = zooPen(U.i); if (!P){ zooClose(); return; }
      var hp = zooHappy(P), poo = IS.zooPoo[P.i] || 0;
      kids.push(h('p', { class: 'izt', text: P.a[2] + ' ' + P.a[1].charAt(0).toUpperCase() + P.a[1].slice(1) + '  ' + rep('❤️', hp) + rep('🤍', 5 - hp) }, U.won ? h('b', { class: 'izwon', text: U.won.text }) : null),
        h('div', { class: 'izr' }, b('feed', '🍽 Feed ' + P.a[6]), b('wash', '🚿 Wash'), b('poo', '💩 Scoop' + (poo ? ' (' + poo + ')' : ''), !poo), b('stroke', '✋ Stroke'), b('fact', '📖'), b('add', '➕ ' + P.a[2] + ' 5🪙', P.n >= 8), b('leave', '🚪')));
    } else if (U.mode === 'build'){
      var have = zooSave(), took = {}; Object.keys(have.built).forEach(function(k){ took[have.built[k]] = 1; });
      kids.push(h('p', { class: 'izt', text: '🏗️ Pick an animal for your new pen – 20🪙' }),
        h('div', { class: 'izr wrap' }, ZOO_EXTRA.filter(function(A){ return !took[A[0]]; }).map(function(A){ return b('pick:' + A[0], A[2], false, true); }).concat([b('leave', '🚪')])));
    } else if (U.mode === 'hammer'){
      var B = IS.zooBuild;
      kids.push(h('p', { class: 'izt', text: '🔨 Build the ' + (zooAnimal(B.a) || ZOO_EXTRA[0])[1] + '’ pen  ' + rep('🟩', B.step) + rep('⬜', 3 - B.step) }), h('div', { class: 'izr' }, b('hammer', ['🪵 Put the posts in', '🪚 Fix the rails', '🚪 Hang the gate'][B.step] || '🔨', false, true), b('leave', '🚪')));
    }
    while (el.firstChild) el.removeChild(el.firstChild);
    kids.forEach(function(k){ if (k) el.appendChild(k); });
  }
  function zooDo(kind, p, then){
    var U = IS.zooUI, P = U.mode === 'pen' ? zooPen(U.i) : { n: 0, a: ZOO_EXTRA[0] };
    if (kind !== 'stroke' && zooAsk()){ var q = zooQ(kind, P, p); U.q = { show: q.show, pic: q.pic || '', say: q.say, num: q.num, opts: q.opts ? q.opts.slice() : zooOpts(q.num), own: !!q.opts, then: then, kind: kind }; zooPaint(); return; }
    then(true);
  }
  function zooAnswer(p, j){
    var U = IS.zooUI, Q = U && U.q; if (!Q) return;
    var ok = String(Q.opts[j]) === String(Q.num);
    if (!ok){ isleSfx('no'); isleToast('Not quite – try again!', 1.6); Q.opts = Q.own ? cshuf(Q.opts) : zooOpts(Q.num); Q.miss = (Q.miss || 0) + 1; if (Q.miss >= 2){ isleToast('It’s ' + Q.num + '!', 2); U.q = null; zooPaint(); Q.then(false); return; } zooPaint(); return; }
    isleSfx('yes'); earn(p, 2, 3); mission(p, 'sums'); U.q = null; zooPaint(); Q.then(true);
  }
  /* You win coins for looking after the animals (Adam, 24 Dec 2026): each kind of care in each pen pays once a minute, so
     the animals get looked after all round the zoo rather than one being fed over and over. */
  function zooPay(p, P, kind, coins, msg){
    var key = P.i + ':' + kind, was = (IS.zooPaid = IS.zooPaid || {})[key], U = IS.zooUI, got = 0;
    if (was == null || IS.t - was > 60){ IS.zooPaid[key] = IS.t; got = Math.round(coins * qv(1, 1.5, 2)); earn(p, coins, coins * 2); IS.coinPop.push({ x: P.cx, y: 3.2, z: P.cz, t: IS.t, n: got }); }
    if (U && msg){ U.won = { text: msg + (got ? '  +' + got + ' 🪙' : ''), t: IS.t }; setTimeout(function(){ if (IS && IS.zooUI === U && U.won && IS.t - U.won.t > 1.2){ U.won = null; zooPaint(); } }, 2200); }
  }
  function zooPanelAct(p, v){
    var U = IS.zooUI; if (!U) return;
    if (/^a\d$/.test(v)){ zooAnswer(p, +v.slice(1)); return; }
    if (v === 'leave'){ zooClose(); return; }
    if (U.mode === 'pen'){
      var P = zooPen(U.i), A = P.a;
      if (v === 'feed') zooDo('feed', p, function(){ (IS.zooFed = IS.zooFed || {})[P.i] = IS.t; (IS.zooAn || []).forEach(function(An){ if (An.pen === P){ An.wait = 0; An.tx = An.x; An.tz = An.z; } }); var B = zooBowl(P); islePuff(B[0], 1.6, B[1], 14, [1, 0.85, 0.3], 2, 1, 0.15); isleSfx('pop'); zooPay(p, P, 'feed', 2, 'Yum! ' + A[6]); zooJobDone(P.i, 'feed', p); zooPaint(); });
      else if (v === 'wash') zooDo('wash', p, function(){ (IS.zooWash = IS.zooWash || {})[P.i] = IS.t + 5; (IS.zooWashed = IS.zooWashed || {})[P.i] = IS.t; isleSfx('', [[500, 900, 0.3, 'sine', 0.04], [600, 1000, 0.3, 'sine', 0.04, 0.3]]); zooPay(p, P, 'wash', 2, 'Squeaky clean! 🫧'); zooJobDone(P.i, 'wash', p); zooPaint(); });
      else if (v === 'poo' && IS.zooPoo[P.i] > 0) zooDo('poo', p, function(){ IS.zooPoo[P.i] = Math.max(0, IS.zooPoo[P.i] - 1); islePuff(P.cx, 1.4, P.cz, 10, [0.5, 0.32, 0.15], 2, 0, 0.12); isleSfx('pop'); zooPay(p, P, 'poo' + IS.zooPoo[P.i], 1, IS.zooPoo[P.i] ? 'Scooped! 💩' : 'All clean! ✨'); if (!IS.zooPoo[P.i]){ zooPay(p, P, 'clean', 2, ''); zooJobDone(P.i, 'poo', p); } zooPaint(); });
      else if (v === 'stroke'){ (IS.zooStroke = IS.zooStroke || {})[P.i] = IS.t; var An = (IS.zooAn || []).filter(function(x){ return x.pen === P; })[0]; if (An){ islePuff(An.x, ISLE.groundAt(An.x, An.z) + 2, An.z, 12, [1, 0.4, 0.6], 2, 1, 0.16); An.wait = 3; } isleSfx('', [[700, 900, 0.12, 'triangle', 0.05], [900, 1200, 0.15, 'triangle', 0.05, 0.12]]); zooPay(p, P, 'stroke', 1, 'They like that! ❤️'); zooJobDone(P.i, 'stroke', p); zooPaint(); }
      else if (v === 'fact'){ speakOk(A[8], 'guide'); isleToast(A[2] + ' ' + A[8], 6); }      /* they tapped the book: read the fact out */
      else if (v === 'add' && P.n < 8){ if (coinsOf(p.kid) < 5){ isleToast('You need 5 🪙 – do some zoo jobs!', 2.5); return; } zooDo('add', p, function(){ if (!spend(p, 5)) return; var S = zooSave(); S.extra[A[0]] = (S.extra[A[0]] || 0) + 1; IS.saveAt = IS.t + 1; IS.zooPens = null; zooInit(); isleConfetti(P.cx, 2, P.cz, 40); isleToast(A[2] + ' A new one has joined the zoo!', 3); zooPaint(); }); }
      return;
    }
    if (U.mode === 'build' && v.indexOf('pick:') === 0){ if (coinsOf(p.kid) < 20){ isleToast('A new pen costs 20 🪙 – do some zoo jobs to earn more!', 3); return; } if (!spend(p, 20)) return; IS.zooBuild = { k: U.k, a: v.slice(5), step: 0 }; U.mode = 'hammer'; speakAs('Great choice! Let’s build the pen.', 'guide'); zooPaint(); return; }
    if (U.mode === 'hammer' && v === 'hammer') zooDo('build', p, function(){ var B = IS.zooBuild; B.step++; isleSfx('', [[180, 120, 0.06, 'square', 0.06], [180, 120, 0.06, 'square', 0.06, 0.18]]); var PL = zooPlots()[B.k]; islePuff(PL.cx, 1.5, PL.cz, 16, [0.7, 0.55, 0.35], 2, 0, 0.14);
      if (B.step >= 3){ var S = zooSave(); S.built[B.k] = B.a; IS.saveAt = IS.t + 1; IS.zooBuild = null; IS.zooPens = null; zooInit(); wallsInit(); isleConfetti(PL.cx, 3, PL.cz, 120); jingle(true); earn(p, 10, 10, '🏗️ New pen built'); var NA = zooAnimal(S.built[B.k]); isleToast('🏗️ You built a new pen! Welcome, ' + NA[1] + '! ' + NA[2], 4); IS.zooUI = { mode: 'pen', i: 30 + B.k, q: null, pid: p.id }; }
      zooPaint(); });
  }
  /* ---- talking at a sign, a plot or a kiosk ---- */
  function zooOffers(key, p){
    var id = key.slice(4), K = ZOO_KIOSKS.filter(function(k){ return k.id === id; })[0];
    if (K) return K.id === 'ice' ? [['zice', 'Would you like an ice cream? Just 2 coins!', '🍦'], ['zbye', 'Maybe later?', '👋']] : [['zfood', 'Hot dog? Just 3 coins!', '🌭'], ['zchips', 'Some chips? 2 coins!', '🍟']];
    if (id.charAt(0) === 'b') return IS.zooBuild && IS.zooBuild.k === +id.slice(1) ? [['zhammer', 'Shall we finish building the pen?', '🔨']] : [['zbuild', 'Shall we build a new pen here?', '🏗️']];
    var P = zooPen(+id); if (!P) return [['zbye', 'Bye!', '👋']];
    var A = P.a, J = zooJobNow(), L = [['zin', 'Come into the ' + A[1] + '’ pen?', '🚪'], ['zfact', 'Want to hear about ' + A[1] + '?', '📖']];
    if (qLevel() > 0) L.push(['zcount', 'Can you count the ' + A[1] + '?', '🔢']);
    if (J && J.pen === P.i){ if (J.k === 'count') L.unshift(L.splice(2, 1)[0]); L[0] = [L[0][0], 'Zookeeper job! ' + L[0][1], L[0][2]]; }
    return L;
  }
  function zooChat(v, C, p){
    var id = C.key.slice(4), K = ZOO_KIOSKS.filter(function(k){ return k.id === id; })[0];
    if (v === 'zbye'){ line(C.key, 'See you later!'); return true; }
    if (K && (v === 'zice' || v === 'zfood' || v === 'zchips')){
      var cost = v === 'zfood' ? 3 : 2, item = { zice: ['ice', '🍦', 'ice cream'], zfood: ['hotdog', '🌭', 'hot dog'], zchips: ['chips', '🍟', 'chips'] }[v];
      if (coinsOf(p.kid) < cost){ line(C.key, 'Oh no, you need ' + cost + ' coins. Do a zoo job to earn some!'); return true; }
      if (qLevel() === 2){ var hv = coinsOf(p.kid), q = { show: hv + ' 🪙 − ' + cost, say: 'You have ' + hv + ' coins. How many will you have left?', num: hv - cost }; C.q = q; C.opts = zooOpts(q.num); C.step = 'quiz'; C.after = function(ok){ if (spend(p, cost)){ p.hold = { k: item[0], icon: item[1], name: item[2], n: 1 }; line(C.key, (ok ? 'Right! ' : 'It’s ' + q.num + '. ') + 'Here’s your ' + item[2] + '! Enjoy!'); } }; line(C.key, q.say); return true; }
      if (spend(p, cost)){ p.hold = { k: item[0], icon: item[1], name: item[2], n: 1 }; isleSfx('pop'); line(C.key, 'Here’s your ' + item[2] + '! Enjoy!'); }
      return true; }
    if (v === 'zbuild'){ C.busy = false; zooOpen('build', +id.slice(1), p); return true; }
    if (v === 'zhammer'){ zooOpen('hammer', +id.slice(1), p); return true; }
    var P = zooPen(+id); if (!P) return false;
    var A = P.a;
    if (v === 'zin'){ zooOpen('pen', P.i, p); speakAs('In we go! Look after the ' + A[1] + '.', 'guide'); return true; }
    if (v === 'zfact'){ C.busy = true; line(C.key, A[8], function(){ C.busy = false; if (qLevel() === 0) return; var opts = ['meat', 'fish', 'bamboo', 'bananas', 'hay', 'leaves', 'seeds', 'carrots'].filter(function(f){ return A[5].indexOf(f) < 0; }).sort(function(){ return Math.random() - 0.5; }).slice(0, 2).concat([A[5]]).sort(function(){ return Math.random() - 0.5; });
        C.q = { show: 'What do ' + A[1] + ' eat?', say: 'What do ' + A[1] + ' eat?', num: A[5] }; C.opts = opts; C.step = 'quiz'; C.after = function(ok){ line(C.key, ok ? 'Yes! ' + A[1] + ' eat ' + A[5] + '!' : 'They eat ' + A[5] + '!'); }; line(C.key, C.q.say); }); return true; }
    if (v === 'zcount'){ var q2 = zooQ('count', P, p); C.q = q2; C.opts = q2.opts ? q2.opts.slice() : zooOpts(q2.num); C.step = 'quiz'; C.after = function(ok){ if (ok) zooJobDone(P.i, 'count', p); line(C.key, ok ? 'Spot on, zookeeper!' : 'It’s ' + q2.num + '. Good try!'); }; line(C.key, q2.say); return true; }
    return false;
  }
  function zooKeyNear(p){
    if (!ISLE.inZoo || !ISLE.inZoo(p.x, p.z) || IS.zooUI) return '';
    var P = zooPens(), i, L = zooPlots(), S = zooSave();
    for (i = 0; i < P.length; i++) if (Math.abs(P[i].sx - 2.4 - p.x) < 3 && Math.abs(P[i].z1 + 1.2 - p.z) < 3) return 'zoo:' + P[i].i;
    for (i = 0; i < L.length; i++) if (!S.built[L[i].k] && Math.abs(L[i].sx - 2.4 - p.x) < 3 && Math.abs(L[i].z1 + 1.2 - p.z) < 3) return 'zoo:b' + L[i].k;
    for (i = 0; i < ZOO_KIOSKS.length; i++) if (Math.abs(ZOO_KIOSKS[i].x - p.x) < 3 && Math.abs(ZOO_KIOSKS[i].z + 2.2 - p.z) < 2.6) return 'zoo:' + ZOO_KIOSKS[i].id;
    return '';
  }
  function zooTalker(key){
    var id = key.slice(4), K = ZOO_KIOSKS.filter(function(k){ return k.id === id; })[0], P;
    if (K) return { name: K.name, icon: K.icon, voice: 'tilly', x: K.x, y: 3.2, z: K.z + 1.4, ent: null };
    if (id.charAt(0) === 'b'){ var PL = zooPlots()[+id.slice(1)]; return PL ? { name: 'Build a pen', icon: '🏗️', voice: 'guide', x: PL.sx - 2.4, y: 3.6, z: PL.z1 + 0.6, ent: null } : null; }
    P = zooPen(+id); return P ? { name: P.a[1].charAt(0).toUpperCase() + P.a[1].slice(1), icon: P.a[2], voice: 'guide', x: P.sx - 2.4, y: 3.6, z: P.z1 + 0.6, ent: null } : null;
  }
  function zooGoal(p){ var J = ISLE.inZoo && ISLE.inZoo(p.x, p.z) && !IS.zooUI ? zooJobNow() : null, P; if (!J) return null; P = zooPen(J.pen); return P ? { x: P.sx - 2.4, z: P.z1 + 1.5, text: zooJobText(J) } : null; }
  function zooTalkKeys(me){ if (!ISLE.inZoo || !ISLE.inZoo(me.x, me.z) || IS.zooUI) return []; return zooPens().filter(function(P){ return Math.abs(P.sx - me.x) < 18 && Math.abs(P.sz - me.z) < 18; }).map(function(P){ return 'zoo:' + P.i; }); }
  function zooGreet(key){ var id = key.slice(4), T = zooTalker(key); if (!T) return 'Hello!'; if (id === 'ice' || id === 'food') return 'Hello! Welcome to the ' + T.name.toLowerCase() + '!'; if (id.charAt(0) === 'b') return 'This is a spare plot. You can build a new pen here!'; return 'Hello zookeeper! These are the ' + T.name.toLowerCase() + '.'; }
