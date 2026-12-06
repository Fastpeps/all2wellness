const {chromium,devices}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  const mk=async()=>{const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const p=await c.newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('console error',m.text())});return p};
  const A=await mk(),B=await mk();
  await A.goto('https://hand-card-game.vercel.app/');await A.fill('#name','Dustin');
  await A.click('.strip [data-act="char"][data-i="5"]');
  await A.screenshot({path:'tests/live-1-home.png'});
  await A.click('[data-act="create"]');await A.waitForSelector('.code');
  const code=(await A.textContent('.code')).trim();console.log('code',code);
  await B.goto('https://hand-card-game.vercel.app/?g='+code);await B.fill('#name','يوسف');await B.click('[data-act="join"]');await B.waitForSelector('.code');console.log('B sees',await B.locator('.lseat:not(.empty)').count(),'err',await B.textContent('.status'));
  await A.waitForFunction(()=>document.querySelectorAll('.lseat:not(.empty)').length===2,null,{timeout:8000});
  await A.screenshot({path:'tests/live-2-lobby.png'});
  await A.click('[data-act="start"]');await A.waitForSelector('#table');await B.waitForSelector('#table',{timeout:8000});
  console.log('A hand',await A.locator('.hand .c').count(),'B hand',await B.locator('.hand .c').count());
  // play 6 turns: whoever's turn draws then discards first card
  for(let i=0;i<6;i++){
    const P=(await A.locator('.pile.go[data-act="draw"]').count())?A:B;
    await P.click('.pile.go[data-act="draw"]');await P.waitForSelector('button[data-act="discard"]');
    await P.locator('.hand .c').first().click({position:{x:8,y:30}});await P.click('button[data-act="discard"]');
    await P.waitForFunction(()=>!document.querySelector('button[data-act="discard"]'));
    await (P===A?B:A).waitForSelector('.pile.go[data-act="draw"]',{timeout:8000});
  }
  console.log('turns ok. A hand',await A.locator('.hand .c').count());
  // chat + throw
  await B.click('[data-s="chat"]');await B.fill('#chatbox','مرحبا');await B.click('form[data-form="chat"] button');
  await A.waitForSelector('.bubble',{timeout:8000});
  await A.screenshot({path:'tests/live-3-table-bubble.png'});
  await B.click('.sheet [data-act="close"]');
  await A.click('.opp');await A.waitForSelector('.items');await A.screenshot({path:'tests/live-4-throw-sheet.png'});
  await A.click('[data-item="shoe"]');await A.waitForTimeout(500);await A.screenshot({path:'tests/live-5-throwing.png'});
  await B.waitForSelector('.fly,.mark',{timeout:8000});console.log('throw seen by B');
  await A.click('[data-s="menu"]');await A.click('[data-s="rules"]');await A.screenshot({path:'tests/live-6-rules.png'});
  await B.screenshot({path:'tests/live-7-b-table.png'});
  await b.close();console.log('DONE');
})().catch(e=>{console.error('TEST FAILED',e.message);process.exit(1)});
