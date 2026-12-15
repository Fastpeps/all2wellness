// Rummy 500 on a phone: the spread discard pile, digging a buried card (takes it and everything above),
// must play it or put it back, and the end-of-round scoring screen.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), url = require('url');
const handler = require('../api/game.js'), root = path.join(__dirname, '..');
http.createServer((req, res) => {
  const u = url.parse(req.url, true);
  if (u.pathname === '/api/game') { let body = ''; req.on('data', d => body += d); req.on('end', () => { req.query = u.query; req.body = body; res.status = c => { res.statusCode = c; return res }; res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)) }; handler(req, res) }); return }
  const f = u.pathname === '/' ? '/index.html' : u.pathname;
  try { res.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.png') ? 'image/png' : f.endsWith('.json') ? 'application/json' : 'text/html'); res.end(fs.readFileSync(path.join(root, f))) } catch (e) { res.statusCode = 404; res.end() }
}).listen(4175);
const mem = () => global.__handGames;
const edit = (code, fn) => { const g = JSON.parse(mem().get(code)); fn(g); g.v++; mem().set(code, JSON.stringify(g)); };
const c = (r, s, id) => ({ id, r, s });
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4175'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(800);
  await p.click('[data-act=game][data-k=rummy]'); await p.waitForTimeout(500);
  await p.screenshot({ path: 'shots/r5-lobby.png' });
  await p.click('[data-act=addbot]'); await p.waitForTimeout(500);
  await p.click('[data-act=start]'); await p.waitForTimeout(1500);
  const code = await p.evaluate(() => V.code);
  const size = await p.evaluate(() => V.players[V.me].hand.length);
  // Pile (bottom to top): 9♦ Q♠ 8♥ 3♣ K♦ 5♠ 2♥ J♣. I hold 8♠ 8♦ — the 8♥ (5 deep) makes a set.
  edit(code, g => {
    g.discard = [c(9, 2, 301), c(12, 0, 302), c(8, 1, 303), c(3, 3, 304), c(13, 2, 305), c(5, 0, 306), c(2, 1, 307), c(11, 3, 308)];
    g.players[0].hand = [c(8, 0, 310), c(8, 2, 311), c(4, 3, 312), c(6, 1, 313), c(10, 0, 314), c(1, 2, 315), c(7, 3, 316)];
    g.turn = 0; g.drew = false; g.took = null; g.noTake = false; g.botWait = 999999;
  });
  await p.waitForTimeout(2200);
  await p.screenshot({ path: 'shots/r5-pile.png' });
  await p.click('.sp[data-d="5"]', { position: { x: 6, y: 20 } }); await p.waitForTimeout(300);
  await p.screenshot({ path: 'shots/r5-pick.png' });
  await p.click('.sp[data-d="5"]', { position: { x: 6, y: 20 } }); await p.waitForTimeout(1200);
  const afterDig = await p.evaluate(() => ({ hand: V.players[V.me].hand.length, pile: V.pile.length, took: V.took, status: document.querySelector('.status').textContent }));
  await p.screenshot({ path: 'shots/r5-dug.png' });
  // Try to discard without using it: refused. Then lay the set 8 8 8.
  const lay = await p.evaluate(async () => {
    ui.order = [310, 311, 303].concat(ui.order.filter(id => ![310, 311, 303].includes(id))); ui.sel.clear(); render();
    return [...document.querySelectorAll('.grp')].map(e => e.textContent);
  });
  await p.waitForTimeout(300);
  await p.click('[data-act=lay]'); await p.waitForTimeout(1200);
  const afterLay = await p.evaluate(() => ({ melds: V.melds.map(m => m.cards.map(x => x.r).join(',')), took: V.took, status: document.querySelector('.status').textContent, me: V.players[V.me] }));
  // End the round: I discard down to... rig: give me one card and discard it.
  edit(code, g => { g.players[0].hand = [c(9, 3, 399)]; g.drew = true; });
  await p.waitForTimeout(2200);
  await p.evaluate(() => { ui.sel = new Set([399]); render(); }); await p.click('[data-act=discard]'); await p.waitForTimeout(2500);
  await p.screenshot({ path: 'shots/r5-end.png' });
  const end = await p.evaluate(() => ({ phase: V.phase, result: V.result, scores: V.players.map(p => p.score) }));
  console.log(JSON.stringify({ size, afterDig, lay, afterLay: { melds: afterLay.melds, took: afterLay.took, status: afterLay.status }, end, errs }, null, 1));
  await b.close(); process.exit(0);
})();
