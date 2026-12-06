const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const host = await (await b.newContext(devices['iPhone 13'])).newPage(); host.on('pageerror', e => errs.push(e.message));
  await host.goto(URL); await host.fill('#name', 'Dustin'); await host.click('[data-act=create]'); await host.waitForTimeout(1200);
  const code = await host.evaluate(() => V.code);
  const guest = await (await b.newContext(devices['iPhone 13'])).newPage(); guest.on('pageerror', e => errs.push(e.message));
  await guest.goto(URL + '/?g=' + code); await guest.waitForTimeout(1200);
  await guest.fill('#name', 'Mo'); await guest.click('.pk[data-i="3"]'); await guest.click('[data-act=join]'); await guest.waitForTimeout(1500);
  const before = await guest.evaluate(() => V.players[V.me].avatar[0]);
  await guest.click('.lseat.mine'); await guest.waitForTimeout(500);
  const moods = await guest.$$('.pick.pm');
  await guest.screenshot({ path: 'shots/lobby-avatar-sheet.png' });
  await guest.click('.pick.pc .pk[data-i="9"]'); await guest.waitForTimeout(2500);
  const hostSees = await host.evaluate(() => V.players.map(p => p.name + ':' + p.avatar[0]).join(' '));
  console.log('guest picked character 3 on joining:', before === 3, '| picker opened from own seat, mood row hidden:', moods.length === 0, '| host now sees:', hostSees, '| errors', errs);
  await b.close();
})();
