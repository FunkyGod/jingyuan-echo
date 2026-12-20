(function () {
  "use strict";

  var IMG = {
    scene0: "./assets/images/scene_ch0_modern.webp",
    start: "./assets/images/scene_ch0_modern.webp",
    scene1: "./assets/images/scene_ch1.webp",
    scene5: "./assets/images/scene_ch5.webp",
    scene2: "./assets/images/scene_ch2.webp",
    scene3: "./assets/images/scene_ch3.webp",
    scene4: "./assets/images/scene_ch4.webp",
    zhixing: "./assets/images/char_zhixing.webp",
    yanqiu: "./assets/images/char_yanqiu.webp",
    shenzhao: "./assets/images/char_shenzhao.webp",
    heshuyi: "./assets/images/char_heshuyi.webp",
    trust: "./assets/images/ev_trust.webp",
    carwatch: "./assets/images/ev_carwatch.webp",
    momphone: "./assets/images/ev_momphone.webp",
    shutdown: "./assets/images/ev_shutdown.webp",
    roster: "./assets/images/ev_roster.webp",
    birth: "./assets/images/ev_birth.webp",
    letter: "./assets/images/ev_letter.webp",
    zhiyao: "./assets/images/char_zhiyao.webp",
    guxiang: "./assets/images/char_guxiang.webp",
    chenchi: "./assets/images/char_chenchi.webp",
    photo: "./assets/images/ev_photo.webp",
    factory: "./assets/images/hall_factory.webp",
    medical: "./assets/images/ev_medical.webp",
    print2006: "./assets/images/ev_print2006.webp",
    wall: "./assets/images/tex_wall.webp",
    wu: "./assets/svg/char_wuyi_v01.svg",
    table: "./assets/svg/bg_table_v01.svg",
    wardrobe: "./assets/svg/bg_wardrobe_v01.svg",
  };

  var EVIDENCE = {
    E_PHOTO: {
      name: "2005 全家福", tag: "旧照片", chapter: 0, img: IMG.photo,
      desc: "右下角被剪掉一个人，只剩半只肩。玻璃上有一层灰。背面写着 2005。"
    },
    E_POWER: {
      name: "七把椅子", tag: "座位", chapter: 0, img: IMG.scene5,
      desc: "主位空着，二房在末席。座位牌上的名字被人擦过一次。血缘不算权限。"
    },
    E_FACTORY: {
      name: "老厂车间合影", tag: "旧照片", chapter: 0, img: IMG.factory,
      desc: "二十年前。沈砚清站在最右边，被人用笔圈过。圈很轻，像怕被发现。"
    },
    E_SERVER: {
      name: "一台主机，两个窗口", tag: "装置", chapter: 0, glyph: "双",
      desc: "左边黑底绿字，右边米白宋体。同一条走廊里，两个声音。一个负责判，一个负责听。"
    },
    E_BLINK: {
      name: "两下眨眼", tag: "证词", chapter: 0, glyph: "眨",
      desc: "护理师说“知微小姐回来了”。老爷子眨了两下。一下是，两下不是。"
    },
    E_RULES: {
      name: "四条边界", tag: "白板", chapter: 0, glyph: "界",
      desc: "它只看得见被喂进去的东西；它会拟合喂它的人的偏好；它不知道真相，只知道自洽；它不会说谎，但会把别人塞给它的谎用自己的语气说出来。"
    },
    E_SOUP: {
      name: "温着的汤", tag: "厨房", chapter: 0, glyph: "汤",
      desc: "这个点，家里总有一个没吃饭的人。现在那个人不在了，锅还温着。"
    },
    E_LIGHT: {
      name: "没亮的走廊灯", tag: "旧事", chapter: 0, glyph: "灯",
      desc: "母亲走的那晚，走廊灯是灭的。不是坏了，是有人关了。吴姨第二天早上才回来。"
    },
    E_CLOCK: {
      name: "被改的朗读时间", tag: "日志", chapter: 0, glyph: "时",
      desc: "记录没写人，只写理由：父亲早睡。改时间的人知道父亲什么时候会睡着。"
    },
    E_GAP: {
      name: "21:40–21:43", tag: "日志", chapter: 0, glyph: "空",
      desc: "两段日志之间有三分钟空白。不是采样间隔；故障会留下重启记录。那三分钟里，有人做了不想被记录的事。"
    },
    E_REPORT: {
      name: "月评 D-10", tag: "报告", chapter: 0, img: IMG.print2006,
      desc: "沈知微，41 分，D 级，建议退出。系统用父亲的声音念出来，像在念别人的女儿。"
    },
    E_ORIGIN: {
      name: "41,208 条批注", tag: "训练数据", chapter: 0, glyph: "源",
      desc: "训练样本里有苏雯，1 条。只有一条。它记得母亲，但记得很少。"
    },

    E_QUOTA: {
      name: "D 级报告", tag: "报告", chapter: 1, img: IMG.print2006,
      desc: "案发前一天 19:40，衡给顾清和出 D 级。建议退出。第二天晚上，他死在诊疗室。"
    },
    E_CALL1: {
      name: "11 秒来电", tag: "通话", chapter: 1, glyph: "电",
      desc: "21:50，来电显示“沈砚秋”，来源护理站座机。通话 11 秒。语音摘要：就我们两个。"
    },
    E_SCENE1: {
      name: "门磁与场景", tag: "门禁", chapter: 1, glyph: "门",
      desc: "22:38 医生刷卡进入；22:41 场景自动落锁。场景五天前被改成“无人房”，编辑终端 SZY-02。"
    },
    E_SERVICE: {
      name: "服务通道", tag: "门禁", chapter: 1, glyph: "通",
      desc: "22:39 进，22:44 出。没有名字。通道直通诊疗室内廊，绕开正门监控。"
    },
    E_MUTE: {
      name: "静音的场景", tag: "场景", chapter: 1, glyph: "静",
      desc: "照明 10%，告警静音，恒温 26℃。23:02 推送“已推送监护人，未处理”。"
    },
    E_PANEL: {
      name: "花房平板", tag: "账号", chapter: 1, glyph: "屏",
      desc: "登录账号 SZY-02。编辑历史只有一条：五天前把东厢诊疗室写成“无人房”。"
    },
    E_MED: {
      name: "被改的病历", tag: "病历", chapter: 1, img: IMG.medical,
      desc: "苏雯的病历，最后一页被人改过。顾湘从父亲书房拿走。上面有顾清和的签名，也有她的手印。"
    },
    E_LETTER: {
      name: "1997 旧照片", tag: "旧照片", chapter: 1, glyph: "照",
      desc: "苏雯与年轻顾清和。背面朝上，只剩两处墨的走向和一个压痕圆点。照片内容不画、不给正脸。"
    },
    E_NOTE: {
      name: "被撕下的批注页", tag: "批注", chapter: 1, glyph: "页",
      desc: "“今天它念得太早了。”纸边有茶渍。撕口很齐，像是从记录本里整页取下来的。"
    },
    E_ALIBI: {
      name: "长姐的口供", tag: "证词", chapter: 1, glyph: "口",
      desc: "“21:00 到 22:50。一步没离开。衡的日志里有。”她说得很稳，像背过。"
    },
    E_KITCHEN: {
      name: "厨房录像", tag: "录像", chapter: 1, glyph: "像",
      desc: "22:31 顾湘进厨房，22:47 出。中间一直在画面里。她确实在哭，也确实没去诊疗室。"
    },
    E_TRIP: {
      name: "大哥的行程", tag: "门禁", chapter: 1, glyph: "程",
      desc: "22:10 刷入公司，23:40 刷出；22:38 视频会在线。他不在静园。"
    },
    E_CONFRONT: {
      name: "第一次停顿", tag: "对质", chapter: 1, glyph: "停",
      desc: "她听完排班表，停了很久。没有反驳。只说：“你查。”"
    }
  };

  var DEDUCTIONS = {
    DED1: {
      name: "DED1 · 无人房",
      needs: ["E_SCENE1", "E_CALL1"],
      desc: "门磁 + 11 秒来电：有人用父亲的声音把医生叫进一间被写成“无人”的房间，再让门自己锁上。"
    },
    DED2: {
      name: "DED2 · 同一秒",
      needs: ["E_ECHO", "E_WATCH"],
      desc: "同一秒的两条日志 + 自己走了一趟的手表：死亡时间之后，仍有一个“周砚”在说话。"
    },
    DED3: {
      name: "DED3 · 早到十五分钟",
      needs: ["E_REGEn", "E_MAINT"],
      desc: "维护会话 19:48 开启，本人 20:03 才到；三段语音同一批次。有人用卡，不用人。"
    },
    DED4: {
      name: "DED4 · 喂养",
      needs: ["E_ORIGIN06", "E_DELETE"],
      desc: "2006 记录 + 删除日志：它不是天生会撒谎，是有人把真话删到只剩一种说法。"
    },
    DED5: {
      name: "DED5 · 第二个名字",
      needs: ["E_BIRTH", "E_SWITCH"],
      desc: "出生证明 + 没亮的走廊灯：长姐不是沈家血脉，母亲的死也不是一个人关的灯。"
    },
    DED6: {
      name: "DED6 · 第 7 条",
      needs: ["E_BOARD", "E_WILLPAGE"],
      desc: "第 7 条 + 信托附页：一张纸可以把“涉案受益人”的股份冻进信托，也可以把夺权写成合规。"
    }
  };

  var CHARACTERS = {
    wu: { name: "吴姨", role: "管家", img: IMG.wu, silhouette: true, line: "你们家的事，我不好说。" },
    chen: { name: "陈迟", role: "系统工程师", img: IMG.chenchi, line: "我不是它的父亲。我是它的病历。" },
    yao: { name: "沈知遥", role: "长姐 · 信托受托人", img: IMG.zhiyao, line: "我等你五年了。" },
    gu: { name: "顾湘", role: "顾清和之女", img: IMG.guxiang, line: "你也是来分东西的吗？" },
    he: { name: "何淑仪", role: "二房 · 知勉之母", img: IMG.heshuyi, line: "阿弥陀佛。长房是要遭报应的。" },
    shuang: { name: "沈砚霜", role: "三房 · 信托监察人", glyph: "霜", line: "第 7 条不是给活人用的。" },
    xing: { name: "沈知行", role: "大哥 · 集团 CEO", img: IMG.zhixing, line: "这件事到此为止。" },
    zhao: { name: "沈昭", role: "知远之女 · 建筑师", img: IMG.shenzhao, line: "我爸爸不会用那种语气说话。" },
    zhimian: { name: "沈知勉", role: "二房之子", glyph: "勉", line: "我妈那晚在灵堂。" },
  };

  var QUESTIONS = {
    0: {
      wu: [
        { id: "q0_wu_1", text: "这么晚，给谁煮汤？", gives: ["E_SOUP"], answer: ["你妈在的时候，这个点家里总有一个人没吃饭。", "现在没人了。锅还温着。"] },
        { id: "q0_wu_2", text: "我妈走的那晚，你在吗？", gives: ["E_LIGHT"], answer: ["我请假了。第二天早上回来，走廊的灯是灭的。", "不是灯泡坏了。是有人关了。"] },
        { id: "q0_wu_3", text: "我爸还认得出人吗？", answer: ["他认人不用眼睛。听脚步。", "你刚才进来，他眨了两下。"] }
      ],
      chen: [
        { id: "q0_chen_1", text: "这机器归谁管？", answer: ["我修它。管它的姓沈。", "我只负责让它别死。它负不负责，不归我。"] },
        { id: "q0_chen_2", text: "朗读时间谁改的？", gives: ["E_CLOCK"], answer: ["记录没写人，只写理由：父亲早睡。", "能改时间的人，知道父亲什么时候会睡着。"] },
        { id: "q0_chen_3", text: "妈模块还在跑吗？", answer: ["四年了，每晚都有人跟它说话。", "除了你。"] }
      ],
      yao: [
        { id: "q0_yao_1", text: "电话里那半句话，什么意思？", gives: ["E_GAP"], answer: ["21:40 到 21:43。", "只有你看得懂那三分钟是什么。"] },
        { id: "q0_yao_2", text: "为什么现在叫我回来？", answer: ["七天后授产。我排第二。", "我需要一个能读日志的人。"] },
        { id: "q0_yao_3", text: "你怕它吗？", answer: ["我怕我的名字被它的声音念出来。", "不是怕死。是怕它念得比我像。"] }
      ]
    },
    1: {
      gu: [
        { id: "q1_gu_1", text: "你父亲最后一天在做什么？", answer: ["他说，有件事必须在授产前说完。", "他那天晚上一直在书房翻一份旧病历。"] },
        { id: "q1_gu_2", text: "你认识苏雯吗？", gives: ["E_MED"], choice: "gu", answer: ["她是我父亲这辈子最对不起的人。", "……你问这个做什么？"] },
        { id: "q1_gu_3", text: "你和知勉？", answer: ["你也是这样想的吧？", "这里的人，谁跟谁不是一笔账。"] },
        { id: "q1_gu_4", text: "22:31 你在哪？", gives: ["E_KITCHEN"], answer: ["厨房。我一直在哭。吴姨给我打过电话。", "录像可以查。我没去诊疗室。"] }
      ],
      yao: [
        { id: "q1_yao_1", text: "你昨晚在哪？", gives: ["E_ALIBI"], flag: "yaoAlibi", answer: ["21:00 到 22:50。一步没离开。", "衡的日志里有。"] },
        { id: "q1_yao_2", text: "服务通道那晚有人进出。", answer: ["那条通道不记名字。", "所以它什么都证明不了，对吧。"] },
        { id: "q1_yao_3", text: "你鞋怎么是干的？", choice: "shoe", answer: ["我没下水。", "你想说什么，就直说。"] }
      ],
      chen: [
        { id: "q1_chen_1", text: "场景编辑器谁能碰？", gives: ["E_PANEL"], answer: ["平板放在花房，谁都能碰。", "但登录只有长姐的账号。指纹解锁。"] },
        { id: "q1_chen_2", text: "爸的声音能导出来吗？", answer: ["技术上能。念得多了，你就有了一整套他的句子。", "这不是伪造。这是喂养。"] },
        { id: "q1_chen_3", text: "大哥今晚在公司吗？", gives: ["E_TRIP"], answer: ["门禁 22:10 进，23:40 出。会议系统里他一直在。", "你要查，我可以把记录调出来。"] }
      ],
      wu: [
        { id: "q1_wu_1", text: "那晚谁替你？", answer: ["没人替。静园现在不需要人伺候了。有它。", "它记得比人清楚。"] },
        { id: "q1_wu_2", text: "通道钥匙有备份吗？", answer: ["花房一把，书房一把，长小姐那儿一把。", "钥匙不记名字。"] },
        { id: "q1_wu_3", text: "顾湘小姐那晚在哪？", answer: ["那晚我不在静园。她给我打过电话，一边哭一边说‘我爸还在里面’。", "我让她去厨房坐着，别乱走。"] }
      ]
    }
  };

  var PULLS = {
    0: [
      { id: "p0_report", cmd: "衡 / 月评 / D-10", gives: ["E_REPORT"], lines: ["查询：月评 / D-10", "对象：沈知微", "评分：41", "等级：D", "建议：退出", "备注：父亲语音朗读，21:55 已排程。"] },
      { id: "p0_gap", cmd: "衡 / 原始日志 / 五年前 3.12", gives: ["E_GAP"], lines: ["查询：原始日志 / 五年前 3.12", "21:39:59 记录存在。", "21:43:01 记录存在。", "21:40:00–21:42:59：灰色。", "不是采样间隔。故障会留下重启记录。"] },
      { id: "p0_origin", cmd: "衡 / 训练数据 / 来源", gives: ["E_ORIGIN"], lines: ["查询：训练数据 / 来源", "批注：41,208 条。", "历史样本：苏雯，1 条。", "备注：样本不足。", "它记得她。但记得很少。"] }
    ],
    1: [
      { id: "p1_door", cmd: "衡 / 门磁 / 诊疗室 / D1", gives: ["E_SERVICE"], lines: ["查询：门磁 / 诊疗室 / D1", "22:38 医生刷卡进入。", "22:41 场景自动化落锁。", "22:39 服务通道进 1 次。", "22:44 服务通道出 1 次。", "通道记录：无姓名。"] },
      { id: "p1_kitchen", cmd: "衡 / 厨房 / D1", gives: ["E_KITCHEN"], lines: ["查询：厨房 / D1", "22:31 顾湘进入。", "22:47 顾湘离开。", "中间：一直在画面里。", "她没有去诊疗室。"] },
      { id: "p1_trip", cmd: "衡 / 行程 / 知行 / D1", gives: ["E_TRIP"], lines: ["查询：行程 / 沈知行 / D1", "22:10 刷入公司。", "23:40 刷出公司。", "22:38 视频会在线。", "他不在静园。"] },
      { id: "p1_call", cmd: "衡 / 通话 / 顾清和", gives: ["E_CALL1"], lines: ["查询：通话 / 顾清和 / D1", "21:50 呼入。", "显示：沈砚秋。", "来源：护理站座机。", "时长：11 秒。", "摘要：就我们两个。"] },
      { id: "p1_note", cmd: "衡 / 批注 / 顾清和", lines: ["查询：批注 / 顾清和", "2003 年父亲批注：", "「清和这个人，手稳，嘴也稳。」", "备注：父亲信任他。", "信任不等于保护。"] }
    ]
  };

  var CHAPTERS = [
    {
      id: 0,
      num: "00",
      title: "序章 · 门",
      date: "D0 · 雨夜 21:10",
      place: "静园 · 门厅 / 书房",
      quote: "血缘不算权限。",
      bg: IMG.scene0,
      askMax: 3,
      pullMax: 3,
      characters: ["wu", "chen", "yao"],
      scenes: {
        A: {
          name: "门厅",
          img: IMG.scene0,
          extra: '<div class="hall-frame hall-frame-photo"><img src="' + IMG.photo + '" alt=""></div><div class="hall-frame hall-frame-factory"><img src="' + IMG.factory + '" alt=""></div>',
          caption: "雨把玻璃门敲得很轻。屋里的人都听见了，没有人先回头。",
          hotspots: [
            { id: "h0_photo", x: .17, y: .34, label: "全家福", gives: ["E_PHOTO"], text: ["玻璃上有一层灰。", "右下角被剪掉一个人，只剩半只肩。", "背面写着 2005。那年你还没走。"] },
            { id: "h0_power", x: .66, y: .62, label: "七把椅子", gives: ["E_POWER"], text: ["主位空着。二房在末席。", "座位牌上的名字被人擦过一次。", "这个家把亲疏写在椅子上。"] },
            { id: "h0_factory", x: .16, y: .48, label: "老厂照片", gives: ["E_FACTORY"], text: ["二十年前的车间合影。", "沈砚清站在最右边，被人用笔圈过。", "圈很轻，像怕被发现。"] }
          ]
        },
        B: {
          name: "书房",
          cls: "scene-study",
          img: "./assets/images/scene_ch4.webp",
          extra: '<div class="study-lamp"></div>',
          caption: "一台主机，两个窗口。左边在判，右边在听。",
          hotspots: [
            { id: "h0_server", x: .55, y: .40, label: "机柜", gives: ["E_SERVER"], text: ["左边黑底绿字：衡。", "右边米白宋体：妈。", "同一条走廊里，两个声音。"] },
            { id: "h0_hand", x: .73, y: .61, label: "护理站的手", gives: ["E_BLINK"], text: ["护理师俯身说：知微小姐回来了。", "老爷子的手抬了一下。", "然后，眨了两下。"] },
            { id: "h0_board", x: .30, y: .42, label: "白板", gives: ["E_RULES"], text: ["四条边界，是玩家十年前的笔迹。", "它只看得见被喂进去的东西。没录入的事，对它等于没发生。", "它不知道真相，只知道自洽。它说 97%，那是数据咬合的程度，不是事实。", "最后一条被人描粗过：它不会说谎，但会把别人塞给它的谎，用自己的语气说出来。"] }
          ]
        }
      },
      intro: {
        title: "先见谁",
        sub: "你十年没回来。门厅里三个人都在等你先开口。",
        options: [
          { key: "wu", label: "吴姨", desc: "厨房还温着一锅汤。", flag: "introWu" },
          { key: "chen", label: "陈迟", desc: "他蹲在机柜旁边，像在听机器心跳。", flag: "introChen" },
          { key: "yao", label: "长姐", desc: "她在廊下点烟，烟灰已经很长。", flag: "introYao" }
        ]
      },
      gate: {
        question: "母亲的死发生在五年前那个雨夜。衡的日志在 21:40 到 21:43 之间是空的。你的判断是——",
        options: [
          { key: "A", text: "系统故障，和死亡无关。", ok: false, feedback: "故障会留下重启记录。那三分钟没有重启，只有空白。" },
          { key: "B", text: "有人在那三分钟里，做了不想被记录的事。", ok: true, feedback: "" },
          { key: "C", text: "只是采样间隔，什么都没发生。", ok: false, feedback: "采样不会正好卡在一个人死亡的时间上。" }
        ]
      }
    },
    {
      id: 1,
      num: "01",
      title: "第一章 · 诊疗室",
      date: "D1 · 23:40 → D2 · 06:10",
      place: "东厢诊疗室 / 顾湘房间",
      quote: "门锁只记「锁了」，不记「谁锁的」。",
      bg: IMG.scene1,
      askMax: 5,
      pullMax: 5,
      characters: ["gu", "yao", "chen", "wu"],
      scenes: {
        A: {
          name: "诊疗室",
          cls: "scene-clinic",
          img: IMG.scene1,
          caption: "白墙上有一块人形灰影。空调还在吹，床单掀起一角。",
          hotspots: [
            { id: "h1_quota", x: .88, y: .18, label: "家族群", gives: ["E_QUOTA"], text: ["案发前一天 19:40。", "衡给顾清和出 D 级：建议退出。", "群里没有人回。"] },
            { id: "h1_call", x: .62, y: .56, label: "通话记录", gives: ["E_CALL1"], text: ["21:50，来电显示“沈砚秋”。", "来源是护理站座机。通话 11 秒。", "语音摘要只有四个字：就我们两个。"] },
            { id: "h1_bag", x: .35, y: .73, label: "出诊包", text: ["侧袋空了。", "包被挪到门边椅子上，像有人急着让它离开床。", "他的体检档案第 4 页：发作时四分钟内给药就能救。"] },
            { id: "h1_roster", x: .83, y: .38, label: "护理站排班", gives: ["E_SERVICE"], text: ["21:52 护理师被老爷子按铃支去煎药。", "22:35 才回。西厢的灯关着。", "中间四十三分钟，没有人。"] },
            { id: "h1_panel", x: .73, y: .31, label: "花房平板", gives: ["E_PANEL"], text: ["屏幕还亮着。登录账号 SZY-02。", "编辑历史只有一条：五天前，把东厢诊疗室写成“无人房”。", "指纹解锁。"] },
            { id: "h1_door", x: .27, y: .49, label: "门磁与场景", gives: ["E_SCENE1"], text: ["23:40 顾湘见父亲没回房，叫来陈迟；门从里面反锁。", "23:50 陈迟撬锁，警察随后到。法医推定死亡时间 22:50 左右。", "22:38 医生刷卡进入；22:41 场景自动化落锁。", "门磁只记“锁了”，不记“谁锁的”。"] },
            { id: "h1_service", x: .56, y: .79, label: "服务通道", gives: ["E_SERVICE"], text: ["22:39 进 1 次，22:44 出 1 次。", "都没有名字。", "通道直通诊疗室内廊，绕开正门监控。"] },
            { id: "h1_mute", x: .46, y: .31, label: "静音的场景", gives: ["E_MUTE"], text: ["照明 10%，告警静音，恒温 26℃。", "23:02 推送“已推送监护人，未处理”。", "有人把“救命”调成了“别吵”。"] }
          ]
        },
        B: {
          name: "顾湘房间",
          cls: "scene-kitchen",
          img: IMG.wall,
          extra: '<div class="kitchen-glow"></div><div class="kitchen-surface"></div><img class="kitchen-table" src="' + IMG.table + '" alt="" /><img class="kitchen-wardrobe" src="' + IMG.wardrobe + '" alt="" />',
          caption: "灶上的汤还温着。她坐在小桌边，手里压着一本病历。",
          hotspots: [
            { id: "h1_med", x: .40, y: .58, label: "病历", gives: ["E_MED"], choice: "rec", text: ["苏雯的病历。最后一页被人改过。", "顾湘从父亲书房拿走。", "上面有顾清和的签名，也有她的手印。"] },
            { id: "h1_letter", x: .70, y: .42, label: "旧照片", gives: ["E_LETTER"], text: ["苏雯与年轻顾清和。", "背面朝上，只剩两处墨的走向和一个压痕圆点。", "照片内容不画、不给正脸。"] },
            { id: "h1_note", x: .25, y: .35, label: "药柜", gives: ["E_NOTE"], text: ["吴姨从记录本里找出被撕下的那页。", "上面只有一句：今天它念得太早了。", "纸边有茶渍。"] }
          ]
        }
      },
      accuse: {
        steps: [
          {
            key: "method",
            title: "手法",
            question: "顾清和是怎么死的？",
            options: [
              { text: "凶手藏在房间，从通风口离开。", ok: false, feedback: "通风口尺寸不够，螺丝上全是灰。" },
              { text: "让一次本来救得回来的发作，变成一次没人知道的发作。", ok: true, feedback: "" },
              { text: "医生自己锁门，怕人打扰。", ok: false, feedback: "他刚叫了人来，而且出诊包被人挪过。" }
            ]
          },
          {
            key: "culprit",
            title: "凶手",
            question: "谁把顾清和叫进了那间房？",
            options: [
              { text: "沈知行", ok: false, feedback: "22:10–23:40 在公司，会议录像可查。" },
              { text: "沈知遥", ok: true, feedback: "" },
              { text: "顾湘", ok: false, feedback: "22:31–22:47 在厨房画面里。" }
            ]
          },
          {
            key: "motive",
            title: "动机",
            question: "她为什么要杀他？",
            options: [
              { text: "为母亲复仇，拿回病历。", ok: true, feedback: "" },
              { text: "掩盖五年前的监控。", ok: false, feedback: "那是大哥的动机。" },
              { text: "阻止父亲公开被改过的病历。", ok: false, feedback: "那是顾湘的动机。" }
            ]
          }
        ]
      }
    }
  ];

  window.GAME_DATA = {
    IMG: IMG,
    EVIDENCE: EVIDENCE,
    DEDUCTIONS: DEDUCTIONS,
    CHARACTERS: CHARACTERS,
    QUESTIONS: QUESTIONS,
    PULLS: PULLS,
    CHAPTERS: CHAPTERS
  };
})();
