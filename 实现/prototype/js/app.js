(function () {
  "use strict";

  var D = window.GAME_DATA;
  var LS_KEY = "jingyuan_proto_v1";
  var S = null;
  var personState = { id: null, answer: null };
  var activePull = null;
  var gateFeedback = "";
  var gatePicked = "";
  var accuse = { step: 0, picked: -1, feedback: "" };
  var fileSel = [];
  var lastEvidence = null;
  var fileMsg = "";
  var toastTimer = null;
  var audioOn = false;
  var audioCtx = null;
  var audioNodes = [];
  var clockTimer = null;

  var $ = function (id) { return document.getElementById(id); };
  var screen = $("screen");
  var hud = $("hud");
  var nav = $("nav");
  var drawer = $("drawer");
  var drawerContent = $("drawer-content");
  var modal = $("modal");
  var modalContent = $("modal-content");
  var toastEl = $("toast");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function defaultState() {
    return {
      v: 1,
      chapter: 0,
      scene: "A",
      phase: "chapter",
      evidence: [],
      deductions: [],
      flags: {
        introWu: false, introChen: false, introYao: false,
        introDone: false,
        speakerChosen: false, speakerOff: false,
        recToYao: false, recToXing: false, recToSelf: false,
        coveredYao: false,
        guAlly: false,
        yaoAlibi: false,
        confrontedYao: false,
        bonusAsk: false
      },
      counters: { asks: 0, pulls: 0, misjudge: 0, suspicion: 0, trust: 0 },
      seen: { hotspots: [], questions: [], pulls: [] },
      hints: 4,
      hintId: ""
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      var x = JSON.parse(raw);
      if (!x || x.v !== 1 || typeof x.chapter !== "number") return null;
      if (x.chapter < 0) return null;
      var exists = false;
      for (var i = 0; i < D.CHAPTERS.length; i++) if (D.CHAPTERS[i].id === x.chapter) exists = true;
      if (!exists) return null;
      return x;
    } catch (e) { return null; }
  }

  function clearToast() {
    clearTimeout(toastTimer);
    if (toastEl) {
      toastEl.className = "toast";
      toastEl.style.opacity = "0";
      toastEl.style.display = "none";
    }
  }

  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) {}
  }

  function chapterData(id) {
    return D.CHAPTERS[id == null ? S.chapter : id];
  }

  function has(id) { return S.evidence.indexOf(id) >= 0; }

  function addEvidence(ids) {
    if (!ids || !ids.length) return;
    var added = [];
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      if (!D.EVIDENCE[id]) continue;
      if (S.evidence.indexOf(id) < 0) {
        S.evidence.push(id);
        added.push(D.EVIDENCE[id].name);
      }
    }
    if (added.length) {
      save();
      toast("已收入卷宗：" + added.join("、"));
    }
  }

  function allHotspots() {
    var c = chapterData();
    var out = [];
    ["A", "B"].forEach(function (k) {
      if (c.scenes[k]) out = out.concat(c.scenes[k].hotspots);
    });
    return out;
  }

  function allVisited() {
    var list = allHotspots();
    for (var i = 0; i < list.length; i++) {
      if (S.seen.hotspots.indexOf(list[i].id) < 0) return false;
    }
    return true;
  }

  function visitedCount() {
    var list = allHotspots();
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      if (S.seen.hotspots.indexOf(list[i].id) >= 0) n++;
    }
    return n;
  }

  function findHotspot(id) {
    var list = allHotspots();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function toast(msg) {
    if (!toastEl) return;
    if (document.body.classList.contains("modal-open")) return;
    toastEl.textContent = msg;
    toastEl.style.display = "block";
    toastEl.style.opacity = "1";
    toastEl.className = "toast is-on";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.className = "toast";
      toastEl.style.opacity = "0";
      toastEl.style.display = "none";
    }, 2200);
  }

  function showChrome(on) {
    hud.classList.toggle("is-hidden", !on);
    nav.classList.toggle("is-hidden", !on);
  }

  function updateHud() {
    var c = chapterData();
    $("hud-chapter").textContent = c.title;
    $("hud-place").textContent = c.date;
    var power = (S.flags.recToYao ? 1 : 0) + (S.flags.zhaoAlly ? 1 : 0) +
      (S.flags.trustHidden ? 1 : 0) + (S.flags.shuangAlly ? 1 : 0) + (S.flags.finalAlly ? 1 : 0);
    $("hud-stats").innerHTML =
      '<span>证据 <b>' + S.evidence.length + "</b> · 推论 <b>" + S.deductions.length + "</b>" +
      " · 询问余 <b>" + Math.max(0, c.askMax - S.counters.asks) + "/" + c.askMax + "</b>" +
      " · 调取余 <b>" + Math.max(0, c.pullMax - S.counters.pulls) + "/" + c.pullMax + "</b></span>" +
      '<span>信任 <b>' + S.counters.trust + "</b> · 怀疑 <b>" + S.counters.suspicion + "</b>" +
      " · 权力 <b>" + power + "</b></span>";
  }

  function setNav(name) {
    var btns = nav.querySelectorAll("[data-nav]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("is-active", btns[i].getAttribute("data-nav") === name);
    }
  }

  function renderStart() {
    clearToast();
    showChrome(false);
    closeDrawer(true);
    closeModal(true);
    var saved = loadState();
    var resumeLabel = saved ? ("继续 · " + D.CHAPTERS[saved.chapter].title) : "";
    var action = saved
      ? '<button class="btn btn-primary" type="button" data-action="resume">' + esc(resumeLabel) + "</button>"
      : '<button class="btn btn-primary" type="button" data-action="new">进入序章</button>';
    var reset = saved
      ? '<button class="btn btn-ghost btn-small" type="button" data-action="new">重新开始</button>'
      : "";
    screen.innerHTML =
      '<section class="start" style="background-image:url(\'' + D.IMG.start + '\')">' +
        '<div class="start-kicker">AI 家族悬疑 · 剧本杀 · 2026</div>' +
        '<h1 class="start-title">静园回声</h1>' +
        '<p class="start-sub">我爸的 AI 在判人，我妈的 AI 在听。<br>七天内死了三个人。你回来得正是时候。</p>' +
        '<div class="start-actions">' + action + reset + '</div>' +
      "</section>";
    screen.scrollTop = 0;
  }

  function doNewGame() {
    S = defaultState();
    save();
    startChapter(0, true);
  }

  function newGame() {
    if (loadState()) {
      openModal(
        '<button class="modal-close" type="button" data-action="close-modal">×</button>' +
        '<div class="modal-head"><div class="modal-kicker">RESET</div><h2 class="modal-title">重新开始？</h2>' +
        '<p class="modal-sub">这会清空本周目的证据、选择与误判。确定要从序章再来一遍吗？</p></div>' +
        '<button class="btn btn-danger" type="button" data-action="confirm-new">清空并重新开始</button>' +
        '<button class="btn btn-ghost btn-small" type="button" data-action="close-modal">先不</button>'
      );
      return;
    }
    doNewGame();
  }

  function resumeGame() {
    var x = loadState();
    if (!x) { newGame(); return; }
    S = x;
    if (S.phase === "ending") {
      if (S.chapter === 0) renderPrologueEnd();
      else if (S.chapter === 1) renderCh1End();
      else if (S.chapter === 5 && S.flags.finalChoice) renderEnding(S.flags.finalChoice);
      else if (S.chapter === 5 && S.flags.accuseDone5) openFinal();
      else renderChapterEnd();
      return;
    }
    S.phase = "chapter";
    save();
    renderChapterCard();
  }

  function startChapter(index, resetCounters) {
    S.chapter = index;
    var c = chapterData(index);
    S.scene = (c && c.startScene) || "A";
    S.phase = "chapter";
    if (resetCounters) {
      S.counters.asks = 0;
      S.counters.pulls = 0;
    }
    S.hintId = "";
    save();
    renderChapterCard();
  }

  function renderChapterCard() {
    clearToast();
    showChrome(false);
    closeDrawer(true);
    closeModal(true);
    var c = chapterData();
    screen.innerHTML =
      '<section class="chapter-card" style="background-image:url(\'' + c.bg + '\')">' +
        '<div class="chapter-kicker">CHAPTER ' + c.num + "</div>" +
        '<div class="chapter-num">' + esc(c.date) + "</div>" +
        '<h1 class="chapter-title">' + esc(c.title) + "</h1>" +
        '<div class="chapter-meta">' + esc(c.place) + "</div>" +
        '<p class="chapter-quote">' + esc(c.quote) + "</p>" +
        '<button class="btn btn-primary" type="button" data-action="enter">进入</button>' +
        '<p class="chapter-hint">把手机竖着拿，找一个安静的地方。</p>' +
      "</section>";
    screen.scrollTop = 0;
  }

  function enterScene() {
    S.phase = "scene";
    save();
    renderScene();
  }

  function renderScene() {
    var c = chapterData();
    var scene = c.scenes[S.scene];
    if (!scene) { S.scene = "A"; scene = c.scenes.A; }
    showChrome(true);
    updateHud();
    setNav("scene");
    var locs = "";
    if (c.scenes.A && c.scenes.B) {
      locs = '<div class="location-switch">' +
        '<button class="loc-btn ' + (S.scene === "A" ? "is-active" : "") + '" type="button" data-loc="A">' + esc(c.scenes.A.name) + "</button>" +
        '<button class="loc-btn ' + (S.scene === "B" ? "is-active" : "") + '" type="button" data-loc="B">' + esc(c.scenes.B.name) + "</button>" +
        "</div>";
    }
    var spots = scene.hotspots.map(function (h) {
      var seen = S.seen.hotspots.indexOf(h.id) >= 0;
      var hint = S.hintId === h.id ? " is-hint" : "";
      var hy = Math.min(0.70, Math.max(0.08, h.y));
      return '<button class="hotspot' + (seen ? " is-visited" : "") + hint + '" type="button" ' +
        'data-hotspot="' + h.id + '" style="left:' + (h.x * 100) + '%;top:' + (hy * 100) + '%;" ' +
        'aria-label="' + esc(h.label) + '"><span class="sr-only">' + esc(h.label) + "</span></button>";
    }).join("");
    var total = allHotspots().length;
    var remaining = Math.max(0, total - visitedCount());
    var actionLabel;
    if (remaining > 0) {
      if (c.id === 0) actionLabel = "看完 " + total + " 处可收束";
      else if (c.id === 4) actionLabel = "看完 " + total + " 处可闸门";
      else if (c.id === 5) actionLabel = "看完 " + total + " 处可推进";
      else actionLabel = "看完 " + total + " 处可指认";
    } else {
      actionLabel = c.id === 0 ? "收束" : (c.id === 4 ? "闸门" : (c.id === 5 ? "推进" : "指认"));
    }
    var action = '<button class="chapter-action' + (remaining > 0 ? " is-pending" : "") + '" type="button" data-action="advance">' + actionLabel + "</button>";
    var hint = '<button class="hint-btn" type="button" data-action="hint"' + (S.hints <= 0 ? " disabled" : "") + '>提示 ×<b>' + S.hints + "</b></button>";
    screen.innerHTML =
      '<section class="scene-view ' + (scene.cls || "") + '" data-scene="' + S.scene + '">' +
        '<div class="scene-bg" style="background-image:url(\'' + scene.img + '\')"></div>' +
        '<div class="scene-vignette"></div><div class="scene-grain"></div>' +
        (scene.extra || "") + locs + spots +
        '<div class="scene-caption"><p>' + esc(scene.caption) + '</p><span>' + esc(c.date) + "</span></div>" +
        hint + action +
      "</section>";
    screen.scrollTop = 0;
  }

  function useHint() {
    if (S.hints <= 0) { toast("“为什么”已经用完了。"); return; }
    var c = chapterData();
    var scene = c.scenes[S.scene];
    var next = null;
    for (var i = 0; i < scene.hotspots.length; i++) {
      if (S.seen.hotspots.indexOf(scene.hotspots[i].id) < 0) { next = scene.hotspots[i]; break; }
    }
    if (!next) {
      for (var k in c.scenes) {
        if (!c.scenes.hasOwnProperty(k)) continue;
        for (var j = 0; j < c.scenes[k].hotspots.length; j++) {
          if (S.seen.hotspots.indexOf(c.scenes[k].hotspots[j].id) < 0) {
            toast("这个房间看完了。去另一个房间。");
            return;
          }
        }
      }
      toast("现场看完了。去问问人，或调日志。");
      return;
    }
    S.hints--;
    S.hintId = next.id;
    save();
    renderScene();
    toast("有一处光，比别处亮一点。");
    setTimeout(function () {
      if (!S) return;
      S.hintId = "";
      save();
      if (S.phase === "scene") renderScene();
    }, 4200);
  }

  function visitHotspot(id) {
    var h = findHotspot(id);
    if (!h) return;
    if (S.seen.hotspots.indexOf(id) < 0) S.seen.hotspots.push(id);
    S.hintId = "";
    addEvidence(h.gives || []);
    save();
    renderScene();
    openDrawer(hotspotHtml(h));
  }

  function hotspotHtml(h) {
    var ev = (h.gives || []).map(function (id) {
      var e = D.EVIDENCE[id];
      return e ? '<div class="quote">' + esc(e.name) + " · " + esc(e.tag) + "</div>" : "";
    }).join("");
    var actions = '<button class="btn btn-primary" type="button" data-action="close-drawer">收进卷宗</button>';
    if (h.choice) {
      actions = '<button class="btn btn-primary" type="button" data-action="hotspot-choice" data-choice="' + h.choice + '">继续</button>';
    }
    return '<h3>' + esc(h.label) + "</h3>" +
      h.text.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
      ev + '<div class="drawer-actions">' + actions + "</div>";
  }

  function openDrawer(html) {
    drawerContent.innerHTML = html;
    drawer.classList.remove("is-hidden");
    requestAnimationFrame(function () { drawer.classList.add("is-open"); });
  }

  function closeDrawer(immediate) {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    if (immediate) {
      drawer.classList.add("is-hidden");
    } else {
      setTimeout(function () { drawer.classList.add("is-hidden"); }, 240);
    }
  }

  function openModal(html, keepScroll) {
    clearToast();
    var top = modal.scrollTop;
    modalContent.innerHTML = html;
    modal.classList.remove("is-hidden");
    document.body.classList.add("modal-open");
    modal.scrollTop = keepScroll ? top : 0;
  }

  function closeModal(immediate) {
    if (!modal) return;
    modal.classList.add("is-hidden");
    document.body.classList.remove("modal-open");
    if (immediate) modalContent.innerHTML = "";
  }

  function openIntro() {
    openChoice("intro");
  }

  function openChoice(key) {
    var c = chapterData();
    var data;
    if (key === "intro") {
      data = c.intro;
    } else {
      data = choices()[key];
    }
    if (!data) return;
    var required = key === "intro";
    var opts = data.options.map(function (o, i) {
      return '<button class="opt" type="button" data-choice="' + key + '" data-opt="' + i + '">' +
        '<b>' + esc(o.label) + '</b><br><span class="small">' + esc(o.desc || '') + '</span></button>';
    }).join("");
    var close = required ? "" : '<button class="modal-close" type="button" data-action="close-modal">×</button>';
    openModal(
      '<div class="modal-head">' + close +
        '<div class="modal-kicker">DECISION</div>' +
        '<h2 class="modal-title">' + esc(data.title) + "</h2>" +
        '<p class="modal-sub">' + esc(data.sub) + "</p>" +
      "</div>" + opts +
      '<p class="modal-foot">点一项继续。选择会写入存档。</p>'
    );
  }

  function choices() {
    return {
      rec: {
        title: "病历给谁",
        sub: "这是顾湘从父亲书房拿走的。它上面有签名，也有她的手印。",
        options: [
          { label: "给长姐", desc: "她需要它。她也会记住你给了她。", flag: "recToYao", trust: 1 },
          { label: "给大哥", desc: "他会把它压下来，也会记住你识相。", flag: "recToXing" },
          { label: "自己留下", desc: "谁也不给。你还没想好站哪边。", flag: "recToSelf" }
        ]
      },
      shoe: {
        title: "她的鞋是干的",
        sub: "外面下了一夜雨。她从西厢走过来，鞋面是干的，鞋跟没有泥。",
        options: [
          { label: "替她隐瞒", desc: "不在这里说破。她会在别的地方还你。", flag: "coveredYao", trust: 1 },
          { label: "当众说破", desc: "让所有人听见。她会记住，但不是感激。", flag: "exposedYao", trust: -1 }
        ]
      },
      gu: {
        title: "顾湘偷了病历",
        sub: "她承认了。她看着你，像在看一个会不会告密的人。",
        options: [
          { label: "帮她隐瞒", desc: "把病历收好。她欠你一次。", flag: "guAlly" },
          { label: "不帮", desc: "你不想在第一天就欠任何人。", flag: "guCold" }
        ]
      },
      trust: {
        title: "信托原件怎么处理",
        sub: "它能把二房从受益名单里除名，也能把你自己写进去。",
        options: [
          { label: "当众公开", desc: "让三房都看见。二房会立刻翻脸。", flag: "trustPublic" },
          { label: "先压下来", desc: "留在手里。你还没想好给谁。", flag: "trustHidden", trust: 1 },
          { label: "只给砚霜", desc: "让监察人先看。她会记住这次。", flag: "trustToShuang", flags: ["shuangAlly"] }
        ]
      },
      freeze: {
        title: "冻结知远的股份",
        sub: "第 7 条一旦启动，沈昭会在一夜之间失去继承资格。",
        options: [
          { label: "支持冻结", desc: "先把局面稳住。沈昭会恨你。", flag: "freezeYes" },
          { label: "反对冻结", desc: "让沈昭保留资格。二房会记你一笔。", flag: "freezeNo", flags: ["zhaoAlly"] }
        ]
      },
      rumor: {
        title: "父亲装病的传言",
        sub: "这句话只有几个人听过。你可以让它停在这里。",
        options: [
          { label: "告诉长姐", desc: "她会去查。也会知道你站在哪边。", flag: "rumorTold", trust: 1 },
          { label: "压下来", desc: "不让它进会议室。", flag: "rumorHidden" }
        ]
      },
      recording: {
        title: "沈昭的录音怎么用",
        sub: "它能让二十年前的老厂案翻过来，也能让沈昭再也回不了这个家。",
        options: [
          { label: "当众公开", desc: "让所有人听见。没有退路。", flag: "recordingPublic" },
          { label: "先藏起来", desc: "等一个更合适的时刻。", flag: "recordingHidden", flags: ["zhaoAlly"] }
        ]
      },
      zhao: {
        title: "支持沈昭吗",
        sub: "她被第 7 条冻住了。你手里的一票，可能是她唯一的一票。",
        options: [
          { label: "支持她", desc: "让她坐到桌子边。", flag: "zhaoAlly" },
          { label: "不支持", desc: "今晚不站队。", flag: "zhaoCold" }
        ]
      },
      yaoAccuse: {
        title: "指认长姐吗",
        sub: "你可以现在说破，也可以把这张牌留到终章。",
        options: [
          { label: "当众指认", desc: "她会记住。信任 -1。", flag: "yaoAccused", trust: -1 },
          { label: "替她隐瞒", desc: "不在今晚说。信任 +1。", flag: "yaoShielded", trust: 1 }
        ]
      },
      pause: {
        title: "承认那晚按了暂停",
        sub: "那年你十四岁。你按了暂停，说了狠话。",
        options: [
          { label: "承认", desc: "把这句话说出口。信任 +1。", flag: "pauseAdmitted", trust: 1 },
          { label: "否认", desc: "继续把它埋着。信任 -1。", flag: "pauseDenied", trust: -1 }
        ]
      },
      shuangAccounts: {
        title: "那十七条假材料",
        sub: "它们能救砚霜，也能把二房逼到墙角。",
        options: [
          { label: "还给砚霜", desc: "让她自己决定怎么用。", flag: "shuangAlly" },
          { label: "当众公开", desc: "让二房无路可退。", flag: "shuangHostile" },
          { label: "换一份假材料", desc: "把水搅浑。", flag: "fakeSwap" }
        ]
      },
      birth: {
        title: "告诉长姐身世吗",
        sub: "她不是沈家血脉。这件事会改变她怎么看你。",
        options: [
          { label: "告诉她", desc: "她有权知道。信任 +1。", flag: "yaoKnowsBirth", trust: 1 },
          { label: "隐瞒", desc: "今晚不说。", flag: "yaoBirthHidden" }
        ]
      }
    };
  }

  function applyChoice(key, idx) {
    var data = key === "intro" ? chapterData().intro : choices()[key];
    if (!data || !data.options[idx]) return;
    var o = data.options[idx];
    if (o.flag) S.flags[o.flag] = true;
    if (o.flags && o.flags.length) {
      for (var fi = 0; fi < o.flags.length; fi++) S.flags[o.flags[fi]] = true;
    }
    if (typeof o.trust === "number") S.counters.trust = clamp(S.counters.trust + o.trust, 0, 3);
    if (key === "intro") {
      S.flags.introDone = true;
      save();
      closeModal(true);
      renderScene();
      toast("你走向了" + o.label + "。有些事从这一刻开始算。");
      return;
    }
    save();
    closeModal(true);
    if (S.phase === "scene") renderScene();
    toast("这个选择会被记住。");
  }

  function openPerson(id) {
    var c = chapterData();
    if (c.characters.indexOf(id) < 0) { toast("今晚他不在这里。"); return; }
    personState = { id: id, answer: null };
    renderPerson();
  }

  function renderPerson() {
    var id = personState.id;
    var p = D.CHARACTERS[id];
    var c = chapterData();
    var qs = (D.QUESTIONS[c.id] && D.QUESTIONS[c.id][id]) || [];
    var left = c.askMax - S.counters.asks;
    var qHtml = qs.map(function (q, i) {
      var seen = S.seen.questions.indexOf(q.id) >= 0;
      var dis = (!seen && left <= 0) ? " disabled" : "";
      return '<button class="q-item' + (seen ? " is-seen" : "") + '" type="button" data-person-q="' + q.id + '"' + dis + ">" +
        "<span>" + esc(q.text) + "</span><span class=\"q-mark\">" + (seen ? "已问" : "问") + "</span></button>";
    }).join("");
    var answer = "";
    if (personState.answer) {
      var q = personState.answer;
      answer = '<div class="q-answer">' + q.answer.map(function (a) { return "<p>" + esc(a) + "</p>"; }).join("") + "</div>";
      if (q.gives && q.gives.length) {
        var names = q.gives.map(function (g) { return D.EVIDENCE[g] ? D.EVIDENCE[g].name : g; }).join("、");
        answer += '<p class="quota">已收入卷宗：<b>' + esc(names) + "</b></p>";
      }
      if (q.choice) {
        answer += '<button class="btn btn-primary btn-small" type="button" data-choice="' + q.choice + '">必须做个决定</button>';
      }
    }
    var confront = "";
    var cf = c.confront;
    var cfDone = cf ? !!S.flags["confronted_" + c.id] : false;
    if (cf && id === cf.target) {
      var req = cf.requires || {};
      var reqOk = true;
      (req.evidence || []).forEach(function (eid) { if (!has(eid)) reqOk = false; });
      (req.flags || []).forEach(function (fid) { if (!S.flags[fid]) reqOk = false; });
      if (!cfDone && reqOk) {
        confront = '<button class="btn btn-small" type="button" data-confront="1">' + esc(cf.button || "对质") + "</button>";
      }
      if (cfDone) {
        confront = '<div class="q-answer">' + (cf.text || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div>";
        var cg = (cf.gives || []).map(function (g) { return D.EVIDENCE[g] ? D.EVIDENCE[g].name : g; }).join("、");
        if (cg) confront += '<p class="quota">已收入卷宗：<b>' + esc(cg) + "</b></p>";
      }
    }
    if (!cf && id === "yao" && has("E_SERVICE") && S.flags.yaoAlibi && !S.flags.confrontedYao) {
      confront = '<button class="btn btn-small" type="button" data-confront="1">拿排班表问她</button>';
    }
    if (!cf && id === "yao" && S.flags.confrontedYao) {
      confront = '<div class="q-answer"><p>“你查。”</p><p>她只说了这两个字。没有再看你。</p></div>' +
        '<p class="quota">已收入卷宗：<b>第一次停顿</b></p>';
    }
    var photo = p.img
      ? '<img src="' + p.img + '" alt="' + esc(p.name) + '">'
      : '<span class="person-glyph">' + esc(p.glyph || p.name.charAt(0)) + "</span>";
    openModal(
      '<div class="person">' +
        '<button class="modal-close" type="button" data-action="close-modal">×</button>' +
        '<div class="person-photo' + (p.silhouette ? " is-silhouette" : "") + '">' + photo + '</div>' +
        '<h2 class="person-name">' + esc(p.name) + "</h2>" +
        '<div class="person-role">' + esc(p.role) + "</div>" +
        '<p class="person-line">' + esc(p.line) + "</p>" +
        answer + confront +
        '<div class="q-list">' + (qHtml || '<p class="quota">他不想说。</p>') + "</div>" +
        '<p class="quota">本轮询问剩余 <b>' + Math.max(0, left) + "</b> 次</p>" +
      "</div>"
    );
  }

  function askQuestion(qid) {
    var id = personState.id;
    var qs = (D.QUESTIONS[S.chapter] && D.QUESTIONS[S.chapter][id]) || [];
    var q = null;
    for (var i = 0; i < qs.length; i++) if (qs[i].id === qid) q = qs[i];
    if (!q) return;
    if (S.seen.questions.indexOf(qid) >= 0) {
      personState.answer = q;
      renderPerson();
      return;
    }
    var c = chapterData();
    if (S.counters.asks >= c.askMax) {
      toast("今晚问得够多了。");
      return;
    }
    S.counters.asks++;
    S.seen.questions.push(qid);
    if (q.gives) addEvidence(q.gives);
    if (q.flag) S.flags[q.flag] = true;
    personState.answer = q;
    save();
    renderPerson();
  }

  function confrontPerson() {
    var c = chapterData();
    if (!c.confront) { confrontYao(); return; }
    S.flags["confronted_" + c.id] = true;
    if (c.confront.gives) addEvidence(c.confront.gives);
    save();
    renderPerson();
    toast("他/她没有立刻回答。");
  }

  function confrontYao() {
    S.flags.confrontedYao = true;
    addEvidence(["E_CONFRONT"]);
    save();
    renderPerson();
    toast("她第一次停顿。");
  }

  function openTerminal() {
    activePull = null;
    renderTerminal();
  }

  function renderTerminal() {
    var c = chapterData();
    var pulls = D.PULLS[c.id] || [];
    var left = c.pullMax - S.counters.pulls;
    var lines = '<div class="terminal-lines"><span class="dim">衡 · 静园历史库</span><br><span class="dim">&gt; 等待命令</span><span class="cursor"></span></div>';
    if (activePull) {
      var gained = (activePull.gives || []).map(function (g) {
        return D.EVIDENCE[g] ? D.EVIDENCE[g].name : g;
      }).join("、");
      lines = '<div class="terminal-lines">' +
        '<div class="dim">&gt; ' + esc(activePull.cmd) + "</div>" +
        activePull.lines.map(function (l) { return "<div>" + esc(l) + "</div>"; }).join("") +
        (gained ? '<div class="dim">已写入卷宗：' + esc(gained) + "</div>" : "") +
        '<span class="cursor"></span></div>';
    }
    var cmds = pulls.map(function (p) {
      var done = S.seen.pulls.indexOf(p.id) >= 0;
      var dis = (!done && left <= 0) ? " disabled" : "";
      return '<button class="cmd-item' + (done ? " is-done" : "") + '" type="button" data-pull="' + p.id + '"' + dis + ">" +
        "<span>" + esc(p.cmd) + "</span><b>" + (done ? "已调取" : "调取") + "</b></button>";
    }).join("");
    openModal(
      '<button class="modal-close" type="button" data-action="close-modal">×</button>' +
      '<div class="modal-head">' +
        '<div class="modal-kicker">HENG / 历史库</div>' +
        '<h2 class="modal-title">你信机器，还是信人？</h2>' +
        '<p class="modal-sub">调取会留下记录。每调一次，被怀疑度 +1。</p>' +
      "</div>" +
      '<div class="terminal">' +
        '<div class="terminal-top"><span>HENG v3.2</span><span>21:43:01</span></div>' +
        lines +
      "</div>" +
      '<div class="cmd-list">' + cmds + "</div>" +
      '<p class="quota">本轮调取剩余 <b>' + Math.max(0, left) + "</b> 次</p>"
    );
  }

  function executePull(id) {
    var c = chapterData();
    var pulls = D.PULLS[c.id] || [];
    var p = null;
    for (var i = 0; i < pulls.length; i++) if (pulls[i].id === id) p = pulls[i];
    if (!p) return;
    if (S.seen.pulls.indexOf(id) >= 0) {
      activePull = p;
      renderTerminal();
      return;
    }
    if (S.counters.pulls >= c.pullMax) {
      toast("今晚调得够多了。");
      return;
    }
    S.counters.pulls++;
    S.counters.suspicion = clamp(S.counters.suspicion + 1, 0, 5);
    S.seen.pulls.push(id);
    if (p.gives) addEvidence(p.gives);
    activePull = p;
    save();
    renderTerminal();
  }

  function openFile() {
    fileSel = [];
    lastEvidence = null;
    fileMsg = "";
    renderFile();
  }

  function renderFile() {
    var list = S.evidence.map(function (id) {
      var e = D.EVIDENCE[id];
      if (!e) return "";
      var sel = fileSel.indexOf(id) >= 0;
      var cardImg = e.img || ("./assets/images/evcards/" + id + ".webp");
      var thumb = '<img src="' + cardImg + '" alt="" loading="lazy">';
      return '<button class="ev-card' + (sel ? " is-selected" : "") + '" type="button" data-ev="' + id + '">' +
        '<span class="ev-thumb">' + thumb + "</span>" +
        '<span class="ev-meta"><span class="ev-name">' + esc(e.name) + '</span><span class="ev-tag">' + esc(e.tag) + "</span></span>" +
        "</button>";
    }).join("");
    var detail = "";
    if (lastEvidence) {
      var e = D.EVIDENCE[lastEvidence];
      detail = '<div class="q-answer"><p><b>' + esc(e.name) + "</b></p><p>" + esc(e.desc) + "</p></div>";
    }
    var ded = S.deductions.map(function (id) {
      var d = D.DEDUCTIONS[id];
      return d ? '<div class="ded-item"><h4>' + esc(d.name) + "</h4><p>" + esc(d.desc) + "</p></div>" : "";
    }).join("");
    openModal(
      '<button class="modal-close" type="button" data-action="close-modal">×</button>' +
      '<div class="modal-head">' +
        '<div class="modal-kicker">EVIDENCE / 卷宗</div>' +
        '<h2 class="modal-title">纸不会说话，但会留下边角。</h2>' +
        '<p class="modal-sub">选两张证据，看看它们能不能拼在一起。</p>' +
      "</div>" +
      '<div class="file-head"><span class="file-count">已获得 ' + S.evidence.length + " 条</span><span class=\"file-count\">已选 " + fileSel.length + " / 2</span></div>" +
      detail +
      (fileMsg ? '<div class="feedback' + (fileMsg.indexOf("成立") >= 0 ? " ok" : "") + '">' + esc(fileMsg) + "</div>" : "") +
      '<div class="evidence-grid">' + (list || '<p class="quota">卷宗还是空的。</p>') + "</div>" +
      (ded ? '<div class="ded-list"><p class="quota">已合成推论</p>' + ded + "</div>" : "") +
      '<div class="file-spacer"></div>' +
      '<div class="file-actions is-fixed">' +
        '<button class="btn btn-primary btn-small" type="button" data-action="synth"' + (fileSel.length !== 2 ? " disabled" : "") + ">合成推论</button>" +
        '<button class="btn btn-small" type="button" data-action="clear-sel"' + (fileSel.length === 0 ? " disabled" : "") + ">清空</button>" +
      "</div>",
      fileSel.length > 0 && !fileMsg
    );
  }

  function toggleEvidence(id) {
    var i = fileSel.indexOf(id);
    if (i >= 0) fileSel.splice(i, 1);
    else if (fileSel.length < 2) fileSel.push(id);
    else { fileMsg = "最多同时拿两张。"; renderFile(); return; }
    fileMsg = "";
    lastEvidence = id;
    renderFile();
  }

  function synthesize() {
    if (fileSel.length !== 2) { fileMsg = "先选两张。"; renderFile(); return; }
    var found = null;
    for (var key in D.DEDUCTIONS) {
      if (!D.DEDUCTIONS.hasOwnProperty(key)) continue;
      var d = D.DEDUCTIONS[key];
      if (fileSel.indexOf(d.needs[0]) >= 0 && fileSel.indexOf(d.needs[1]) >= 0) { found = key; break; }
    }
    if (!found) {
      fileMsg = "这两张纸还拼不到一起。";
      renderFile();
      return;
    }
    if (S.deductions.indexOf(found) >= 0) {
      fileMsg = "这条推论已经在这里了。";
      renderFile();
      return;
    }
    S.deductions.push(found);
    save();
    fileSel = [];
    fileMsg = "推论成立：" + D.DEDUCTIONS[found].name;
    renderFile();
  }

  function openGate() {
    gateFeedback = "";
    gatePicked = "";
    renderGate();
  }

  function renderGate() {
    var g = chapterData().gate;
    var opts = g.options.map(function (o) {
      return '<button class="opt' + (gatePicked === o.key ? " is-picked" : "") + '" type="button" data-gate="' + o.key + '">' +
        esc(o.key) + " · " + esc(o.text) + "</button>";
    }).join("");
    openModal(
      '<button class="modal-close" type="button" data-action="close-modal">×</button>' +
      '<div class="modal-head">' +
        '<div class="modal-kicker">CHAPTER GATE</div>' +
        '<h2 class="modal-title">' + esc(g.title || (chapterData().id === 0 ? "那三分钟是什么？" : "本章闸门")) + '</h2>' +
      "</div>" +
      '<p class="accuse-q">' + esc(g.question) + "</p>" +
      opts +
      (gateFeedback ? '<div class="feedback">' + esc(gateFeedback) + "</div>" : "") +
      '<p class="quota">选错记一次误判。可以重选。</p>'
    );
  }

  function pickGate(key) {
    var g = chapterData().gate;
    var o = null;
    for (var i = 0; i < g.options.length; i++) if (g.options[i].key === key) o = g.options[i];
    if (!o) return;
    if (!o.ok) {
      if (gatePicked === key) return;
      gatePicked = key;
      gateFeedback = o.feedback;
      S.counters.misjudge++;
      save();
      renderGate();
      return;
    }
    if (chapterData().id === 0) {
      S.phase = "ending";
      save();
      closeModal(true);
      renderPrologueEnd();
      return;
    }
    if (chapterData().id === 5) {
      S.flags.gateDone5 = true;
      save();
      closeModal(true);
      openAccusation();
      return;
    }
    finishChapter();
  }

  function choiceSummary() {
    var out = [];
    if (S.flags.introYao) out.push("你先见了长姐");
    if (S.flags.introWu) out.push("你先见了吴姨");
    if (S.flags.introChen) out.push("你先见了陈迟");
    if (S.flags.recToYao) out.push("你把病历给了长姐");
    if (S.flags.recToXing) out.push("你把病历给了大哥");
    if (S.flags.recToSelf) out.push("你把病历留在了自己手里");
    if (S.flags.coveredYao) out.push("你替长姐隐瞒了鞋");
    if (S.flags.exposedYao) out.push("你当众说破了她的鞋");
    if (S.flags.guAlly) out.push("你帮顾湘隐瞒了病历");
    if (S.flags.guCold) out.push("你没有帮顾湘");
    if (S.flags.confrontedYao) out.push("你拿排班表对质了长姐");
    if (S.flags.trustPublic) out.push("你把信托原件当众公开");
    if (S.flags.trustHidden) out.push("你把信托原件压了下来");
    if (S.flags.trustToShuang) out.push("你把信托原件给了砚霜");
    if (S.flags.freezeYes) out.push("你支持冻结知远的股份");
    if (S.flags.freezeNo) out.push("你反对冻结知远的股份");
    if (S.flags.rumorTold) out.push("你把装病传言告诉了长姐");
    if (S.flags.recordingPublic) out.push("你公开了沈昭的录音");
    if (S.flags.recordingHidden) out.push("你把沈昭的录音藏了起来");
    if (S.flags.zhaoAlly) out.push("你支持了沈昭");
    if (S.flags.yaoAccused) out.push("你当众指认了长姐");
    if (S.flags.yaoShielded) out.push("你替长姐隐瞒了");
    if (S.flags.pauseAdmitted) out.push("你承认按了暂停");
    if (S.flags.pauseDenied) out.push("你否认按了暂停");
    if (S.flags.shuangAlly) out.push("你把十七条还给了砚霜");
    if (S.flags.yaoKnowsBirth) out.push("你告诉了长姐身世");
    if (S.flags.speakerChosen) out.push(S.flags.speakerOff ? "朗读时你关掉了扬声器" : "你让它把 D 级念完");
    if (!out.length) return "";
    return '<p class="end-small">你记住的：' + out.join(" · ") + "。</p>";
  }

  function renderPrologueEnd() {
    clearToast();
    showChrome(false);
    closeDrawer(true);
    closeModal(true);
    var chosen = S.flags.speakerChosen;
    var off = S.flags.speakerOff;
    screen.innerHTML =
      '<section class="end-view" style="background-image:url(\'' + D.IMG.scene0 + '\')">' +
        '<div class="end-kicker">D0 · 22:00</div>' +
        '<h1 class="end-title">朗读开始</h1>' +
        '<div class="end-text">' +
          "<p>父亲的声音从书房里出来。不是录音，是它。</p>" +
          "<p>「沈知微，四十一分，D 级，建议退出。」</p>" +
          "<p>长姐在你身后说：「欢迎回家。」</p>" +
          "<p>院门外，二房的车到了。车灯扫过门厅，像有人在里面找什么。</p>" +
        "</div>" +
        '<div class="end-stats">' +
          '<div class="end-stat"><b>' + S.evidence.length + "</b><span>证据</span></div>" +
          '<div class="end-stat"><b>' + S.deductions.length + "</b><span>推论</span></div>" +
          '<div class="end-stat"><b>' + S.counters.misjudge + "</b><span>误判</span></div>" +
        "</div>" +
        '<p class="end-small">被怀疑度 ' + S.counters.suspicion + " / 5</p>" +
        '<div class="mom-window">' +
          '<p>「老夫人，今天小姐回来了。」</p>' +
          '<p>「回来就好。吃饭了没。」</p>' +
          '<p class="mom-note">你站在门外，没有进去。</p>' +
        "</div>" +
        choiceSummary() +
        '<p class="end-small">朗读时，你关掉扬声器吗？</p>' +
        '<div class="btn-row">' +
          '<button class="btn btn-small ' + (chosen && off ? "btn-primary" : "") + '" type="button" data-action="speaker" data-off="1">关掉</button>' +
          '<button class="btn btn-small ' + (chosen && !off ? "btn-primary" : "") + '" type="button" data-action="speaker" data-off="0">让它念</button>' +
        "</div>" +
        (chosen ? "" : '<p class="end-small">先选一个，再进入。</p>') +
        '<button class="btn btn-primary" type="button" data-action="to-ch1"' + (chosen ? "" : " disabled") + ">进入第一章</button>" +
      "</section>";
    screen.scrollTop = 0;
  }

  function setSpeaker(off) {
    S.flags.speakerChosen = true;
    S.flags.speakerOff = !!off;
    save();
    renderPrologueEnd();
  }

  function openAccusation() {
    accuse = { step: 0, picked: -1, feedback: "" };
    renderAccusation();
  }

  function renderAccusation() {
    var c = chapterData();
    var steps = c.accuse.steps;
    var step = steps[accuse.step];
    var bar = steps.map(function (s, i) {
      var cls = i < accuse.step ? " is-done" : (i === accuse.step ? " is-active" : "");
      return '<div class="accuse-step' + cls + '">' + esc(s.title) + "</div>";
    }).join("");
    var opts = step.options.map(function (o, i) {
      return '<button class="opt' + (accuse.picked === i ? " is-picked" : "") + '" type="button" data-accuse="' + i + '">' +
        esc(o.text) + "</button>";
    }).join("");
    openModal(
      '<button class="modal-close" type="button" data-action="close-modal">×</button>' +
      '<div class="modal-head">' +
        '<div class="modal-kicker">ACCUSATION ' + (accuse.step + 1) + " / 3</div>" +
        '<h2 class="modal-title">三格指认</h2>' +
        '<p class="modal-sub">三格全对才算过关。错一格记一次误判，可以重选。</p>' +
      "</div>" +
      '<div class="accuse-steps">' + bar + "</div>" +
      '<p class="accuse-q">' + esc(step.question) + "</p>" +
      opts +
      (accuse.feedback ? '<div class="feedback">' + esc(accuse.feedback) + "</div>" : "") +
      '<button class="btn btn-primary" type="button" data-action="accuse-confirm"' + (accuse.picked < 0 ? " disabled" : "") + ">确认这一格</button>"
    );
  }

  function pickAccuse(i) {
    accuse.picked = i;
    accuse.feedback = "";
    renderAccusation();
  }

  function confirmAccuse() {
    var step = chapterData().accuse.steps[accuse.step];
    if (accuse.picked < 0) { toast("先选一个。"); return; }
    var o = step.options[accuse.picked];
    if (!o.ok) {
      accuse.feedback = o.feedback;
      accuse.picked = -1;
      S.counters.misjudge++;
      if (!S.flags.bonusAsk && S.counters.asks >= chapterData().askMax) {
        S.flags.bonusAsk = true;
        S.counters.asks = Math.max(0, S.counters.asks - 1);
        accuse.feedback += " 你还能再问一个人。";
      }
      save();
      renderAccusation();
      return;
    }
    if (accuse.step >= 2) {
      if (S.chapter === 5) {
        S.flags.accuseDone5 = true;
        save();
        closeModal(true);
        openFinal();
        return;
      }
      if (S.chapter === 1) {
        S.phase = "ending";
        save();
        closeModal(true);
        renderCh1End();
        return;
      }
      finishChapter();
      return;
    }
    accuse.step++;
    accuse.picked = -1;
    accuse.feedback = "";
    renderAccusation();
  }

  function renderCh1End() {
    clearToast();
    showChrome(false);
    closeDrawer(true);
    closeModal(true);
    screen.innerHTML =
      '<section class="end-view" style="background-image:url(\'' + D.IMG.scene5 + '\')">' +
        '<div class="end-kicker">D2 · 06:10</div>' +
        '<h1 class="end-title">收件人是你姐</h1>' +
        '<div class="end-text">' +
          "<p>顾湘站在走廊尽头：「我父亲留了一封信。收件人是你姐。」</p>" +
          "<p>长姐站在诊疗室门口，没有进去，站了很久。</p>" +
          "<p>你打开手机，看见那个米白色的窗口。输入框里有一行没发出去的字：「妈，我回来了。」</p>" +
          "<p>你删掉了。屏幕跳出一条旧消息：「阿姨，我爸走了。」它回：「别哭。妈在。」</p>" +
        "</div>" +
        '<div class="end-stats">' +
          '<div class="end-stat"><b>' + S.evidence.length + "</b><span>证据</span></div>" +
          '<div class="end-stat"><b>' + S.deductions.length + "</b><span>推论</span></div>" +
          '<div class="end-stat"><b>' + S.counters.misjudge + "</b><span>误判</span></div>" +
        "</div>" +
        choiceSummary() +
        '<p class="end-small">长姐信任 ' + S.counters.trust + " / 3 · 被怀疑度 " + S.counters.suspicion + " / 5</p>" +
        '<p class="end-small">你已完成序章与第一章。</p>' +
        '<button class="btn btn-primary" type="button" data-action="next-chapter" data-next="2">进入第二章</button>' +
        '<button class="btn btn-ghost btn-small" type="button" data-action="restart">再走一遍</button>' +
        '<button class="btn btn-ghost btn-small" type="button" data-action="home">回到启动页</button>' +
      "</section>";
    screen.scrollTop = 0;
  }

  function computeVariant() {
    if (S.counters.suspicion >= 5 && S.counters.trust < 3) return "V4";
    if (S.counters.trust >= 2 && S.flags.guAlly && S.flags.zhaoAlly) return "V1";
    if (S.flags.guAlly || S.flags.guAlibi2 || S.flags.zhaoSawXing || S.flags.zhaoAlly) return "V2";
    if (S.flags.heCaught || S.flags.heShiftEcho || S.flags.shuangVoteAsked || S.flags.xingTrust || S.flags.trustHidden || S.flags.shuangAlly) return "V3";
    return "V4";
  }

  function canChooseE() {
    var power = (S.flags.recToYao ? 1 : 0) + (S.flags.zhaoAlly ? 1 : 0) +
      (S.flags.trustHidden ? 1 : 0) + (S.flags.shuangAlly ? 1 : 0);
    return computeVariant() === "V1" &&
      (S.flags.coveredYao || S.flags.yaoShielded || S.flags.yaoVoiceAdmitted) &&
      has("E_BIRTH") && has("E_BOARD") &&
      S.deductions.indexOf("DED5") >= 0 && S.deductions.indexOf("DED6") >= 0 &&
      S.counters.trust >= 2 && power >= 3 && S.flags.finalAlly === "yao";
  }

  function finishChapter() {
    var c = chapterData();
    if (c.id === 1) { renderCh1End(); return; }
    S.phase = "ending";
    save();
    closeDrawer(true);
    closeModal(true);
    renderChapterEnd();
  }

  function renderChapterEnd() {
    clearToast();
    showChrome(false);
    closeDrawer(true);
    closeModal(true);
    var c = chapterData();
    var e = c.ending || { kicker: c.date, title: c.title, text: ["章节完成。"], next: c.id + 1 };
    var next = e.next;
    var nextChapter = null;
    for (var i = 0; i < D.CHAPTERS.length; i++) if (D.CHAPTERS[i].id === next) nextChapter = D.CHAPTERS[i];
    var nextLabel = nextChapter ? ("进入" + nextChapter.title) : "继续";
    screen.innerHTML =
      '<section class="end-view" style="background-image:url(\'' + c.bg + '\')">' +
        '<div class="end-kicker">' + esc(e.kicker || c.date) + "</div>" +
        '<h1 class="end-title">' + esc(e.title || c.title) + "</h1>" +
        '<div class="end-text">' + (e.text || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
        '<div class="end-stats">' +
          '<div class="end-stat"><b>' + S.evidence.length + "</b><span>证据</span></div>" +
          '<div class="end-stat"><b>' + S.deductions.length + "</b><span>推论</span></div>" +
          '<div class="end-stat"><b>' + S.counters.misjudge + "</b><span>误判</span></div>" +
        "</div>" +
        choiceSummary() +
        '<p class="end-small">长姐信任 ' + S.counters.trust + " / 3 · 被怀疑度 " + S.counters.suspicion + " / 5</p>" +
        '<button class="btn btn-primary" type="button" data-action="next-chapter" data-next="' + next + '">' + esc(nextLabel) + "</button>" +
        '<button class="btn btn-ghost btn-small" type="button" data-action="home">回到启动页</button>' +
      "</section>";
    screen.scrollTop = 0;
  }

  function openFinal() {
    if (chapterData().id === 5 && !S.flags.finalAlly) { renderAlly(); return; }
    renderFinal();
  }

  function renderAlly() {
    openModal(
      '<div class="modal-head">' +
        '<div class="modal-kicker">FINAL · WHO STANDS WITH YOU</div>' +
        '<h2 class="modal-title">让谁站你身边？</h2>' +
        '<p class="modal-sub">你只能带一个人进正厅。选谁，谁就会在最后三分钟里替你说话。</p>' +
      "</div>" +
      '<button class="opt" type="button" data-ally="yao"><b>长姐</b><br><span class="small">她手里有流程单，也知道那三分钟。</span></button>' +
      '<button class="opt" type="button" data-ally="gu"><b>顾湘</b><br><span class="small">她手里有那封信，也见过父亲最后一天。</span></button>' +
      '<button class="opt" type="button" data-ally="zhao"><b>沈昭</b><br><span class="small">她手里有二十年前的录音。</span></button>' +
      '<button class="opt" type="button" data-ally="alone"><b>独自进去</b><br><span class="small">谁也不带。你自己说完。</span></button>' +
      '<p class="modal-foot">选一个盟友，终章会用他的证词。</p>'
    );
  }

  function chooseAlly(key) {
    S.flags.finalAlly = key;
    save();
    renderFinal();
  }

  function renderFinal() {
    var c = chapterData();
    var f = c.final || { title: "最终选择", question: "", options: [] };
    var showE = canChooseE();
    var opts = f.options.map(function (o) {
      if (o.key === "E" && !showE) return "";
      return '<button class="opt" type="button" data-final="' + o.key + '">' +
        '<b>' + esc(o.label) + '</b><br><span class="small">' + esc(o.desc || '') + '</span></button>';
    }).join("");
    openModal(
      '<div class="modal-head">' +
        '<div class="modal-kicker">FINAL CHOICE · ' + computeVariant() + "</div>" +
        '<h2 class="modal-title">' + esc(f.title || "最终选择") + "</h2>" +
        '<p class="modal-sub">' + esc(f.question || "你要怎么结束这三分钟？") + "</p>" +
      "</div>" + opts +
      '<p class="modal-foot">选完即进入结局。没有二次确认。</p>'
    );
  }

  function chooseFinal(key) {
    var c = chapterData();
    if (!c.final) return;
    if (key === "E" && !canChooseE()) return;
    S.flags.finalChoice = key;
    S.phase = "ending";
    save();
    closeModal(true);
    renderEnding(key);
  }

  function renderEnding(key) {
    clearToast();
    showChrome(false);
    closeDrawer(true);
    closeModal(true);
    var c = chapterData();
    var variant = computeVariant();
    var id;
    if (key === "A") id = "N02";
    else if (key === "B") id = "N03";
    else if (key === "C") id = (S.deductions.indexOf("DED1") >= 0 && S.deductions.indexOf("DED2") >= 0 && S.deductions.indexOf("DED3") >= 0 && S.deductions.indexOf("DED4") >= 0 && S.counters.misjudge <= (variant === "V2" ? 1 : 2) && (variant === "V1" || variant === "V2") && S.counters.suspicion <= 4) ? "N01" : "N05";
    else if (key === "D") id = "N04";
    else id = "N06";
    var e = (c.endingsById && c.endingsById[id]) || (c.endings && c.endings[key]) || { kicker: "END", title: id, text: ["结束。"] };
    var variantLine = e.variants && e.variants[variant] ? e.variants[variant] : "";
    var endImg = {
      N01: "./assets/images/ending_zai.webp",
      N02: "./assets/images/ending_justice.webp",
      N03: "./assets/images/ending_overwrite.webp",
      N04: "./assets/images/ending_stay.webp",
      N05: "./assets/images/ending_secondname.webp",
      N06: "./assets/images/ending_complicit.webp"
    }[id] || c.bg;
    screen.innerHTML =
      '<section class="end-view" style="background-image:url(\'' + endImg + '\')">' +
        '<div class="end-kicker">' + esc(e.kicker || "END") + " · " + esc(variant) + "</div>" +
        '<h1 class="end-title">' + esc(e.title || id) + "</h1>" +
        (variantLine ? '<p class="end-small">' + esc(variantLine) + "</p>" : "") +
        '<div class="end-text">' + (e.text || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
        '<div class="end-stats">' +
          '<div class="end-stat"><b>' + S.evidence.length + "</b><span>证据</span></div>" +
          '<div class="end-stat"><b>' + S.deductions.length + "</b><span>推论</span></div>" +
          '<div class="end-stat"><b>' + S.counters.misjudge + "</b><span>误判</span></div>" +
        "</div>" +
        '<p class="end-small">结局 ' + esc(id) + " · 误判 " + S.counters.misjudge + " · 被怀疑度 " + S.counters.suspicion + "</p>" +
        '<button class="btn btn-primary" type="button" data-action="restart">再走一遍</button>' +
        '<button class="btn btn-ghost btn-small" type="button" data-action="home">回到启动页</button>' +
      "</section>";
    screen.scrollTop = 0;
  }

  function tryAdvance() {
    var c = chapterData();
    if (!allVisited()) {
      var total = allHotspots().length;
      toast("还有 " + Math.max(0, total - visitedCount()) + " 处没有看。");
      return;
    }
    if (c.id === 0) {
      if (!S.flags.introDone) { openIntro(); return; }
      if (!has("E_GAP")) {
        toast("你还不知道那三分钟里发生了什么。去问长姐，或调原始日志。");
        return;
      }
      openGate();
      return;
    }
    if (c.id === 1) {
      if (!S.flags.yaoAlibi && S.counters.asks >= c.askMax && !S.flags.bonusAsk) {
        S.flags.bonusAsk = true;
        S.counters.asks = Math.max(0, S.counters.asks - 1);
        save();
        toast("你还能再问一个人。去把长姐那晚的话问清楚。");
        openNav("people");
        return;
      }
      if (!has("E_SCENE1") || !has("E_SERVICE") || !has("E_CALL1")) {
        toast("还缺一块拼图：门磁、服务通道、11 秒来电。");
        return;
      }
      openAccusation();
      return;
    }
    if (c.id === 5) {
      if (!S.flags.gateDone5) { openGate(); return; }
      if (!S.flags.accuseDone5) { openAccusation(); return; }
      openFinal();
      return;
    }
    if (c.accuse) { openAccusation(); return; }
    if (c.gate) { openGate(); return; }
    finishChapter();
  }

  function openNav(name) {
    if (!S || S.phase !== "scene") return;
    if (name === "scene") { renderScene(); return; }
    if (name === "people") {
      var c = chapterData();
      var cards = c.characters.map(function (id) {
        var p = D.CHARACTERS[id];
        return '<button class="cmd-item" type="button" data-person="' + id + '">' +
          "<span>" + esc(p.name) + " · " + esc(p.role) + "</span><b>询问</b></button>";
      }).join("");
      openModal(
        '<button class="modal-close" type="button" data-action="close-modal">×</button>' +
        '<div class="modal-head"><div class="modal-kicker">PEOPLE</div><h2 class="modal-title">今晚，谁愿意跟你说真话？</h2></div>' +
        '<div class="cmd-list">' + cards + "</div>" +
        '<p class="quota">本轮询问剩余 <b>' + Math.max(0, c.askMax - S.counters.asks) + "</b> 次</p>"
      );
      return;
    }
    if (name === "ai") { openTerminal(); return; }
    if (name === "file") { openFile(); return; }
  }

  // ---------- event delegation ----------
  screen.addEventListener("click", function (e) {
    var t = e.target;
    var navBtn = t.closest ? t.closest("[data-nav]") : null;
    if (navBtn) { openNav(navBtn.getAttribute("data-nav")); return; }
    var loc = t.closest ? t.closest("[data-loc]") : null;
    if (loc) { S.scene = loc.getAttribute("data-loc"); save(); renderScene(); return; }
    var hot = t.closest ? t.closest("[data-hotspot]") : null;
    if (hot) { visitHotspot(hot.getAttribute("data-hotspot")); return; }
    var act = t.closest ? t.closest("[data-action]") : null;
    if (!act) return;
    var a = act.getAttribute("data-action");
    if (a === "new") newGame();
    else if (a === "resume") resumeGame();
    else if (a === "enter") enterScene();
    else if (a === "hint") useHint();
    else if (a === "advance") tryAdvance();
    else if (a === "speaker") setSpeaker(act.getAttribute("data-off") === "1");
    else if (a === "to-ch1") startChapter(1, true);
    else if (a === "next-chapter") { var nx = parseInt(act.getAttribute("data-next"), 10); startChapter(isNaN(nx) ? S.chapter + 1 : nx, true); }
    else if (a === "restart") newGame();
    else if (a === "home") { S.phase = "chapter"; save(); renderStart(); }
  });

  nav.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-nav]") : null;
    if (b) openNav(b.getAttribute("data-nav"));
  });

  drawer.addEventListener("click", function (e) {
    var t = e.target;
    var act = t.closest ? t.closest("[data-action]") : null;
    if (act) {
      var a = act.getAttribute("data-action");
      if (a === "close-drawer") { closeDrawer(); return; }
      if (a === "hotspot-choice") {
        var key = act.getAttribute("data-choice");
        closeDrawer(true);
        openChoice(key);
        return;
      }
    }
  });

  modal.addEventListener("click", function (e) {
    var t = e.target;
    var act = t.closest ? t.closest("[data-action]") : null;
    if (act) {
      var a = act.getAttribute("data-action");
      if (a === "close-modal") { closeModal(); return; }
      if (a === "synth") { synthesize(); return; }
      if (a === "clear-sel") { fileSel = []; lastEvidence = null; renderFile(); return; }
      if (a === "accuse-confirm") { confirmAccuse(); return; }
      if (a === "confirm-new") { closeModal(true); doNewGame(); return; }
    }
    var q = t.closest ? t.closest("[data-person-q]") : null;
    if (q) { askQuestion(q.getAttribute("data-person-q")); return; }
    var p = t.closest ? t.closest("[data-person]") : null;
    if (p) { openPerson(p.getAttribute("data-person")); return; }
    var pr = t.closest ? t.closest("[data-pull]") : null;
    if (pr) { executePull(pr.getAttribute("data-pull")); return; }
    var ev = t.closest ? t.closest("[data-ev]") : null;
    if (ev) { toggleEvidence(ev.getAttribute("data-ev")); return; }
    var ch = t.closest ? t.closest("[data-choice]") : null;
    if (ch) {
      var opt = t.closest("[data-opt]");
      if (opt) applyChoice(ch.getAttribute("data-choice"), parseInt(opt.getAttribute("data-opt"), 10));
      else openChoice(ch.getAttribute("data-choice"));
      return;
    }
    var g = t.closest ? t.closest("[data-gate]") : null;
    if (g) { pickGate(g.getAttribute("data-gate")); return; }
    var ac = t.closest ? t.closest("[data-accuse]") : null;
    if (ac) { pickAccuse(parseInt(ac.getAttribute("data-accuse"), 10)); return; }
    var cf = t.closest ? t.closest("[data-confront]") : null;
    if (cf) { if (chapterData().confront) confrontPerson(); else confrontYao(); return; }
    var fin = t.closest ? t.closest("[data-final]") : null;
    if (fin) { chooseFinal(fin.getAttribute("data-final")); return; }
    var ally = t.closest ? t.closest("[data-ally]") : null;
    if (ally) { chooseAlly(ally.getAttribute("data-ally")); return; }
  });

  function stopAmbience() {
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
    for (var i = 0; i < audioNodes.length; i++) {
      try { if (audioNodes[i].stop) audioNodes[i].stop(); } catch (e) {}
    }
    audioNodes = [];
    if (audioCtx && audioCtx.state === "running") {
      try { audioCtx.suspend(); } catch (e) {}
    }
  }

  function startAmbience() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    try {
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var master = audioCtx.createGain();
      master.gain.value = 0.055;
      master.connect(audioCtx.destination);
      // rain: filtered noise
      var len = audioCtx.sampleRate * 2;
      var buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.45;
      var noise = audioCtx.createBufferSource();
      noise.buffer = buf; noise.loop = true;
      var filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass"; filter.frequency.value = 900; filter.Q.value = 0.4;
      var rainGain = audioCtx.createGain(); rainGain.gain.value = 0.55;
      noise.connect(filter); filter.connect(rainGain); rainGain.connect(master);
      noise.start(); audioNodes.push(noise);
      // room hum
      var hum = audioCtx.createOscillator(); hum.type = "sine"; hum.frequency.value = 54;
      var humGain = audioCtx.createGain(); humGain.gain.value = 0.12;
      hum.connect(humGain); humGain.connect(master); hum.start(); audioNodes.push(hum);
      // clock tick every 4 seconds, very soft
      clockTimer = setInterval(function () {
        if (!audioOn || !audioCtx) return;
        try {
          var o = audioCtx.createOscillator(); var g = audioCtx.createGain();
          o.type = "triangle"; o.frequency.value = 1400;
          g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.035, audioCtx.currentTime + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.09);
          o.connect(g); g.connect(master); o.start(); o.stop(audioCtx.currentTime + 0.1);
        } catch (e) {}
      }, 4000);
      return true;
    } catch (e) { return false; }
  }

  $("sound-btn").addEventListener("click", function () {
    audioOn = !audioOn;
    document.body.classList.toggle("is-muted", !audioOn);
    if (audioOn) {
      var ok = startAmbience();
      toast(ok ? "环境声已开：雨、风扇、钟。" : "这个环境不支持音频。");
    } else {
      stopAmbience();
      toast("已静音。");
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (!audioCtx) return;
    if (document.hidden) { try { audioCtx.suspend(); } catch (e) {} }
    else if (audioOn) { try { audioCtx.resume(); } catch (e) {} }
  });

  function init() {
    document.body.classList.add("is-muted");
    S = defaultState();
    var saved = loadState();
    if (saved) S = saved;
    var boot = $("boot");
    if (boot) boot.classList.add("is-hidden");
    renderStart();
    if (location.search.indexOf("selftest=1") >= 0) runSelfTest();
  }

  // ---------- self test ----------
  function runSelfTest() {
    var out = [];
    function ok(name, cond) { out.push((cond ? "PASS " : "FAIL ") + name); }
    try {
      S = defaultState();
      startChapter(0, true);
      ok("start chapter 0", S.chapter === 0 && S.phase === "chapter");
      var c0 = chapterData(0);
      ["h0_photo", "h0_power", "h0_factory", "h0_server", "h0_hand", "h0_board"].forEach(function (id) {
        S.seen.hotspots.push(id);
        var h = findHotspot(id);
        if (h.gives) addEvidence(h.gives);
      });
      ok("6 hotspots visited", allVisited());
      S.flags.introDone = true;
      ok("evidence photo", has("E_PHOTO"));
      ok("all hotspots", allVisited());
      S.evidence.push("E_GAP");
      ok("gap present", has("E_GAP"));
      S.counters.asks = 1;
      S.counters.pulls = 1;
      S.counters.trust = 1;
      S.flags.speakerChosen = true;
      S.flags.speakerOff = true;
      startChapter(1, true);
      ok("start chapter 1", S.chapter === 1 && S.counters.asks === 0);
      ["h1_quota", "h1_call", "h1_bag", "h1_roster", "h1_panel", "h1_door", "h1_service", "h1_mute", "h1_med", "h1_letter", "h1_note"].forEach(function (id) {
        S.seen.hotspots.push(id);
        var h = findHotspot(id);
        if (h.gives) addEvidence(h.gives);
      });
      ok("11 hotspots visited", allVisited());
      ok("key evidence", has("E_SCENE1") && has("E_SERVICE") && has("E_CALL1"));
      S.deductions.push("DED1");
      ok("deduction", S.deductions.length === 1);
      S.phase = "ending";
      ok("ended", S.phase === "ending");
    } catch (e) {
      out.push("FAIL exception " + e.message);
    }
    var pre = document.createElement("pre");
    pre.id = "selftest";
    pre.style.cssText = "position:fixed;left:0;top:0;z-index:9999;background:#000;color:#0f0;font-size:10px;padding:8px;white-space:pre-wrap;";
    pre.textContent = out.join("\n");
    document.body.appendChild(pre);
    document.title = out.join(" ").indexOf("FAIL") >= 0 ? "SELFTEST FAIL" : "SELFTEST PASS";
  }

  window.__game = {
    state: function () { return S; },
    reset: function () { S = defaultState(); save(); },
    chapter: chapterData,
    allVisited: allVisited,
    has: has,
    openNav: openNav,
    openPerson: openPerson,
    openTerminal: openTerminal,
    openFile: openFile,
    openAccusation: openAccusation,
    openGate: openGate,
    openFinal: openFinal,
    chooseFinal: chooseFinal,
    renderEnding: renderEnding,
    tryAdvance: tryAdvance,
    startChapter: startChapter,
    enterScene: enterScene,
    visit: visitHotspot,
    choose: applyChoice,
    finish: renderCh1End
  };

  init();
})();
