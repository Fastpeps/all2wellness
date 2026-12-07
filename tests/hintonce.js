const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = []; const ctx = await b.newContext(devices['iPhone 13']);
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.fill('#name', 'Mo'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3000);
  await p.waitForFunction(() => V.turn === V.me && !V.drew);
  const first = await p.$$eval('.pile.hint', x => x.length);
  await p.click('.pile[data-act="draw"]'); await p.waitForFunction(() => V.drew);
  await p.locator('.hand .c').last().click({ position: { x: 20, y: 30 } }); await p.click('button[data-act="discard"]');
  await p.waitForFunction(() => V.turn === V.me && !V.drew, null, { timeout: 30000 }); await p.waitForTimeout(300);
  const second = await p.$$eval('.pile.hint', x => x.length), glow = await p.$$eval('.pile.go', x => x.length);
  await p.reload(); await p.waitForTimeout(2500); const afterReopen = await p.$$eval('.pile.hint', x => x.length);
  console.log('finger first turn:', first, '| next turn:', second, '| glow still on next turn:', glow, '| after reopening:', afterReopen, errs);
  await b.close();
})();
