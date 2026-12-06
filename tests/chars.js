// Sheet of every character in a few moods, for checking the drawings.
const { chromium } = require('playwright'); const C = require('../characters.js');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 1500 } });
  const moods = [0, 1, 3, 6, 7, 9, 10, 12, 13];
  let html = '<body style="margin:0;background:#0b2a22;font:12px Arial;color:#fff"><table>';
  C.LIST.forEach((c, i) => { html += `<tr><td style="width:80px">${c.n}</td>` + moods.map(m => `<td><div style="width:72px;height:72px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 2px #d8b25a">${C.draw(i, m)}</div></td>`).join('') + '</tr>'; });
  await p.setContent(html + '</table></body>'); await p.screenshot({ path: 'tests/chars.png', fullPage: true }); await b.close(); console.log('ok', C.LIST.length, C.MOODS.length);
})();
