  /* ---------- logins and the island leaderboard ----------
     Each player logs in with their name and their age. The leaderboard counts coins won, maths answered right and language
     words learned, for all seven players, kept in the database (only these totals). Taking the top spot sets off fireworks. */
  var AGES = { harry: 7, effie: 5, marni: 5, josie: 7, alfie: 7, emily: 10, olivia: 10, harley: 11 };
  var LB_PLAYERS = ['harry', 'effie', 'marni', 'josie', 'alfie', 'emily', 'olivia', 'harley'];
  var LB_CATS = [['c', '🪙 Coins'], ['m', '🔢 Maths'], ['l', '🌍 Languages']];
  var LB = { scores: null, top: {}, at: 0, busy: false, tab: 'c' };
  /* The age check: a row of numbers to tap. Right age, in you go. */
  function ageCheck(id, done){
    var root = $('isle'), old = $('isle-age'), el, tries = 0;
    if (old) old.parentNode.removeChild(old);
    el = h('div', { class: 'iage', id: 'isle-age', role: 'dialog', 'aria-label': 'How old are you?' },
      h('div', { class: 'iagec' },
        h('p', { class: 'iageh', text: 'Hi ' + nameOfId(id) + '! How old are you?' }),
        h('div', { class: 'iagen' }, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function(n){ return h('button', { type: 'button', class: 'iageb', id: 'isle-age-' + n, 'data-n': String(n), text: String(n) }); })),
        h('p', { class: 'iagem', id: 'isle-age-msg' }),
        h('button', { type: 'button', class: 'flink', id: 'isle-age-back', text: 'Back' })));
    root.hidden = false; root.appendChild(el);
    try { if (V.sound) speakOk('Hi ' + nameOfId(id) + '! How old are you?', 'guide'); } catch (e) {}
    el.querySelectorAll('[data-n]').forEach(function(b){ b.addEventListener('click', function(){
      if (+b.getAttribute('data-n') === AGES[id]){ el.parentNode.removeChild(el); isleSfx('yes'); done(true); }
      else { tries++; isleSfx('no'); $('isle-age-msg').textContent = tries > 2 ? 'Ask a grown-up to help.' : 'Not quite. Try again!'; }
    }); });
    $('isle-age-back').addEventListener('click', function(){ el.parentNode.removeChild(el); done(false); });
  }
  /* What each player has done, counted on this iPad and sent up now and then. Only ever goes up. */
  function stat(p, k, n){
    var id = p && p.local ? p.id : '';
    if (LB_PLAYERS.indexOf(id) < 0) return;
    V.stats = V.stats || {}; var S = V.stats[id] = V.stats[id] || { c: 0, m: 0, l: 0 };
    S[k] = (S[k] || 0) + (n || 1); LB.dirty = true;
  }
  function lbKey(){ return FR ? { p_code: null, p_token: lsGet(FTOK) || null } : { p_code: NET.code || null, p_token: null }; }
  function lbSync(force){
    var now = Date.now(), K = lbKey(), mine;
    if (!API || LB.busy || (!K.p_code && !K.p_token)) return;
    if (!force && now - LB.at < 25000) return;
    LB.busy = true; LB.at = now;
    mine = Object.keys(V.stats || {}).filter(function(id){ return FR ? id === FR.id : !!KIDS[id]; });
    Promise.all(LB.dirty || force ? mine.map(function(id){ var S = V.stats[id]; return netCall('play_score_put', { p_code: K.p_code, p_token: K.p_token, p_player: id, p_coins: S.c | 0, p_maths: S.m | 0, p_langs: S.l | 0 }).catch(function(){}); }) : [])
      .then(function(){ LB.dirty = false; return netCall('play_scores', { p_code: K.p_code, p_token: K.p_token }); })
      .then(function(r){ LB.busy = false; if (r && r.ok && Array.isArray(r.scores)){ LB.scores = r.scores; lbTops(); lbPaint(); } }, function(){ LB.busy = false; });
  }
  function lbRows(cat){
    var by = {};
    (LB.scores || []).forEach(function(s){ if (LB_PLAYERS.indexOf(s.p) >= 0) by[s.p] = s; });
    Object.keys(V.stats || {}).forEach(function(id){ var S = V.stats[id], o = by[id] || { p: id, c: 0, m: 0, l: 0 }; by[id] = { p: id, c: Math.max(o.c, S.c | 0), m: Math.max(o.m, S.m | 0), l: Math.max(o.l, S.l | 0) }; });
    return LB_PLAYERS.map(function(id){ var s = by[id] || { p: id, c: 0, m: 0, l: 0 }; return { id: id, v: s[cat] | 0 }; }).sort(function(a, b){ return b.v - a.v; });
  }
  /* Someone new at the top: fireworks if it is you, a cheer for everyone. */
  function lbTops(){
    LB_CATS.forEach(function(c){
      var rows = lbRows(c[0]), top = rows[0] && rows[0].v > 0 ? rows[0].id : '', was = LB.top[c[0]];
      if (was !== undefined && top && top !== was) lbCheer(top, c);
      LB.top[c[0]] = top;
    });
  }
  function lbCheer(id, c){
    var me = IS && IS.step === 'play' && IS.g ? IS.g.players.filter(function(p){ return p.local && p.id === id; })[0] : null;
    if (IS && IS.step === 'play'){
      isleToast('👑 ' + nameOfId(id) + ' is top of the leaderboard for ' + c[1].slice(c[1].indexOf(' ') + 1).toLowerCase() + '!', 4);
      if (me){ isleConfetti(me.x, me.y + 2.5, me.z, 120); IS.fire = IS.t + 0.2; isleSfx('boom'); setTimeout(function(){ isleSfx('boom'); }, 500); jingle(true); me.emo = { k: 'party', t: 0, icon: '🎉' }; speakAs('Woohoo! You are top of the leaderboard!', 'guide'); }
    }
  }
  function lbBox(){
    var el = h('div', { class: 'lbox', id: 'lb-box' }); lbFill(el); setTimeout(function(){ lbSync(true); }, 50); return el;
  }
  function lbFill(el){
    var rows = lbRows(LB.tab), me = FR ? FR.id : (IS && IS.who ? IS.who : []);
    el.textContent = '';
    add(el, [h('div', { class: 'lbh' }, h('b', { text: '🏆 Island leaderboard' }),
        h('div', { class: 'lbtabs', role: 'group' }, LB_CATS.map(function(c){ var b = h('button', { type: 'button', class: 'lbt', id: 'lb-tab-' + c[0], 'aria-pressed': String(LB.tab === c[0]), text: c[1] }); b.addEventListener('click', function(){ LB.tab = c[0]; lbPaint(); }); return b; }))),
      h('ol', { class: 'lbl' }, rows.map(function(r, i){ var mine = Array.isArray(me) ? me.indexOf(r.id) >= 0 : me === r.id;
        return h('li', { class: 'lbr' + (mine ? ' me' : '') + (i === 0 && r.v > 0 ? ' top' : '') }, h('span', { class: 'lbn', text: i === 0 && r.v > 0 ? '👑' : String(i + 1) }), h('span', { class: 'lbname', text: nameOfId(r.id) }), h('b', { text: String(r.v) })); }))]);
  }
  function lbPaint(){ var el = $('lb-box'); if (el) lbFill(el); }
