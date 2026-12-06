const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3000);
  await p.evaluate(() => { window.poll = () => {}; V.melds = [{ id: 1, type: 'set', cards: [{ r: 7, s: 0, id: 901 }, { r: 7, s: 1, id: 902 }, { r: 0, s: 0, id: 903 }] }, { id: 2, type: 'set', cards: [{ r: 9, s: 0, id: 911 }, { r: 9, s: 1, id: 912 }, { r: 9, s: 3, id: 913 }, { r: 0, s: 0, id: 914 }] }]; render(); });
  await p.waitForTimeout(400); await p.locator('.tbl').screenshot({ path: 'shots/jokerset.png' });
  console.log(await p.$$eval('.meld .jk', e => e.map(x => x.getAttribute('aria-label') + ' / ' + x.textContent.trim())), 'errors', errs); await b.close();
})();
