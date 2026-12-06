// Tapping moods/characters must not replay the panel's opening slide or jump its scroll.
const { chromium, devices } = require('playwright');
const URL = process.argv[2] || 'http://localhost:4173';
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]'); await p.click('[data-act="addbot"]');
  await p.waitForFunction(() => document.querySelectorAll('.pl[data-seat]').length === 2); await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play');
  await p.click('.me'); await p.waitForTimeout(300);
  console.log('first open animates:', await p.$eval('.sheet', e => e.classList.contains('anim')));
  await p.$eval('.sheet .scroll', e => e.scrollTop = 120);
  await p.click('[data-act="mood"][data-i="6"]'); await p.waitForTimeout(100);
  const a = await p.$eval('.sheet', e => e.classList.contains('anim')), top1 = await p.$eval('.sheet .scroll', e => e.scrollTop);
  await p.click('[data-act="char"][data-i="9"]'); await p.waitForTimeout(800);
  console.log('after mood tap animates:', a, '| scroll kept:', top1, '| after char + server reply animates:', await p.$eval('.sheet', e => e.classList.contains('anim')), 'scroll', await p.$eval('.sheet .scroll', e => e.scrollTop));
  console.log('look now', await p.evaluate(() => JSON.stringify(V.players[V.me].avatar)), 'errors', errs); await b.close();
})();
