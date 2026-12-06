// Contact sheets: every character big and small, and every character in every mood.
const { chromium } = require('playwright'); const C = require('../characters.js');
const av = (i, m, s) => `<div style="width:${s}px;height:${s}px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 2px #d8b25a;display:inline-block;margin:4px">${C.draw(i, m)}</div>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const base = '<body style="margin:8px;background:#0b2a22;font:12px Arial;color:#fff">';
  let h = base + '<div style="display:flex;flex-wrap:wrap;width:1260px">' + C.LIST.map((c, i) => `<div style="text-align:center;width:150px">${av(i, 0, 130)}<div>${c.n}</div></div>`).join('') + '</div><div>' + C.LIST.map((c, i) => av(i, 0, 40)).join('') + '</div>';
  await p.setContent(h); await p.screenshot({ path: 'shots/chars-happy.png', fullPage: true });
  h = base + '<table>' + C.LIST.map((c, i) => `<tr><td style="width:66px">${c.n}</td>` + C.MOODS.map((m, k) => `<td>${av(i, k, 62)}</td>`).join('') + '</tr>').join('') + '</table>';
  await p.setContent(h); await p.screenshot({ path: 'shots/chars-moods.png', fullPage: true });
  await b.close(); console.log('ok');
})();
