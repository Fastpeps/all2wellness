const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); await p.click('[data-act=start]'); await p.waitForTimeout(3000);
  await p.evaluate(() => { window.poll = () => {}; window.post = x => Promise.resolve();
    const C = (r, s, id) => ({ r, s, id });
    const h = [C(2,2,1),C(13,0,2),C(12,1,3),C(2,2,4),C(6,2,5),C(10,2,6),C(11,2,7),C(6,3,8),C(7,3,9),C(10,3,10),C(10,2,11),C(9,0,12),C(6,1,13),C(7,1,14),C(8,1,15)];
    V.melds = []; V.players[V.me].hand = h; V.turn = V.me; V.drew = true; V.took = null; ui.order = h.map(c => c.id); ui.row2 = new Set([13,14,15]); ui.sel.clear(); ui.newIds = new Set(); ui.dealing = false; render();
    window.log = []; const t0 = performance.now();
    const tick = () => { const e = document.querySelector('.hand .c[data-id="1"]'); if (e) { const cs = getComputedStyle(e), r = e.getBoundingClientRect(); window.log.push([Math.round(performance.now() - t0), cs.opacity, cs.visibility, Math.round(r.x), Math.round(r.y), e.getAnimations().length]) } else window.log.push([Math.round(performance.now() - t0), 'missing']); if (window.log.length < 400) requestAnimationFrame(tick) }; tick(); });
  await p.waitForTimeout(200);
  await p.click('.hand .c[data-id="9"]', { force: true }); await p.waitForTimeout(500);
  const log = await p.evaluate(() => window.log);
  const changes = log.filter((x, i) => i === 0 || JSON.stringify(x.slice(1)) !== JSON.stringify(log[i - 1].slice(1)));
  console.log(changes.slice(0, 30).map(x => x.join(' ')).join('\n'), '\nerrors', errs); await b.close();
})();
