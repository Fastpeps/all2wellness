// Bot-only Tarneeb games plus rule checks: every game finishes, bidding/trump/scoring follow the rules.
const E = require('../engine.js'), T = require('../tarneeb.js');
let unfinished = 0, bad = 0, rounds = 0, made = 0, redeals = 0, bids = {};
for (let k = 0; k < 200; k++) {
  const g = E.create('T' + k, 'h', 'Host'); E.setGame(g, 'h', 'tarneeb'); E.start(g, 'h'); g.players[0].bot = true;
  let n = 0;
  while (g.phase !== 'over' && n++ < 20000) {
    if (g.phase === 'roundEnd') {
      rounds++; const r = g.result; if (r.made) made++; bids[r.bid] = (bids[r.bid] || 0) + 1;
      if (r.took[0] + r.took[1] !== 13) bad++;
      if (r.made && (r.points[r.bidTeam] !== r.took[r.bidTeam] || r.points[1 - r.bidTeam] !== 0)) bad++;
      if (!r.made && (r.points[r.bidTeam] !== -r.bid || r.points[1 - r.bidTeam] !== r.took[1 - r.bidTeam])) bad++;
      E.next(g, 'h'); continue;
    }
    if (/Everyone passed/.test(g.last)) redeals++;
    E.botTurn(g);
  }
  if (g.phase !== 'over') unfinished++;
}
// rule checks
const c = (r, s, id) => ({ id, r, s });
const g = E.create('R', 'h', 'Host'); E.setGame(g, 'h', 'tarneeb'); E.start(g, 'h');
const pid = i => g.players[i].pid, t0 = g.turn;
E.bid(g, pid(t0), 8);
let m1 = ''; try { E.bid(g, pid(g.turn), 8) } catch (e) { m1 = e.message }
let m2 = ''; try { E.bid(g, pid(g.turn), 6) } catch (e) { m2 = e.message }
const w = [c(12, 1, 1), c(2, 0, 2), c(14 - 13, 1, 3), c(5, 3, 4)];  // Q♥ led, 2♠ trump, A♥, 5♣
const win = T.winnerOf([{ seat: 0, card: w[0] }, { seat: 1, card: w[1] }, { seat: 2, card: w[2] }, { seat: 3, card: w[3] }], 0);
const win2 = T.winnerOf([{ seat: 0, card: w[0] }, { seat: 1, card: w[1] }, { seat: 2, card: w[2] }, { seat: 3, card: w[3] }], 2);
console.log('games 200 unfinished', unfinished, 'problems', bad, 'rounds', rounds, 'made', made, 'redeals', redeals, 'bids', JSON.stringify(bids),
  '| same bid:', m1, '| bid 6:', m2, '| trump 2♠ wins:', win === 1, '| no trump, A♥ wins:', win2 === 2);
