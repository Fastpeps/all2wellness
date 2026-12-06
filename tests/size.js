// Recreate Dustin's round-9 table (portrait Android) and report the table card size and each zone's box.
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://localhost:4173';
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 410, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]');
  for (let n = 2; n <= 4; n++) { await p.click('[data-act="addbot"]'); await p.waitForFunction(k => document.querySelectorAll('.pl[data-seat]').length === k, n); }
  await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    ui.busy = true; const run = (s, a, n) => Array.from({ length: n }, (_, k) => ({ id: 900 + s * 50 + a + k, r: a + k, s }));
    const set = (r, n) => Array.from({ length: n }, (_, k) => ({ id: 700 + r * 5 + k, r, s: k }));
    // seats: me=0, then 1,2,3 = l, t, r
    V.melds = [{ owner: 2, cards: set(13, 4) }, { owner: 2, cards: set(4, 3) }, { owner: 1, cards: run(0, 7, 4) }, { owner: 1, cards: run(1, 7, 3) },
      { owner: 0, cards: run(0, 10, 4) }, { owner: 0, cards: set(6, 3) }, { owner: 0, cards: run(3, 9, 5) }];
    V.players[0].hand = V.players[0].hand.slice(0, 4); render();
    const box = s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height)] };

    return { mw: getComputedStyle(document.querySelector('.zm')).getPropertyValue('--mw'), style: document.querySelector('.mid').style.cssText,
      mid: box('.mid'), tbl: box('.tbl'), cls: document.querySelector('.tbl').className, memo: [...layoutMemo.values()] };
  });
  console.log(JSON.stringify(r, null, 1)); await p.screenshot({ path: 'tests/size.png' }); await b.close();
})();
