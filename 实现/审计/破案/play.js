// 独立破案/操作审计：手动路线完整通关（序章→终章），记录耗时/点击/卡点/布局
const { chromium } = require('../../tests/node_modules/playwright-core');
const fs = require('fs');
const OUT = __dirname;
const URL = 'http://127.0.0.1:8765/';
const log = [];
// 路线：真相/共犯线。每个抉择的选项下标
const CHOICE = { rec: 0, shoe: 0, gu: 0, trust: 1, freeze: 1, rumor: 0, recording: 1, zhao: 0, yaoAccuse: 1, pause: 0, shuangAccounts: 0, birth: 0 };
const say = (s) => { log.push(s); console.log(s); };

(async () => {
  const browser = await chromium.launch({ executablePath: (process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errors = []; const bad = [];
  page.on('pageerror', e => errors.push('JS ' + e.message));
  page.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  const shot = async (n) => page.screenshot({ path: OUT + '/shots/' + n + '.png' });
  fs.mkdirSync(OUT + '/shots', { recursive: true });

  let clicks = 0;
  async function tap(sel, label) {
    await page.waitForSelector(sel, { timeout: 8000 });
    await page.click(sel);
    clicks++;
    if (label) say('  · tap ' + label);
  }
  async function state() { return await page.evaluate(() => JSON.parse(JSON.stringify(window.__game.state()))); }
  async function width(tag) {
    const x = await page.evaluate(() => ({ iw: innerWidth, sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth }));
    if (x.sw > x.iw || x.bw > x.iw) say('  !! HSCROLL ' + tag + ' ' + JSON.stringify(x));
    return x;
  }
  async function nimble(tag) {
    // 所有可点元素 < 44px
    const bad = await page.evaluate(() => {
      const sels = ['button', '[data-nav]', '[data-hotspot]', '[data-loc]', '[data-ev]', '[data-pull]', '[data-person]', '[data-person-q]', '[data-gate]', '[data-accuse]', '[data-final]', '[data-choice]', '[data-opt]', '[data-action]'];
      const seen = new Set(); const out = [];
      sels.forEach(s => document.querySelectorAll(s).forEach(e => {
        if (seen.has(e)) return; seen.add(e);
        const r = e.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return;
        if (r.height < 44 || r.width < 44) out.push({ tag: e.tagName, cls: e.className && String(e.className).slice(0, 28), w: Math.round(r.width), h: Math.round(r.height), t: (e.textContent || '').trim().slice(0, 14) });
      }));
      return out;
    });
    if (bad.length) say('  !! TAP<44 ' + tag + ' ' + JSON.stringify(bad.slice(0, 6)));
    return bad;
  }

  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await shot('00-start');
  await width('start');
  await nimble('start');

  const chapterStart = Date.now();
  await tap('[data-action="new"]', '进入序章');
  await page.waitForSelector('[data-action="enter"]');
  await shot('01-ch0-card');

  // ---------- generic helpers ----------
  async function visitAll(tag) {
    const c = await page.evaluate(() => { const s = window.__game.state(); const c = window.__game.chapter(s.chapter); return { id: c.id, scenes: Object.keys(c.scenes), counts: Object.fromEntries(Object.keys(c.scenes).map(k => [k, c.scenes[k].hotspots.map(h => h.id)])) }; });
    for (const k of c.scenes) {
      if (await page.locator('[data-loc="' + k + '"]').count()) await tap('[data-loc="' + k + '"]', '场景 ' + k);
      for (const hid of c.counts[k]) {
        await tap('[data-hotspot="' + hid + '"]', hid);
        await page.waitForSelector('#drawer.is-open');
        const info = await page.evaluate(() => {
          const d = document.querySelector('#drawer-content');
          const body = d.innerText.replace(/\s+/g, ' ').trim();
          const acts = Array.from(d.querySelectorAll('[data-action],[data-choice]')).map(b => b.textContent.trim());
          return { chars: body.length, acts };
        });
        say('    drawer ' + hid + ' len=' + info.chars + ' acts=' + JSON.stringify(info.acts));
        if (info.acts.indexOf('继续') >= 0) {
          await tap('#drawer.is-open [data-action="hotspot-choice"]', hid + ' → 选择');
          await page.waitForSelector('#modal [data-choice]');
          await pickChoice(hid);
          await page.waitForTimeout(120);
        } else {
          await tap('#drawer.is-open [data-action="close-drawer"]', hid + ' 收进卷宗');
          await page.waitForTimeout(300);
        }
      }
    }
    await shot(tag + '-scene');
    await width(tag + '-scene');
    await nimble(tag + '-scene');
  }

  async function ask(who, qid, shotName) {
    await tap('[data-nav="people"]', '人物');
    await page.waitForSelector('[data-person="' + who + '"]');
    await tap('[data-person="' + who + '"]', '选 ' + who);
    await page.waitForSelector('[data-person-q="' + qid + '"]');
    const before = await page.evaluate(() => ({ asks: window.__game.state().counters.asks, has: window.__game.state().evidence.length }));
    await tap('[data-person-q="' + qid + '"]', '问 ' + qid);
    await page.waitForSelector('.q-answer');
    await page.waitForTimeout(150);
    const vis = await page.evaluate(() => {
      const m = document.getElementById('modal');
      const a = document.querySelector('.q-answer');
      const r = a.getBoundingClientRect();
      const q = document.querySelector('[data-person-q]');
      const qr = q ? q.getBoundingClientRect() : null;
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), vh: innerHeight, scrollTop: Math.round(m.scrollTop), scrollH: m.scrollHeight, qTop: qr ? Math.round(qr.top) : null };
    });
    const fullyVisible = vis.top >= 0 && vis.bottom <= vis.vh;
    say('    answer ' + qid + ' rect=' + JSON.stringify(vis) + ' fullyVisible=' + fullyVisible);
    if (shotName) await shot(shotName);
    // 是否出现必须做的决定
    if (await page.locator('#modal [data-choice]').count()) {
      const key = await page.evaluate(() => document.querySelector('#modal [data-choice]').getAttribute('data-choice'));
      say('    choice prompt: ' + key);
      await shot(shotName ? shotName + '-choice' : 'choice-' + key);
      await pickChoice(qid);
      await page.waitForTimeout(200);
      if (await page.locator('[data-action="close-modal"]').count()) { await tap('[data-action="close-modal"]', '关闭人物'); await page.waitForTimeout(200); }
    } else {
      await tap('[data-action="close-modal"]', '关闭人物');
      await page.waitForTimeout(150);
    }
    const after = await page.evaluate(() => ({ asks: window.__game.state().counters.asks, has: window.__game.state().evidence.length, trust: window.__game.state().counters.trust, flags: window.__game.state().flags }));
    say('    ask ' + qid + ' asks ' + before.asks + '→' + after.asks + ' ev ' + before.has + '→' + after.has + ' trust=' + after.trust);
  }

  async function pickChoice(tag) {
    const key = await page.evaluate(() => document.querySelector('#modal [data-choice]').getAttribute('data-choice'));
    if (await page.locator('#modal [data-choice][data-opt]').count() === 0) await tap('#modal [data-choice="' + key + '"]', '打开抉择 ' + key);
    await page.waitForSelector('#modal [data-choice="' + key + '"][data-opt]');
    const idx = CHOICE[key] == null ? 0 : CHOICE[key];
    const labels = await page.evaluate(k => Array.from(document.querySelectorAll('#modal [data-choice="' + k + '"][data-opt]')).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 16)), key);
    await page.click('#modal [data-choice="' + key + '"][data-opt="' + idx + '"]'); clicks++;
    say('    choice ' + key + ' #' + idx + ' of ' + JSON.stringify(labels) + ' from ' + tag);
    await page.waitForTimeout(200);
  }

  async function confront(who, label, shotName) {
    await tap('[data-nav="people"]', '人物');
    await tap('[data-person="' + who + '"]', '选 ' + who);
    const hasBtn = await page.locator('[data-confront]').count();
    say('    confront available on ' + who + ': ' + !!hasBtn);
    if (!hasBtn) { await tap('[data-action="close-modal"]', '关闭'); return false; }
    await shot(shotName || ('confront-' + who));
    await tap('[data-confront]', '对质 ' + label);
    await page.waitForTimeout(200);
    await shot((shotName || ('confront-' + who)) + '-after');
    await tap('[data-action="close-modal"]', '关闭');
    return true;
  }

  async function pull(id) {
    await tap('[data-nav="ai"]', '衡');
    await tap('[data-pull="' + id + '"]', '调取 ' + id);
    await page.waitForSelector('.terminal-lines');
    const sus = await page.evaluate(() => window.__game.state().counters.suspicion);
    say('    pull ' + id + ' suspicion=' + sus);
    await tap('[data-action="close-modal"]', '关闭衡');
  }

  async function synth(a, b, shotName) {
    await tap('[data-nav="file"]', '卷宗');
    await page.waitForSelector('[data-ev="' + a + '"]');
    await tap('[data-ev="' + a + '"]', a);
    await tap('[data-ev="' + b + '"]', b);
    await shot(shotName || ('file-' + a + '-' + b));
    const btn = await page.evaluate(() => { const b = document.querySelector('[data-action="synth"]'); return b && !b.disabled; });
    await tap('[data-action="synth"]', '合成');
    await page.waitForTimeout(250);
    const r = await page.evaluate(() => {
      const f = document.querySelector('.feedback'); const d = window.__game.state().deductions;
      return { msg: f ? f.textContent.trim() : '', ded: d.slice() };
    });
    say('    synth ' + a + '+' + b + ' => ' + JSON.stringify(r));
    await shot((shotName || 'synth') + '-result');
    await tap('[data-action="close-modal"]', '关闭卷宗');
    return r;
  }

  async function gate(key, wrongKey) {
    await tap('[data-action="advance"]', '推进 → 闸门');
    await page.waitForSelector('[data-gate]');
    await shot('gate-open');
    if (wrongKey) {
      await tap('[data-gate="' + wrongKey + '"]', '故意选错 ' + wrongKey);
      await page.waitForTimeout(200);
      const fb = await page.evaluate(() => { const f = document.querySelector('.feedback'); return f ? f.textContent.trim() : ''; });
      const mis = await page.evaluate(() => window.__game.state().counters.misjudge);
      say('    WRONG gate ' + wrongKey + ' feedback="' + fb + '" misjudge=' + mis);
      await shot('gate-wrong');
    }
    await tap('[data-gate="' + key + '"]', '选 ' + key);
    await page.waitForTimeout(400);
  }

  async function accuse(shotPrefix) {
    const c = await page.evaluate(() => { const s = window.__game.state(); return window.__game.chapter(s.chapter).accuse; });
    for (let i = 0; i < c.steps.length; i++) {
      await page.waitForSelector('[data-accuse]');
      const okIdx = c.steps[i].options.findIndex(o => o.ok);
      if (i === 0 && shotPrefix) {
        const wrong = c.steps[0].options.findIndex(o => !o.ok);
        await tap('[data-accuse="' + wrong + '"]', '故意错指认');
        await tap('[data-action="accuse-confirm"]', '确认（错）');
        await page.waitForTimeout(250);
        const fb = await page.evaluate(() => { const f = document.querySelector('.feedback'); return f ? f.textContent.trim() : ''; });
        const st = await state();
        say('    WRONG accuse feedback="' + fb + '" misjudge=' + st.counters.misjudge + ' asks=' + st.counters.asks + ' bonusAsk=' + st.flags.bonusAsk);
        await shot(shotPrefix + '-wrong');
      }
      await tap('[data-accuse="' + okIdx + '"]', c.steps[i].title + ' 正确项');
      await tap('[data-action="accuse-confirm"]', '确认');
      await page.waitForTimeout(300);
      await shot((shotPrefix || 'accuse') + '-' + i);
    }
  }

  // ================= 序章 =================
  let t = Date.now();
  await tap('[data-action="enter"]', '进入序章现场');
  await page.waitForSelector('[data-hotspot="h0_photo"]');
  await visitAll('ch0');
  await ask('yao', 'q0_yao_1', 'ch0-ask-gap');
  await ask('wu', 'q0_wu_2', 'ch0-ask-light');
  await ask('chen', 'q0_chen_2', 'ch0-ask-clock');
  await tap('[data-action="advance"]', '收束');
  await page.waitForSelector('[data-choice="intro"]');
  await shot('ch0-intro');
  const introOpts = await page.evaluate(() => Array.from(document.querySelectorAll('[data-choice="intro"]')).map(b => b.textContent.trim()));
  say('intro options: ' + JSON.stringify(introOpts));
  await tap('[data-choice="intro"][data-opt="2"]', '先见长姐');
  await page.waitForTimeout(300);
  await gate('B', 'A');
  await page.waitForSelector('[data-action="to-ch1"]');
  await shot('ch0-end');
  // 关掉扬声器
  await tap('[data-action="speaker"][data-off="1"]', '关掉扬声器');
  let s0 = await state();
  say('CH0 done: evidence=' + s0.evidence.length + ' misjudge=' + s0.counters.misjudge + ' trust=' + s0.counters.trust + ' suspicion=' + s0.counters.suspicion + ' ms=' + (Date.now() - t) + ' clicks=' + clicks);
  say('CH0 evidence: ' + s0.evidence.join(','));
  await width('ch0-end');

  // ================= 第一章 =================
  let clicksAt = clicks; t = Date.now();
  await tap('[data-action="to-ch1"]', '进入第一章');
  await page.waitForSelector('[data-action="enter"]');
  await tap('[data-action="enter"]', '进入一章现场');
  await page.waitForSelector('[data-hotspot="h1_quota"]');
  await visitAll('ch1');
  // 询问 5 次
  await ask('gu', 'q1_gu_2', 'ch1-gu');       // 病历 + 选择帮顾湘
  await ask('yao', 'q1_yao_1', 'ch1-yao1');   // yaoAlibi
  await ask('yao', 'q1_yao_3', 'ch1-yao3');   // 鞋 → 替她隐瞒
  await ask('chen', 'q1_chen_1', 'ch1-chen');
  await ask('wu', 'q1_wu_3', 'ch1-wu');
  await confront('yao', '排班表', 'ch1-confront');
  await pull('p1_call');
  await synth('E_CALL1', 'E_SCENE1', 'ch1-ded1');
  await tap('[data-action="advance"]', '指认');
  await accuse('ch1-accuse');
  await page.waitForSelector('[data-action="next-chapter"]');
  await shot('ch1-end');
  let s1 = await state();
  say('CH1 done: evidence=' + s1.evidence.length + ' misjudge=' + s1.counters.misjudge + ' trust=' + s1.counters.trust + ' suspicion=' + s1.counters.suspicion + ' ded=' + JSON.stringify(s1.deductions) + ' ms=' + (Date.now() - t) + ' clicks=' + (clicks - clicksAt));
  say('CH1 flags: ' + JSON.stringify(s1.flags));
  await tap('[data-action="next-chapter"]', '进入第二章');
  await page.waitForSelector('[data-action="enter"]');
  await tap('[data-action="enter"]', '进入二章现场');

  // ================= 第二章 =================
  clicksAt = clicks; t = Date.now();
  await page.waitForSelector('[data-hotspot="C2.H1"]');
  await visitAll('ch2');
  // H5 信托抉择、H6 冻结抉择、H11 等已在热点里弹选择，但脚本只处理了 rec；检查 flags
  let s2a = await state();
  say('CH2 choices after hotspots: ' + JSON.stringify({ trustHidden: s2a.flags.trustHidden, trustPublic: s2a.flags.trustPublic, freeze: s2a.flags.freezeYes || s2a.flags.freezeNo, zhaoAlly: s2a.flags.zhaoAlly }));
  await ask('he', 'q2_he_4', 'ch2-he4');       // heCaught
  await ask('shuang', 'q2_shuang_1', 'ch2-shuang1'); // E_BOARD
  await ask('shuang', 'q2_shuang_4', 'ch2-rumor');   // rumor choice
  await ask('gu', 'q2_gu_3', 'ch2-gu3');       // guAlibi2
  await ask('xing', 'q2_xing_2', 'ch2-xing2');
  await confront('he', '通话记录', 'ch2-confront');
  await synth('E_ECHO', 'E_WATCH', 'ch2-ded2');
  await synth('E_BOARD', 'E_WILL', 'ch2-ded6-try');
  await tap('[data-action="advance"]', '指认');
  await accuse('ch2-accuse');
  await page.waitForSelector('[data-action="next-chapter"]');
  await shot('ch2-end');
  let s2 = await state();
  say('CH2 done: evidence=' + s2.evidence.length + ' misjudge=' + s2.counters.misjudge + ' trust=' + s2.counters.trust + ' suspicion=' + s2.counters.suspicion + ' ded=' + JSON.stringify(s2.deductions) + ' ms=' + (Date.now() - t) + ' clicks=' + (clicks - clicksAt));
  say('CH2 flags: ' + JSON.stringify(s2.flags));
  await tap('[data-action="next-chapter"]', '进入第三章');
  await page.waitForSelector('[data-action="enter"]');
  await tap('[data-action="enter"]', '进入三章现场');

  // ================= 第三章 =================
  clicksAt = clicks; t = Date.now();
  await page.waitForSelector('[data-hotspot="C3.H1"]');
  await visitAll('ch3');
  await ask('zhao', 'q3_zhao_2', 'ch3-zhao2');   // E_WHO + zhaoSawXing
  await ask('xing', 'q3_xing_1', 'ch3-xing1');   // xingClaimsOffice
  await ask('xing', 'q3_xing_3', 'ch3-xing3');   // xingDeniedCellar
  await ask('yao', 'q3_yao_1', 'ch3-yao1');      // yaoVoiceAdmitted
  await ask('yao', 'q3_yao_3', 'ch3-yao3');      // yaoAccuse → 隐瞒
  await confront('xing', '沈昭目击', 'ch3-confront');
  await synth('E_REGEn', 'E_MAINT', 'ch3-ded3');
  await tap('[data-action="advance"]', '指认');
  await accuse('ch3-accuse');
  await page.waitForSelector('[data-action="next-chapter"]');
  await shot('ch3-end');
  let s3 = await state();
  say('CH3 done: evidence=' + s3.evidence.length + ' misjudge=' + s3.counters.misjudge + ' trust=' + s3.counters.trust + ' suspicion=' + s3.counters.suspicion + ' ded=' + JSON.stringify(s3.deductions) + ' ms=' + (Date.now() - t) + ' clicks=' + (clicks - clicksAt));
  say('CH3 flags: ' + JSON.stringify(s3.flags));
  await tap('[data-action="next-chapter"]', '进入第四章');
  await page.waitForSelector('[data-action="enter"]');
  await tap('[data-action="enter"]', '进入四章现场');

  // ================= 第四章 =================
  clicksAt = clicks; t = Date.now();
  await page.waitForSelector('[data-hotspot="C4.H1"]');
  await visitAll('ch4');
  await ask('yao', 'q4_yao_2', 'ch4-yao2');   // pause choice → 承认
  await ask('yao', 'q4_yao_3', 'ch4-yao3');   // birth choice
  await ask('gu', 'q4_gu_1', 'ch4-gu1');      // E_BIRTH
  await ask('he', 'q4_he_2', 'ch4-he2');      // shuangAccounts → 还给砚霜
  await ask('chen', 'q4_chen_1', 'ch4-chen1');// E_CHEN
  await synth('E_ORIGIN06', 'E_DELETE', 'ch4-ded4');
  await synth('E_BIRTH', 'E_SWITCH', 'ch4-ded5');
  await synth('E_BOARD', 'E_WILLPAGE', 'ch4-ded6');
  await gate('C', 'A');
  await page.waitForSelector('[data-action="next-chapter"]');
  await shot('ch4-end');
  let s4 = await state();
  say('CH4 done: evidence=' + s4.evidence.length + ' misjudge=' + s4.counters.misjudge + ' trust=' + s4.counters.trust + ' suspicion=' + s4.counters.suspicion + ' ded=' + JSON.stringify(s4.deductions) + ' ms=' + (Date.now() - t) + ' clicks=' + (clicks - clicksAt));
  say('CH4 flags: ' + JSON.stringify(s4.flags));
  await tap('[data-action="next-chapter"]', '进入终章');
  await page.waitForSelector('[data-action="enter"]');
  await tap('[data-action="enter"]', '进入终章现场');

  // ================= 终章 =================
  clicksAt = clicks; t = Date.now();
  await page.waitForSelector('[data-hotspot="C5.H1"]');
  await visitAll('ch5');
  await ask('yao', 'q5_yao_1', 'ch5-yao1');
  await ask('yao', 'q5_yao_3', 'ch5-yao3');
  await ask('chen', 'q5_chen_2', 'ch5-chen2');  // E_KEY
  await ask('shuang', 'q5_shuang_1', 'ch5-shuang1'); // E_VOTE
  await ask('gu', 'q5_gu_2', 'ch5-gu2');
  await shot('ch5-scene');
  // 终章：闸门 → 第四案三格 → 五选一
  await tap('[data-action="advance"]', '推进');
  await page.waitForSelector('[data-gate]');
  await shot('ch5-gate');
  await tap('[data-gate="B"]', '故意选错 B');
  await page.waitForTimeout(200);
  const gfb = await page.evaluate(() => { const f = document.querySelector('.feedback'); return f ? f.textContent.trim() : ''; });
  say('    CH5 gate wrong feedback="' + gfb + '"');
  await tap('[data-gate="C"]', '选 C');
  await page.waitForSelector('[data-accuse]', { timeout: 8000 });
  await shot('ch5-accuse');
  await accuse('ch5-accuse');
  await page.waitForSelector('[data-final]');
  await shot('ch5-final');
  const finals = await page.evaluate(() => Array.from(document.querySelectorAll('[data-final]')).map(b => b.getAttribute('data-final') + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)));
  const variant = await page.evaluate(() => document.querySelector('.modal-kicker').textContent);
  say('FINAL options: ' + JSON.stringify(finals) + ' variantLine=' + variant);
  await width('ch5-final');
  await nimble('ch5-final');
  let s5 = await state();
  say('CH5 pre-final: evidence=' + s5.evidence.length + ' ded=' + JSON.stringify(s5.deductions) + ' misjudge=' + s5.counters.misjudge + ' suspicion=' + s5.counters.suspicion + ' trust=' + s5.counters.trust);
  // 走 E（隐藏结局）
  await tap('[data-final="E"]', '最终选 E');
  await page.waitForSelector('[data-action="restart"]');
  await shot('ch5-ending');
  const endTxt = await page.evaluate(() => ({ title: document.querySelector('.end-title').textContent, kicker: document.querySelector('.end-kicker').textContent, small: Array.from(document.querySelectorAll('.end-small')).map(e => e.textContent.trim()) }));
  say('ENDING E: ' + JSON.stringify(endTxt));
  say('CH5 done: ms=' + (Date.now() - t) + ' clicks=' + (clicks - clicksAt));
  await width('ch5-ending');
  const finalState = await state();
  say('FINAL STATE: ' + JSON.stringify({ ev: finalState.evidence.length, ded: finalState.deductions, misjudge: finalState.counters.misjudge, suspicion: finalState.counters.suspicion, trust: finalState.counters.trust, final: finalState.flags.finalChoice }));
  say('TOTAL clicks=' + clicks + ' total ms=' + (Date.now() - chapterStart));
  say('ERRORS ' + (errors.length ? errors.join(' | ') : 'none'));
  say('BADHTTP ' + (bad.length ? bad.join(' | ') : 'none'));
  fs.writeFileSync(OUT + '/play.log', log.join('\n'));
  await browser.close();
})().catch(e => { console.error('FAIL', e.stack || e.message); fs.writeFileSync(OUT + '/play.log', log.join('\n') + '\nFAIL ' + (e.stack || e.message)); process.exit(1); });
