# AI Engineering Guardrails

一套面向实际业务项目的 **AI 辅助开发工程约束与质量检查集合**，不绑定具体前后端框架，重点解决 AI 参与中大型存量项目时常见的四个问题：

1. **接口字段靠猜**：文档与代码不同步时，AI 按字面意思补全字段或误改计算口径；
2. **改动失控**：修改一个需求时顺手重构相邻代码，或在脏工作区 `git add -A` 带入未完工草稿；
3. **验证口径混乱**：把“构建成功”或“Mock 测试全绿”当成“真实环境联调通过”；
4. **规范退化**：靠人工 Code Review 盯不住多模块表格样式、权限用法或静态资源体积膨胀。

本仓库由真实资金后台与多端业务系统的日常实践整理脱敏而成，可直接复制到现有项目中裁剪使用。

---

## 目录说明

```text
ai-engineering-guardrails/
├── README.md                          # 使用说明
├── AGENTS.template.md                 # 放进业务仓库根目录的 AI 编码约束模板
├── LICENSE                            # MIT
├── workflow/                          # 通用开发流程（23 份文档，不绑定语言与框架）
│   ├── README.md                      # 8 阶段流程、G0–G3 检查点与术语说明
│   ├── 01-core-workflow.md            # 核心流程与小改动裁剪规则
│   ├── 02-requirement-and-scope.md    # 需求边界与 G0 检查
│   ├── 03-discovery-and-contract-tracing.md  # 现状追踪与外部契约核对
│   ├── 04-solution-and-implementation-plan.md # 最小方案与 G1 检查
│   ├── 05-change-execution.md         # 最小改动执行、状态与错误处理
│   ├── 06-verification-strategy.md    # L1/L2/L3 验证分层与失败归因（G2）
│   ├── 07-version-control-and-delivery.md    # 脏工作区白名单提交与 Worktree 同步（G3）
│   ├── 08-handoff-and-audit.md        # 审计记录与工程交接格式
│   ├── 09-agent-tools-and-collaboration.md   # 工具优先级与多 Agent 协作边界
│   ├── checklists/                    # 3 份执行清单（共 78 条：变更前27 / 提交前23 / 交付前28）
│   ├── templates/                     # 9 份空白记录模板
│   └── examples/                      # 4 类脱敏场景说明
└── examples/
    └── prebuild-table-guard/          # 零依赖可运行的 Vue SFC 构建期表格检查示例
        ├── check-price-tables.mjs     # 检查脚本（可接入 package.json prebuild）
        ├── check-price-tables.test.mjs# node:test 自动化测试
        └── fixtures/                  # 合规样例与违规样例
```

---

## 快速使用

### 1. 给你的仓库加上基础约束
把 [`AGENTS.template.md`](./AGENTS.template.md) 复制为目标仓库根目录的 `AGENTS.md`，补上你项目的目录结构和测试/构建命令。

### 2. 运行构建期检查示例（Node 18+，无需安装依赖）
```bash
cd examples/prebuild-table-guard

# 运行单元测试（验证合规放行、违规按行号拦截）
npm test

# 检查合规组件（退出码 0）
npm run check:good

# 检查违规组件（退出码 1，打印违规行号和原因）
npm run check:bad
```

### 3. 按需使用流程文档
- **小改动 / 明确修复**：看现状 → 最小改动 → 跑定向测试即可，不必套全套模板。
- **外部接口迁移 / 资金或权限逻辑 / 跨模块重构**：按 `workflow/` 中的 G0 需求契约卡、契约映射表、验证记录与 G3 白名单交付逐步核对。

---

## 四条基本红线

1. **事实、推断、未知分开写**，接口或状态码未确认前不靠猜实现；
2. **L1（单测）/ L2（构建与 Mock）通过不代表 L3（真实后端联调）通过**；
3. **有副作用的写请求超时按“结果待核对”处理**，不默认自动重试；
4. **并行工作区禁用 `git add -A`**，按业务模块显式选文件提交，并在干净工作树完成同步验证。

---

## License

[MIT](./LICENSE)
