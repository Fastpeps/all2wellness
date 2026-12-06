const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3000);
  await p.evaluate(() => { window.poll = () => {}; window.sent = []; window.post = x => { window.sent.push(x); return Promise.resolve() };
    const C = (r, s, id) => ({ r, s, id });
    V.melds = [{ id: 1, type: 'run', cards: [C(7,1,901),C(8,1,902),C(9,1,903)] }, { id: 2, type: 'set', cards: [C(11,0,911),C(11,1,912),C(11,2,913)] }, { id: 3, type: 'run', cards: [C(1,3,921),C(2,3,922),C(3,3,923)] }];
    V.players[V.me].opened = true; const h = [C(6,1,1),C(10,1,2),C(11,3,3),C(4,3,4),C(13,0,5),C(13,1,6)];
    V.players[V.me].hand = h; V.turn = V.me; V.drew = true; V.took = null; ui.order = h.map(c => c.id); ui.row2 = new Set(); ui.sel.clear(); ui.newIds = new Set(); ui.dealing = false; render(); });
  await p.waitForTimeout(500);
  const box = s => p.locator(s).boundingBox();
  const card = await box('.hand .c[data-id="1"]'), run = await box('.meld[data-mid="1"]');
  const sx = card.x + card.width / 2, sy = card.y + 40;
  await p.mouse.move(sx, sy); await p.mouse.down();
  const path = [];
  // aim so the card (which rides ~30px + part of its height above the finger) lands on the left half of the run
  const tx = run.x + run.width * .2, ty = run.y + run.height / 2 + 30 + 40;
  for (let k = 1; k <= 20; k++) { await p.mouse.move(sx + (tx - sx) * k / 20, sy + (ty - sy) * k / 20); await p.waitForTimeout(25);
    path.push(await p.evaluate(() => { const g = document.querySelector('.dragghost'); if (!g) return null; const r = g.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width)] })); }
  await p.waitForTimeout(250); await p.screenshot({ path: 'shots/dt-1-left.png' });
  // wiggle around the middle: side should not flicker
  const sides = [];
  for (const f of [.45, .55, .5, .58, .42]) { await p.mouse.move(run.x + run.width * f, ty); await p.waitForTimeout(60); sides.push(await p.evaluate(() => document.querySelector('.land').style.left)); }
  await p.mouse.move(run.x + run.width * .9, ty); await p.waitForTimeout(250); await p.screenshot({ path: 'shots/dt-2-right.png' });
  await p.mouse.move(run.x + run.width * .1, ty); await p.waitForTimeout(250);
  await p.mouse.up(); await p.waitForTimeout(300);
  console.log('ghost x,y,width along the way:', JSON.stringify(path.filter((x, i) => i % 3 === 0)));
  console.log('landing spot while wiggling mid:', sides.join(' '));
  console.log('sent:', JSON.stringify(await p.evaluate(() => window.sent)), 'marker left over:', await p.$$eval('.land', x => x.length), 'errors', errs);
  await b.close();
})();
