const { chromium } = require('../../tests/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'shots');
const { PNG } = (() => { try { return require('pngjs'); } catch (e) { return {}; } })();

(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const page = await b.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const targets = [];
  async function collect(tag, sels) {
    for (const sel of sels) {
      const info = await page.evaluate(s => {
        const el = document.querySelector(s);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return null;
        const cs = getComputedStyle(el);
        return { sel: s, x: r.x, y: r.y, w: r.width, h: r.height, color: cs.color, fs: cs.fontSize };
      }, sel);
      if (info) targets.push({ tag, ...info });
    }
  }

  // 启动页
  await collect('boot', ['.boot-title', '.boot-sub', '.boot-loading', '.btn-primary', '.boot-mark']);
  await page.click('[data-action="new"]');
  await page.waitForTimeout(400);
  // 序章卡
  await collect('ch0-card', ['.chapter-kicker', '.chapter-num', '.chapter-title', '.chapter-meta', '.chapter-quote', '.chapter-hint']);
  await page.click('[data-action="enter"]');
  await page.waitForTimeout(500);
  await collect('ch0-scene', ['.hud-chapter', '.hud-place', '.scene-caption p', '.scene-caption span', '.loc-btn.is-active', '.loc-btn:not(.is-active)', '.hint-btn', '.chapter-action', '.nav-label']);
  // 逐章卡片 + 场景
  for (const id of [1, 2, 3, 4, 5]) {
    await page.evaluate(i => window.__game.startChapter(i, true), id);
    await page.waitForTimeout(300);
    await collect('ch' + id + '-card', ['.chapter-title', '.chapter-num', '.chapter-quote', '.chapter-meta']);
    await page.click('[data-action="enter"]');
    await page.waitForTimeout(450);
    await collect('ch' + id + '-scene', ['.scene-caption p', '.scene-caption span', '.hud-place', '.chapter-action']);
  }
  // 结局
  await page.evaluate(() => window.__game.renderEnding('C'));
  await page.waitForTimeout(400);
  await collect('ending', ['.end-kicker', '.end-title', '.end-text p', '.end-small', '.end-stat span']);

  // 拍一张"无文字"底图
  await page.addStyleTag({ content: '*{color:transparent !important;text-shadow:none !important;-webkit-text-fill-color:transparent !important}' });
  await page.screenshot({ path: path.join(OUT, '90-bg-no-text-ending.png') });

  // 各页单独拍无文字底图
  const shots = {};
  async function bgShot(name) {
    await page.screenshot({ path: path.join(OUT, 'bg-' + name + '.png') });
    shots[name] = 'bg-' + name + '.png';
  }
  // 重新按页拍
  await page.evaluate(() => window.__game.startChapter(5, true));
  await page.waitForTimeout(300); await bgShot('ch5-card');
  await page.click('[data-action="enter"]'); await page.waitForTimeout(400); await bgShot('ch5-scene');
  await page.evaluate(() => window.__game.startChapter(1, true));
  await page.waitForTimeout(250); await page.click('[data-action="enter"]'); await page.waitForTimeout(300); await bgShot('ch1-scene');
  await page.evaluate(() => window.__game.startChapter(4, true));
  await page.waitForTimeout(250); await page.click('[data-action="enter"]'); await page.waitForTimeout(300); await bgShot('ch4-scene');
  await page.evaluate(() => window.__game.startChapter(0, true));
  await page.waitForTimeout(250); await page.click('[data-action="enter"]'); await page.waitForTimeout(300); await bgShot('ch0-scene');
  await page.evaluate(() => window.__game.startChapter(0, true));
  await page.waitForTimeout(250); await bgShot('ch0-card');
  await page.evaluate(() => window.__game.renderEnding('C')); await page.waitForTimeout(300); await bgShot('ending');
  await page.evaluate(() => { const s = document.querySelector('#screen'); if (s) s.scrollTop = 99999; }); await page.waitForTimeout(200); await bgShot('ending-bottom');

  fs.writeFileSync(path.join(OUT, 'contrast-targets.json'), JSON.stringify({ targets, shots }, null, 2));
  console.log('targets', targets.length);
  await b.close();
})();
