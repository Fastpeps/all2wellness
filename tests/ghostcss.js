const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  await p.goto('http://localhost:4173'); await p.fill('#name', 'D'); await p.click('[data-act="create"]'); await p.click('[data-act="addbot"]');
  await p.waitForFunction(() => document.querySelectorAll('.pl[data-seat]').length === 2); await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play'); await p.waitForTimeout(1500);
  const c = await p.locator('.hand .c').nth(3).boundingBox(); await p.mouse.move(c.x + 20, c.y + 50); await p.mouse.down(); await p.mouse.move(c.x + 60, c.y + 30, { steps: 4 });
  console.log(await p.evaluate(() => { const g = document.querySelector('.dragghost'), c = g.querySelector('.c'), cs = getComputedStyle(c), gs = getComputedStyle(g);
    return [g.outerHTML.slice(0, 200), 'bg:', cs.backgroundImage.slice(0, 60), 'op:', cs.opacity, gs.opacity, 'w', cs.width, cs.height, 'vis', cs.visibility, 'filter', cs.filter, gs.filter].join(' | ') }));
  await b.close();
})();
