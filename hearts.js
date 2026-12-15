// Hearts: four players, each on their own. Before each round everyone passes 3 cards (left, right, across, then no
// pass, and round again). The 2 of clubs leads the first trick; you must follow suit. Every heart you take is 1 point
// and the queen of spades is 13. Take all 26 ("shoot the moon") and everyone else gets 26 instead. Lowest score wins
// once someone reaches the target.
const Rules = require('./rules.js');

function fail(msg) { const e = new Error(msg); e.player = true; throw e; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const SPADE = 0, HEART = 1, CLUB = 3;
const rank = c => (c.r === 1 ? 14 : c.r);          // ace high
const isQS = c => c.s === SPADE && c.r === 12;
const is2C = c => c.s === CLUB && c.r === 2;
const pts = c => (c.s === HEART ? 1 : isQS(c) ? 13 : 0);
const SUIT_NAMES = ['spade', 'heart', 'diamond', 'club'];
const PASS = [1, 3, 2, 0];                          // how far to pass each round: left, right, across, none
const passDir = g => PASS[g.round % 4];

function deal(g) {
  const deck = shuffle(Rules.makeDeck(true));
  g.players.forEach(p => { p.hand = deck.splice(0, 13); });
  g.deck = []; g.discard = []; g.melds = [];
  g.taken = [0, 0, 0, 0]; g.tricks = [0, 0, 0, 0]; g.trick = []; g.trickWinner = null; g.trickNo = 0; g.broken = false;
  g.passSel = [null, null, null, null]; g.got = null; g.qs = -1; g.result = null; g.phase = 'play'; g.drew = false; g.turnNo = 0;
  if (passDir(g)) {
    g.stage = 'pass'; g.turn = -1;
    g.players.forEach((p, i) => { if (p.bot) g.passSel[i] = botPass(p.hand); });
    g.last = 'Round ' + (g.round + 1) + ' dealt. Pick 3 cards to pass ' + ['', 'left', 'across', 'right'][passDir(g)] + '.';
  } else startTricks(g, 'Round ' + (g.round + 1) + ' dealt. No passing this round.');
}
function startTricks(g, msg) {
  g.stage = 'trick';
  g.turn = g.players.findIndex(p => p.hand.some(is2C));
  g.last = msg + ' ' + g.players[g.turn].name + ' leads the 2 of clubs.';
}
// Passing happens at the same time for everyone: each player picks 3, and once all four have, the cards change hands.
function pass(g, pid, ids) {
  if (g.phase !== 'play' || g.stage !== 'pass') fail('There is nothing to pass right now.');
  const i = g.players.findIndex(p => p.pid === pid);
  if (i < 0) fail('You are not in this game.');
  if (!Array.isArray(ids) || new Set(ids).size !== 3) fail('Pick exactly 3 cards to pass.');
  if (!ids.every(id => g.players[i].hand.some(c => c.id === id))) fail('Those cards are not in your hand.');
  g.passSel[i] = ids.slice();
  if (g.passSel.some(x => !x)) { g.last = g.players[i].name + ' picked cards to pass.'; return; }
  const d = passDir(g), moving = g.players.map((p, k) => p.hand.filter(c => g.passSel[k].includes(c.id)));
  g.players.forEach((p, k) => { p.hand = p.hand.filter(c => !g.passSel[k].includes(c.id)); });
  g.got = [null, null, null, null];
  moving.forEach((cs, k) => { const to = (k + d) % 4; g.players[to].hand.push(...cs); g.got[to] = cs.map(c => c.id); });
  startTricks(g, 'Cards passed.');
}

// Cards this player may play right now.
function legal(g, hand) {
  const open = g.trick.length === 4 ? [] : g.trick;
  const first = g.trickNo === 0;
  if (!open.length) {
    if (first) return hand.filter(is2C);
    const nonHeart = hand.filter(c => c.s !== HEART);
    return g.broken || !nonHeart.length ? hand : nonHeart;
  }
  const led = open[0].card.s, follow = hand.filter(c => c.s === led);
  if (follow.length) return follow;
  if (first) { const clean = hand.filter(c => !pts(c)); if (clean.length) return clean; }
  return hand;
}
function winnerOf(trick) {
  const led = trick[0].card.s;
  let best = trick[0];
  for (const t of trick.slice(1)) if (t.card.s === led && rank(t.card) > rank(best.card)) best = t;
  return best.seat;
}

function play(g, pid, id) {
  if (g.phase !== 'play') fail('No round is being played right now.');
  if (g.stage !== 'trick') fail('Pass your cards first.');
  const i = g.players.findIndex(p => p.pid === pid);
  if (i < 0) fail('You are not in this game.');
  if (i !== g.turn) fail('It is not your turn.');
  const p = g.players[i], c = p.hand.find(x => x.id === id);
  if (!c) fail('Pick a card from your hand.');
  if (g.trick.length === 4) { g.trick = []; g.trickWinner = null; }
  if (!legal(g, p.hand).includes(c)) {
    if (!g.trick.length && g.trickNo === 0) fail('The 2 of clubs leads the first trick.');
    if (!g.trick.length) fail('You cannot lead a heart until hearts are broken.');
    if (c.s !== g.trick[0].card.s && p.hand.some(x => x.s === g.trick[0].card.s)) fail('You have to follow suit: play a ' + SUIT_NAMES[g.trick[0].card.s] + '.');
    fail('No hearts or queen of spades on the first trick.');
  }
  p.hand = p.hand.filter(x => x !== c);
  g.trick.push({ seat: g.turn, card: c });
  if (c.s === HEART) g.broken = true;
  g.turnNo++; if (g.got) g.got[i] = null;
  if (g.trick.length < 4) { g.turn = (g.turn + 1) % 4; g.last = p.name + ' played.'; return; }
  const w = winnerOf(g.trick), got = g.trick.reduce((a, t) => a + pts(t.card), 0);
  g.taken[w] += got; g.tricks[w]++; if (g.trick.some(t => isQS(t.card))) g.qs = w; g.trickWinner = w; g.turn = w; g.trickNo++;
  g.last = g.players[w].name + ' took the trick' + (got ? ' (+' + got + ')' : '') + '.';
  if (g.players.every(x => !x.hand.length)) endRound(g);
}

function endRound(g) {
  const moon = g.taken.indexOf(26);
  const row = g.taken.map((t, i) => (moon < 0 ? t : i === moon ? 0 : 26));
  g.players.forEach((p, i) => { p.score = (p.score || 0) + row[i]; });
  g.history.push(row);
  const s = g.players.map(p => p.score), target = g.settings.target || 100, low = Math.min(...s);
  const over = Math.max(...s) >= target && s.filter(x => x === low).length === 1;
  g.result = { row, taken: g.taken.slice(), moon, qs: g.qs, winner: over ? s.indexOf(low) : -1 };
  g.phase = over ? 'over' : 'roundEnd';
  g.last = moon >= 0 ? g.players[moon].name + ' shot the moon!' : over ? 'Game over.' : 'Round over.';
}

// Computer players: pass away the dangerous cards, then duck under tricks with points and dump points when void.
function botPass(hand) {
  const danger = c => (isQS(c) || (c.s === SPADE && rank(c) > 12) ? 100 : 0) + (c.s === HEART ? 20 : 0) + rank(c) * 2
    - hand.filter(x => x.s === c.s).length * 3;
  const keepQ = hand.filter(c => c.s === SPADE).length >= 5;   // long spades can protect the queen
  return hand.slice().sort((a, b) => (keepQ && isQS(b) ? -1 : 0) - (keepQ && isQS(a) ? -1 : 0) || danger(b) - danger(a)).slice(0, 3).map(c => c.id);
}
function botTurn(g) {
  if (g.phase !== 'play' || g.stage !== 'trick') return false;
  const me = g.turn, p = g.players[me];
  if (!p || !p.bot) return false;
  const fresh = g.trick.length === 4 ? [] : g.trick;
  const can = legal(g, p.hand).slice().sort((a, b) => rank(a) - rank(b));
  let card;
  if (!fresh.length) {
    // lead low, from a suit that is not spades if the queen is still out and we hold high spades
    const safe = can.filter(c => !(c.s === SPADE && rank(c) >= 12));
    card = (safe.length ? safe : can)[0];
  } else {
    const led = fresh[0].card.s, following = can[0].s === led;
    const beats = c => winnerOf(fresh.concat({ seat: me, card: c })) === me;
    const onTable = fresh.reduce((a, t) => a + pts(t.card), 0);
    if (following) {
      const under = can.filter(c => !beats(c));
      if (under.length) card = under[under.length - 1];                    // highest card that still loses
      else if (fresh.length === 3 && !onTable) card = can.filter(c => !isQS(c)).pop() || can[0];   // must win anyway: win high, no points here
      else card = can.find(c => !isQS(c)) || can[0];
    } else {
      // void: dump the queen, then high hearts, then the highest card
      card = can.find(isQS) || can.filter(c => c.s === HEART).pop() || can[can.length - 1];
    }
  }
  play(g, p.pid, card.id);
  g.botWait = g.trick.length === 4 ? 1900 : 900;
  return true;
}

function view(g, me) {
  return {
    stage: g.stage, taken: g.taken, tricks: g.tricks, broken: !!g.broken, trickNo: g.trickNo,
    trick: g.trick, trickWinner: g.trickWinner, pass: passDir(g),
    passed: (g.passSel || []).map(x => !!x), mySel: g.passSel && g.passSel[me] || null, got: g.got && g.got[me] || null,
    legal: g.phase === 'play' && g.stage === 'trick' && g.turn === me ? legal(g, g.players[me].hand).map(c => c.id) : [],
  };
}

module.exports = { deal, pass, play, botTurn, view, legal, winnerOf, endRound, pts };
