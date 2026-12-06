// Ready-made characters and the moods every character can show.
// Every character is its own drawing: its own shape, its own eyes and its own mouth.
// Each one reads the mood and shows it in its own style (a robot's screen, a ghost's hollow eyes, an owl's rings...).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Chars = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const MOODS = ['Happy', 'Laughing', 'Cheeky', 'Cool', 'Wink', 'In love', 'Angry', 'Furious', 'Sad', 'Crying', 'Shocked', 'Eye roll', 'Sleepy', 'Sick'];
  // What each mood does: e = eyes, b = brows, m = mouth, t = face tint, x = extra touch.
  const MD = [
    { e: 'open', m: 'smile' },
    { e: 'happy', m: 'grin' },
    { e: 'open', m: 'tongue', b: 'up1' },
    { e: 'shades', m: 'smirk' },
    { e: 'wink', m: 'smile' },
    { e: 'heart', m: 'smile', x: 'love' },
    { e: 'open', m: 'frown', b: 'angry' },
    { e: 'open', m: 'grit', b: 'angry', t: '#e5383b', x: 'steam' },
    { e: 'open', m: 'frown', b: 'sad' },
    { e: 'closed', m: 'wavy', b: 'sad', x: 'tears' },
    { e: 'wide', m: 'o', b: 'up' },
    { e: 'roll', m: 'flat' },
    { e: 'closed', m: 'small', x: 'zzz' },
    { e: 'half', m: 'wavy', t: '#7bc043', x: 'sweat' },
  ];
  const f = n => +n.toFixed(2);
  let uid = 0; const nid = p => p + (++uid).toString(36);
  const HEART = 'M12 21C5 15 2 11.5 2 7.8 2 5 4.2 3 6.8 3c2 0 3.9 1.1 5.2 3 1.3-1.9 3.2-3 5.2-3C19.8 3 22 5 22 7.8c0 3.7-3 7.2-10 13.2z';
  const heart = (x, y, s, c) => `<path d="${HEART}" fill="${c}" transform="translate(${f(x - s / 2)} ${f(y - s / 2)}) scale(${f(s / 24)})"/>`;
  const arc = (d, c, w, op) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${op ? ` opacity="${op}"` : ''}/>`;

  /* ---------- eyes: one drawing style per kind of character ---------- */
  function one(st, x, y, s, state, o, side) {
    const ink = o.ink || '#1b1b1b', wh = o.white || '#fff', lk = o.look || [0, 0], lid = o.lid || '#000', g = o.glow;
    const lx = x + lk[0] * s * .25, ly = y + lk[1] * s * .25;
    const happyD = `M${f(x - s)} ${f(y + s * .3)}Q${f(x)} ${f(y - s * 1.1)} ${f(x + s)} ${f(y + s * .3)}`;
    const closedD = `M${f(x - s)} ${f(y - s * .1)}Q${f(x)} ${f(y + s * .9)} ${f(x + s)} ${f(y - s * .1)}`;
    const lw = Math.max(1.4, s * (st === 'disc' ? .3 : .42));
    let out = st === 'disc' ? `<circle cx="${x}" cy="${y}" r="${f(s * 1.28)}" fill="${o.ring}"/>` : '';
    if (state === 'happy') return out + (g ? arc(happyD, g, lw * 2.2, .3) + arc(happyD, g, lw) : arc(happyD, ink, lw));
    if (state === 'closed') return out + (g ? arc(`M${f(x - s * .8)} ${y}H${f(x + s * .8)}`, g, lw * 2.2, .3) + arc(`M${f(x - s * .8)} ${y}H${f(x + s * .8)}`, g, lw)
      : arc(closedD, ink, lw) + (o.lash ? arc(`M${f(x - s)} ${f(y - s * .1)}l${f(-s * .35)} ${f(s * .3)}M${f(x + s)} ${f(y - s * .1)}l${f(s * .35)} ${f(s * .3)}`, ink, lw * .6) : ''));
    if (state === 'heart') return out + heart(x, y, s * (st === 'disc' ? 2.3 : 2.4), g || '#e63946');
    const roll = state === 'roll', wide = state === 'wide', half = state === 'half';
    if (st === 'dot') {
      if (wide) out += `<circle cx="${x}" cy="${y}" r="${f(s * 1.05)}" fill="${wh}" stroke="${ink}" stroke-width="${f(s * .25)}"/><circle cx="${x}" cy="${y}" r="${f(s * .42)}" fill="${ink}"/>`;
      else if (roll) out += `<circle cx="${x}" cy="${y}" r="${f(s)}" fill="${wh}" stroke="${ink}" stroke-width="${f(s * .2)}"/><circle cx="${x}" cy="${f(y - s * .5)}" r="${f(s * .42)}" fill="${ink}"/>`;
      else out += `<ellipse cx="${f(lx)}" cy="${f(ly)}" rx="${f(s * .62)}" ry="${f(s * .82)}" fill="${ink}"/><circle cx="${f(lx - s * .2)}" cy="${f(ly - s * .32)}" r="${f(s * .22)}" fill="#fff"/>`;
      if (half) out += `<path d="M${f(x - s * 1.1)} ${f(y - s * 1.3)}H${f(x + s * 1.1)}V${f(y + s * .05)}H${f(x - s * 1.1)}Z" fill="${lid}"/>` + arc(`M${f(x - s * .9)} ${f(y + s * .05)}H${f(x + s * .9)}`, ink, s * .3);
      return out;
    }
    if (st === 'oval' || st === 'slit') {
      const sl = st === 'slit';
      const ry = s * (sl ? (wide ? .9 : half ? .35 : .58) : wide ? 1.15 : 1), rx = s * (wide ? 1 : .88);
      const ir = s * (wide ? .4 : sl ? .46 : .6);
      const iy = roll ? y - ry * .45 : ly, ix = roll ? x : lx;
      const id = nid('c');
      const shape = sl ? `M${f(x - rx)} ${f(y)}Q${f(x)} ${f(y - ry * 1.5)} ${f(x + rx)} ${f(y)}Q${f(x)} ${f(y + ry * 1.2)} ${f(x - rx)} ${f(y)}Z`
        : `M${f(x - rx)} ${y}a${f(rx)} ${f(ry)} 0 1 0 ${f(rx * 2)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-rx * 2)} 0Z`;
      out += `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${wh}"/><g clip-path="url(#${id})"><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${o.iris || ink}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * .52)}" fill="${ink}"/><circle cx="${f(ix - ir * .35)}" cy="${f(iy - ir * .4)}" r="${f(ir * .3)}" fill="#fff"/>`;
      if (half && !sl) out += `<rect x="${f(x - rx - 1)}" y="${f(y - ry - 1)}" width="${f(rx * 2 + 2)}" height="${f(ry + 1)}" fill="${lid}"/>`;
      out += `</g><path d="${shape}" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="${f(Math.max(.8, s * .14))}"/>`;
      if (half && !sl) out += arc(`M${f(x - rx)} ${y}H${f(x + rx)}`, ink, s * .25);
      if (o.lash) out += arc(side === 'l' ? `M${f(x - rx * .7)} ${f(y - ry * .75)}l${f(-s * .4)} ${f(-s * .35)}M${f(x - rx)} ${f(y - ry * .2)}l${f(-s * .45)} ${f(-s * .1)}` : `M${f(x + rx * .7)} ${f(y - ry * .75)}l${f(s * .4)} ${f(-s * .35)}M${f(x + rx)} ${f(y - ry * .2)}l${f(s * .45)} ${f(-s * .1)}`, ink, s * .22);
      return out;
    }
    if (st === 'disc') {
      const pr = s * (wide ? .36 : .62), py = roll ? y - s * .45 : ly, px = roll ? x : lx;
      out += `<circle cx="${x}" cy="${y}" r="${f(s * (wide ? 1.1 : 1))}" fill="${wh}"/><circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="${ink}"/><circle cx="${f(px - pr * .35)}" cy="${f(py - pr * .4)}" r="${f(pr * .32)}" fill="#fff"/>`;
      if (half) out += `<path d="M${f(x - s * 1.28)} ${y}A${f(s * 1.28)} ${f(s * 1.28)} 0 0 1 ${f(x + s * 1.28)} ${y}Z" fill="${o.ring}"/>` + arc(`M${f(x - s)} ${y}H${f(x + s)}`, ink, s * .2);
      return out;
    }
    if (st === 'led') {
      const glow = (d, w) => arc(d, g, w * 2.4, .28) + arc(d, g, w);
      if (wide) return glow(`M${f(x - s * .85)} ${y}a${f(s * .85)} ${f(s * .85)} 0 1 0 ${f(s * 1.7)} 0a${f(s * .85)} ${f(s * .85)} 0 1 0 ${f(-s * 1.7)} 0`, s * .35);
      if (roll) return glow(`M${f(x - s * .5)} ${f(y - s * .7)}H${f(x + s * .5)}`, s * .55);
      if (half) return glow(`M${f(x - s * .55)} ${f(y + s * .3)}H${f(x + s * .55)}`, s * .7);
      return `<rect x="${f(x - s * .85)}" y="${f(y - s * 1.05)}" width="${f(s * 1.7)}" height="${f(s * 2.1)}" rx="${f(s * .5)}" fill="${g}" opacity=".25"/><rect x="${f(x - s * .55)}" y="${f(y - s * .75)}" width="${f(s * 1.1)}" height="${f(s * 1.5)}" rx="${f(s * .3)}" fill="${g}"/>`;
    }
    if (st === 'hollow') {
      if (wide) return `<ellipse cx="${x}" cy="${y}" rx="${f(s * .85)}" ry="${f(s * 1.3)}" fill="${ink}"/><circle cx="${x}" cy="${y}" r="${f(s * .26)}" fill="#fff"/>`;
      if (roll) return `<ellipse cx="${x}" cy="${y}" rx="${f(s * .7)}" ry="${f(s)}" fill="${ink}"/><circle cx="${x}" cy="${f(y - s * .55)}" r="${f(s * .26)}" fill="#fff"/>`;
      if (half) return `<path d="M${f(x - s * .7)} ${y}A${f(s * .7)} ${f(s)} 0 0 0 ${f(x + s * .7)} ${y}Z" fill="${ink}"/>`;
      return `<ellipse cx="${f(lx)}" cy="${f(ly)}" rx="${f(s * .7)}" ry="${f(s)}" fill="${ink}"/><ellipse cx="${f(lx + s * .22)}" cy="${f(ly - s * .45)}" rx="${f(s * .18)}" ry="${f(s * .24)}" fill="#fff" opacity=".85"/>`;
    }
    if (st === 'almond') {
      const k = wide ? 1.2 : 1, a = side === 'l' ? 24 : -24, ry = half ? .42 : .62;
      let e = `<path d="M${f(x - s * k)} ${y}Q${f(x)} ${f(y - s * k * ry * 2)} ${f(x + s * k)} ${y}Q${f(x)} ${f(y + s * k * ry * 2)} ${f(x - s * k)} ${y}Z" fill="${ink}"/>`;
      if (roll) e += `<circle cx="${x}" cy="${f(y - s * .4)}" r="${f(s * .26)}" fill="#fff"/>`;
      else e += `<ellipse cx="${f(x - s * .3)}" cy="${f(y - s * .25)}" rx="${f(s * .28)}" ry="${f(s * .18)}" fill="#fff" opacity=".9"/><circle cx="${f(x + s * .35)}" cy="${f(y + s * .2)}" r="${f(s * .1)}" fill="#fff" opacity=".7"/>`;
      if (half) e += arc(`M${f(x - s)} ${f(y - s * .3)}Q${f(x)} ${f(y - s * .6)} ${f(x + s)} ${f(y - s * .3)}`, o.lid, s * .3);
      return `<g transform="rotate(${a} ${x} ${y})">${e}</g>`;
    }
    return out;
  }
  function brow(x, y, s, kind, side, o) {
    if (!kind) return '';
    const c = o.brow, w = o.bw || Math.max(1.5, s * .38), by = y - s * (o.bh || 1.75), h = s * 1.05;
    const inner = side === 'l' ? 1 : -1; // the inner end is towards the middle of the face
    let a = 0, b = 0, lift = 0; // a = outer end, b = inner end (positive = lower)
    if (kind === 'angry') { a = -s * .2; b = s * .55 }
    else if (kind === 'sad') { a = s * .35; b = -s * .45 }
    else if (kind === 'up') lift = s * .55;
    else if (kind === 'up1') lift = side === 'r' ? s * .7 : 0;
    const x1 = x - inner * h, x2 = x + inner * h, y1 = by + a - lift, y2 = by + b - lift;
    const cy = Math.min(y1, y2) - s * (kind === 'angry' || kind === 'sad' ? .15 : .35);
    return arc(`M${f(x1)} ${f(y1)}Q${f(x)} ${f(cy)} ${f(x2)} ${f(y2)}`, c, w);
  }
  function eyes(st, o, M) {
    const [lx, ly] = o.l, [rx, ry] = o.r, s = o.s;
    const e = M.e, bk = M.b || (o.always ? 'n' : '');
    let out = '';
    if (e === 'shades') {
      if (st === 'led') {
        const g = o.glow, x0 = lx - s * 1.5, w = rx - lx + s * 3;
        out = `<rect x="${f(x0)}" y="${f(ly - s)}" width="${f(w)}" height="${f(s * 2)}" rx="${f(s * .6)}" fill="#05080a" stroke="${g}" stroke-width="1.2"/>` + arc(`M${f(x0 + s * .8)} ${f(ly - s * .4)}l${f(w * .25)} 0`, g, 1.2, .7);
      } else {
        const lw = s * (o.sw || 1.45), lh = s * (o.sh || 1.15), sc = o.shade || '#151515';
        const lens = (x, y) => `<rect x="${f(x - lw)}" y="${f(y - lh)}" width="${f(lw * 2)}" height="${f(lh * 1.9)}" rx="${f(lh * .7)}" fill="${sc}"/><path d="M${f(x - lw * .5)} ${f(y - lh * .7)}l${f(lw * .6)} 0l${f(-lw * .9)} ${f(lh * 1.3)}Z" fill="#fff" opacity=".28"/>`;
        out = lens(lx, ly) + lens(rx, ry) + arc(`M${f(lx + lw * .9)} ${f(ly - lh * .5)}Q${f((lx + rx) / 2)} ${f(ly - lh)} ${f(rx - lw * .9)} ${f(ry - lh * .5)}`, sc, Math.max(1.4, s * .3));
      }
      return out + (o.always && o.brow ? brow(lx, ly, s, 'n', 'l', o) + brow(rx, ry, s, 'n', 'r', o) : '');
    }
    const le = e === 'wink' ? 'open' : e, re = e === 'wink' ? 'happy' : e;
    if (!o.single) out += one(st, lx, ly, s, le, o, 'l');
    out += one(st, rx, ry, s, re, o, 'r');
    if (o.brow && bk) { if (!o.single) out += brow(lx, ly, s, bk, 'l', o); out += brow(rx, ry, s, bk, 'r', o) }
    return out;
  }

  /* ---------- mouths ---------- */
  function mouth(st, o, M) {
    const { x, y } = o, h = o.w / 2, ink = o.ink || '#4a1d14', inn = o.inner || '#5a1d14', tg = o.tongue || '#ff7a8a', k = o.k || 1, sw = o.sw || Math.max(1.6, h * .32);
    const m = M.m;
    if (st === 'beak') {
      const c = o.color, d = o.dark || '#b8692a';
      const closed = `<path d="M${f(x - h)} ${f(y - h * .25)}Q${f(x)} ${f(y - h * .7)} ${f(x + h)} ${f(y - h * .25)}L${f(x)} ${f(y + h * (m === 'frown' || m === 'wavy' ? 1.05 : .75))}Z" fill="${c}" stroke="${d}" stroke-width="1" stroke-linejoin="round"/>` + arc(`M${f(x - h * .55)} ${f(y - h * .1)}Q${f(x)} ${f(y + h * .1)} ${f(x + h * .55)} ${f(y - h * .1)}`, d, 1);
      if (m === 'grin' || m === 'o' || m === 'grit') {
        const op = m === 'o' ? 1.15 : .9;
        return `<ellipse cx="${x}" cy="${f(y + h * .35)}" rx="${f(h * .55)}" ry="${f(h * .45 * op)}" fill="${inn}"/><path d="M${f(x - h)} ${f(y - h * .35)}Q${f(x)} ${f(y - h * .8)} ${f(x + h)} ${f(y - h * .35)}L${f(x)} ${f(y + h * .25)}Z" fill="${c}" stroke="${d}" stroke-width="1" stroke-linejoin="round"/><path d="M${f(x - h * .7)} ${f(y + h * .45 * op)}L${f(x + h * .7)} ${f(y + h * .45 * op)}L${f(x)} ${f(y + h * 1.15 * op)}Z" fill="${c}" stroke="${d}" stroke-width="1" stroke-linejoin="round"/>`;
      }
      if (m === 'tongue') return `<ellipse cx="${f(x + h * .15)}" cy="${f(y + h * .85)}" rx="${f(h * .3)}" ry="${f(h * .4)}" fill="${tg}"/>` + closed;
      if (m === 'smirk') return `<g transform="rotate(-14 ${x} ${y})">${closed}</g>`;
      return closed;
    }
    const col = st === 'led' ? o.glow : ink;
    const S = d => st === 'led' ? arc(d, col, sw * 2.4, .28) + arc(d, col, sw) : arc(d, col, sw);
    let out = '';
    if (st === 'muzzle') out += arc(`M${x} ${f(y - h * .7)}V${f(y + h * .1)}`, ink, sw * .8);
    if (m === 'smile') {
      if (st === 'muzzle') out += arc(`M${f(x - h)} ${f(y - h * .1)}Q${f(x - h * .5)} ${f(y + h * .7)} ${x} ${f(y + h * .1)}Q${f(x + h * .5)} ${f(y + h * .7)} ${f(x + h)} ${f(y - h * .1)}`, ink, sw);
      else out += S(`M${f(x - h)} ${y}Q${x} ${f(y + h * .85 * k)} ${f(x + h)} ${y}`);
    } else if (m === 'grin') {
      const d = `M${f(x - h)} ${y}Q${x} ${f(y + h * 1.5 * k)} ${f(x + h)} ${y}Z`;
      if (st === 'led') out += `<path d="${d}" fill="${col}" opacity=".9"/>`;
      else {
        const id = nid('m');
        out += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${inn}"/><g clip-path="url(#${id})">${o.noTeeth ? '' : `<rect x="${f(x - h)}" y="${f(y - 1)}" width="${f(h * 2)}" height="${f(h * .32 * k + 1)}" fill="#fff"/>`}<ellipse cx="${x}" cy="${f(y + h * .95 * k)}" rx="${f(h * .5)}" ry="${f(h * .35 * k)}" fill="${tg}"/>${o.gold ? `<rect x="${f(x + h * .2)}" y="${f(y - 1)}" width="${f(h * .3)}" height="${f(h * .34 * k + 1)}" fill="#f2c14e"/>` : ''}</g>` + arc(d, ink, sw * .7);
      }
    } else if (m === 'tongue') {
      out += `<path d="M${f(x + h * .02)} ${f(y + h * .3 * k)}q0 ${f(h * .85)} ${f(h * .36)} ${f(h * .85)}q${f(h * .36)} 0 ${f(h * .36)} ${f(-h * .85)}z" fill="${st === 'led' ? '#ff7ab6' : tg}" stroke="${st === 'led' ? 'none' : ink}" stroke-width="1"/>` + S(`M${f(x - h * .9)} ${y}Q${x} ${f(y + h * .6 * k)} ${f(x + h * .9)} ${y}`);
    } else if (m === 'smirk') out += S(`M${f(x - h * .9)} ${f(y + h * .15 * k)}Q${f(x + h * .2)} ${f(y + h * .5 * k)} ${f(x + h)} ${f(y - h * .35 * k)}`);
    else if (m === 'frown') out += S(`M${f(x - h * .8)} ${f(y + h * .45 * k)}Q${x} ${f(y - h * .35 * k)} ${f(x + h * .8)} ${f(y + h * .45 * k)}`);
    else if (m === 'grit') {
      const hh = h * .8 * Math.max(k, .6);
      if (st === 'led') out += `<rect x="${f(x - h)}" y="${f(y - hh * .3)}" width="${f(h * 2)}" height="${f(hh)}" rx="2" fill="none" stroke="${col}" stroke-width="${f(sw * .7)}"/>` + arc(`M${f(x - h / 2)} ${f(y - hh * .3)}v${f(hh)}M${x} ${f(y - hh * .3)}v${f(hh)}M${f(x + h / 2)} ${f(y - hh * .3)}v${f(hh)}`, col, sw * .5);
      else out += `<rect x="${f(x - h)}" y="${f(y - hh * .3)}" width="${f(h * 2)}" height="${f(hh)}" rx="${f(hh * .35)}" fill="#fff" stroke="${ink}" stroke-width="${f(sw * .6)}"/>` + arc(`M${f(x - h)} ${f(y + hh * .2)}H${f(x + h)}M${f(x - h / 2)} ${f(y - hh * .3)}v${f(hh)}M${x} ${f(y - hh * .3)}v${f(hh)}M${f(x + h / 2)} ${f(y - hh * .3)}v${f(hh)}`, ink, sw * .35);
    } else if (m === 'wavy') out += S(`M${f(x - h)} ${f(y + h * .2)}q${f(h * .25)} ${f(-h * .35 * k)} ${f(h * .5)} 0t${f(h * .5)} 0t${f(h * .5)} 0t${f(h * .5)} 0`);
    else if (m === 'o') out += st === 'led' ? S(`M${f(x - h * .4)} ${f(y + h * .2)}a${f(h * .4)} ${f(h * .5)} 0 1 0 ${f(h * .8)} 0a${f(h * .4)} ${f(h * .5)} 0 1 0 ${f(-h * .8)} 0`) : `<ellipse cx="${x}" cy="${f(y + h * .25)}" rx="${f(h * .42)}" ry="${f(h * .58 * Math.max(k, .7))}" fill="${inn}" stroke="${ink}" stroke-width="${f(sw * .6)}"/>`;
    else if (m === 'flat') out += S(`M${f(x - h * .7)} ${f(y + h * .18)}L${f(x + h * .7)} ${f(y - h * .02)}`);
    else if (m === 'small') out += st === 'led' ? S(`M${f(x - h * .2)} ${f(y + h * .1)}h${f(h * .4)}`) : `<ellipse cx="${x}" cy="${f(y + h * .15)}" rx="${f(h * .24)}" ry="${f(h * .3)}" fill="${inn}"/>`;
    if (st === 'fangs' && m !== 'o' && m !== 'small' && m !== 'grit') {
      const fy = y + (m === 'frown' ? -h * .05 : m === 'grin' ? 0 : h * .12);
      out += `<path d="M${f(x - h * .5)} ${f(fy)}l${f(h * .26)} 0l${f(-h * .13)} ${f(h * .5)}zM${f(x + h * .24)} ${f(fy)}l${f(h * .26)} 0l${f(-h * .13)} ${f(h * .5)}z" fill="#fff" stroke="${ink}" stroke-width=".5"/>`;
    }
    return out;
  }

  /* ---------- small extras ---------- */
  function extras(M, o) {
    let [ax, ay] = o.xp || [76, 24]; const s = o.s;
    { const dx = ax - 50, dy = ay - 51, d = Math.hypot(dx, dy); if (d > 31) { ax = f(50 + dx * 31 / d); ay = f(51 + dy * 31 / d) } }
    if (M.x === 'tears') {
      const pts = o.single ? [o.r] : [o.l, o.r];
      return pts.map(([x, y]) => `<path d="M${f(x)} ${f(y + s * .6)}c${f(-s * .6)} ${f(s * 1.3)} ${f(-s * .5)} ${f(s * 2.4)} 0 ${f(s * 2.5)}c${f(s * .5)} 0 ${f(s * .6)} ${f(-s * 1.2)} 0 ${f(-s * 2.5)}z" fill="#5ab4f0" stroke="#2b7bbf" stroke-width=".6"/>`).join('');
    }
    if (M.x === 'zzz') return `<g fill="#fff" stroke="#1b1b1b" stroke-width=".8" font-family="Arial,sans-serif" font-weight="900" paint-order="stroke"><text x="${ax - 6}" y="${ay + 6}" font-size="9">z</text><text x="${ax - 1}" y="${ay - 1}" font-size="12">Z</text></g>`;
    if (M.x === 'love') return heart(ax, ay, 9, '#ff4d6d') + heart(ax - 6, ay - 6, 6, '#ff8fa3');
    if (M.x === 'steam') return `<g fill="#fff" opacity=".9"><circle cx="${f(100 - ax - 4)}" cy="${ay + 2}" r="3.2"/><circle cx="${f(100 - ax - 8)}" cy="${ay - 2}" r="2.4"/><circle cx="${ax + 4}" cy="${ay + 2}" r="3.2"/><circle cx="${ax + 8}" cy="${ay - 2}" r="2.4"/></g>` + arc(`M${ax - 6} ${ay - 2}q2 3 0 6M${ax - 2} ${ay - 6}q-3 2 -6 0M${ax - 4} ${ay + 6}q-1 -3 2 -5`, '#e5383b', 2);
    if (M.x === 'sweat') return `<path d="M${ax} ${ay}c-2.6 4.5 -2.6 8 0 8.2c2.6 -.2 2.6 -3.7 0 -8.2z" fill="#7cc6f2" stroke="#2b7bbf" stroke-width=".6"/>`;
    return '';
  }
  const tint = (M, d) => M.t && d ? `<path d="${d}" fill="${M.t}" opacity=".3"/>` : '';
  const SH = 'url(#lt)';
  const shade = d => `<path d="${d}" fill="${SH}"/>`;

  /* ---------- the characters ---------- */
  const LIST = [
    // ---------------- animals ----------------
    { n: 'Fox', bg: '#1f4e4f', draw(M) {
      const face = 'M50 84C38 84 20 70 16 54C14 40 28 26 50 26C72 26 86 40 84 54C80 70 62 84 50 84Z';
      const E = { l: [38, 51], r: [62, 51], s: 5.2, iris: '#d18a1c', ink: '#2b1d16', lid: '#e8742a', brow: '#7a3410', look: [.6, 0], xp: [80, 22] };
      return `<path d="M10 100Q14 82 34 80L50 92L66 80Q86 82 90 100Z" fill="#c9561a"/><path d="M30 100Q32 82 50 80Q68 82 70 100Z" fill="#fbf3e8"/>
      <g transform="rotate(-7 50 60)"><path d="M24 48L20 10L47 31Z" fill="#e8742a"/><path d="M27 39L25 19L39 30Z" fill="#3a1f12"/><path d="M76 48L80 10L53 31Z" fill="#d9661f"/><path d="M73 39L75 19L61 30Z" fill="#3a1f12"/>
      <path d="${face}" fill="#e8742a"/><path d="M44 27Q50 42 56 27Z" fill="#c9561a"/>
      <path d="M50 84C40 84 24 74 18 58C26 62 34 62 40 68C44 66 47 66 50 66C53 66 56 66 60 68C66 62 74 62 82 58C76 74 60 84 50 84Z" fill="#fbf3e8"/>${shade(face)}${tint(M, face)}
      ${eyes('oval', E, M)}<ellipse cx="50" cy="66" rx="4.6" ry="3.3" fill="#2b1d16"/><ellipse cx="48.6" cy="65" rx="1.4" ry=".9" fill="#fff" opacity=".6"/>
      ${mouth('muzzle', { x: 50, y: 73, w: 11, ink: '#3a1a10' }, M)}</g>${extras(M, E)}`;
    } },
    { n: 'Owl', bg: '#1d3557', draw(M) {
      const body = 'M50 17C75 17 89 40 89 64C89 88 72 102 50 102C28 102 11 88 11 64C11 40 25 17 50 17Z';
      const E = { l: [36.5, 45], r: [63.5, 45], s: 8.6, ring: '#f2a33a', ink: '#151515', lid: '#c79a6b', brow: '#4a2a14', bw: 3, bh: 1.6, look: [0, .3], xp: [82, 20] };
      return `<path d="M23 36L15 12L36 27Z" fill="#6d4329"/><path d="M77 36L85 12L64 27Z" fill="#6d4329"/><path d="${body}" fill="#8a5a3c"/>
      <path d="M50 62C67 62 75 78 75 102H25C25 78 33 62 50 62Z" fill="#d1a676"/>${arc('M40 74q3 3 6 0M54 74q3 3 6 0M33 84q3 3 6 0M47 84q3 3 6 0M61 84q3 3 6 0M40 94q3 3 6 0M54 94q3 3 6 0', '#a8784c', 1.6)}
      <path d="M11 62C11 82 19 94 30 100C24 86 22 72 25 56Z" fill="#6d4329"/><path d="M89 62C89 82 81 94 70 100C76 86 78 72 75 56Z" fill="#6d4329"/>
      <path d="M50 33C44 24 20 24 20 45C20 60 35 64 50 59C65 64 80 60 80 45C80 24 56 24 50 33Z" fill="#ead6ad"/>${shade(body)}${tint(M, body)}
      ${eyes('disc', E, M)}${mouth('beak', { x: 50, y: 57, w: 8, color: '#f2a33a', dark: '#b5701c', inner: '#5a2b22' }, M)}${extras(M, E)}`;
    } },
    { n: 'Frog', bg: '#3d2c5e', draw(M) {
      const head = 'M7 76C7 56 26 49 50 49C74 49 93 56 93 76C93 92 74 100 50 100C26 100 7 92 7 76Z';
      const E = { l: [31, 43], r: [69, 43], s: 8, iris: '#e8c547', ink: '#1a1a1a', lid: '#5cb85c', brow: '#2e7d32', bh: 1.9, xp: [86, 22] };
      return `<ellipse cx="50" cy="98" rx="48" ry="9" fill="#2f7a3a"/><circle cx="31" cy="45" r="14.5" fill="#5cb85c"/><circle cx="69" cy="45" r="14.5" fill="#5cb85c"/><path d="${head}" fill="#5cb85c"/>
      <path d="M22 86C30 96 70 96 78 86C66 91 34 91 22 86Z" fill="#a8e07a"/><circle cx="40" cy="57" r="2.2" fill="#3f9a3f"/><circle cx="64" cy="56" r="1.6" fill="#3f9a3f"/><circle cx="72" cy="62" r="2" fill="#3f9a3f"/>
      <ellipse cx="22" cy="72" rx="5" ry="3" fill="#ff8fa3" opacity=".55"/><ellipse cx="78" cy="72" rx="5" ry="3" fill="#ff8fa3" opacity=".55"/><circle cx="46.5" cy="61" r="1.2" fill="#1f5e22"/><circle cx="53.5" cy="61" r="1.2" fill="#1f5e22"/>
      ${shade(head)}${tint(M, head)}${eyes('oval', E, M)}${mouth('line', { x: 50, y: 69, w: 42, k: .62, ink: '#1f5e22', inner: '#7a1f2a', sw: 2.8, noTeeth: true }, M)}${extras(M, E)}`;
    } },
    { n: 'Penguin', bg: '#8ecae6', draw(M) {
      const body = 'M50 15C66 15 78 34 80 58C82 82 72 102 50 102C28 102 18 82 20 58C22 34 34 15 50 15Z';
      const mask = 'M50 31C42 23 27 28 28 46C29 60 38 69 50 71C62 69 71 60 72 46C73 28 58 23 50 31Z';
      const E = { l: [41.5, 46], r: [58.5, 46], s: 3.8, ink: '#1d2733', lid: '#fff', brow: '#1d2733', xp: [80, 22] };
      return `<path d="M21 62C10 70 10 85 16 93C21 83 24 74 25 64Z" fill="#151d27"/><path d="M79 62C90 70 90 85 84 93C79 83 76 74 75 64Z" fill="#151d27"/><path d="${body}" fill="#1d2733"/>
      <path d="M50 70C64 70 70 85 70 102H30C30 85 36 70 50 70Z" fill="#f4f6f8"/><path d="${mask}" fill="#fff"/>
      <path d="M29 72Q50 82 71 72L71 79Q50 89 29 79Z" fill="#e63946"/><path d="M58 79L64 96L56 93Z" fill="#c1121f"/>
      <ellipse cx="36" cy="56" rx="3.6" ry="2.2" fill="#ff8fa3" opacity=".7"/><ellipse cx="64" cy="56" rx="3.6" ry="2.2" fill="#ff8fa3" opacity=".7"/>${shade(body)}${tint(M, mask)}
      ${eyes('dot', E, M)}${mouth('beak', { x: 50, y: 55, w: 11, color: '#f4a261', dark: '#c46f2a', inner: '#7a2a20' }, M)}${extras(M, E)}`;
    } },
    { n: 'Bear', bg: '#2d6a4f', draw(M) {
      const head = 'M50 21C74 21 89 38 89 59C89 82 72 96 50 96C28 96 11 82 11 59C11 38 26 21 50 21Z';
      const E = { l: [35, 52], r: [65, 52], s: 3.7, ink: '#1e120a', lid: '#8b5a2b', brow: '#4a2a12', xp: [84, 18] };
      return `<circle cx="21" cy="25" r="12" fill="#7a4c22"/><circle cx="21" cy="25" r="6" fill="#c08552"/><circle cx="79" cy="25" r="12" fill="#7a4c22"/><circle cx="79" cy="25" r="6" fill="#c08552"/>
      <path d="${head}" fill="#8b5a2b"/><ellipse cx="50" cy="71" rx="17" ry="13" fill="#e0b88a"/><path d="M43 63Q50 58 57 63Q50 71 43 63Z" fill="#2b1a10"/><ellipse cx="48" cy="62" rx="2" ry="1" fill="#fff" opacity=".4"/>
      ${shade(head)}${tint(M, head)}${eyes('dot', E, M)}${mouth('muzzle', { x: 50, y: 74, w: 10, ink: '#2b1a10', inner: '#5a1d14' }, M)}${extras(M, E)}`;
    } },
    { n: 'Puppy', bg: '#e76f51', draw(M) {
      const head = 'M50 26C70 26 80 40 80 56C80 74 66 86 50 86C34 86 20 74 20 56C20 40 30 26 50 26Z';
      const E = { l: [39, 50], r: [61, 50], s: 5, iris: '#5a3420', ink: '#2b1d16', lid: '#f1dcc0', brow: '#6b4226', xp: [80, 20] };
      return `<path d="M26 90Q50 102 74 90L74 104L26 104Z" fill="#f1dcc0"/><g transform="rotate(9 50 60)"><path d="${head}" fill="#f1dcc0"/><ellipse cx="62" cy="49" rx="11" ry="12.5" fill="#a0673e"/>
      <ellipse cx="50" cy="69" rx="14" ry="10.5" fill="#fff8ee"/>${shade(head)}${tint(M, head)}
      <path d="M25 33C9 35 5 61 14 76C21 74 27 61 29 44Z" fill="#7a4a2c"/><path d="M75 33C91 35 95 61 86 76C79 74 73 61 71 44Z" fill="#7a4a2c"/>
      ${eyes('oval', E, M)}<ellipse cx="50" cy="63" rx="5.4" ry="3.8" fill="#2b1d16"/><ellipse cx="48.4" cy="62" rx="1.6" ry="1" fill="#fff" opacity=".55"/>
      ${mouth('muzzle', { x: 50, y: 72, w: 10, ink: '#3a2418' }, M)}<path d="M30 88Q50 98 70 88L70 95Q50 105 30 95Z" fill="#2a6fdb"/><circle cx="50" cy="99" r="3.5" fill="#f2c14e"/></g>${extras(M, E)}`;
    } },
    { n: 'Monkey', bg: '#d9a92e', draw(M) {
      const head = 'M50 18C70 18 80 32 80 52C80 76 66 90 50 90C34 90 20 76 20 52C20 32 30 18 50 18Z';
      const face = 'M50 40C44 30 28 32 28 48C28 60 32 64 30 70C34 84 44 87 50 87C56 87 66 84 70 70C68 64 72 60 72 48C72 32 56 30 50 40Z';
      const E = { l: [41, 49], r: [59, 49], s: 5, iris: '#6b3f22', ink: '#2a160a', lid: '#e8b98a', brow: '#3a1f10', xp: [82, 20] };
      return `<circle cx="17" cy="54" r="11" fill="#5c331a"/><circle cx="17" cy="54" r="6" fill="#e8b98a"/><circle cx="83" cy="54" r="11" fill="#5c331a"/><circle cx="83" cy="54" r="6" fill="#e8b98a"/>
      <path d="M43 22Q46 7 51 18Q56 9 59 21Z" fill="#6b3f22"/><path d="${head}" fill="#6b3f22"/><path d="${face}" fill="#e8b98a"/>${shade(head)}${tint(M, face)}
      ${eyes('oval', E, M)}<ellipse cx="47" cy="62" rx="1.4" ry="1.8" fill="#5a2b1a"/><ellipse cx="53" cy="62" rx="1.4" ry="1.8" fill="#5a2b1a"/>
      ${mouth('line', { x: 50, y: 71, w: 18, k: .8, ink: '#5a2b1a' }, M)}${extras(M, E)}`;
    } },
    { n: 'Lion', bg: '#9b2226', draw(M) {
      let mane = ''; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r = i % 2 ? 31 : 41; mane += (i ? 'L' : 'M') + f(50 + Math.cos(a) * r) + ' ' + f(55 + Math.sin(a) * r) } mane += 'Z';
      const face = 'M50 31C66 31 74 43 74 57C74 73 62 83 50 83C38 83 26 73 26 57C26 43 34 31 50 31Z';
      const E = { l: [41, 53], r: [59, 53], s: 4.5, iris: '#b5651d', ink: '#2a160a', lid: '#f0c066', brow: '#8a4a14', xp: [84, 18] };
      return `<path d="${mane}" fill="#a0521a"/><circle cx="50" cy="55" r="32" fill="#c9762a"/><circle cx="31" cy="33" r="6" fill="#f0c066"/><circle cx="69" cy="33" r="6" fill="#f0c066"/>
      <path d="${face}" fill="#f0c066"/><ellipse cx="44" cy="69" rx="8" ry="6.2" fill="#fbe3b0"/><ellipse cx="56" cy="69" rx="8" ry="6.2" fill="#fbe3b0"/><path d="M45 61L55 61L50 66.5Z" fill="#5a2b1a"/>
      <g fill="#8a4a14"><circle cx="41" cy="68" r=".9"/><circle cx="38" cy="71" r=".9"/><circle cx="59" cy="68" r=".9"/><circle cx="62" cy="71" r=".9"/></g>${shade(face)}${tint(M, face)}
      ${eyes('oval', E, M)}${mouth('muzzle', { x: 50, y: 73, w: 9, ink: '#5a2b1a' }, M)}${extras(M, E)}`;
    } },
    // ---------------- people ----------------
    { n: 'Grandma', bg: '#a98bd1', draw(M) {
      const face = 'M50 31C64 31 72 41 72 55C72 71 62 81 50 81C38 81 28 71 28 55C28 41 36 31 50 31Z';
      const E = { l: [41, 55], r: [59, 55], s: 3, ink: '#3a2a2a', lid: '#f6d2b4', brow: '#9a9aa4', xp: [80, 26] };
      const glasses = M.e === 'shades' ? '' : `<g fill="#fff" fill-opacity=".14" stroke="#7b4f9a" stroke-width="1.8"><circle cx="41" cy="55" r="7.5"/><circle cx="59" cy="55" r="7.5"/></g>${arc('M48.5 54q1.5 -1.6 3 0M33.5 54L28 51M66.5 54L72 51', '#7b4f9a', 1.6)}`;
      return `<ellipse cx="50" cy="50" rx="28" ry="29" fill="#cfcfd8"/><circle cx="50" cy="19" r="10" fill="#d9d9e1"/>${arc('M43 17q7 -5 14 0', '#b9b9c4', 1.4)}
      <path d="M14 102C16 85 30 79 50 79C70 79 84 85 86 102Z" fill="#e07a9a"/><path d="M42 79L50 91L58 79Z" fill="#fff"/><rect x="44" y="70" width="12" height="11" fill="#f6d2b4"/>
      <path d="${face}" fill="#f6d2b4"/>${shade(face)}<path d="M26 52C24 31 40 23 50 27C60 23 76 31 74 52C70 40 61 34 50 36C39 34 30 40 26 52Z" fill="#e3e3ea"/>
      <g fill="#fff" stroke="#e8e0f0" stroke-width=".4">${[34, 39, 44.5, 50, 55.5, 61, 66].map((x, i) => `<circle cx="${x}" cy="${f(87.6 - Math.abs(i - 3) * 1.2)}" r="1.9"/>`).join('')}</g>
      <circle cx="28.5" cy="62" r="2" fill="#fff"/><circle cx="71.5" cy="62" r="2" fill="#fff"/><ellipse cx="35" cy="65" rx="4.5" ry="2.6" fill="#f08a9a" opacity=".55"/><ellipse cx="65" cy="65" rx="4.5" ry="2.6" fill="#f08a9a" opacity=".55"/>
      ${tint(M, face)}${eyes('dot', E, M)}${arc('M31 59l-2.5 1.2M69 59l2.5 1.2', '#d9a88a', 1)}${mouth('line', { x: 50, y: 69, w: 10, ink: '#a0404a', inner: '#7a2a30' }, M)}${glasses}${extras(M, E)}`;
    } },
    { n: 'Grandpa', bg: '#c8915a', draw(M) {
      const head = 'M50 21C66 21 74 35 74 52C74 70 64 82 50 82C36 82 26 70 26 52C26 35 34 21 50 21Z';
      const E = { l: [41, 50], r: [59, 50], s: 3, ink: '#2a1a10', lid: '#e8b48f', brow: '#f2f2f2', bw: 3.2, bh: 1.9, always: true, xp: [80, 18] };
      return `<path d="M12 102C14 85 30 79 50 79C70 79 86 85 88 102Z" fill="#5f6b4e"/><path d="M41 79L50 88L59 79Z" fill="#fff"/><path d="M44 86L50 89L56 86L56 92L50 89L44 92Z" fill="#c1121f"/>
      <ellipse cx="25" cy="54" rx="5" ry="7" fill="#dca07c"/><ellipse cx="75" cy="54" rx="5" ry="7" fill="#dca07c"/><path d="${head}" fill="#e8b48f"/>${shade(head)}
      <path d="M26.5 54C21 43 23 36 31 33C30 40 30 47 33 54Z" fill="#f5f5f5"/><path d="M73.5 54C79 43 77 36 69 33C70 40 70 47 67 54Z" fill="#f5f5f5"/><ellipse cx="42" cy="29" rx="7" ry="3" fill="#fff" opacity=".35"/>
      ${tint(M, head)}${eyes('dot', E, M)}<ellipse cx="50" cy="60" rx="5.2" ry="6.4" fill="#d48d6c"/>${mouth('line', { x: 50, y: 73, w: 9, ink: '#6a2a20' }, M)}
      <path d="M34 69C38 62 46 62 50 65.5C54 62 62 62 66 69C59 71.5 54 69.5 50 68C46 69.5 41 71.5 34 69Z" fill="#f5f5f5"/>${extras(M, E)}`;
    } },
    { n: 'Hijab', bg: '#e08e95', draw(M) {
      const face = 'M50 31C63 31 70 42 70 56C70 71 61 80 50 80C39 80 30 71 30 56C30 42 37 31 50 31Z';
      const E = { l: [42, 55], r: [58, 55], s: 4.1, iris: '#3a2414', ink: '#1d120c', lid: '#c98e6b', brow: '#2a1a10', lash: true, xp: [78, 22] };
      return `<path d="M50 13C75 13 87 34 87 57C87 78 81 91 93 102H7C19 91 13 78 13 57C13 34 25 13 50 13Z" fill="#6d597a"/>
      <path d="M50 23C67 23 75 38 75 55C75 73 64 85 50 85C36 85 25 73 25 55C25 38 33 23 50 23Z" fill="#efe1e8"/><path d="${face}" fill="#c98e6b"/>${shade(face)}
      <path d="M29 77C39 92 61 92 71 77C79 85 85 95 87 102H13C15 95 21 85 29 77Z" fill="#5a4766"/>${arc('M36 90Q50 96 64 90', '#4a3a55', 1.2)}<circle cx="68" cy="84" r="2.4" fill="#f2c14e"/>
      <ellipse cx="36" cy="64" rx="4" ry="2.4" fill="#e0707a" opacity=".45"/><ellipse cx="64" cy="64" rx="4" ry="2.4" fill="#e0707a" opacity=".45"/>
      ${tint(M, face)}${eyes('oval', E, M)}${mouth('line', { x: 50, y: 68, w: 10, ink: '#9e3b4f', inner: '#6a1f2f', sw: 2.4 }, M)}${extras(M, E)}`;
    } },
    { n: 'Curly', bg: '#f08a3c', draw(M) {
      const face = 'M50 35C63 35 71 45 71 59C71 74 62 83 50 83C38 83 29 74 29 59C29 45 37 35 50 35Z';
      const E = { l: [42, 58], r: [58, 58], s: 4.6, iris: '#3a2010', ink: '#140a05', lid: '#8d5524', brow: '#140a05', xp: [84, 20] };
      const cl = [[50, 22, 15], [33, 28, 13], [67, 28, 13], [23, 44, 12], [77, 44, 12], [22, 60, 10], [78, 60, 10], [40, 16, 10], [60, 16, 10], [28, 72, 7], [72, 72, 7]];
      return `${cl.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b1a12"/>`).join('')}${arc(cl.slice(0, 9).map(([x, y, r]) => `M${f(x - r * .5)} ${f(y - r * .1)}q${f(r * .25)} ${f(-r * .5)} ${f(r * .5)} 0t${f(r * .5)} 0`).join(''), '#4a3022', 1.6)}
      <path d="M14 102C16 86 30 80 50 80C70 80 84 86 86 102Z" fill="#2a9d8f"/><rect x="44" y="72" width="12" height="10" fill="#7a4a1e"/><path d="${face}" fill="#8d5524"/>${shade(face)}
      <path d="M31 50C33 38 44 34 50 38C56 34 67 38 69 50C64 44 57 42 50 44C43 42 36 44 31 50Z" fill="#2b1a12"/>
      <circle cx="29.5" cy="66" r="3.6" fill="none" stroke="#f2c14e" stroke-width="1.5"/><circle cx="70.5" cy="66" r="3.6" fill="none" stroke="#f2c14e" stroke-width="1.5"/>
      <g fill="#5a3214"><circle cx="37" cy="65" r=".9"/><circle cx="40" cy="67" r=".9"/><circle cx="60" cy="67" r=".9"/><circle cx="63" cy="65" r=".9"/></g>
      ${tint(M, face)}${eyes('oval', E, M)}${mouth('line', { x: 50, y: 71, w: 12, ink: '#3a1408', inner: '#4a1208' }, M)}${extras(M, E)}`;
    } },
    { n: 'Cap', bg: '#3d6f96', draw(M) {
      const head = 'M50 27C64 27 72 37 72 51C72 65 66 76 56 80L44 80C34 76 28 65 28 51C28 37 36 27 50 27Z';
      const E = { l: [42, 54], r: [58, 54], s: 3.4, ink: '#1e140c', lid: '#f0c39a', brow: '#4a2e18', always: true, bw: 2, xp: [84, 30] };
      return `<path d="M8 102C10 81 27 72 50 72C73 72 90 81 92 102Z" fill="#e9a23b"/><path d="M30 74Q50 92 70 74Q66 86 50 88Q34 86 30 74Z" fill="#c9861f"/>${arc('M44 86v10M56 86v10', '#fff', 1.4)}
      ${arc('M27 82Q50 102 73 82', '#222', 4)}<rect x="22" y="76" width="9" height="12" rx="4" fill="#333"/><rect x="69" y="76" width="9" height="12" rx="4" fill="#333"/>
      <g transform="rotate(-6 50 55)"><ellipse cx="28" cy="54" rx="4" ry="5.5" fill="#e3ac80"/><ellipse cx="72" cy="54" rx="4" ry="5.5" fill="#e3ac80"/><path d="${head}" fill="#f0c39a"/>${shade(head)}
      <path d="M30 44L33 38L36 44L39 39L42 44Z" fill="#5a3a1a"/><path d="M27 43C26 24 38 16 51 16C65 16 74 26 74 41Z" fill="#e63946"/><path d="M60 39Q78 36 93 44Q80 50 64 45Z" fill="#c1121f"/>
      <path d="M48 23l2 4.4 4.8.6-3.5 3.3.9 4.7-4.2-2.3-4.2 2.3.9-4.7-3.5-3.3 4.8-.6z" fill="#fff"/><circle cx="51" cy="17" r="1.6" fill="#c1121f"/>
      ${tint(M, head)}${eyes('dot', E, M)}${mouth('line', { x: 51, y: 68, w: 10, ink: '#5a2a18' }, M)}</g>${extras(M, E)}`;
    } },
    { n: 'Beard', bg: '#5b6a33', draw(M) {
      const face = 'M50 28C64 28 72 38 72 52C72 64 66 74 50 74C34 74 28 64 28 52C28 38 36 28 50 28Z';
      const E = { l: [42, 50], r: [58, 50], s: 3.2, ink: '#1e120a', lid: '#e0ac8a', brow: '#3d2817', bw: 2.8, always: true, xp: [82, 22] };
      return `<path d="M12 102C14 85 30 79 50 79C70 79 86 85 88 102Z" fill="#bc4749"/>${arc('M22 86V102M34 81V102M66 81V102M78 86V102M12 92H88', '#8c2f31', 1.6)}
      <circle cx="50" cy="15" r="8" fill="#3d2817"/><ellipse cx="27.5" cy="53" rx="4" ry="5.5" fill="#d29a78"/><ellipse cx="72.5" cy="53" rx="4" ry="5.5" fill="#d29a78"/><path d="${face}" fill="#e0ac8a"/>${shade(face)}
      <path d="M28 46C26 26 40 19 50 19C62 19 74 26 72 46C68 36 60 31 50 31C40 31 32 36 28 46Z" fill="#3d2817"/>
      <path d="M27 50C27 66 30 79 38 87C44 93 56 93 62 87C70 79 73 66 73 50C69 59 63 62 58 61C54 59 46 59 42 61C37 62 31 59 27 50Z" fill="#4a3020"/>
      ${arc('M34 70q2 6 0 10M42 78q1 5 0 8M58 78q-1 5 0 8M66 70q-2 6 0 10', '#3a2416', 1.2)}<path d="M38 64C42 59 47 59 50 62C53 59 58 59 62 64C57 66 54 65 50 64.5C46 65 43 66 38 64Z" fill="#3a2416"/>
      ${tint(M, face)}${eyes('dot', E, M)}<ellipse cx="50" cy="56" rx="3.4" ry="2.6" fill="#c98a68"/>${mouth('line', { x: 50, y: 70, w: 9, ink: '#e8c6a8', inner: '#2a1208', sw: 2 }, M)}${extras(M, E)}`;
    } },
    { n: 'Boss', bg: '#34495e', draw(M) {
      const head = 'M32 34C32 24 40 20 50 20C60 20 68 24 68 34L68 54C68 64 62 70 56 72L44 72C38 70 32 64 32 54Z';
      const E = { l: [43, 45], r: [57, 45], s: 2.8, ink: '#111', lid: '#d8a07a', brow: '#151515', bw: 2.6, bh: 1.7, always: true, xp: [80, 22] };
      return `<path d="M5 102C7 81 26 70 50 70C74 70 93 81 95 102Z" fill="#2b2d42"/><path d="M39 70L50 94L61 70Z" fill="#fff"/><path d="M47.5 74L52.5 74L54.5 92L50 97L45.5 92Z" fill="#c1121f"/><path d="M46.5 72L53.5 72L52.5 76.5L47.5 76.5Z" fill="#9d0208"/>
      ${arc('M39 70L45 84L38 96M61 70L55 84L62 96', '#1a1b2e', 1.6)}<rect x="64" y="84" width="9" height="3" rx="1" fill="#e9ecef"/><rect x="44" y="62" width="12" height="10" fill="#c88f6a"/>
      <ellipse cx="31.5" cy="47" rx="3.5" ry="5" fill="#c88f6a"/><ellipse cx="68.5" cy="47" rx="3.5" ry="5" fill="#c88f6a"/><path d="${head}" fill="#d8a07a"/>${shade(head)}
      <path d="M33 58C35 66 42 72 50 72C58 72 65 66 67 58C64 64 58 67 50 67C42 67 36 64 33 58Z" fill="#3a2a20" opacity=".16"/>
      <path d="M30 38C30 20 42 14 52 14C64 14 72 22 70 38C66 30 58 26 48 28C40 28 34 32 30 38Z" fill="#161616"/>${arc('M40 20Q50 16 60 20', '#555', 1.2)}
      ${tint(M, head)}${eyes('dot', E, M)}<path d="M50 47L48 55L52 55Z" fill="#b97d58"/>${mouth('line', { x: 50, y: 61, w: 9, ink: '#5a2a20' }, M)}${extras(M, E)}`;
    } },
    { n: 'Sheikh', bg: '#d9c48a', draw(M) {
      const face = 'M50 31C61 31 67 41 67 55C67 72 60 84 50 84C40 84 33 72 33 55C33 41 39 31 50 31Z';
      const E = { l: [43, 53], r: [57, 53], s: 3.8, iris: '#2a1a10', ink: '#140c06', lid: '#c68e60', brow: '#140c06', xp: [80, 20] };
      return `<path d="M50 14C72 14 82 30 82 50L89 102H11L18 50C18 30 28 14 50 14Z" fill="#f6f6f2"/>${arc('M24 60L18 96M76 60L82 96M30 70L28 98M70 70L72 98', '#dcdcd4', 1.4)}
      <path d="M30 90Q50 80 70 90L70 102H30Z" fill="#fdfdfb"/>${arc('M50 86V102', '#e0e0d8', 1.2)}<path d="${face}" fill="#c68e60"/>${shade(face)}
      <path d="M33 42C29 58 29 76 22 98L14 98C22 76 24 54 30 37Z" fill="#ececE6"/><path d="M67 42C71 58 71 76 78 98L86 98C78 76 76 54 70 37Z" fill="#ececE6"/>
      <path d="M31 40C34 33 42 30 50 30C58 30 66 33 69 40C63 36 57 35 50 35C43 35 37 36 31 40Z" fill="#f6f6f2"/>
      ${arc('M23 28Q50 17 77 28', '#141414', 4.2)}${arc('M24 34Q50 23 76 34', '#141414', 3.2)}
      ${tint(M, face)}${eyes('oval', E, M)}<path d="M50 54L47.5 63L52.5 63Z" fill="#a8703f"/>${mouth('line', { x: 50, y: 71, w: 8, ink: '#4a1a10' }, M)}
      <path d="M41 74C42 83 46 87 50 87C54 87 58 83 59 74C56 78 44 78 41 74Z" fill="#1e1410"/><path d="M42 67.5Q50 64 58 67.5Q50 69.5 42 67.5Z" fill="#1e1410"/>${extras(M, E)}`;
    } },
    // ---------------- characters ----------------
    { n: 'Robot', bg: '#1f7a6e', draw(M) {
      const g = M.t === '#e5383b' ? '#ff4d4d' : M.t ? '#9be564' : M.e === 'heart' ? '#ff7ab6' : '#48e5c2';
      const E = { l: [40, 44], r: [60, 44], s: 5, glow: g, xp: [84, 18] };
      let ex = '';
      if (M.x === 'tears') ex = [36, 61].map(x => `<rect x="${x}" y="51" width="3" height="3" fill="${g}"/><rect x="${x}" y="57" width="3" height="3" fill="${g}" opacity=".6"/>`).join('');
      else if (M.x === 'love') ex = heart(82, 20, 9, '#ff7ab6');
      else if (M.x === 'sweat') ex = '<path d="M84 32c-2.6 4.5 -2.6 8 0 8.2c2.6 -.2 2.6 -3.7 0 -8.2z" fill="#7cc6f2"/>';
      else ex = extras(M, E);
      return `${arc('M50 21V11', '#9aa5b1', 3)}<circle cx="50" cy="10" r="4" fill="${M.t === '#e5383b' ? '#ff4d4d' : '#ff595e'}"/><path d="M14 102L19 82H81L86 102Z" fill="#8d99ae"/><rect x="40" y="76" width="20" height="8" fill="#6c7a8e"/>
      <circle cx="30" cy="91" r="3" fill="#ffd166"/><circle cx="40" cy="91" r="3" fill="#48e5c2"/><rect x="56" y="88" width="20" height="6" rx="2" fill="#5c6b80"/>
      <rect x="14" y="38" width="9" height="18" rx="3" fill="#9aa5b1"/><rect x="77" y="38" width="9" height="18" rx="3" fill="#9aa5b1"/>
      <rect x="21" y="20" width="58" height="58" rx="11" fill="#c9d1d9"/><path d="M68 20A11 11 0 0 1 79 31V67A11 11 0 0 1 68 78H60C66 66 68 40 68 20Z" fill="#aeb8c4"/>
      <rect x="27" y="29" width="46" height="38" rx="7" fill="#0d1b24"/><rect x="27" y="29" width="46" height="38" rx="7" fill="${g}" opacity=".07"/>
      <g fill="#8d99ae"><circle cx="26" cy="25" r="1.6"/><circle cx="74" cy="25" r="1.6"/><circle cx="26" cy="73" r="1.6"/><circle cx="74" cy="73" r="1.6"/></g>
      ${eyes('led', E, M)}${mouth('led', { x: 50, y: 56, w: 18, glow: g, sw: 2.2 }, M)}${ex}`;
    } },
    { n: 'Alien', bg: '#3c096c', draw(M) {
      const head = 'M50 13C73 13 85 29 85 46C85 64 64 86 50 88C36 86 15 64 15 46C15 29 27 13 50 13Z';
      const E = { l: [36, 51], r: [64, 51], s: 9.2, ink: '#0d0d12', lid: '#7bd389', brow: '#2f8f4e', bh: 1.4, xp: [84, 20] };
      return `<g fill="#fff" opacity=".7"><circle cx="16" cy="20" r=".9"/><circle cx="86" cy="70" r="1.1"/><circle cx="12" cy="74" r=".7"/><circle cx="88" cy="36" r=".7"/></g>
      ${arc('M39 17L31 7M61 17L69 7', '#5fbf6f', 2)}<circle cx="31" cy="7" r="3.2" fill="#ffd166"/><circle cx="69" cy="7" r="3.2" fill="#ffd166"/>
      <path d="M30 102C32 90 41 85 50 85C59 85 68 90 70 102Z" fill="#5a189a"/><path d="M40 86L50 94L60 86Z" fill="#c77dff"/><path d="${head}" fill="#7bd389"/>
      <circle cx="40" cy="25" r="3" fill="#9be7a8"/><circle cx="58" cy="22" r="2" fill="#9be7a8"/><circle cx="68" cy="31" r="2.4" fill="#9be7a8"/>${shade(head)}${tint(M, head)}
      ${eyes('almond', E, M)}${mouth('line', { x: 50, y: 73, w: 7, ink: '#1f5e22', inner: '#1f3a22', noTeeth: true }, M)}${extras(M, E)}`;
    } },
    { n: 'Astronaut', bg: '#0b132b', draw(M) {
      const E = { l: [44, 54], r: [56, 54], s: 2.5, ink: '#1e140c', lid: '#f1c27d', brow: '#6b4226', bw: 1.5, xp: [79, 33] };
      return `<circle cx="80" cy="22" r="7" fill="#f4a261"/>${arc('M70 25Q80 17 91 19', '#ffd6a5', 1.4)}<g fill="#fff"><circle cx="18" cy="24" r=".9"/><circle cx="24" cy="72" r=".7"/><circle cx="86" cy="58" r=".8"/></g>
      <path d="M10 102C12 83 28 76 50 76C72 76 88 83 90 102Z" fill="#e8eaed"/><path d="M25 80Q50 93 75 80L75 87Q50 100 25 87Z" fill="#9aa5b1"/><rect x="62" y="90" width="10" height="7" rx="1" fill="#e63946"/><rect x="62" y="90" width="4" height="3.5" fill="#1d3557"/>
      <circle cx="50" cy="50" r="33" fill="#e8eaed"/><circle cx="50" cy="50" r="33" fill="${SH}"/><circle cx="19" cy="50" r="4" fill="#ffd166"/><circle cx="81" cy="50" r="4" fill="#9aa5b1"/>
      <ellipse cx="50" cy="52" rx="25" ry="23" fill="#1b2a49"/><circle cx="50" cy="55" r="15" fill="#f1c27d"/><path d="M35 52C35 41 43 38 50 38C58 38 65 42 65 52C61 46 56 44 50 45C44 44 39 47 35 52Z" fill="#6b4226"/>
      ${tint(M, 'M35 55a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z')}${eyes('dot', E, M)}<ellipse cx="41" cy="60" rx="2.6" ry="1.6" fill="#f08a9a" opacity=".6"/><ellipse cx="59" cy="60" rx="2.6" ry="1.6" fill="#f08a9a" opacity=".6"/>
      ${mouth('line', { x: 50, y: 62, w: 6.5, ink: '#6a2a18', sw: 1.5 }, M)}<path d="M30 42C34 32 44 29 54 30C44 32 36 37 33 46Z" fill="#fff" opacity=".45"/><ellipse cx="50" cy="52" rx="25" ry="23" fill="none" stroke="#cdd3da" stroke-width="2"/>${extras(M, E)}`;
    } },
    { n: 'Pirate', bg: '#1b4965', draw(M) {
      const face = 'M50 28C64 28 72 40 72 54C72 70 62 80 50 80C38 80 28 70 28 54C28 40 36 28 50 28Z';
      const E = { l: [41, 53], r: [59, 53], s: 4.4, iris: '#2b6cb0', ink: '#1a120c', lid: '#d9a066', brow: '#2a1a10', bw: 2.4, single: true, always: true, xp: [82, 22] };
      return `<path d="M12 102C14 85 30 79 50 79C70 79 86 85 88 102Z" fill="#3a2a1a"/><path d="M40 79L50 92L60 79Z" fill="#f4f1ea"/><circle cx="38" cy="92" r="1.6" fill="#f2c14e"/><circle cx="62" cy="92" r="1.6" fill="#f2c14e"/>
      <path d="${face}" fill="#d9a066"/>${shade(face)}<path d="M30 60C32 72 40 80 50 80C60 80 68 72 70 60C66 70 58 74 50 74C42 74 34 70 30 60Z" fill="#3a2a1a" opacity=".22"/>
      <path d="M26 46C24 28 36 20 50 20C64 20 76 28 74 46C66 38 58 36 50 36C42 36 34 38 26 46Z" fill="#d62828"/><g fill="#fff"><circle cx="38" cy="29" r="1.6"/><circle cx="50" cy="26" r="1.6"/><circle cx="62" cy="29" r="1.6"/><circle cx="44" cy="35" r="1.3"/><circle cx="56" cy="35" r="1.3"/></g>
      <path d="M72 38L86 42L80 50Z" fill="#b51d1d"/><path d="M72 41L84 56L76 54Z" fill="#b51d1d"/><circle cx="29" cy="63" r="3.4" fill="none" stroke="#f2c14e" stroke-width="1.6"/>
      ${tint(M, face)}${M.e === 'shades' ? '' : `${arc('M27 42L73 61', '#111', 1.8)}<ellipse cx="41" cy="53" rx="7" ry="6" fill="#111"/>`}${eyes('oval', E, M)}${arc('M64 64l4 6', '#b0703a', 1.2)}
      ${mouth('line', { x: 50, y: 68, w: 12, ink: '#4a1a10', gold: true }, M)}${extras(M, E)}`;
    } },
    { n: 'Wizard', bg: '#240046', draw(M) {
      const face = 'M50 38C62 38 68 46 68 56C68 66 62 72 50 72C38 72 32 66 32 56C32 46 38 38 50 38Z';
      const E = { l: [43, 52], r: [57, 52], s: 3.1, ink: '#1e140c', lid: '#f1c9a5', brow: '#f4f1ea', bw: 2.8, bh: 1.6, always: true, xp: [84, 30] };
      return `<path d="M10 102C12 85 28 79 50 79C72 79 88 85 90 102Z" fill="#5a189a"/><path d="M22 92l1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z" fill="#ffd166"/>
      <path d="${face}" fill="#f1c9a5"/>${shade(face)}${tint(M, face)}<path d="M29 58C27 75 33 93 50 101C67 93 73 75 71 58C67 66 61 68 57 66C54 70 46 70 43 66C39 68 33 66 29 58Z" fill="#f4f1ea"/>
      ${arc('M40 76q2 6 0 12M50 80v14M60 76q-2 6 0 12', '#d9d3c7', 1.2)}${eyes('dot', E, M)}<ellipse cx="50" cy="58" rx="4" ry="5" fill="#e0a988"/>
      ${mouth('line', { x: 50, y: 69, w: 7, ink: '#6a3a2a' }, M)}<path d="M38 64C42 60 47 60 50 63C53 60 58 60 62 64C58 67 54 66 50 65.5C46 66 42 67 38 64Z" fill="#fff"/>
      <path d="M17 46Q50 35 83 46Q76 51 50 49Q24 51 17 46Z" fill="#3c096c"/><path d="M27 45C33 30 44 10 68 5C59 16 62 30 73 45Q50 39 27 45Z" fill="#4c117f"/><path d="M29 41Q50 35 71 41L72 45Q50 39 28 45Z" fill="#ffd166"/>
      <path d="M52 22l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5z" fill="#ffd166"/><circle cx="62" cy="14" r="1.2" fill="#ffd166"/><circle cx="42" cy="34" r="1" fill="#ffd166"/>${extras(M, E)}`;
    } },
    { n: 'Vampire', bg: '#3d0a16', draw(M) {
      const face = 'M50 22C64 22 70 36 70 52C70 70 60 84 50 86C40 84 30 70 30 52C30 36 36 22 50 22Z';
      const E = { l: [42, 50], r: [58, 50], s: 4, iris: '#d00000', ink: '#1a0508', lid: '#dfe3e8', brow: '#0d0d0d', bw: 2.4, always: true, xp: [82, 20] };
      return `<path d="M8 102L13 58L34 76L50 86L66 76L87 58L92 102Z" fill="#111"/><path d="M13 58L34 76L28 90Z" fill="#9d0208"/><path d="M87 58L66 76L72 90Z" fill="#9d0208"/>
      <path d="M40 82L50 98L60 82Z" fill="#f4f4f4"/><circle cx="50" cy="91" r="2.4" fill="#d00000"/><path d="M31 50L21 38L32 60Z" fill="#cfd4da"/><path d="M69 50L79 38L68 60Z" fill="#cfd4da"/>
      <path d="${face}" fill="#dfe3e8"/>${shade(face)}<path d="M33 58Q37 68 42 70M67 58Q63 68 58 70" fill="none" stroke="#b8bec6" stroke-width="1.4"/>
      <path d="M28 46C26 24 40 16 50 16C60 16 74 24 72 46C70 34 62 28 57 28L50 39L43 28C38 28 30 34 28 46Z" fill="#0d0d0d"/>${arc('M38 21Q46 18 50 19', '#444', 1.2)}
      ${tint(M, face)}${eyes('oval', E, M)}<path d="M50 52L48 60L52 60Z" fill="#c4cad2"/>${mouth('fangs', { x: 50, y: 68, w: 11, ink: '#6a040f', inner: '#3a0208', tongue: '#c9184a' }, M)}${extras(M, E)}`;
    } },
    { n: 'Ninja', bg: '#6a1a1c', draw(M) {
      const slot = 'M26 44Q50 38 74 44L74 58Q50 64 26 58Z';
      const E = { l: [40, 51], r: [60, 51], s: 5.6, ink: '#111', lid: '#e0ac8a', brow: '#111', bw: 3.2, bh: 1.05, always: true, xp: [84, 24] };
      return `<path d="M10 102C12 85 28 79 50 79C72 79 88 85 90 102Z" fill="#1a1a1d"/>${arc('M30 82L62 102', '#2c2c33', 5)}
      <path d="M78 40C88 38 95 30 97 25C93 36 89 43 80 45Z" fill="#d00000"/><path d="M78 43C90 45 96 52 98 58C91 51 86 49 79 48Z" fill="#b00000"/>
      <path d="M50 16C70 16 80 32 80 52C80 72 68 85 50 85C32 85 20 72 20 52C20 32 30 16 50 16Z" fill="#1f1f24"/><path d="M50 16C70 16 80 32 80 52C80 72 68 85 50 85C60 75 66 50 50 16Z" fill="#17171b"/>
      <path d="${slot}" fill="#e0ac8a"/>${tint(M, slot)}<path d="M21 37Q50 29 79 37L79 43Q50 35 21 43Z" fill="#d00000"/>
      ${eyes('slit', E, M)}${arc('M30 70Q50 76 70 70', '#2c2c33', 1.2)}${mouth('line', { x: 50, y: 69, w: 11, ink: '#40404a', inner: '#141418', noTeeth: true, tongue: '#141418', sw: 1.8 }, M)}${extras(M, E)}`;
    } },
    { n: 'Ghost', bg: '#14213d', draw(M) {
      const sheet = 'M50 15C70 15 80 31 80 51L80 83C76 89 72 83 68 87C64 93 60 85 56 89C52 95 48 87 44 89C40 93 36 85 32 87C28 91 22 87 20 83L20 51C20 31 30 15 50 15Z';
      const E = { l: [40, 45], r: [60, 45], s: 6, ink: '#1a1a2e', lid: '#f8f9fa', brow: '#1a1a2e', bw: 2.4, xp: [84, 18] };
      return `<ellipse cx="50" cy="98" rx="22" ry="3.5" fill="#000" opacity=".3"/><g transform="rotate(7 50 55)"><path d="M21 58C13 60 11 66 14 70C17 68 20 66 22 64Z" fill="#e9edf2"/><path d="M79 58C87 56 90 62 88 66C85 65 82 64 78 64Z" fill="#e9edf2"/>
      <path d="${sheet}" fill="#f8f9fa"/><path d="M62 18C74 24 80 36 80 51L80 83C76 89 72 83 68 87C70 70 70 40 62 18Z" fill="#dfe5ec"/>
      <ellipse cx="33" cy="58" rx="4" ry="2.4" fill="#ff8fa3" opacity=".6"/><ellipse cx="67" cy="58" rx="4" ry="2.4" fill="#ff8fa3" opacity=".6"/>${tint(M, sheet)}
      ${eyes('hollow', E, M)}${mouth('line', { x: 50, y: 60, w: 11, ink: '#1a1a2e', inner: '#1a1a2e', noTeeth: true, tongue: '#ff7a8a', sw: 2.4 }, M)}</g>${extras(M, E)}`;
    } },
  ];
  const DEFS = '<defs><radialGradient id="lt" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient></defs>';
  function draw(ci, mood) {
    const c = LIST[((ci | 0) % LIST.length + LIST.length) % LIST.length];
    const M = MD[((mood | 0) % MD.length + MD.length) % MD.length];
    return `<svg class="face" viewBox="7 8 86 86" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${DEFS}<rect width="100" height="100" fill="${c.bg}"/>${c.draw(M)}</svg>`;
  }
  return { LIST, MOODS, draw, names: LIST.map(c => c.n) };
});
