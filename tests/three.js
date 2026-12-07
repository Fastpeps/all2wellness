const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const mk = async (dev, tag) => { const p = await (await b.newContext(devices[dev])).newPage(); p.on('pageerror', e => errs.push(tag + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console: ' + m.text()) }); return p; };
  const host = await mk('iPhone 13', 'host');
  await host.goto(URL); await host.fill('#name', 'Dustin'); await host.click('[data-act=create]'); await host.waitForTimeout(1200);
  const code = await host.evaluate(() => V.code);
  const gs = [];
  for (const [n, dev] of [['Mo', 'Pixel 5'], ['Ali', 'iPhone SE']]) {
    const g = await mk(dev, n); await g.goto(URL + '/?g=' + code); await g.waitForTimeout(1200);
    await g.fill('#name', n); await g.click('[data-act=join]'); await g.waitForTimeout(1500); gs.push(g);
  }
  await host.click('[data-act=start]'); await host.waitForTimeout(3000);
  const pages = [host, ...gs];
  for (let turn = 0; turn < 6; turn++) {
    let who = -1;
    for (let k = 0; k < 40 && who < 0; k++) { for (let i = 0; i < 3; i++) if (await pages[i].evaluate(() => V && V.phase === 'play' && V.turn === V.me && !V.drew)) who = i; if (who < 0) await host.waitForTimeout(500); }
    if (who < 0) { console.log('turn', turn, ': nobody can move. states:', await Promise.all(pages.map(p => p.evaluate(() => JSON.stringify({ me: V.me, turn: V.turn, drew: V.drew, phase: V.phase, last: V.last }))))); break; }
    const p = pages[who];
    const deck = await p.$('.pile[data-act="draw"].go');
    await p.click('.pile[data-act="draw"]'); await p.waitForFunction(() => V.drew, null, { timeout: 8000 }).catch(() => {});
    const drew = await p.evaluate(() => V.drew);
    await p.locator('.hand .c').last().click({ position: { x: 20, y: 30 } }); await p.waitForTimeout(300);
    const disOK = await p.evaluate(() => { const b = document.querySelector('button[data-act="discard"]'); return b ? !b.disabled : 'none' });
    await p.click('button[data-act="discard"]').catch(e => console.log('discard click failed', e.message.split('\n')[0]));
    await p.waitForFunction(() => V.turn !== V.me, null, { timeout: 8000 }).catch(() => {});
    console.log('turn', turn, 'player', who, 'deck lit:', !!deck, 'drew:', drew, 'discard enabled:', disOK, 'after:', await p.evaluate(() => V.last));
  }
  console.log('errors', errs); await b.close();
})();
