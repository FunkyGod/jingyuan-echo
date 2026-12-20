(function () {
  "use strict";

  var IMG = {
    sceneA: "./assets/images/scene_ch4.webp",
    sceneB: "./assets/images/scene_ch4.webp",
    print: "./assets/images/ev_print2006.webp",
    momphone: "./assets/images/ev_momphone.webp",
    birth: "./assets/images/ev_birth.webp",
    letter: "./assets/images/ev_letter.webp",
    roster: "./assets/images/ev_roster.webp",
    trust: "./assets/images/ev_trust.webp",
    shutdown: "./assets/images/ev_shutdown.webp"
  };

  var EVIDENCE = {
    E_ORIGIN06: {
      name: "2006 年的那条记录", tag: "档案", chapter: 4, img: IMG.print,
      desc: "苏雯，评级「高消耗」，建议「解除关系」。录入人是十四岁的沈知微。审核意见那一栏，只有两个字。"
    },
    E_PAUSE: {
      name: "暂停日志", tag: "日志", chapter: 4, glyph: "停",
      desc: "21:40:12 录音手动暂停，21:43:07 恢复。操作者是沈知微。三分钟里，只有呼吸声被留下来。"
    },
    E_DELETE: {
      name: "删除日志", tag: "日志", chapter: 4, glyph: "删",
      desc: "母亲去世次日，11 条与「妈」的对话被删除。操作者是沈知遥。删除日志本身删不掉。"
    },
    E_MOMVOICE: {
      name: "4 秒草稿", tag: "语音", chapter: 4, img: IMG.momphone,
      desc: "母亲旧手机的草稿箱里，有一条没发出去的语音。只有四秒，只叫了一个小名。收信人不是玩家。"
    },
    E_BIRTH: {
      name: "出生证明", tag: "文件", chapter: 4, img: IMG.birth,
      desc: "母亲一栏是苏雯。生父那一栏不是沈家的姓。纸角磨白了，被人反复打开过。"
    },
    E_UNSENT: {
      name: "未寄出的信", tag: "信件", chapter: 4, img: IMG.letter,
      desc: "收信人只写了一个字，没有邮票。顾清和抄了两份，一份托给了吴姨。两份都等了五年。"
    },
    E_SHIFT: {
      name: "2006 值班表", tag: "班组", chapter: 4, img: IMG.roster,
      desc: "事故那一夜的夜班表。「巡查」栏签了名，时间栏空着。签名很用力，纸背凸起来。"
    },
    E_BUDGET: {
      name: "二十年前的原始报表", tag: "账目", chapter: 4, glyph: "账",
      desc: "安全整改预算被压掉 73%。审批与做账各署一个名字。事故归档为「违规作业」。"
    },
    E_WAGE: {
      name: "许秀兰的工资单", tag: "人事", chapter: 4, glyph: "薪",
      desc: "1994 到 2006。最后一栏写「优化离职」。她按了手印，没有写字。"
    },
    E_CHEN: {
      name: "陈迟的出生证明", tag: "文件", chapter: 4, img: IMG.birth,
      desc: "父亲栏空白，母亲栏是许秀兰。夹着一张手写的字条，没有署名。他把这张纸看了二十年。"
    },
    E_WILLPAGE: {
      name: "信托原件附页", tag: "信托", chapter: 4, img: IMG.trust,
      desc: "苏雯的份额，转给了二房。附页列了第 7 条的三种解释。周砚在页边写了按此执行。"
    },
    E_SHUTDOWN: {
      name: "《衡·关停申请》", tag: "文件", chapter: 4, img: IMG.shutdown,
      desc: "三页，起草人和签名栏都是空的。附件是五年日志，一份不缺。只差一个名字。"
    },
    E_SWITCH: {
      name: "走廊开关回路", tag: "设备", chapter: 4, glyph: "灯",
      desc: "五年前 3.12 23:40，二楼楼梯口的开关从 ON 打到 OFF。走廊照明 0 度，直到 01:50 才恢复。开关不记人。"
    },
    E_NVR: {
      name: "走廊录像断口", tag: "录像", chapter: 4, glyph: "像",
      desc: "23:52 到 01:50 没有一帧。操作账号 XZH-01。断口很干净，不是故障。"
    },
    E_LASTWORD: {
      name: "最后一页批注", tag: "批注", chapter: 4, glyph: "页",
      desc: "批注本最后一页，字比前面都小。只有一句问话，没有日期。后面全是空白。"
    },
    E_CLAUSE7: {
      name: "第 7 条附页", tag: "信托", chapter: 4, glyph: "条",
      desc: "涉案受益人股份自动归入信托。监察人可暂管九十天。九十天里，谁都动不了那把椅子。"
    }
  };

  var QUESTIONS = {
    yao: [
      {
        id: "q4_yao_1", text: "2006 年那条记录，你看见了？", gives: ["E_ORIGIN06"],
        answer: [
          "我看见你坐在录入台前。十四岁，脚还够不到地。",
          "我没拦你。我站在门口看完了。",
          "我也填过一条。我填的是「我恨她」。它信了。"
        ]
      },
      {
        id: "q4_yao_2", text: "那晚我按了暂停。", gives: ["E_PAUSE"], flag: "admitPause", choice: "pause",
        answer: [
          "我知道。我一直知道。",
          "21:40:12。你按下去，我在楼梯口听见了。",
          "我等你说这句话，等了五年。"
        ]
      },
      {
        id: "q4_yao_3", text: "你要我做什么？", gives: ["E_SHUTDOWN"], flag: "shutdownAsked", choice: "birth",
        answer: [
          "关掉它。你写的第一个版本，你来关。",
          "申请我起草好了。签名栏空着。",
          "我不签。我要你签。"
        ]
      }
    ],
    he: [
      {
        id: "q4_he_1", text: "那晚你在车间门口。", gives: ["E_SHIFT"],
        answer: [
          "我等了十一分钟。我想看看，他会不会自己爬出来。",
          "他没有。",
          "所以这二十年，我天天念佛。"
        ]
      },
      {
        id: "q4_he_2", text: "你往衡里放了什么？", choice: "shuangAccounts",
        answer: [
          "十七条。都是真的。",
          "真话最伤人。它不会编，它只会挑最疼的那句念出来。",
          "阿弥陀佛。你们长房，是要遭报应的。"
        ]
      },
      {
        id: "q4_he_3", text: "你儿子知道吗？",
        answer: [
          "他不需要知道。他有他的日子。",
          "你要是告诉他，我就把那十七条真假一起掀出来。",
          "他问过我一次。我说我什么也没看见。"
        ]
      }
    ],
    chen: [
      {
        id: "q4_chen_1", text: "你是谁的儿子？", gives: ["E_CHEN"], flag: "chenSon",
        answer: [
          "你猜了二十年，今天才问。",
          "我不知道该姓什么。我只知道我妈的工号。",
          "一个姓。或者，一句「我认」。别的我不要。"
        ]
      },
      {
        id: "q4_chen_2", text: "为什么给她语音包？",
        answer: [
          "我只给了模板和账号，文字是她自己输的。",
          "我妈也被它判过。我想听它说一句人话。",
          "结果它说得比谁都像人。这才是最吓人的地方。"
        ]
      },
      {
        id: "q4_chen_3", text: "你能删掉 2006 那条吗？",
        answer: [
          "能。删了以后它就不认了，所有人都不认了。",
          "包括你。",
          "你要的是被记住，不是被原谅。这两样，它都给不了。"
        ]
      }
    ],
    gu: [
      {
        id: "q4_gu_1", text: "你什么时候知道的？", gives: ["E_BIRTH"], flag: "birthKnown",
        answer: [
          "我爸死的前一天，他告诉我的。",
          "他说他欠长姐一句话，欠了四十九年。",
          "他把出生证明给了我，说等我敢用的时候再用。"
        ]
      },
      {
        id: "q4_gu_2", text: "为什么不告诉长姐？", gives: ["E_UNSENT"],
        answer: [
          "因为告诉她的那天，她就得恨一个人。",
          "她已经够累了。",
          "你也是这样想的吧？你也瞒了五年。"
        ]
      },
      {
        id: "q4_gu_3", text: "那封信为什么留到现在？",
        answer: [
          "我爸写了两份。一份在我这里，一份在吴姨那里。",
          "她那一份，我不敢送。",
          "我猜到了长姐，可我没有证据。没有证据的话，说出口就是刀。"
        ]
      }
    ]
  };

  var PULLS = [
    {
      id: "p4_history", cmd: "衡 / 历史 / 2006", gives: ["E_ORIGIN06"],
      lines: [
        "查询：历史 / 2006",
        "对象：苏雯",
        "评级：高消耗",
        "建议：解除关系",
        "录入：SZW-04（沈知微）",
        "审核意见：同意"
      ]
    },
    {
      id: "p4_delete", cmd: "衡 / 删除 / D+1", gives: ["E_DELETE"],
      lines: [
        "查询：删除 / D+1",
        "17:12 删除 11 条与「妈」的对话。",
        "操作者：SZY-01（沈知遥）",
        "删除日志不可删。",
        "备注：删掉的是问句，留下的都是回答。"
      ]
    },
    {
      id: "p4_note", cmd: "衡 / 批注 / 最后 30 天", gives: ["E_LASTWORD"],
      lines: [
        "查询：批注 / 最后 30 天",
        "D-30 留着。",
        "D-12 别问。",
        "D-1 那孩子回来了吗。",
        "之后再无批注。"
      ]
    }
  ];

  var CH = {
    id: 4,
    num: "04",
    title: "第四章 · 喂养者",
    date: "D6 · 通宵 → D7 · 晨",
    place: "书房与历史库 / 老厂旧址与档案室",
    quote: "七个人，各自动了一下手。",
    bg: IMG.sceneA,
    askMax: 5,
    pullMax: 3,
    characters: ["yao", "he", "chen", "gu"],
    scenes: {
      A: {
        name: "书房与历史库",
        cls: "scene-study",
        img: IMG.sceneA,
        extra: '<div class="study-lamp"></div>',
        caption: "历史库一页一页往回翻。风扇声忽然显得很大。桌上那杯茶早就凉了。",
        hotspots: [
          {
            id: "C4.H1", x: .30, y: .22, label: "2006 年的那条记录", gives: ["E_ORIGIN06"],
            text: [
              "历史库往回翻，停在 2006。",
              "苏雯，评级：高消耗，建议：解除关系。",
              "录入人那一栏是 SZW-04。那是你十四岁的账号。",
              "审核意见只有两个字：同意。"
            ]
          },
          {
            id: "C4.H2", x: .62, y: .30, label: "暂停日志", gives: ["E_PAUSE"],
            text: [
              "21:40:12，录音手动暂停。",
              "操作者：沈知微。",
              "21:43:07 恢复。三分钟里，只有呼吸声被留下。",
              "日志不会写为什么，只写谁。"
            ]
          },
          {
            id: "C4.H3", x: .83, y: .31, label: "删除日志", gives: ["E_DELETE"],
            text: [
              "母亲去世次日，17:12。",
              "11 条与「妈」的对话被删除。",
              "操作者：沈知遥。",
              "删除日志本身删不掉。它只记谁按过。"
            ]
          },
          {
            id: "C4.H4", x: .17, y: .40, label: "母亲旧手机", gives: ["E_MOMVOICE"],
            text: [
              "抽屉最底下，电池鼓了一点。",
              "草稿箱里有一条没发出去的语音，4 秒。",
              "只有一句：慕青，你进来一下。",
              "慕青是长姐的小名。"
            ]
          },
          {
            id: "C4.H5", x: .47, y: .36, label: "出生证明", gives: ["E_BIRTH"],
            text: [
              "顾湘从手袋里取出来，纸角磨白了。",
              "母亲一栏是苏雯。生父那一栏不是沈家的姓。",
              "「这是我爸让我留的。」",
              "她没有说，是给谁留的。"
            ]
          },
          {
            id: "C4.H6", x: .73, y: .44, label: "顾清和的信", gives: ["E_UNSENT"],
            text: [
              "信封上没贴邮票，收信人只写了一个字。",
              "顾湘说，那是她的名字。",
              "第一行和最后一行她念过很多次，念到纸都软了。",
              "她没有念给我们听。"
            ]
          },
          {
            id: "C4.H12", x: .25, y: .56, label: "长姐电脑里的关停申请", gives: ["E_SHUTDOWN"],
            text: [
              "《衡·关停申请》，三页。",
              "起草人空着，签名栏也空着。",
              "附件是五年的日志，一份不缺。",
              "有人替她把材料都整理好了，只差一个名字。"
            ]
          },
          {
            id: "C4.H13", x: .50, y: .53, label: "走廊开关与门灯回路", gives: ["E_SWITCH"],
            text: [
              "五年前 3.12，23:40。",
              "二楼楼梯口的开关从 ON 打到 OFF。",
              "走廊照明 0 度，直到 01:50 才恢复。",
              "开关不记人，只记回路的状态。"
            ]
          },
          {
            id: "C4.H14", x: .78, y: .60, label: "吴姨的针线盒", gives: ["E_UNSENT"],
            text: [
              "针线盒底下压着一张纸，是抄件。",
              "吴姨说：顾医生抄了一份，让我等她来问。",
              "她等了五年，没有人来问。",
              "线是白的，纸边有一小圈锈。"
            ]
          },
          {
            id: "C4.H15", x: .29, y: .73, label: "走廊录像断口", gives: ["E_NVR"],
            text: [
              "23:52 到 01:50，没有一帧。",
              "操作账号 XZH-01，沈知行。",
              "断口很干净，不是坏了，是被拿走了。",
              "那两小时里，走廊上有人。"
            ]
          },
          {
            id: "C4.H16", x: .58, y: .75, label: "最后一页批注", gives: ["E_LASTWORD"],
            text: [
              "批注本最后一页，字比前面都小。",
              "「那孩子回来了吗。」",
              "没有日期。笔尖在纸上顿了很久。",
              "那一页后面全是空白。"
            ]
          }
        ]
      },
      B: {
        name: "老厂旧址与档案室",
        img: IMG.sceneB,
        caption: "三号车间的钢架换了新的。旧台账还锁在档案室，纸一翻就掉灰。",
        hotspots: [
          {
            id: "C4.H7", x: .22, y: .28, label: "老厂值班表", gives: ["E_SHIFT"],
            text: [
              "2006.06.17，夜班。",
              "「巡查」栏是何淑仪的签名。",
              "时间那一栏空着，一直空到今天。",
              "签名很用力，纸背凸起来。"
            ]
          },
          {
            id: "C4.H8", x: .52, y: .24, label: "原始报表", gives: ["E_BUDGET"],
            text: [
              "安全整改预算，被压掉 73%。",
              "审批：沈砚秋。做账：沈砚霜。",
              "事故结论写的是「违规作业」。",
              "每一页都有章，每一步都合规。"
            ]
          },
          {
            id: "C4.H9", x: .78, y: .33, label: "许秀兰的工资单", gives: ["E_WAGE"],
            text: [
              "许秀兰，1994 到 2006。",
              "最后一栏：优化离职。",
              "签名那一栏她按了手印，没有写字。",
              "备注里有一行小字：已结清。"
            ]
          },
          {
            id: "C4.H10", x: .28, y: .58, label: "陈迟的出生证明副本", gives: ["E_CHEN"],
            text: [
              "父亲栏空白，母亲栏是许秀兰。",
              "夹层里有一张字条，字是父亲的。",
              "没有署名，也没有日期。",
              "陈迟说：这张我看了二十年。"
            ]
          },
          {
            id: "C4.H11", x: .56, y: .62, label: "信托原件的附页", gives: ["E_WILLPAGE"],
            text: [
              "苏雯的份额，转给了二房。",
              "附页上写着第 7 条的三种解释。",
              "周砚在页边批了四个字：按此执行。",
              "签字那天，母亲已经不能说话了。"
            ]
          },
          {
            id: "C4.H17", x: .80, y: .70, label: "第 7 条附页", gives: ["E_CLAUSE7"],
            text: [
              "涉案受益人股份，自动归入信托。",
              "监察人可暂管九十天。",
              "九十天里，谁都不能动那把椅子。",
              "沈砚霜握着这一页，没有松手。"
            ]
          }
        ]
      }
    },
    evidence: EVIDENCE,
    questions: QUESTIONS,
    pulls: PULLS,
    gate: {
      question: "五年前那一夜，是谁杀了苏雯？",
      options: [
        { key: "A", text: "沈知遥。她关了灯。", ok: false, feedback: "一个人关灯，不会让另一个人从楼梯上摔下去。" },
        { key: "B", text: "沈知行。他删了监控。", ok: false, feedback: "监控不是死因。他删掉的是能救人的东西，不是人。" },
        { key: "C", text: "没有人推她。是几个人的选择，叠在了一起。", ok: true, feedback: "" }
      ]
    },
    ending: {
      kicker: "D6 · 05:50",
      title: "打开，又关上",
      text: [
        "天快亮的时候，历史库的风扇声停了。你打开「妈」的窗口。",
        "你打了三个字，删掉。又打了三个字，也删掉。最后什么都没发。",
        "长姐站在门口，没有进来。她说：明天它会念你的报告。",
        "「它会念得很像爸。」门关上以后，屏幕还亮着。"
      ],
      next: 5
    }
  };

  window.GAME_DATA.CHAPTERS.push(CH);
  Object.assign(window.GAME_DATA.EVIDENCE, CH.evidence || {});
  window.GAME_DATA.QUESTIONS[CH.id] = CH.questions || {};
  window.GAME_DATA.PULLS[CH.id] = CH.pulls || {};
})();
