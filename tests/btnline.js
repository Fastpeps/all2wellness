const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  for (const dev of ['iPhone 13', 'iPhone SE', 'iPhone 13 landscape']) {
    const p = await (await b.newContext(devices[dev])).newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.fill('#name', 'Dustin Stewart'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
    await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(2500);
    await p.waitForFunction(() => V.turn === V.me && !V.drew, null, { timeout: 30000 });
    const tblBefore = await p.evaluate(() => document.querySelector('.tbl').getBoundingClientRect().height);
    await p.click('.pile[data-act="draw"]'); await p.waitForFunction(() => V.drew); await p.locator('.hand .c').last().click({ position: { x: 20, y: 30 } }); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const n = document.querySelector('.mebar .me').getBoundingClientRect(), a = document.querySelector('.actions').getBoundingClientRect(); return { sameLine: Math.abs((n.top + n.bottom) / 2 - (a.top + a.bottom) / 2) < 12, tbl: document.querySelector('.tbl').getBoundingClientRect().height }; });
    await p.screenshot({ path: 'shots/btnline-' + dev.replace(/ /g, '_') + '.png' });
    console.log(dev, 'buttons on name line:', r.sameLine, '| table height before/after draw:', Math.round(tblBefore), Math.round(r.tbl));
  }
  console.log('errors', errs); await b.close();
})();
