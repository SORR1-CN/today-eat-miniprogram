# Sprint 5E Report

- 日期：2026-08-01
- 标题：Dynamic Wheel Architecture Upgrade

## 1. 完成内容

### Dynamic Sector Architecture

- 已移除 Spin 和 Wheel 中固定 8 扇区、固定 45 度角度、固定扇区坐标和固定空扇区的实现。
- `buildCandidatePool()` 现在返回完整去重菜单，不再对可用食物洗牌后截取 8 项；新增 food 后会自动进入对应 Wheel。
- Wheel 根据 `foods.length` 一次性生成 `sectorItems`。每个 sector 包含 `index`、`food`、`label`、`angle`、`showLabel` 和 `labelStyle`。
- Wheel 同时按动态 sector 数量生成 conic-gradient 扇区背景；旋转帧只更新 `currentRotation` 与 `discStyle`，不会重建 sector 数据。
- 当前架构支持 meal、drink、snack 后续扩展至 100 项及以上，无需修改 Wheel 或 Spin 的扇区计算逻辑。

### Pointer Synchronization

- Pointer 继续保持固定，不参与结果计算或旋转。
- Wheel 使用 `normalizeAngle(currentRotation)` 和 `sectorAngle = 360 / sectorCount` 计算当前 Pointer 对应的 `sectorIndex`。
- `sectorCount` 直接读取动态 `sectorItems.length`，因此 8、20、50、100 等不同数量下均使用同一套索引公式。
- 最终停止前先提交 `targetRotation`，再按相同索引计算逻辑派发最终 preview，确保最终 index 与 `selectedIndex` 一致。

### Live Preview

- 数据流保持为 `currentRotation` → Pointer sector index → `foods[index]` → Wheel `preview` 事件 → Spin 页面实时名称。
- preview 不读取 Storage、menuService 或 random，不修改候选池，也不预设食物切换顺序。
- Wheel 完成时只派发一次 `complete`；Spin 页面继续校验组件事件中的 `selectedIndex` 后才进入 Result。

### Text Layout

- 文字按每个 sector 的中心角以极坐标定位，并使用该角度旋转：12 点方向为正常阅读方向，3 点顺时针旋转，6 点反向，9 点逆时针旋转。
- 36 项及以下根据密度动态设置字号、文字宽度、半径和截断长度；样式使用最多两行显示与省略处理，避免超出 Wheel 边界。
- 超过 36 项时隐藏盘内文字，避免 50/100 项下不可读的文字重叠；Pointer 下方的实时 preview 仍显示当前指向食物。

### Combo Compatibility

- meal、drink、snack 继续各自持有独立的 `comboCandidatePools`、`selectedIndex`、target angle、preview 和完成状态。
- Combo 不合并三类菜单；每个 Wheel 使用自己 `foods.length` 计算动态 sectorCount 和 target angle。

## 2. Architecture Changes

旧流程：

```text
foods
↓
Fisher-Yates 后截取 8 项
↓
固定 8 sector / 45 度背景与坐标
↓
Wheel
```

新流程：

```text
foods
↓
完整去重菜单
↓
dynamic sector generation
↓
N sector Wheel
↓
currentRotation
↓
Pointer index calculation
↓
preview / selectedIndex / Result
```

- 页面层不再持有固定扇区常量，而是使用当前 Wheel 输入数组长度计算 `calculateTargetAngle()`。
- 组件层不再使用固定 CSS 扇区位置，而是根据每项 `angle` 动态生成背景和文字定位。
- `currentRotation` 仍是实时指向的唯一角度来源；动态 N 扇区只改变 sectorAngle，不改变 preview 事件链路。

## 3. Self Check

- 8 items Wheel：通过。sector 数量、Pointer index、preview、selectedIndex 和 complete 结果一致。
- 20 items Wheel：通过。动态 target angle 与最终 preview 一致。
- 50 items Wheel：通过。动态扇区、最终 Pointer index 和 Result 绑定一致；盘内文字按密度策略隐藏。
- 100 items Wheel：通过。完整菜单输入、动态 background、Pointer index、preview 和 complete 结果一致；盘内文字按密度策略隐藏。
- Combo 模拟：通过。正餐 8 项、饮品 20 项、零食 50 项各自独立计算 target angle，未合并菜单池。
- Wheel 不读取 Storage：通过静态检查。
- Wheel 不读取 menuService：通过静态检查。
- Wheel 不调用 random：通过静态检查。
- 组件职责未改变：Wheel 仅负责 foods 到视觉 sector、旋转角度和事件；Spin 继续负责随机结果、流程编排和 Result 门控。
- `node --check`：通过，20 个 JavaScript 文件。
- JSON Parse：通过，15 个 JSON 文件。
- `git diff --check`：通过。

## 4. Modified Files

- `miniprogram/components/wheel/wheel.js`：移除固定 8 sector，新增动态 sector、背景、文字定位与动态 Pointer index 计算。
- `miniprogram/components/wheel/wheel.wxml`：改为渲染动态 sector labels 与组件生成的动态背景样式。
- `miniprogram/components/wheel/wheel.wxss`：移除固定 sector 坐标，增加动态文本的两行截断与溢出约束。
- `miniprogram/pages/spin/spin.js`：传递完整去重菜单，并按单分类或 Combo 各自菜单长度计算 target angle。

## 5. Found Issues

- 当前环境未完成微信开发者工具和真机运行验证，尚需确认 50/100 sector 的动态 conic-gradient、文本隐藏策略和旋转帧率表现。
- 100 项全部显示盘内文字在当前 Wheel 尺寸下不可读，因此当前采用超过 36 项隐藏盘内文字、保留实时 preview 的策略；高密度菜单的长期展示策略需要后续 UX Review 决定。
- 100 sector 的动态 background 字符串较长，需在低性能设备评估 setData、渲染和内存表现。
- Combo 三个高密度 Wheel 同时旋转的视觉密度和帧率需要真机检查。

## 6. Scope Confirmation

- 未新增真实物理旋转、加速度模型、惯性、摩擦减速或新的动画机制；既有 Wheel Motion 流程保持不变。
- 未新增菜单导入、History、Storage 改造、网络请求、数据库、云开发或第三方依赖。
- 未修改 `random.js`、`menuService.js`、`storage.js` 或默认菜单数据。
- 未修改 Home、More、Food Management、History、About、Architecture、PROJECT_CONTEXT、Motion Guideline、Component Spec、UI Guideline 或 Code Style。
- 未进入下一 Sprint。

## 7. Next Sprint Suggestion

Sprint 5F 建议聚焦 Real Physics Motion：

- 在既有动态 N sector、selectedIndex 和实时 Pointer Preview 契约上增加加速阶段。
- 增加稳定的惯性阶段与自然减速阶段，目标整体时长约 6 秒。
- 保持 Pointer 固定、preview 实时按 `currentRotation` 计算、最终 target angle 准确对齐。
- 在进入物理 Motion 前，优先在微信开发者工具和真机验证高密度 Wheel 的渲染性能与可读性。
