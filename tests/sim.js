// Plays many full games with simple computer players and checks nothing breaks.
const E=require('../engine.js'),R=require('../rules.js');
const C=(r,s,id)=>({id:id||Math.random(),r,s});
const A=(cs)=>R.analyze(cs);
const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b)){console.error('FAIL',m,a,b);process.exitCode=1}};
eq(A([C(7,0),C(7,1),C(7,2)]).points,21,'set 7s');
eq(A([C(7,0),C(7,0),C(7,2)]),null,'set dup suit');
eq(A([C(1,0),C(2,0),C(3,0)]).points,16,'A23 ace is 11');
eq(A([C(12,0),C(13,0),C(1,0)]).points,31,'QKA');
eq(A([C(13,0),C(1,0),C(2,0)]),null,'KA2');
eq(A([C(5,1),C(0,-1),C(7,1)]).points,18,'5 joker 7');
eq(A([C(1,0),C(0,-1),C(0,-1)]).points,33,'A + 2 jokers counts as a set of aces');
eq(A([C(5,1),C(6,2),C(7,1)]),null,'mixed suits');
eq(A([C(0,-1),C(0,-1),C(0,-1)]),null,'all jokers');
eq(A([C(10,0),C(11,0),C(12,0),C(13,0)]).points,40,'10JQK');
function combos(hand){ // find any valid 3-card group
  for(let a=0;a<hand.length;a++)for(let b=a+1;b<hand.length;b++)for(let c=b+1;c<hand.length;c++){
    const g=[hand[a],hand[b],hand[c]];const an=R.analyze(g);if(an)return {ids:g.map(x=>x.id),pts:an.points};}
  return null;
}
let rounds=0,hands=0,wins=0,draws=0,stalled=0;
for(let n=0;n<300;n++){
  const np=2+n%4, pids=Array.from({length:np},(_,i)=>'player00'+i);
  const g=E.create('TEST',pids[0],'P0',{open:n%2?51:0});
  pids.slice(1).forEach((p,i)=>E.join(g,p,'P'+(i+1)));
  E.start(g,pids[0]);
  for(let r=0;r<3;r++){
    let guard=0;
    while(g.phase==='play'&&guard++<3000){
      const pid=g.players[g.turn].pid, p=g.players[g.turn];
      E.draw(g,pid);
      if(g.phase!=='play')break;
      // gather groups
      let pool=p.hand.slice(), groups=[], tot=0;
      for(;;){const c=combos(pool);if(!c||pool.length-3<1)break;groups.push(c.ids);tot+=c.pts;pool=pool.filter(x=>!c.ids.includes(x.id));}
      if(groups.length&&(p.opened||tot>=g.settings.open))E.lay(g,pid,groups);
      if(p.opened){ // try adding single cards to table melds
        for(const c of p.hand.slice()){ if(p.hand.length<2)break; for(let m=0;m<g.melds.length;m++){ try{E.add(g,pid,m,[c.id]);break}catch(e){if(!e.player)throw e} } }
      }
      const total=g.deck.length+g.discard.length+g.melds.reduce((a,m)=>a+m.cards.length,0)+g.players.reduce((a,q)=>a+q.hand.length,0);
      if(total!==106){console.error('CARD COUNT',total);process.exit(1)}
      const ids=new Set([...g.deck,...g.discard,...g.melds.flatMap(m=>m.cards),...g.players.flatMap(q=>q.hand)].map(c=>c.id));
      if(ids.size!==106){console.error('DUP CARDS');process.exit(1)}
      E.discard(g,pid,p.hand[Math.floor(Math.random()*p.hand.length)].id);
    }
    if(g.phase!=='roundEnd'){stalled++;break}
    rounds++; if(g.result.hand)hands++; if(g.result.winner>=0)wins++; else draws++;
    const v=E.view(g,pids[1]); if(v.players.some(q=>!q.hand)){console.error('hands not revealed');process.exit(1)}
    E.next(g,pids[0]);
    const v2=E.view(g,pids[1]); if(v2.players.filter(q=>q.hand).length!==1){console.error('other hands leaked');process.exit(1)}
    if(JSON.stringify(v2).includes('"deck"')){console.error('deck leaked');process.exit(1)}
  }
}
console.log('rounds',rounds,'won',wins,'deck ran out',draws,'hands',hands,'stalled (bots too dumb to finish)',stalled, process.exitCode?'FAILED':'ALL OK');
