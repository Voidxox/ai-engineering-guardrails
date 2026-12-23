# 通用 AI 辅助开发工作流

本目录提供一套技术栈、项目架构、操作系统和交付平台无关的 AI 辅助开发工作流。它适用于需求分析、缺陷修复、功能开发、重构、接口对接、静态审计和版本交付。

## 核心目标

- 让 AI 的每一步都有明确输入、证据、产出和完成条件。
- 在写代码前完成范围、现状和外部契约确认。
- 优先最小且可验证的修改，保护无关代码与用户已有工作。
- 区分静态检查、自动化验证和真实环境验证。
- 对提交、推送、发布和破坏性操作设置明确授权门禁。

## 总流程

```mermaid
flowchart LR
    A["需求与范围"] --> B["现状发现"]
    B --> C["契约追踪"]
    C --> D["方案与计划"]
    D --> E{"方案已批准?"}
    E -- "否" --> C
    E -- "是" --> F["变更执行"]
    F --> G["分层验证"]
    G --> H{"达到交付条件?"}
    H -- "否" --> F
    H -- "是" --> I["版本控制与交付"]
    I --> J["结果报告与审计"]
```

## 四个决策门

| 决策门 | 必须满足的条件 | 未满足时 |
| --- | --- | --- |
| G0 需求就绪 | 目标、非目标、验收条件和高风险歧义已明确 | 继续澄清，不实施 |
| G1 方案批准 | 影响范围、方案取舍、验证方式已确认 | 保持只读，不实施 |
| G2 验证通过 | 约定的验证层级通过，失败已正确归因 | 修复或明确降级交付 |
| G3 交付授权 | 提交、推送、发布的目标和范围已获授权 | 只保留本地结果 |

## 如何选择入口

| 任务类型 | 建议起点 | 最低交付要求 |
| --- | --- | --- |
| 只读分析或审计 | [03 现状与契约追踪](03-discovery-and-contract-tracing.md) | 证据、影响、验证建议，不修改代码 |
| 缺陷修复 | [02 需求与范围](02-requirement-and-scope.md) | 复现证据、最小修复、回归验证 |
| 新功能或较大改造 | [01 核心工作流](01-core-workflow.md) | 方案批准、分步实施、分层验证 |
| 重构 | [04 方案与实施计划](04-solution-and-implementation-plan.md) | 行为基线、边界测试、兼容说明 |
| 外部契约变更 | [03 现状与契约追踪](03-discovery-and-contract-tracing.md) | 字段映射、兼容策略、真实样例状态 |
| 版本交付 | [07 版本控制与交付](07-version-control-and-delivery.md) | 变更归属、验证结果、目标授权 |

## 文档导航

1. [核心工作流](01-core-workflow.md)
2. [需求与范围确认](02-requirement-and-scope.md)
3. [现状发现与契约追踪](03-discovery-and-contract-tracing.md)
4. [方案与实施计划](04-solution-and-implementation-plan.md)
5. [变更执行](05-change-execution.md)
6. [验证策略](06-verification-strategy.md)
7. [版本控制与交付](07-version-control-and-delivery.md)
8. [交付与审计](08-handoff-and-audit.md)
9. [Agent、工具与协作](09-agent-tools-and-collaboration.md)

模板位于 [templates](templates/)，检查清单位于 [checklists](checklists/)，脱敏示例说明位于 [examples](examples/README.md)。

## 推荐使用方式

1. 复制 [需求契约卡](templates/requirement-contract-card.md)，先明确任务边界。
2. 对现有系统进行只读追踪，记录在 [现状追踪表](templates/current-state-trace.md)。
3. 涉及外部契约时填写 [契约映射表](templates/contract-mapping.md)。
4. 对无法从证据得出的决策使用 [决策记录](templates/decision-record.md)。
5. 方案批准后填写 [实施计划](templates/implementation-plan.md)。
6. 按 [验证记录](templates/verification-record.md) 报告真实验证层级。
7. 需要交付时填写 [交付记录](templates/delivery-record.md) 和 [最终报告](templates/final-report.md)。

## 统一术语

- **事实**：能由代码、文档、命令输出或真实样例直接证明的结论。
- **推断**：基于事实得到、但尚未经过真实运行验证的结论。
- **信息不足**：当前证据无法支持可靠结论，需要用户或外部系统补充信息。
- **验证通过**：仅指已经实际执行并通过的检查，不包含计划执行的检查。
- **外部契约**：接口、事件、数据库、配置、文件格式、第三方协议或其他系统边界。
- **交付**：提交、推送、合并、发布、部署或把结果写入外部系统。

## 工作流维护原则

- 通用主文档不写入单个项目的目录、框架、命令和分支名称。
- 项目特有规则在任务开始时通过需求契约卡和现状追踪表注入。
- 新经验先验证是否可复用，再更新主文档；一次性故障保留在项目记录中。
- 修改工作流时同步更新相关模板和检查清单。
