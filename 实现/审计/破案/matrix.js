// 结局矩阵 / 终章闸门 / C 真伪 / E 隐藏条件 / DED1-DED6 合成可达性
const { chromium } = require('../../tests/node_modules/playwright-core');
const fs = require('fs');
const OUT = __dirname;
const log = []; const say = s => { log.push(s); console.log(s); };
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' });

  // 初始化：进入终章、所有热点已看（避免 advance 拦截）
  async function seed(patch) {
    return await p.evaluate(o => {
      localStorage.clear();
      window.__game.reset();
      window.__game.startChapter(5, true);
      const S = window.__game.state();
      const c = window.__game.chapter(5);
      ['A', 'B'].forEach(k => c.scenes[k].hotspots.forEach(h => { S.seen.hotspots.push(h.id); (h.gives || []).forEach(e => { if (S.evidence.indexOf(e) < 0) S.evidence.push(e); }); }));
      Object.assign(S.counters, o.counters || {});
      Object.assign(S.flags, o.flags || {});
      S.deductions = (o.ded || []).slice();
      (o.ev || []).forEach(e => { if (S.evidence.indexOf(e) < 0) S.evidence.push(e); });
      (o.rmEv || []).forEach(e => { const i = S.evidence.indexOf(e); if (i >= 0) S.evidence.splice(i, 1); });
      S.phase = 'scene'; S.scene = 'A';
      window.__game.enterScene();
      return { ev: S.evidence.length, ded: S.deductions, counters: S.counters };
    }, patch);
  }
  async function finalOptions() {
    await p.evaluate(() => window.__game.openFinal());
    await p.waitForSelector('[data-final]');
    const r = await p.evaluate(() => ({ opts: Array.from(document.querySelectorAll('[data-final]')).map(e => e.getAttribute('data-final')), variant: document.querySelector('.modal-kicker').textContent, sub: document.querySelector('.modal-sub').textContent }));
    return r;
  }
  async function pick(key) {
    await p.evaluate(k => window.__game.chooseFinal(k), key);
    await p.waitForSelector('[data-action="restart"]', { timeout: 5000 });
    return await p.evaluate(() => ({ title: document.querySelector('.end-title').textContent, kicker: document.querySelector('.end-kicker').textContent, smalls: Array.from(document.querySelectorAll('.end-small')).map(e => e.textContent.trim()), paras: Array.from(document.querySelectorAll('.end-text p')).map(e => e.textContent.trim()), stats: Array.from(document.querySelectorAll('.end-stat')).map(e => e.textContent.trim()) }));
  }

  const V1 = { guAlly: true, zhaoAlly: true, coveredYao: true, yaoShielded: true, trust: 3 };
  const baseCounters = { trust: 3, misjudge: 0, suspicion: 0, asks: 0, pulls: 0 };
  const DED1234 = ['DED1', 'DED2', 'DED3', 'DED4'];

  // A/B/D
  for (const k of ['A', 'B', 'D']) {
    await seed({ counters: baseCounters, flags: V1, ded: DED1234 });
    const o = await finalOptions(); const e = await pick(k);
    say('MATRIX ' + k + ' opts=' + o.opts.join('') + ' ' + o.variant + ' => ' + e.kicker + ' / ' + e.title);
  }
  // C 真：V1 + DED1-4 + 误判 2 + 怀疑 4
  await seed({ counters: { trust: 3, misjudge: 2, suspicion: 4 }, flags: V1, ded: DED1234 });
  say('C-true1 => ' + JSON.stringify(await pick('C')));
  // C 假：误判 3
  await seed({ counters: { trust: 3, misjudge: 3, suspicion: 4 }, flags: V1, ded: DED1234 });
  say('C-false-misjudge3 => ' + (await pick('C')).title);
  // C 假：怀疑度 5
  await seed({ counters: { trust: 3, misjudge: 0, suspicion: 5 }, flags: V1, ded: DED1234 });
  say('C-false-suspicion5 => ' + (await pick('C')).kicker + ' / ' + (await p.evaluate(() => document.querySelector('.end-title').textContent)));
  // C 假：缺 DED4
  await seed({ counters: baseCounters, flags: V1, ded: ['DED1', 'DED2', 'DED3'] });
  say('C-false-missingDED4 => ' + (await pick('C')).title);
  // C 真：V2 且误判 1
  await seed({ counters: { trust: 1, misjudge: 1, suspicion: 0 }, flags: { guAlly: true }, ded: DED1234 });
  say('C-true-V2-misjudge1 => ' + (await pick('C')).kicker + ' / ' + (await p.evaluate(() => document.querySelector('.end-title').textContent)));
  // C 假：V2 且误判 2
  await seed({ counters: { trust: 1, misjudge: 2, suspicion: 0 }, flags: { guAlly: true }, ded: DED1234 });
  say('C-false-V2-misjudge2 => ' + (await pick('C')).title);
  // C 假：V3
  await seed({ counters: { trust: 0, misjudge: 0, suspicion: 0 }, flags: { trustHidden: true }, ded: DED1234 });
  say('C-false-V3 => ' + (await pick('C')).kicker + ' / ' + (await p.evaluate(() => document.querySelector('.end-title').textContent)));
  // C 假：V4
  await seed({ counters: { trust: 0, misjudge: 0, suspicion: 5 }, flags: {}, ded: DED1234 });
  say('C-false-V4 => ' + (await pick('C')).kicker + ' / ' + (await p.evaluate(() => document.querySelector('.end-title').textContent)));

  // E 条件矩阵
  const cases = [
    ['E-full', { counters: { trust: 3, misjudge: 0, suspicion: 0 }, flags: V1, ded: DED123456(), ev: ['E_BIRTH', 'E_BOARD'] }, true],
    ['E-noDED56(只有证据)', { counters: { trust: 3, misjudge: 0, suspicion: 0 }, flags: V1, ded: DED1234, ev: ['E_BIRTH', 'E_BOARD'] }, false],
    ['E-misjudge6', { counters: { trust: 3, misjudge: 6, suspicion: 0 }, flags: V1, ded: DED123456(), ev: ['E_BIRTH', 'E_BOARD'] }, false],
    ['E-suspicion5', { counters: { trust: 3, misjudge: 0, suspicion: 5 }, flags: V1, ded: DED123456(), ev: ['E_BIRTH', 'E_BOARD'] }, false],
    ['E-V1缺covered/shielded/voice', { counters: { trust: 3, misjudge: 0, suspicion: 0 }, flags: { guAlly: true, zhaoAlly: true }, ded: DED123456(), ev: ['E_BIRTH', 'E_BOARD'] }, false],
    ['E-trust1', { counters: { trust: 1, misjudge: 0, suspicion: 0 }, flags: V1, ded: DED123456(), ev: ['E_BIRTH', 'E_BOARD'] }, false],
    ['E-V2', { counters: { trust: 1, misjudge: 0, suspicion: 0 }, flags: { guAlly: true, coveredYao: true }, ded: DED1234, ev: ['E_BIRTH', 'E_BOARD'] }, false],
    ['E-V3', { counters: { trust: 0, misjudge: 0, suspicion: 0 }, flags: { shuangAlly: true, coveredYao: true }, ded: DED1234, ev: ['E_BIRTH', 'E_BOARD'] }, false],
    ['E-只coveredYao(无shielded/voice)', { counters: { trust: 3, misjudge: 0, suspicion: 0 }, flags: { guAlly: true, zhaoAlly: true, coveredYao: true }, ded: DED123456(), ev: ['E_BIRTH', 'E_BOARD'] }, false],
    ['E-noBirthEvidence', { counters: { trust: 3, misjudge: 0, suspicion: 0 }, flags: V1, ded: DED123456(), ev: ['E_BOARD'] }, false],
    ['E-noBoardEvidence', { counters: { trust: 3, misjudge: 0, suspicion: 0 }, flags: V1, ded: DED1234, ev: ['E_BIRTH'] }, false],
  ];
  function DED123456() { return ['DED1', 'DED2', 'DED3', 'DED4', 'DED5', 'DED6']; }
  for (const [name, patch, expectE] of cases) {
    await seed(patch);
    const o = await finalOptions();
    const has = o.opts.indexOf('E') >= 0;
    say('EMATRIX ' + name + ' E=' + has + ' expect=' + expectE + ' variant=' + o.variant + ' opts=' + o.opts.join('') + (has === expectE ? '' : '  ** MISMATCH **'));
    if (has) { const e = await pick('E'); say('   -> ' + e.kicker + ' / ' + e.title); }
    else { await p.evaluate(() => window.__game.chooseFinal('A')); await p.waitForSelector('[data-action="restart"]'); }
  }

  // DED1–DED6：在真实章节里从卷宗合成（不注入）
  await p.evaluate(() => { localStorage.clear(); });
  const dedAvailable = await p.evaluate(() => {
    const D = window.GAME_DATA; return Object.keys(D.DEDUCTIONS).map(k => ({ k, needs: D.DEDUCTIONS[k].needs, has: D.DEDUCTIONS[k].needs.every(e => !!D.EVIDENCE[e]) }));
  });
  say('DED defs ' + JSON.stringify(dedAvailable));
  // 每种组合能否在“最早出现两张证据的章节”合成
  const dedChap = await p.evaluate(() => {
    const D = window.GAME_DATA; const out = [];
    const chapterOf = {};
    D.CHAPTERS.forEach(c => { ['A', 'B'].forEach(k => (c.scenes[k] ? c.scenes[k].hotspots : []).forEach(h => (h.gives || []).forEach(e => { if (chapterOf[e] == null) chapterOf[e] = c.id; }))); });
    Object.keys(D.QUESTIONS).forEach(ch => Object.keys(D.QUESTIONS[ch]).forEach(w => D.QUESTIONS[ch][w].forEach(q => (q.gives || []).forEach(e => { if (chapterOf[e] == null) chapterOf[e] = +ch; }))));
    Object.keys(D.PULLS).forEach(ch => D.PULLS[ch].forEach(pl => (pl.gives || []).forEach(e => { if (chapterOf[e] == null) chapterOf[e] = +ch; })));
    Object.keys(D.DEDUCTIONS).forEach(k => { const n = D.DEDUCTIONS[k].needs; out.push({ k, needs: n, ch: n.map(e => chapterOf[e] == null ? '?' : chapterOf[e]) }); });
    return out;
  });
  say('DED earliest ' + JSON.stringify(dedChap));

  say('ERRORS ' + (errs.length ? errs.join(' | ') : 'none'));
  fs.writeFileSync(OUT + '/matrix.log', log.join('\n'));
  await b.close();
})().catch(e => { console.error('FAIL', e.stack || e.message); fs.writeFileSync(OUT + '/matrix.log', log.join('\n') + '\nFAIL ' + (e.stack || e.message)); process.exit(1); });
