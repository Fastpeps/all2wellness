const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext(devices['iPhone 13']); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:4173'); await p.fill('#name', 'Dustin'); await p.click('[data-act=create]'); await p.waitForTimeout(900);
  for (let k = 0; k < 3; k++) { await p.click('[data-act=addbot] >> nth=0'); await p.waitForTimeout(700); }
  await p.screenshot({ path: 'shots/set-1-lobby.png' });
  await p.click('.rset'); await p.waitForTimeout(500);
  await p.click('[data-act=rule][data-k=rounds][data-v="5"]'); await p.waitForTimeout(300);
  await p.click('[data-act=rule][data-k=open][data-v="41"]'); await p.waitForTimeout(1800);
  await p.screenshot({ path: 'shots/set-2-sheet.png' });
  console.log('saved on server:', await p.evaluate(() => JSON.stringify({ r: V.settings.rounds, o: V.settings.open })));
  // a second player sees the choice but can't change it
  const c2 = await b.newContext(devices['iPhone 13']); const q = await c2.newPage(); q.on('pageerror', e => errs.push(e.message));
  const code = await p.evaluate(() => V.code);
  await q.goto('http://localhost:4173/?g=' + code); await q.waitForTimeout(800);
  if (await q.$('#name')) { await q.fill('#name', 'Mo'); const j = await q.$('[data-act=join]'); if (j) await j.click(); else { await q.fill('#code', code); await q.click('[data-act=join]'); } await q.waitForTimeout(1500); }
  await q.click('.rset'); await q.waitForTimeout(500);
  console.log('guest buttons disabled:', await q.$$eval('[data-act=rule]', bs => bs.every(x => x.disabled)), 'guest sees', await q.evaluate(() => V && V.settings.rounds));
  await q.screenshot({ path: 'shots/set-3-guest.png' });
  await p.keyboard.press('Escape'); await p.evaluate(() => { ui.sheet = null; render(); });
  await p.click('[data-act=start]'); await p.waitForTimeout(3200);
  console.log('top bar:', await p.textContent('.topbar .title'));
  await p.evaluate(() => { window.poll = () => {}; V.phase = 'over'; V.players.forEach((x, i) => x.score = [-40, 210, 95, 160][i] ?? 50); V.history = [[-30, 100, 20, 60], [-10, 110, 75, 100]]; V.result = { winner: 0, hand: false, row: V.history[1] }; V.last = 'Dustin went out.'; ui.sheet = null; render(); });
  await p.waitForTimeout(700); await p.screenshot({ path: 'shots/set-4-over.png' });
  console.log('errors', errs); await b.close();
})();
