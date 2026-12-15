// The game itself. Every function takes the saved game and changes it, or throws an Error with a message for the player.
const Rules = require('./rules.js');

const DEFAULTS = { open: 51, win: 30, notDown: 100, joker: 20, handSize: 14, rounds: 10 };
// The choices the host can pick from in the waiting room. rounds 0 = keep playing with no last round.
const CHOICES = { rounds: [5, 10, 15, 0], open: [31, 41, 51, 71], win: [30, 50], notDown: [50, 100, 150] };
const MAX_PLAYERS = 5;
// Games the table can play. Rummy is Rummy 500 on the same table as Hand: one deck, no jokers, no opening points,
// lay off any time, the discards are spread out and you can dig into them. Spades lives in spades.js.
const GAMES = ['hand', 'rummy', 'spades', 'hearts', 'tarneeb'];
const RUMMY = { target: 500 };
const RUMMY_CHOICES = { target: [300, 500] };
const SPADES_CHOICES = { target: [300, 500] };
const HEARTS_CHOICES = { target: [50, 100] };
const TARNEEB_CHOICES = { target: [31, 41] };
const isRummy = g => g.kind === 'rummy';
const isSpades = g => g.kind === 'spades';
const Spades = require('./spades.js');
const isHearts = g => g.kind === 'hearts';
const Hearts = require('./hearts.js');
const isTarneeb = g => g.kind === 'tarneeb';
const Tarneeb = require('./tarneeb.js');
// Rummy 500 card points: ace 15 (1 when it sits low in A-2-3), 10 to K are 10, the rest their number.
const r5Card = c => (c.r === 1 ? 15 : c.r >= 10 ? 10 : c.r);
const rummyValue = cards => cards.reduce((a, c) => a + r5Card(c), 0);
// Points for cards put into a group on the table: an ace counts 1 only when it is the low end of a run (A-2-3).
const laidValue = (cards, meld) => cards.reduce((a, c) => a + (c.r === 1 && meld.type === 'run' && meld.cards.some(x => x.r === 2) ? 1 : r5Card(c)), 0);

function fail(msg) { const e = new Error(msg); e.player = true; throw e; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const num = (v, d, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };

function create(code, pid, name, settings, avatar) {
  const s = settings || {};
  const g = {
    code, v: 0, phase: 'lobby', host: pid, kind: 'hand', players: [], round: 0, history: [],
    settings: {
      open: num(s.open, DEFAULTS.open, 0, 200), win: num(s.win, DEFAULTS.win, 0, 500),
      notDown: num(s.notDown, DEFAULTS.notDown, 0, 1000), rounds: num(s.rounds, DEFAULTS.rounds, 0, 50), joker: DEFAULTS.joker, handSize: DEFAULTS.handSize,
    },
    deck: [], discard: [], melds: [], turn: 0, drew: false, turnNo: 0, last: '', result: null,
    chat: [], fx: [], seq: 0,
  };
  join(g, pid, name, avatar);
  return g;
}
const cleanName = n => String(n || '').replace(/[<>&"']/g, '').trim().slice(0, 14) || 'Player';
const seat = (g, pid) => g.players.findIndex(p => p.pid === pid);

// An avatar is a short list of numbers picking skin, hair, eyes and so on (see avatar-options.js).
const AvatarOpts = require('./avatar-options.js');
const AVATAR_MAX = AvatarOpts.MAX;
const cleanAvatar = a => AvatarOpts.fix(a);
const THROWABLES = ['rose', 'heart', 'kiss', 'crown', 'clap', 'confetti', 'trombone', 'horn', 'rimshot', 'laugh', 'snore', 'bell', 'tomato', 'pie', 'water'];
// Ready-made table talk, already in both languages so it never waits on the translation service.
const PHRASES = [['Yalla, your turn!', 'يلا دورك!'], ['Nice one!', 'حلوة!'], ['No way!', 'مستحيل!'], ['Haram!', 'حرام عليك!'], ['So close…', 'قربت أخلص'], ['Hahaha', 'ههههه'], ['Good game', 'لعبة حلوة'], ['One more round', 'جولة ثانية']];

function join(g, pid, name, avatar) {
  const i = seat(g, pid);
  if (i >= 0) { g.players[i].name = cleanName(name); if (avatar) g.players[i].avatar = cleanAvatar(avatar); return; }
  if (g.phase !== 'lobby') fail('That game has already started.');
  if (g.players.length >= MAX_PLAYERS) fail('That game is full.');
  g.players.push({ pid, name: cleanName(name), avatar: cleanAvatar(avatar), hand: [], opened: false, openedTurn: -1, score: 0 });
}

function deal(g) {
  const n = g.players.length;
  if (isSpades(g)) return Spades.deal(g);
  if (isHearts(g)) return Hearts.deal(g);
  if (isTarneeb(g)) return Tarneeb.deal(g);
  g.deck = shuffle(Rules.makeDeck(isRummy(g)));
  const size = isRummy(g) ? (n === 2 ? 13 : 7) : g.settings.handSize;
  g.players.forEach(p => { p.hand = g.deck.splice(0, size); p.opened = false; p.openedTurn = -1; p.laid = 0; });
  g.noBack = null; g.tookAll = null; g.by = {};
  g.discard = [g.deck.pop()];
  g.melds = []; g.turn = g.round % n; g.drew = false; g.took = null; g.noTake = false; g.reshuffles = 0; g.turnNo = 0; g.result = null; g.phase = 'play';
  g.last = 'Round ' + (g.round + 1) + ' dealt. ' + g.players[g.turn].name + ' goes first.';
}
function start(g, pid) {
  if (pid !== g.host) fail('Only the person who made the game can start it.');
  if (g.phase !== 'lobby') fail('The game has already started.');
  if (isSpades(g) || isHearts(g) || isTarneeb(g)) {
    if (g.players.length > 4) fail((isSpades(g) ? 'Spades' : isHearts(g) ? 'Hearts' : 'Tarneeb') + ' is for 4 players. Remove a player first.');
    while (g.players.length < 4) addBot(g, pid);
    g.teams = null;
  } else if (g.players.length < 2) fail('You need at least two players.');
  deal(g);
}
// Host changes a game setting in the waiting room. Only the listed choices are accepted.
function setRule(g, pid, key, val) {
  if (pid !== g.host) fail('Only the person who made the game can change the settings.');
  if (g.phase !== 'lobby') fail('Settings can only be changed before the game starts.');
  const n = Number(val), list = isRummy(g) ? RUMMY_CHOICES : isSpades(g) ? SPADES_CHOICES : isHearts(g) ? HEARTS_CHOICES : isTarneeb(g) ? TARNEEB_CHOICES : CHOICES;
  if (!list[key] || !list[key].includes(n)) fail('That setting is not available.');
  g.settings[key] = n;
}
// Host picks which game the table plays, in the waiting room. Each game starts from its own settings.
function setGame(g, pid, kind) {
  if (pid !== g.host) fail('Only the person who made the game can pick the game.');
  if (g.phase !== 'lobby') fail('The game can only be changed before it starts.');
  if (!GAMES.includes(kind)) fail('That game is not available yet.');
  if (g.kind === kind) return;
  g.kind = kind;
  g.settings = kind === 'rummy' ? { target: RUMMY.target, open: 0, rounds: 0 }
    : kind === 'spades' ? { target: 500, open: 0, rounds: 0 }
    : kind === 'hearts' ? { target: 100, open: 0, rounds: 0 }
    : kind === 'tarneeb' ? { target: 31, open: 0, rounds: 0 }
    : { open: DEFAULTS.open, win: DEFAULTS.win, notDown: DEFAULTS.notDown, rounds: DEFAULTS.rounds, joker: DEFAULTS.joker, handSize: DEFAULTS.handSize };
}
// After the last round: same players, scores back to zero, round 1 dealt.
function again(g, pid) {
  if (pid !== g.host) fail('Only the person who made the game can start a new game.');
  if (g.phase !== 'over') fail('The game is not finished yet.');
  g.players.forEach(p => { p.score = 0; });
  g.history = []; g.round = 0; g.teams = null; deal(g);
}
function next(g, pid) {
  if (pid !== g.host) fail('Only the person who made the game can deal the next round.');
  if (g.phase !== 'roundEnd') fail('This round is not finished yet.');
  g.round++; deal(g);
}

function mine(g, pid, needDrew) {
  if (g.phase !== 'play') fail('No round is being played right now.');
  const i = seat(g, pid);
  if (i < 0) fail('You are not in this game.');
  if (i !== g.turn) fail('It is not your turn.');
  if (needDrew && !g.drew) fail('Draw a card first.');
  if (!needDrew && g.drew) fail('You already drew. Lay down cards or discard.');
  return g.players[i];
}
function draw(g, pid) {
  const p = mine(g, pid, false);
  if (!g.deck.length) {
    // The discards are reshuffled into a new deck twice. The third time the deck runs out, the round ends with no score.
    g.reshuffles = (g.reshuffles || 0) + 1;
    if (g.reshuffles > 2) { endRound(g, -1); return; }
    const top = g.discard.pop();
    g.deck = shuffle(g.discard); g.discard = top ? [top] : [];
  }
  if (!g.deck.length) { endRound(g, -1); return; }
  p.hand.push(g.deck.pop()); g.drew = true;
  g.last = p.name + ' drew from the deck.';
}
function take(g, pid, depth) {
  const p = mine(g, pid, false);
  if (!g.discard.length) fail('There is nothing in the discard pile.');
  if (g.noTake) fail('You put that card back. Draw from the deck.');
  if (isRummy(g)) {
    // Rummy 500: take any discard plus every card on top of it. The top card alone can be kept freely;
    // a card dug from deeper down must go into a group on the table this same turn.
    const d = Math.max(0, Math.min(g.discard.length - 1, Math.round(Number(depth) || 0)));
    const got = g.discard.splice(g.discard.length - 1 - d);
    p.hand.push(...got); g.drew = true;
    g.took = d > 0 ? got[0].id : null; g.noBack = d === 0 ? got[0].id : null; g.tookAll = got.map(c => c.id);
    g.last = p.name + (d === 0 ? ' took the top discard.' : ' took ' + got.length + ' discards.');
    return;
  }
  const c = g.discard.pop();
  p.hand.push(c); g.drew = true; g.took = c.id;
  g.last = p.name + ' took the top discard.';
}
// A discard you take must be laid down that same turn. If you cannot use it, it goes back and you draw from the deck instead.
// In Rummy the same goes for a card dug from deeper in the pile (g.took); the top card can be kept, but not thrown straight back.
const holdingTaken = (g, p) => g.took != null && p.hand.some(c => c.id === g.took);
function putback(g, pid) {
  const p = mine(g, pid, true);
  if (!holdingTaken(g, p)) fail('There is nothing to put back.');
  // Everything taken goes back on the pile in the same order (in Rummy that can be several cards).
  const back = isRummy(g) && g.tookAll ? g.tookAll : [g.took];
  back.forEach(id => { const i = p.hand.findIndex(c => c.id === id); if (i >= 0) g.discard.push(p.hand.splice(i, 1)[0]); });
  g.took = null; g.tookAll = null; g.noBack = null; g.drew = false;
  // Rummy: back to the start of the turn, free to draw from the deck or pick from the pile again.
  if (isRummy(g)) { g.noTake = false; g.last = p.name + ' put the cards back.'; return; }
  g.noTake = true;
  draw(g, pid);
  if (g.phase === 'play') g.last = p.name + ' put the discard back and drew from the deck.';
}
function pick(p, ids) {
  if (!Array.isArray(ids)) fail('Pick some cards first.');
  const seen = new Set();
  return ids.map(id => {
    const c = p.hand.find(x => x.id === id);
    if (!c || seen.has(id)) fail('Those cards are not in your hand.');
    seen.add(id); return c;
  });
}
function lay(g, pid, groups) {
  const p = mine(g, pid, true);
  if (!Array.isArray(groups) || !groups.length) fail('Make at least one group first.');
  const all = pick(p, groups.flat());
  if (all.length >= p.hand.length) fail('Keep one card to discard.');
  let total = 0; const made = [];
  for (const ids of groups) {
    const a = Rules.analyze(ids.map(id => p.hand.find(c => c.id === id)));
    if (!a) fail('One of those groups is not a valid set or run.');
    total += a.points; made.push({ id: (g.mid = (g.mid || 0) + 1), owner: seat(g, pid), type: a.type, cards: a.order, laid: g.round + ':' + g.turnNo });
    if (isRummy(g)) { p.laid = (p.laid || 0) + laidValue(a.order, made[made.length - 1]); a.order.forEach(c => { (g.by = g.by || {})[c.id] = seat(g, pid); }); }
  }
  if (!p.opened && total < (g.settings.open || 0)) fail('Your first lay down needs at least ' + g.settings.open + ' points. That is ' + total + '.');
  const gone = new Set(all.map(c => c.id));
  p.hand = p.hand.filter(c => !gone.has(c.id));
  g.melds.push(...made);
  if (!p.opened) { p.opened = true; p.openedTurn = g.turnNo; }
  g.last = p.name + (isRummy(g) ? ' laid down.' : ' laid down ' + total + ' points.');
  clearFull(g);
}
// Four of a kind with no joker can never take another card, so it leaves the table to make room.
function clearFull(g) {
  if (isRummy(g)) return;
  const full = g.melds.filter(m => m.type === 'set' && m.cards.length === 4 && m.cards.every(c => c.r !== 0));
  if (!full.length) return;
  g.melds = g.melds.filter(m => !full.includes(m));
  g.cleared = (g.cleared || 0) + full.length;
  g.last += ' Four of a kind is complete and leaves the table.';
}
function add(g, pid, meldIndex, ids, side, mid) {
  if (mid != null) { const k = g.melds.findIndex(x => x.id === mid); if (k >= 0) meldIndex = k; }
  const p = mine(g, pid, true);
  if (!p.opened && !isRummy(g)) fail('Lay down your own cards first.');
  const m = g.melds[meldIndex];
  if (!m) fail('Pick a group on the table.');
  const cards = pick(p, ids);
  if (!cards.length) fail('Pick the cards to add first.');
  // Playing onto any group that was already on the table (anyone's, or mine from an earlier turn) means this turn
  // can't be a Hand. Adding to a group I just laid down this same turn is still laying everything at once.
  if (!(m.owner === g.turn && m.laid === g.round + ':' + g.turnNo)) p.playedOn = g.round + ':' + g.turnNo;
  if (cards.length === 1 && swapJoker(g, p, m, cards[0])) { clearFull(g); return; }
  if (cards.length >= p.hand.length) fail('Keep one card to discard.');
  // A joker goes on the end you chose. Other cards keep the jokers already down where they are when they can.
  const all = m.cards.concat(cards), hasJ = cards.some(c => c.r === 0);
  const tries = [Rules.analyze(all, side === 'lo'), Rules.analyze(all, side !== 'lo')].filter(x => x && x.type === m.type);
  const keeps = x => (',' + x.order.map(c => c.id).join(',') + ',').includes(',' + m.cards.map(c => c.id).join(',') + ',');
  const a = hasJ ? tries[0] : (tries.find(keeps) || tries[0]);
  if (!a) fail('Those cards do not fit that group.');
  const gone = new Set(cards.map(c => c.id));
  p.hand = p.hand.filter(c => !gone.has(c.id));
  m.cards = a.order;
  if (isRummy(g)) { p.laid = (p.laid || 0) + laidValue(cards, m); cards.forEach(c => { (g.by = g.by || {})[c.id] = seat(g, pid); }); }
  g.last = p.name + ' added to a group on the table.';
  clearFull(g);
}
// Swapping for a joker: if a group on the table holds a joker and you hold the exact card it stands for,
// your card takes its place and the joker comes to your hand. You must already be down.
function swapJoker(g, p, m, card) {
  if (card.r === 0) return false;
  const j = m.cards.findIndex(c => c.r === 0);
  if (j < 0) return false;
  const real = m.cards.filter(c => c.r !== 0);
  if (m.type === 'set') {
    // In a set a joker can only be taken once the set has four cards: then each joker stands for one of the missing
    // suits, and whoever holds one of those cards can swap it in. In a three-card set your card goes on as the fourth instead.
    if (m.cards.length !== 4 || !real.length) return false;
    if (card.r !== real[0].r || real.some(c => c.s === card.s)) return false;
  } else {
    // In a run the cards sit in order, so a real card's place tells us what each joker stands for.
    const k = m.cards.findIndex(c => c.r !== 0), kc = m.cards[k];
    const base = kc.r === 1 ? (k === 0 ? 1 : 14) : kc.r;
    let hit = -1;
    m.cards.forEach((c, x) => { if (c.r === 0 && hit < 0) { const pos = base + (x - k), r = pos === 14 ? 1 : pos; if (r === card.r) hit = x; } });
    if (hit < 0 || card.s !== real[0].s) return false;
    const next = m.cards.slice(); const joker = next[hit]; next[hit] = card;
    if (!Rules.analyze(next)) return false;
    m.cards = next; p.hand = p.hand.filter(c => c.id !== card.id); p.hand.push(joker);
    g.last = p.name + ' swapped a card for a joker.';
    return true;
  }
  const next = m.cards.slice(); const joker = next[j]; next[j] = card;
  if (!Rules.analyze(next)) return false;
  m.cards = next; p.hand = p.hand.filter(c => c.id !== card.id); p.hand.push(joker);
  g.last = p.name + ' swapped a card for a joker.';
  return true;
}
function discard(g, pid, id) {
  const p = mine(g, pid, true);
  if (holdingTaken(g, p)) fail('You took the discard, so you must lay it down this turn. If you cannot, put it back.');
  const i = p.hand.findIndex(c => c.id === id);
  if (i < 0) fail('Pick one card from your hand to discard.');
  if (isRummy(g) && id === g.noBack && p.hand.length > 1) fail('You cannot throw back the card you just took.');
  g.took = null; g.noBack = null; g.tookAll = null; g.noTake = false;
  g.discard.push(p.hand.splice(i, 1)[0]);
  if (!p.hand.length) { endRound(g, g.turn); return; }
  g.last = p.name + ' discarded.';
  g.turn = (g.turn + 1) % g.players.length; g.drew = false; g.turnNo++;
}
function endRound(g, w) {
  if (isRummy(g)) return endRummy(g, w);
  // Hand: went out in the same turn as the first lay down, laying everything at once without playing onto groups already on the table
  const hand = w >= 0 && g.players[w].openedTurn === g.turnNo && g.players[w].playedOn !== g.round + ':' + g.turnNo;
  const mult = hand ? 2 : 1;
  const row = g.players.map((p, i) => {
    if (w < 0) return 0;
    if (i === w) return -g.settings.win * mult;
    return (p.opened ? Rules.handValue(p.hand, g.settings.joker) : g.settings.notDown) * mult;
  });
  g.players.forEach((p, i) => { p.score += row[i]; });
  g.history.push(row);
  g.result = { winner: w, hand, row };
  const rounds = g.settings.rounds == null ? DEFAULTS.rounds : g.settings.rounds;
  g.phase = rounds && g.round + 1 >= rounds ? 'over' : 'roundEnd';
  g.last = w < 0 ? 'The deck ran out. Nobody scores this round.' : g.players[w].name + (hand ? ' went out with a Hand! Scores are doubled.' : ' went out.');
}

// Rummy 500: everyone scores the cards they put on the table this round, minus the cards still in their hand
// (ace 15 in the hand). First to the target wins; if several get there together, the highest score wins.
function endRummy(g, w) {
  const left = g.players.map(p => rummyValue(p.hand));
  const laid = g.players.map(p => p.laid || 0);
  const row = g.players.map((p, i) => laid[i] - left[i]);
  g.players.forEach((p, i) => { p.score += row[i]; });
  g.history.push(row);
  g.result = { winner: w, hand: false, row, left, laid };
  const best = Math.max(...g.players.map(p => p.score));
  g.phase = best >= g.settings.target && g.players.filter(p => p.score === best).length === 1 ? 'over' : 'roundEnd';
  g.last = w < 0 ? 'The deck ran out.' : g.players[w].name + ' went out.';
}

// Computer players, so a table can be filled for practice. The host adds or removes them in the waiting room.
const BOT_NAMES = ['Bot Sami', 'Bot Layla', 'Bot Omar', 'Bot Nour'];
// A character nobody at the table is using yet, in a random mood.
function botLook(g) {
  const used = new Set(g.players.map(p => AvatarOpts.fix(p.avatar)[0]));
  const free = Array.from({ length: AVATAR_MAX[0] }, (_, i) => i).filter(i => !used.has(i));
  const pick = free.length ? free[Math.floor(Math.random() * free.length)] : Math.floor(Math.random() * AVATAR_MAX[0]);
  return [pick, [0, 1, 2, 3, 4][Math.floor(Math.random() * 5)]];
}
function addBot(g, pid) {
  if (pid !== g.host) fail('Only the person who made the game can add bots.');
  if (g.phase !== 'lobby') fail('The game has already started.');
  if (g.players.length >= MAX_PLAYERS) fail('That game is full.');
  const n = (g.botSeq = (g.botSeq || 0) + 1);
  const name = BOT_NAMES.find(x => !g.players.some(p => p.name === x)) || 'Bot ' + n;
  g.players.push({ pid: 'bot' + n, bot: true, name, avatar: botLook(g), hand: [], opened: false, openedTurn: -1, score: 0 });
}
function removeBot(g, pid, i) {
  if (pid !== g.host) fail('Only the person who made the game can remove bots.');
  if (g.phase !== 'lobby') fail('The game has already started.');
  if (!g.players[i] || !g.players[i].bot) fail('Pick a bot to remove.');
  g.players.splice(i, 1);
}
// Best groups a bot can make from a pile of cards: strongest three first, then stretch each with leftovers.
function botGroups(cards) {
  let pool = cards.slice(); const groups = [];
  for (;;) {
    let best = null;
    for (let a = 0; a < pool.length; a++) for (let b = a + 1; b < pool.length; b++) for (let c = b + 1; c < pool.length; c++) {
      const an = Rules.analyze([pool[a], pool[b], pool[c]]);
      if (an && (!best || an.points > best.points)) best = { cards: [pool[a], pool[b], pool[c]], points: an.points };
    }
    if (!best) break;
    pool = pool.filter(x => !best.cards.includes(x));
    for (let grew = true; grew;) {
      grew = false;
      for (const x of pool) {
        const an = Rules.analyze(best.cards.concat(x));
        if (an) { best.cards.push(x); best.points = an.points; pool = pool.filter(y => y !== x); grew = true; break; }
      }
    }
    groups.push(best);
  }
  return groups;
}
// Plays one whole turn for the bot whose turn it is. Returns false if it is not a bot's turn.
function botTurn(g) {
  if (isSpades(g)) return Spades.botTurn(g);
  if (isHearts(g)) return Hearts.botTurn(g);
  if (isTarneeb(g)) return Tarneeb.botTurn(g);
  if (g.phase !== 'play') return false;
  const p = g.players[g.turn];
  if (!p || !p.bot) return false;
  const pid = p.pid;
  const safe = fn => { try { fn(); return true; } catch (e) { if (!e.player) throw e; return false; } };
  const trim = (groups, handLen) => {
    while (groups.length && groups.reduce((a, x) => a + x.cards.length, 0) >= handLen) {
      const last = groups[groups.length - 1];
      if (last.cards.length > 3) { last.cards.pop(); const an = Rules.analyze(last.cards); if (an) last.points = an.points; else groups.pop(); }
      else groups.pop();
    }
    return groups;
  };
  if (!g.drew) {
    // Take the discard only when it can go straight down on the table this turn.
    const top = g.discard[g.discard.length - 1];
    let want = false;
    if (top && !g.noTake) {
      const gs = trim(botGroups(p.hand.concat(top)), p.hand.length + 1);
      want = gs.some(x => x.cards.includes(top)) && (p.opened || gs.reduce((a, x) => a + x.points, 0) >= (g.settings.open || 0));
      if (!want && (p.opened || isRummy(g))) want = g.melds.some(m => { const an = Rules.analyze(m.cards.concat(top)); return an && an.type === m.type; });
    }
    // Rummy 500: dig deeper when a buried card makes a group with what's in hand (plus the cards on top of it).
    let depth = 0;
    if (isRummy(g) && !want && !g.noTake) {
      for (let d = 1; d < Math.min(g.discard.length, 10) && !want; d++) {
        const got = g.discard.slice(g.discard.length - 1 - d), deep = got[0];
        const gs = trim(botGroups(p.hand.concat(got)), p.hand.length + got.length);
        if (gs.some(x => x.cards.includes(deep)) || g.melds.some(m => { const an = Rules.analyze(m.cards.concat(deep)); return an && an.type === m.type; })) { want = true; depth = d; }
      }
    }
    if (!(want && safe(() => take(g, pid, depth)))) draw(g, pid);
    g.botPlayed = false; g.botWait = 1100;   // next step after a short pause
    return true;
  }
  const had = p.hand.length;
  if (!g.botPlayed) {
  const groups = trim(botGroups(p.hand), p.hand.length);
  const total = groups.reduce((a, x) => a + x.points, 0);
  if (groups.length && (p.opened || total >= (g.settings.open || 0))) safe(() => lay(g, pid, groups.map(x => x.cards.map(c => c.id))));
  if (p.opened || isRummy(g)) {
    for (let again = true; again && p.hand.length > 1;) {
      again = false;
      for (const c of p.hand.slice()) {
        if (p.hand.length < 2) break;
        for (let m = 0; m < g.melds.length; m++) if (safe(() => add(g, pid, m, [c.id]))) { again = true; break; }
      }
    }
  }
  g.botPlayed = true;
  // it put something down: show that, then discard on the next step
  if (p.hand.length < had && g.phase === 'play') { g.botWait = 1200; return true; }
  }
  if (holdingTaken(g, p)) { putback(g, pid); if (isRummy(g) && g.phase === 'play' && !g.drew) draw(g, pid); if (g.phase !== 'play') return true; }
  // Throw away the card that helps least: no partner in hand, highest value first. Jokers are kept.
  const partners = c => p.hand.filter(o => o !== c && o.r !== 0 && ((o.r === c.r && o.s !== c.s) || (o.s === c.s && Math.abs(o.r - c.r) <= 2 && o.r !== c.r))).length;
  const pick = p.hand.filter(c => !(isRummy(g) && c.id === g.noBack && p.hand.length > 1)).sort((a, b) => (a.r === 0) - (b.r === 0) || partners(a) - partners(b) || Rules.cardValue(b.r) - Rules.cardValue(a.r))[0];
  // Now and then a bot that has not laid down shakes up its hand, so two bots can never circle forever.
  const loose = p.hand.filter(c => c.r !== 0 && !(isRummy(g) && c.id === g.noBack && p.hand.length > 1));
  // Very long rounds: bots stop hoarding and throw anything, jokers included, so the round always ends.
  const late = g.turnNo > 30 * g.players.length;
  const pool = isRummy(g) && loose.length ? loose : p.hand;
  const out = late ? pool[Math.floor(Math.random() * pool.length)]
    : !p.opened && loose.length > 1 && Math.random() < 0.12 ? loose[Math.floor(Math.random() * loose.length)] : pick;
  discard(g, pid, out.id);
  g.botWait = 1500;   // pause before the next player, if that is a bot too
  return true;
}

// Table talk and fun. Anyone seated can do these at any time.
function chat(g, pid, text, translated) {
  const i = seat(g, pid);
  if (i < 0) fail('You are not in this game.');
  const clean = String(text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 200);
  if (!clean) fail('Type a message first.');
  g.chat.push({ id: ++g.seq, from: i, text: clean, tr: translated ? String(translated).slice(0, 400) : null });
  if (g.chat.length > 40) g.chat.splice(0, g.chat.length - 40);
}
function throwAt(g, pid, to, item) {
  const i = seat(g, pid);
  if (i < 0) fail('You are not in this game.');
  if (!g.players[to] || to === i) fail('Pick another player to throw at.');
  if (!THROWABLES.includes(item)) fail('You cannot throw that.');
  g.fx.push({ id: ++g.seq, from: i, to, item });
  if (g.fx.length > 12) g.fx.splice(0, g.fx.length - 12);
}

// What one player is allowed to see.
function view(g, pid) {
  const me = seat(g, pid), over = g.phase === 'roundEnd' || g.phase === 'over';
  return {
    code: g.code, v: g.v, phase: g.phase, kind: g.kind || 'hand', me, isHost: pid === g.host, settings: g.settings, round: g.round,
    players: g.players.map((p, i) => ({
      name: p.name, bot: !!p.bot, avatar: p.avatar, count: p.hand.length, opened: p.opened, score: p.score, laid: isRummy(g) ? (p.laid || 0) : undefined,
      hand: i === me || over ? p.hand : null,
    })),
    deckCount: g.deck.length, top: g.discard.length ? g.discard[g.discard.length - 1] : null,
    melds: g.melds.map((m, i) => m.id ? m : Object.assign(m, { id: 'x' + i })), turn: g.turn, drew: g.drew, took: g.took == null ? null : g.took, noTake: !!g.noTake, last: g.last, result: g.result, history: g.history,
    chat: g.chat, fx: g.fx,
    pile: isRummy(g) ? g.discard : undefined, by: isRummy(g) ? (g.by || {}) : undefined,
    spades: isSpades(g) ? Spades.view(g, me) : undefined,
    hearts: isHearts(g) ? Hearts.view(g, me) : undefined,
    tarneeb: isTarneeb(g) ? Tarneeb.view(g, me) : undefined,
  };
}

const bid = (g, pid, n) => (isTarneeb(g) ? Tarneeb.bid(g, pid, n) : Spades.bid(g, pid, n));
const trump = (g, pid, s) => Tarneeb.pickTrump(g, pid, s);
const play = (g, pid, id) => (isHearts(g) ? Hearts.play(g, pid, id) : isTarneeb(g) ? Tarneeb.play(g, pid, id) : Spades.play(g, pid, id));
const pass = (g, pid, ids) => Hearts.pass(g, pid, ids);
module.exports = { bid, play, pass, trump, GAMES, setGame, create, join, start, next, setRule, again, CHOICES, draw, take, lay, add, discard, putback, chat, throwAt, addBot, removeBot, botTurn, view, DEFAULTS, THROWABLES, AVATAR_MAX, PHRASES };
