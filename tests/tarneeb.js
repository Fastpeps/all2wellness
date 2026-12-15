// Tarneeb on two phones (partners) with two bots: bidding, picking the trump, playing every trick by tapping,
// an illegal card's message, and the end-of-round screen.
const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const mk = async d => { const p = await (await b.newContext(devices[d])).newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const host = await mk('iPhone 13'); await host.goto(URL); await host.fill('#name', 'Dustin'); await host.click('[data-act=create]'); await host.waitForTimeout(1000);
  await host.click('[data-act=game][data-k=tarneeb]'); await host.waitForTimeout(800);
  await host.click('[data-act=addbot]'); await host.waitForTimeout(600);
  const code = await host.evaluate(() => V.code);
  const g = await mk('Pixel 7'); await g.goto(URL + '/?g=' + code); await g.waitForTimeout(800); await g.fill('#name', 'Areej'); await g.click('[data-act=join]'); await g.waitForTimeout(1200);
  await host.screenshot({ path: 'shots/t-lobby.png' });
  await host.click('[data-act=start]'); await host.waitForTimeout(2500);
  let shotBid = false, shotTrump = false, shotTrick = false, illegalMsg = null, plays = 0, bids = [], picked = null;
  for (let k = 0; k < 700; k++) {
    for (const p of [host, g]) {
      const st = await p.evaluate(() => V && V.phase === 'play' && V.turn === V.me ? V.tarneeb.stage : null);
      if (st === 'bid') {
        if (!shotBid) { await p.screenshot({ path: 'shots/t-bid.png' }); shotBid = true; }
        // the host bids the lowest allowed number once; everyone else passes
        const btn = await p.evaluate(() => { const H = V.tarneeb.high; return V.me === 0 && V.tarneeb.bids[0] == null ? Math.max(9, H ? H.n + 1 : 7) : 0; });
        await p.click(`.bgrid button[data-n="${btn}"]`); bids.push(btn); await p.waitForTimeout(600);
      } else if (st === 'trump') {
        if (!shotTrump) { await p.screenshot({ path: 'shots/t-trump.png' }); shotTrump = true; }
        await p.click('.bgrid.tsu button[data-s="1"]'); picked = 1; await p.waitForTimeout(800);
      } else if (st === 'trick') {
        if (illegalMsg === null) {
          const bad = await p.evaluate(() => { const L = new Set(V.tarneeb.legal); const c = V.players[V.me].hand.find(x => !L.has(x.id)); return c ? c.id : null; });
          if (bad != null) { await p.click(`.hand .c[data-id="${bad}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(200); illegalMsg = await p.textContent('.status'); }
        }
        const id = await p.evaluate(() => V.tarneeb.legal[0]);
        await p.click(`.hand .c[data-id="${id}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(150);
        if (!shotTrick && plays > 5 && await p.evaluate(() => V.tarneeb.trick.length >= 2 && V.tarneeb.trick.length < 4)) { await p.screenshot({ path: 'shots/t-trick.png' }); shotTrick = true; }
        await p.click(`.hand .c[data-id="${id}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(500);
        plays++;
      }
    }
    await host.waitForTimeout(300);
    if (await host.evaluate(() => V.phase !== 'play')) break;
  }
  await host.waitForTimeout(1500); await g.waitForTimeout(1500);
  await host.screenshot({ path: 'shots/t-end.png' }); await g.screenshot({ path: 'shots/t-end-guest.png' });
  const end = await host.evaluate(() => ({ phase: V.phase, high: V.tarneeb.high, trump: V.tarneeb.trump, tricks: V.tarneeb.tricks, teams: V.tarneeb.teams, result: V.result }));
  console.log(JSON.stringify({ seats: await host.evaluate(() => V.players.map(p => p.name)), bids, picked, plays, illegalMsg, end, errs }));
  await b.close();
})();
