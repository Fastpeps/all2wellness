const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone SE'] })).newPage();
  await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]');
  for (let n = 2; n <= 5; n++) { await p.click('[data-act="addbot"]'); await p.waitForFunction(k => document.querySelectorAll('.pl[data-seat]').length === k, n); }
  await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play'); await p.waitForTimeout(1500);
  console.log(await p.evaluate(() => { ui.busy = true;
    const run = (s, a, n) => Array.from({ length: n }, (_, k) => ({ id: 900 + s * 50 + a + k, r: a + k, s }));
    V.melds = [[1,0,2,3],[1,1,7,4],[2,2,2,5],[2,3,6,4],[3,1,9,3],[3,0,10,3],[4,3,8,3],[0,0,2,4],[0,1,5,3]].map(([o,s,a,n]) => ({ owner: o, cards: run(s, a, n) })); render();
    const t = document.querySelector('.tbl'), r = t.getBoundingClientRect();
    const out = [document.querySelector('.mid').getBoundingClientRect().height, r.height, t.className, getComputedStyle(document.querySelector('.zm')).getPropertyValue('--mw')];
    [...t.children].forEach(c => { const q = c.getBoundingClientRect(); out.push(c.className + ' ' + Math.round(q.top - r.top) + '..' + Math.round(q.bottom - r.top)) });
    const s = document.querySelector('.seats').getBoundingClientRect(); out.push('seats h ' + s.height, 'bottom h ' + document.querySelector('.bottom').getBoundingClientRect().height);
    return out.join(' | ') }));
  await b.close();
})();
