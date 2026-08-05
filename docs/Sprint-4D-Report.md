# Sprint 4D Report

- 日期：2026-07-31
- 标题：Candidate Pool & Result Binding

## 1. 完成内容

### Candidate Pool

- 将 Spin 页的 `buildCandidatePool()` 从前 8 项截取改为真实候选池生成。
- 可用菜单超过 8 项时随机抽取 8 个不同食物。
- 可用菜单等于或少于 8 项时使用全部去重后的食物。
- 候选池不会复制或填充重复食物，候选数量始终不超过 8。
- Wheel 的空扇区仍由 Wheel 组件自行显示，不由页面填充食物。

### Result Binding

- 单分类流程改为从当前 `wheelFoods` 候选池调用 `randomByCategory()`。
- 随机结果通过候选池内的 `id` 计算 `wheelSelectedIndex`。
- `selectedIndex` 不再根据原始完整菜单计算。
- Wheel 组件根据 `selectedIndex` 对对应食物项进行静态高亮。

### Combo

- meal、drink、snack 分别生成独立候选池。
- Combo 分别从三个候选池独立随机，不再合并三个分类的菜单。
- Combo 使用三个独立 Wheel，各自接收对应的 `foods` 和 `selectedIndex`。

### Future Angle Contract

- 在 Spin 页面冻结 `calculateTargetAngle(candidateCount, selectedIndex)` 辅助方法。
- 方法只返回目标角度数值，输入无效时返回 `0`。
- 当前未调用动画、旋转、过渡或缓动逻辑。

## 2. Self Check

- 候选池不会包含重复 `id`：通过运行级断言验证。
- 候选池数量始终不超过 8：通过运行级断言验证。
- 单分类 `selectedIndex` 始终指向当前候选池中的结果：通过运行级断言验证。
- Combo 三个分类各自拥有独立候选池和独立结果索引：通过运行级断言验证。
- Wheel 不读取 `menuService`，只接收页面传入的 Props。
- `random.js`、`menuService.js` 和 `storage.js` 未修改。
- `node --check` 通过：Spin、Wheel、Pointer JavaScript 文件均无语法错误。
- JSON 解析通过：工程内 13 个 JSON 文件均可解析。
- `git diff --check` 通过。
- Spin、Wheel、Pointer 修改范围内未新增动画、旋转、过渡、震动或 History 持久化。

## 3. Found Issues

- 当前仍未实现真实 Wheel 旋转、减速、回弹和触觉反馈，这些内容属于后续 Motion 实现范围。
- 当前 `wheelDuration` 继续保留为静态契约值，尚未参与动画。
- Combo 三个 Wheel 当前仅提供静态视觉输入和选中高亮，尚未接入动画同步策略。

## 4. Scope Confirmation

- 未修改 `random.js`、`menuService.js`、`storage.js`、`MOTION_GUIDELINE.md` 或默认菜单数据。
- 未新增 History 写入。
- 未实现 CSS Animation、`rotate`、`transform`、easing、rebound 或 vibration。
- Sprint 5 未开始。
