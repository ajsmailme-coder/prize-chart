    play: function(){ openSheet({ view: 'game', game: newGame(V.kid) }); },
    gset: function(b){
      var gm = G.game, f = b.getAttribute('data-f'), v = b.getAttribute('data-v'), i;
      if (f === 'tables'){ v = +v; i = gm.tables.indexOf(v); if (i >= 0) gm.tables.splice(i, 1); else gm.tables.push(v); gm.tables.sort(function(a, c){ return a - c; }); }
      else if (f === 'skills'){
        if (v === 'mix') gm.skills = [];
        else { i = gm.skills.indexOf(v); if (i >= 0) gm.skills.splice(i, 1); else gm.skills.push(v); if (gm.skills.length === 8) gm.skills = []; }
      }
      else if (f === 'q') gm.q = +v;
      else gm[f] = v;
      renderSheet();
    },
    'game-start': function(){ gameStart(); },
    gkey: function(b){ gameKey(b.getAttribute('data-k')); },
    'game-next': function(){ gameNext(); },
    'game-say': function(){ var gm = G.game, it = gm && (gm.fix || gm.queue[0]); if (it) say(it.q.say); },
    'game-sound': function(){ V.sound = !V.sound; savePrefs(); renderSheet(); },
    'game-again': function(){
      var old = G.game, gm = newGame(old.kid);
      if (old.kid === 'harry'){ gm.tables = old.tables.slice(); gm.op = old.op; } else gm.skills = old.skills.slice();
      gm.q = old.q;
      G.game = gm;
      renderSheet();
      $('sheet').scrollTop = 0;
    },
    'game-bank': function(){
      if (!V.writer || V.busy) return;
      G.f.code = G.game.code;
      if (!isUnlocked()){ G.view = 'pin'; G.stage = null; G.after = 'bank'; G.buf = ''; G.msg = ''; renderSheet(); return; }
      ACTS['add-code']();
    },
    'add-code': function(){
      var c = codeInfo();
      if (!c.ok) return;
      if (c.kid !== V.kid) setKid(c.kid);
      commit(c.kid, c.fields, 0, null, c.capped ? 'Banked for stickers. No points, because 3 games had already counted that day.' : null, c.day);
    },
    badge: function(b){ openSheet({ view: 'card', card: { type: 'badge', id: b.getAttribute('data-id') } }); },
