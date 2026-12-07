const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone SE'])).newPage();
  await p.goto(URL); await p.fill('#name', 'Mo'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3500);
  await p.locator('.hand .c').first().click({ position: { x: 15, y: 30 } }); await p.waitForTimeout(150);
  console.log('status:', await p.textContent('#table .status'), '| deck nudged:', await p.$$eval('.pile.nudge', x => x.length));
  await p.screenshot({ path: 'shots/prompt.png' }); await b.close();
})();
