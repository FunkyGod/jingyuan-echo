const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('favicon')) errors.push('CONSOLE ' + m.text()); });
  fs.mkdirSync('shots2', { recursive: true });
  const shot = async n => page.screenshot({ path: 'shots2/' + n + '.png' });
  const noScroll = async () => {
    const x = await page.evaluate(() => ({ iw: innerWidth, sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth }));
    if (x.sw > x.iw || x.bw > x.iw) errors.push('HSCROLL ' + JSON.stringify(x));
    return x;
  };
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await noScroll();
  await page.click('[data-action="new"]');
  await page.waitForSelector('[data-action="enter"]');
  await page.click('[data-action="enter"]');
  const close = async () => {
    if (await page.locator('#drawer.is-open [data-action="hotspot-choice"]').count()) await page.click('#drawer.is-open [data-action="hotspot-choice"]');
    else { await page.click('#drawer.is-open [data-action="close-drawer"]'); await page.waitForTimeout(220); }
  };
  const visit = async id => {
    await page.click('[data-hotspot="' + id + '"]');
    await page.waitForSelector('#drawer.is-open');
    await page.waitForTimeout(90);
    await close();
    await page.waitForTimeout(90);
  };
  for (const id of ['h0_photo','h0_power','h0_factory']) await visit(id);
  await page.click('[data-loc="B"]');
  for (const id of ['h0_server','h0_hand','h0_board']) await visit(id);
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-choice="intro"]');
  await page.click('[data-choice="intro"][data-opt="2"]');
  await page.click('[data-nav="people"]');
  await page.waitForSelector('[data-person="yao"]');
  await page.click('[data-person="yao"]');
  await page.waitForSelector('[data-person-q="q0_yao_1"]');
  await page.click('[data-person-q="q0_yao_1"]');
  await page.waitForSelector('.q-answer');
  await page.click('[data-action="close-modal"]');
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-gate="B"]');
  await page.click('[data-gate="B"]');
  await page.waitForSelector('[data-action="to-ch1"]');
  await page.click('[data-action="speaker"][data-off="1"]');
  const beforeReload = await page.evaluate(() => ({ ev: window.__game.state().evidence.length, trust: window.__game.state().counters.trust }));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('[data-action="resume"]');
  await page.click('[data-action="resume"]');
  await page.waitForSelector('[data-action="to-ch1"]');
  await page.click('[data-action="to-ch1"]');
  await page.waitForSelector('[data-action="enter"]');
  const afterReload = await page.evaluate(() => ({ ev: window.__game.state().evidence.length, trust: window.__game.state().counters.trust }));
  if (afterReload.ev !== beforeReload.ev) errors.push('SAVE evidence ' + beforeReload.ev + ' -> ' + afterReload.ev);
  if (afterReload.trust !== beforeReload.trust) errors.push('SAVE trust');
  await page.click('[data-action="enter"]');
  await page.waitForSelector('[data-hotspot="h1_quota"]');
  await noScroll();
  for (const id of ['h1_quota','h1_call','h1_bag','h1_roster','h1_panel','h1_door','h1_service','h1_mute']) await visit(id);
  await page.click('[data-loc="B"]');
  await page.waitForSelector('[data-hotspot="h1_med"]');
  await page.click('[data-hotspot="h1_med"]');
  await page.waitForSelector('#drawer.is-open [data-action="hotspot-choice"]');
  await page.click('#drawer.is-open [data-action="hotspot-choice"]');
  await page.waitForSelector('#modal [data-choice="rec"]');
  await page.click('#modal [data-choice="rec"][data-opt="0"]');
  await page.waitForTimeout(200);
  for (const id of ['h1_letter','h1_note']) await visit(id);

  // 终端
  await page.click('[data-nav="ai"]');
  await page.waitForSelector('[data-pull="p1_call"]');
  await shot('20-terminal');
  await page.click('[data-pull="p1_call"]');
  await page.waitForSelector('.terminal-lines');
  await page.click('[data-action="close-modal"]');

  // 卷宗 + 合成 DED1
  await page.click('[data-nav="file"]');
  await page.waitForSelector('[data-ev="E_CALL1"]');
  await page.click('[data-ev="E_CALL1"]');
  await page.click('[data-ev="E_SCENE1"]');
  await shot('21-file-selected');
  await page.click('[data-action="synth"]');
  await page.waitForSelector('.ded-item');
  const ded = await page.evaluate(() => window.__game.state().deductions.slice());
  if (ded.indexOf('DED1') < 0) errors.push('DED1 missing');
  await page.click('[data-action="close-modal"]');

  // 顾湘选择
  await page.click('[data-nav="people"]');
  await page.waitForSelector('[data-person="gu"]');
  await page.click('[data-person="gu"]');
  await page.waitForSelector('[data-person-q="q1_gu_2"]');
  await page.click('[data-person-q="q1_gu_2"]');
  await page.waitForSelector('.q-answer');
  await page.click('#modal [data-choice="gu"]');
  await page.waitForSelector('#modal [data-choice="gu"][data-opt="0"]');
  await page.click('#modal [data-choice="gu"][data-opt="0"]');
  await page.waitForTimeout(200);

  // 错误指认 -> 反馈 -> 正确
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-accuse="0"]');
  await page.click('[data-accuse="0"]');
  await page.click('[data-action="accuse-confirm"]');
  await page.waitForSelector('.feedback');
  const mis1 = await page.evaluate(() => window.__game.state().counters.misjudge);
  if (mis1 !== 1) errors.push('misjudge expected 1 got ' + mis1);
  await shot('22-wrong');
  await page.click('[data-accuse="1"]');
  await page.click('[data-action="accuse-confirm"]');
  await page.waitForSelector('[data-accuse="1"]');
  await page.click('[data-accuse="1"]');
  await page.click('[data-action="accuse-confirm"]');
  await page.waitForSelector('[data-accuse="0"]');
  await page.click('[data-accuse="0"]');
  await page.click('[data-action="accuse-confirm"]');
  await page.waitForSelector('[data-action="restart"]');
  await noScroll();
  await shot('23-end');
  const st = await page.evaluate(() => window.__game.state());
  console.log('RESULT', JSON.stringify({ ev: st.evidence.length, ded: st.deductions, misjudge: st.counters.misjudge, trust: st.counters.trust, phase: st.phase }));
  console.log('ERRORS', errors.length ? errors.join(' | ') : 'none');
  await browser.close();
  if (errors.length) process.exit(2);
})().catch(e => { console.error('TESTFAIL', e.stack || e.message); process.exit(1); });
