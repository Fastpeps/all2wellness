// Landscape: Rummy 500 with a long spread pile and five groups on the table (the case from the owner's screenshot): group cards must stay big.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), url = require('url');
const handler = require('../api/game.js'), root = path.join(__dirname, '..');
http.createServer((req, res) => {
  const u = url.parse(req.url, true);
  if (u.pathname === '/api/game') { let body = ''; req.on('data', d => body += d); req.on('end', () => { req.query = u.query; req.body = body; res.status = c => { res.statusCode = c; return res }; res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)) }; handler(req, res) }); return }
  const f = u.pathname === '/' ? '/index.html' : u.pathname;
  try { res.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.png') ? 'image/png' : f.endsWith('.json') ? 'application/json' : 'text/html'); res.end(fs.readFileSync(path.join(root, f))) } catch (e) { res.statusCode = 404; res.end() }
}).listen(4178);
const mem = () => global.__handGames;
const edit = (code, fn) => { const g = JSON.parse(mem().get(code)); fn(g); g.v++; mem().set(code, JSON.stringify(g)); };
const c = (r, s, id) => ({ id, r, s });
(async () => {
  const b = await chromium.launch(); const errs = []; const out = {};
  for (const dev of ['Pixel 7 landscape', 'iPhone 13 landscape']) {
    const p = await (await b.newContext(devices[dev] || devices[dev.replace(' landscape','')])).newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:4178'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(700);
    await p.click('[data-act=game][data-k=rummy]'); await p.waitForTimeout(400); await p.click('[data-act=addbot]'); await p.waitForTimeout(400);
    await p.click('[data-act=start]'); await p.waitForTimeout(1500);
    const code = await p.evaluate(() => V.code);
    let id = 500;
    const run = (s, from, to) => Array.from({ length: to - from + 1 }, (_, k) => c(from + k, s, id++));
    edit(code, g => {
      g.melds = [{ id: 91, owner: 1, type: 'run', cards: run(1, 7, 10), laid: '0:0' }, { id: 92, owner: 0, type: 'run', cards: [c(1, 2, id++)].concat(run(2, 2, 5)), laid: '0:0' },
        { id: 93, owner: 1, type: 'run', cards: run(1, 11, 13), laid: '0:0' }, { id: 94, owner: 0, type: 'run', cards: run(0, 8, 13), laid: '0:0' }, { id: 95, owner: 1, type: 'run', cards: run(3, 3, 9), laid: '0:0' }, { id: 96, owner: 0, type: 'run', cards: run(0, 1, 4), laid: '0:0' }, { id: 97, owner: 0, type: 'run', cards: run(2, 1, 3), laid: '0:0' }];
      g.by = {}; g.melds.forEach(m => m.cards.forEach((c, k) => { g.by[c.id] = k === m.cards.length - 1 && m.id === 91 ? 0 : m.owner })); g.players[0].laid = 25; g.players[1].laid = 110;
      g.discard = [c(8, 2, id++), c(5, 1, id++), c(3, 0, id++), c(12, 2, id++), c(11, 3, id++)];
      g.players[0].hand = [c(2, 0, id++), c(9, 2, id++)]; g.botWait = 999999;
    });
    await p.waitForTimeout(2200);
    out[dev] = await p.evaluate(() => ({ dbg: ui.dbg, w: Math.round(document.querySelector('.zm .meld .c').getBoundingClientRect().width), g: getComputedStyle(document.querySelector('.tbl')).gridTemplateRows + ' / ' + getComputedStyle(document.querySelector('.tbl')).gridTemplateAreas + ' / kids ' + [...document.querySelector('.tbl').children].map(e => e.className + ':' + Math.round(e.getBoundingClientRect().height)).join(','), z: ['.ft','.fa','.fb','.fm','.piles','.tbl'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return q + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' n' + document.querySelector(q).children.length }).join(' | ') }));
    await p.screenshot({ path: 'shots/land-' + dev.replace(/ /g, '') + '.png' });
    await p.context().close();
  }
  console.log('group card width (px) per phone:', out, errs);
  await b.close(); process.exit(0);
})();
