const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 1 });
  const errors = []; const bad = [];
  page.on('pageerror', e => errors.push('JS ' + e.message));
  page.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());

  async function chapter(id) { return await page.evaluate(i => window.GAME_DATA.CHAPTERS.find(c => c.id === i), id); }
  async function visitAll(id) {
    const c = await chapter(id);
    for (const key of Object.keys(c.scenes)) {
      if (await page.locator('[data-loc="' + key + '"]').count()) await page.click('[data-loc="' + key + '"]');
      for (const h of c.scenes[key].hotspots) {
        await page.click('[data-hotspot="' + h.id + '"]');
        await page.waitForSelector('#drawer.is-open');
        await page.waitForTimeout(120);
        if (await page.locator('#drawer.is-open [data-action="hotspot-choice"]').count()) {
          await page.click('#drawer.is-open [data-action="hotspot-choice"]');
          await page.waitForTimeout(100);
          // no choices in ch2-5 data; close if a choice modal appears
          if (await page.locator('#modal [data-opt]').count()) await page.click('[data-action="close-modal"]');
        } else {
          await page.click('#drawer.is-open [data-action="close-drawer"]');
          await page.waitForTimeout(360);
        }
      }
    }
  }
  async function nextChapter() {
    await page.waitForSelector('[data-action="next-chapter"]');
    await page.click('[data-action="next-chapter"]');
    await page.waitForSelector('[data-action="enter"]');
    await page.click('[data-action="enter"]');
    await page.waitForSelector('[data-action="advance"]');
  }
  async function accuse(c) {
    for (const step of c.accuse.steps) {
      await page.waitForSelector('[data-accuse]');
      const ok = step.options.findIndex(o => o.ok);
      await page.click('[data-accuse="' + ok + '"]');
      await page.click('[data-action="accuse-confirm"]');
      await page.waitForTimeout(120);
    }
  }

  await page.evaluate(() => { window.__game.reset(); window.__game.startChapter(2, true); window.__game.enterScene(); });
  for (const id of [2, 3, 4, 5]) {
    const c = await chapter(id);
    await visitAll(id);
    await page.click('[data-action="advance"]');
    if (c.gate) {
      await page.waitForSelector('[data-gate]');
      const ok = c.gate.options.find(o => o.ok).key;
      await page.click('[data-gate="' + ok + '"]');
      await page.waitForTimeout(180);
      if (id === 5) await accuse(c);
    } else if (c.accuse) {
      await accuse(c);
    }
    if (id === 5) {
      await page.waitForSelector('[data-ally]');
      await page.click('[data-ally="yao"]');
      await page.waitForSelector('[data-final]');
      await page.click('[data-final="C"]');
      await page.waitForSelector('[data-action="restart"]');
    } else {
      await nextChapter();
    }
    console.log('CHAPTER', id, 'OK');
  }
  const st = await page.evaluate(() => ({ ch: window.__game.state().chapter, phase: window.__game.state().phase, ev: window.__game.state().evidence.length, ded: window.__game.state().deductions.length, final: window.__game.state().flags.finalChoice }));
  console.log('END', JSON.stringify(st));
  console.log('ERRORS', errors.length ? errors.join(' | ') : 'none');
  console.log('BADHTTP', bad.length ? bad.join(' | ') : 'none');
  await page.screenshot({ path: 'shots/all-end.png' });
  await browser.close();
  if (errors.length || bad.length) process.exit(2);
})().catch(e => { console.error('FAIL', e.stack || e.message); process.exit(1); });
