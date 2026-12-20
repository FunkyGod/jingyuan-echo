# 第二章 · 晚安留言 —— 数据落地报告

产出文件：`实现/prototype/js/ch2.js`（经典脚本，IIFE，仅 push / 合并数据；未改 app.js、index.html、data.js、ch0/ch1）。
校验：`node --check 实现/prototype/js/ch2.js` 通过。

## 章节头

| 字段 | 值 |
| --- | --- |
| id / num | 2 / `02` |
| title | 第二章 · 晚安留言 |
| date | D2 下午 → D4 清晨 |
| place | 二层客房 / 家族会议厅 |
| quote | 同一秒，两条日志。 |
| bg | `./assets/images/scene_ch2.webp` |
| askMax / pullMax | 5 / 3 |
| characters | `he` 何淑仪、`shuang` 沈砚霜、`xing` 沈知行、`gu` 顾湘 |
| ending.next | 3 |

## 节点数

| 类型 | 数量 | 明细 |
| --- | --- | --- |
| 场景 | 2 | A 二层客房（D3 夜，6 热点）／B 家族会议厅（D2 下午，5 热点） |
| 热点 | 11 | C2.H1、H2、H3、H4、H9、H A（床头柜）、H5、H6、H7、H8、H B（门口的目光） |
| 流程 H 覆盖 | 9/9 | C2.H1–H9 全部存在，无缺 |
| 询问 | 14 问 / 4 人 | he 4、shuang 4、xing 3、gu 3（askMax 5，故每章只能问 5 个） |
| 调取 | 3 | p2_echo、p2_gait、p2_board（= 流程 C2.A1–A3） |
| 指认 | 3 格 × 3 选项 = 9 | 手法 / 凶手 / 动机，每格 1 个 `ok:true` |
| 收束 | 1 | 3:2 表决 · 砚霜否决 · 第 7 条暂缓 · 长姐删到第 11 条 |

每个热点 3–5 行文字；每条证据 2–3 句；无第 7 条正文、无出生证明/信件正文、无 42 码 / 14 岁。

## 证据数

新增 8 条（chapter: 2），无与既有 id 重复：

| id | 名称 | 载体 |
| --- | --- | --- |
| E_GOODNIGHT | 晚安留言库 | glyph 声 |
| E_ECHO | 同一秒的两条日志 | glyph 秒 |
| E_WATCH | 自己走了一趟的手表 | `ev_carwatch.webp` |
| E_GAIT | 走廊里的两种步频 | glyph 步 |
| E_WILL | 信托原件 | `ev_trust.webp` |
| E_BOARD | 第 7 条与董事会名单 | glyph 条 |
| E_REPORT20 | 二十年前的卷宗 | `hall_factory.webp` |
| E_CALL2 | 21:40 的来电 | glyph 话 |

`E_PANEL`（花房平板）沿用第一章定义，C2.H8 只给 id，**未重复定义**。

## 图片引用清单（全部已存在）

- `./assets/images/scene_ch2.webp`（章节 bg + 场景 A）
- `./assets/images/scene_study.webp`（场景 B，`cls: "scene-study"`）
- `./assets/images/ev_carwatch.webp`（E_WATCH）
- `./assets/images/ev_trust.webp`（E_WILL）
- `./assets/images/hall_factory.webp`（E_REPORT20）

## 缺口（需父任务处理，均未在本文件内绕过）

1. **C2-1 信托原件怎么处理（公开 / 压下 / 只给砚霜）未实现**。`app.js` 的 `choices()` 只有 `rec` / `shoe` / `gu` / `intro`，规范禁止新增未定义 choice，所以这一决策没有入口，`trustPublic` / `trustHidden` / `trustToShuang` 三个 flag 也不会被写入。
2. **C2-2 冻结知远股份（支持 / 反对）未实现**，原因同上（无可用 choice key）。
3. **C2-3 父亲装病的传言（告诉长姐 / 压下）未实现**。目前只有 `fakeRumorAsked`（问了砚霜），无法表达"是否转告长姐"。
4. **C2.X1 对质何淑仪无专用入口**。`app.js` 的对质按钮硬编码给一章的长姐（`confrontedYao`）。改用询问 `q2_he_4`（"你分机当晚，一通电话都没有"）承载她的改口，写 `flags.heCaught`；但"拿通话记录质询 + E_WILL 佐证"这一动作与提示文本没有落到 UI。
5. **C2.X1 对质长姐（21:44 / 21:52 两次 109）无法实现**：本章 `characters` 不含 `yao`，且引擎无二章对质分支。长姐只通过 H4、H8、收束文本出现。
6. **调取只有 3 条**（pullMax=3，与流程 C2.A1–A3 对齐）。案件设计表的「衡 / 行程 / 何淑仪 / D3」和流程 C2.A4「会议日志 / 知行 / D3」没有做成调取，排除何淑仪与大哥改由询问 `q2_he_3`、`q2_xing_1` 承载（flag `heAlibi` / `xingAlibi`）。
7. **`CHARACTERS` 缺 `he` / `shuang` / `xing` 三个定义**（本文件按规范只写 id）。补齐前，人物面板 `D.CHARACTERS[id]` 会报错。人物图可用：何淑仪 `char_heshuyi.webp`、知行 `char_zhixing.webp`；**沈砚霜没有人物立绘**（`char_yanqiu.webp` 是沈砚秋），需补图或用剪影。
8. **`index.html` 未加载 `js/ch2.js`**，且 `renderCh1End()` 硬编码一章收尾、`ending` 未被渲染；二章的 `ending` / `next: 3` 需父任务接入后才生效。
9. **`tryAdvance()` 的二章分支仍走一章条件**（要求 `E_SCENE1` / `E_SERVICE` / `E_CALL1`，以及 `yaoAlibi` 的补问奖励）。二章真实闸门（至少持有 E_ECHO + E_GAIT）需在 `app.js` 里补。
10. **场景顺序**：剧本推荐先 B（D2 下午回忆）后 A（D3 夜），但引擎 `defaultState().scene = "A"`，玩家会先看到客房。未在数据里交换 A/B，避免与规范示例（A=客房、B=会议）冲突。
