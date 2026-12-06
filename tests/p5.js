// Screens for this pass: home picker, a crowded table at 3/4/5 players, the look sheet, cards mid-flight, landscape.
const { chromium, devices } = require('playwright');
const URL = process.argv[2] || 'http://localhost:4173';
const out = n => 'tests/p5-' + n + '.png';
async function game(b, bots, device) {
  const ctx = await b.newContext({ ...devices[device || 'iPhone 13'] }); const p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]');
  for (let n = 2; n <= bots + 1; n++) { await p.click('[data-act="addbot"]'); await p.waitForFunction(k => document.querySelectorAll('.pl[data-seat]').length === k, n); }
  await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play'); await p.waitForTimeout(1500); return p;
}
// Freeze the screen and put a pile of groups on the table (uneven on purpose: one player has lots).
const crowd = (p, per) => p.evaluate(per => {
  ui.busy = true; const run = (s, a, n) => ({ cards: Array.from({ length: n }, (_, k) => ({ id: 900 + s * 50 + a + k, r: a + k, s })) });
  V.melds = []; per.forEach((groups, owner) => groups.forEach(([s, a, n]) => V.melds.push({ owner, ...run(s, a, n) })));
  V.phase = 'play'; render();
}, per);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] }); const h = await ctx.newPage(); await h.goto(URL); await h.screenshot({ path: out('home'), fullPage: true });
  const P3 = [[[0, 2, 4], [1, 5, 3]], [[2, 3, 5]], [[0, 7, 4], [3, 2, 3], [1, 9, 4], [2, 9, 3]]];
  const P4 = [[[0, 2, 4]], [[2, 3, 3]], [[0, 7, 4], [3, 2, 3]], [[1, 2, 5], [3, 6, 4], [2, 9, 3], [0, 10, 3]]];
  const P5 = [[[0, 2, 4], [1, 5, 3]], [[2, 3, 3]], [[0, 7, 4]], [[1, 2, 5], [3, 6, 4]], [[3, 2, 3], [2, 9, 3], [0, 10, 3], [1, 8, 3]]];
  for (const [bots, dev, tag, per] of [[2, 'iPhone 13', '3p', P3], [3, 'iPhone 13', '4p', P4], [4, 'iPhone 13', '5p', P5], [4, 'iPhone SE', '5p-se', P5]]) {
    const p = await game(b, bots, dev); await crowd(p, per); await p.waitForTimeout(300); await p.screenshot({ path: out(tag) });
    if (tag === '4p') {
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500); await p.screenshot({ path: out('land') });
      await p.setViewportSize({ width: 390, height: 664 }); await p.evaluate(() => { ui.sheet = 'me'; render(); }); await p.waitForTimeout(300); await p.screenshot({ path: out('sheet') });
    }
  }
  // cards in flight, real game
  const p = await game(b, 2);
  await p.waitForFunction(() => V.turn === V.me && !V.drew, null, { timeout: 60000 });
  await p.click('button[data-act="draw"]'); await p.waitForTimeout(190); await p.screenshot({ path: out('fly-draw') });
  await p.waitForFunction(() => V.drew); await p.waitForTimeout(600);
  await p.locator('.hand .c').last().click({ position: { x: 8, y: 30 } }); await p.click('button[data-act="discard"]'); await p.waitForTimeout(170); await p.screenshot({ path: out('fly-disc') });
  await p.waitForTimeout(700); await p.screenshot({ path: out('after-disc') });
  await p.waitForFunction(() => V.turn !== V.me && V.drew, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(150); await p.screenshot({ path: out('fly-bot') });
  console.log('done'); await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
