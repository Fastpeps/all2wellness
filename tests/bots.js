const E=require('../engine.js');
let rounds=0,won=0,out=0,hands=0,turnsTot=0;
for(let n=0;n<300;n++){
  const g=E.create('TEST','player000','Me',{});
  const nb=1+n%4; for(let i=0;i<nb;i++)E.addBot(g,'player000');
  g.players[0].bot=true; // let the bot brain play the human seat too
  E.start(g,'player000');
  let guard=0; while(g.phase==='play'&&guard++<2000){ if(!E.botTurn(g))throw new Error('no bot'); 
    const total=g.deck.length+g.discard.length+g.melds.reduce((a,m)=>a+m.cards.length,0)+g.players.reduce((a,q)=>a+q.hand.length,0)+(g.cleared||0)*4; if(total!==106)throw new Error('count '+total);}
  if(g.phase!=='roundEnd'){console.log('STALL',g.turnNo,g.deck.length,g.discard.length,JSON.stringify(g.players.map(p=>[p.opened,p.hand.map(c=>c.r+'/'+c.s).join(' ')])),g.melds.length);process.exit(1)}
  rounds++; turnsTot+=g.turnNo/g.players.length; g.result.winner>=0?won++:out++; if(g.result.hand)hands++;
}
console.log('rounds',rounds,'someone went out',won,'deck ran out',out,'hands',hands,'avg turns each',(turnsTot/rounds).toFixed(1));
