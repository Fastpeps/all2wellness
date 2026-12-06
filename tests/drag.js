const { chromium, devices } = require('playwright');
const URL = process.argv[2] || 'http://localhost:4173';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]');
  await p.click('[data-act="addbot"] >> nth=0'); await p.waitForFunction(() => document.querySelectorAll('.lseat:not(.empty)').length === 2);
  await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play'); await p.waitForTimeout(1200);
  const ids = () => p.$$eval('.hand .c', x => x.map(y => +y.dataset.id));
  const before = await ids();
  const first = p.locator('.hand .c').first(), last = p.locator('.hand .c').last();
  const a = await first.boundingBox(), z = await last.boundingBox();
  await p.mouse.move(a.x + 8, a.y + 30); await p.mouse.down(); await p.mouse.move(a.x + 80, a.y + 20, { steps: 5 }); await p.mouse.move(z.x + 40, z.y + 20, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(500);
  const after = await ids();
  console.log('moved first card to the end:', after[after.length - 1] === before[0] && after.length === before.length, 'nothing selected:', await p.$$eval('.hand .c.sel', x => x.length) === 0);
  { const c = await p.locator('.hand.r1 .c').nth(3).boundingBox(), strip = await p.locator('.hand.r2').boundingBox();
    await p.mouse.move(c.x + 10, c.y + 30); await p.mouse.down(); await p.mouse.move(c.x + 10, c.y - 20, { steps: 4 });
    await p.screenshot({ path: 'shots/row2-drag.png' });
    await p.mouse.move(strip.x + strip.width / 2, strip.y + strip.height / 2, { steps: 8 }); await p.screenshot({ path: 'shots/row2-over.png' }); await p.mouse.up(); await p.waitForTimeout(400);
    for (let k = 0; k < 3; k++) { const c2 = await p.locator('.hand.r1 .c').nth(0).boundingBox(), r2 = await p.locator('.hand.r2').boundingBox();
      await p.mouse.move(c2.x + 10, c2.y + 30); await p.mouse.down(); await p.mouse.move(c2.x + 10, c2.y - 20, { steps: 4 }); await p.mouse.move(r2.x + r2.width + 10, r2.y + 40, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400); }
    console.log('second row:', await p.locator('.hand.r2 .c').count(), 'first row:', await p.locator('.hand.r1 .c').count());
    await p.screenshot({ path: 'shots/row2.png' }); }
  // take the discard, try to discard, put it back
  await p.waitForFunction(() => V.turn === V.me && !V.drew, null, { timeout: 30000 });
  await p.click('button[data-act="take"]'); await p.waitForFunction(() => V.drew);
  console.log('put-back button shown:', !!(await p.$('button[data-act="putback"]')), '| status:', await p.textContent('.status'));
  await p.click('button[data-act="putback"]'); await p.waitForFunction(() => V.took == null && V.drew);
  await p.locator('.hand .c').last().click({ position: { x: 30, y: 30 } }); await p.click('button[data-act="discard"]'); await p.waitForFunction(() => V.turn !== V.me);
  await p.waitForFunction(() => V.turn === V.me && !V.drew, null, { timeout: 30000 }); await p.click('button[data-act="draw"]'); await p.waitForFunction(() => V.drew);
  const before2 = await p.evaluate(() => V.players[V.me].hand.length);
  const card = await p.locator('.hand .c').last().boundingBox(), pile = await p.locator('.pile[data-act="take"] .c').boundingBox();
  await p.mouse.move(card.x + card.width / 2, card.y + 30); await p.mouse.down(); await p.mouse.move(card.x, card.y - 60, { steps: 6 }); await p.mouse.move(pile.x + pile.width / 2, pile.y + pile.height / 2, { steps: 10 });
  const lit = await p.$('.pile.drop'); await p.mouse.up(); await p.waitForFunction(() => V.turn !== V.me, null, { timeout: 8000 });
  console.log('drag onto discard pile: highlighted', !!lit, '| hand', before2, '->', await p.evaluate(() => V.players[V.me].hand.length));
  // double-tap a card to discard it
  await p.waitForFunction(() => V.turn === V.me && !V.drew, null, { timeout: 30000 }); await p.click('button[data-act="draw"]'); await p.waitForFunction(() => V.drew); await p.waitForTimeout(300);
  const n3 = await p.evaluate(() => V.players[V.me].hand.length); const last2 = p.locator('.hand .c').last();
  await last2.click({ position: { x: 30, y: 30 } }); await p.waitForTimeout(120); await p.locator('.hand .c').last().click({ position: { x: 30, y: 30 } });
  await p.waitForFunction(() => V.turn !== V.me, null, { timeout: 8000 }).catch(() => {});
  console.log('double-tap discard: hand', n3, '->', await p.evaluate(() => V.players[V.me].hand.length), '| turn moved', await p.evaluate(() => V.turn !== V.me));
  console.log('after put back: hand', await p.evaluate(() => V.players[V.me].hand.length), '| discard button back:', !!(await p.$('button[data-act="discard"]')), '| errors', errs);
  await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
