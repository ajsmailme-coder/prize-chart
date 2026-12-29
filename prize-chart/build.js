// Assembles index.html from src/. Usage: node build.js [state.json]
// The page rebuilds itself with the same compose() function when points are saved,
// so the file written here is exactly what the page would publish for the same state.
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const src = (f) => fs.readFileSync(path.join(dir, 'src', f), 'utf8');
const lit = (s) => JSON.stringify(s.trim()).replace(/</g, '\\u003c').split(String.fromCharCode(8232)).join('\\u2028').split(String.fromCharCode(8233)).join('\\u2029');

let app = src('app.js').trim();
app = app
  .replace('__HEAD__', () => lit(src('head.html')))
  .replace('__CSS__', () => lit(src('shared.css')))
  .replace('__BODY__', () => lit(src('body.html')))
  .replace('  /*__ISLE_LOGIC__*/', () => src('world_logic.js').replace(/\n$/, '').replace('  /*__SPAIN_LOGIC__*/', () => src('world_spain_logic.js').replace(/\n$/, '')))
  .replace('  /*__ISLE_UI__*/', () => src('world_ui.js').replace(/\n$/, '').replace('  /*__ADV_UI__*/', () => src('world_adv_ui.js').replace(/\n$/, '')).replace('  /*__ADV2_UI__*/', () => src('world_adv_pics.js') + src('world_adv2_ui.js') + src('world_adv3_ui.js').replace(/\n$/, '')).replace('  /*__SPAIN_UI__*/', () => src('world_spain_ui.js').replace(/\n$/, '')).replace('  /*__TEXAS_UI__*/', () => src('world_texas_ui.js').replace(/\n$/, '')).replace('  /*__HD_UI__*/', () => src('world_hd.js').replace(/\n$/, '')).replace('  /*__FRIEND_UI__*/', () => src('world_friend_ui.js').replace(/\n$/, '')).replace('  /*__ROOMS_UI__*/', () => src('world_rooms_ui.js').replace(/\n$/, '')).replace('  /*__BOARD_UI__*/', () => src('world_board_ui.js').replace(/\n$/, '')).replace('  /*__ZOO_UI__*/', () => src('world_zoo_ui.js').replace(/\n$/, '')).replace('  /*__CURR_UI__*/', () => src('world_curr_ui.js').replace(/\n$/, '')).replace('  /*__TITLE_UI__*/', () => src('world_title_ui.js').replace(/\n$/, '')).replace('  /*__SHOP_UI__*/', () => src('world_shop_ui.js').replace(/\n$/, '')).replace('  /*__SOLID_UI__*/', () => src('world_solid_ui.js').replace(/\n$/, '')).replace('  /*__SKY_UI__*/', () => src('world_sky_ui.js').replace(/\n$/, '')).replace('  /*__MAP_UI__*/', () => src('world_map_ui.js').replace(/\n$/, '')).replace('  /*__MINE_UI__*/', () => src('world_mine_ui.js').replace(/\n$/, '')).replace('  /*__RESCUE_UI__*/', () => src('world_rescue_ui.js').replace(/\n$/, '')).replace('  /*__CARS_UI__*/', () => src('world_cars_ui.js').replace(/\n$/, '')).replace('  /*__STORES_UI__*/', () => src('world_stores_ui.js').replace(/\n$/, '')).replace('  /*__GROW_UI__*/', () => src('world_grow_ui.js').replace(/\n$/, '')))
  .replace('  /*__NET__*/', () => src('net.js').replace(/\n$/, ''));

const low = app.toLowerCase();
for (const bad of ['</script', '<!--', '<script']) {
  if (low.includes(bad)) throw new Error('app.js must not contain ' + bad);
}

const APP = new Function(app + '\nreturn APP;')();
const api = APP(false);
const stateFile = process.argv[2] || path.join(dir, 'src', 'state.json');
const state = api.parseState(fs.readFileSync(stateFile, 'utf8'));
const html = api.compose(state);
const out = process.argv[3] || path.join(dir, 'index.html');
fs.writeFileSync(out, html);
console.log(path.basename(out), html.length, 'chars,', html.split('\n').length, 'lines,', state.log.length, 'diary entries,', state.prizes.length, 'prizes');
