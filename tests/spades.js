// Spades on two phones (partners, seats 1 and 3) with two bots filling the other seats: bidding, playing tricks
// by tapping cards, following suit, and the end-of-round screen.
const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const mk = async d => { const p = await (await b.newContext(devices[d])).newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const host = await mk('iPhone 13'); await host.goto(URL); await host.fill('#name', 'Dustin'); await host.click('[data-act=create]'); await host.waitForTimeout(1000);
  await host.evaluate(() => post({ action: 'game', kind: 'spades' })); await host.waitForTimeout(800);
  await host.click('[data-act=addbot]'); await host.waitForTimeout(600);
  const code = await host.evaluate(() => V.code);
  const g = await mk('iPhone SE'); await g.goto(URL + '/?g=' + code); await g.waitForTimeout(800); await g.fill('#name', 'Areej'); await g.click('[data-act=join]'); await g.waitForTimeout(1200);
  await host.screenshot({ path: 'shots/sp-lobby.png' });
  await host.click('[data-act=start]'); await host.waitForTimeout(2500);
  const seats = await host.evaluate(() => V.players.map(p => p.name));
  let shotBid = false, shotTrick = false, illegalMsg = null, plays = 0;
  for (let k = 0; k < 600; k++) {
    for (const p of [host, g]) {
      const st = await p.evaluate(() => V && V.phase === 'play' && V.turn === V.me ? V.spades.stage : null);
      if (st === 'bid') {
        if (!shotBid) { await p.screenshot({ path: 'shots/sp-bid.png' }); shotBid = true; }
        await p.click('.bgrid button.sug'); await p.waitForTimeout(600);
      } else if (st === 'trick') {
        // first time: try an illegal card to see the message
        if (illegalMsg === null) {
          const bad = await p.evaluate(() => { const L = new Set(V.spades.legal); const c = V.players[V.me].hand.find(x => !L.has(x.id)); return c ? c.id : null; });
          if (bad != null) { await p.click(`.hand .c[data-id="${bad}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(200); illegalMsg = await p.textContent('.status'); }
        }
        const id = await p.evaluate(() => V.spades.legal[0]);
        await p.click(`.hand .c[data-id="${id}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(150);
        if (!shotTrick && plays > 5 && await p.evaluate(() => V.spades.trick.length >= 2 && V.spades.trick.length < 4)) { await p.screenshot({ path: 'shots/sp-trick.png' }); shotTrick = true; }
        await p.click(`.hand .c[data-id="${id}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(500);
        plays++;
      }
    }
    await host.waitForTimeout(300);
    if (await host.evaluate(() => V.phase !== 'play')) break;
  }
  await host.waitForTimeout(1500); await g.waitForTimeout(1500);
  await host.screenshot({ path: 'shots/sp-end.png' }); await g.screenshot({ path: 'shots/sp-end-guest.png' });
  const end = await host.evaluate(() => ({ phase: V.phase, bids: V.spades.bids, tricks: V.spades.tricks, teams: V.spades.teams, result: V.result }));
  console.log(JSON.stringify({ seats, plays, illegalMsg, end, errs }));
  await b.close();
})();
