# Sprint 4D Review Fix Report

- 日期：2026-07-31
- 标题：Candidate Pool & Angle Contract Engineering Quality

## 1. 完成内容

### Candidate Pool

- 确认 `buildCandidatePool()` 使用复制数组后的 Fisher–Yates Shuffle。
- 每个位置只进行一次等范围交换，候选进入前 8 项的概率保持一致。
- 继续按 `id` 去重，不复制或填充重复食物。
- 候选池数量始终不超过 8，候选数量调整时无需修改洗牌算法主体。
- 保持候选池生成职责位于 Spin 页面，不修改 `random.js`。

### Angle Contract

- 将 `calculateTargetAngle(candidateCount, selectedIndex)` 提升为页面文件内的独立纯函数。
- 函数不读取 Page data、组件状态、Wheel、visualState 或 Storage，也不依赖 `this`。
- 函数不修改外部变量，只根据输入返回确定性的 Number。
- `candidateCount <= 0`、`selectedIndex < 0` 或 `selectedIndex >= candidateCount` 时统一返回 `0`。
- 函数不包含动画、旋转、缓动、回弹、震动、CSS 或 transform 逻辑。

## 2. Self Check

- Candidate Pool 使用 Fisher–Yates Shuffle：通过代码核对确认。
- Candidate Pool 不存在重复 `id`：通过运行级断言验证。
- Candidate Pool 数量始终 `<= 8`：通过运行级断言验证。
- `calculateTargetAngle()` 为纯函数：通过独立函数定义和无副作用代码核对确认。
- Angle Contract 不依赖页面状态：通过代码核对确认无 `this`、`data` 或组件访问。
- 非法输入统一返回 `0`：通过运行级断言验证。
- 未修改 `random.js`、`menuService.js` 或 `storage.js`。
- 未新增动画、震动、History 或 Storage 操作。
- `node --check` 通过。
- JSON 检查通过：工程内 13 个 JSON 文件均可解析。
- `git diff --check` 通过。

## 3. Found Issues

- 真实 Wheel 旋转和停止角度应用仍未实现，保留给 Sprint 5。
- 当前角度函数只冻结计算契约，不改变现有静态 Wheel 行为。

## 4. Scope Confirmation

- 未修改 `random.js`、`menuService.js`、`storage.js`。
- 未修改 Wheel、Pointer、WXML、WXSS 或 Motion Guideline。
- 未新增 History、动画、震动或其他产品功能。
- 未进入 Sprint 5。
