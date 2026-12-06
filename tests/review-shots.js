// Screens for a design review: home, lobby, table at 2/3/5 players, my turn with selection, a thrown item, round end, chat, throw menu.
const { chromium, devices } = require('playwright');
const URL = process.argv[2] || 'https://hand-card-game.vercel.app';
const out = n => 'tests/rv-' + n + '.png';
async function addBots(p, bots) {
  for (let n = 2; n <= bots + 1; n++) { await p.click('[data-act="addbot"]'); await p.waitForFunction(k => document.querySelectorAll('.pl[data-seat]').length === k, n); }
}
async function game(b, bots, tag, device) {
  const ctx = await b.newContext({ ...devices[device || 'iPhone 13'] }); const p = await ctx.newPage();
  await p.goto(URL); await p.fill('#name', 'Dustin');
  if (tag === 'a') await p.screenshot({ path: out('home') });
  await p.click('[data-act="create"]');
  await addBots(p, bots);
  if (tag === 'a') await p.screenshot({ path: out('lobby') });
  await p.click('[data-act="start"]'); await p.waitForFunction(() => V && V.phase === 'play'); await p.waitForTimeout(2200);
  return p;
}
async function myTurn(p) { await p.waitForFunction(() => V.phase !== 'play' || (V.turn === V.me && !V.drew), null, { timeout: 40000 }); return p.evaluate(() => V.phase === 'play'); }
async function playTurn(p) {
  await p.click('button[data-act="draw"]'); await p.waitForFunction(() => V.drew || V.phase !== 'play');
  if (await p.evaluate(() => V.phase) !== 'play') return;
  await p.waitForTimeout(400); await p.locator('.hand .c').last().click({ position: { x: 30, y: 30 } });
  await p.click('button[data-act="discard"]'); await p.waitForFunction(() => V.turn !== V.me || V.phase !== 'play');
}
(async () => {
  const b = await chromium.launch();
  const p = await game(b, 2, 'a');
  if (await myTurn(p)) { await p.waitForTimeout(1600); await p.screenshot({ path: out('3p-myturn') }); }
  for (let t = 0; t < 5 && await myTurn(p); t++) await playTurn(p);
  if (await myTurn(p)) {
    await p.click('button[data-act="draw"]'); await p.waitForFunction(() => V.drew); await p.waitForTimeout(500);
    for (const i of [0, 1, 2]) await p.locator('.hand .c').nth(i).click({ position: { x: 8, y: 30 } });
    await p.screenshot({ path: out('3p-selecting') });
  }
  await p.evaluate(() => { fling({ from: 1, to: V.me, item: 'tomato' }); fling({ from: V.me, to: 2, item: 'bomb' }); });
  await p.waitForTimeout(900); await p.screenshot({ path: out('3p-throw') });
  await p.evaluate(() => { ui.sheet = 'throw'; ui.target = 1; render(); }); await p.screenshot({ path: out('throw-menu') });
  await p.evaluate(() => { ui.sheet = 'chat'; render(); }); await p.screenshot({ path: out('chat') });
  await p.evaluate(() => { ui.sheet = null; render(); });
  const q = await game(b, 1, 'b'); await q.screenshot({ path: out('2p') });
  const r = await game(b, 4, 'c'); await r.screenshot({ path: out('5p') });
  for (let t = 0; t < 40 && await myTurn(r); t++) await playTurn(r);
  await r.waitForTimeout(3000); await r.screenshot({ path: out('roundend') });
  const s = await game(b, 3, 'd', 'iPhone SE'); await s.screenshot({ path: out('small-4p') });
  console.log('done'); await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
