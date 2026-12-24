  /* ---------- solid things (Adam, 24 Dec 2026: "things move when you run into them – these need to be solid and stop the character") ----------
     Walls that the game puts up itself (cottages, the castle, treasure chests, the zoo's fences, gate, kiosks and signs) go to the rules
     once, as boxes, and trees that are left out to make room for a house stop being invisible walls. People, animals, cars, parked bikes
     and big plants near the children on this iPad go over every step, as circles or turned boxes: you stop, or slide round them. */
  function wallsInit(){
    var A = [], I = ISLE;
    (IS.rooms || []).forEach(function(R){
      var x = R.x, y = R.y, z = R.z;
      if (R.big){
        A.push([x - 9.7, x + 9.7, z - 8.7, z + 8.7, y, y + 7.6]); A.push([x - 2.1, x + 2.1, z - 4.1, z + 0.1, y, y + 16]);
        [[-9, -8], [9, -8], [-9, 8], [9, 8]].forEach(function(c){ A.push([x + c[0] - 1.2, x + c[0] + 1.2, z + c[1] - 1.2, z + c[1] + 1.2, y, y + 11]); });
        return;
      }
      A.push([x - 3.15, x + 3.15, z - 2.65, z + 2.65, y, y + 5.4]);
    });
    (IS.chests || []).forEach(function(c){ A.push([c.x - 0.72, c.x + 0.72, c.z - 0.47, c.z + 0.47, c.y, c.y + 1.35]); });
    if (I.ZOO) zooWalls(A);
    mineWalls(A); rescueWalls(A);
    I.setWalls(function(o){ return o.t === 'pine' && roomClear(o.x, o.z); }, A);
    if (HD) HD.keep = null;
  }
  /* Anyone or anything a house has been built on top of steps out to the nearest clear spot. */
  function outOfWall(o){ var y = Math.max(0, ISLE.groundAt(o.x, o.z)), s; if (!ISLE.blockedAt(null, o.x, o.z, y)) return false; s = mapSpot(o.x, o.z); if (!s) return false; o.x = s[0]; o.z = s[1]; if (o.y != null) o.y = s[2]; if (o.hx != null){ o.hx = s[0]; o.hz = s[1]; } if (o.tx != null){ o.tx = s[0]; o.tz = s[1]; } return true; }
  function unstick(){
    var g = IS.g;
    (g.rides || []).forEach(function(r){ if (!r.by && r.k !== 'boat' && !RESCUE[r.k] && outOfWall(r) && ISLE.RIDES[r.i]){ ISLE.RIDES[r.i].x = r.x; ISLE.RIDES[r.i].z = r.z; } });
    (g.npcs || []).forEach(function(n){ if (outOfWall(n) && ISLE.NPC_HOMES[n.i]){ ISLE.NPC_HOMES[n.i][0] = n.x; ISLE.NPC_HOMES[n.i][1] = n.z; } });
    (IS.frogs || []).forEach(outOfWall); (IS.pets || []).forEach(function(P){ if (!P.owner) outOfWall(P); });
    Object.keys(IS.teach || {}).forEach(function(k){ outOfWall(IS.teach[k]); });
  }
  /* Every step: what is near enough to bump into? */
  function solidStep(){
    var g = IS.g, L = g.round || (g.round = []), K = [], t = IS.t;
    L.length = 0;
    g.players.forEach(function(p){ if (p.local && !(p.dead > 0)) K.push(p); });
    if (!K.length || IS.inside || IS.ridePlay) return;
    function near(x, z, r){ if (IS.solidAll) return true; for (var j = 0; j < K.length; j++) if (Math.abs(K[j].x - x) < r && Math.abs(K[j].z - z) < r) return true; return false; }
    function dot(x, z, r, y0, h, kind){ if (near(x, z, r + 3)) L.push({ x: x, z: z, r: r, y0: y0, y1: y0 + h, k: kind }); }
    function box(x, z, yaw, hw, hl, y0, h, kind){ if (near(x, z, hw + hl + 3)) L.push({ x: x, z: z, yaw: yaw, hw: hw, hl: hl, y0: y0, y1: y0 + h, k: kind }); }
    (g.npcs || []).forEach(function(n){ if (!(n.act && n.act.k === 'race')) dot(n.x, n.z, 0.42, n.y, 1.9, 'friend'); });
    Object.keys(IS.teach || {}).forEach(function(k){ var T = IS.teach[k]; dot(T.x, T.z, 0.45, T.y, 2, 'friend'); });
    if (IS.wiz && IS.wiz.st !== 'lead') dot(IS.wiz.x, IS.wiz.z, 0.5, IS.wiz.y, 2.4, 'friend');
    (IS.pets || []).forEach(function(P){ if (!P.owner) dot(P.x, P.z, 0.3, P.y, 0.75, 'pet'); });
    (g.rings || []).forEach(function(R){ var m = IS.men[R.id], j; if (m) for (j = 0; j < m.length; j++) if (m[j].up && t > m[j].up && !m[j].out) dot(R.x + ISLE.MEN[j][0], R.z + ISLE.MEN[j][1], 0.62, 1, 2, 'snowman'); });
    (g.rides || []).forEach(function(r){
      if (r.by || r.k === 'boat' || RESCUE[r.k]) return;
      if (r.k === 'plane') box(r.x, r.z, r.yaw, 0.5, 1.45, ISLE.groundAt(r.x, r.z), 1.3, 'ride'); else box(r.x, r.z, r.yaw, r.k === 'pram' ? 0.34 : 0.16, 0.55, ISLE.groundAt(r.x, r.z), 0.95, 'ride');
    });
    rescueSolids(dot, box);
    if (ISLE.ZOO && ISLE.ZOO.x1 != null) zooSolids(dot);
    if (HD && NEW3D && HD.meadow && HD.meadow.solid) HD.meadow.solid.forEach(function(b){ dot(b.x, b.z, b.r, b.y, b.h, 'plant'); });
    if (esWorld(IS.island)) spainSolids(dot, box);
  }
  /* A child close by: animals and people out walking stop and wait, rather than walking into them. */
  function kidBy(x, z, r){ var P = IS.g.players, i; for (i = 0; i < P.length; i++) if (P[i].local && !(P[i].dead > 0) && Math.abs(P[i].x - x) < r && Math.abs(P[i].z - z) < r) return P[i]; return null; }
  /* Bumping into something: a soft thud and a puff of dust. Bumping into a cactus: ouch! */
  function bumpFx(ev, p){
    if (!p || !p.local) return;
    isleSfx('', [[ev.w === 'friend' || ev.w === 'pet' || ev.w === 'person' ? 220 : 150, 70, 0.1, 'sine', 0.09], [ev.w === 'plant' ? 900 : 90, 50, 0.07, ev.w === 'plant' ? 'triangle' : 'square', 0.02]]);
    islePuff(ev.x, p.y + 0.7, ev.z, 4, ev.w === 'plant' ? [0.45, 0.72, 0.3] : [1, 0.98, 0.92], 0.9, 0.2, 0.1);
  }
  function ouchFx(ev, p){
    if (!p) return;
    islePuff((ev.x + p.x) / 2, p.y + 0.9, (ev.z + p.z) / 2, 9, [0.35, 0.72, 0.3], 2.4, 0.5, 0.1); islePuff(p.x, p.y + 1.3, p.z, 7, [1, 0.86, 0.3], 2, 0.8, 0.12);
    IS.prick = IS.prick || {}; IS.prick[p.id] = IS.t;      /* a few prickles stay stuck on for a little while */
    if (!p.local){ isleVoice(p, 'jump'); return; }
    IS.ouch = (IS.ouch || 0) + 1;
    isleSfx('hurt'); isleSfx('', [[880, 1500, 0.09, 'square', 0.05], [1500, 420, 0.28, 'sawtooth', 0.045, 0.09]]); isleFlash('rgba(255,70,60,.42)'); isleShake();
    kidSay(p, pickNew(['Ouch! 🌵', 'Ow ow ow! 🌵', 'Prickly! 🌵', 'Yowch! 🌵'], 'ouch'), false);
    if (IS.ouch === 1) isleToast('🌵 Ouch! Cactuses are prickly – go round them!', 2.6);
  }
  /* The prickles: little spikes on their arms and bottom that drop off after a few seconds. */
  function prickDraw(){
    if (!IS.prick) return;
    IS.g.players.forEach(function(p){
      var t0 = IS.prick[p.id], u, k, a, y;
      if (t0 == null || p.dead > 0) return;
      u = IS.t - t0; if (u > 5){ delete IS.prick[p.id]; return; }
      for (k = 0; k < 7; k++){
        if (u > 2.6 + k * 0.34) continue;
        a = p.yaw + [0.5, 1.3, 2.4, 3.1, 3.9, 4.9, 5.8][k]; y = p.y + 0.55 + (k * 0.37 % 0.75);
        igPush(); igT(p.x + Math.sin(a) * 0.3, y, p.z + Math.cos(a) * 0.3); igRY(a); igRX(Math.PI / 2); igCone(0, 0.09, 0, 0.045, 0.2, 0.045, [0.98, 0.95, 0.7], 0.15); igPop();
      }
    });
  }
