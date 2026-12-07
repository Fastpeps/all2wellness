const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone 13'])).newPage();
  await p.goto(process.argv[2]); await p.waitForTimeout(4500); await p.evaluate(() => { window.__mark = 1 });
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(4000);
  console.log('stays put when nothing changed:', await p.evaluate(() => window.__mark === 1)); await b.close();
})();
