// Rummy: host picks it in the waiting room, a guest and a bot join, everyone plays until a round ends.
const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const mk = async d => { const p = await (await b.newContext(devices[d])).newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const host = await mk('iPhone 13'); await host.goto(URL); await host.fill('#name', 'Dustin'); await host.click('[data-act=create]'); await host.waitForTimeout(1000);
  const code = await host.evaluate(() => V.code);
  const g = await mk('iPhone SE'); await g.goto(URL + '/?g=' + code); await g.waitForTimeout(800); await g.fill('#name', 'Areej'); await g.click('[data-act=join]'); await g.waitForTimeout(1000);
  await host.click('[data-act=game][data-k=rummy]'); await host.waitForTimeout(800);
  await host.click('[data-act=addbot]'); await host.waitForTimeout(800);
  await host.screenshot({ path: 'shots/rummy-lobby.png' });
  await g.waitForTimeout(2000);
  const guestKind = await g.evaluate(() => V.kind + ' ' + document.querySelector('.gpick .on').textContent.trim() + ' ' + document.querySelector('.rset').textContent.trim());
  await g.screenshot({ path: 'shots/rummy-lobby-guest.png' });
  await host.click('[data-act=start]'); await host.waitForTimeout(2500); await g.waitForTimeout(1500);
  const sizes = await host.evaluate(() => V.players.map(p => p.count));
  await host.screenshot({ path: 'shots/rummy-table.png' }); await g.screenshot({ path: 'shots/rummy-table-guest.png' });
  // Humans play simple turns through the server (draw, discard first card); the bot plays itself.
  const turnFor = async p => p.evaluate(async () => {
    if (V.phase !== 'play' || V.turn !== V.me) return false;
    const call = async body => { const r = await fetch('/api/game', { method: 'POST', body: JSON.stringify(Object.assign({ code: V.code, pid: LS.get('hand-pid', null) || window.PID }, body)) }); return r.json(); };
    return true;
  });
  let rounds = 0;
  for (let k = 0; k < 400 && rounds < 1; k++) {
    for (const p of [host, g]) {
      await p.evaluate(async () => {
        if (!V || V.phase !== 'play' || V.turn !== V.me) return;
        if (!V.drew) { document.querySelector('.pile[data-act=draw]')?.click(); return; }
      });
      await p.waitForTimeout(250);
      await p.evaluate(async () => {
        if (!V || V.phase !== 'play' || V.turn !== V.me || !V.drew) return;
        const me = V.players[V.me]; const c = me.hand.find(x => x.id !== V.took) || me.hand[0];
        ui.sel = new Set([c.id]); render(); document.querySelector('[data-act=discard]')?.click();
      });
      await p.waitForTimeout(250);
    }
    const ph = await host.evaluate(() => V.phase);
    if (ph === 'roundEnd' || ph === 'over') rounds++;
  }
  await host.waitForTimeout(1500); await g.waitForTimeout(1500);
  await host.screenshot({ path: 'shots/rummy-end.png' }); await g.screenshot({ path: 'shots/rummy-end-guest.png' });
  const end = await host.evaluate(() => ({ phase: V.phase, last: V.last, scores: V.players.map(p => p.score), result: V.result }));
  console.log('guest sees:', guestKind, '| hand sizes:', sizes, '| end:', JSON.stringify(end), '| errors:', errs);
  await b.close();
})();
