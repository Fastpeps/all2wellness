// Shared by the server and the phone screen: what counts as a valid set or run, and what cards are worth.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Rules = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // A card is {id, r, s}: r 1..13 (1 = ace, 11 J, 12 Q, 13 K), r 0 = joker; s 0..3, joker s = -1.
  // Hand: two decks plus two jokers (106 cards). single=true: one deck, no jokers (52 cards), for Rummy.
  function makeDeck(single) {
    const d = []; let id = 0;
    for (let k = 0; k < (single ? 1 : 2); k++) {
      for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ id: id++, r, s });
      if (!single) d.push({ id: id++, r: 0, s: -1 });
    }
    return d;
  }
  const cardValue = r => (r === 1 ? 11 : r >= 10 ? 10 : r);
  function handValue(cards, jokerValue) {
    return cards.reduce((a, c) => a + (c.r === 0 ? jokerValue : cardValue(c.r)), 0);
  }
  // Position value inside a run. An ace is worth 11 whether it sits low (A-2-3) or high (Q-K-A).
  const posValue = p => (p === 14 || p === 1 ? 11 : p >= 11 ? 10 : p);

  // Returns {type:'set'|'run', points, order:[cards in display order]} or null if the cards are not a valid group.
  // low=true: spare jokers go below the run instead of above it (you choose which end a joker goes on).
  function analyze(cards, low) {
    const n = cards.length;
    if (n < 3 || n > 13) return null;
    const jok = cards.filter(c => c.r === 0), reg = cards.filter(c => c.r !== 0);
    if (!reg.length) return null;
    // Set: 3 or 4 of the same rank, all different suits; jokers fill in.
    if (n <= 4 && reg.every(c => c.r === reg[0].r) && new Set(reg.map(c => c.s)).size === reg.length)
      return { type: 'set', points: cardValue(reg[0].r) * n, order: reg.concat(jok) };
    // Run: 3 or more in a row, same suit. Ace can be low (A-2-3) or high (Q-K-A), never both.
    if (!reg.every(c => c.s === reg[0].s)) return null;
    let best = null;
    for (const aceHigh of [false, true]) {
      const pos = reg.map(c => ({ c, p: c.r === 1 && aceHigh ? 14 : c.r })).sort((a, b) => a.p - b.p);
      if (pos.some((x, i) => i && x.p === pos[i - 1].p)) continue;
      let lo = pos[0].p, hi = pos[pos.length - 1].p;
      if (lo === 1 && hi === 14) continue;
      const gaps = hi - lo + 1 - reg.length;
      if (gaps > jok.length) continue;
      let extra = jok.length - gaps;
      const maxHi = lo === 1 ? 13 : 14;
      const up = () => { while (extra > 0 && hi < maxHi) { hi++; extra--; } }, down = () => { const minLo = hi === 14 ? 2 : 1; while (extra > 0 && lo > minLo) { lo--; extra--; } };
      if (low) { down(); up(); } else { up(); down(); }
      if (extra > 0) continue;
      const jokers = jok.slice(), order = []; let points = 0;
      for (let p = lo; p <= hi; p++) {
        const hit = pos.find(x => x.p === p);
        order.push(hit ? hit.c : jokers.pop());
        points += posValue(p);
      }
      if (!best || points > best.points) best = { type: 'run', points, order };
    }
    return best;
  }
  return { makeDeck, cardValue, handValue, analyze };
});
