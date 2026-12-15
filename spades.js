// Spades: four players in two teams (seats 1 and 3 against seats 2 and 4, partners sit across).
// Everyone bids how many tricks they will take, then plays 13 tricks. Spades beat every other suit.
const Rules = require('./rules.js');

function fail(msg) { const e = new Error(msg); e.player = true; throw e; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const SPADE = 0;
const rank = c => (c.r === 1 ? 14 : c.r);          // ace high
const team = i => i % 2;                            // seats 0 and 2 are one team, 1 and 3 the other
const SUIT_NAMES = ['spades', 'hearts', 'diamonds', 'clubs'];

function deal(g) {
  const deck = shuffle(Rules.makeDeck(true));
  g.players.forEach(p => { p.hand = deck.splice(0, 13); });
  g.deck = []; g.discard = []; g.melds = [];
  g.dealer = g.round % 4;
  g.bids = [null, null, null, null]; g.tricks = [0, 0, 0, 0];
  g.trick = []; g.trickWinner = null; g.broken = false; g.stage = 'bid';
  g.turn = (g.dealer + 1) % 4; g.turnNo = 0; g.result = null; g.phase = 'play'; g.drew = false;
  if (!g.teams) g.teams = [{ score: 0, bags: 0 }, { score: 0, bags: 0 }];
  g.last = 'Round ' + (g.round + 1) + ' dealt. ' + g.players[g.turn].name + ' bids first.';
}

function mine(g, pid, stage) {
  if (g.phase !== 'play') fail('No round is being played right now.');
  const i = g.players.findIndex(p => p.pid === pid);
  if (i < 0) fail('You are not in this game.');
  if (i !== g.turn) fail('It is not your turn.');
  if (g.stage !== stage) fail(stage === 'bid' ? 'Bidding is over.' : 'Everyone has to bid first.');
  return g.players[i];
}

function bid(g, pid, n) {
  const p = mine(g, pid, 'bid');
  n = Number(n);
  if (!Number.isInteger(n) || n < 0 || n > 13) fail('Bid a number from 0 to 13.');
  g.bids[g.turn] = n;
  g.last = p.name + (n === 0 ? ' bid Nil.' : ' bid ' + n + '.');
  if (g.bids.every(b => b != null)) { g.stage = 'trick'; g.turn = (g.dealer + 1) % 4; g.last += ' ' + g.players[g.turn].name + ' leads.'; }
  else g.turn = (g.turn + 1) % 4;
}

// Cards this player may play right now.
function legal(g, hand) {
  const open = g.trick.length === 4 ? [] : g.trick;
  if (!open.length) {
    const nonSpade = hand.filter(c => c.s !== SPADE);
    return g.broken || !nonSpade.length ? hand : nonSpade;
  }
  const led = open[0].card.s, follow = hand.filter(c => c.s === led);
  return follow.length ? follow : hand;
}
function winnerOf(trick) {
  const led = trick[0].card.s;
  let best = trick[0];
  for (const t of trick.slice(1)) {
    const a = t.card, b = best.card;
    if ((a.s === SPADE && b.s !== SPADE) || (a.s === b.s && rank(a) > rank(b))) best = t;
  }
  return best.seat;
}

function play(g, pid, id) {
  const p = mine(g, pid, 'trick');
  const c = p.hand.find(x => x.id === id);
  if (!c) fail('Pick a card from your hand.');
  if (g.trick.length === 4) { g.trick = []; g.trickWinner = null; }
  if (!legal(g, p.hand).includes(c)) {
    if (!g.trick.length) fail('You cannot lead a spade until spades are broken.');
    fail('You have to follow suit: play a ' + SUIT_NAMES[g.trick[0].card.s].replace(/s$/, '') + '.');
  }
  p.hand = p.hand.filter(x => x !== c);
  g.trick.push({ seat: g.turn, card: c });
  if (c.s === SPADE) g.broken = true;
  g.turnNo++;
  if (g.trick.length < 4) { g.turn = (g.turn + 1) % 4; g.last = p.name + ' played.'; return; }
  const w = winnerOf(g.trick);
  g.tricks[w]++; g.trickWinner = w; g.turn = w;
  g.last = g.players[w].name + ' took the trick.';
  if (g.players.every(x => !x.hand.length)) endRound(g);
}

// Score the round for both teams. Nil: +100 if that player took no tricks, −100 if they took any (their tricks
// become bags for the team). The rest of the team must take at least what they bid together: 10 points a trick
// bid, extra tricks are bags worth 1 each, and every 10 bags costs 100. Missing the bid costs 10 a trick bid.
function endRound(g) {
  const rows = [0, 1].map(t => {
    const seats = [t, t + 2], r = { bid: 0, took: 0, nil: [], points: 0, bags: 0, bagPenalty: false };
    seats.forEach(i => {
      if (g.bids[i] === 0) { const ok = g.tricks[i] === 0; r.nil.push({ seat: i, ok }); r.points += ok ? 100 : -100; r.bags += g.tricks[i]; }
      else { r.bid += g.bids[i]; r.took += g.tricks[i]; }
    });
    if (r.bid > 0) {
      if (r.took >= r.bid) { r.points += 10 * r.bid; r.bags += r.took - r.bid; }
      else r.points -= 10 * r.bid;
    } else r.bags += r.took;
    const T = g.teams[t];
    T.bags += r.bags; r.points += r.bags;
    if (T.bags >= 10) { T.bags -= 10; r.points -= 100; r.bagPenalty = true; }
    T.score += r.points;
    return r;
  });
  g.players.forEach((p, i) => { p.score = g.teams[team(i)].score; });
  g.history.push(rows.map(r => r.points));
  const s = g.teams.map(t => t.score), target = g.settings.target || 500;
  const won = s[0] !== s[1] && (Math.max(...s) >= target || Math.min(...s) <= -200);
  g.result = { teams: rows, winner: won ? (s[0] > s[1] ? 0 : 1) : -1 };
  g.phase = won ? 'over' : 'roundEnd';
  g.last = won ? 'Game over.' : 'Round over.';
}

// Computer players: bid from high cards and spades, then play sensibly (win cheaply, don't beat your partner).
function botBid(hand) {
  let est = 0;
  const bySuit = [0, 1, 2, 3].map(s => hand.filter(c => c.s === s));
  bySuit.forEach((cs, s) => {
    const rs = cs.map(rank);
    if (s === SPADE) {
      est += rs.filter(r => r >= 12).length;
      est += Math.max(0, cs.length - 3) * 0.8;
    } else {
      if (rs.includes(14)) est += 1;
      if (rs.includes(13) && cs.length >= 2 && cs.length <= 5) est += 0.7;
      if (cs.length <= 1 && bySuit[SPADE].length >= 3) est += 0.5;   // short suit: can trump in
    }
  });
  return Math.max(1, Math.min(13, Math.round(est)));
}
function botTurn(g) {
  if (g.phase !== 'play') return false;
  const p = g.players[g.turn];
  if (!p || !p.bot) return false;
  if (g.stage === 'bid') { bid(g, p.pid, botBid(p.hand)); g.botWait = 900; return true; }
  const me = g.turn, mate = (me + 2) % 4;
  const fresh = g.trick.length === 4 ? [] : g.trick;
  const can = legal(g, p.hand).slice().sort((a, b) => rank(a) - rank(b));
  const lowest = cs => {
    // throw away from the suit we have most of, never a spade if anything else will do
    const off = cs.filter(c => c.s !== SPADE);
    const pool = off.length ? off : cs;
    return pool.slice().sort((a, b) => rank(a) - rank(b) || cs.filter(x => x.s === b.s).length - cs.filter(x => x.s === a.s).length)[0];
  };
  const needs = (() => { const t = team(me), bid = g.bids[t] + g.bids[t + 2], took = g.tricks[t] + g.tricks[t + 2]; return took < bid; })();
  const amNil = g.bids[me] === 0;
  let card;
  if (!fresh.length) {
    if (amNil) card = can[0];
    else {
      const aces = can.filter(c => c.s !== SPADE && rank(c) === 14);
      card = needs && aces.length ? aces[0] : lowest(can);
    }
  } else {
    const best = winnerOf(fresh), bestCard = fresh.find(t => t.seat === best).card;
    const beats = c => winnerOf(fresh.concat({ seat: me, card: c })) === me;
    const winners = can.filter(beats);
    const mateWinning = best === mate && g.bids[mate] !== 0;
    if (amNil) card = can.filter(c => !beats(c)).pop() || can[0];
    else if (mateWinning || !needs && fresh.length < 3) card = winners.length < can.length ? lowest(can.filter(c => !beats(c))) : can[0];
    else if (winners.length) card = winners[0];
    else card = lowest(can);
    void bestCard;
  }
  play(g, p.pid, card.id);
  g.botWait = g.trick.length === 4 ? 1900 : 900;
  return true;
}

function view(g, me) {
  return {
    stage: g.stage, bids: g.bids, tricks: g.tricks, broken: !!g.broken, dealer: g.dealer,
    trick: g.trick, trickWinner: g.trickWinner, teams: g.teams,
    legal: g.phase === 'play' && g.stage === 'trick' && g.turn === me ? legal(g, g.players[me].hand).map(c => c.id) : [],
  };
}

module.exports = { deal, bid, play, botTurn, view, legal, winnerOf, endRound };
