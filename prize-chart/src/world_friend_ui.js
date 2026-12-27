  /* ---------- friends far away: Marni and Josie play on Star Island from their own iPads ----------
     They open the friends' link, pick their name, make a character and play. Everything they win stays on their own iPad:
     no chart, no points, nothing written to the family's database. On the island they meet Harry and Effie (and each other)
     through the same live room the family's iPads use, and can only "talk" with the ready-made lines and emotes. */
  /* band: whose game board they share – Marni (5) with Effie, Josie and Alfie (7) with Harry; Emily and Olivia (10) get Year 5 work, Harlie (11) mostly Year 6
     (hard). What each one is asked goes by their age: see the questions by school year (world_curr_ui.js). */
  var FRIENDS = { marni: { name: 'Marni', band: 'effie' }, josie: { name: 'Josie', band: 'harry' }, alfie: { name: 'Alfie', band: 'harry' }, emily: { name: 'Emily', band: 'harry', hard: true }, olivia: { name: 'Olivia', band: 'harry', hard: true }, harley: { name: 'Harlie', band: 'harry', hard: true } };
  /* Emily and Olivia are 10: Year 5 work at the rings (and the six to twelve times tables for the counting stones). */
  function friendLevel(k, lv){
    if (!FR || !FR.hard || k !== FR.band) return lv;
    if (lv && lv.spell) return lv;
    return { tables: [6, 7, 8, 9, 11, 12], op: 'both', steps: [6, 7, 8, 9], skills: [], qgen: function(n){ return currRing(n); } };      /* the rings ask Year 5 work */
  }
  function friendSetupBits(){
    return h('div', { class: 'fsetup' }, h('div', { class: 'fme fsm' }, friendDoll()),
      h('p', { class: 'ilab', id: 'friend-playing', text: 'Playing as ' + FR.name }),
      h('button', { type: 'button', class: 'flink', id: 'friend-change', 'data-act': 'friend-make', text: '🎨 Change my character' }));
  }
  var FR = null;
  function bandOf(id){ return KIDS[id] ? id : FRIENDS[id] ? FRIENDS[id].band : ''; }
  function nameOfId(id){ return KIDS[id] ? KIDS[id].name : FRIENDS[id] ? FRIENDS[id].name : ''; }
  function nameOf(p){ return p ? nameOfId(p.id || p.kid) || (KIDS[p.kid] ? KIDS[p.kid].name : '') : ''; }
  function whoName(k){ return FR && k === FR.band ? FR.name : KIDS[k] ? KIDS[k].name : nameOfId(k); }
  var F_HATS = [['', 'None', '🚫'], ['santa', 'Santa hat', '🎅'], ['bobble', 'Bobble hat', '🧢'], ['party', 'Party hat', '🥳'], ['crown', 'Crown', '👑']];
  var F_NECK = [['', 'None', '🚫'], ['scarf', 'Scarf', '🧣'], ['bow', 'Bow', '🎀']];
  var F_FACE = [['', 'None', '🚫'], ['shades', 'Sunglasses', '😎'], ['specs', 'Glasses', '👓']];
  function friendLookNow(){
    var L = V.fLook && typeof V.fLook === 'object' ? V.fLook : {}, base = L.base === 'harry' || L.base === 'effie' ? L.base : (FR ? FR.band : 'effie');
    function okv(list, v){ return list.some(function(x){ return x[0] === v; }) ? v : ''; }
    return { base: base, col: isNum(L.col) && COLS[base][L.col] ? L.col : 0, skin: ANIMALS[L.skin] ? L.skin : '', hat: okv(F_HATS, L.hat), neck: okv(F_NECK, L.neck), face: okv(F_FACE, L.face) };
  }
  function friendIsleLook(){
    var L = friendLookNow(), c = COLS[L.base][L.col] || COLS[L.base][0];
    return { col: L.col, a: isleHex(c[1]), b: isleHex(c[2] || '#f6dfc2'), wear: { hat: L.hat, neck: L.neck, face: L.face }, skin: L.skin, base: L.base };
  }
  function friendDoll(){
    var L = friendLookNow(), el;
    if (L.skin) return h('span', { class: 'fbig', id: 'friend-doll', 'aria-hidden': 'true', text: ANIMALS[L.skin].icon });
    el = h('span', { class: 'fig fdoll', id: 'friend-doll', 'aria-hidden': 'true' });
    el.innerHTML = dollSvg(L.base, { col: L.col, wear: { hat: L.hat, neck: L.neck, face: L.face }, kid: L.base });
    return el;
  }
  function setFriend(id){ FR = FRIENDS[id] ? { id: id, name: FRIENDS[id].name, band: FRIENDS[id].band, hard: !!FRIENDS[id].hard } : null; V.fid = FR ? id : ''; }
  function friendShow(card){
    var root = $('isle');
    root.textContent = ''; root.hidden = false; root._w = null;
    document.body.classList.add('lock');
    add(root, card);
  }
  /* Which friend is this iPad? Asked once, remembered on the iPad. */
  function friendWho(){
    friendShow(h('div', { class: 'icard', id: 'friend-who' },
      h('div', { class: 'ihero', 'data-island': 'star' }, h('h2', { text: 'Star Island 🏝️' }), h('p', { text: 'Who is playing?' }), hear('friend-who-hear', 4, 'Who is playing? Tap your name.')),
      h('div', { class: 'ibody' },
        h('div', { class: 'iwho fwho', role: 'group', 'aria-label': 'Who is playing' }, Object.keys(FRIENDS).map(function(id){
          return h('button', { type: 'button', id: 'friend-is-' + id, 'data-act': 'friend-is', 'data-v': id, 'aria-pressed': String(!!FR && FR.id === id) }, (FR && FR.id === id && growFace(FR.band, 'fbig')) || h('span', { class: 'fbig', 'aria-hidden': 'true', text: ({ marni: '🌸', josie: '⭐', alfie: '🚀', emily: '🌈', olivia: '🦋', harley: '🦄' })[id] || '⭐' }), FRIENDS[id].name);
        })))));
  }
  /* The home screen on a friend's iPad. */
  function friendHome(){
    if (!FR){ friendWho(); return; }
    friendShow(h('div', { class: 'icard', id: 'friend-home' },
      h('div', { class: 'ihero', 'data-island': 'star' }, h('h2', { id: 'friend-hi', text: 'Hi ' + FR.name + '! 👋' }), h('p', { text: 'Harry and Effie can see you on the island when they are playing too.' }), hear('friend-home-hear', 4, 'Hi ' + FR.name + '! Harry and Effie can see you on the island when they are playing too.')),
      h('div', { class: 'ibody' },
        friendNote(),
        lobbyBox(),
        API ? lbBox() : null,
        h('div', { class: 'fme' }, growFace(FR.band, 'fbig') || friendDoll()),
        h('div', { class: 'irow' }, h('button', { class: 'ibig ghost', type: 'button', id: 'friend-make', 'data-act': 'friend-make', text: '🎨 My character' }), h('button', { class: 'ibig', type: 'button', id: 'friend-play', 'data-act': 'friend-play', text: '🏝️ Play!' })),
        h('ul', { class: 'ihow' }, h('li', { text: 'Do sums and words to win stars and coins.' }), h('li', { text: 'Hold your character to wave and say hello.' }), h('li', { text: 'Wave to Harry and Effie if they are there!' })),
        h('p', { class: 'ilab2' }, h('button', { type: 'button', class: 'flink', id: 'friend-not', 'data-act': 'friend-who', text: 'Not ' + FR.name + '? Change name' })))));
  }
  /* Make your character: what you are, your colour, a hat, something round your neck and something on your face. */
  function friendMake(){
    var L = friendLookNow();
    function row(label, key, list){
      return [h('p', { class: 'ilab', text: label }), h('div', { class: 'iskins', role: 'group', 'aria-label': label }, list.map(function(x){
        return h('button', { type: 'button', class: 'iskin', id: 'friend-' + key + '-' + (x[0] || 'none'), 'data-act': 'friend-set', 'data-k': key, 'data-v': x[0], 'aria-pressed': String(L[key] === x[0]) }, h('span', { text: x[2] }), h('small', { text: x[1] }));
      }))];
    }
    friendShow(h('div', { class: 'icard', id: 'friend-maker' },
      h('div', { class: 'ihero', 'data-island': 'star' }, h('h2', { text: 'Make your character' }), h('p', { text: FR.name + ', what do you want to be?' }), hear('friend-make-hear', 4, 'Make your character. What do you want to be?')),
      h('div', { class: 'ibody' },
        h('div', { class: 'fme' }, friendDoll()),
        h('p', { class: 'ilab', text: 'I am a…' }),
        h('div', { class: 'iskins', role: 'group', 'aria-label': 'I am a' },
          h('button', { type: 'button', class: 'iskin', id: 'friend-body-harry', 'data-act': 'friend-set', 'data-k': 'body', 'data-v': 'harry', 'aria-pressed': String(!L.skin && L.base === 'harry') }, h('span', { text: '🦌' }), h('small', { text: 'Reindeer' })),
          h('button', { type: 'button', class: 'iskin', id: 'friend-body-effie', 'data-act': 'friend-set', 'data-k': 'body', 'data-v': 'effie', 'aria-pressed': String(!L.skin && L.base === 'effie') }, h('span', { text: '🧚' }), h('small', { text: 'Snow fairy' })),
          ANIMAL_ORDER.map(function(id){ return h('button', { type: 'button', class: 'iskin', id: 'friend-skin-' + id, 'data-act': 'friend-set', 'data-k': 'skin', 'data-v': id, 'aria-pressed': String(L.skin === id) }, h('span', { text: ANIMALS[id].icon }), h('small', { text: ANIMALS[id].name })); })),
        L.skin ? null : [h('p', { class: 'ilab', text: 'My colour' }), h('div', { class: 'iskins', role: 'group', 'aria-label': 'My colour' }, COLS[L.base].map(function(c, i){
          return h('button', { type: 'button', class: 'iskin', id: 'friend-col-' + i, 'data-act': 'friend-set', 'data-k': 'col', 'data-v': String(i), 'aria-pressed': String(L.col === i) }, h('span', { class: 'fsw', style: { background: c[1] } }), h('small', { text: c[0] }));
        }))],
        row('On my head', 'hat', F_HATS),
        L.skin ? null : row('Round my neck', 'neck', F_NECK),
        L.skin ? null : row('On my face', 'face', F_FACE),
        h('div', { class: 'irow' }, h('button', { class: 'ibig', type: 'button', id: 'friend-done', 'data-act': 'friend-home', text: '✅ Done' })))));
  }
  var FRIEND_ACTS = {
    'friend-is': function(b){ var id = b.getAttribute('data-v'); if (!FRIENDS[id]) return; unlockAudio(); ageCheck(id, function(ok){ if (ok) FRIEND_ACTS.friendIn(id); }); },
    friendIn: function(id){ setFriend(id); savePrefs(); if (V.fLook && V.fLook.mine === id) friendHome(); else { V.fLook = { mine: id, base: FR.band, col: Math.floor(Math.random() * 4) }; savePrefs(); friendMake(); } },
    'friend-who': function(){ friendWho(); },
    'friend-home': function(){ friendHome(); },
    'friend-make': function(){ if (FR) friendMake(); },
    'friend-play': function(){ if (FR){ unlockAudio(); isleOpen(); } },
    'friend-set': function(b){
      var k = b.getAttribute('data-k'), v = b.getAttribute('data-v') || '', L = Object.assign({}, V.fLook || {});
      if (!FR) return;
      if (k === 'body' && (v === 'harry' || v === 'effie')){ L.base = v; L.skin = ''; L.col = 0; }
      else if (k === 'skin' && ANIMALS[v]) L.skin = v;
      else if (k === 'col' && isNum(+v)) L.col = +v;
      else if ((k === 'hat' && F_HATS.some(function(x){ return x[0] === v; })) || (k === 'neck' && F_NECK.some(function(x){ return x[0] === v; })) || (k === 'face' && F_FACE.some(function(x){ return x[0] === v; }))) L[k] = v;
      else return;
      L.mine = FR.id; V.fLook = L; savePrefs(); friendMake();
    }
  };
  /* Starting on a friend's iPad: the family code only opens the live room; nothing of the chart is fetched. */
  /* The link's own key (…/friends/#play-…): kept on the iPad, checked with the database each time. It runs out every couple of weeks,
     and when a new link is made the old one stops working at once. The family code is never on this page. */
  var FTOK = 'prizecharts.friend.token';
  var FPLAY = { state: 'checking', expires: '' };
  function friendCheck(){
    var m = /#play-([A-Za-z0-9_-]{16,64})/.exec(String(location.hash || '')), tok;
    if (m){ lsSet(FTOK, m[1]); }
    tok = lsGet(FTOK);
    if (!API || typeof tok !== 'string' || !tok){ FPLAY.state = 'nolink'; return; }
    FPLAY.state = 'checking';
    netCall('play_open', { p_token: tok }).then(function(r){
      if (r && r.ok && typeof r.room === 'string'){ NET.room = r.room; lobbyOpen(); FPLAY.state = 'ok'; FPLAY.expires = String(r.expires || ''); }
      else { NET.room = ''; FPLAY.state = r && r.error === 'expired' ? 'expired' : 'nolink'; }
      if (!IS) friendHome();
    }, function(){ FPLAY.state = 'offline'; if (!IS) friendHome(); });
  }
  function friendNote(){
    if (FPLAY.state === 'ok') return null;
    var t = FPLAY.state === 'checking' ? 'Looking for your friends…' : FPLAY.state === 'offline' ? 'No internet. You can play on your own until it comes back.' :
      FPLAY.state === 'expired' ? 'This link has run out. Ask for a new one to play with Harry and Effie. You can still play on your own.' : 'This link doesn’t work any more. Ask for a new one to play with Harry and Effie. You can still play on your own.';
    return h('p', { class: 'warn', id: 'friend-link-note', role: 'status', text: t });
  }
  function friendStart(){
    var p = lsGet(PREFS) || {};
    NET.code = ''; NET.room = '';
    STATE = netState({ rev: 0, pin: false, settings: {}, entries: [] });
    V.writer = false; V.view = 'kid';
    if (p.sound === false) V.sound = false;
    if (typeof p.isleLast === 'string') V.isleLast = p.isleLast;
    if (p.fLook && typeof p.fLook === 'object' && !Array.isArray(p.fLook)) V.fLook = p.fLook;
    ['coins', 'xp'].forEach(function(f){ if (p[f] && typeof p[f] === 'object'){ V[f] = {}; ['harry', 'effie'].forEach(function(k){ if (isNum(p[f][k]) && p[f][k] >= 0) V[f][k] = Math.min(1e6, Math.floor(p[f][k])); }); } });
    if (p.missions && typeof p.missions === 'object' && !Array.isArray(p.missions)) V.missions = p.missions;
    if (p.isleLv && typeof p.isleLv === 'object') Object.keys(p.isleLv).forEach(function(k){ if (/^(harry|effie)\|(ice|jungle|volcano)$/.test(k) && isNum(p.isleLv[k])) V.isleLv[k] = Math.max(1, Math.min(9, Math.round(p.isleLv[k]))); });
    if (p.worlds && typeof p.worlds === 'object' && !Array.isArray(p.worlds)) V.worlds = { spain: p.worlds.spain === true };
    if (p.stats && typeof p.stats === 'object' && !Array.isArray(p.stats)) V.stats = p.stats;
    prefsGame(p);      /* their hero, their zoo and the things they've bought */
    setFriend(p.fid);
    document.body.classList.add('friendmode');
    Object.keys(FRIEND_ACTS).forEach(function(k){ ACTS[k] = FRIEND_ACTS[k]; });
    bind();
    friendCheck();
    friendHome();
    if (API) offlineStart('friends/');
    try { if (window.speechSynthesis) window.speechSynthesis.getVoices(); } catch (e) {}
  }
