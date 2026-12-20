const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE ' + m.text()); });
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  const shot = async (name) => page.screenshot({ path: 'shots/' + name + '.png', fullPage: false });
  require('fs').mkdirSync('shots', { recursive: true });
  await shot('01-start');
  await page.click('[data-action="new"]');
  await page.waitForSelector('[data-action="enter"]');
  await shot('02-ch0-card');
  await page.click('[data-action="enter"]');
  await page.waitForSelector('[data-hotspot="h0_photo"]');
  await shot('03-ch0-A');

  const closeDrawer = async () => {
    if (await page.locator('#drawer.is-open [data-action="hotspot-choice"]').count()) {
      await page.click('#drawer.is-open [data-action="hotspot-choice"]');
    } else {
      await page.click('#drawer.is-open [data-action="close-drawer"]');
      await page.waitForTimeout(300);
    }
  };
  const visit = async (id) => {
    await page.click('[data-hotspot="' + id + '"]');
    await page.waitForSelector('#drawer.is-open');
    await page.waitForTimeout(120);
    await closeDrawer();
    await page.waitForTimeout(150);
  };
  for (const id of ['h0_photo','h0_power','h0_factory']) await visit(id);
  await page.click('[data-loc="B"]');
  await page.waitForSelector('[data-hotspot="h0_server"]');
  await shot('04-ch0-B');
  for (const id of ['h0_server','h0_hand','h0_board']) await visit(id);
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-choice="intro"]');
  await shot('05-intro');
  await page.click('[data-choice="intro"][data-opt="2"]');
  await page.waitForTimeout(300);
  // 拿到那三分钟：问长姐
  await page.click('[data-nav="people"]');
  await page.waitForSelector('[data-person="yao"]');
  await page.click('[data-person="yao"]');
  await page.waitForSelector('[data-person-q="q0_yao_1"]');
  await page.click('[data-person-q="q0_yao_1"]');
  await page.waitForSelector('.q-answer');
  await shot('05b-person');
  await page.click('[data-action="close-modal"]');
  await page.waitForTimeout(300);
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-gate="B"]');
  await shot('06-gate');
  await page.click('[data-gate="B"]');
  await page.waitForSelector('[data-action="to-ch1"]');
  await shot('07-ch0-end');
  await page.click('[data-action="speaker"][data-off="1"]');
  await page.click('[data-action="to-ch1"]');
  await page.waitForSelector('[data-action="enter"]');
  await page.click('[data-action="enter"]');
  await page.waitForSelector('[data-hotspot="h1_quota"]');
  await shot('08-ch1-A');
  for (const id of ['h1_quota','h1_call','h1_bag','h1_roster','h1_panel','h1_door','h1_service','h1_mute']) await visit(id);
  await page.click('[data-loc="B"]');
  await page.waitForSelector('[data-hotspot="h1_med"]');
  await shot('09-ch1-B');
  await page.click('[data-hotspot="h1_med"]');
  await page.waitForSelector('#drawer.is-open [data-action="hotspot-choice"]');
  await page.click('#drawer.is-open [data-action="hotspot-choice"]');
  await page.waitForSelector('#modal [data-choice="rec"]');
  await page.click('#modal [data-choice="rec"][data-opt="0"]');
  await page.waitForTimeout(250);
  for (const id of ['h1_letter','h1_note']) await visit(id);
  // If choice was not opened, open file? no.
  const adv = await page.locator('[data-action="advance"]').count();
  if (!adv) {
    console.log('NO ADVANCE; hotspots:', await page.evaluate(() => window.__game.state().seen.hotspots));
    throw new Error('advance missing');
  }
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-accuse="1"]');
  await shot('10-accuse-method');
  await page.click('[data-action="close-modal"]');
  // Re-open via advance to ensure flow
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-accuse="1"]');
  await page.click('[data-accuse="1"]');
  await page.click('[data-action="accuse-confirm"]');
  await page.waitForSelector('[data-accuse="1"]');
  await page.click('[data-accuse="1"]');
  await page.click('[data-action="accuse-confirm"]');
  await page.waitForSelector('[data-accuse="0"]');
  await shot('11-accuse-motive');
  await page.click('[data-accuse="0"]');
  await page.click('[data-action="accuse-confirm"]');
  await page.waitForSelector('[data-action="restart"]');
  await shot('12-ch1-end');
  const state = await page.evaluate(() => window.__game.state());
  console.log('STATE', JSON.stringify({chapter:state.chapter,phase:state.phase,evidence:state.evidence.length,deductions:state.deductions.length,trust:state.counters.trust,misjudge:state.counters.misjudge}));
  console.log('ERRORS', errors.length ? errors.join(' | ') : 'none');
  await browser.close();
})().catch(e => { console.error('TESTFAIL', e.stack || e.message); process.exit(1); });
