# 下一步交接

## 当前状态

- 已完成 `fix/compact-desktop-replay-ux` 分支上针对真实桌面可视区的 4 项修复与盲选体验打磨：
  - 将浏览器标签页标题更新为 `血战到底 · 实战打谱`（[index.html](../index.html)）；
  - 消除 [boboGame3.ts](../src/replay/cases/boboGame3.ts) 顶栏局名、各步 `tableEvent` 与 [GuidedReplayStage.tsx](../src/components/GuidedReplayStage.tsx) 未作答圆点提示的提前剧透；
  - 重构 [style.css](../src/style.css) 牌桌中上部文字对比度、本家副露与手牌左右并排布局、单行定缺按钮与单行提示条，优先保障 `1280×630` 矮屏净可视区全状态不挤不裁切；
  - 将「**首检 `1280×630` + 常规 `1440×900`**」双视口与 5 类状态走查基准固化进 [AGENTS.md](../AGENTS.md) 与 [ENGINEERING.md](ENGINEERING.md)。

## 下一步建议

1. **小斯实机验收**：在当前分支 `fix/compact-desktop-replay-ux` 实机走一遍第 3 局，确认 `1280×630` 真实窗口观感满意后再合回 `main`。
2. **扩充对局库至 3 局**：拆入 `BV1n2VA61EeZ` 第 1 局（清一色换宽听）与第 2 局（清一色听口二选一），增加顶栏选局切换器。

## 阻塞项

- 无阻塞。

## 完成标准

- 完整通过 `npm run check`（格式、Lint、TypeScript、文档守卫、全量 Vitest 单测与生产构建），并在 `1280×630`（首检）与 `1440×900`（常规）双视口下完成定缺、盲选、展开对照、跳过步、复盘总结全状态目视复验（0 控制台报错、无遮挡截断）。
