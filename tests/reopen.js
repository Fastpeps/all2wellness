const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const ctx = await b.newContext(devices['iPhone 13']); const errs = [];
  let p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.fill('#name', 'D'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3200);
  const want = await p.evaluate(() => { const o = ui.order.slice().reverse(); ui.order = o; ui.row2 = new Set(o.slice(0, 4)); render(); return JSON.stringify([o, [...ui.row2]]); });
  await p.close();
  p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL); await p.waitForTimeout(2500);
  const got = await p.evaluate(() => JSON.stringify([ui.order, [...ui.row2]]));
  console.log('arrangement kept after closing and reopening:', want === got, '| second row cards:', await p.$$eval('.hand.r2 .c', x => x.length), errs);
  await b.close();
})();
