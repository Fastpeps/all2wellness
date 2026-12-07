const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const errs = []; const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4173'); await p.fill('#name', 'Mo'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(4500);
  await p.evaluate(() => { window.__mark = 1 });
  const orig = fs.readFileSync('index.html', 'utf8'); fs.writeFileSync('index.html', orig + '\n<!-- new version -->');
  try {
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(3500);
    const reloaded = await p.evaluate(() => !window.__mark).catch(() => true); await p.waitForTimeout(2500);
    console.log('reloaded by itself:', reloaded, '| back in the same game:', await p.evaluate(() => V && V.phase === 'play'), '| cards:', await p.$$eval('.hand .c', x => x.length), errs);
  } finally { fs.writeFileSync('index.html', orig) }
  await b.close();
})();
