// 补充检查：结局滚动、热点与字幕重叠、字号/对比度、点按尺寸
const { chromium } = require('../../tests/node_modules/playwright-core');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'),
    headless: true, args: ['--no-sandbox']
  });
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const report = {};

  // ---- 结局滚动检查 ----
  await page.evaluate(() => window.__game.startChapter(5, true));
  await page.waitForTimeout(200);
  await page.click('[data-action="enter"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__game.renderEnding('C'));
  await page.waitForTimeout(400);
  report.ending = await page.evaluate(() => {
    const s = document.querySelector('.end-view');
    const doc = document.scrollingElement;
    const btn = document.querySelector('[data-action="restart"]');
    const r = btn ? btn.getBoundingClientRect() : null;
    return {
      endView: s ? { scrollH: s.scrollHeight, clientH: s.clientHeight, overflowY: getComputedStyle(s).overflowY } : null,
      docScroll: { scrollH: doc.scrollHeight, clientH: doc.clientHeight },
      restartRect: r ? { top: r.top, bottom: r.bottom } : null,
      viewportH: innerHeight
    };
  });
  // 尝试滚动到最底
  await page.evaluate(() => {
    document.querySelector('.end-view').scrollTop = 99999;
    document.documentElement.scrollTop = 99999;
    document.body.scrollTop = 99999;
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, '40-ending-scroll-attempt.png') });
  report.endingAfterScroll = await page.evaluate(() => {
    const s = document.querySelector('.end-view');
    const btn = document.querySelector('[data-action="restart"]');
    const r = btn ? btn.getBoundingClientRect() : null;
    return { scrollTop: s.scrollTop, restartTop: r ? r.top : null, restartBottom: r ? r.bottom : null };
  });

  // ---- 热点与字幕/底部栏重叠 ----
  const chapters = [0, 1, 2, 3, 4, 5];
  report.hotspotOverlap = [];
  for (const id of chapters) {
    await page.evaluate(i => { window.__game.startChapter(i, true); }, id);
    await page.waitForTimeout(220);
    await page.click('[data-action="enter"]');
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const cap = document.querySelector('.scene-caption, .caption, .scene-copy, .scene-text');
      const capBox = cap ? cap.getBoundingClientRect() : null;
      const bar = document.querySelector('.nav') ? document.querySelector('.nav').getBoundingClientRect() : null;
      const act = document.querySelector('.chapter-action') ? document.querySelector('.chapter-action').getBoundingClientRect() : null;
      const out = [];
      document.querySelectorAll('.hotspot').forEach(h => {
        const b = h.getBoundingClientRect();
        const cy = b.top + b.height / 2;
        out.push({
          label: h.getAttribute('aria-label'),
          cx: Math.round(b.left + b.width / 2), cy: Math.round(cy), w: Math.round(b.width), h: Math.round(b.height),
          inCaption: capBox ? (cy > capBox.top && cy < capBox.bottom) : false,
          inAction: act ? (cy > act.top && cy < act.bottom) : false,
          inNav: bar ? (cy > bar.top) : false
        });
      });
      return { count: out.length, hotspots: out, capTop: capBox ? Math.round(capBox.top) : null, capBottom: capBox ? Math.round(capBox.bottom) : null, actionTop: act ? Math.round(act.top) : null };
    });
    report.hotspotOverlap.push({ chapter: id, ...r });
  }

  // ---- 字号/颜色采集 ----
  await page.evaluate(() => window.__game.startChapter(1, true));
  await page.waitForTimeout(200);
  await page.click('[data-action="enter"]');
  await page.waitForTimeout(300);
  report.type = await page.evaluate(() => {
    const pick = sel => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { sel, fontSize: cs.fontSize, lineHeight: cs.lineHeight, color: cs.color, bg: cs.backgroundColor };
    };
    return ['.hud-chapter', '.hud-place', '.scene-caption', '.scene-caption p', '.loc-btn', '.chapter-action', '.hint-btn', '.nav-label'].map(pick);
  });

  // ---- 按钮尺寸 ----
  report.buttons = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('button').forEach(b => {
      const r = b.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) out.push({ text: (b.textContent || '').trim().slice(0, 12), w: Math.round(r.width), h: Math.round(r.height) });
    });
    return out;
  });

  // ---- 各章场景文字/背景对比度取样（取 caption 下方区域） ----
  // ---- 人物档案照逐个截图 ----
  const PEOPLE = [['wu',0],['chen',0],['yao',0],['gu',1],['he',2],['shuang',2],['xing',2],['zhao',3]];
  for (const [id, ch] of PEOPLE) {
    await page.evaluate(i => window.__game.startChapter(i, true), ch);
    await page.waitForTimeout(150);
    await page.click('[data-action="enter"]');
    await page.waitForTimeout(250);
    await page.evaluate(i => window.__game.openPerson(i), id);
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(OUT, '50-person-' + id + '.png') });
    const closeBtn = page.locator('[data-action="close-modal"]');
    if (await closeBtn.count()) await closeBtn.first().click();
    await page.waitForTimeout(250);
  }

  // ---- 证据详情 ----
  await page.evaluate(() => {
    ['E_PHOTO', 'E_SCENE1', 'E_SERVICE', 'E_CALL1', 'E_MED', 'E_PRINT', 'E_BIRTH'].forEach(id => {
      if (window.GAME_DATA.EVIDENCE[id]) window.__game.state().evidence.push(id);
    });
  });
  await page.evaluate(() => window.__game.openFile());
  await page.waitForTimeout(300);
  const evs = await page.evaluate(() => Array.from(document.querySelectorAll('[data-ev]')).map(b => b.getAttribute('data-ev')));
  if (evs.length) {
    await page.click('[data-ev="' + evs[1] + '"]');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, '51-evidence-detail.png') });
    await page.click('[data-ev="' + evs[0] + '"]');
    await page.waitForTimeout(200);
    await page.click('[data-ev="' + evs[1] + '"]');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, '52-dossier-selected.png') });
  }

  fs.writeFileSync(path.join(OUT, 'dom-report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})();
