const {chromium,devices}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  const mk=async()=>{const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const p=await c.newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('console error',m.text())});return p};
  const A=await mk(),B=await mk();
  await A.goto('http://localhost:4173/');await A.fill('#name','Dustin');
  await A.click('[data-av="1"][data-d="1"]');await A.click('[data-av="5"][data-d="1"]');
  await A.screenshot({path:'tests/1-home.png'});
  await A.click('[data-act="create"]');await A.waitForSelector('.code');
  const code=(await A.textContent('.code')).trim();console.log('code',code);
  await B.goto('http://localhost:4173/?g='+code);await B.fill('#name','يوسف');await B.click('[data-act="join"]');await B.waitForSelector('.code');
  await A.waitForFunction(()=>document.querySelectorAll('.pl[data-seat]').length===2,null,{timeout:8000});
  await A.screenshot({path:'tests/2-lobby.png'});
  await A.click('[data-act="start"]');await A.waitForSelector('#table');await B.waitForSelector('#table',{timeout:8000});
  console.log('A hand',await A.locator('.hand .c').count(),'B hand',await B.locator('.hand .c').count());
  // play 6 turns: whoever's turn draws then discards first card
  for(let i=0;i<6;i++){
    const P=(await A.locator('button[data-act="draw"]:not(.pile)').count())?A:B;
    await P.click('button[data-act="draw"]:not(.pile)');await P.waitForSelector('button[data-act="discard"]');
    await P.locator('.hand .c').first().click();await P.click('button[data-act="discard"]');
    await P.waitForFunction(()=>!document.querySelector('button[data-act="discard"]'));
    await (P===A?B:A).waitForSelector('button[data-act="draw"]:not(.pile)',{timeout:8000});
  }
  console.log('turns ok. A hand',await A.locator('.hand .c').count());
  // chat + throw
  await B.click('[data-s="chat"]');await B.fill('#chatbox','مرحبا');await B.click('form[data-form="chat"] button');
  await A.waitForSelector('.bubble',{timeout:8000});
  await A.screenshot({path:'tests/3-table-bubble.png'});
  await B.click('.sheet [data-act="close"]');
  await A.click('.opp');await A.waitForSelector('.items');await A.screenshot({path:'tests/4-throw-sheet.png'});
  await A.click('[data-item="shoe"]');await A.waitForTimeout(500);await A.screenshot({path:'tests/5-throwing.png'});
  await B.waitForSelector('.splat,.fly',{timeout:8000});console.log('throw seen by B');
  await A.click('[data-s="menu"]');await A.click('[data-s="rules"]');await A.screenshot({path:'tests/6-rules.png'});
  await B.screenshot({path:'tests/7-b-table.png'});
  await b.close();console.log('DONE');
})().catch(e=>{console.error('TEST FAILED',e.message);process.exit(1)});
