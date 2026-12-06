const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, opts] of [['port', devices['iPhone 13']], ['land', { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
    const ctx = await b.newContext(opts); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:4173'); await p.fill('#name', 'دستن'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
    for (let k = 0; k < 3; k++) { await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); }
    await p.click('[data-act=start]'); await p.waitForTimeout(3000);
    await p.evaluate(() => { window.poll = () => {}; V.players.forEach((q, i) => { q.score = [45, 200, 74, 130][i]; }); V.players[1].opened = true; render(); });
    await p.waitForTimeout(300); await p.screenshot({ path: `shots/polish-${tag}.png` });
    console.log(tag, await p.evaluate(() => { const r = document.querySelector('.topbar .icon').getBoundingClientRect(); const cs = [...document.querySelectorAll('.hand .c')].map(c => c.getBoundingClientRect().x); return { icon: [Math.round(r.width), Math.round(r.height)], cardStrip: Math.round(cs[1] - cs[0]) }; }));
  }
  console.log('errors', errs); await b.close();
})();
