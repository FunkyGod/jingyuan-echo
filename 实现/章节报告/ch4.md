# 第四章数据报告（ch4.js）

- 文件：`实现/prototype/js/ch4.js`（IIFE 经典脚本，push `CH` 并合并 evidence/questions/pulls）
- 章节：id=4、num=04、title「第四章 · 喂养者」、askMax=5、pullMax=3
- characters：`yao` / `he` / `chen` / `gu`（`he` = 何淑仪，需父任务补 CHARACTERS）
- 收束：`gate`（非 accuse）+ `ending.next = 5`

## 节点数

| 类型 | 数量 | 说明 |
| --- | --- | --- |
| 场景 | 2 | A 书房与历史库（cls `scene-study`）、B 老厂旧址与档案室 |
| 热点 | 17 | A 场景 11 个、B 场景 6 个，覆盖 C4.H1–H17 全部 |
| 询问 | 12 | yao/he/chen/gu 各 3 问（id `q4_<角色>_<序号>`，全剧唯一） |
| 调取 | 3 | p4_history / p4_delete / p4_note（覆盖 C4.A1–A3） |
| 闸门 | 1 | 3 选项，1 个正确 |
| 收束 | 1 | ending 4 段文本，next=5 |

热点 id 与流程清单一一对应：C4.H1 H2 H3 H4 H5 H6 H12 H13 H14 H15 H16（A）；C4.H7 H8 H9 H10 H11 H17（B）。

## 证据

新增 16 条（均 `chapter: 4`，与 data.js / ch2.js / ch3.js / ch5.js 已有 id 零重复）：

E_ORIGIN06（2006 记录）、E_PAUSE（暂停日志）、E_DELETE（删除日志）、E_MOMVOICE（4 秒草稿）、E_BIRTH（出生证明）、E_UNSENT（顾清和的信 / 吴姨针线盒抄件）、E_SHIFT（老厂值班表）、E_BUDGET（原始报表）、E_WAGE（许秀兰工资单）、E_CHEN（陈迟出生证明副本）、E_WILLPAGE（信托原件附页）、E_CLAUSE7（第 7 条附页）、E_SHUTDOWN（关停申请）、E_SWITCH（走廊开关回路）、E_NVR（走廊录像断口）、E_LASTWORD（最后一页批注）。

## 图片引用（全部为仓库内已存在文件）

场景：`./assets/images/scene_ch4.webp`、`./assets/images/hall_factory.webp`

证据：`ev_print2006.webp`、`ev_momphone.webp`、`ev_birth.webp`（E_BIRTH 与 E_CHEN 共用）、`ev_letter.webp`、`ev_roster.webp`、`ev_trust.webp`、`ev_shutdown.webp`

其余证据用 glyph（停/删/账/薪/灯/像/页/条），未引入任何外部资源。

## 校验结果

- `node --check 实现/prototype/js/ch4.js` 通过。
- 脚本内静态检查：热点 17、证据 16、询问 12、调取 3、门 3（1 正确）、ending.next=5；所有 `gives` 均能在合并后的 EVIDENCE 中解析；无重复证据 id；每个热点 3–4 行、每条答案 3 行。

## 已知缺口 / 待父任务处理

1. `app.js` 的结局页 `renderPrologueEnd()` 是序章硬编码文案，第四章 `ending` 不会被渲染；`ending.next` 目前无消费方（只有 `data-action="to-ch1"`）。
2. `app.js` 闸门弹窗标题硬编码「那三分钟是什么？」，第四章的「五年前那一夜是谁杀了苏雯」只显示在 `gate.question` 里。
3. `app.js` 的 `loadState()` 限制 `chapter 0–1`，第四章存档会被丢弃。
4. 关键选择 C4-1「承不承认按了暂停」只用询问 `q4_yao_2` + flag `admitPause` 表达；「否认」分支没有对应选项（`choices()` 仅支持 rec/shoe/gu/intro，规范禁止新增）。
5. C4-2「假账怎么用」、C4-3「告不告诉长姐身世」未做成交互选项，仅预留 flags：`admitPause`、`shutdownAsked`、`chenSon`、`birthKnown`。
6. 流程清单中的 E_ORIGIN / E_LIGHT / E_LETTER / E_NOTE 已在 data.js（序章/第一章）定义，E_WILL / E_BOARD / E_REPORT20 已在 ch2.js 定义，规范禁止重复定义且会互相覆盖，故本章改用 E_ORIGIN06 / E_SWITCH / E_UNSENT / E_BUDGET / E_WILLPAGE / E_CLAUSE7；C4.A3「批注 / 最后 30 天」按剧本产出 E_LASTWORD，未使用已有 E_NOTE。若需严格对齐清单 id，需父任务统一改名。
7. 热点 id 采用 `C4.H1` 形式（含点号），与 ch0/ch1 的 `h0_*` 风格不同；引擎只做字符串匹配，功能无影响，但混用需知会。
8. 无音频资源：母亲 4 秒语音只有 `ev_momphone.webp` 静态图，不播放声音。
9. `CHARACTERS` 现仅定义 wu/chen/yao/gu；`he`（何淑仪）的人物卡需父任务补齐，否则询问头像/姓名缺失。
