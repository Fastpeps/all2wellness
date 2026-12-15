// Hearts on two phones with two bots: passing 3 cards by tapping, playing every trick by tapping, an illegal card's
// message, and the end-of-round screen.
const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const mk = async d => { const p = await (await b.newContext(devices[d])).newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const host = await mk('iPhone 13'); await host.goto(URL); await host.fill('#name', 'Dustin'); await host.click('[data-act=create]'); await host.waitForTimeout(1000);
  await host.click('[data-act=game][data-k=hearts]'); await host.waitForTimeout(800);
  await host.click('[data-act=addbot]'); await host.waitForTimeout(600);
  const code = await host.evaluate(() => V.code);
  const g = await mk('Pixel 7'); await g.goto(URL + '/?g=' + code); await g.waitForTimeout(800); await g.fill('#name', 'Areej'); await g.click('[data-act=join]'); await g.waitForTimeout(1200);
  await host.screenshot({ path: 'shots/h-lobby.png' });
  await host.click('[data-act=start]'); await host.waitForTimeout(2500);
  let shotPass = false, shotTrick = false, illegalMsg = null, plays = 0, passed = 0, gotNew = null;
  for (let k = 0; k < 700; k++) {
    for (const p of [host, g]) {
      const st = await p.evaluate(() => V && V.phase === 'play' ? (V.hearts.stage === 'pass' ? (V.hearts.passed[V.me] ? null : 'pass') : V.turn === V.me ? 'trick' : null) : null);
      if (st === 'pass') {
        const ids = await p.evaluate(() => V.players[V.me].hand.slice(-3).map(c => c.id));
        for (const id of ids) { await p.click(`.hand .c[data-id="${id}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(120); }
        if (!shotPass) { await p.screenshot({ path: 'shots/h-pass.png' }); shotPass = true; }
        await p.click('[data-act=passgo]'); await p.waitForTimeout(700); passed++;
      } else if (st === 'trick') {
        if (gotNew === null) gotNew = await p.evaluate(() => (V.hearts.got || []).length);
        if (illegalMsg === null) {
          const bad = await p.evaluate(() => { const L = new Set(V.hearts.legal); const c = V.players[V.me].hand.find(x => !L.has(x.id)); return c ? c.id : null; });
          if (bad != null) { await p.click(`.hand .c[data-id="${bad}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(200); illegalMsg = await p.textContent('.status'); }
        }
        const id = await p.evaluate(() => V.hearts.legal[0]);
        await p.click(`.hand .c[data-id="${id}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(150);
        if (!shotTrick && plays > 5 && await p.evaluate(() => V.hearts.trick.length >= 2 && V.hearts.trick.length < 4)) { await p.screenshot({ path: 'shots/h-trick.png' }); shotTrick = true; }
        await p.click(`.hand .c[data-id="${id}"]`, { position: { x: 10, y: 20 }, force: true }); await p.waitForTimeout(500);
        plays++;
      }
    }
    await host.waitForTimeout(300);
    if (await host.evaluate(() => V.phase !== 'play')) break;
  }
  await host.waitForTimeout(1500); await g.waitForTimeout(1500);
  await host.screenshot({ path: 'shots/h-end.png' }); await g.screenshot({ path: 'shots/h-end-guest.png' });
  await host.click('[data-act=sheet][data-s=rules]').catch(() => {}); 
  const end = await host.evaluate(() => ({ phase: V.phase, taken: V.hearts.taken, result: V.result, scores: V.players.map(p => p.score) }));
  console.log(JSON.stringify({ seats: await host.evaluate(() => V.players.map(p => p.name)), passed, gotNew, plays, illegalMsg, end, errs }));
  await b.close();
})();
