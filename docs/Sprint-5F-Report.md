# Sprint 5F Report

- 日期：2026-08-01
- 标题：Dynamic Wheel Refinement & Real Physics Motion

## 1. Dynamic Text Fix

- 修复了动态 Wheel 已生成独立扇区数据、但 WXML 仍将所有文字直接渲染在圆心的问题。每个盘内标签现在使用自身的 `centerAngle`、`radius`、`textPosition` 和 `textRotation` 定位。
- 标签采用逐字纵向排版，并随所在扇区沿半径方向旋转：12 点方向正常、3 点方向顺时针、6 点方向反向、9 点方向逆时针。Wheel 转动时标签随盘面一起转动，Pointer 保持固定。
- 密度策略已冻结：不超过 20 项完整显示；21 至 49 项最多约显示 20 个短标签；50 项及以上最多约显示 24 个更短标签。未显示的盘内文字不影响实时 preview，preview 始终显示完整食物名称。
- 标签布局只在 `foods` 变化时生成；旋转帧只更新 `currentRotation`、disc transform 和 motion phase，不会重建扇区或文字坐标。

## 2. Physics Motion Implementation

- Wheel 默认时长调整为 `6000ms`，并以 JavaScript 帧循环更新真实 `currentRotation`。
- 一轮运动依次经历 `Acceleration`、`Cruise`、`Deceleration` 和 `Stopping`。起步使用二次加速，中段保持短暂高速，末段使用指数曲线实现前缓后明显的自然减速。
- 运动距离由 Motion Config 的 phase/distance ratios 统一定义：加速 15%、高速 35%、减速 50%。停止阶段直接提交已计算的目标角度，无回弹、二次修正或 Pointer 动画。
- `selectedIndex` 与目标旋转角仍由页面层确定；Wheel 只基于输入的 `targetAngle` 计算本轮总旋转和视觉状态。

## 3. Motion Curve 说明

```text
静止
↓
Acceleration: 二次加速，模拟手拨起步
↓
Cruise: 短暂连续高速
↓
Deceleration: 指数自然减速，前段平缓、后段明显
↓
Stopping: 精确提交目标角度
↓
complete（一次）
```

- Pointer 始终固定，永不参与旋转或结果计算。
- 没有 linear、CSS animation、回弹、震动或预设文字轮播。每个 preview 均从当前已提交的 `currentRotation` 按当前 `sectorCount` 实时计算。

## 4. 数据流变化

```text
foods
↓
buildSectorItems()（仅 foods 变更时）
↓
dynamic sectors + 独立 label position
↓
selectedIndex / targetAngle（Spin 页面）
↓
currentRotation（物理三阶段运动）
↓
normalizeAngle() + 360 / sectorCount
↓
Pointer sectorIndex
↓
preview
↓
final selectedIndex / Result
```

Combo 中 meal、drink、snack 保持三个独立的 `foods`、rotation、Pointer index、preview 和完成事件；页面仍在三个 Wheel 都完成后才展示 ResultCard。

## 5. 修改文件列表

- `miniprogram/components/wheel/wheel.js`：新增动态极坐标标签数据、密度限制和三阶段物理进度计算。
- `miniprogram/components/wheel/wheel.wxml`：将标签渲染改为每个 sector 的独立定位容器。
- `miniprogram/components/wheel/wheel.wxss`：实现径向逐字纵向标签的基础样式与定位基准。
- `miniprogram/utils/motionConfig.js`：将 Wheel 默认时长统一为 6000ms，并按三段物理运动管理比例和减速参数。
- `CHANGELOG.md`：记录 Sprint 5E 与 Sprint 5F。
- `docs/INDEX.md`：加入 Sprint 5E、Sprint 5F 报告入口。

## 6. Self Check

- 8、20、50、100 项 Wheel 动态模拟通过：sector 数量正确，最终 preview index 等于 selectedIndex，且每轮只派发一次 complete。
- 40 项 meal、30 项 drink、50 项 snack 的 Combo 独立模拟通过：各 Wheel 的 sector、preview、selectedIndex 和 complete 均独立正确。
- 三阶段状态均在模拟中出现：`Acceleration`、`Cruise`、`Deceleration`、`Stopping`。
- 旋转过程中复用初始 `sectorItems` 数组，未重新生成扇区或文字布局。
- `node --check`：通过。
- 全项目 JSON Parse：通过。
- `git diff --check`：通过。
- Wheel 未读取 Storage、menuService 或 random；Pointer 未修改且保持固定。

## 7. Found Issues

- 当前环境未接入微信开发者工具或真机，尚需在真机确认 `writing-mode: vertical-rl` 在目标基础库上的显示一致性，以及 50/100 项 conic-gradient 的帧率与内存表现。
- 高密度 Wheel 仅保留稀疏盘内文字以避免重叠；完整名称以 Pointer 下方实时 preview 为准。后续若需要浏览全部名称，应在产品层另行设计，不在本 Sprint 扩展。
- Combo 小转盘的文本可读性受物理尺寸限制，已按密度减少盘内标签；仍需针对窄屏真机做视觉验收。

## 8. 下一阶段建议

- 优先在微信开发者工具和 iOS、Android 真机验证高密度标签方向、Pointer 对齐和 6 秒运动节奏。
- 在不改变 `currentRotation` 单一真相来源的前提下，可在后续 UX Review 中微调 phase ratios、减速指数与 Combo 停止错开时机。
- 不建议在性能基线确认前增加新的物理模型、惯性模型或业务功能。

## 9. Scope Confirmation

- 未修改 `random.js`、`menuService.js`、`storage.js`、默认菜单或 History。
- 未修改产品结构、Architecture、PROJECT_CONTEXT、Motion Guideline、Component Spec、UI Guideline、Code Style、Home、More、Food Management、History 或 About。
- 未新增 Storage、网络请求、第三方依赖、菜单导入或页面状态。
- 未改变 Pointer 固定原则，未实现 Pointer 动画、回弹、震动或新的随机算法。
- Sprint 5F 到此停止，未进入后续 Sprint。
