const { chromium } = require('../../tests/node_modules/playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const page = await b.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1400);
  await page.evaluate(() => window.__game.startChapter(5, true));
  await page.waitForTimeout(200);
  await page.click('[data-action="enter"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__game.renderEnding('C'));
  await page.waitForTimeout(400);
  const a = await page.evaluate(() => {
    const sc = document.querySelector('#screen'), ev = document.querySelector('.end-view');
    const first = ev.firstElementChild.getBoundingClientRect();
    return { screenScrollH: sc.scrollHeight, screenClientH: sc.clientHeight, screenTop: sc.scrollTop,
             evTop: ev.getBoundingClientRect().top, firstChildTop: first.top, firstChildText: ev.firstElementChild.textContent.slice(0,10) };
  });
  await page.evaluate(() => { const sc = document.querySelector('#screen'); sc.scrollTop = 99999; });
  await page.waitForTimeout(300);
  const c = await page.evaluate(() => {
    const sc = document.querySelector('#screen');
    const btn = document.querySelector('[data-action="restart"]').getBoundingClientRect();
    return { scrollTop: sc.scrollTop, maxScroll: sc.scrollHeight - sc.clientHeight, restartTop: btn.top, restartBottom: btn.bottom };
  });
  await page.screenshot({ path: 'shots/41-ending-scrolled.png' });
  console.log(JSON.stringify({ a, c }, null, 2));
  await b.close();
})();
