const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const s of [180, 512]) {
    await p.setViewportSize({ width: s, height: s });
    await p.setContent(`<html><body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#1c5c49"/><stop offset="1" stop-color="#0b2a22"/></radialGradient></defs>
      <rect width="100" height="100" fill="url(#g)"/>
      <g transform="translate(50 58)">
        <g transform="rotate(-16)"><rect x="-17" y="-34" width="34" height="48" rx="5" fill="#fbf6e9" stroke="#d8b25a" stroke-width="1.5"/><text x="-12" y="-21" font-family="Arial" font-weight="700" font-size="11" fill="#1c2420">A</text></g>
        <g transform="rotate(14)"><rect x="-17" y="-34" width="34" height="48" rx="5" fill="#fbf6e9" stroke="#d8b25a" stroke-width="1.5"/><text x="-12" y="-21" font-family="Arial" font-weight="700" font-size="11" fill="#c8343a">K</text>
          <path transform="translate(-2 -14) scale(.9)" d="M12 21C5 15 2 11.500 2 7.800 2 5 4.200 3 6.800 3c2 0 3.900 1.100 5.200 3 1.300-1.900 3.200-3 5.200-3C19.800 3 22 5 22 7.800c0 3.700-3 7.200-10 13.200z" fill="#c8343a"/></g>
      </g>
      <text x="50" y="92" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="15" fill="#f3dc9a" letter-spacing="1">HAND</text></svg></body></html>`);
    await p.screenshot({ path: 'icon-' + s + '.png' });
  }
  await b.close(); console.log('icons ok');
})();
