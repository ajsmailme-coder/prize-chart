  /* ================= Star Sprint, the practice game on this page ================= */
  var B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var SKILL_BITS = ['c10', 'c5', 'c2', 'dbl', 'hlf', 'shr', 'grp', 'bond'];
  var OPS = ['times', 'divide', 'both'];
  function bin(n, w){ var s = (n >>> 0).toString(2); while (s.length < w) s = '0' + s; return s.slice(-w); }
  function codeCheck(bits){ return parseInt(hash('sprint|' + bits), 36) % 512; }
  /* What a finished game was: which tables or skills, how many questions, how many right first time. */
  function gameDetail(g){
    var d = { kid: g.kid, right: g.right, fast: !!g.fast }, i;
    if (g.kid === 'harry'){
      d.tables = [];
      for (i = 0; i < 11; i++) if (g.mask & (1 << i)) d.tables.push(i + 2);
      d.questions = [10, 20, 30][g.qsel]; d.op = OPS[g.op];
      if (!d.tables.length || !d.questions || !d.op) return null;
    } else if (g.kid === 'effie'){
      d.skills = [];
      for (i = 0; i < 8; i++) if (g.mask & (1 << i)) d.skills.push(SKILL_BITS[i]);
      d.questions = [5, 10][g.qsel];
      if (!d.skills.length || !d.questions || g.mask >= 256 || g.op !== 0 || g.fast) return null;
    } else return null;
    if (!(g.right >= 0) || g.right > d.questions || !(g.day >= 1) || g.day > 31) return null;
    return d;
  }
  /* The 8-character code a child shows a grown-up. It carries the whole result and a check, so a typo is caught. */
  function encodeGame(g){
    var bits = bin(g.kid === 'effie' ? 1 : 0, 1) + bin(g.mask, 11) + bin(g.op, 2) + bin(g.qsel, 2) + bin(g.right, 5) + bin(g.fast ? 1 : 0, 1) + bin(g.day, 5) + bin(g.nonce, 4), out = '', i;
    bits += bin(codeCheck(bits), 9);
    for (i = 0; i < 40; i += 5) out += B32.charAt(parseInt(bits.slice(i, i + 5), 2));
    return out;
  }
  function decodeGame(text){
    var s = String(text == null ? '' : text).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0'), bits = '', i, v, g;
    if (s.length !== 8) return null;
    for (i = 0; i < 8; i++){ v = B32.indexOf(s.charAt(i)); if (v < 0) return null; bits += bin(v, 5); }
    if (codeCheck(bits.slice(0, 31)) !== parseInt(bits.slice(31), 2)) return null;
    g = { code: s, kid: bits.charAt(0) === '1' ? 'effie' : 'harry', mask: parseInt(bits.slice(1, 12), 2), op: parseInt(bits.slice(12, 14), 2), qsel: parseInt(bits.slice(14, 16), 2), right: parseInt(bits.slice(16, 21), 2), fast: bits.charAt(21) === '1', day: parseInt(bits.slice(22, 27), 2), nonce: parseInt(bits.slice(27, 31), 2) };
    return gameDetail(g) ? g : null;
  }
  function gameScore(d, strong){
    var p, parts;
    if (d.kid === 'harry'){
      p = d.questions / 10; parts = [[d.questions + ' questions', String(p)]];
      if (d.op !== 'times'){ p = p * 2; parts.push(['Division too, so double it', '× 2']); }
      if (d.tables.some(function(t){ return strong.indexOf(t) < 0; })){ p += 2; parts.push(['A table still being learned', '+ 2']); }
    } else {
      p = d.questions / 5; parts = [[d.questions + ' questions', String(p)]];
      if (d.skills.indexOf('hlf') >= 0 || d.skills.indexOf('shr') >= 0){ p = p * 2; parts.push(['Halves or sharing in it, so double it', '× 2']); }
    }
    if (d.right === d.questions){ p += 1; parts.push(['Every one right first time', '+ 1']); }
    return { points: p, parts: parts };
  }
  function resolveDay(dom, todayKey){
    var i, k;
    for (i = 0; i < 8; i++){ k = addDays(todayKey, -i); if (parseDay(k).getDate() === dom) return k; }
    return null;
  }
  /* Turns a code into a diary entry. Only the first 3 games a day win points; later ones still count for stickers. */
  function gameEntryFields(g, state, todayKey){
    var d = g ? gameDetail(g) : null, day, sc, played, f;
    if (!d) return { why: 'bad' };
    day = resolveDay(g.day, todayKey);
    if (!day) return { why: 'old' };
    if ((state.log || []).some(function(e){ return e.code === g.code; })) return { why: 'used' };
    sc = gameScore(d, state.harry.strong);
    played = (state.log || []).filter(function(e){ return e.kid === d.kid && e.kind === 'game' && e.day === day; }).length;
    f = { kind: 'game', points: played >= 3 ? 0 : sc.points, questions: d.questions, right: d.right };
    if (d.kid === 'harry'){ f.tables = d.tables; f.op = d.op; if (d.fast) f.fast = true; } else f.skills = d.skills;
    f.code = g.code;
    return { ok: true, kid: d.kid, day: day, fields: f, score: sc, capped: played >= 3, detail: d };
  }
  /* Every fact from the chosen tables once before any comes round again. */
  function harryGame(opts, rnd){
    rnd = rnd || Math.random;
    var pool = [], out = [], bag = [], i = 0, f, b, q;
    opts.tables.forEach(function(t){
      for (b = 1; b <= 12; b++){ if (opts.op !== 'divide') pool.push(['m', t, b]); if (opts.op !== 'times') pool.push(['d', t, b]); }
    });
    while (out.length < opts.questions && pool.length){
      if (i >= bag.length){ bag = shuffle(pool.slice(), rnd); i = 0; }
      f = bag[i++];
      q = f[0] === 'm' ? timesQ(f[1], f[2], rnd) : divQ(f[1], f[2]);
      if (out.length && out[out.length - 1].id === q.id && pool.length > 1) continue;
      out.push(q);
    }
    return out;
  }
  function effieGame(opts, rnd){
    rnd = rnd || Math.random;
    var skills = (opts.skills && opts.skills.length) ? opts.skills.slice() : SKILL_BITS.slice(), out = [], used = {}, order = [], q, tries;
    while (out.length < opts.questions){
      if (!order.length) order = shuffle(skills.slice(), rnd);
      for (tries = 0, q = null; tries < 8; tries++){ q = effieQ(order[0], rnd); if (!used[q.id]) break; }
      order.shift();
      used[q.id] = 1;
      out.push(q);
    }
    return out;
  }
  /* Stickers are worked out from the diary, so they show on every device and cannot be lost. */
  function stickersFor(kid, entries){
    var games = 0, perfect = 0, divs = 0, big = 0, fast = 0, qs = 0, week = 0, ace = 0, tabs = {}, cnt = {}, dbl = 0, shr = 0, nt, nc;
    entries.forEach(function(e){
      var hasDiv = false, sk = e.skills || [];
      if (e.kind === 'game'){
        games++; qs += e.questions || 0;
        if (e.questions && e.right === e.questions) perfect++;
        if (e.fast) fast++;
        if (kid === 'harry'){ if (e.questions >= 30) big++; (e.tables || []).forEach(function(t){ tabs[t] = 1; }); hasDiv = e.op !== 'times'; }
        else {
          if (e.questions >= 10) big++;
          sk.forEach(function(s){ cnt[s] = 1; });
          if (sk.indexOf('dbl') >= 0) dbl++;
          if (sk.indexOf('hlf') >= 0 || sk.indexOf('shr') >= 0) shr++;
        }
      } else if (e.kind === 'ttrs' && e.game === 'jamming'){
        qs += e.questions || 0;
        if (e.questions >= 30) big++;
        (e.tables || []).forEach(function(t){ tabs[t] = 1; });
        hasDiv = e.op !== 'times';
      } else if (e.kind === 'skill'){
        cnt[e.skill] = 1;
        if (e.skill === 'dbl') dbl++;
        if (e.skill === 'hlf' || e.skill === 'shr') shr++;
      } else if (e.kind === 'quick'){
        qs += e.outOf || 0;
        if (e.outOf && e.right === e.outOf) ace++;
      } else if (e.kind === 'week') week++;
      if (hasDiv) divs++;
    });
    nt = Object.keys(tabs).filter(function(t){ return +t >= 2 && +t <= 12; }).length;
    nc = (cnt.c10 ? 1 : 0) + (cnt.c5 ? 1 : 0) + (cnt.c2 ? 1 : 0);
    function st(id, icon, name, hint, n, of){ return { id: id, icon: icon, name: name, hint: hint, n: Math.min(n, of), of: of, got: n >= of }; }
    if (kid === 'harry') return [
      st('first', '🚀', 'Blast off', 'Play your first Star Sprint game', games, 1),
      st('div5', '➗', 'Divider', 'Do 5 practices with division in', divs, 5),
      st('div20', '👑', 'Division boss', 'Do 20 practices with division in', divs, 20),
      st('six', '🧭', 'Explorer', 'Practise 6 different tables', nt, 6),
      st('all', '🌍', 'All eleven', 'Practise every table from 2 to 12', nt, 11),
      st('perfect', '🎯', 'Perfect round', 'Get every answer right first time in a game', perfect, 1),
      st('hat', '🎩', 'Hat-trick', 'Play 3 perfect rounds', perfect, 3),
      st('big', '💪', 'Big thirty', 'Finish 30 questions in one go', big, 1),
      st('fast', '⚡', 'Lightning', 'Finish 20 questions at 4 seconds each or faster', fast, 1),
      st('q100', '💯', '100 club', 'Answer 100 questions', qs, 100),
      st('q500', '🏆', '500 club', 'Answer 500 questions', qs, 500),
      st('week', '📅', 'Four-day week', 'Practise on 4 different days in one week', week, 1),
      st('ace', '🔥', 'Quick-fire ace', 'Get 5 out of 5 in quick-fire', ace, 1)];
    return [
      st('first', '🚀', 'Blast off', 'Play your first Star Sprint game', games, 1),
      st('count', '🔢', 'Counter', 'Practise counting in 2s, 5s and 10s', nc, 3),
      st('dbl5', '🧦', 'Doubler', 'Do 5 practices with doubles in', dbl, 5),
      st('shr5', '🍬', 'Fair sharer', 'Do 5 practices with halves or sharing in', shr, 5),
      st('perfect', '🎯', 'Perfect round', 'Get every answer right first time in a game', perfect, 1),
      st('hat', '🎩', 'Hat-trick', 'Play 3 perfect rounds', perfect, 3),
      st('big', '💪', 'Big ten', 'Finish 10 questions in one go', big, 1),
      st('q50', '⭐', '50 club', 'Answer 50 questions', qs, 50),
      st('q200', '🏆', '200 club', 'Answer 200 questions', qs, 200),
      st('week', '📅', 'Four-day week', 'Practise on 4 different days in one week', week, 1),
      st('ace', '🔥', 'Quick-fire ace', 'Get 5 out of 5 in quick-fire', ace, 1)];
  }

