// One phone plus two bots on a real site: bots must take their turns by themselves.
const { chromium, devices } = require('playwright');
const URL = process.argv[2] || 'http://localhost:4173';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
  p.on('console', m => m.type() === 'error' && console.log('console error', m.text()));
  await p.goto(URL); await p.fill('#name', 'Dustin'); await p.click('[data-act="create"]');
  for (let n = 2; n <= 4; n++) { await p.click('[data-act="addbot"] >> nth=0'); await p.waitForFunction(k => document.querySelectorAll('.lseat:not(.empty)').length === k, n); }
  await p.waitForFunction(() => document.querySelectorAll('.lseat:not(.empty)').length === 4);
  await p.click('[data-act="removebot"]'); await p.waitForFunction(() => document.querySelectorAll('.lseat:not(.empty)').length === 3);
  console.log('lobby', await p.$$eval('.lseat:not(.empty)', x => x.map(y => y.textContent.trim()).join(' | ')));
  await p.screenshot({ path: 'tests/bot-lobby.png' });
  await p.click('[data-act="start"]');
  for (let t = 0; t < 3; t++) {
    await p.waitForFunction(() => V && V.phase === 'play' && V.turn === V.me && !V.drew || (V && V.phase === 'roundEnd'), null, { timeout: 30000 });
    if (await p.evaluate(() => V.phase) !== 'play') break;
    await p.click('[data-act="draw"]'); await p.waitForFunction(() => V.drew);
    await p.locator('.hand .c').last().click({ position: { x: 8, y: 30 } }); await p.click('button[data-act="discard"]');
    await p.waitForFunction(() => V.turn !== V.me || V.phase !== 'play');
    console.log('my turn', t + 1, 'done; bots hold', await p.evaluate(() => V.players.filter(x => x.bot).map(x => x.count).join(',')));
  }
  await p.screenshot({ path: 'tests/bot-table.png' });
  console.log('DONE'); await b.close();
})().catch(e => { console.log('FAIL', e.stack.split('\n').filter(l=>/bot-live/.test(l)).join(' '), e.message.slice(0,150)); process.exit(1); });
