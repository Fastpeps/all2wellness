// Bot-only Rummy 500 games: every game must finish, digging and putting back included, with the 52 cards always accounted for.
const E = require('../engine.js');
let unfinished = 0, bad = 0, puts = 0, rounds = 0;
for (let k = 0; k < 200; k++) {
  const g = E.create('T' + k, 'h', 'Host'); E.setGame(g, 'h', 'rummy');
  for (let i = 0; i < 1 + k % 4; i++) E.addBot(g, 'h');
  E.start(g, 'h'); let n = 0;
  while (g.phase !== 'over' && n++ < 40000) {
    if (g.phase === 'roundEnd') { rounds++; E.next(g, 'h'); continue; }
    const p = g.players[g.turn];
    if (!p.bot) { // the host plays like a bot, but sometimes digs then puts back
      if (!g.drew && g.discard.length > 1 && Math.random() < .3) { try { E.take(g, 'h', 1); E.putback(g, 'h'); puts++; if (g.drew) bad++; } catch (e) {} }
      p.bot = true; E.botTurn(g); p.bot = false; continue;
    }
    E.botTurn(g);
    const cnt = g.deck.length + g.discard.length + g.players.reduce((a, q) => a + q.hand.length, 0) + g.melds.reduce((a, m) => a + m.cards.length, 0);
    if (g.phase === 'play' && cnt !== 52) { bad++; break; }
  }
  if (g.phase !== 'over') unfinished++;
}
console.log('games 200 unfinished', unfinished, 'problems', bad, 'put-backs', puts, 'rounds', rounds);
