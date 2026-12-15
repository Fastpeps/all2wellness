// Plays each music track for a few seconds in a headless browser and reports errors and loudness.
const { chromium } = require('playwright');
(async () => {
  const URL = process.argv[2] || 'http://localhost:4173';
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(() => {
    const C = window.AudioContext; window.__peak = 0;
    window.AudioContext = class extends C { constructor(o) { super(o); const an = this.createAnalyser(); an.fftSize = 2048; const buf = new Float32Array(2048);
      const real = this.destination, orig = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (d, ...r) { if (d === real) orig.call(this, an); return orig.call(this, d, ...r) };
      setInterval(() => { an.getFloatTimeDomainData(buf); for (const x of buf) window.__peak = Math.max(window.__peak, Math.abs(x)) }, 50); } };
  });
  await p.goto(URL); await p.waitForTimeout(800);
  const names = await p.evaluate(() => Snd.tracks); const out = {};
  for (let i = 0; i < names.length; i++) {
    await p.evaluate(i => { window.__peak = 0; Snd.setTrack(i) }, i); await p.waitForTimeout(6000);
    out[names[i]] = +(await p.evaluate(() => window.__peak)).toFixed(3);
  }
  console.log('peak level per track (1.0 = clipping):', out, errs); await b.close();
})();
