const E=require('../engine.js');
function setup(meld,type,card){const g=E.create('TEST','player000','A',{}); E.join(g,'player001','B'); E.start(g,'player000'); const p=g.players[g.turn];
  p.opened=true; g.drew=true; g.melds=[{owner:0,type,cards:meld}]; p.hand=[card,{id:900,r:5,s:0},{id:901,r:9,s:1}]; return {g,p};}
const J={id:52,r:0,s:-1};
let t;
t=setup([{id:1,r:5,s:1},J,{id:3,r:7,s:1}],'run',{id:500,r:6,s:1}); E.add(t.g,t.p.pid,0,[500]); console.log('run swap:',t.p.hand.some(c=>c.r===0), t.g.melds[0].cards.map(c=>c.r).join(','), t.g.last);
t=setup([{id:1,r:5,s:1},J,{id:3,r:7,s:1}],'run',{id:500,r:6,s:2}); try{E.add(t.g,t.p.pid,0,[500]);console.log('WRONG')}catch(e){console.log('wrong suit refused:',e.message)}
t=setup([{id:1,r:5,s:1},J,{id:3,r:7,s:1}],'run',{id:500,r:8,s:1}); E.add(t.g,t.p.pid,0,[500]); console.log('8 just extends, joker stays on table:',!t.p.hand.some(c=>c.r===0), t.g.melds[0].cards.length);
t=setup([{id:1,r:12,s:0},{id:2,r:13,s:0},J],'run',{id:500,r:1,s:0}); E.add(t.g,t.p.pid,0,[500]); console.log('Q K joker -> ace swap:',t.p.hand.some(c=>c.r===0), t.g.melds[0].cards.length);
t=setup([J,{id:2,r:2,s:0},{id:3,r:3,s:0}],'run',{id:500,r:1,s:0}); E.add(t.g,t.p.pid,0,[500]); console.log('joker 2 3 -> ace swap:',t.p.hand.some(c=>c.r===0));
t=setup([{id:1,r:7,s:0},{id:2,r:7,s:1},J],'set',{id:500,r:7,s:3}); E.add(t.g,t.p.pid,0,[500]); console.log('set swap:',t.p.hand.some(c=>c.r===0), t.g.melds[0].cards.length);
t=setup([{id:1,r:7,s:0},{id:2,r:7,s:1},J],'set',{id:500,r:7,s:1}); try{E.add(t.g,t.p.pid,0,[500]);console.log('WRONG')}catch(e){console.log('same suit refused:',e.message)}
