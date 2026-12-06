// Pictures of a drag in progress: reordering in the hand, over the discard pile, over a group on the table.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]'); await p.click('[data-act="addbot"] >> nth=0');
  await p.waitForFunction(() => document.querySelectorAll('.lseat:not(.empty)').length === 2); await p.click('[data-act="start"]');
  await p.waitForFunction(() => V && V.phase === 'play'); await p.waitForTimeout(1800);
  await p.evaluate(() => { ui.busy = true; V.turn = V.me; V.drew = true; V.players[V.me].opened = true;
    const run = (s, a, n, o) => ({ owner: o, cards: Array.from({ length: n }, (_, k) => ({ id: 900 + s * 50 + a + k, r: a + k, s })) });
    V.melds = [run(0, 3, 4, 1), run(2, 9, 3, 1), run(1, 5, 3, 0)]; render(); });
  const c = await p.locator('.hand .c').nth(3).boundingBox();
  const sx = c.x + c.width / 2, sy = c.y + c.height * .6;
  await p.mouse.move(sx, sy); await p.mouse.down(); await p.mouse.move(sx + 20, sy - 4, { steps: 3 }); await p.mouse.move(sx + 120, sy, { steps: 6 });
  await p.waitForTimeout(200); await p.screenshot({ path: 'tests/dr-1.png' });
  const pile = await p.locator('.pile[data-act="take"] .c').boundingBox();
  await p.mouse.move(pile.x + pile.width / 2 + 10, pile.y + pile.height + 15, { steps: 8 }); await p.waitForTimeout(250); await p.screenshot({ path: 'tests/dr-2.png' });
  const m = await p.locator('.meld').first().boundingBox();
  await p.mouse.move(m.x + m.width / 2, m.y + m.height / 2, { steps: 8 }); await p.waitForTimeout(250); await p.screenshot({ path: 'tests/dr-3.png' });
  await p.mouse.move(sx, sy, { steps: 8 }); await p.mouse.up(); await b.close();
})();
