// Bot-only Hearts games plus rule checks: every game finishes, 26 points go out each round, rules hold.
const E = require('../engine.js'), H = require('../hearts.js');
let unfinished = 0, bad = 0, rounds = 0, moons = 0, firstOk = 0;
for (let k = 0; k < 200; k++) {
  const g = E.create('H' + k, 'h', 'Host'); E.setGame(g, 'h', 'hearts'); E.start(g, 'h'); g.players[0].bot = true;
  let n = 0;
  while (g.phase !== 'over' && n++ < 20000) {
    if (g.phase === 'roundEnd') { rounds++; if (g.result.moon >= 0) moons++; if (g.result.row.reduce((a, b) => a + b, 0) !== (g.result.moon >= 0 ? 78 : 26)) bad++; E.next(g, 'h'); continue; }
    if (g.stage === 'pass') { E.pass(g, 'h', g.players[0].hand.slice(0, 3).map(c => c.id)); continue; }
    if (g.trickNo === 0 && g.trick.length === 0) { if (!g.players[g.turn].hand.some(c => c.r === 2 && c.s === 3)) bad++; else firstOk++; }
    const cnt = g.players.reduce((a, q) => a + q.hand.length, 0) + (g.trick.length < 4 ? g.trick.length : 0);
    E.botTurn(g);
  }
  if (g.phase !== 'over') unfinished++;
}
// rule checks
const g = E.create('R', 'h', 'Host'); E.setGame(g, 'h', 'hearts'); E.start(g, 'h');
const c = (r, s, id) => ({ id, r, s });
g.stage = 'trick'; g.trickNo = 1; g.trick = []; g.broken = false; g.turn = 0;
g.players[0].hand = [c(5, 1, 1), c(9, 2, 2)];
let msg = ''; try { E.play(g, g.players[0].pid, 1) } catch (e) { msg = e.message }
g.trickNo = 0; g.trick = [{ seat: 3, card: c(2, 3, 9) }]; g.players[0].hand = [c(5, 1, 1), c(12, 0, 3), c(9, 2, 2)];
let msg2 = ''; try { E.play(g, g.players[0].pid, 1) } catch (e) { msg2 = e.message }
console.log('games 200 unfinished', unfinished, 'problems', bad, 'rounds', rounds, 'moons', moons, '| lead heart:', msg, '| first trick heart:', msg2);
