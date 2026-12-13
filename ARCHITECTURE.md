# 架构说明

> 本文记录精简为「实战打谱」专用项目后的技术栈与模块边界；运行命令见 [README](README.md)。

## 技术选择

采用纯前端 **TypeScript + React + Vite**（零后端、零 Pyodide/重型运行时），生产构建产物仅数百 KB。规则判定、向听/有效进张算账、牌谱校验与桌面端界面分层解耦。

```mermaid
flowchart LR
    Case["实战牌谱数据 src/replay/cases/"] --> ReplayEngine["牌谱校验与算账 src/replay/engine.ts"]
    Rules["规则与计分核心 src/game/"] --> Breakdown["扣桌牌算账 src/components/tileBreakdown.ts"]
    Breakdown --> ReplayEngine
    ReplayEngine --> UI["打谱牌桌与三方对照 GuidedReplayStage"]
    Tiles["本地 SVG 牌面与头像"] --> UI
```

## 模块边界

| 目录 / 文件                                                                   | 职责                                                                                               |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `src/game/tiles.ts`、`rules.ts`、`scoring.ts`、`game.ts`、`view.ts`           | 27 张万/条/筒牌定义、和牌判定、听牌与番型底算、受限公开视图 `PlayerView`                           |
| `src/game/advice.ts`、`openingAdvice.ts`                                      | 向听估算（标准型 + 七对）、公开现张计数 `candidatePublicCounts` 与三门定缺对比                     |
| `src/components/tileBreakdown.ts`                                             | 按本家手牌 + 全桌已现公开牌实时扣减余张，计算每一候选的向听、进张、听牌底算与纯牌效最优标记        |
| `src/replay/types.ts`、`engine.ts`                                            | 实战打谱数据结构、牌数守恒与衔接校验 `validateGuidedReplay`、单步三方对照评估 `evaluateReplayStep` |
| `src/replay/cases/`                                                           | 逐帧核对后的公开实战对局牌谱（当前内置 `boboGame3.ts`）                                            |
| `src/components/MahjongTile.tsx`、`PlayerAvatar.tsx`、`GuidedReplayStage.tsx` | 本地 SVG 牌面、四家牌桌布局、先想后选交互、就地三方对照栏与整局总结面板                            |
| `scripts/check-docs.ts`、`docGuardrails.ts`                                   | 文档行数、目录整洁度与相对链接完整性门禁                                                           |

## 相关文档

- [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md)：产品定位与后续迭代方向。
- [docs/RULES_V1.md](docs/RULES_V1.md)：本地规则与算账基准。
- [docs/ENGINEERING.md](docs/ENGINEERING.md)：开发与验证流程。
