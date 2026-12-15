  /* ---------- Star Sprint: the practice game screens ---------- */
  var AC = null;
  function beep(ok){
    if (!V.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
      o.type = 'triangle';
      o.frequency.setValueAtTime(ok ? 660 : 220, t);
      if (ok) o.frequency.setValueAtTime(880, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.24 : 0.3));
      o.connect(g); g.connect(AC.destination);
      o.start(t); o.stop(t + 0.34);
    } catch (e) {}
  }
  function fmtCode(c){ return c.slice(0, 4) + '-' + c.slice(4); }
  function fmtSecs(s){ var m = Math.floor(s / 60), r = s % 60; return m ? m + ' min ' + r + ' s' : r + ' seconds'; }
  function skillName(id){ var s = skillById(id); return s ? s.name.toLowerCase() : id; }
  function gameLine(d){
    if (d.kid === 'harry') return d.right + ' out of ' + d.questions + ' on the ' + listAnd(d.tables.map(function(t){ return t + 's'; })) + ', ' + (d.op === 'both' ? '× and ÷' : d.op === 'divide' ? '÷' : '×');
    return d.right + ' out of ' + d.questions + ' on ' + (d.skills.length === 8 ? 'a mix' : listAnd(d.skills.map(skillName)));
  }
  function nextTable(){ var order = [3, 4, 8, 6, 7, 9, 12], s = strongOf(), i; for (i = 0; i < order.length; i++) if (s.indexOf(order[i]) < 0) return order[i]; return 12; }
  function newGame(kid){ return kid === 'harry' ? { step: 'setup', kid: kid, tables: [nextTable()], op: 'both', q: 20 } : { step: 'setup', kid: kid, skills: [], q: 5 }; }
  function banked(code){ return STATE.log.some(function(e){ return e.code === code; }); }
  function waitingFor(kid){ return V.waiting.filter(function(w){ return w.kid === kid && !banked(w.code); }); }
  function tidyWaiting(){
    var cut = Date.now() - 8 * 86400000, n = V.waiting.length;
    V.waiting = V.waiting.filter(function(w){ return w && typeof w.code === 'string' && isNum(w.at) && w.at > cut && !banked(w.code); }).slice(-12);
    if (V.waiting.length !== n) savePrefs();
  }
  function gchoice(name, options, cur, multi){
    return h('div', { class: 'opts', role: 'group' }, options.map(function(o){
      var on = multi ? cur.indexOf(o[0]) >= 0 : cur === o[0];
      return h('button', { class: 'chip', type: 'button', id: 'g-' + name + '-' + o[0], 'data-act': 'gset', 'data-f': name, 'data-v': String(o[0]), 'aria-pressed': String(on) }, o[1], o[2] ? h('small', { text: o[2] }) : null);
    }));
  }
  function viewGame(){ var gm = G.game; return gm.step === 'setup' ? gameSetup(gm) : gm.step === 'play' ? gamePlay(gm) : gameDone(gm); }
  function gameSetup(gm){
    var kid = gm.kid, strong = strongOf(), ok = true, top, body, wait = waitingFor(kid);
    if (kid === 'harry'){
      ok = gm.tables.length > 0;
      top = ok ? gameScore({ kid: kid, tables: gm.tables, op: gm.op, questions: gm.q, right: gm.q }, strong) : null;
      body = [q('Which tables?'), gchoice('tables', TABLES.map(function(t){ return [t, String(t), strong.indexOf(t) < 0 ? '+2' : null]; }), gm.tables, true),
        q('Times, divide or both?'), gchoice('op', [['both', '× and ÷'], ['times', '× only'], ['divide', '÷ only']], gm.op),
        q('How many questions?'), gchoice('q', [[10, '10'], [20, '20'], [30, '30']], gm.q)];
    } else {
      top = gameScore({ kid: kid, skills: gm.skills.length ? gm.skills : SKILL_BITS, questions: gm.q, right: gm.q }, strong);
      body = [q('What shall we practise?'),
        h('div', { class: 'opts', role: 'group' }, [['mix', 'A mix']].concat(SKILL_BITS.map(function(s){ return [s, skillById(s).name]; })).map(function(o){
          var on = o[0] === 'mix' ? !gm.skills.length : gm.skills.indexOf(o[0]) >= 0;
          return h('button', { class: 'chip', type: 'button', id: 'g-skills-' + o[0], 'data-act': 'gset', 'data-f': 'skills', 'data-v': o[0], 'aria-pressed': String(on), text: o[1] });
        })),
        q('How many questions?'), gchoice('q', [[5, '5'], [10, '10']], gm.q)];
    }
    return [head('Star Sprint'), body,
      h('p', { class: 'sub', text: ok ? 'Worth up to ' + pts(top.points) + ' when a grown-up banks it. The first 3 games each day win points.' : 'Pick at least one table.' }),
      h('button', { class: 'btn go big', type: 'button', id: 'game-start', 'data-act': 'game-start', disabled: !ok, text: 'Start' }),
      wait.length ? h('p', { class: 'sub', id: 'game-wait', text: 'Waiting for a grown-up to bank: ' + wait.slice(-3).map(function(w){ return fmtCode(w.code); }).join(', ') + '.' }) : null];
  }
  function picture(pic){
    var out = [], i;
    function dot(on){ return h('i', { class: on ? 'dot' : 'dot o' }); }
    if (!pic) return null;
    if (pic.rows) return h('div', { class: 'pic rows' + (pic.split ? ' split' : ''), 'aria-hidden': 'true' }, pic.rows.map(function(n){ var r = [], j; for (j = 0; j < n; j++) r.push(dot(true)); return h('div', { class: 'prow2' }, r); }));
    if (pic.grid){
      for (i = 0; i < pic.grid[1]; i++) out.push(dot(true));
      return h('div', { class: 'pic grid', 'aria-hidden': 'true', style: { 'grid-template-columns': 'repeat(' + pic.grid[0] + ', 18px)' } }, out);
    }
    for (i = 0; i < 10; i++) out.push(dot(i < pic.frame));
    return h('div', { class: 'pic frame', 'aria-hidden': 'true' }, out);
  }
  function gamePlay(gm){
    var item = gm.fix || gm.queue[0], cur = item.q, done = gm.marks.length, again = !gm.fix && item.tries > 0;
    return [h('div', { class: 'shead' },
        h('h2', { id: 'sheet-title', text: again ? 'Another go at this one' : 'Question ' + Math.min(gm.fix ? done : done + 1, gm.q) + ' of ' + gm.q }),
        h('button', { class: 'x', type: 'button', id: 'game-sound', 'data-act': 'game-sound', 'aria-label': 'Sound', 'aria-pressed': String(!!V.sound) }, icon('say')),
        h('button', { class: 'x', type: 'button', id: 'sheet-x', 'data-act': 'close', 'aria-label': 'Stop the game', text: '×' })),
      h('div', { class: 'prog sm', role: 'img', 'aria-label': done + ' of ' + gm.q + ' answered' }, gm.qs.map(function(x, i){ return h('i', { class: i < done ? (gm.marks[i] ? 'y' : 'n') : '' }); })),
      h('p', { class: 'qbig', id: 'game-q', text: cur.show }),
      picture(cur.pic),
      (gm.kid === 'effie' && canSay()) ? h('div', { class: 'linkrow mid' }, h('button', { class: 'btn sm', type: 'button', id: 'game-say', 'data-act': 'game-say', text: 'Read it out' })) : null,
      gm.fix ? [h('p', { class: 'fixit', id: 'game-fix', role: 'alert', text: 'Not quite. ' + cur.fix + '.' }),
          h('button', { class: 'btn go big', type: 'button', id: 'game-next', 'data-act': 'game-next', text: 'Got it, carry on' })]
        : [h('div', { class: 'ans', id: 'game-ans', 'aria-live': 'polite', text: gm.buf || '?' }),
          h('div', { class: 'keys' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(function(k){
            return h('button', { class: 'key' + (k === 'ok' ? ' ok' : ''), type: 'button', id: 'gk-' + k, 'data-act': 'gkey', 'data-k': k, 'aria-label': k === 'del' ? 'Rub out' : k === 'ok' ? 'Check my answer' : k, text: k === 'del' ? '⌫' : k === 'ok' ? '✓' : k });
          }))]];
  }
  function gameDone(gm){
    var kid = gm.kid, t = today(), info = gameEntryFields(decodeGame(gm.code), STATE, t), entries = entriesFor(STATE, kid), fresh = [], before, after, est = 0, others;
    if (info.ok){
      others = waitingFor(kid).filter(function(w){ return w.code !== gm.code && dayKey(new Date(w.at)) === t; }).length;
      est = (info.capped || STATE.log.filter(function(e){ return e.kid === kid && e.kind === 'game' && e.day === t; }).length + others >= 3) ? 0 : info.score.points;
      before = stickersFor(kid, entries);
      after = stickersFor(kid, entries.concat([Object.assign({ id: 'now', kid: kid, at: Date.now(), day: t }, info.fields)]));
      after.forEach(function(s, i){ if (s.got && !before[i].got) fresh.push(s); });
    }
    return [head(gm.right === gm.q ? 'Perfect round!' : 'Finished!'),
      h('p', { class: 'qbig', id: 'game-score', text: gm.right + ' out of ' + gm.q }),
      h('p', { class: 'sub', text: 'right first time, in ' + fmtSecs(gm.secs) + '.' }),
      fresh.length ? h('p', { class: 'newst', id: 'game-new', text: 'New sticker' + (fresh.length > 1 ? 's' : '') + ': ' + fresh.map(function(s){ return s.icon + ' ' + s.name; }).join(', ') }) : null,
      h('div', { class: 'codebox' },
        h('p', { text: est ? 'This game is worth ' + pts(est) + '. Show a grown-up this code to bank it.' : 'Three games have already counted today, so this one wins stickers but no points. Show a grown-up this code to bank it.' }),
        h('p', { class: 'codebig', id: 'game-code', text: fmtCode(gm.code) })),
      (V.writer && !V.busy && info.ok) ? h('button', { class: 'btn gold big', type: 'button', id: 'game-bank', 'data-act': 'game-bank', text: 'Bank it now' }) : null,
      h('div', { class: 'two' },
        h('button', { class: 'btn big', type: 'button', id: 'game-done', 'data-act': 'close', text: 'Finish' }),
        h('button', { class: 'btn go big', type: 'button', id: 'game-again', 'data-act': 'game-again', text: 'Play again' }))];
  }
  function speakQ(){ var gm = G && G.game; if (gm && gm.step === 'play' && gm.kid === 'effie' && V.sound && canSay() && gm.queue[0]) say(gm.queue[0].q.say); }
  function gameStart(){
    var gm = G.game;
    if (gm.kid === 'harry' && !gm.tables.length) return;
    gm.qs = gm.kid === 'harry' ? harryGame({ tables: gm.tables, op: gm.op, questions: gm.q }) : effieGame({ skills: gm.skills, questions: gm.q });
    gm.queue = gm.qs.map(function(x){ return { q: x, tries: 0 }; });
    gm.marks = []; gm.right = 0; gm.buf = ''; gm.fix = null; gm.t0 = Date.now(); gm.step = 'play';
    renderSheet();
    $('sheet').scrollTop = 0;
    speakQ();
  }
  function gameFinish(){
    var gm = G.game, g = { kid: gm.kid, right: gm.right, day: new Date().getDate(), nonce: Math.floor(Math.random() * 16), op: 0, fast: false };
    gm.secs = Math.max(1, Math.round((Date.now() - gm.t0) / 1000));
    if (gm.kid === 'harry'){
      g.mask = gm.tables.reduce(function(m, t){ return m | (1 << (t - 2)); }, 0);
      g.op = OPS.indexOf(gm.op); g.qsel = [10, 20, 30].indexOf(gm.q);
      g.fast = gm.q >= 20 && gm.secs / gm.q <= 4 && gm.right >= gm.q - 2;
    } else {
      g.mask = (gm.skills.length ? gm.skills : SKILL_BITS).reduce(function(m, s){ return m | (1 << SKILL_BITS.indexOf(s)); }, 0);
      g.qsel = [5, 10].indexOf(gm.q);
    }
    gm.code = encodeGame(g);
    gm.step = 'done';
    V.waiting.push({ code: gm.code, kid: gm.kid, at: Date.now() });
    V.waiting = V.waiting.slice(-12);
    savePrefs();
    renderSheet();
    $('sheet').scrollTop = 0;
  }
  function gameCheck(){
    var gm = G.game, item = gm.queue[0];
    if (!item || !gm.buf) return;
    if (+gm.buf === item.q.num){
      if (!item.tries){ gm.right++; gm.marks.push(true); }
      gm.queue.shift(); gm.buf = '';
      beep(true);
      if (!gm.queue.length){ gameFinish(); return; }
      renderSheet(); speakQ();
    } else {
      if (!item.tries) gm.marks.push(false);
      gm.fix = item; gm.buf = '';
      beep(false);
      renderSheet();
    }
  }
  function gameNext(){
    var gm = G.game, item = gm.fix;
    if (!item) return;
    gm.fix = null; gm.queue.shift();
    if (!item.tries){ item.tries = 1; gm.queue.push(item); }
    if (!gm.queue.length){ gameFinish(); return; }
    renderSheet(); speakQ();
  }
  function gameKey(k){
    var gm = G && G.game, a;
    if (!gm || gm.step !== 'play') return;
    if (gm.fix){ if (k === 'ok') gameNext(); return; }
    if (k === 'ok'){ gameCheck(); return; }
    if (k === 'del') gm.buf = gm.buf.slice(0, -1); else if (gm.buf.length < 3) gm.buf += k;
    a = $('game-ans');
    if (a) a.textContent = gm.buf || '?';
  }
  /* ---------- banking a game with its code ---------- */
  function codeInfo(){
    var g = decodeGame(G.f.code);
    return g ? gameEntryFields(g, STATE, today()) : { why: String(G.f.code || '').replace(/[^0-9a-zA-Z]/g, '').length >= 8 ? 'bad' : 'short' };
  }
  function codeSummary(){
    var c = codeInfo();
    if (c.why === 'short') return h('p', { class: 'sub', text: 'The code has 8 letters and numbers. Capitals or small letters both work.' });
    if (c.why === 'bad') return h('p', { class: 'warn', role: 'alert', text: 'That code doesn’t look right. Check it against the screen.' });
    if (c.why === 'old') return h('p', { class: 'warn', role: 'alert', text: 'That code is more than a week old, so it can’t be banked.' });
    if (c.why === 'used') return h('p', { class: 'warn', role: 'alert', text: 'That game has been banked already.' });
    return [h('p', { id: 'code-what', text: KIDS[c.kid].name + ': ' + gameLine(c.detail) + '.' }),
      sumBox(c.capped ? { points: 0, parts: [['3 games had already counted that day. This one still counts for stickers', '0']] } : c.score)];
  }
  function formCode(){
    var c = codeInfo();
    return [q('Type the code from the end of the game'),
      h('input', { class: 'inp code', type: 'text', id: 'code-in', maxlength: '9', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'XXXX-XXXX', 'aria-label': 'Game code', 'data-bind': 'f.code', value: G.f.code || '' }),
      h('div', { class: 'form', id: 'code-out' }, codeSummary()),
      h('button', { class: 'btn go big', type: 'button', id: 'add-go', 'data-act': 'add-code', disabled: !c.ok, text: c.ok ? 'Add ' + pts(c.fields.points) : 'Add points' })];
  }
  function patchCode(){
    var out = $('code-out'), go = $('add-go'), c = codeInfo();
    if (out){ out.textContent = ''; add(out, codeSummary()); }
    if (go){
      if (c.ok) go.removeAttribute('disabled'); else go.setAttribute('disabled', '');
      go.textContent = c.ok ? 'Add ' + pts(c.fields.points) : 'Add points';
    }
  }
  function paintStickers(D){
    var list = stickersFor(D.kid, D.entries), got = list.filter(function(s){ return s.got; }).length;
    $('stick-cap').textContent = got + ' of ' + list.length + ' won. Play Star Sprint and keep practising to win the rest.';
    paint($('badges'), D.kid + '|' + list.map(function(s){ return s.n; }).join(','), function(){
      return list.map(function(s){
        return h('button', { class: 'badge', type: 'button', id: 'bd-' + s.id, 'data-act': 'badge', 'data-id': s.id, 'data-got': s.got ? '1' : '0' },
          h('span', { class: 'disc', text: s.icon }), h('span', { class: 'bn', text: s.name }),
          s.got ? null : h('span', { class: 'bp', text: s.of > 1 ? s.n + ' of ' + s.of : 'Not yet' }));
      });
    });
  }

