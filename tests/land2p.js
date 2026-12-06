const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, vp, n] of [['land', { width: 844, height: 390 }, 2], ['land', { width: 844, height: 390 }, 8], ['port', { width: 390, height: 844 }, 2], ['port', { width: 390, height: 844 }, 9]]) {
    const ctx = await b.newContext({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
    await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3000);
    const r = await p.evaluate(n => { window.poll = () => {}; V.melds = []; V.players.forEach(q => q.opened = true); let id = 900; const C = (r, s) => ({ r, s, id: id++ });
      for (let k = 1; k <= n; k++) { V.melds.push(k % 3 ? { id: k, type: 'run', cards: Array.from({ length: 3 + k % 3 }, (_, j) => C(2 + j + k % 6, k % 4)) } : { id: k, type: 'set', cards: [0, 1, 2].map(s => C(k, s)) }); render(); }
      return { size: ui.mw, zones: [...ui.zone.values()].join('') }; }, n);
    await p.waitForTimeout(300); await p.screenshot({ path: `shots/space-${tag}-${n}.png` }); console.log(tag, n, 'groups -> card size', r.size, 'areas', r.zones);
  }
  console.log('errors', errs); await b.close();
})();
