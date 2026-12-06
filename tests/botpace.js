const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  for (let k = 0; k < 2; k++) { await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); }
  await p.click('[data-act=start]'); await p.waitForTimeout(2500);
  await p.waitForFunction(() => V.turn === V.me && !V.drew, null, { timeout: 30000 });
  await p.click('.pile[data-act="draw"]'); await p.waitForFunction(() => V.drew);
  await p.locator('.hand .c').last().click({ position: { x: 30, y: 30 } }); await p.click('button[data-act="discard"]'); await p.waitForFunction(() => V.turn !== V.me, null, { timeout: 10000 });
  const t0 = Date.now(); const log = []; let last = '';
  while (Date.now() - t0 < 20000) {
    const s = await p.evaluate(() => V.turn + '|' + V.last);
    if (s !== last) { log.push(((Date.now() - t0) / 1000).toFixed(1) + 's  ' + s.split('|')[1]); last = s; }
    if (await p.evaluate(() => V.turn === V.me)) break;
    await p.waitForTimeout(100);
  }
  console.log(log.join('\n')); console.log('errors', errs); await b.close();
})();
