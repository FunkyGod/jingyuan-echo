# 终章数据报告 · ch5.js

- 文件：`实现/prototype/js/ch5.js`（经典 IIFE，`node --check` 通过）
- 章节：`id: 5`｜`num: "05"`｜`终章 · 三分钟`｜`D7 · 19:30 → 20:40`｜`静园正厅 / 董事会与机房`
- 引文：`第七把椅子空着。它在等一个人坐下，也在等一个人开口。`
- `askMax: 5`｜`pullMax: 2`｜`characters: ["yao","chen","shuang","gu"]`
- 结算：`push CH` + `Object.assign(EVIDENCE)` + `QUESTIONS[5]` + `PULLS[5]`，未覆盖既有键。

## 节点数

| 类型 | 数量 | 明细 |
| --- | --- | --- |
| 场景 | 2 | A 正厅（`scene_ch5.webp`）、B 董事会与机房（`scene_study.webp`，复用 `scene-study` + `study-*`） |
| 热点 | 7 | C5.H1 流程单第三项 / H2 屏风后十七级台阶 / H3 轮椅 / H4 风险报告 / H5 表决票 / H6 创始密钥 / H7 总电源 |
| 询问 | 12（4 人 ×3） | 长姐 3、陈迟 3、砚霜 3、顾湘 3；`askMax 5` 覆盖 4 人 |
| 调取 | 2 | `p5_sample`（衡/风险报告/沈知微）、`p5_why`（衡/风险报告/为什么） |
| 闸门 C5.G | 1（3 选项，正解 C） | A 拔电源 / B 让它念完 / C 打断它念 2006 那条 |
| 第四案三格 C5.G2 | 3 格 × 3 选项 | 第一动手者＝两个人｜五年前责任＝七个人｜椅子＝没有人 |
| 最终选择 C5.O | 5 选项 | A 审计 / B 拔电源 / C 念 2006 / D 留下 / E 合作（`hiddenUnless: "complicit"`） |
| 结局 | 6 | N01–N06 |
| 新证据 | 4 | E_FLOW、E_SAMPLE、E_VOTE、E_KEY（`E_BLINK` 复用序章，未重定义） |

## 结局映射

`CH.endings` 按规范以 A–E 为键；`CH.endingsC` 给出 C 的两条；`CH.endingsById` 是 N01–N06 全表。

| id | 选择 | kicker | 标题 | 条件（cond） |
| --- | --- | --- | --- | --- |
| N01 | C | END 01 | 在 | 三案全对 + DED1–4 + 误判 ≤2（V2 ≤1）+ 被怀疑度 ≤4 + V1/V2 |
| N02 | A | END 02 | 算法正义 | 选 A，任意变体 |
| N03 | B | END 03 | 覆盖 | 选 B，任意变体 |
| N04 | D | END 04 | 妈，我睡不着 | 选 D，任意变体 |
| N05 | C | END 05 | 第二个名字 | 选 C 但条件不足 / 被怀疑度 ≥5 / V3、V4 |
| N06 | E | END 06 | 共犯 | V1 + coveredYao + yaoShielded + DED5/6 + 长姐信任 ≥2 + 权力票 ≥3 |

每个结局都带 `note`（V1–V4 条件提示）与 `variants`（V1–V4 的在场/替换段），文本 20–25 段。

## 图片引用清单（全部为已存在文件）

| 用途 | 路径 |
| --- | --- |
| 章节卡 bg、场景 A | `./assets/images/scene_ch5.webp` |
| 场景 B | `./assets/images/scene_study.webp` |
| 证据 E_SAMPLE | `./assets/images/ev_print2006.webp` |
| E_FLOW / E_VOTE / E_KEY | 无图片，用 `glyph`（单 / 票 / 钥） |

未新增网络资源，未写内联脚本或行内事件。

## 缺口与待父任务处理

1. **`CHARACTERS` 缺 `shuang`（沈砚霜）**：`openPerson` 会读 `D.CHARACTERS[id].name/img`，缺人会直接抛错。ch2 也已用 `shuang`，需父任务一并补齐。
2. **`app.js` 未接终章**：`tryAdvance` 仍是序章/一章逻辑（前置 `E_SCENE1/E_SERVICE/E_CALL1`、`yaoAlibi` 询问门槛），把 ch5 接进来需改为 C5.G → C5.G2 → `final` → `endings` 的顺序。
3. **`renderGate` 标题写死**：弹窗 kicker「CHAPTER GATE」与标题「那三分钟是什么？」是硬编码，终章闸门文案会被覆盖，需父任务参数化。
4. **结局判定未实现**：C 需在 `endingsC.truth(N01)`／`endingsC.fallback(N05)` 间判定；E 需按 `hiddenUnless: "complicit"` 与隐藏四条件显隐；本文件只给数据与条件提示，未改 `app.js`。
5. **热点前置无引擎支持**：C5.H5 需先切场景 B、C5.H6 需先问过陈迟（C5.T2），现引擎不会锁定/隐藏热点，只在文本里提示。
6. **调取前置**：C5.A2（为什么）依赖 C5.A1，现引擎不校验；两条都产出 `E_SAMPLE`（重复给同一证据，按流程清单设计）。
7. **热点产出重复**：C5.H1 与 C5.H2 都给 `E_FLOW`（流程清单 H2 标为「E_FLOW 佐证」）；C5.H6 与询问 `q5_chen_2`、C5.H7 都给 `E_KEY`。
8. **新证据只有 4 条**（规范建议 8–12）：终章流程清单只设计 7 个热点、4 个产出（E_FLOW/E_BLINK/E_SAMPLE/E_VOTE/E_KEY），未额外造证据以免与 ch4 抢 id。
9. **三格错答的尾段效果**：写在 `feedback` 里（以「（尾段：……）」标注），没有独立 `tail` 字段；父任务若要按错答改结局尾段，需从 feedback 拆或另加字段。
10. **结局长度**：约 500–700 字/篇，低于《05-流程》的 800–1200 字目标，属原型版；`/结局全文` 的其余细节（砚霜念章程、何淑仪佛珠、沈昭明信片等）只保留了一部分。
11. **无 `ending` / `next`**：终章不接下一章，未定义收束对象；闸门正解后直接进入第四案三格与最终选择。
12. 未引用/未定义第四章证据（E_SHUTDOWN、E_PAUSE、E_LASTWORD 等），C 线的证据判定继续依赖 ch0/ch4 已定义的 id。
