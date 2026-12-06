const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3500);
  let found = null;
  for (let k = 0; k < 60 && !found; k++) {
    const cards = await p.$$('.hand .c[data-id]'); if (!cards.length) break;
    const c = cards[Math.floor(Math.random() * cards.length)]; const bb = await c.boundingBox(); if (!bb) continue;
    const rows = await p.$$eval('.hands .hand', hs => hs.map(h => { const r = h.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
    const r = rows[Math.floor(Math.random() * rows.length)];
    const sx = bb.x + Math.min(12, bb.width / 2), sy = bb.y + 30;
    const tx = r[0] + Math.random() * r[2], ty = r[1] + 10 + Math.random() * Math.max(10, r[3] - 20);
    await p.mouse.move(sx, sy); await p.mouse.down();
    for (let s = 1; s <= 6; s++) { await p.mouse.move(sx + (tx - sx) * s / 6, sy + (ty - sy) * s / 6); await p.waitForTimeout(15); }
    await p.mouse.up();
    if (Math.random() < 0.3) await p.click('.hand .c[data-id] >> nth=0', { force: true }).catch(() => {});
    await p.waitForTimeout(120);
    const st = await p.evaluate(() => {
      const ids = [...document.querySelectorAll('.hand .c[data-id]')].map(e => e.dataset.id);
      return { n: ids.length, u: new Set(ids).size, server: V.players[V.me].hand.length, order: ui.order.length, uo: new Set(ui.order).size };
    });
    if (st.n !== st.u || st.order !== st.uo || st.n !== st.server) found = { step: k, ...st };
  }
  console.log(found ? 'DUPLICATE FOUND ' + JSON.stringify(found) : 'no duplicates in 60 random drags', 'errors', errs);
  await b.close();
})();
