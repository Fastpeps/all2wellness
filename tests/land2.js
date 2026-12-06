// Sideways tables at 2-5 players, empty and with groups, plus upright at 5 players.
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://localhost:4173';
(async () => {
  const b = await chromium.launch(); const shots = [];
  for (const bots of [1, 2, 4]) {
    const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]');
    for (let n = 2; n <= bots + 1; n++) { await p.click('[data-act="addbot"]'); await p.waitForFunction(k => document.querySelectorAll('.pl[data-seat]').length === k, n); }
    await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play'); await p.waitForTimeout(2600);
    await p.evaluate(() => { ui.busy = true; render(); }); await p.screenshot({ path: `tests/l2-${bots}-empty.png` });
    const mw = await p.evaluate(() => {
      const run = (s, a, n) => Array.from({ length: n }, (_, k) => ({ id: 900 + s * 50 + a + k, r: a + k, s })), set = (r, n) => Array.from({ length: n }, (_, k) => ({ id: 700 + r * 5 + k, r, s: k }));
      V.melds = V.players.flatMap((_, o) => [{ owner: o, cards: run(o % 4, 2 + o, 4) }, { owner: o, cards: set(9 + o, 3) }].concat(o === 0 ? [{ owner: 0, cards: run(3, 8, 5) }] : []));
      render(); return getComputedStyle(document.querySelector('.zm')).getPropertyValue('--mw');
    });
    console.log(bots + 1, 'players sideways, table card size', mw); await p.screenshot({ path: `tests/l2-${bots}-full.png` });
  }
  await b.close();
})();
