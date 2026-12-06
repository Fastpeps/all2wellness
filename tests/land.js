const { chromium, devices } = require('playwright');
const URL = process.argv[2] || 'http://localhost:4173';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13 landscape'] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]');
  for (let n = 2; n <= 4; n++) { await p.click('[data-act="addbot"]'); await p.waitForFunction(k => document.querySelectorAll('.pl[data-seat]').length === k, n); }
  await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play');
  for (let t = 0; t < 6; t++) {
    await p.waitForFunction(() => V.phase !== 'play' || (V.turn === V.me && !V.drew), null, { timeout: 40000 });
    if (await p.evaluate(() => V.phase) !== 'play') break;
    await p.click('button[data-act="draw"]'); await p.waitForFunction(() => V.drew || V.phase !== 'play');
    if (await p.evaluate(() => V.phase) !== 'play') break;
    await p.waitForTimeout(300); await p.locator('.hand .c').last().click({ position: { x: 30, y: 30 } }); await p.click('button[data-act="discard"]');
    await p.waitForFunction(() => V.turn !== V.me || V.phase !== 'play');
  }
  await p.waitForTimeout(1800); await p.screenshot({ path: 'tests/rv-land.png' });
  await p.evaluate(() => { ui.sheet = 'style'; render(); }); await p.waitForTimeout(400); await p.screenshot({ path: 'tests/rv-land-style.png' });
  const q = await (await b.newContext({ ...devices['iPhone 13'] })).newPage(); q.on('pageerror', e => errs.push(e.message));
  await q.goto(URL); await q.fill('#name', 'Dustin'); await q.click('[data-act="create"]'); await q.click('[data-act="addbot"]'); await q.waitForFunction(() => document.querySelectorAll('.pl[data-seat]').length === 2);
  await q.click('[data-act="start"]'); await q.waitForFunction(() => V && V.phase === 'play'); await q.waitForTimeout(1500);
  await q.click('.me'); await q.waitForTimeout(400); await q.screenshot({ path: 'tests/rv-mesheet.png' });
  await q.click('[data-act="mood"][data-i="6"]'); await q.waitForTimeout(1200);
  const seen = await q.evaluate(() => moodOf(V.players[V.me].avatar)); console.log('mood saved on server (6 = Angry):', seen);
  await q.evaluate(() => { ui.sheet = 'style'; render(); }); await q.click('[data-act="pref"][data-k="face"][data-v="four"]'); await q.click('[data-act="pref"][data-k="back"][data-v="navy"]'); await q.click('[data-act="pref"][data-k="table"][data-v="royal"]');
  await q.waitForTimeout(300); await q.screenshot({ path: 'tests/rv-style.png' });
  await q.click('.sheet [data-act="close"]'); await q.waitForTimeout(300); await q.screenshot({ path: 'tests/rv-royal.png' });
  console.log('errors', errs); await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
