// 边界：闸门误判重复计数 / 指认中途关闭 / 刷新恢复 / 结局记录 / 卷宗底栏
const { chromium } = require('../../tests/node_modules/playwright-core');
const fs = require('fs');
const OUT = __dirname;
const log = []; const say = s => { log.push(s); console.log(s); };
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });

  const mis = async () => await p.evaluate(() => window.__game.state().counters.misjudge);
  async function readyGate0() {
    await p.evaluate(() => {
      localStorage.clear(); window.__game.reset(); window.__game.startChapter(0, true); window.__game.enterScene();
      const S = window.__game.state(); const c = window.__game.chapter(0);
      ['A', 'B'].forEach(k => c.scenes[k].hotspots.forEach(h => { S.seen.hotspots.push(h.id); (h.gives || []).forEach(e => { if (S.evidence.indexOf(e) < 0) S.evidence.push(e); }); }));
      S.flags.introDone = true; if (S.evidence.indexOf('E_GAP') < 0) S.evidence.push('E_GAP');
    });
    await p.click('[data-action="advance"]'); await p.waitForSelector('[data-gate="A"]');
  }
  // 1) 同一个错误选项：关掉弹层再打开
  await readyGate0();
  await p.click('[data-gate="A"]'); await p.waitForTimeout(150);
  const m1 = await mis();
  await p.click('[data-action="close-modal"]'); await p.waitForTimeout(120);
  await p.click('[data-action="advance"]'); await p.waitForSelector('[data-gate="A"]');
  await p.click('[data-gate="A"]'); await p.waitForTimeout(150);
  const m2 = await mis();
  // 2) 刷新后再选同一个错误选项
  await p.reload({ waitUntil: 'networkidle' });
  await p.click('[data-action="resume"]'); await p.waitForSelector('[data-action="enter"]');
  await p.click('[data-action="enter"]'); await p.waitForSelector('[data-hotspot]');
  await p.click('[data-action="advance"]'); await p.waitForSelector('[data-gate="A"]');
  await p.click('[data-gate="A"]'); await p.waitForTimeout(150);
  const m3 = await mis();
  say('GATE-REPEAT same wrong option: first=' + m1 + ' afterReopen=' + m2 + ' afterReload=' + m3 + ' (设计：闸门未确认前退出/重复不应重复计)');
  // 正确选项收束
  await p.click('[data-gate="B"]'); await p.waitForSelector('[data-action="to-ch1"]');
  await p.click('[data-action="speaker"][data-off="1"]');
  const st0 = await p.evaluate(() => window.__game.state().counters);

  // 3) 指认中途关闭：进度是否丢
  await p.evaluate(() => { localStorage.clear(); window.__game.reset(); window.__game.startChapter(1, true); window.__game.enterScene(); const S = window.__game.state(); const c = window.__game.chapter(1); ['A', 'B'].forEach(k => c.scenes[k].hotspots.forEach(h => { S.seen.hotspots.push(h.id); (h.gives || []).forEach(e => { if (S.evidence.indexOf(e) < 0) S.evidence.push(e); }); })); });
  await p.click('[data-action="advance"]'); await p.waitForSelector('[data-accuse]');
  const opts = await p.evaluate(() => Array.from(document.querySelectorAll('[data-accuse]')).map(e => e.textContent.trim()));
  await p.click('[data-accuse="1"]'); await p.click('[data-action="accuse-confirm"]');
  await p.waitForSelector('[data-accuse]');
  const stepAfter = await p.evaluate(() => document.querySelector('.modal-kicker').textContent);
  await p.click('[data-action="close-modal"]'); await p.waitForTimeout(120);
  await p.click('[data-action="advance"]'); await p.waitForSelector('[data-accuse]');
  const stepReopen = await p.evaluate(() => document.querySelector('.modal-kicker').textContent);
  say('ACCUSE close/reopen: after1correct=' + stepAfter + ' reopen=' + stepReopen + ' misjudge=' + (await mis()) + ' (正确格是否保留)');

  // 4) 错指认反馈细节：是否注明被忽略的物证；重选后是否回到第一步
  const wrongFb = await p.evaluate(() => { const st = window.__game.chapter(1).accuse.steps[0]; return st.options.filter(o => !o.ok).map(o => o.feedback); });
  say('ACCUSE wrong feedbacks(ch1 step1)=' + JSON.stringify(wrongFb));

  // 5) 结局页：是否有已解锁 x/6 / 错过证据 / 独立记录
  await p.evaluate(() => {
    window.__game.reset(); window.__game.startChapter(5, true);
    const S = window.__game.state(); const c = window.__game.chapter(5);
    ['A', 'B'].forEach(k => c.scenes[k].hotspots.forEach(h => { S.seen.hotspots.push(h.id); (h.gives || []).forEach(e => { if (S.evidence.indexOf(e) < 0) S.evidence.push(e); }); }));
    S.counters.trust = 3; S.counters.misjudge = 1; S.counters.suspicion = 2;
    Object.assign(S.flags, { guAlly: true, zhaoAlly: true, coveredYao: true, yaoShielded: true });
    S.evidence.push('E_BIRTH', 'E_BOARD'); S.deductions = ['DED1', 'DED2', 'DED3', 'DED4'];
    window.__game.enterScene();
  });
  await p.evaluate(() => window.__game.chooseFinal('C'));
  await p.waitForSelector('[data-action="restart"]');
  const endingInfo = await p.evaluate(() => ({
    title: document.querySelector('.end-title').textContent,
    smalls: Array.from(document.querySelectorAll('.end-small')).map(e => e.textContent.trim()),
    textLen: (document.querySelector('.end-text').innerText || '').length,
    ls: Object.keys(localStorage),
    lsAll: JSON.stringify(localStorage).slice(0, 400)
  }));
  say('ENDING PAGE ' + JSON.stringify(endingInfo));
  await p.screenshot({ path: OUT + '/shots/ending-n01.png' });

  // 6) 结局后“再走一遍”→ 是否保留解锁记录（localStorage 只有 jingyuan_proto_v1）
  await p.click('[data-action="restart"]');
  await p.waitForSelector('[data-action="confirm-new"]');
  await p.click('[data-action="confirm-new"]');
  await p.waitForSelector('[data-action="enter"]');
  const afterRestart = await p.evaluate(() => ({ ch: window.__game.state().chapter, ev: window.__game.state().evidence.length, ls: Object.keys(localStorage) }));
  say('RESTART ' + JSON.stringify(afterRestart));

  // 7) 卷宗底栏：滚到底最后一行卡片是否被压
  await p.evaluate(() => {
    localStorage.clear(); window.__game.reset(); window.__game.startChapter(4, true); window.__game.enterScene();
    const S = window.__game.state(); const c = window.__game.chapter(4);
    ['A', 'B'].forEach(k => c.scenes[k].hotspots.forEach(h => { S.seen.hotspots.push(h.id); (h.gives || []).forEach(e => { if (S.evidence.indexOf(e) < 0) S.evidence.push(e); }); }));
  });
  await p.click('[data-nav="file"]');
  await p.waitForSelector('.ev-card');
  await p.evaluate(() => { const m = document.getElementById('modal'); m.scrollTop = m.scrollHeight; });
  await p.waitForTimeout(400);
  const fileBottom = await p.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.ev-card'));
    const last = cards[cards.length - 1].getBoundingClientRect();
    const bar = document.querySelector('.file-actions.is-fixed').getBoundingClientRect();
    return { lastBottom: Math.round(last.bottom), lastTop: Math.round(last.top), barTop: Math.round(bar.top), overlap: Math.round(last.bottom) > Math.round(bar.top), count: cards.length };
  });
  say('FILE bottom ' + JSON.stringify(fileBottom));
  await p.screenshot({ path: OUT + '/shots/layout-file-bottom.png' });
  // 单卡高度 / 文字截断
  const cardInfo = await p.evaluate(() => { const c = document.querySelector('.ev-card').getBoundingClientRect(); const n = document.querySelector('.ev-name'); return { w: Math.round(c.width), h: Math.round(c.height), nameW: Math.round(n.getBoundingClientRect().width), nameScrollW: n.scrollWidth }; });
  say('FILE card ' + JSON.stringify(cardInfo));
  await p.click('[data-action="close-modal"]');

  // 8) 320 下“还差 N 处”按钮 + 提示按钮与热点重叠（第4章 11 热点）
  const overlapInfo = await p.evaluate(() => {
    const r = e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    const a = r(document.querySelector('.chapter-action')), h = r(document.querySelector('.hint-btn'));
    const hits = Array.from(document.querySelectorAll('.hotspot')).filter(e => { const b = r(e); return b.x < a.x + a.w && a.x < b.x + b.w && b.y < a.y + a.h && a.y < b.y + b.h; }).map(e => e.getAttribute('data-hotspot'));
    const hits2 = Array.from(document.querySelectorAll('.hotspot')).filter(e => { const b = r(e); return b.x < h.x + h.w && h.x < b.x + b.w && b.y < h.y + h.h && h.y < b.y + b.h; }).map(e => e.getAttribute('data-hotspot'));
    return { action: a, hits, hintHits: hits2 };
  });
  say('OVERLAP action/hint vs hotspots ch4 ' + JSON.stringify(overlapInfo));

  say('ERRORS ' + (errs.length ? errs.join(' | ') : 'none'));
  fs.writeFileSync(OUT + '/edge.log', log.join('\n'));
  await b.close();
})().catch(e => { console.error('FAIL', e.stack || e.message); fs.writeFileSync(OUT + '/edge.log', log.join('\n') + '\nFAIL ' + (e.stack || e.message)); process.exit(1); });
