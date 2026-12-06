// Screenshots of the main screens with bots, for looking at the design.
const { chromium, devices } = require('playwright');
const URL = process.argv[2] || 'http://localhost:4173', NB = +(process.argv[3] || 3);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
  const errs = []; p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', e => errs.push('PAGE ' + e.message));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.screenshot({ path: 'tests/s-home.png' });
  await p.click('[data-act="create"]');
  for (let n = 2; n <= NB + 1; n++) { await p.click('[data-act="addbot"]'); await p.waitForFunction(k => document.querySelectorAll('.pl[data-seat]').length === k, n); }
  await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play');
  await p.waitForTimeout(1200); await p.screenshot({ path: 'tests/s-deal.png' });
  let turns = 0;
  for (let t = 0; t < 40; t++) {
    await p.waitForFunction(() => V.phase === 'roundEnd' || (V.turn === V.me && !V.drew), null, { timeout: 40000 });
    if (await p.evaluate(() => V.phase) !== 'play') break;
    await p.click('[data-act="draw"]'); await p.waitForFunction(() => V.drew || V.phase !== 'play');
    if (await p.evaluate(() => V.phase) !== 'play') break;
    await p.waitForTimeout(300);
    await p.locator('.hand .c').last().click({ position: { x: 30, y: 30 } }); await p.click('button[data-act="discard"]');
    await p.waitForFunction(() => V.turn !== V.me || V.phase !== 'play'); turns++;
    if (t === 6) { await p.evaluate(() => { fling({ from: 1, to: V.me, item: 'pie' }); fling({ from: V.me, to: 1, item: 'tomato' }); if (V.players[2]) fling({ from: V.me, to: 2, item: 'crown' }); }); await p.waitForTimeout(1100); await p.screenshot({ path: 'tests/s-mid.png' }); }
  }
  await p.waitForTimeout(800); await p.screenshot({ path: 'tests/s-end.png' });
  console.log('turns', turns, 'phase', await p.evaluate(() => V.phase), 'melds', await p.evaluate(() => V.melds.length), 'errors', errs.slice(0, 5));
  await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
