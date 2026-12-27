  /* ================= the app version: the chart lives in a small database instead of inside this page ================= */
  /* When the page is served as the family's own app, window.CHART_API says where the database is. Every device opens the chart
     with the family code. Finished games save themselves from any iPad; grown-up changes go up with the PIN, which the database
     checks, not this page. With no CHART_API none of this runs, and the chart is saved inside the page itself as before. */
  var API = (window.CHART_API && typeof window.CHART_API.url === 'string' && window.CHART_API.url) ? window.CHART_API : null;
  var NET = { code: '', rev: 0, pin: '', pinSet: false, queue: [], polling: false, last: 0, down: false, timer: 0 };
  var CODEK = 'prizecharts.code', CACHEK = 'prizecharts.cache', QUEUEK = 'prizecharts.queue';
  function netCall(fn, body){
    return new Promise(function(res, rej){
      var done = false, key = String(API.key || ''), head = { 'Content-Type': 'application/json', apikey: key }, timer;
      if (key.indexOf('eyJ') === 0) head.Authorization = 'Bearer ' + key;               /* the older kind of key goes in both places */
      timer = setTimeout(function(){ if (!done){ done = true; rej({ net: true }); } }, 15000);
      window.fetch(String(API.url).replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers: head, body: JSON.stringify(body) })
        .then(function(r){ return r.json().then(function(j){ return { status: r.status, body: j }; }); })
        .then(function(o){
          if (done) return;
          done = true; clearTimeout(timer);
          if (o.status >= 200 && o.status < 300 && o.body && typeof o.body === 'object') res(o.body); else rej({ net: true, status: o.status });
        }, function(){ if (!done){ done = true; clearTimeout(timer); rej({ net: true }); } });
    });
  }
  /* The database's answer, turned into the same shape the page has always kept its chart in. */
  function netState(r){
    var s = (r && r.settings) || {}, at = 0;
    (r.entries || []).forEach(function(e){ if (e && isNum(e.at) && e.at > at) at = e.at; });
    return parseState(JSON.stringify({ v: 1, at: at, pin: { salt: '', hash: r.pin ? 'set' : '' }, harry: s.harry || {}, effie: s.effie || {}, prizes: s.prizes || [], clubs: s.clubs || [], log: r.entries || [] }));
  }
  /* Lines still waiting to go up show on this device straight away. */
  function netReplay(){ NET.queue.forEach(function(op){ if (op && op.t === 'add' && op.e && !STATE.log.some(function(e){ return e.id === op.e.id; })) STATE.log.push(op.e); }); }
  function netTake(r){
    NET.rev = +r.rev || 0; NET.pinSet = !!r.pin; NET.last = Date.now(); NET.down = false;
    if (typeof r.room === 'string'){ NET.room = r.room; setTimeout(lobbyOpen, 0); } NET.play = r.play && typeof r.play === 'object' ? r.play : null;
    lsSet(CACHEK, { rev: NET.rev, pin: NET.pinSet, settings: r.settings, entries: r.entries, room: NET.room || '', play: NET.play });
    STATE = netState(r);
    NET.cheers = Array.isArray(r.settings.cheers) ? r.settings.cheers : [];
    netReplay();
    tidyWaiting();
    setTimeout(cheerCheck, 1200);
  }
  /* What changed between two charts, as steps for the database: lines added, changed or taken out, and settings. */
  function netDiff(a, b){
    var ops = [], old = {}, now = {};
    a.log.forEach(function(e){ old[e.id] = JSON.stringify(e); });
    b.log.forEach(function(e){ now[e.id] = 1; if (old[e.id] == null) ops.push({ t: 'add', e: e }); else if (old[e.id] !== JSON.stringify(e)) ops.push({ t: 'put', e: e }); });
    a.log.forEach(function(e){ if (!now[e.id]) ops.push({ t: 'del', id: e.id }); });
    ['prizes', 'clubs', 'harry', 'effie'].forEach(function(k){ if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) ops.push({ t: 'set', k: k, v: b[k] }); });
    return ops;
  }
  /* A finished game, or a request that waits for a grown-up (a check-in after a class, or something else the child did), needs no PIN. Everything else does. */
  function netFree(ops){ return ops.every(function(o){ return o.t === 'add' && o.e && isNum(o.e.points) && ((o.e.kind === 'game' && o.e.points >= 0 && o.e.points <= 8) || (o.e.wait === true && o.e.points >= 0 && o.e.points <= 10)); }); }
  /* After a change has gone up, or has not: the chart is drawn again, and so is the grown-up's list if it is open. */
  function netAfter(){ render(); if (G && G.view === 'approve') renderSheet(); }
  function netSave(mutate, text){
    var next, ops, free;
    if (V.busy || BAD || !NET.code) return false;
    next = clone(STATE);
    mutate(next);
    ops = netDiff(STATE, next);
    if (!ops.length){ toast(text || 'Saved.'); return true; }
    if (ops.length > 60){ toast('That is too much to save in one go.'); return false; }
    free = netFree(ops);
    if (!free && !NET.pin){ V.unlockedUntil = 0; render(); toast('Type the grown-up PIN first, then do that again.'); return false; }
    V.busy = true;
    touch(); render();
    toast('Saving…', 20000);
    netCall('chart_apply', { p_code: NET.code, p_ops: ops, p_pin: free ? null : NET.pin }).then(function(r){
      V.busy = false;
      if (r && r.ok && r.settings){ netTake(r); netAfter(); toast(text || 'Saved.'); return; }
      if (r && (r.error === 'need_pin' || r.error === 'bad_pin')){ NET.pin = ''; V.unlockedUntil = 0; toast('Type the grown-up PIN again, then do that again.', 6000); }
      else if (r && r.error === 'pin_locked'){ NET.pin = ''; V.unlockedUntil = 0; toast('Too many wrong PINs. Wait 5 minutes, then try again.', 7000); }
      else if (r && r.error === 'too_many') toast('That is a lot for one day! Ask a grown-up to have a look.', 7000);
      else if (r && r.error === 'bad_code'){ netLeave(); return; }
      else toast('That didn’t save. Try again.');
      netAfter();
    }, function(){
      V.busy = false;
      if (free){                                              /* no internet: keep the game on this iPad and send it later */
        NET.queue = NET.queue.concat(ops).slice(-60); lsSet(QUEUEK, NET.queue);
        netReplay(); NET.down = true;
        toast('Saved on this iPad. It will go up when the internet is back.', 6000);
      } else toast('That didn’t save. Check the internet and try again.');
      netAfter();
    });
    return true;
  }
  /* Looks for changes made on other devices, and sends anything that was waiting. */
  function netPoll(force){
    var sending = NET.queue.length > 0;
    if (!NET.code || NET.polling || V.busy) return;
    if (!force && (document.hidden || G || S || T || IS || V.party)) return;
    NET.polling = true;
    (sending ? netCall('chart_apply', { p_code: NET.code, p_ops: NET.queue.slice(0, 60), p_pin: null }) : netCall('chart_open', { p_code: NET.code, p_rev: NET.room ? NET.rev : 0 })).then(function(r){
      NET.polling = false;
      if (r && r.error === 'bad_code'){ netLeave(); return; }
      if (sending && r && (r.ok || r.error)){ NET.queue = []; lsSet(QUEUEK, []); if (r.error) toast('Some games from earlier could not be saved.', 6000); }
      if (r && r.ok && r.settings){ netTake(r); render(); }
      else if (r && r.ok){ NET.last = Date.now(); if (NET.down){ NET.down = false; render(); } }
      if (r && r.ok && V.waiting.length) setTimeout(autoBank, 300);        /* games finished while there was no chart to save them to */
    }, function(){ NET.polling = false; if (!NET.down){ NET.down = true; render(); } });
  }
  /* Before the first picture: the family code from a link or from last time, and the chart as this device last saw it. */
  function netBoot(){
    var m = /^#join-([A-Za-z0-9-]{8,80})$/.exec(String(location.hash || '')), c;
    if (m){
      if (lsGet(CODEK) !== m[1]){ lsSet(CACHEK, null); lsSet(QUEUEK, []); }
      lsSet(CODEK, m[1]);
      /* the code stays in the address, so an icon added to the home screen from here opens straight in */
    }
    NET.code = String(lsGet(CODEK) || (API && API.code) || '');      /* the app can carry the family code itself, so nobody has to type it */
    if (NET.code && !lsGet(CODEK)) lsSet(CODEK, NET.code);      /* kept on the iPad, so the code can later come out of the public page and this iPad still opens */
    NET.queue = lsGet(QUEUEK); if (!Array.isArray(NET.queue)) NET.queue = [];
    c = lsGet(CACHEK);
    try {
      if (NET.code && c && typeof c === 'object' && c.settings){ STATE = netState(c); if (typeof c.room === 'string') NET.room = c.room; NET.play = c.play || null; NET.cheers = Array.isArray(c.settings.cheers) ? c.settings.cheers : []; NET.rev = +c.rev || 0; NET.pinSet = !!c.pin; netReplay(); }
      else STATE = netState({ rev: 0, pin: false, settings: {}, entries: [] });
      BAD = false;
    } catch (e) { STATE = parseState('{}'); }
    V.writer = !!NET.code;
  }
  function netStart(){
    if (!NET.code){ openSheet({ view: 'join', f: { join: '' }, msg: '' }); return; }
    netPoll(true);
    if (!NET.timer) offlineStart('');      /* so the app and the game still open with no internet */
    if (!NET.timer){
      NET.timer = setInterval(function(){ netPoll(false); }, 20000);
      document.addEventListener('visibilitychange', function(){ if (!document.hidden) netPoll(false); });
      window.addEventListener('online', function(){ netPoll(true); });
    }
  }
  /* Everything the game needs is brought on to this iPad in the background, once, so it can be played with no internet (Adam, 27 Dec 2026).
     A small note says how far it has got; it sits on the first page, never over the game. */
  var OFF = { ready: false, last: 0, shown: false };
  function offlineStart(page){
    var SW = window.navigator.serviceWorker; if (!SW || OFF.on || !/^https?:$/.test(location.protocol)) return; OFF.on = true;
    function ask(){ if (OFF.ready || window.navigator.onLine === false) return; SW.ready.then(function(r){ if (r.active) r.active.postMessage({ k: 'fill', page: page }); }); }
    SW.addEventListener('message', function(ev){ var d = ev.data; if (!d || d.k !== 'offline') return; OFF.ready = !!d.ready; offlineNote(d.ready ? '✅ Ready to play with no internet' : '📥 Getting ready to play with no internet: ' + Math.floor(d.done / Math.max(1, d.of) * 100) + '%', d.ready); });
    try { SW.register('sw.js').catch(function(){}); if (window.navigator.storage && window.navigator.storage.persist) window.navigator.storage.persist().catch(function(){}); } catch (e) {}
    setTimeout(ask, 4000); setInterval(ask, 25000); window.addEventListener('online', ask);
  }
  function offlineNote(text, done){
    var el = $('off-note'); if (!el){ el = h('p', { id: 'off-note', class: 'offnote', role: 'status' }); document.body.appendChild(el); }
    el.textContent = text; el.hidden = false; clearTimeout(OFF.hide); if (done) OFF.hide = setTimeout(function(){ el.hidden = true; }, 9000);
  }
  /* The family code has stopped working, or a grown-up took this device off the chart. */
  function netLeave(){
    lsSet(CODEK, ''); lsSet(CACHEK, null); lsSet(QUEUEK, []);
    NET.code = ''; NET.pin = ''; NET.rev = 0; NET.queue = []; V.writer = false; V.unlockedUntil = 0; V.busy = false;
    STATE = netState({ rev: 0, pin: false, settings: {}, entries: [] });
    G = null; render();
    openSheet({ view: 'join', f: { join: '' }, msg: 'This device is no longer on a chart. Type the family code to join again.' });
  }
  function netJoin(){
    var code = String((G && G.f && G.f.join) || '').replace(/\s+/g, '').replace(/^.*#join-/, '');
    if (!G || G.view !== 'join' || G.wait) return;
    if (!/^[A-Za-z0-9-]{8,80}$/.test(code)){ G.msg = 'That does not look like a family code. Check it and try again.'; renderSheet(); return; }
    G.wait = true; G.msg = ''; renderSheet();
    netCall('chart_open', { p_code: code, p_rev: 0 }).then(function(r){
      if (!G || G.view !== 'join') return;
      if (r && r.ok && r.settings){
        lsSet(CODEK, code); lsSet(QUEUEK, []); NET.code = code; NET.queue = []; V.writer = true;
        netTake(r);
        G = null; $('wrap').hidden = true; document.body.classList.remove('lock'); $('sheet-body').textContent = '';
        render(); netStart(); toast('You are in! This is your family’s chart.', 5000);
        if (!V.me) setTimeout(function(){ if (!G && !V.me){ ssSet(ASKED, 1); openSheet({ view: 'who' }); } }, 600);
      } else { G.wait = false; G.msg = 'That code is not right. Check it and try again.'; renderSheet(); }
    }, function(){ if (G && G.view === 'join'){ G.wait = false; G.msg = 'No internet. Try again in a moment.'; renderSheet(); } });
  }
  function viewJoin(){
    return [h('div', { class: 'shead' }, h('h2', { id: 'sheet-title', text: 'Join your family’s chart' })),
      h('p', { class: 'sub', id: 'join-how', text: 'Ask a grown-up for the family code and type it here. Or point this iPad’s camera at their QR code.' }),
      G.msg ? h('p', { class: 'warn', id: 'join-msg', role: 'alert', text: G.msg }) : null,
      h('input', { class: 'inp', type: 'text', id: 'join-code', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Family code', placeholder: 'Family code', 'data-bind': 'f.join', value: (G.f && G.f.join) || '' }),
      h('button', { class: 'btn go', type: 'button', id: 'join-go', 'data-act': 'join', text: G.wait ? 'Checking…' : 'Join' })];
  }
  function netLink(){ return location.origin + location.pathname + '#join-' + NET.code; }
  /* For a grown-up: the link that puts another iPad or phone on the chart. */
  function viewFamily(){
    var link = netLink();
    return [head('Add another iPad or phone'),
      h('p', { class: 'sub', text: 'Open this link on the other device. Anyone with the link can see the chart and bank games, so keep it in the family.' }),
      h('input', { class: 'inp', type: 'text', id: 'family-link', readonly: true, 'aria-label': 'Link for another device', value: link }),
      h('div', { class: 'foot' },
        (window.navigator && typeof window.navigator.share === 'function') ? h('button', { class: 'btn go', type: 'button', id: 'family-share', 'data-act': 'family-share', text: 'Send the link' }) : null,
        h('button', { class: 'btn', type: 'button', id: 'family-copy', 'data-act': 'family-copy', text: 'Copy the link' })),
      h('h3', { text: 'This device' }),
      h('p', { class: 'sub', text: 'Take this device off the chart. The chart itself is not changed.' }),
      h('button', { class: 'btn sm', type: 'button', id: 'family-leave', 'data-act': 'family-leave', text: 'Take this device off' })];
  }
  /* The PIN is checked by the database, which locks for five minutes after five wrong tries. */
  function netPin(pin){
    G.wait = true; G.msg = 'Checking…'; renderSheet();
    netCall('chart_pin', { p_code: NET.code, p_pin: pin }).then(function(r){
      if (!G || G.view !== 'pin') return;
      G.wait = false;
      if (r && r.pin === 'ok'){ NET.pin = pin; G.msg = ''; if (!pinOpened()) renderSheet(); return; }
      G.msg = (r && r.pin === 'locked') ? 'Too many wrong tries. Wait 5 minutes, then try again.' : 'That PIN isn’t right. Have another go.';
      renderSheet();
    }, function(){ if (G && G.view === 'pin'){ G.wait = false; G.msg = 'No internet. Try again in a moment.'; renderSheet(); } });
  }
  function netNewPin(pin){
    G.wait = true; G.msg = 'Saving…'; renderSheet();
    netCall('chart_apply', { p_code: NET.code, p_ops: [{ t: 'pin', v: pin }], p_pin: NET.pin || null }).then(function(r){
      if (!G || G.view !== 'pin') return;
      G.wait = false;
      if (r && r.ok && r.settings){
        NET.pin = pin; netTake(r); G.msg = ''; unlock();
        if (G.changing){ closeSheet(); render(); toast('New PIN saved.'); return; }
        if (G.after === 'bank'){ render(); ACTS['add-code'](); return; }
        G.view = G.after || 'add'; G.stage = null; render(); renderSheet();
        return;
      }
      G.stage = 'new'; G.first = ''; G.msg = (r && (r.error === 'need_pin' || r.error === 'bad_pin')) ? 'A PIN is already set. Type that one first.' : 'That did not save. Try again.';
      if (r && (r.error === 'need_pin' || r.error === 'bad_pin')){ NET.pinSet = true; STATE.pin = { salt: '', hash: 'set' }; G.stage = 'enter'; }
      renderSheet();
    }, function(){ if (G && G.view === 'pin'){ G.wait = false; G.stage = 'new'; G.first = ''; G.msg = 'No internet. Try again in a moment.'; renderSheet(); } });
  }

  /* ---------- a live line between the family's devices, for playing Star Island together on two iPads ---------- */
  /* One room for the family, named from the family code so nobody else can find it. Only places on the island and stars are sent: nothing from the chart. */
  /* The room is named from a private key kept in the database (renewed with each friends' link), not from the family code. */
  function liveKey(){ return String(NET.room || ''); }
  var LIVE = { ws: null, topic: '', ref: 0, joined: false, beat: 0, on: null, want: false, retry: 0 };
  function liveRaw(o){ try { if (LIVE.ws && LIVE.ws.readyState === 1) LIVE.ws.send(JSON.stringify(o)); } catch (e) {} }
  function liveSend(event, payload){ LIVE.ref++; liveRaw({ topic: LIVE.topic, event: event, payload: payload, ref: String(LIVE.ref), join_ref: '1' }); }
  function liveCast(name, data){ if (LIVE.joined) liveSend('broadcast', { type: 'broadcast', event: name, payload: data }); }
  function liveOpen(onMsg){
    var base;
    if (!API || !liveKey() || !window.WebSocket) return false;
    LIVE.on = onMsg; LIVE.want = true;
    if (LIVE.ws) return true;
    base = String(API.live || API.url).replace(/\/+$/, '').replace(/^http/, 'ws');
    LIVE.topic = 'realtime:isle-' + hash('isle|a|' + liveKey()) + hash('isle|b|' + liveKey()) + (IS && IS.island && IS.island !== 'star' ? '-' + IS.island : '');      /* each island is its own room */
    try { LIVE.ws = new window.WebSocket(base + '/realtime/v1/websocket?apikey=' + encodeURIComponent(API.key) + '&vsn=1.0.0'); } catch (e) { LIVE.ws = null; return false; }
    LIVE.ws.onopen = function(){
      liveSend('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } });
      clearInterval(LIVE.beat);
      LIVE.beat = setInterval(function(){ liveRaw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++LIVE.ref) }); }, 20000);
    };
    LIVE.ws.onmessage = function(ev){
      var m;
      try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m || m.topic !== LIVE.topic) return;
      if (m.event === 'phx_reply'){ if (m.payload && m.payload.status === 'ok') LIVE.joined = true; }
      else if (m.event === 'broadcast'){ if (m.payload && LIVE.on) LIVE.on(m.payload.event, m.payload.payload || {}); }
      else if (m.event === 'phx_close' || m.event === 'phx_error'){ LIVE.joined = false; try { LIVE.ws.close(); } catch (e2) {} }
    };
    LIVE.ws.onerror = function(){};
    LIVE.ws.onclose = function(){
      clearInterval(LIVE.beat); LIVE.ws = null; LIVE.joined = false;
      if (LIVE.want){ clearTimeout(LIVE.retry); LIVE.retry = setTimeout(function(){ if (LIVE.want) liveOpen(LIVE.on); }, 4000); }
    };
    return true;
  }
  /* ---------- the lobby: who is playing right now, and on which island ----------
     One more room, named from the same private key. While a child is on an island their iPad says "here, on <island>" every few seconds.
     Only names from the fixed list and island names are accepted; anything else is ignored. */
  var LOBBY = { ws: null, topic: '', ref: 0, joined: false, beat: 0, retry: 0, who: {}, key: '' };
  function lobbySend(event, payload){ LOBBY.ref++; try { if (LOBBY.ws && LOBBY.ws.readyState === 1) LOBBY.ws.send(JSON.stringify({ topic: LOBBY.topic, event: event, payload: payload, ref: String(LOBBY.ref), join_ref: '1' })); } catch (e) {} }
  function lobbyOpen(){
    var base;
    if (!API || !liveKey() || !window.WebSocket) return;
    if (LOBBY.ws && LOBBY.key === liveKey()) return;
    if (LOBBY.ws){ try { LOBBY.ws.onclose = null; LOBBY.ws.close(); } catch (e) {} LOBBY.ws = null; }
    LOBBY.key = liveKey(); LOBBY.joined = false; LOBBY.who = {};
    base = String(API.live || API.url).replace(/\/+$/, '').replace(/^http/, 'ws');
    LOBBY.topic = 'realtime:lobby-' + hash('lobby|a|' + LOBBY.key) + hash('lobby|b|' + LOBBY.key);
    try { LOBBY.ws = new window.WebSocket(base + '/realtime/v1/websocket?apikey=' + encodeURIComponent(API.key) + '&vsn=1.0.0'); } catch (e) { LOBBY.ws = null; return; }
    LOBBY.ws.onopen = function(){
      lobbySend('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } });
      clearInterval(LOBBY.beat);
      LOBBY.beat = setInterval(function(){ try { if (LOBBY.ws && LOBBY.ws.readyState === 1) LOBBY.ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++LOBBY.ref) })); } catch (e) {} }, 20000);
    };
    LOBBY.ws.onmessage = function(ev){
      var m, d, now = Date.now();
      try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m || m.topic !== LOBBY.topic) return;
      if (m.event === 'phx_reply'){ if (m.payload && m.payload.status === 'ok') LOBBY.joined = true; return; }
      if (m.event !== 'broadcast' || !m.payload || m.payload.event !== 'here') return;
      d = m.payload.payload || {};
      (Array.isArray(d.ks) ? d.ks.slice(0, 2) : []).forEach(function(k){
        if (typeof k !== 'string' || !bandOf(k)) return;
        if (typeof d.isl === 'string' && ISLANDS[d.isl]) LOBBY.who[k] = { isl: d.isl, t: now }; else delete LOBBY.who[k];
      });
      lobbyChanged();
    };
    LOBBY.ws.onerror = function(){};
    LOBBY.ws.onclose = function(){ clearInterval(LOBBY.beat); LOBBY.ws = null; LOBBY.joined = false; clearTimeout(LOBBY.retry); LOBBY.retry = setTimeout(lobbyOpen, 5000); };
  }
  function lobbyCast(ks, isl){ if (LOBBY.joined) lobbySend('broadcast', { type: 'broadcast', event: 'here', payload: { ks: ks, isl: isl || '' } }); }
  /* Everybody seen in the last 15 seconds, by island. */
  function lobbyNow(){
    var out = {}, now = Date.now();
    Object.keys(LOBBY.who).forEach(function(k){ var w = LOBBY.who[k]; if (now - w.t < 15000){ (out[w.isl] = out[w.isl] || []).push(k); } else delete LOBBY.who[k]; });
    return out;
  }
  function liveClose(){
    LIVE.want = false; LIVE.on = null;
    clearTimeout(LIVE.retry); clearInterval(LIVE.beat);
    if (LIVE.ws){ try { liveSend('phx_leave', {}); LIVE.ws.close(); } catch (e) {} }
    LIVE.ws = null; LIVE.joined = false;
  }
