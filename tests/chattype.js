const { chromium, devices } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch(); const errs = [];
  const mk = async () => { const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const host = await mk(); await host.goto(URL); await host.fill('#name', 'Dustin'); await host.click('[data-act=create]'); await host.waitForTimeout(1000);
  const code = await host.evaluate(() => V.code);
  const g = await mk(); await g.goto(URL + '/?g=' + code); await g.waitForTimeout(1000); await g.fill('#name', 'Mo'); await g.click('[data-act=join]'); await g.waitForTimeout(1200);
  await host.click('[data-act=addbot] >> nth=0'); await host.waitForTimeout(600); await host.click('[data-act=start]'); await host.waitForTimeout(2500);
  // bots + the other player keep changing the game while Dustin types slowly
  await host.click('[data-act=sheet][data-s=chat]'); await host.waitForTimeout(400); await host.click('#chatbox');
  const msg = 'hello everyone this is a slow typing test';
  const sameEl = await host.evaluate(() => { window.__box = document.getElementById('chatbox'); return true });
  for (const ch of msg) { await host.keyboard.type(ch); await host.waitForTimeout(110); if (Math.random() < .1) await g.evaluate(() => post({ action: 'chat', q: 1, ar: false })); }
  const r = await host.evaluate(() => ({ value: document.getElementById('chatbox').value, sameBox: window.__box === document.getElementById('chatbox'), focused: document.activeElement.id, msgs: document.querySelectorAll('.sheet .msg').length }));
  await host.keyboard.press('Enter'); await host.waitForTimeout(2500);
  const after = await host.evaluate(() => ({ last: V.chat[V.chat.length - 1].text, msgs: document.querySelectorAll('.sheet .msg').length }));
  console.log('typed fully:', r.value === msg, '| box never rebuilt:', r.sameBox, '| still focused:', r.focused, '| messages from Mo appeared while typing:', r.msgs, '| sent:', after.last === msg, after.msgs, errs);
  await host.click('[data-act=close] >> nth=0', { force: true }).catch(() => {}); await host.waitForTimeout(800);
  console.log('table back after closing chat:', await host.$$eval('.hand .c', x => x.length) > 0);
  await b.close();
})();
