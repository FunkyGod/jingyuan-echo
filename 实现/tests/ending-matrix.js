const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 320, height: 740 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear());

  async function run(name, setup, key) {
    const result = await p.evaluate(({ setup, key }) => {
      const g = window.__game;
      g.reset();
      g.startChapter(5, true);
      const S = g.state();
      S.evidence = setup.evidence || [];
      S.deductions = setup.deductions || [];
      S.counters.trust = setup.trust || 0;
      S.counters.suspicion = setup.suspicion || 0;
      S.counters.misjudge = setup.misjudge || 0;
      Object.assign(S.flags, setup.flags || {});
      if (key) { g.chooseFinal(key); }
      else { g.openFinal(); }
      return { choice: key || null, state: { trust: S.counters.trust, suspicion: S.counters.suspicion, misjudge: S.counters.misjudge } };
    }, { setup, key });
    await p.waitForTimeout(180);
    const title = await p.locator('.end-title').innerText().catch(() => '');
    const eCount = await p.locator('[data-final="E"]').count();
    const opts = await p.locator('[data-final]').count();
    console.log(name, JSON.stringify({ ...result, title, eVisible: eCount > 0, options: opts }));
    return { title, eVisible: eCount > 0, options: opts };
  }

  const truthFlags = { guAlly: true, zhaoAlly: true, coveredYao: true, recToYao: true, trustHidden: true, finalAlly: 'yao' };
  const truthSetup = { evidence: ['E_BIRTH', 'E_BOARD'], deductions: ['DED1','DED2','DED3','DED4','DED5','DED6'], trust: 2, flags: truthFlags };
  const t1 = await run('A', {}, 'A');
  const t2 = await run('B', {}, 'B');
  const t3 = await run('D', {}, 'D');
  const t4 = await run('C-fallback', {}, 'C');
  const t5 = await run('C-truth-V1', truthSetup, 'C');
  const t6 = await run('C-truth-V2', { evidence: ['E_BIRTH','E_BOARD'], deductions: ['DED1','DED2','DED3','DED4'], trust: 0, misjudge: 1, flags: { guAlly: true } }, 'C');
  const t7 = await run('C-V3-fallback', { deductions: ['DED1','DED2','DED3','DED4'], trust: 1, flags: { trustHidden: true } }, 'C');
  const t8 = await run('C-misjudge3', { ...truthSetup, misjudge: 3 }, 'C');
  const t9 = await run('E-visible', truthSetup, null);
  const t10 = await run('E-choose', truthSetup, 'E');
  const t11 = await run('E-hidden-noDED', { ...truthSetup, deductions: ['DED1','DED2','DED3','DED4'] }, null);
  const t12 = await run('E-hidden-noAlly', { ...truthSetup, flags: { ...truthFlags, finalAlly: 'gu' } }, null);
  const t13 = await run('E-hidden-power', { evidence: ['E_BIRTH','E_BOARD'], deductions: ['DED5','DED6'], trust: 2, flags: { ...truthFlags, recToYao: false, zhaoAlly: true } }, null);

  const want = { A:'算法正义', B:'覆盖', D:'妈，我睡不着', C:'第二个名字', 'C-truth-V1':'在', 'C-truth-V2':'在', 'C-V3-fallback':'第二个名字', 'C-misjudge3':'第二个名字', 'E-choose':'共犯' };
  for (const [k,v] of Object.entries(want)) {
    const got = { A:t1, B:t2, D:t3, C:t4, 'C-truth-V1':t5, 'C-truth-V2':t6, 'C-V3-fallback':t7, 'C-misjudge3':t8, 'E-choose':t10 }[k];
    if (got && got.title !== v) errs.push(k + ' expected ' + v + ' got ' + got.title);
  }
  if (!t9.eVisible) errs.push('E should be visible');
  if (t11.eVisible) errs.push('E should be hidden without DED5/6');
  if (t12.eVisible) errs.push('E should be hidden without yao ally');
  if (t13.eVisible) errs.push('E should be hidden without power 3');
  console.log('ERRORS', errs.length ? errs.join(' | ') : 'none');
  await b.close();
  if (errs.length) process.exit(2);
})().catch(e => { console.error('FAIL', e.stack || e.message); process.exit(1); });
