// Tarneeb: four players in two teams (partners sit across). Players bid 7 to 13 tricks or pass; once you pass you are
// out of the bidding. The highest bidder picks the trump suit (the tarneeb) and leads. Follow suit if you can; a trump
// beats every other suit. Make the bid: the team scores the tricks it took. Miss it: the team loses the bid and the
// other team scores the tricks it took. First team to the target wins.
const Rules = require('./rules.js');

function fail(msg) { const e = new Error(msg); e.player = true; throw e; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const rank = c => (c.r === 1 ? 14 : c.r);          // ace high
const team = i => i % 2;
const SUIT_NAMES = ['spade', 'heart', 'diamond', 'club'];
const PASS = 0;

function deal(g, keepDealer) {
  const deck = shuffle(Rules.makeDeck(true));
  g.players.forEach(p => { p.hand = deck.splice(0, 13); });
  g.deck = []; g.discard = []; g.melds = [];
  if (!keepDealer) g.dealer = (g.dealer == null ? g.round : g.dealer + 1) % 4;
  g.bids = [null, null, null, null]; g.high = null; g.trump = null; g.tricks = [0, 0, 0, 0];
  g.trick = []; g.trickWinner = null; g.stage = 'bid';
  g.turn = (g.dealer + 1) % 4; g.turnNo = 0; g.result = null; g.phase = 'play'; g.drew = false;
  if (!g.teams) g.teams = [{ score: 0 }, { score: 0 }];
  g.last = 'Round ' + (g.round + 1) + ' dealt. ' + g.players[g.turn].name + ' bids first.';
}

function mine(g, pid, stage) {
  if (g.phase !== 'play') fail('No round is being played right now.');
  const i = g.players.findIndex(p => p.pid === pid);
  if (i < 0) fail('You are not in this game.');
  if (i !== g.turn) fail('It is not your turn.');
  if (g.stage !== stage) fail(stage === 'bid' ? 'Bidding is over.' : stage === 'trump' ? 'The trump suit is already picked.' : 'Bidding is not finished yet.');
  return g.players[i];
}

// n = 0 is a pass. A bid must beat the highest bid so far.
function bid(g, pid, n) {
  const p = mine(g, pid, 'bid');
  n = Number(n);
  if (n !== PASS) {
    if (!Number.isInteger(n) || n < 7 || n > 13) fail('Bid 7 to 13 tricks, or pass.');
    if (g.high && n <= g.high.n) fail('Bid more than ' + g.high.n + ', or pass.');
    g.high = { seat: g.turn, n };
  }
  g.bids[g.turn] = n;
  g.last = p.name + (n ? ' bid ' + n + '.' : ' passed.');
  const live = [0, 1, 2, 3].filter(i => g.bids[i] !== PASS);
  if (!g.high && live.length === 0) {           // everyone passed: shuffle and deal again, next dealer
    deal(g); g.last = 'Everyone passed. New deal: ' + g.players[g.turn].name + ' bids first.'; return;
  }
  // bidding ends when the highest bidder is the only one left, or someone bid all 13
  if (g.high && (g.high.n === 13 || live.length === 1)) {
    g.stage = 'trump'; g.turn = g.high.seat;
    g.last += ' ' + g.players[g.turn].name + ' won the bid with ' + g.high.n + ' and picks the tarneeb.';
    return;
  }
  let t = g.turn;
  do t = (t + 1) % 4; while (g.bids[t] === PASS);
  g.turn = t;
}
function pickTrump(g, pid, s) {
  const p = mine(g, pid, 'trump');
  s = Number(s);
  if (![0, 1, 2, 3].includes(s)) fail('Pick a suit.');
  g.trump = s; g.stage = 'trick';
  g.last = p.name + ' picked ' + SUIT_NAMES[s] + 's as the tarneeb and leads.';
}

// Cards this player may play right now: follow suit if you can, otherwise anything.
function legal(g, hand) {
  const open = g.trick.length === 4 ? [] : g.trick;
  if (!open.length) return hand;
  const led = open[0].card.s, follow = hand.filter(c => c.s === led);
  return follow.length ? follow : hand;
}
function winnerOf(trick, trump) {
  let best = trick[0];
  for (const t of trick.slice(1)) {
    const a = t.card, b = best.card;
    if ((a.s === trump && b.s !== trump) || (a.s === b.s && rank(a) > rank(b))) best = t;
  }
  return best.seat;
}

function play(g, pid, id) {
  const p = mine(g, pid, 'trick');
  const c = p.hand.find(x => x.id === id);
  if (!c) fail('Pick a card from your hand.');
  if (g.trick.length === 4) { g.trick = []; g.trickWinner = null; }
  if (!legal(g, p.hand).includes(c)) fail('You have to follow suit: play a ' + SUIT_NAMES[g.trick[0].card.s] + '.');
  p.hand = p.hand.filter(x => x !== c);
  g.trick.push({ seat: g.turn, card: c });
  g.turnNo++;
  if (g.trick.length < 4) { g.turn = (g.turn + 1) % 4; g.last = p.name + ' played.'; return; }
  const w = winnerOf(g.trick, g.trump);
  g.tricks[w]++; g.trickWinner = w; g.turn = w;
  g.last = g.players[w].name + ' took the trick.';
  if (g.players.every(x => !x.hand.length)) endRound(g);
}

function endRound(g) {
  const bt = team(g.high.seat), took = [0, 1].map(t => g.tricks[t] + g.tricks[t + 2]);
  const made = took[bt] >= g.high.n, pts = [0, 0];
  if (made) pts[bt] = took[bt];
  else { pts[bt] = -g.high.n; pts[1 - bt] = took[1 - bt]; }
  g.teams.forEach((T, t) => { T.score += pts[t]; });
  g.players.forEach((p, i) => { p.score = g.teams[team(i)].score; });
  g.history.push(pts.slice());
  const s = g.teams.map(t => t.score), target = g.settings.target || 31;
  const won = s[0] !== s[1] && Math.max(...s) >= target;
  g.result = { bidTeam: bt, bid: g.high.n, bidder: g.high.seat, trump: g.trump, took, made, points: pts, winner: won ? (s[0] > s[1] ? 0 : 1) : -1 };
  g.phase = won ? 'over' : 'roundEnd';
  g.last = won ? 'Game over.' : made ? 'They made the bid.' : 'The bid was missed.';
}

// Computer players. A hand is worth roughly: aces, kings with a guard, and long cards in the trump suit.
function handValue(hand, trump) {
  let est = 0;
  [0, 1, 2, 3].forEach(s => {
    const cs = hand.filter(c => c.s === s), rs = cs.map(rank);
    if (s === trump) { est += rs.filter(r => r >= 12).length + Math.max(0, cs.length - 3); }
    else {
      if (rs.includes(14)) est += 1;
      if (rs.includes(13) && cs.length >= 2) est += 0.6;
      if (cs.length <= 1 && trump != null) est += 0.5;
    }
  });
  return est;
}
function bestTrump(hand) {
  return [0, 1, 2, 3].map(s => ({ s, v: handValue(hand, s) + hand.filter(c => c.s === s).length * 0.1 })).sort((a, b) => b.v - a.v)[0].s;
}
function botBid(g, hand) {
  const est = handValue(hand, bestTrump(hand)) + 2.5;              // partner usually brings two or three tricks
  const can = Math.min(13, Math.floor(est)), min = g.high ? g.high.n + 1 : 7;
  const mate = (g.turn + 2) % 4;
  if (g.high && g.high.seat === mate && can < g.high.n + 2) return PASS;   // don't outbid my partner for nothing
  return can >= min ? min : PASS;
}
function botTurn(g) {
  if (g.phase !== 'play') return false;
  const p = g.players[g.turn];
  if (!p || !p.bot) return false;
  if (g.stage === 'bid') { bid(g, p.pid, botBid(g, p.hand)); g.botWait = 900; return true; }
  if (g.stage === 'trump') { pickTrump(g, p.pid, bestTrump(p.hand)); g.botWait = 1100; return true; }
  const me = g.turn, mate = (me + 2) % 4, T = g.trump;
  const fresh = g.trick.length === 4 ? [] : g.trick;
  const can = legal(g, p.hand).slice().sort((a, b) => rank(a) - rank(b));
  const lowest = cs => { const off = cs.filter(c => c.s !== T); return (off.length ? off : cs).slice().sort((a, b) => rank(a) - rank(b))[0]; };
  let card;
  if (!fresh.length) {
    const aces = can.filter(c => c.s !== T && rank(c) === 14);
    const trumps = can.filter(c => c.s === T);
    card = aces[0] || (team(me) === team(g.high.seat) && trumps.length >= 3 ? trumps[trumps.length - 1] : lowest(can));
  } else {
    const best = winnerOf(fresh, T);
    const beats = c => winnerOf(fresh.concat({ seat: me, card: c }), T) === me;
    const winners = can.filter(beats);
    if (best === mate && (fresh.length === 3 || rank(fresh.find(t => t.seat === mate).card) >= 13)) card = lowest(can.filter(c => !beats(c)).length ? can.filter(c => !beats(c)) : can);
    else if (winners.length) card = winners[0];
    else card = lowest(can);
  }
  play(g, p.pid, card.id);
  g.botWait = g.trick.length === 4 ? 1900 : 900;
  return true;
}

function view(g, me) {
  return {
    stage: g.stage, bids: g.bids, high: g.high, trump: g.trump, tricks: g.tricks, dealer: g.dealer,
    trick: g.trick, trickWinner: g.trickWinner, teams: g.teams,
    legal: g.phase === 'play' && g.stage === 'trick' && g.turn === me ? legal(g, g.players[me].hand).map(c => c.id) : [],
  };
}

module.exports = { deal, bid, pickTrump, play, botTurn, view, legal, winnerOf, endRound, bestTrump };
