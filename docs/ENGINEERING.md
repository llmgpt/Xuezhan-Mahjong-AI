# 开发与反馈回路

把目标、边界、验证方式与防退化规则固化到仓库和自动化检查中，不依赖人工“自觉记住”。

## 文档职责与生命周期

| 文档                                  | 职责                             | 维护方式               |
| ------------------------------------- | -------------------------------- | ---------------------- |
| [AGENTS.md](../AGENTS.md)             | 代理总入口与核心约束             | 仅放导航与硬规则       |
| [README.md](../README.md)             | 目标、运行命令与当前状态         | 随默认行为更新         |
| [PROJECT_PLAN.md](PROJECT_PLAN.md)    | 产品定位、已建成能力与下一步计划 | 决定变化时直接改写     |
| [RULES_V1.md](RULES_V1.md)            | 本地规则与算账基准               | 保持路径不变           |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | 技术栈与精简后的模块边界         | 模块增删时同步更新     |
| [NEXT_STEPS.md](NEXT_STEPS.md)        | 当前状态、下一步任务与完成标准   | **覆盖写**，上限 60 行 |

## 验证门禁

1. **先测后改**：规则、算账或牌谱校验改动先写代表性测试，确保每份实战牌谱通过 `validateGuidedReplay` 的牌数守恒与合法性检查。
2. **目视确认**：排版、牌面、浮标与弹窗改动须在桌面端真实浏览器渲染后目视确认无遮挡、无截断、0 控制台报错。
3. **提交前全检**：运行 `npm run check`，一次性执行 Prettier 格式检查、ESLint、TypeScript 类型、`npm run check:docs`、Vitest 单元测试与 `vite build` 生产构建。CI（`.github/workflows/check.yml`）同步运行 `npm run check`。
