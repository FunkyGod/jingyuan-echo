const { chromium } = require('../../tests/node_modules/playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const rec = [];
  page.on('response', async r => {
    try {
      const buf = await r.body();
      rec.push({ url: r.url().replace('http://127.0.0.1:8765/', ''), status: r.status(), bytes: buf.length, type: r.request().resourceType() });
    } catch (e) {}
  });
  const t0 = Date.now();
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  const tBoot = Date.now() - t0;
  const bootRec = rec.slice();
  const paint = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] || {};
    const fp = performance.getEntriesByName('first-contentful-paint')[0];
    return { domContentLoaded: Math.round(nav.domContentLoadedEventEnd || 0), load: Math.round(nav.loadEventEnd || 0), fcp: fp ? Math.round(fp.startTime) : null };
  });
  await page.waitForTimeout(1200);
  const bootTotal = bootRec.reduce((a, x) => a + x.bytes, 0);
  // 点进序章门厅后新增
  await page.click('[data-action="new"]').catch(() => {});
  await page.waitForTimeout(500);
  await page.click('[data-action="enter"]').catch(() => {});
  await page.waitForTimeout(800);
  const hallNew = rec.filter(x => !bootRec.includes(x));
  const sum = a => a.reduce((s, x) => s + x.bytes, 0);
  console.log(JSON.stringify({
    tBootMs: tBoot, paint, bootRequests: bootRec.length, bootBytes: bootTotal,
    bootFiles: bootRec.map(x => x.url + ' ' + x.bytes).sort(),
    prologueExtraBytes: sum(hallNew), prologueExtra: hallNew.map(x => x.url + ' ' + x.bytes)
  }, null, 2));
  // 全章遍历总请求
  for (const id of [1,2,3,4,5]) {
    await page.evaluate(i => window.__game.startChapter(i, true), id);
    await page.waitForTimeout(200);
    await page.evaluate(() => window.__game.openNav('people'));
    await page.waitForTimeout(200);
    await page.evaluate(() => { const b=document.querySelector('[data-action="close-modal"]'); if(b) b.click(); });
    await page.waitForTimeout(100);
    await page.evaluate(() => { const s=document.querySelector('#screen'); if(s) s.scrollTop=9999; });
  }
  await page.waitForTimeout(1200);
  console.log('ALL requests', rec.length, 'bytes', sum(rec));
  console.log(rec.filter(x=>x.bytes>20000).map(x=>x.url+' '+x.bytes).sort().join('\n'));
  await b.close();
})();
