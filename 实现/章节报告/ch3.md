# 第三章 · 低价值者 —— 数据交付报告

文件：`实现/prototype/js/ch3.js`（IIFE 经典脚本，push `CH` 到 `GAME_DATA.CHAPTERS`，合并 `EVIDENCE` / `QUESTIONS[3]` / `PULLS[3]`）

## 一、节点数

| 类型 | 数量 | 明细 |
| --- | --- | --- |
| 热点 | 11 | `C3.H1`–`C3.H11`（场景 A 5 个：H1–H5；场景 B 6 个：H6–H11），与 `流程/游戏流程清单.md` 第三章逐条对齐 |
| 询问 | 12 | 4 人 × 3 问：`zhao`（3）、`zhimian`（3）、`xing`（3）、`yao`（3），覆盖 C3.T1–T4 |
| 调取 | 3 | `p3_stamp`（除名时间戳）、`p3_maintenance`（维护窗口）、`p3_voice`（语音批次），覆盖 C3.A1–A3 |
| 指认 | 3 格 | 手法 / 凶手 / 动机，每格 3 选项、各 1 个 `ok` |
| 收束 | 1 | `ending.next = 4`，4 段文本，含「可我们都还在听」与系列追问 |

章节字段：`id=3`、`num="03"`、`title="第三章 · 低价值者"`、`date="D5 · 夜 20:10"`、`place="后院旧酒窖 / 灵堂 · 沈昭房间"`、`quote="这里有个承重墙。你们都没看见。"`、`bg=scene_ch3.webp`、`askMax=5`、`pullMax=3`、`characters=["zhao","zhimian","xing","yao"]`、`accuse` 完整。

## 二、证据数

新增 **10** 条（未与 `data.js` 已有 id 冲突，脚本内校验 `D.EVIDENCE[k]` 未被覆盖）：

| id | 名称 | 载体 | 对应热点/节点 |
| --- | --- | --- | --- |
| `E_TIMESTAMP` | 早到的除名通知 | img `ev_carwatch.webp` | C3.H1 / C3.A1 |
| `E_TRUNK` | 后备箱里的诈死道具 | glyph 箱 | C3.H2 |
| `E_MAINT` | 早到十五分钟的维护会话 | glyph 修 | C3.H3 / C3.A2 |
| `E_REGEn` | REGEN-17 · 三段语音 | glyph 批 | C3.H4 / C3.A3 |
| `E_SHOE` | 台阶上的两种鞋印 | glyph 印 | C3.H5 |
| `E_TAPE20` | 沈昭的旧录音笔 | glyph 带 | C3.H6 |
| `E_WHO` | 20:40 的目击 | glyph 目 | C3.H7 / C3.T1 |
| `E_BLACKMAIL` | 「家庭聚会」里的勒索 | glyph 索 | C3.H9 |
| `E_LEDGER` | 并排转发的三张 D 级 | glyph 账 | C3.H10 |
| `E_FREEZE` | 股份冻结通知 | glyph 冻 | C3.H11 |

另 **引用不重定义** 1 条：`E_POWER`（`data.js` 序章「七把椅子」），由 C3.H8 给出。

实现覆盖的剧本要点：知远诈死（H2）、车机通知早于判决（H1）、后备箱（H2）、维护会话 19:48 开启 / 20:03 本人才到 / 侧门 20:07·20:44 刷 XZH-01（H3 + `p3_maintenance`）、三段语音同批次 REGEN-17 / 第三段 SZY-02 / 播放者 XZH-01（H4 + `p3_voice`）、41/42 两种鞋印（H5）、沈昭目击 20:40 袖口有灰（H7 + `q3_zhao_2`）、灵堂座位（H8）、勒索录音（H9）、冻结通知与第 7 条（H11）。

## 三、图片引用

| 文件 | 用途 |
| --- | --- |
| `./assets/images/scene_ch3.webp` | 章节卡 `bg` + 场景 A（酒窖）`scene.img` |
| `./assets/images/tex_wall.webp` | 场景 B（灵堂 / 沈昭房间）`scene.img`，`cls: "scene-study"` |
| `./assets/images/ev_carwatch.webp` | `E_TIMESTAMP` 卡面 |

三个文件均已在 `实现/prototype/assets/images/` 存在（脚本内已校验）。其余 9 条证据用 glyph，不引用新图片；未新增外部网络资源。

## 四、已知缺口

1. **三个关键选择无法落数据**：`C3.K1`（当众指认长姐）、`C3.K2`（录音怎么用）、`C3.K3`（支持沈昭继承）都需要 `app.js` 的 `choices()` 里新增 `choice` 组（现有仅 `rec` / `shoe` / `gu` / `intro`）。规范禁止新增未定义 `choice`、也禁止改 `app.js`，因此本文件只用 `flag` 留痕（`yaoVoiceAdmitted`、`zhaoSawXing`、`xingClaimsOffice`、`xingDeniedCellar`、`zhimianAsked`）。**需要父任务在 `app.js` 增加 choice 组后，由 `q3_yao_3` / `C3.H6` / `C3.H11` 挂接 `yaoAccuse|yaoShielded`、`recordingPublic|recordingHidden`、`zhaoAlly`。**
2. **`C3.X1` 对质缺引擎入口**：`app.js` 的对质按钮硬编码在「`id === "yao"` + `E_SERVICE` + `yaoAlibi`」，第三章「用目击质询大哥 → 沉默三秒 / E_SHOE 升级」无法触发。数据侧已备好前置（`E_WHO` + `q3_xing_3` 的 `xingDeniedCellar` + `q3_xing_1` 的 `xingClaimsOffice`），需父引擎加通用对质入口。
3. **系列追问（不计分）无 UI 承载**：`app.js` 的指认界面不放这类追问，只能写进 `ending.text`（已写成「同一套盲区，被不同的人各用了一次」）。
4. **`E_SHIFT` 半证实未挂 `gives`**：`C3.T2` 应产出 `E_SHIFT 半证实`，但该 id 由第二章数据文件负责定义，仓库目前还没有 `ch2.js`，为避免悬空 id 只写了 `flag: "zhimianAsked"`。`ch2.js` 落地后建议给 `q3_zhimian_2` 补 `gives: ["E_SHIFT"]`。
5. **`E_POWER` 章节标签仍是序章**：沿用 `data.js` 里的定义（`chapter: 0`、`img: scene_ch5.webp`），第三章 H8 只做引用，因此卡面会显示为序章证据。若不接受，需要父任务给证据卡加「多章共用」策略或允许第三章覆盖同一 id。
6. **人物数据未补齐**：`CHARACTERS` 目前只有 `wu/chen/yao/gu`，本文件用到的 `zhao` / `zhimian` / `xing` 需父任务补 `name / role / img / line`（现有可用图：`char_shenzhao.webp`、`char_zhixing.webp`；沈知勉暂无立绘）。
7. **无新证据图**：9 条证据只有 glyph，没有卡面图（现有素材里没有行李箱、面板、鞋印、录音笔、冻结通知的对应图）。
8. **场景 B `extra` 留空**：可用 `bg_portraitframe_v01.svg` / `bg_flowers_v01.svg` 做灵堂静态布置，但绝对定位的 `<img>` 易与 6 个热点重叠，故留空交由父任务决定。
9. **结局渲染未接**：`app.js` 的 `resumeGame()` 只认 `chapter === 1`（`renderCh1End`）和序章，第三章 `ending` 需父任务接入；`ending.next = 4` 已就位。
10. **询问额度偏紧**：`askMax = 5` 对 12 条问题，单轮必然问不完（规格要求每人 2–3 问，符合设计），但排除长姐的关键口供只挂在 `q3_zhimian_3` 上，若玩家没问会缺一条排除路径（`p3_maintenance` 的侧门记录仍可独立锁定大哥）。

## 五、校验

- `node --check 实现/prototype/js/ch3.js` → 通过。
- 加载 `data.js` + `ch3.js` 后脚本自检：章节字段齐全；11 个热点 id 正确、坐标均在 0–1、每个 4 行文本；10 条新证据无重复定义；12 条询问 id 全局唯一、`gives` 全部指向已存在证据；3 条调取 `gives` 可解析；三格各 1 个正确项；`ending.next = 4`。
- 未修改 `app.js` / `index.html` / `data.js` / `ch0` / `ch1` / `ch2`。
