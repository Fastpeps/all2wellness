const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opts] of [['port', devices['iPhone 13']], ['land', { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }]]) {
    const ctx = await b.newContext(opts); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
    for (let k = 0; k < 2; k++) { await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); }
    await p.click('[data-act=start]'); await p.waitForTimeout(3000);
    await p.evaluate(() => { window.poll = () => {}; V.melds = []; V.players.forEach(p => p.opened = true); window._id = 900; render(); });
    const rec = [];
    for (let n = 1; n <= 10; n++) {
      const r = await p.evaluate(n => { const C = (r, s) => ({ r, s, id: window._id++ });
        V.melds.push(n % 3 ? { id: n, owner: 0, type: 'run', cards: Array.from({ length: 3 + n % 3 }, (_, k) => C(2 + k + n % 5, n % 4)) } : { id: n, owner: 1, type: 'set', cards: [0, 1, 2].map(s => C(n, s)) });
        render(); const q = el => { const r = el.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width)] };
        return { deck: q(document.querySelector('.piles')), first: q(document.querySelector('.meld[data-mid="1"]')), mw: ui.mw, zones: [...ui.zone.values()].join('') };
      }, n);
      await p.waitForTimeout(150); rec.push(r);
      if (n === 5 || n === 10) await p.screenshot({ path: `shots/stable-${tag}-${n}.png` });
    }
    // four of a kind leaves: remove meld 3 and check nothing else moved
    const before = rec[rec.length - 1];
    const after = await p.evaluate(() => { V.melds = V.melds.filter(m => m.id !== 3); render(); const q = el => { const r = el.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)] }; return { deck: q(document.querySelector('.piles')), first: q(document.querySelector('.meld[data-mid="1"]')), mw: ui.mw }; });
    console.log(tag); rec.forEach((r, i) => console.log(i + 1, 'deck', r.deck.join(','), 'first', r.first.join(','), 'size', r.mw, r.zones)); console.log('after removal', JSON.stringify(after));
  }
  console.log('errors', errs); await b.close();
})();
