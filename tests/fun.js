const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3000);
  await p.click('[data-act=target]'); await p.waitForTimeout(500);
  const items = await p.$$eval('[data-act=throw]', x => x.map(e => e.dataset.item));
  await p.screenshot({ path: 'shots/fun-sheet.png' }); await p.mouse.click(20, 20); await p.waitForTimeout(400);
  const shown = [];
  for (const it of items) {
    await p.click('[data-act=target]'); await p.waitForTimeout(250);
    await p.click(`[data-act=throw][data-item="${it}"]`); await p.waitForTimeout(1900);
    if (it === 'trombone' || it === 'confetti') await p.screenshot({ path: 'shots/fun-' + it + '.png' });
    shown.push(it + ':' + (await p.$$('.mark, .inmark')).length);
  }
  console.log('options:', items.length, items.join(','), '\nmarks shown:', shown.join(' '), '\nerrors', errs);
  await b.close();
})();
