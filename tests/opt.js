// With a slow server (700ms), the drawn/discarded card must start moving right away and land cleanly.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]'); await p.click('[data-act="addbot"]');
  await p.waitForFunction(() => document.querySelectorAll('.pl[data-seat]').length === 2); await p.click('[data-act="start"]');
  await p.waitForFunction(() => V && V.phase === 'play' && V.turn === V.me && !V.drew, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  await p.route('**/api/game', async r => { if (r.request().method() === 'POST') await new Promise(z => setTimeout(z, 700)); r.continue(); });
  const fly = () => p.evaluate(() => { const f = document.querySelector('.flyc'); if (!f) return 'none'; const q = f.getBoundingClientRect(); return Math.round(q.left) + ',' + Math.round(q.top) });
  await p.click('button[data-act="draw"]'); const f1 = await fly(); await p.waitForTimeout(150); await p.screenshot({ path: 'tests/opt-1.png' }); const f2 = await fly();
  await p.waitForTimeout(400); const f3 = await fly(); await p.waitForTimeout(900); await p.screenshot({ path: 'tests/opt-2.png' });
  console.log('draw: moving card at tap', f1, '| 150ms', f2, '| 550ms (parked)', f3, '| after answer', await fly(), '| drew', await p.evaluate(() => V.drew));
  await p.locator('.hand .c').nth(2).dblclick({ position: { x: 8, y: 30 } }); await p.waitForTimeout(150); await p.screenshot({ path: 'tests/opt-3.png' });
  const g = await fly(); await p.waitForTimeout(1300); await p.screenshot({ path: 'tests/opt-4.png' });
  console.log('discard: card moving', g, '| after answer', await fly(), '| turn moved', await p.evaluate(() => V.turn !== V.me), '| errors', errs);
  await b.close();
})();
