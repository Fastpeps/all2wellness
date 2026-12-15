// One card left in hand, sitting on the second row; drawing must not start a new row and shrink the table.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), url = require('url');
const handler = require('../api/game.js'), root = path.join(__dirname, '..');
http.createServer((req, res) => {
  const u = url.parse(req.url, true);
  if (u.pathname === '/api/game') { let body = ''; req.on('data', d => body += d); req.on('end', () => { req.query = u.query; req.body = body; res.status = c => { res.statusCode = c; return res }; res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)) }; handler(req, res) }); return }
  const f = u.pathname === '/' ? '/index.html' : u.pathname;
  try { res.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.png') ? 'image/png' : f.endsWith('.json') ? 'application/json' : 'text/html'); res.end(fs.readFileSync(path.join(root, f))) } catch (e) { res.statusCode = 404; res.end() }
}).listen(4177);
const mem = () => global.__handGames;
const edit = (code, fn) => { const g = JSON.parse(mem().get(code)); fn(g); g.v++; mem().set(code, JSON.stringify(g)); };
const c = (r, s, id) => ({ id, r, s });
(async () => {
  const b = await chromium.launch(); const errs = []; const out = {};
  for (const dev of ['Pixel 7', 'iPhone 13']) {
    const p = await (await b.newContext(devices[dev])).newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:4177'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(700);
    await p.click('[data-act=game][data-k=rummy]'); await p.waitForTimeout(400); await p.click('[data-act=addbot]'); await p.waitForTimeout(400);
    await p.click('[data-act=start]'); await p.waitForTimeout(1500);
    const code = await p.evaluate(() => V.code);
    let id = 500;
    const run = (s, from, to) => Array.from({ length: to - from + 1 }, (_, k) => c(from + k, s, id++));
    edit(code, g => {
      g.melds = [{ id: 91, owner: 1, type: 'run', cards: run(1, 7, 10), laid: '0:0' }, { id: 92, owner: 0, type: 'run', cards: [c(1, 2, id++)].concat(run(2, 2, 5)), laid: '0:0' },
        { id: 93, owner: 1, type: 'run', cards: run(1, 11, 13), laid: '0:0' }, { id: 94, owner: 0, type: 'run', cards: run(0, 8, 13), laid: '0:0' }, { id: 95, owner: 1, type: 'run', cards: run(3, 3, 9), laid: '0:0' }];
      g.by = {}; g.melds.forEach(m => m.cards.forEach((c, k) => { g.by[c.id] = k === m.cards.length - 1 && m.id === 91 ? 0 : m.owner })); g.players[0].laid = 25; g.players[1].laid = 110;
      g.discard = [c(8, 2, id++), c(5, 1, id++), c(3, 0, id++), c(12, 2, id++), c(11, 3, id++)];
      g.players[0].hand = [c(10, 1, 777)]; g.turn = 0; g.drew = false; g.botWait = 999999;
    });
    await p.waitForTimeout(2200);
    await p.evaluate(() => { ui.row2 = new Set([777]); render(); });  // the last card ended up on the bottom row
    await p.waitForTimeout(300);
    const m = () => p.evaluate(() => ({ group: Math.round(document.querySelector('.zm .meld .c').getBoundingClientRect().width), hts: ['#table','.mebar','.hands','.status','.tbl','.mid'].map(q => { const e = document.querySelector(q); return q + ':' + (e ? Math.round(e.getBoundingClientRect().height) : '-') }).join(' '), rows: [...document.querySelectorAll('.hands .hand')].filter(h => h.querySelector('.c')).length }));
    const before = await m();
    await p.click('[data-act=draw]'); await p.waitForTimeout(1800);
    out[dev] = { before, after: await m() };
    await p.screenshot({ path: 'shots/onecard-' + dev.replace(/ /g, '') + '.png' });
    await p.context().close();
  }
  console.log('one card then draw:', out, errs);
  await b.close(); process.exit(0);
})();
