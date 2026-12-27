  /* ================= The coin shop =================
     Coins won in the game (sums, words, looking after the zoo animals, quests) can be spent here on things children like:
     things to wear, a pet that follows you, your own ride, a sparkly trail, new packs of quiz questions, and – later – new maps.
     (Adam, 24 Dec 2026: "Coins can be redeemed for future maps and questions and other ways to travel things to wear things kids like".)
     What a child owns and has switched on is kept on the iPad with their coins (V.shop[kid] = { own: {item: 1}, on: {slot: item} }),
     and friends on the island see each other's things. */
  var SHOP_TABS = [['wear', '👑', 'Wear'], ['pet', '🐶', 'Pets'], ['ride', '🐴', 'Travel'], ['trail', '✨', 'Trails'], ['quiz', '❓', 'Quizzes'], ['map', '🗺️', 'Maps']];
  /* id, tab, slot, picture, name, price, what it is */
  var SHOP = [
    ['w_crown', 'wear', 'head', '👑', 'Gold crown', 200, 'A golden crown that floats above your head.'],
    ['w_halo', 'wear', 'head', '😇', 'Halo', 120, 'A glowing ring of light over your head.'],
    ['w_party', 'wear', 'head', '🥳', 'Party hat', 80, 'A stripy party hat with a pom-pom.'],
    ['w_wings', 'wear', 'back', '🧚', 'Fairy wings', 250, 'Shimmering wings that flutter as you go.'],
    ['w_cape', 'wear', 'back', '🦸', 'Hero cape', 180, 'A red cape that flies out behind you when you run.'],
    ['w_pack', 'wear', 'back', '🎒', 'Backpack', 100, 'An explorer’s backpack.'],
    ['w_balloon', 'wear', 'hand', '🎈', 'Balloon', 60, 'A red balloon on a string.'],
    ['w_wand', 'wear', 'hand', '🪄', 'Magic wand', 150, 'A wand with a glowing star on the end.'],
    ['p_shiba', 'pet', 'pet', '🐕', 'Shiba puppy', 250, 'A playful puppy who follows you everywhere.'],
    ['p_husky', 'pet', 'pet', '🐺', 'Husky', 300, 'A fluffy husky who runs along beside you.'],
    ['p_fox', 'pet', 'pet', '🦊', 'Fox cub', 350, 'A clever little fox to keep you company.'],
    ['p_fawn', 'pet', 'pet', '🦌', 'Fawn', 400, 'A gentle young deer who trots after you.'],
    ['r_board', 'ride', 'ride', '🛹', 'Hoverboard', 300, 'Glide just above the ground. Tap the button in the game to hop on.'],
    ['r_horse', 'ride', 'ride', '🐴', 'Pony', 400, 'Your own pony to gallop across the island.'],
    ['r_deer', 'ride', 'ride', '🦌', 'Reindeer', 600, 'A reindeer with a shiny red nose.'],
    ['r_unicorn', 'ride', 'ride', '🦄', 'Unicorn', 800, 'A white unicorn that leaves a rainbow behind it.'],
    ['t_spark', 'trail', 'trail', '✨', 'Sparkles', 60, 'Sparkles follow you when you run.'],
    ['t_hearts', 'trail', 'trail', '💖', 'Hearts', 90, 'A trail of little hearts.'],
    ['t_snow', 'trail', 'trail', '❄️', 'Snowflakes', 90, 'Snowflakes drift behind you.'],
    ['t_stars', 'trail', 'trail', '⭐', 'Stars', 120, 'Shining stars wherever you go.'],
    ['t_rainbow', 'trail', 'trail', '🌈', 'Rainbow', 150, 'Every colour of the rainbow.'],
    ['q_space', 'quiz', '', '🚀', 'Space quiz', 100, 'Questions about planets, stars and astronauts. Extra coins for every one you get right!'],
    ['q_animals', 'quiz', '', '🦁', 'Animal quiz', 100, 'Questions about animals and where they live. Extra coins for every one you get right!'],
    ['q_world', 'quiz', '', '🌍', 'World quiz', 100, 'Questions about countries, oceans and famous places. Extra coins for every one you get right!'],
    ['m_pirate', 'map', '', '🏴‍☠️', 'Pirate Bay', 500, 'Coming soon! A bay of treasure and tall ships. Keep saving your coins.', 'soon'],
    ['m_moon', 'map', '', '🌙', 'Moon Base', 750, 'Coming soon! Bounce about in low gravity. Keep saving your coins.', 'soon'],
    ['m_dino', 'map', '', '🦕', 'Dino Valley', 1000, 'Coming soon! A valley where the dinosaurs still roam. Keep saving your coins.', 'soon']
  ];
  var SHOP_BY = {}; SHOP.forEach(function(q){ SHOP_BY[q[0]] = q; });
  var SHOP_MOUNT = { r_board: 'board', r_horse: 'pony', r_deer: 'deer', r_unicorn: 'unicorn' };
  var SHOP_PAL = { p_shiba: ['ShibaInu', 0.62], p_husky: ['Husky', 0.8], p_fox: ['Fox', 0.56], p_fawn: ['Deer', 0.98] };      /* model and how tall */
  var MOUNT_MODEL = { pony: ['Horse', 1.95], unicorn: ['Horse_White', 1.95], deer: ['Stag', 2.3] };
  Object.keys(SHOP_PAL).forEach(function(k){ var q = SHOP_PAL[k]; HD_MODELS[q[0]] = HD_MODELS[q[0]] || { url: 'models/' + q[0] + '.glb', h: q[1] }; HD_MODELS['pal:' + q[0]] = { url: 'models/' + q[0] + '.glb', h: q[1] }; });
  Object.keys(MOUNT_MODEL).forEach(function(k){ var q = MOUNT_MODEL[k]; HD_MODELS['mount:' + k] = { url: 'models/' + q[0] + '.glb', h: q[1], extra: k === 'unicorn' ? 'horn' : k === 'deer' ? 'nose' : '', paint: k === 'unicorn' ? unicornPaint : null }; });
  /* A unicorn: snow white, golden hooves, and a mane and tail that run through the rainbow. */
  function unicornPaint(scene, T){
    scene.traverse(function(o){
      if (!o.isMesh) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(function(m){
        var nm = (m && m.name) || '', g, a, col, c, i, y, u;
        if (nm === 'Main') m.color.setRGB(0.97, 0.96, 1, T.SRGBColorSpace);
        else if (nm === 'Main_Light') m.color.setRGB(1, 0.78, 0.88, T.SRGBColorSpace);
        else if (nm === 'Muzzle') m.color.setRGB(1, 0.72, 0.8, T.SRGBColorSpace);
        else if (nm === 'Hooves'){ m.color.setRGB(1, 0.78, 0.25, T.SRGBColorSpace); m.emissive = new T.Color(0.25, 0.16, 0.02); }
        else if (nm === 'Hair'){
          g = o.geometry; a = g.getAttribute('position'); col = new Float32Array(a.count * 3); c = new T.Color();
          for (i = 0; i < a.count; i++){ y = a.getY(i); u = a.getZ(i) > 0 ? (4.6 - y) / 1.75 : (3.2 - y) / 1.75; u = Math.max(0, Math.min(1, u)); c.setHSL((0.93 + u * 0.82) % 1, 0.95, 0.62, T.SRGBColorSpace); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
          g.setAttribute('color', new T.BufferAttribute(col, 3)); m.vertexColors = true; m.color.setRGB(1, 1, 1); m.needsUpdate = true;
        }
      });
    });
  }
  function shopOf(kid){ V.shop = V.shop || {}; return V.shop[kid] || (V.shop[kid] = { own: {}, on: {} }); }
  function shopOwns(kid, id){ return !!shopOf(kid).own[id]; }
  /* What a player has on right now: their own things (plus anything they are trying on in the shop), or a friend's as told by their iPad. */
  function shopOn(p){
    var o, t, S;
    if (!p) return {};
    if (!p.local) return (IS.look[p.id] && IS.look[p.id].on) || {};
    S = shopOf(p.kid); o = S.on; t = IS.shopTry;
    if (t && t.kid === p.kid && SHOP_BY[t.id] && SHOP_BY[t.id][2]){ o = Object.assign({}, o); o[SHOP_BY[t.id][2]] = t.id; }
    return o;
  }
  function shopOnList(p){ var o = shopOn(p), out = {}, k; for (k in o) if (SHOP_BY[o[k]] && SHOP_BY[o[k]][2] === k) out[k] = o[k]; return out; }      /* tidy copy to send to friends */
  function shopLookIn(on){ var out = {}, k; if (on && typeof on === 'object') for (k in on) if (/^[a-z]{2,8}$/.test(k) && typeof on[k] === 'string' && SHOP_BY[on[k]] && SHOP_BY[on[k]][2] === k) out[k] = on[k]; return out; }
  /* Whose shop it is: with two children on one iPad, the one whose name is picked at the top of the shop (or the hero picker). */
  function shopLocals(){ return IS && IS.g ? IS.g.players.filter(function(q){ return q.local; }) : []; }
  function shopMe(){ var L = shopLocals(), i; for (i = 0; i < L.length; i++) if (L[i].id === IS.pickWho) return L[i]; return L[0] || null; }
  function shopWhoDom(){
    var L = shopLocals(), me = shopMe();
    if (L.length < 2) return null;
    return h('div', { class: 'iswho', role: 'group', 'aria-label': 'Whose turn' }, L.map(function(q){ return h('button', { type: 'button', class: 'iswhob', id: 'pick-who-' + q.id, 'data-act': 'pick-who', 'data-v': q.id, 'data-kid': q.kid, 'aria-pressed': String(me === q), text: whoName(q.id) }); }));
  }
  function shopMountOf(p){ var id = shopOn(p).ride; return SHOP_MOUNT[id] || ''; }
  /* ---------- buying and switching things on ---------- */
  function shopBuy(p, id){
    var I = SHOP_BY[id], S;
    if (!p || !I || I[7] === 'soon' || shopOwns(p.kid, id)) return false;
    if (coinsOf(p.kid) < I[5]) return false;
    V.coins[p.kid] = coinsOf(p.kid) - I[5]; S = shopOf(p.kid); S.own[id] = 1;
    if (I[2]) S.on[I[2]] = id;      /* new things go straight on */
    savePrefs(); shopChanged(p);
    isleSfx('', [[784, 784, 0.08, 'triangle', 0.05], [988, 988, 0.08, 'triangle', 0.05, 0.08], [1319, 1319, 0.2, 'triangle', 0.06, 0.16]]);
    if (IS.g){ isleConfetti(p.x, p.y + 1.6, p.z, 36); if (IS.cheer) IS.cheer[p.id] = IS.t + 1.2; }      /* confetti, and a cheer from the hero */
    return true;
  }
  function shopToggle(p, id){
    var I = SHOP_BY[id], S;
    if (!p || !I || !I[2] || !shopOwns(p.kid, id)) return;
    S = shopOf(p.kid); if (S.on[I[2]] === id) delete S.on[I[2]]; else S.on[I[2]] = id;
    savePrefs(); shopChanged(p); isleSfx('pop');
  }
  function shopChanged(p){
    if (IS && IS.net) IS.net.dirty = true;
    if (p && p.mount && shopMountOf(p) !== p.mount) p.mount = shopMountOf(p) && IS.title ? shopMountOf(p) : '';
    shopHud(); titleCoins();
  }
  /* ---------- the shop's shelves: used on the start-up screen and from the 🛍️ button in the game ---------- */
  function shopFill(box){
    var p = shopMe(), kid = p ? p.kid : '', tab = storeTab(), store = STORES[IS.shopStore], sel = IS.shopSel && SHOP_BY[IS.shopSel] && SHOP_BY[IS.shopSel][1] === tab ? IS.shopSel : '', I = SHOP_BY[sel], S = shopOf(kid), need;
    box.textContent = '';
    add(box, [
      h('div', { class: 'ishead' }, h('span', { class: 'iscoins', id: 'shop-coins', text: '🪙 ' + coinsOf(kid) }), shopWhoDom() || h('b', { class: 'itpt', text: store ? store.icon + ' ' + (IS.island === 'spain' ? store.es : store.name) : 'Coin shop' }), h('button', { class: 'itdone sm', type: 'button', id: 'shop-done', 'data-act': 'shop-done', text: '✅ Done' })),
      h('div', { class: 'istabs', role: 'tablist' }, storeTabs().map(function(T2){ return h('button', { type: 'button', class: 'istab', role: 'tab', id: 'shop-tab-' + T2[0], 'data-act': 'shop-tab', 'data-v': T2[0], 'aria-selected': String(tab === T2[0]) }, h('span', { 'aria-hidden': 'true', text: T2[1] }), ' ' + T2[2]); })),
      h('div', { class: 'isgrid', id: 'shop-grid' }, SHOP.filter(function(q){ return q[1] === tab; }).map(function(q){
        var own = !!S.own[q[0]] || !q[5], on = own && (q[2] ? S.on[q[2]] === q[0] : true);
        return h('button', { type: 'button', class: 'isitem' + (own ? ' own' : '') + (on ? ' on' : '') + (q[7] === 'soon' ? ' soon' : ''), id: 'shop-item-' + q[0], 'data-act': 'shop-pick', 'data-v': q[0], 'aria-pressed': String(sel === q[0]) },
          h('span', { class: 'isic', 'aria-hidden': 'true', text: q[3] }), h('b', { text: q[4] }),
          h('small', { text: q[7] === 'soon' ? 'Soon' : own ? (q[2] ? (on ? '✓ On' : q[5] ? '✓ Yours' : 'Free') : '✓ Yours') : '🪙 ' + q[5] }));
      })),
      I ? h('div', { class: 'isbar', id: 'shop-bar' },
        h('p', { class: 'isdesc', id: 'shop-desc' }, h('b', { text: I[3] + ' ' + I[4] + '. ' }), I[6]),
        I[7] === 'soon' ? h('span', { class: 'isneed', text: '🔒 ' + I[5] + ' 🪙 when it opens' }) :
        S.own[I[0]] || !I[5] ? (I[2] ? h('button', { class: 'isbuy', type: 'button', id: 'shop-toggle', 'data-act': 'shop-toggle', 'data-v': I[0], text: S.on[I[2]] === I[0] ? 'Take it off' : 'Put it on' }) : h('span', { class: 'isneed ok', text: '✓ It’s yours. Look out for the questions!' })) :
        (need = I[5] - coinsOf(kid)) > 0 ? h('span', { class: 'isneed', id: 'shop-need', text: 'You need ' + need + ' more 🪙' }) :
        h('button', { class: 'isbuy', type: 'button', id: 'shop-buy', 'data-act': 'shop-buy', 'data-v': I[0], text: 'Buy for ' + I[5] + ' 🪙' })) :
      h('p', { class: 'isdesc hint', id: 'shop-hint', text: IS.shopStore === 'salon' ? 'Tap anything you like. It’s all free!' : 'Tap something to try it on. Win coins by answering questions and looking after the zoo animals.' })]);
  }
  /* Where the camera goes so the hero (and whatever they ride) sits in the clear space above a panel: returns [distance, look-up].
     The panel is measured, so it works on a phone, an iPad, upright or on its side. */
  function shopView(box, topEl){
    var V2 = IS.shopCam || (IS.shopCam = { t: -9, d: 5.4, up: 0.32, top: 0, bot: 0, H: 0 }), root, r, r0, H, free, yc, f, me = shopMe(), mt = me && me.mount, hh, hc, d, up, pt = 0.24, on = me ? shopOn(me) : {};
    if (IS.t - V2.t > 0.2 || V2.el !== box){
      root = $('isle'); r0 = root.getBoundingClientRect(); H = r0.height || 600; r = box && box.getBoundingClientRect ? box.getBoundingClientRect() : null;
      V2.H = H; V2.bot = r && r.height > 10 ? r.top - r0.top : H * 0.62; r = topEl && topEl.getBoundingClientRect ? topEl.getBoundingClientRect() : null; V2.top = r && r.height > 4 ? Math.max(0, r.bottom - r0.top - r.height * 0.22) : H * 0.02;
      V2.t = IS.t; V2.el = box;
    }
    H = V2.H; free = Math.max(H * 0.18, V2.bot - V2.top); yc = V2.top + free * 0.5; f = H / (2 * Math.tan(IFOV / 2));
    var asp = IG.cw && IG.ch ? IG.cw / IG.ch : 1.4, F = asp < 1.15 ? 1.15 / Math.max(0.5, asp) : 1, ww = mt && mt !== 'board' ? 2.9 : mt ? 1.9 : 1.5;
    hh = (mt && mt !== 'board' ? 2.95 : mt ? 2.3 : 1.98) + (on.hand === 'w_balloon' ? 0.55 : on.head ? 0.12 : 0); hc = hh * 0.5 - 0.04;
    d = Math.max(hh * f * Math.cos(pt) / (0.9 * free), ww / (2 * Math.tan(IFOV / 2) * asp * 0.92));      /* tall enough to fit top to toe, and wide enough for a pony on an upright phone */
    d = Math.max(3.4, Math.min(14, d));
    up = hc - (H / 2 - yc) * d / (f * Math.cos(pt));
    d /= F;      /* isleCam steps back by this much on an upright screen */
    V2.d += (d - V2.d) * 0.12; V2.up += (up - V2.up) * 0.12;
    return [V2.d, V2.up];
  }
  /* In the game: the shop comes up over the play, and the camera swings round to show the hero from the front. */
  function shopOpen(){
    var root = $('isle'), box;
    if (!IS || IS.step !== 'play' || IS.title || IS.shopUI || IS.inside || IS.zooUI || IS.chat || IS.typing || IS.book || IS.growUI) return;      /* not in the middle of a chat, a story or a pen */
    IS.shopUI = { yaw0: IS.yaw || 0, mount0: (shopMe() || {}).mount || '', rode: false }; IS.shopSel = '';
    box = h('div', { class: 'ishop', id: 'isle-shop', role: 'dialog', 'aria-label': 'Coin shop' }); add(root, box); shopFill(box);
    root.classList.add('shopping');
  }
  function shopClose(){
    var el = $('isle-shop'); IS.shopStore = '';
    IS.shopTry = null; IS.shopSel = '';
    if (IS.title){ titlePick(''); titleCoins(); return; }
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (IS.shopUI){ var U0 = IS.shopUI, pm = shopMe(), mm = pm ? shopMountOf(pm) : ''; IS.yaw = U0.yaw0; IS.shopUI = null;
      if (pm){ pm.mount = mm && (U0.rode || U0.mount0 === mm) && pm.ride < 0 ? mm : ''; if (IS.net) IS.net.dirty = true; } }      /* just bought a ride: you leave the shop on it. Otherwise as you came in */
    $('isle').classList.remove('shopping'); shopHud();
  }
  function shopRepaint(){ var box = IS.title ? $('title-pick') : $('isle-shop'); if (box) shopFill(box); }
  var SHOP_ACTS = {
    'shop-open': function(){ if (IS && !IS.shopUI) IS.shopStore = ''; shopOpen(); },
    'pick-who': function(b){ var v = b.getAttribute('data-v'); if (!IS || !shopLocals().some(function(q){ return q.id === v; })) return; IS.pickWho = v; IS.shopTry = null; IS.shopSel = ''; isleSfx('pop'); if (IS.title && IS.title.pick === 'hero') titlePick('hero'); else shopRepaint(); titleCoins(); shopHud(); },
    'shop-done': function(){ if (IS) shopClose(); },
    'shop-tab': function(b){ var v = b.getAttribute('data-v'); if (!IS || !SHOP_TABS.some(function(T2){ return T2[0] === v; })) return; IS.shopTab = v; IS.shopSel = ''; IS.shopTry = null; shopRepaint(); },
    'shop-pick': function(b){ var v = b.getAttribute('data-v'), p = shopMe(); if (!IS || !p || !SHOP_BY[v]) return; if (!SHOP_BY[v][5] && SHOP_BY[v][2]){ shopOf(p.kid).own[v] = 1; IS.shopSel = v; IS.shopTry = null; shopToggle(p, v); if (shopOf(p.kid).on[SHOP_BY[v][2]] === v){ islePuff(p.x, p.y + 1.3, p.z, 14, [1, 0.8, 0.95], 2, 0.9, 0.08); isleSfx('', [[1047, 1568, 0.12, 'sine', 0.05], [1568, 2093, 0.16, 'sine', 0.05, 0.1]]); } shopRepaint(); return; } IS.shopSel = v; IS.shopTry = SHOP_BY[v][2] && SHOP_BY[v][7] !== 'soon' ? { kid: p.kid, id: v } : null; isleSfx('pop'); shopRepaint(); },
    'shop-buy': function(b){ var v = b.getAttribute('data-v'), p = shopMe(); if (!IS || !p) return; if (shopBuy(p, v)){ if (IS.shopUI && SHOP_MOUNT[v]) IS.shopUI.rode = true; IS.shopTry = null; shopRepaint(); } },
    'shop-toggle': function(b){ var v = b.getAttribute('data-v'), p = shopMe(); if (!IS || !p) return; IS.shopTry = null; shopToggle(p, v); shopRepaint(); },
    'shop-mount': function(b){ var p = shopLocals()[+(b && b.getAttribute('data-slot')) || 0], m; if (!IS || !p || IS.title) return; m = shopMountOf(p); if (!m || p.ride >= 0 || p.act || IS.inside || IS.zooUI) return; p.mount = p.mount ? '' : m; isleSfx(p.mount ? 'yes' : 'pop'); if (IS.net) IS.net.dirty = true; shopHud(); }
  };
  function shopActs(){ Object.keys(SHOP_ACTS).forEach(function(k){ ACTS[k] = SHOP_ACTS[k]; }); }
  /* The two little buttons in the game: 🛍️ opens the shop; the ride button hops on and off your own ride (only there once you have one). */
  function shopHudDom(){
    var two = IS.who && IS.who.length > 1;      /* two on one iPad: a ride button each, beside their own Jump */
    return (two ? IS.who : [0]).map(function(k, i){ return h('button', { class: 'imount', type: 'button', id: 'isle-mount' + (i ? i : ''), 'data-act': 'shop-mount', 'data-slot': String(i), 'data-two': two ? '1' : '0', 'data-side': two ? (i ? 'r' : 'l') : 'r', 'aria-label': 'Ride', hidden: true }); });
  }
  function shopBtnDom(){ return h('button', { class: 'ishopb', type: 'button', id: 'isle-shop-b', 'data-act': 'shop-open', 'aria-label': 'Coin shop' }, h('span', { 'aria-hidden': 'true', text: '🛍️' }), h('small', { text: 'Shop' })); }
  function shopHud(){
    var sb = $('isle-shop-b');
    if (sb) sb.hidden = !(NEW3D && V.hd !== false);      /* the Classic look can't show what you buy, so it has no shop */
    shopLocals().forEach(function(p, i){
      var b = $('isle-mount' + (i ? i : '')), m = shopMountOf(p), I = SHOP_BY[shopOn(p).ride];
      if (!b) return;
      b.hidden = !m || !I; if (m && I){ b.textContent = I[3]; b.setAttribute('aria-pressed', String(!!p.mount)); b.setAttribute('aria-label', (p.mount ? 'Get off your ' : 'Ride your ') + I[4].toLowerCase()); }
    });
  }
  /* ---------- every frame: pets trot along, rides stay with their riders, trails drift behind ---------- */
  var TRAILS = { t_spark: { e: ['✨'], c: [[1, 0.92, 0.5]], every: 0.07 }, t_hearts: { e: ['💖', '💗'], every: 0.12 }, t_snow: { e: ['❄️'], c: [[0.9, 0.96, 1]], every: 0.09 }, t_stars: { e: ['⭐', '🌟'], every: 0.11 },
    t_rainbow: { c: [[1, 0.25, 0.25], [1, 0.6, 0.15], [1, 0.9, 0.2], [0.3, 0.85, 0.35], [0.25, 0.6, 1], [0.6, 0.4, 0.95]], every: 0.045, band: true } };
  function shopStep(dt){
    var g = IS.g, t = IS.t, P = IS.pals || (IS.pals = {});
    g.players.forEach(function(p){
      var on = shopOn(p), tr = TRAILS[on.trail] || (p.mount === 'unicorn' ? TRAILS.t_rainbow : null), pal = SHOP_PAL[on.pet], A, tx, tz, dx, dz, d, sp, want, gy, n, c, show = p.local && (IS.title || IS.shopUI) && !!IS.shopSel && IS.shopSel === on.trail;
      if (p.dead > 0 || IS.inside || IS.zooUI){ return; }
      /* a ride from the shop: off when on a bike or boat, in a house, or doing a dance */
      if (p.local && p.mount && !IS.title && !IS.shopUI && (p.ride >= 0 || p.act || shopMountOf(p) !== p.mount)){ p.mount = ''; shopHud(); }
      if (p.local && (IS.title || IS.shopUI)) p.mount = IS.shopTry && SHOP_MOUNT[IS.shopTry.id] && IS.shopTry.kid === p.kid ? SHOP_MOUNT[IS.shopTry.id] : (shopMountOf(p) && IS.shopSel === on.ride ? shopMountOf(p) : '');      /* in the shop: sit on the ride you are looking at */
      /* trail */
      if (tr && ((p.speed || 0) > 2.2 || show) && t - ((IS.trailT || (IS.trailT = {}))[p.id] || 0) > tr.every * (show && !tr.band ? 0.8 : 1)){
        IS.trailT[p.id] = t; n = (IS.trailN = (IS.trailN || 0) + 1);
        if (IS.parts.length < (tr.band ? 300 : 240)){
          c = tr.c ? tr.c[n % tr.c.length] : [1, 1, 1];
          if (tr.band){ var bi, bx, by, back = p.mount && p.mount !== 'board' ? 1.25 : 0.5, lift = p.mount && p.mount !== 'board' ? 0.95 : 0.45, still = (p.speed || 0) < 1;
            for (bi = 0; bi < 6; bi++){ bx = (bi - 2.5) * 0.115; by = Math.sin((bi + 0.5) / 6 * Math.PI) * 0.3;
              IS.parts.push({ x: p.x - Math.sin(p.yaw) * back + Math.cos(p.yaw) * bx, y: p.y + lift + by, z: p.z - Math.cos(p.yaw) * back - Math.sin(p.yaw) * bx, vx: still ? -Math.sin(p.yaw) * 1.6 : 0, vy: 0.05, vz: still ? -Math.cos(p.yaw) * 1.6 : 0, life: 0.7, max: 0.7, s: 0.115, c: tr.c[bi], glow: 0.85, flat: 1 }); } }
          else { var ta = Math.random() * 6.2832, tr2 = show ? 0.55 + Math.random() * 0.5 : 0, tb = show ? 0 : 0.45;      /* in the shop it swirls all round you, so you can see it from the front */
            IS.parts.push({ x: p.x - Math.sin(p.yaw) * tb + (show ? Math.cos(ta) * tr2 : (Math.random() - 0.5) * 0.7), y: p.y + (tr === TRAILS.t_snow ? 1.2 + Math.random() * 1.1 : 0.25 + Math.random() * 1.2), z: p.z - Math.cos(p.yaw) * tb + (show ? Math.sin(ta) * tr2 : (Math.random() - 0.5) * 0.7), vx: (Math.random() - 0.5) * 0.5, vy: tr === TRAILS.t_snow ? -0.6 : 0.7 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.5, life: 1.25, max: 1.25, s: 0.36 + Math.random() * 0.18, c: c, glow: 1, e: tr.e ? tr.e[n % tr.e.length] : '' }); }
        }
      }
      /* pet */
      if (!pal){ if (P[p.id]) delete P[p.id]; return; }
      A = P[p.id] || (P[p.id] = { x: p.x - Math.sin(p.yaw) * 1.2 + Math.cos(p.yaw) * 0.9, z: p.z - Math.cos(p.yaw) * 1.2 - Math.sin(p.yaw) * 0.9, y: p.y, yaw: p.yaw, sp: 0, ph: 0, idle: 0, k: on.pet });
      A.k = on.pet;
      tx = p.x - Math.sin(p.yaw) * 1.25 + Math.cos(p.yaw) * 1.0; tz = p.z - Math.cos(p.yaw) * 1.25 - Math.sin(p.yaw) * 1.0;
      dx = tx - A.x; dz = tz - A.z; d = Math.sqrt(dx * dx + dz * dz);
      if (d > 26){ A.x = tx; A.z = tz; d = 0; }      /* left far behind (a plane, a warp): catch up in one hop */
      want = d < 0.35 ? 0 : Math.min(15, Math.max(1.4, d * 3.2));
      A.sp += (want - A.sp) * Math.min(1, dt * 8);
      if (d > 0.05 && A.sp > 0.05){ sp = Math.min(d, A.sp * dt); A.x += dx / d * sp; A.z += dz / d * sp; A.yaw = isleTurn(A.yaw, Math.atan2(dx, dz), dt * 10); }
      else if (d <= 0.35) A.yaw = isleTurn(A.yaw, Math.atan2(p.x - A.x, p.z - A.z), dt * 3);      /* standing: look up at you */
      gy = ISLE.groundAt(A.x, A.z); A.y = gy > -0.4 ? gy : p.y; A.hide = !p.ground && p.y - A.y > 3;
      A.anim = A.sp > 5 ? 'Gallop' : A.sp > 0.4 ? 'Walk' : 'Idle'; A.ph += dt * (A.anim === 'Gallop' ? Math.max(0.8, A.sp / 8) : A.anim === 'Walk' ? Math.max(0.8, A.sp / 2) : 1);
    });
  }
  var BOARD_COL = [[0.15, 0.62, 1], [1, 0.32, 0.62], [0.5, 0.86, 0.18], [1, 0.62, 0.12], [0.62, 0.42, 1], [0.12, 0.85, 0.72]];
  function isleTurn(a, b, k){ var d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * Math.min(1, k); }
  function shopDraw(){
    var g = IS.g, t = IS.t, P = IS.pals || {};
    if (IS.inside) return;
    g.players.forEach(function(p){
      var A = P[p.id], pal, sp = p.speed || 0, M, anim, ph, MA;
      if (p.dead > 0) return;
      if (A && !A.hide && (pal = SHOP_PAL[A.k])){
        if (NEW3D && HD && hdReady('pal:' + pal[0])) hdModel('pal:' + pal[0], A.x, A.y, A.z, A.yaw, 1, A.anim, A.ph);
        else if (!(NEW3D && HD)){ igPush(); igT(A.x, A.y, A.z); igRY(A.yaw); igRound(0, 0.32, 0, 0.3, 0.3, 0.6, [0.85, 0.6, 0.35]); igRound(0, 0.5, 0.34, 0.26, 0.26, 0.26, [0.9, 0.66, 0.4]); igPop(); }
        else hdReady('pal:' + pal[0]);
      }
      if (!p.mount || p.ride >= 0) return;
      MA = IS.mountA || (IS.mountA = {}); M = MA[p.id] || (MA[p.id] = { ph: 0, last: t });
      if (p.mount === 'board'){      /* a hoverboard: a bright surfboard that floats on a glow and tips with your speed */
        var bob = Math.sin(t * 3.2 + p.slot) * 0.04, col = BOARD_COL[p.slot % BOARD_COL.length], gy0 = p.ground ? p.y : ISLE.groundAt(p.x, p.z), puls = 0.85 + Math.sin(t * 9 + p.slot) * 0.15;
        igPush(); igT(p.x, p.y + 0.3 + bob, p.z); igRY(p.yaw); igRX(-Math.min(0.12, sp * 0.01));
        igRound(0, -0.045, 0, 0.5, 0.05, 1.42, [0.35, 0.95, 1], 1.1);      /* the glowing rim underneath */
        igRound(0, 0, 0, 0.44, 0.075, 1.32, col);      /* the deck */
        igRound(0, 0.028, 0, 0.1, 0.03, 1.12, [1, 1, 1]);      /* a white stripe down the middle */
        igRound(0, 0.012, 0.52, 0.2, 0.05, 0.2, [1, 0.9, 0.25]);      /* a yellow nose */
        igRound(0, -0.09, 0.36, 0.2, 0.07, 0.2, [0.5, 1, 1], 1.5 * puls); igRound(0, -0.09, -0.36, 0.2, 0.07, 0.2, [0.5, 1, 1], 1.5 * puls);      /* the two lifters */
        igPop();
        if (gy0 > -0.4 && p.y - gy0 < 2.5){ igPush(); igT(p.x, gy0 + 0.04, p.z); igRY(p.yaw); igS(0.62, 0.012, 1.3); igPrim(1, [0.4, 0.95, 1], 0.9, 0.28 * puls); igPop(); }      /* its light on the ground */
        if (sp > 1 && IS.parts.length < 220 && Math.random() < 0.5) IS.parts.push({ x: p.x - Math.sin(p.yaw) * 0.7 + (Math.random() - 0.5) * 0.3, y: p.y + 0.16, z: p.z - Math.cos(p.yaw) * 0.7 + (Math.random() - 0.5) * 0.3, vx: 0, vy: 0.25, vz: 0, life: 0.45, max: 0.45, s: 0.11, c: [0.45, 0.95, 1], glow: 1 });
        return;
      }
      if (!(NEW3D && HD) || !MOUNT_MODEL[p.mount]) return;
      anim = !p.ground ? 'Gallop_Jump' : sp > 6 ? 'Gallop' : sp > 0.5 ? 'Walk' : 'Idle';
      M.ph = (M.anim === anim ? M.ph : anim === 'Gallop_Jump' ? 0.25 : M.ph) + Math.max(0, Math.min(0.1, t - M.last)) * (anim === 'Gallop' ? Math.max(0.8, sp / 10) : anim === 'Walk' ? Math.max(0.7, sp / 3.2) : 1); M.last = t; M.anim = anim;
      ph = anim === 'Gallop_Jump' ? Math.min(1.1, M.ph) : M.ph;
      if (hdReady('mount:' + p.mount)) hdModel('mount:' + p.mount, p.x, p.y, p.z, p.yaw, 1, anim, ph);
    });
  }
  /* ---------- quiz packs: questions about the world, pitched by school year, for extra coins ---------- */
  /* each: [question, right answer, two wrong answers, lowest year it suits (1, 2 or 5)] */
  var QUIZ = {
    q_space: [
      ['Which is the closest star to Earth?', 'The Sun', ['The Moon', 'Mars'], 1], ['What do we see in the sky at night?', 'The Moon', ['The Sun', 'A rainbow'], 1], ['What do astronauts travel in?', 'A rocket', ['A bus', 'A boat'], 1],
      ['Which planet do we live on?', 'Earth', ['Mars', 'Jupiter'], 1], ['What shape is the Earth?', 'A ball (sphere)', ['A cube', 'A flat disc'], 1], ['What is Mars often called?', 'The Red Planet', ['The Blue Planet', 'The Green Planet'], 2],
      ['How many planets go round our Sun?', '8', ['5', '12'], 2], ['Which is the biggest planet?', 'Jupiter', ['Earth', 'Mercury'], 2], ['Which planet has bright rings you can see?', 'Saturn', ['Venus', 'Mars'], 2],
      ['What goes round the Earth once every month?', 'The Moon', ['The Sun', 'Mars'], 2], ['How long does the Earth take to go round the Sun?', '1 year', ['1 day', '1 month'], 2], ['What do we call a person who travels into space?', 'An astronaut', ['A pilot', 'A sailor'], 1],
      ['Which planet is closest to the Sun?', 'Mercury', ['Venus', 'Neptune'], 5], ['What force keeps us on the ground?', 'Gravity', ['Magnetism', 'Friction'], 5], ['Who was the first person to walk on the Moon?', 'Neil Armstrong', ['Tim Peake', 'Yuri Gagarin'], 5],
      ['How long does the Earth take to spin round once?', '24 hours', ['12 hours', '365 days'], 5], ['What is the name of our galaxy?', 'The Milky Way', ['Andromeda', 'The Solar System'], 5], ['Which planet is known for its Great Red Spot?', 'Jupiter', ['Saturn', 'Mars'], 5],
      ['What is the Sun?', 'A star', ['A planet', 'A moon'], 5], ['Which planet is furthest from the Sun?', 'Neptune', ['Uranus', 'Saturn'], 5], ['In what year did people first land on the Moon?', '1969', ['1949', '1989'], 5],
      ['What causes day and night?', 'The Earth spinning', ['The Sun moving round us', 'Clouds'], 5], ['What is a group of stars that makes a pattern called?', 'A constellation', ['A galaxy', 'A comet'], 5], ['Which British astronaut spent six months on the Space Station in 2016?', 'Tim Peake', ['Neil Armstrong', 'Buzz Aldrin'], 5],
      ['What gives us light and warmth in the daytime?', 'The Sun', ['The Moon', 'The stars'], 1], ['When can we see the stars best?', 'At night', ['At lunchtime', 'In the morning'], 1], ['What do astronauts wear in space?', 'A spacesuit', ['A raincoat', 'A swimsuit'], 1],
      ['Which is the biggest?', 'The Sun', ['The Earth', 'The Moon'], 1], ['What shape does the full Moon look like?', 'A circle', ['A square', 'A triangle'], 1], ['What twinkles in the night sky?', 'Stars', ['Clouds', 'Kites'], 1], ['How many moons does the Earth have?', '1', ['2', '10'], 1],
      ['What is the Moon made of?', 'Rock', ['Cheese', 'Ice cream'], 2], ['Which is the hottest?', 'The Sun', ['The Moon', 'The Earth'], 2], ['What do we use to look closely at the stars?', 'A telescope', ['A microscope', 'A magnifying glass'], 2],
      ['What do we call the path a planet takes round the Sun?', 'An orbit', ['A lap', 'A lane'], 2], ['What do we call it when a rocket takes off?', 'A launch', ['A landing', 'A splashdown'], 2],
      ['Which is the hottest planet?', 'Venus', ['Mercury', 'Mars'], 5], ['Which planet spins on its side?', 'Uranus', ['Venus', 'Mars'], 5], ['How many people have walked on the Moon?', '12', ['2', '50'], 5],
      ['What mostly causes the tides in the sea?', 'The pull of the Moon', ['The wind', 'Ships'], 5], ['Which space telescope was launched in 1990?', 'Hubble', ['Galileo', 'Apollo'], 5], ['Which two planets are called gas giants?', 'Jupiter and Saturn', ['Earth and Mars', 'Mercury and Venus'], 5],
      ['What kind of animal was Laika, the first to orbit the Earth?', 'A dog', ['A monkey', 'A cat'], 5], ['What is a shooting star really?', 'A meteor', ['A planet', 'A satellite'], 5], ['It is summer in the half of the Earth that is tilted…', 'towards the Sun', ['away from the Sun', 'towards the Moon'], 5]],
    q_animals: [
      ['Which animal says “moo”?', 'A cow', ['A sheep', 'A duck'], 1], ['Which animal has a very long neck?', 'A giraffe', ['A hippo', 'A lion'], 1], ['What is a baby dog called?', 'A puppy', ['A kitten', 'A calf'], 1],
      ['Which animal has black and white stripes?', 'A zebra', ['A lion', 'A camel'], 1], ['Where do fish live?', 'In water', ['In trees', 'In nests'], 1], ['What is a baby cat called?', 'A kitten', ['A cub', 'A lamb'], 1],
      ['Which bird cannot fly but swims very well?', 'A penguin', ['A robin', 'An owl'], 1], ['What is a baby sheep called?', 'A lamb', ['A foal', 'A piglet'], 1], ['How many legs does a spider have?', '8', ['6', '10'], 2],
      ['What do we call animals that only eat plants?', 'Herbivores', ['Carnivores', 'Omnivores'], 2], ['Which is the biggest animal in the world?', 'The blue whale', ['The elephant', 'The giraffe'], 2], ['What is a baby frog called?', 'A tadpole', ['A cub', 'A chick'], 2],
      ['What is a baby horse called?', 'A foal', ['A calf', 'A joey'], 2], ['Which animal carries its baby in a pouch?', 'A kangaroo', ['A zebra', 'A penguin'], 2], ['How many legs does an insect have?', '6', ['8', '4'], 2],
      ['Which of these is a mammal?', 'A dolphin', ['A shark', 'A frog'], 5], ['What do we call animals that are active at night?', 'Nocturnal', ['Aquatic', 'Extinct'], 5], ['Which animal group has feathers?', 'Birds', ['Reptiles', 'Mammals'], 5],
      ['What is the fastest land animal?', 'The cheetah', ['The lion', 'The horse'], 5], ['What do we call an animal with a backbone?', 'A vertebrate', ['An invertebrate', 'A herbivore'], 5], ['Which of these is a reptile?', 'A crocodile', ['A frog', 'A bat'], 5],
      ['What is the change from caterpillar to butterfly called?', 'Metamorphosis', ['Migration', 'Hibernation'], 5], ['What do we call the place where an animal lives?', 'Its habitat', ['Its diet', 'Its prey'], 5], ['Which of these is an amphibian?', 'A newt', ['A lizard', 'A snake'], 5],
      ['What do we call sleeping through the winter?', 'Hibernation', ['Migration', 'Camouflage'], 5], ['An animal that is hunted by another is called its…', 'prey', ['predator', 'producer'], 5],
      ['Which animal says “quack”?', 'A duck', ['A cow', 'A horse'], 1], ['Which animal has a trunk?', 'An elephant', ['A tiger', 'A rabbit'], 1], ['What is a baby cow called?', 'A calf', ['A cub', 'A puppy'], 1],
      ['Which animal hops and loves carrots?', 'A rabbit', ['A snake', 'A fish'], 1], ['Which animal gives us milk?', 'A cow', ['A hen', 'A frog'], 1], ['Which animal lays eggs?', 'A hen', ['A dog', 'A horse'], 1],
      ['Which of these can fly?', 'A robin', ['A penguin', 'A pig'], 1], ['What do bees make?', 'Honey', ['Milk', 'Jam'], 1], ['Which big cat has a mane?', 'A lion', ['A tiger', 'A leopard'], 1],
      ['What do we call animals that only eat meat?', 'Carnivores', ['Herbivores', 'Omnivores'], 2], ['What do we call animals that eat plants and meat?', 'Omnivores', ['Herbivores', 'Carnivores'], 2], ['What does a caterpillar turn into?', 'A butterfly', ['A beetle', 'A worm'], 2],
      ['Which animal has a shell on its back?', 'A tortoise', ['A hedgehog', 'A mouse'], 2], ['What is a baby kangaroo called?', 'A joey', ['A kid', 'A cub'], 2], ['What do pandas mostly eat?', 'Bamboo', ['Fish', 'Nuts'], 2],
      ['Which is the tallest animal?', 'The giraffe', ['The elephant', 'The ostrich'], 2], ['Where do polar bears live?', 'The Arctic', ['The jungle', 'The desert'], 2], ['What is a group of lions called?', 'A pride', ['A herd', 'A flock'], 2],
      ['Which is the largest land animal?', 'The African elephant', ['The hippo', 'The rhino'], 5], ['What is a group of wolves called?', 'A pack', ['A pride', 'A shoal'], 5], ['Which is the largest bird in the world?', 'The ostrich', ['The eagle', 'The emperor penguin'], 5],
      ['How do fish breathe under water?', 'With gills', ['With lungs', 'With fins'], 5], ['What do we call an animal that no longer exists anywhere?', 'Extinct', ['Endangered', 'Nocturnal'], 5], ['What are animals without a backbone called?', 'Invertebrates', ['Vertebrates', 'Mammals'], 5],
      ['Which mammal can truly fly?', 'A bat', ['A flying squirrel', 'A penguin'], 5], ['What is it called when birds fly to warmer countries for the winter?', 'Migration', ['Hibernation', 'Metamorphosis'], 5], ['Blending in with what is around you is called…', 'camouflage', ['migration', 'pollination'], 5],
      ['How many hearts does an octopus have?', '3', ['1', '8'], 5]],
    q_world: [
      ['What is the capital city of England?', 'London', ['Paris', 'Leeds'], 1], ['What is a round model of the Earth called?', 'A globe', ['A compass', 'A calendar'], 1], ['What is the frozen place at the top of the world called?', 'The North Pole', ['The desert', 'The jungle'], 1],
      ['Which is hot and sandy?', 'A desert', ['A glacier', 'An ocean'], 1], ['What do we call a very big area of salt water?', 'An ocean', ['A pond', 'A puddle'], 1], ['In which season does it snow most?', 'Winter', ['Summer', 'Spring'], 1],
      ['How many countries make up the United Kingdom?', '4', ['2', '6'], 2], ['What is the capital of Scotland?', 'Edinburgh', ['Cardiff', 'Belfast'], 2], ['What is the capital of Wales?', 'Cardiff', ['Dublin', 'Edinburgh'], 2],
      ['How many continents are there?', '7', ['5', '9'], 2], ['Which is the biggest ocean?', 'The Pacific', ['The Atlantic', 'The Arctic'], 2], ['Which country is famous for the Eiffel Tower?', 'France', ['Italy', 'Germany'], 2],
      ['On a compass, what is opposite North?', 'South', ['East', 'West'], 2], ['Which continent is the UK in?', 'Europe', ['Asia', 'Africa'], 2], ['What is the capital of France?', 'Paris', ['Madrid', 'Rome'], 2],
      ['What is the longest river in the UK?', 'The River Severn', ['The River Thames', 'The River Aire'], 5], ['Which is the highest mountain in the world?', 'Mount Everest', ['Ben Nevis', 'Mont Blanc'], 5], ['What is the capital of Spain?', 'Madrid', ['Barcelona', 'Lisbon'], 5],
      ['Which line runs round the middle of the Earth?', 'The Equator', ['The Prime Meridian', 'The Arctic Circle'], 5], ['Which is the largest continent?', 'Asia', ['Africa', 'Europe'], 5], ['What is the highest mountain in the UK?', 'Ben Nevis', ['Snowdon', 'Scafell Pike'], 5],
      ['Which country has the most people?', 'India', ['Russia', 'Brazil'], 5], ['What is the capital of Germany?', 'Berlin', ['Munich', 'Vienna'], 5], ['Which ocean lies between the UK and America?', 'The Atlantic', ['The Pacific', 'The Indian'], 5],
      ['Which desert is the largest hot desert in the world?', 'The Sahara', ['The Gobi', 'The Kalahari'], 5], ['The River Nile is on which continent?', 'Africa', ['Asia', 'South America'], 5], ['What is the capital of Italy?', 'Rome', ['Milan', 'Athens'], 5],
      ['Where would you find penguins and lots of ice?', 'Antarctica', ['The desert', 'The rainforest'], 1], ['Which season comes after winter?', 'Spring', ['Autumn', 'Summer'], 1], ['Which season is the hottest?', 'Summer', ['Winter', 'Autumn'], 1],
      ['What do we call land with water all the way round it?', 'An island', ['A mountain', 'A forest'], 1], ['What is a very tall piece of land called?', 'A mountain', ['A valley', 'A beach'], 1], ['What flows from the hills down to the sea?', 'A river', ['A road', 'A hedge'], 1],
      ['Which is the biggest?', 'A city', ['A village', 'A house'], 1],
      ['What is the capital of Northern Ireland?', 'Belfast', ['Dublin', 'Cardiff'], 2], ['Which ocean is at the very top of the world?', 'The Arctic Ocean', ['The Indian Ocean', 'The Pacific Ocean'], 2], ['Which of these is a continent?', 'Africa', ['France', 'London'], 2],
      ['Where does the Sun rise?', 'In the east', ['In the west', 'In the north'], 2], ['Which country is shaped like a boot?', 'Italy', ['Spain', 'Ireland'], 2], ['In which country do kangaroos live wild?', 'Australia', ['Canada', 'Egypt'], 2],
      ['Which country has the famous pyramids?', 'Egypt', ['Japan', 'Brazil'], 2], ['How many oceans are there?', '5', ['3', '7'], 2],
      ['What is the capital of the USA?', 'Washington, D.C.', ['New York', 'Los Angeles'], 5], ['Which is the largest country in the world?', 'Russia', ['China', 'Canada'], 5], ['What is the capital of Japan?', 'Tokyo', ['Beijing', 'Seoul'], 5],
      ['Which line of longitude runs through Greenwich in London?', 'The Prime Meridian', ['The Equator', 'The Tropic of Cancer'], 5], ['What do we call a mountain that can erupt?', 'A volcano', ['A glacier', 'A canyon'], 5], ['What is the capital of Australia?', 'Canberra', ['Sydney', 'Melbourne'], 5],
      ['Which continent is Brazil in?', 'South America', ['Africa', 'Europe'], 5], ['Lines on a map that run from pole to pole are lines of…', 'longitude', ['latitude', 'symmetry'], 5], ['Which sea lies between Great Britain and Norway?', 'The North Sea', ['The Irish Sea', 'The Mediterranean Sea'], 5],
      ['Which is the highest mountain range in the world?', 'The Himalayas', ['The Alps', 'The Andes'], 5]]
  };
  /* One question from a pack the player owns (or null). Year 1 only gets the easiest; Year 5 mostly the hardest. */
  function quizPackQ(p){
    var S = shopOf(p.kid), packs = Object.keys(QUIZ).filter(function(k){ return S.own[k]; }), yr = yearOf(p), lv = yr >= 5 ? 5 : yr >= 2 ? 2 : 1, pk, pool, q, opts, B, key, bag, i, j, t;
    if (!packs.length) return null;
    pk = packs[Math.floor(Math.random() * packs.length)];
    pool = QUIZ[pk].filter(function(x){ return lv === 5 ? (x[3] >= 2) : lv === 2 ? (x[3] <= 2) : x[3] === 1; });
    if (!pool.length) return null;
    B = IS.quizBag || (IS.quizBag = {}); key = p.kid + ':' + pk + ':' + lv; bag = B[key];
    if (!bag || !bag.length){      /* a fresh shuffle of the whole set: nothing comes round twice until they have all been asked */
      bag = B[key] = pool.map(function(x, n){ return n; });
      for (i = bag.length - 1; i > 0; i--){ j = Math.floor(Math.random() * (i + 1)); t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
      if (bag.length > 1 && bag[bag.length - 1] === (IS.quizLast || {})[key]){ t = bag[0]; bag[0] = bag[bag.length - 1]; bag[bag.length - 1] = t; }
    }
    i = bag.pop(); (IS.quizLast = IS.quizLast || {})[key] = i; q = pool[i];
    opts = [q[1]].concat(q[2]).sort(function(){ return Math.random() - 0.5; });
    return { show: q[0], say: q[0], num: q[1], opts: opts, cur: true, pack: true };
  }

