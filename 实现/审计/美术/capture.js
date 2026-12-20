// 美术审计用截图脚本（只读原型，不改任何源文件）
const { chromium } = require('../../tests/node_modules/playwright-core');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'),
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', e => errors.push('JS ' + e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push('HTTP ' + r.status() + ' ' + r.url()); });

  const shot = async (name, delay = 260) => {
    await page.waitForTimeout(delay);
    await page.screenshot({ path: path.join(OUT, name + '.png') });
  };

  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await shot('00-boot', 60);                       // 启动即拍（首屏）
  await page.waitForTimeout(1400);
  await shot('01-start', 100);

  await page.click('[data-action="new"]');
  await shot('02-ch0-card', 400);
  await page.click('[data-action="enter"]');
  await shot('03-ch0-hall', 400);

  // 序章书房（B）
  if (await page.locator('[data-loc="B"]').count()) {
    await page.click('[data-loc="B"]');
    await shot('04-ch0-study', 400);
    await page.click('[data-loc="A"]');
  }
  // 热点抽屉
  const anyHot = page.locator('.hotspot').first();
  await anyHot.click();
  await shot('05-hotspot-drawer', 420);
  await page.click('#drawer [data-action="close-drawer"]');
  await page.waitForTimeout(320);

  // 人物列表 / 人物档案
  await page.click('[data-nav="people"]');
  await shot('06-people-list', 320);
  if (await page.locator('[data-person]').count()) {
    await page.click('[data-person]');
    await shot('07-person-detail', 360);
  }
  await page.keyboard.press('Escape').catch(() => {});
  if (await page.locator('[data-action="close-modal"]').count()) await page.click('[data-action="close-modal"]');
  await page.waitForTimeout(200);

  // 衡终端
  await page.click('[data-nav="ai"]');
  await shot('08-terminal', 320);
  if (await page.locator('.cmd-item').count()) {
    await page.click('.cmd-item');
    await shot('09-terminal-result', 700);
  }
  if (await page.locator('[data-action="close-modal"]').count()) await page.click('[data-action="close-modal"]');
  await page.waitForTimeout(200);

  // 卷宗空态 + 有证据 + 合成
  await page.click('[data-nav="file"]');
  await shot('10-dossier-empty', 320);
  if (await page.locator('[data-action="close-modal"]').count()) await page.click('[data-action="close-modal"]');
  await page.waitForTimeout(200);

  // 序章闸门
  await page.evaluate(() => window.__game.openGate());
  await shot('11-gate-prologue', 320);
  if (await page.locator('[data-action="close-modal"]').count()) await page.click('[data-action="close-modal"]');
  await page.waitForTimeout(200);

  // 逐章：章节卡 + 场景 A/B
  for (const id of [1, 2, 3, 4, 5]) {
    await page.evaluate(i => { window.__game.startChapter(i, true); }, id);
    await shot('2' + id + '-ch' + id + '-card', 420);
    await page.click('[data-action="enter"]');
    await shot('2' + id + '-ch' + id + '-sceneA', 460);
    if (await page.locator('[data-loc="B"]').count()) {
      await page.click('[data-loc="B"]');
      await shot('2' + id + '-ch' + id + '-sceneB', 460);
      await page.click('[data-loc="A"]');
      await page.waitForTimeout(150);
    }
  }

  // 终章：闸门 / 指认 / 最终选择 / 结局
  await page.evaluate(() => window.__game.openGate());
  await shot('30-ch5-gate', 320);
  if (await page.locator('[data-action="close-modal"]').count()) await page.click('[data-action="close-modal"]');
  await page.waitForTimeout(200);
  await page.evaluate(() => window.__game.openAccusation());
  await shot('31-ch5-accuse', 320);
  if (await page.locator('[data-action="close-modal"]').count()) await page.click('[data-action="close-modal"]');
  await page.waitForTimeout(200);
  await page.evaluate(() => window.__game.openFinal());
  await shot('32-ch5-final-choice', 320);
  if (await page.locator('[data-action="close-modal"]').count()) await page.click('[data-action="close-modal"]');
  await page.waitForTimeout(200);
  await page.evaluate(() => window.__game.renderEnding('C'));
  await shot('33-ending', 420);
  await page.evaluate(() => { window.scrollTo(0, 9999); });
  await page.evaluate(() => { const s = document.querySelector('.end-view'); if (s) s.scrollTop = 9999; });
  await shot('34-ending-bottom', 320);

  // 一章指认（三格全对前的页面）+ 卷宗有证据
  await page.evaluate(() => window.__game.startChapter(1, true));
  await page.waitForTimeout(300);
  await page.click('[data-action="enter"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    ['E_SCENE1', 'E_SERVICE', 'E_CALL1', 'E_MED', 'E_PHOTO'].forEach(id => {
      if (window.GAME_DATA.EVIDENCE[id]) window.__game.state().evidence.push(id);
    });
    window.__game.state().deductions.push('DED1');
  });
  await page.click('[data-nav="file"]');
  await shot('35-dossier-filled', 400);
  if (await page.locator('[data-file]').count()) {
    await page.locator('[data-file]').first().click();
    await shot('36-evidence-detail', 400);
    if (await page.locator('[data-action="close-modal"]').count()) await page.click('[data-action="close-modal"]');
  }
  await page.waitForTimeout(200);

  // 场景图客观亮度统计（直接在页面里解码 webp）
  const stats = await page.evaluate(async () => {
    const list = [
      'scene_ch0_modern', 'scene_ch1', 'scene_ch2', 'scene_ch3', 'scene_ch4', 'scene_ch5',
      'scene_study', 'hall_factory', 'tex_rain', 'tex_wall',
      'char_yaoqiu', 'char_yanqiu', 'char_zhiyao', 'char_zhixing', 'char_guxiang', 'char_chenchi',
      'char_heshuyi', 'char_shenzhao', 'ev_photo', 'ev_print2006', 'ev_birth'
    ];
    const files = window.__assetList || list;
    const out = [];
    for (const name of list) {
      const url = './assets/images/' + name + '.webp';
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        const cv = document.createElement('canvas');
        cv.width = 160; cv.height = 160;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0, 160, 160);
        const d = ctx.getImageData(0, 0, 160, 160).data;
        let sum = 0, dark = 0, mid = 0, bright = 0;
        for (let i = 0; i < d.length; i += 4) {
          const L = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
          sum += L;
          if (L < 20) dark++; else if (L < 60) mid++; else if (L > 180) bright++;
        }
        const n = d.length / 4;
        out.push({ name, w: img.naturalWidth, h: img.naturalHeight, meanL: +(sum / n).toFixed(1), pctNearBlack: +(dark / n * 100).toFixed(1), pctDarkMid: +(mid / n * 100).toFixed(1), pctBright: +(bright / n * 100).toFixed(1) });
      } catch (e) { out.push({ name, error: String(e) }); }
    }
    return out;
  });
  fs.writeFileSync(path.join(OUT, 'image-stats.json'), JSON.stringify(stats, null, 2));
  fs.writeFileSync(path.join(OUT, 'errors.txt'), errors.join('\n') || 'none');
  console.log(JSON.stringify(stats, null, 2));
  console.log('ERRORS:', errors.length ? errors.join(' | ') : 'none');
  await browser.close();
})();
