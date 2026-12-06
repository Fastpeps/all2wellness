const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  for (const dev of ['iPhone 13', 'iPhone 13 landscape']) {
    const p = await (await b.newContext(devices[dev])).newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
    await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3500);
    const r = await p.evaluate(() => [document.querySelectorAll('.hand.r1 .c[data-id], .hands .hand:not(.r2) .c[data-id]').length, document.querySelectorAll('.hand.r2 .c[data-id]').length]);
    await p.screenshot({ path: 'shots/split-' + dev.replace(/ /g, '_') + '.png' });
    console.log(dev, 'row1/row2 cards:', r);
  }
  console.log('errors', errs); await b.close();
})();
