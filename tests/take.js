const E=require('../engine.js');
const g=E.create('TEST','player000','A',{}); E.join(g,'player001','B'); E.start(g,'player000');
const p=g.players[g.turn], pid=p.pid; const top=g.discard[g.discard.length-1].id;
E.take(g,pid); let err=''; try{E.discard(g,pid,p.hand[0].id)}catch(e){err=e.message} console.log('discard blocked:',err);
const deckBefore=g.deck.length; E.putback(g,pid); console.log('top back:',g.discard[g.discard.length-1].id===top,'drew:',g.deck.length===deckBefore-1,'hand',p.hand.length,g.last);
err='';try{E.take(g,pid)}catch(e){err=e.message} console.log('retake blocked:',err);
E.discard(g,pid,p.hand[0].id); console.log('turn moved:',g.players[g.turn].pid!==pid, 'noTake reset',g.noTake===false);
