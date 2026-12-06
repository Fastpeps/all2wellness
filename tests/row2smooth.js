const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3200);
  await p.evaluate(() => { window.poll = () => {}; });
  const h = () => p.evaluate(() => { const r = document.querySelector('.hand.r2'); return r ? Math.round(r.getBoundingClientRect().height) : null; });
  const c = await p.locator('.hand.r1 .c').nth(3).boundingBox(), r2 = await p.locator('.hand.r2').boundingBox();
  await p.mouse.move(c.x + 10, c.y + 30); await p.mouse.down(); await p.mouse.move(c.x + 10, c.y + 60, { steps: 4 });
  const startH = await h();
  await p.mouse.move(r2.x + r2.width / 2, r2.y + r2.height / 2, { steps: 8 });
  const mid = []; for (let k = 0; k < 6; k++) { mid.push(await h()); await p.waitForTimeout(50); }
  await p.screenshot({ path: 'shots/r2-open.png' });
  await p.mouse.up(); await p.waitForTimeout(100); const afterDrop = await h(); await p.waitForTimeout(300);
  console.log('second row height: empty', startH, '| while hovering', mid.join(' '), '| right after drop', afterDrop, '| settled', await h(), '| cards in row 2', await p.$$eval('.hand.r2 .c', x => x.length));
  // move it back up: row 2 should close smoothly
  const c2 = await p.locator('.hand.r2 .c').first().boundingBox(), r1 = await p.locator('.hand.r1').boundingBox();
  await p.mouse.move(c2.x + 20, c2.y + 30); await p.mouse.down(); await p.mouse.move(r1.x + r1.width / 2, r1.y + 40, { steps: 8 }); await p.mouse.up();
  const close = []; for (let k = 0; k < 6; k++) { close.push(await h()); await p.waitForTimeout(50); }
  console.log('closing after moving it back:', close.join(' '), 'errors', errs); await b.close();
})();
