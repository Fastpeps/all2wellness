const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const base = process.env.BASE || 'http://localhost:4173';
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto(base); await p.waitForTimeout(800);
  await p.screenshot({ path: 'shots/home.png', fullPage: true });
  await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]'); await p.waitForTimeout(1500);
  const add = p.locator('[data-act="addbot"]').first(); if (await add.count()) { await add.click(); await p.waitForTimeout(1200); }
  await p.screenshot({ path: 'shots/lobby.png', fullPage: true });
  console.log('errors', errs); await b.close();
})();
