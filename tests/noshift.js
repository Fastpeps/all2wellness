const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opts] of [['upright', devices['iPhone 13']], ['sideways', { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }]]) {
    const p = await (await b.newContext(opts)).newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
    await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3000);
    await p.waitForFunction(() => V.turn === V.me && !V.drew, null, { timeout: 30000 });
    const m = () => p.evaluate(() => { const t = document.querySelector('.tbl').getBoundingClientRect(), d = document.querySelector('.pile').getBoundingClientRect(); return [Math.round(t.height), Math.round(d.x), Math.round(d.y)].join(','); });
    const before = await m(); await p.click('.pile[data-act="draw"]'); await p.waitForFunction(() => V.drew); await p.waitForTimeout(500);
    const after = await m(); console.log(tag, 'table height, deck x,y before draw:', before, '| after draw:', after, before === after ? 'NO MOVE' : 'MOVED');
  }
  console.log('errors', errs); await b.close();
})();
