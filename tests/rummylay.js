// Rummy on a phone: lay down a set with no opening points, then lay off one card on the bot's group.
// Runs its own copy of the server so it can set up the hand it needs.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), url = require('url');
const handler = require('../api/game.js'), root = path.join(__dirname, '..');
http.createServer((req, res) => {
  const u = url.parse(req.url, true);
  if (u.pathname === '/api/game') { let body = ''; req.on('data', d => body += d); req.on('end', () => { req.query = u.query; req.body = body; res.status = c => { res.statusCode = c; return res }; res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)) }; handler(req, res) }); return }
  const f = u.pathname === '/' ? '/index.html' : u.pathname;
  try { res.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.png') ? 'image/png' : f.endsWith('.json') ? 'application/json' : 'text/html'); res.end(fs.readFileSync(path.join(root, f))) } catch (e) { res.statusCode = 404; res.end() }
}).listen(4174);
const mem = () => global.__handGames;
const edit = (code, fn) => { const g = JSON.parse(mem().get(code)); fn(g); g.v++; mem().set(code, JSON.stringify(g)); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4174'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(800);
  await p.click('[data-act=game][data-k=rummy]'); await p.waitForTimeout(500); await p.click('[data-act=addbot]'); await p.waitForTimeout(500);
  await p.click('[data-act=start]'); await p.waitForTimeout(1500);
  const code = await p.evaluate(() => V.code);
  // My hand: 7♠ 7♥ 7♦ (a set), 9♣, K♦ 2♣ 4♥. The bot has a run 4♣ 5♣ 6♣ on the table. My turn, already drawn.
  edit(code, g => {
    const c = (r, s, id) => ({ id, r, s });
    g.players[0].hand = [c(7, 0, 201), c(7, 1, 202), c(7, 2, 203), c(9, 3, 204), c(13, 2, 205), c(2, 3, 206), c(4, 1, 207)];
    g.melds = [{ id: 50, owner: 1, type: 'run', cards: [c(4, 3, 210), c(5, 3, 211), c(6, 3, 212)], laid: '0:0' }];
    g.turn = 0; g.drew = true; g.took = null; g.botWait = 999999;
  });
  await p.waitForTimeout(2500);
  const bracket = await p.$$eval('.grp', x => x.map(e => e.textContent));
  const layEnabled = await p.$eval('[data-act=lay]', e => !e.disabled);
  await p.screenshot({ path: 'shots/rummy-lay-before.png' });
  await p.click('[data-act=lay]'); await p.waitForTimeout(1200);
  const afterLay = await p.evaluate(() => ({ melds: V.melds.length, hand: V.players[V.me].hand.length, last: V.last }));
  // Lay off 7♣? not in hand. Lay off nothing yet: select 9♣? doesn't fit 4-5-6♣. Rig 7♣ onto the run instead.
  edit(code, g => { g.players[0].hand.push({ id: 220, r: 7, s: 3 }); });
  await p.waitForTimeout(2200);
  await p.evaluate(() => { ui.sel = new Set([220]); render(); });
  await p.waitForTimeout(200);
  await p.click('.meld[data-mid="50"]'); await p.waitForTimeout(1200);
  const afterAdd = await p.evaluate(() => ({ run: V.melds.find(m => m.id === 50).cards.map(c => c.r), last: V.last, err: ui.err }));
  await p.screenshot({ path: 'shots/rummy-lay-after.png' });
  console.log({ bracket, layEnabled, afterLay, afterAdd, errs });
  await b.close(); process.exit(0);
})();
