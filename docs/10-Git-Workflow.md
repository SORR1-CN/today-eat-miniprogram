# Git Workflow

## 目录

- 工作流目标
- 分支规范
- Commit 规范
- Sprint 开发流程
- Review 规则
- 合并前检查
- 回滚与版本记录

## 说明

本文档规定项目后续使用 Git 的协作方式。当前仅完成规范设计，不执行提交、合并或发布操作。

## 1. 工作流目标

- 保持每个 Sprint 的范围清晰、变更可追踪。
- 将架构重构、功能开发、文档更新和修复区分开。
- 让 Review 能够快速判断变更是否符合当前 Sprint。
- 保留可回滚的小步提交，避免一个提交混入多个无关主题。

## 2. 分支规范

推荐使用短生命周期分支：

- `main`：可交付的稳定基线。
- `feature/sprint-3-spin-planning`：Planning 文档或设计冻结工作。
- `feature/sprint-3-spin`：Spin 设计冻结后进入的实现工作。
- `fix/<short-description>`：缺陷修复。
- `refactor/<short-description>`：不改变产品功能的结构重构。
- `docs/<short-description>`：纯文档变更。

分支名称使用小写、短语义和连字符，不使用“最终版”“最新”等不稳定名称。

## 3. Commit 规范

Commit 标题使用简短的类型前缀：

- `feat:`：新增已确认的产品功能。
- `fix:`：修复已确认的问题。
- `refactor:`：不改变产品意图的结构调整。
- `docs:`：文档变更。
- `test:`：测试或验证变更。
- `chore:`：工具链或维护性变更。

每个 Commit 应只表达一个主题。命名重构不与业务功能实现混在同一提交中；Planning 文档不与 Spin 组件实现混在同一提交中。

## 4. Sprint 开发流程

1. 阅读当前 Sprint 目标、Architecture、Spec 和相关设计文档。
2. 明确本 Sprint 的范围、禁止事项和完成定义。
3. Planning 阶段先冻结页面、组件、状态和数据接口。
4. 通过 Review 后再进入对应实现阶段。
5. 实现时保持页面、组件、工具和数据模块边界。
6. 完成静态检查、行为检查和必要的真机验证。
7. 更新 Sprint 报告与 `CHANGELOG.md`。
8. Review 通过后再合并到稳定基线。

## 5. Review 规则

Review 至少检查：

- 是否修改了当前 Sprint 明确禁止的文件或功能。
- 是否改变了已确认的 Architecture、Storage 或数据契约。
- 页面是否直接操作 Storage。
- 组件是否承担业务逻辑或跨页面状态。
- random 是否读取 Storage、默认菜单或 UI 状态。
- 是否引入未经确认的依赖、网络请求或后端能力。
- 是否包含必要的 JSDoc、错误处理和异常状态。
- 是否同步更新相关文档、报告和变更记录。

## 6. 合并前检查

- JavaScript 语法检查通过。
- JSON、页面注册和路径引用有效。
- 新增公共函数具有 JSDoc。
- 页面和组件命名与 Architecture 一致。
- 无临时文件、调试输出、密钥或无关生成物。
- 关键流程在微信开发者工具和目标设备上完成验证，或在报告中明确记录未验证原因。

## 7. 回滚与版本记录

- 结构重命名必须单独记录，确保旧路径引用可以被完整检索和替换。
- 数据结构变更必须遵守 `version` 规则，并提供迁移考虑。
- 发现 Review Fix 时优先创建独立修复提交，不重写无关历史。
- 不能使用破坏性 Git 操作覆盖未确认的用户修改。
- 每个 Sprint 结束时在 `CHANGELOG.md` 记录 Added、Changed 和 Fixed。
