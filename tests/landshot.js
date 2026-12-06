const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [nb, vp] of [[3, { width: 865, height: 395 }], [2, { width: 844, height: 390 }], [1, { width: 740, height: 360 }], [4, { width: 865, height: 395 }]]) {
    const ctx = await b.newContext({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
    for (let k = 0; k < nb; k++) { await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); }
    await p.click('[data-act=start]'); await p.waitForTimeout(3000);
    await p.evaluate(() => { window.poll = () => {}; const C = (r, s, id) => ({ r, s, id }); let id = 800; const run = (s, a, n) => Array.from({ length: n }, (_, k) => C(a + k, s, id++)); const set = (r, n) => Array.from({ length: n }, (_, k) => C(r, k, id++));
      const P = V.players.length; V.melds = [];
      for (let o = 0; o < P; o++) { V.melds.push({ owner: o, type: 'run', cards: run(o % 4, 2 + o, 4 + (o % 2)) }); V.melds.push({ owner: o, type: 'set', cards: set(9 + o, 3) }); if (o % 2 === 0) V.melds.push({ owner: o, type: 'run', cards: run((o + 1) % 4, 6, 3) }); }
      V.players.forEach(p => p.opened = true); render(); });
    await p.waitForTimeout(400); await p.screenshot({ path: `shots/land-${nb + 1}p.png` });
  }
  console.log('errors', errs); await b.close();
})();
