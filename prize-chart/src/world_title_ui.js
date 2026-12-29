  /* ================= The start-up screen =================
     Opening the game now goes straight into the world itself: the island at golden hour, the camera drifting slowly round your
     hero, the island's name across the top and one big Play button. Picking a hero changes the hero standing there, the shop
     shows what you buy on them, and Play swings the camera in behind as the sun climbs to day and the game begins.
     (Adam, 24 Dec 2026: "give me the wow factor when we re open it. Maybe a proper game start up screen".) */
  function titleWanted(){ return !!NEW3D && !!IS && !sheetLocked(IS.island || 'star', IS.who); }
  function titleEase(u){ u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function titleMe(){ return shopMe(); }
  function titleEsc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function titleLogo(name, id){
    var len = Math.max(6, name.length), fs = Math.min(168, Math.round(1560 / len)), el = h('div', { class: 'itlogo', id: id || 'title-logo', 'aria-hidden': 'true' });
    el.innerHTML = '<svg viewBox="0 0 1000 250" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="itg-' + (id || 'title-logo') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset="0.5" stop-color="#ffd84a"/><stop offset="1" stop-color="#ff8e2b"/></linearGradient></defs>' +
      '<text x="500" y="176" text-anchor="middle" font-size="' + fs + '" class="itl-sh">' + titleEsc(name) + '</text>' +
      '<text x="500" y="166" text-anchor="middle" font-size="' + fs + '" class="itl-ol">' + titleEsc(name) + '</text>' +
      '<text x="500" y="166" text-anchor="middle" font-size="' + fs + '" fill="url(#itg-' + (id || 'title-logo') + ')" class="itl-in">' + titleEsc(name) + '</text></svg>';
    return el;
  }
  function titleDom(){
    var isl = ISLANDS[IS.island] || ISLANDS.star, me = titleMe(), kid = me ? me.kid : IS.who[0], names = IS.who.map(function(k){ return whoName(k); }).join(' & '), i, stars = [];
    for (i = 0; i < 9; i++) stars.push(h('i', { class: 'itsp', style: { left: (6 + (i * 37) % 88) + '%', top: (4 + (i * 53) % 34) + '%', animationDelay: (-(i * 0.7) % 3.2).toFixed(1) + 's', fontSize: (14 + (i * 7) % 16) + 'px' }, text: i % 3 ? '✦' : '★' }));
    return h('div', { class: 'ititle', id: 'title-screen' },
      h('div', { class: 'itsparks', 'aria-hidden': 'true' }, stars),
      h('button', { class: 'itx', type: 'button', id: 'title-back', 'data-act': 'isle-close', 'aria-label': 'Back', text: '←' }),
      h('div', { class: 'itme', id: 'title-me' }, h('span', { class: 'itname', id: 'title-name', text: names }), h('span', { class: 'itcoin', id: 'title-coins', text: '🪙 ' + coinsOf(kid) }), h('span', { class: 'itlv', text: '⭐ ' + lvOf(xpOf(kid)) })),
      h('div', { class: 'ittop' }, titleLogo(isl.name), h('p', { class: 'ittag', text: ADV_ON ? '10 levels · 10 baddies · 1 trail' : 'Explore · Play · Learn' })),
      h('div', { class: 'itbot', id: 'title-menu' },
        h('div', { class: 'itrow main' },
          h('button', { class: 'itplay', type: 'button', id: 'title-play', 'data-act': 'title-play' }, h('span', { 'aria-hidden': 'true', text: '▶' }), ' Play'),
          ADV_ON ? null : h('button', { class: 'itfree', type: 'button', id: 'title-free', 'data-act': 'title-play', 'data-v': 'free', text: '🏃 Free play' })),
        h('div', { class: 'itrow' },
          h('button', { class: 'itbtn', type: 'button', id: 'title-hero', 'data-act': 'title-hero' }, h('span', { 'aria-hidden': 'true', text: '🦸' }), h('small', { text: 'My hero' })),
          h('button', { class: 'itbtn', type: 'button', id: 'title-shop', 'data-act': 'title-shop' }, h('span', { 'aria-hidden': 'true', text: '🛍️' }), h('small', { text: 'Coin shop' })),
          ADV_ON ? [h('button', { class: 'itbtn', type: 'button', id: 'title-giant', 'data-act': 'adv-giant' }, h('span', { 'aria-hidden': 'true', text: '🦖' }), h('small', { text: 'My giant' })), h('button', { class: 'itbtn', type: 'button', id: 'title-salon', 'data-act': 'adv-store', 'data-v': 'salon' }, h('span', { 'aria-hidden': 'true', text: '💇' }), h('small', { text: 'Salon' })), h('button', { class: 'itbtn', type: 'button', id: 'title-tech', 'data-act': 'adv-store', 'data-v': 'tech' }, h('span', { 'aria-hidden': 'true', text: '🍊' }), h('small', { text: 'Orange Store' }))] : null,
          ADV_ON && FR ? null : h('button', { class: 'itbtn', type: 'button', id: 'title-more', 'data-act': 'title-more' }, h('span', { 'aria-hidden': 'true', text: '🗺️' }), h('small', { text: ADV_ON ? 'Players' : FR ? 'Islands' : 'Islands & players' })))),
      h('div', { class: 'itpick', id: 'title-pick', hidden: true }));
  }
  function titleSplashDom(){
    var isl = ISLANDS[IS.island] || ISLANDS.star;
    return h('div', { class: 'isplash', id: 'title-splash' }, titleLogo(isl.name, 'splash-logo'), h('div', { class: 'isload', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), h('p', { class: 'isword', role: 'status', text: 'Getting the island ready…' }));
  }
  /* Called at the end of isleStart when the game opens on the start-up screen. */
  function titleBegin(){
    var root = $('isle'), me = titleMe();
    Object.keys(TITLE_ACTS).forEach(function(k){ ACTS[k] = TITLE_ACTS[k]; }); shopActs(); Object.keys(ADV_ACTS).forEach(function(k){ ACTS[k] = ADV_ACTS[k]; });
    IS.title = { t: 0, real: Date.now(), a: (me ? me.yaw : 0) + 0.55, a0: (me ? me.yaw : 0) + 0.3, out: null, ready: false, pick: '', light: '' };
    root.classList.add('titled'); root.classList.add('loading');
    add(root, [titleDom(), titleSplashDom()]);
  }
  /* Each frame while the start-up screen is up: the slow drift, waiting for the island to be ready, then the swing into the game. */
  function titleStep(dt){
    var Tt = IS.title, root = $('isle'), me = titleMe(), sp, u;
    if (!Tt) return;
    Tt.t += dt; if (Tt.out == null) Tt.a = Tt.a0 + 0.25 + Math.sin(Tt.t * 0.2) * 0.6;      /* a slow sway from side to side in front of the hero, so you always see their face */
    if (!Tt.ready){
      var age = (Date.now() - Tt.real) / 1000, hdOk = HD && me && hdReady(heroOf(me.id)) && (Tt.hdT = Tt.hdT || Date.now()) && Date.now() - Tt.hdT > 450;
      if (HD && NEW3D && Tt.light !== 'gold'){ Tt.light = 'gold'; hdLook(); hdLight('gold'); }
      if (hdOk || age > 9 || (!hdWanted(IS.island) && age > 0.8)){ Tt.ready = true; root.classList.remove('loading'); sp = $('title-splash'); if (sp){ sp.classList.add('gone'); setTimeout(function(){ if (sp.parentNode) sp.parentNode.removeChild(sp); }, 700); } }
    }
    if (HD && NEW3D && Tt.light !== 'gold' && Tt.out == null){ Tt.light = 'gold'; hdLook(); hdLight('gold'); }      /* HD arrived after the splash gave up waiting */
    if (Tt.out != null){
      Tt.out += dt / 1.7; u = titleEase(Tt.out);
      if (HD && NEW3D) hdLightBlend('gold', 'day', u);
      if (Tt.out >= 1){ IS.title = null; root.classList.remove('titled'); root.classList.remove('leaving'); root.classList.remove('picking'); var el = $('title-screen'); if (el && el.parentNode) el.parentNode.removeChild(el); if (HD && NEW3D) hdLight('day'); IS.freeTold = 0; }
    }
  }
  /* The camera on the start-up screen: a slow circle close round the hero; on Play it swings in behind them. Returns [yaw, pitch, distance, look-up]. */
  function titleCam(YW, PT, d, up){
    var Tt = IS.title, u = Tt.out == null ? 0 : titleEase(Tt.out), a = Tt.a, dy = YW - a, pk = Tt.pick ? 1 : 0;
    while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    Tt.zoom = (Tt.zoom == null ? 0 : Tt.zoom) + (pk - (Tt.zoom || 0)) * 0.08;      /* a little closer while choosing a hero or shopping */
    var SV = pk ? shopView($('title-pick'), $('title-logo')) : null, td = 6.6 + ((SV ? (Tt.pd = SV[0]) : (Tt.pd || 5.3)) - 6.6) * Tt.zoom, tp = 0.13 + Tt.zoom * 0.11, tu = 0.98 + ((SV ? (Tt.pu = SV[1]) : (Tt.pu == null ? 0.36 : Tt.pu)) - 0.98) * Tt.zoom;      /* choosing: the hero sits higher up, clear of the panel */
    return [a + dy * u, tp + (PT - tp) * u, td + (d - td) * u, tu + (up - tu) * u];
  }
  function titlePlay(free){
    var Tt = IS.title, me = titleMe(), root = $('isle');
    if (!Tt || Tt.out != null || !Tt.ready) return;
    unlockAudio();
    if (ADV_ON){ titlePick(''); isleSfx('yes'); advMapShow(); return; }      /* straight to the trail map: there is no wandering off (Adam, 29 Dec 2026) */
    IS.free = !!free; titlePick('');
    if (me){ IS.yaw = me.yaw + Math.PI; IS.cheer[me.id] = IS.t + 0.9; }      /* a little cheer, and the camera will come to rest behind them */
    Tt.out = 0; root.classList.add('leaving');
    isleSfx('', [[523, 523, 0.09, 'triangle', 0.05], [659, 659, 0.09, 'triangle', 0.05, 0.09], [784, 784, 0.09, 'triangle', 0.05, 0.18], [1047, 1047, 0.22, 'triangle', 0.06, 0.27]]);
  }
  /* The strip along the bottom for choosing a hero (and, from the shop, things to buy). */
  function titlePick(what){
    var Tt = IS.title, box = $('title-pick'), menu = $('title-menu'), me = titleMe(), k;
    if (!Tt || !box) return;
    Tt.pick = what || '';
    box.textContent = ''; box.hidden = !what; if (menu) menu.hidden = !!what;
    $('isle').classList.toggle('picking', !!what);
    if (what === 'hero' && me){
      k = me.id;
      add(box, [h('p', { class: 'itpt', text: 'Pick your hero' }), shopWhoDom(), h('div', { class: 'itheroes', role: 'group', 'aria-label': 'Pick your hero' }, HEROES.map(function(q){
        return h('button', { type: 'button', class: 'ithero', id: 'title-hero-' + q[0], 'data-act': 'title-hero-pick', 'data-v': q[0], 'aria-pressed': String(heroOf(k) === q[0]) }, h('span', { 'aria-hidden': 'true', text: q[1] }), h('small', { text: q[2] })); })),
        h('button', { class: 'itdone', type: 'button', id: 'title-pick-done', 'data-act': 'title-pick-done', text: '✅ Done' })]);
    } else if (what === 'shop'){ shopFill(box); }
  }
  function titleCoins(){ var el = $('title-coins'), me = titleMe(); if (el && me) el.textContent = '🪙 ' + coinsOf(me.kid); }
  var TITLE_ACTS = {
    'title-play': function(b){ if (IS && IS.title) titlePlay(!!b && b.getAttribute('data-v') === 'free'); },
    'title-hero': function(){ if (IS && IS.title && IS.title.out == null) titlePick('hero'); },
    'title-shop': function(){ if (IS && IS.title && IS.title.out == null){ IS.shopStore = ''; IS.shopSel = ''; titlePick('shop'); } },
    'title-pick-done': function(){ if (IS && IS.title){ titlePick(''); titleCoins(); } },
    'title-hero-pick': function(b){ var v = b.getAttribute('data-v'), me = titleMe(); if (!IS || !IS.title || !me || !HEROES.some(function(q){ return q[0] === v; })) return; V.hero = V.hero || {}; V.hero[me.id] = v; savePrefs(); isleSfx('pop'); titlePick('hero'); if (IS.look[me.id]) IS.look[me.id].hero = v; },
    'title-more': function(){ if (!IS || !IS.title) return; var who = IS.who, isl = IS.island; isleStop(); $('isle').classList.remove('titled', 'loading', 'leaving', 'picking'); IS = { step: 'setup', who: who, island: isl }; isleBuild(); }
  };
