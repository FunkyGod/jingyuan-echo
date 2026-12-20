// 320x740 布局 / 触控 / 遮挡审计：逐章逐场景量测
const { chromium } = require('../../tests/node_modules/playwright-core');
const fs = require('fs');
const OUT = __dirname;
const log = []; const say = s => { log.push(s); console.log(s); };
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' });

  const rects = async () => p.evaluate(() => {
    const g = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
    const spots = Array.from(document.querySelectorAll('.hotspot')).map(e => { const r = e.getBoundingClientRect(); return { id: e.getAttribute('data-hotspot'), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cx: Math.round(r.x + r.width / 2), cy: Math.round(r.y + r.height / 2) }; });
    return { spots, action: g('.chapter-action'), hint: g('.hint-btn'), caption: g('.scene-caption'), loc: g('.location-switch'), nav: g('.nav'), hud: g('.hud'), toast: g('.toast') };
  });

  const overlap = (a, b) => a && b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  await p.click('[data-action="new"]');
  for (let ch = 0; ch < 6; ch++) {
    await p.evaluate(i => { window.__game.reset(); window.__game.startChapter(i, true); window.__game.enterScene(); }, ch);
    const scenes = await p.evaluate(() => { const c = window.__game.chapter(window.__game.state().chapter); return Object.keys(c.scenes); });
    for (const sc of scenes) {
      if (await p.locator('[data-loc="' + sc + '"]').count()) await p.click('[data-loc="' + sc + '"]');
      await p.waitForTimeout(120);
      const m = await rects();
      const docW = await p.evaluate(() => ({ iw: innerWidth, sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, sh: document.documentElement.scrollHeight }));
      if (docW.sw > docW.iw || docW.bw > docW.iw) say('!! HSCROLL ch' + ch + sc + ' ' + JSON.stringify(docW));
      const issues = [];
      for (const s of m.spots) {
        const outside = s.x < 0 || s.y < 0 || s.x + s.w > 320 || s.y + s.h > 740;
        const nearEdge = s.cx < 24 || s.cx > 296 || s.cy < 34 || s.cy > 706;
        const hit = [];
        if (overlap(s, m.action)) hit.push('chapter-action');
        if (overlap(s, m.hint)) hit.push('hint-btn');
        if (overlap(s, m.caption)) hit.push('caption');
        if (overlap(s, m.loc)) hit.push('location-switch');
        if (overlap(s, m.nav)) hit.push('nav');
        if (s.w < 44 || s.h < 44) hit.push('size<44');
        if (outside || nearEdge || hit.length) issues.push({ id: s.id, cx: s.cx, cy: s.cy, outside, nearEdge, hit });
      }
      say('ch' + ch + sc + ' hotspots=' + m.spots.length + ' 遮挡/贴边=' + JSON.stringify(issues));
    }
    await p.screenshot({ path: OUT + '/shots/layout-ch' + ch + '.png' });
  }

  // 卷宗固定底栏是否压住最后一行卡片
  await p.evaluate(() => { window.__game.reset(); window.__game.startChapter(1, true); window.__game.enterScene(); const s = window.__game.state(); const c = window.__game.chapter(1); ['A', 'B'].forEach(k => c.scenes[k].hotspots.forEach(h => { if (s.seen.hotspots.indexOf(h.id) < 0) s.seen.hotspots.push(h.id); (h.gives || []).forEach(e => { if (s.evidence.indexOf(e) < 0) s.evidence.push(e); }); })); });
  await p.click('[data-nav="file"]');
  await p.waitForSelector('.ev-card');
  const fileInfo = await p.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.ev-card'));
    const last = cards[cards.length - 1].getBoundingClientRect();
    const bar = document.querySelector('.file-actions.is-fixed').getBoundingClientRect();
    const m = document.getElementById('modal');
    return { cards: cards.length, lastBottom: Math.round(last.bottom + m.scrollTop), barTop: Math.round(bar.top), barH: Math.round(bar.height), scrollH: m.scrollHeight, covered: Math.round(last.bottom + m.scrollTop) > Math.round(bar.top), docW: document.documentElement.scrollWidth, iw: innerWidth };
  });
  say('FILE ' + JSON.stringify(fileInfo));
  await p.screenshot({ path: OUT + '/shots/layout-file.png' });
  await p.click('[data-action="close-modal"]');

  // 人物面板：立绘高度、问题首屏可见数量、答案可见性（含 2 段以上答案）
  await p.evaluate(() => { window.__game.reset(); window.__game.startChapter(4, true); window.__game.enterScene(); });
  await p.click('[data-nav="people"]');
  await p.click('[data-person="yao"]');
  await p.waitForSelector('[data-person-q]');
  const person = await p.evaluate(() => {
    const m = document.getElementById('modal');
    const ph = document.querySelector('.person-photo').getBoundingClientRect();
    const qs = Array.from(document.querySelectorAll('[data-person-q]')).map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent.replace(/\s+/g, ' ').slice(0, 12), y: Math.round(r.y), h: Math.round(r.height) }; });
    return { photo: Math.round(ph.height), vh: innerHeight, scrollH: m.scrollHeight, qs, firstQY: qs.length ? qs[0].y : null, visible: qs.filter(q => q.y + q.h <= innerHeight).length };
  });
  say('PERSON ch4 yao ' + JSON.stringify(person));
  await p.screenshot({ path: OUT + '/shots/layout-person.png' });

  // 最长的答案（第4章何淑仪 shuangAccounts / yao pause）答题后是否可见
  for (const [who, q] of [['yao', 'q4_yao_2'], ['he', 'q4_he_2'], ['gu', 'q4_gu_2']]) {
    await p.evaluate(() => { const m = document.getElementById('modal'); m.scrollTop = 0; });
    if (await p.locator('[data-action="close-modal"]').count()) await p.click('[data-action="close-modal"]');
    await p.waitForTimeout(100);
    if (await p.locator('[data-nav="people"]').count()) { await p.click('[data-nav="people"]'); await p.click('[data-person="' + who + '"]'); }
    await p.waitForSelector('[data-person-q="' + q + '"]');
    // 先滚到问题再点（模拟真人）
    await p.locator('[data-person-q="' + q + '"]').scrollIntoViewIfNeeded();
    const beforeScroll = await p.evaluate(() => document.getElementById('modal').scrollTop);
    await p.click('[data-person-q="' + q + '"]');
    await p.waitForSelector('.q-answer');
    await p.waitForTimeout(150);
    const vis = await p.evaluate(() => { const a = document.querySelector('.q-answer').getBoundingClientRect(); const m = document.getElementById('modal'); return { top: Math.round(a.top), bottom: Math.round(a.bottom), h: Math.round(a.height), scrollTop: Math.round(m.scrollTop), vh: innerHeight }; });
    say('ANSWER ' + who + '/' + q + ' scrolledBefore=' + beforeScroll + ' after=' + JSON.stringify(vis) + ' visible=' + (vis.top < vis.vh && vis.bottom > 0));
    await p.screenshot({ path: OUT + '/shots/layout-answer-' + q + '.png' });
  }

  // toast 与热点/按钮遮挡
  await p.evaluate(() => { window.__game.reset(); window.__game.startChapter(1, true); window.__game.enterScene(); });
  await p.waitForTimeout(150);
  await p.evaluate(() => { const t = document.getElementById('toast'); t.textContent = '已收入卷宗：护理站排班、服务通道'; t.style.display = 'block'; t.style.opacity = '1'; t.className = 'toast is-on'; });
  const tinfo = await p.evaluate(() => {
    const t = document.getElementById('toast').getBoundingClientRect();
    const hits = Array.from(document.querySelectorAll('.hotspot, .loc-btn, .chapter-action, .hint-btn')).filter(e => { const r = e.getBoundingClientRect(); return t.x < r.x + r.width && r.x < t.x + t.width && t.y < r.y + r.height && r.y < t.y + t.height; }).map(e => e.getAttribute('data-hotspot') || e.className);
    return { toast: { x: Math.round(t.x), y: Math.round(t.y), w: Math.round(t.width), h: Math.round(t.height) }, hits };
  });
  say('TOAST overlap ' + JSON.stringify(tinfo));
  await p.screenshot({ path: OUT + '/shots/layout-toast.png' });

  say('ERRORS ' + (errs.length ? errs.join(' | ') : 'none'));
  fs.writeFileSync(OUT + '/layout.log', log.join('\n'));
  await b.close();
})().catch(e => { console.error('FAIL', e.stack || e.message); process.exit(1); });
