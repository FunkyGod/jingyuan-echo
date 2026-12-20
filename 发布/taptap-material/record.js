const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({
    viewport: { width: 540, height: 1200 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir: (__dirname + '/video-raw'), size: { width: 540, height: 1200 } },
  });
  const page = await context.newPage();
  const wait = (ms) => page.waitForTimeout(ms);
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.click('[data-action="new"]');
  await wait(250);
  await page.click('[data-action="enter"]');
  await page.waitForSelector('[data-hotspot="h0_photo"]');
  await wait(900);
  // show hotspot drawer
  await page.click('[data-hotspot="h0_photo"]');
  await page.waitForSelector('#drawer.is-open');
  await wait(1400);
  const closeDrawer = async () => {
    if (await page.locator('#drawer.is-open [data-action="hotspot-choice"]').count()) await page.click('#drawer.is-open [data-action="hotspot-choice"]');
    else await page.click('#drawer.is-open [data-action="close-drawer"]');
    await wait(450);
  };
  await closeDrawer();
  const visit = async (id, ms=750) => {
    await page.click('[data-hotspot="' + id + '"]');
    await page.waitForSelector('#drawer.is-open');
    await wait(ms);
    await closeDrawer();
  };
  await visit('h0_power', 900);
  await visit('h0_factory', 900);
  await page.click('[data-loc="B"]');
  await page.waitForSelector('[data-hotspot="h0_server"]');
  await wait(800);
  for (const id of ['h0_server','h0_hand','h0_board']) await visit(id, 700);
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-choice="intro"]');
  await wait(1000);
  await page.click('[data-choice="intro"][data-opt="2"]');
  await wait(500);
  await page.click('[data-nav="people"]');
  await page.waitForSelector('[data-person="yao"]');
  await page.click('[data-person="yao"]');
  await page.waitForSelector('[data-person-q="q0_yao_1"]');
  await page.click('[data-person-q="q0_yao_1"]');
  await page.waitForSelector('.q-answer');
  await wait(1500);
  await page.click('[data-action="close-modal"]');
  await wait(500);
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-gate="B"]');
  await wait(900);
  await page.click('[data-gate="B"]');
  await page.waitForSelector('[data-action="to-ch1"]');
  await wait(600);
  await page.click('[data-action="speaker"][data-off="1"]');
  await page.click('[data-action="to-ch1"]');
  await page.waitForSelector('[data-action="enter"]');
  await page.click('[data-action="enter"]');
  await page.waitForSelector('[data-hotspot="h1_quota"]');
  await wait(700);
  for (const id of ['h1_quota','h1_call','h1_bag','h1_roster','h1_panel','h1_door','h1_service','h1_mute']) await visit(id, 450);
  await page.click('[data-loc="B"]');
  await page.waitForSelector('[data-hotspot="h1_med"]');
  await wait(500);
  await page.click('[data-hotspot="h1_med"]');
  await page.waitForSelector('#drawer.is-open [data-action="hotspot-choice"]');
  await wait(600);
  await page.click('#drawer.is-open [data-action="hotspot-choice"]');
  await page.waitForSelector('#modal [data-choice="rec"]');
  await wait(900);
  await page.click('#modal [data-choice="rec"][data-opt="0"]');
  await wait(500);
  for (const id of ['h1_letter','h1_note']) await visit(id, 500);
  // terminal
  await page.click('[data-nav="ai"]');
  await page.waitForSelector('[data-pull="p1_call"]');
  await wait(500);
  await page.click('[data-pull="p1_call"]');
  await page.waitForSelector('.terminal-lines');
  await wait(1600);
  await page.click('[data-action="close-modal"]');
  await wait(400);
  // dossier
  await page.click('[data-nav="file"]');
  await page.waitForSelector('[data-ev="E_CALL1"]');
  await wait(500);
  await page.click('[data-ev="E_CALL1"]');
  await wait(350);
  await page.click('[data-ev="E_SCENE1"]');
  await wait(450);
  await page.click('[data-action="synth"]');
  await page.waitForSelector('.ded-item');
  await wait(1500);
  await page.click('[data-action="close-modal"]');
  await wait(400);
  // interrogation with choice
  await page.click('[data-nav="people"]');
  await page.waitForSelector('[data-person="gu"]');
  await page.click('[data-person="gu"]');
  await page.waitForSelector('[data-person-q="q1_gu_2"]');
  await page.click('[data-person-q="q1_gu_2"]');
  await page.waitForSelector('.q-answer');
  await wait(1100);
  await page.click('#modal [data-choice="gu"]');
  await page.waitForSelector('#modal [data-choice="gu"][data-opt="0"]');
  await wait(500);
  await page.click('#modal [data-choice="gu"][data-opt="0"]');
  await wait(600);
  // accusation
  await page.click('[data-action="advance"]');
  await page.waitForSelector('[data-accuse="0"]');
  await wait(2200);
  console.log('recording done');
  await context.close();
  await browser.close();
})().catch(e => { console.error('FAIL', e.stack || e.message); process.exit(1); });
