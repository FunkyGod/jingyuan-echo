const { chromium } = require('../../tests/node_modules/playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const page = await b.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(1400);
  await page.evaluate(() => window.__game.startChapter(4, true)); await page.waitForTimeout(200);
  await page.click('[data-action="enter"]'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    Object.keys(window.GAME_DATA.EVIDENCE).slice(0, 14).forEach(id => window.__game.state().evidence.push(id));
    window.__game.openFile();
  });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const mc = document.querySelector('.modal-content');
    const act = document.querySelector('.file-actions');
    const cards = Array.from(document.querySelectorAll('.ev-card'));
    const a = act.getBoundingClientRect();
    return { scrollH: mc.scrollHeight, clientH: mc.clientHeight, actTop: a.top, actPos: getComputedStyle(act).position,
      firstTop: cards[0].getBoundingClientRect().top, lastBottom: cards[cards.length-1].getBoundingClientRect().bottom, n: cards.length,
      glyphs: document.querySelectorAll('.ev-glyph').length, imgs: document.querySelectorAll('.ev-thumb img').length };
  });
  await page.evaluate(() => { const m0 = document.querySelector('.modal'); m0.scrollTop = 99999; });
  await page.waitForTimeout(300);
  const m2 = await page.evaluate(() => {
    const mc = document.querySelector('.modal-content');
    const act = document.querySelector('.file-actions').getBoundingClientRect();
    const cards = Array.from(document.querySelectorAll('.ev-card'));
    const m0=document.querySelector('.modal'); return { scrollTop: m0.scrollTop, max: m0.scrollHeight - m0.clientHeight, actTop: act.top, lastBottom: cards[cards.length-1].getBoundingClientRect().bottom };
  });
  await page.screenshot({ path: 'shots/53-dossier-bottom.png' });
  console.log(JSON.stringify({ m, m2 }, null, 2));
  await b.close();
})();
