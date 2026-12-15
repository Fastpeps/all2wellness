// One address handles everything: making a game, joining, each move, and the phones checking for changes.
const E = require('../engine.js');

// Saved games. On Vercel they live in private file storage; in local tests they live in memory.
let store;
if (process.env.BLOB_READ_WRITE_TOKEN) {
  const { put, get } = require('@vercel/blob');
  const path = code => 'games/' + code + '.json';
  store = {
    async load(code) {
      const r = await get(path(code), { access: 'private', useCache: false });
      if (!r || r.statusCode !== 200) return null;
      return { game: JSON.parse(await new Response(r.stream).text()), etag: String(r.blob.etag || '').replace(/^W\//, '') || null };
    },
    async save(code, game, etag) {
      const opts = { access: 'private', allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 };
      if (etag) opts.ifMatch = etag;
      await put(path(code), JSON.stringify(game), opts);
    },
  };
} else {
  const mem = global.__handGames || (global.__handGames = new Map());
  store = {
    async load(code) { const t = mem.get(code); return t ? { game: JSON.parse(t), etag: null } : null; },
    async save(code, game) { mem.set(code, JSON.stringify(game)); },
  };
}

// Chat translation between Arabic and English, using a free public translation service.
// Only the chat text is sent. If the service is slow or over its daily limit, the message goes through untranslated.
async function translate(text) {
  try {
    const pair = /[\u0600-\u06FF]/.test(text) ? 'ar|en' : 'en|ar';
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 2500);
    const r = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text.slice(0, 200)) + '&langpair=' + encodeURIComponent(pair), { signal: ctl.signal });
    clearTimeout(timer);
    const out = (await r.json()).responseData.translatedText;
    if (!out || /MYMEMORY WARNING|INVALID|QUERY LENGTH/i.test(out) || out.trim().toLowerCase() === text.trim().toLowerCase()) return null;
    return out;
  } catch (e) { return null; }
}

const okCode = c => typeof c === 'string' && /^[A-Z]{4}$/.test(c);
const okPid = p => typeof p === 'string' && /^[a-z0-9]{8,40}$/.test(p);
const newCode = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const { code, pid, v } = req.query || {};
      if (!okCode(code) || !okPid(pid)) return res.status(400).json({ error: 'Bad request.' });
      const got = await store.load(code);
      if (!got) return res.status(404).json({ error: 'No game with that code.' });
      // If it is a bot's turn and a moment has passed, whichever phone checks in first plays the bot's turn.
      const bg = got.game, bp = bg.phase === 'play' && bg.players[bg.turn];
      if (bp && bp.bot && Date.now() - (bg.t || 0) > (bg.botWait || 1500)) {
        try { E.botTurn(bg); bg.v++; bg.t = Date.now(); await store.save(code, bg, got.etag); }
        catch (e) { if (e && e.name !== 'BlobPreconditionFailedError') throw e; return res.status(200).json({ same: true }); }
      }
      if (String(got.game.v) === String(v)) return res.status(200).json({ same: true });
      return res.status(200).json(E.view(got.game, pid));
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Bad request.' });
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (!okPid(b.pid)) return res.status(400).json({ error: 'Bad request.' });

    if (b.action === 'create') {
      let code = newCode();
      for (let i = 0; i < 5 && (await store.load(code)); i++) code = newCode();
      const g = E.create(code, b.pid, b.name, b.settings, b.avatar);
      g.v = 1; g.t = Date.now();
      await store.save(code, g, null);
      return res.status(200).json(E.view(g, b.pid));
    }
    if (!okCode(b.code)) return res.status(400).json({ error: 'Game codes are four letters.' });

    const phrase = b.action === 'chat' ? E.PHRASES[b.q] : null;
    const translated = b.action === 'chat' && !phrase && typeof b.text === 'string' ? await translate(b.text.trim()) : null;

    // Read, change, save. If two phones save at the same moment, the second one tries again on the fresh copy.
    for (let attempt = 0; attempt < 4; attempt++) {
      const got = await store.load(b.code);
      if (!got) return res.status(404).json({ error: 'No game with that code.' });
      const g = got.game;
      switch (b.action) {
        case 'join': E.join(g, b.pid, b.name, b.avatar); break;
        case 'chat': phrase ? E.chat(g, b.pid, phrase[b.ar ? 1 : 0], phrase[b.ar ? 0 : 1]) : E.chat(g, b.pid, b.text, translated); break;
        case 'throw': E.throwAt(g, b.pid, b.to, b.item); break;
        case 'addbot': E.addBot(g, b.pid); break;
        case 'removebot': E.removeBot(g, b.pid, b.i); break;
        case 'start': E.start(g, b.pid); break;
        case 'next': E.next(g, b.pid); break;
        case 'rule': E.setRule(g, b.pid, b.key, b.val); break;
        case 'game': E.setGame(g, b.pid, b.kind); break;
        case 'again': E.again(g, b.pid); break;
        case 'draw': E.draw(g, b.pid); break;
        case 'take': E.take(g, b.pid, b.depth); break;
        case 'bid': E.bid(g, b.pid, b.n); break;
        case 'play': E.play(g, b.pid, b.id); break;
        case 'pass': E.pass(g, b.pid, b.ids); break;
        case 'trump': E.trump(g, b.pid, b.s); break;
        case 'putback': E.putback(g, b.pid); break;
        case 'lay': E.lay(g, b.pid, b.groups); break;
        case 'add': E.add(g, b.pid, b.meld, b.ids, b.side === 'lo' ? 'lo' : 'hi', b.mid); break;
        case 'discard': E.discard(g, b.pid, b.id); break;
        default: return res.status(400).json({ error: 'Bad request.' });
      }
      g.v++; g.t = Date.now(); g.botWait = 1500;
      try { await store.save(b.code, g, got.etag); }
      catch (e) { if (attempt < 3) continue; throw e; }
      return res.status(200).json(E.view(g, b.pid));
    }
  } catch (e) {
    if (e && e.player) return res.status(200).json({ error: e.message });
    console.error(e);
    return res.status(500).json({ error: 'Something went wrong. Try again.' });
  }
};
