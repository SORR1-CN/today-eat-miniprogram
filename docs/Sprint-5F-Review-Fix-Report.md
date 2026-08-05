# Sprint 5F Review Fix Report

- 日期：2026-08-01
- 标题：Random Stop Angle & Full Dynamic Text Layout

## 1. Random Stop Angle Design

- 页面层继续只负责随机结果和中心 `targetAngle`，不修改 `selectedIndex`、随机算法或候选池。
- Wheel 在开始每一轮视觉旋转时，以当前动态 `sectorCount` 计算 `sectorAngle`，并在目标扇区中心的 `sectorAngle * 0.35` 安全范围内生成一次随机偏移。
- `resolvedTargetAngle` 仅用于 Wheel 的最终视觉停止位置；该偏移严格小于半个扇区角度，因此固定 Pointer 在停止时仍指向同一个 `selectedIndex`。
- preview 和 Result 继续由同一条 `currentRotation` → Pointer index → food 的链路驱动。停止阶段提交随机后的真实目标角度，最后一次 preview 与 Result 保持一致。

```text
selectedIndex
↓
页面中心 targetAngle
↓
Wheel: sectorAngle + random safe offset
↓
resolvedTargetAngle
↓
targetRotation / currentRotation
↓
Pointer sectorIndex
↓
preview / Result
```

## 2. Text Layout Redesign

- 每个 food 均生成一个 sector label，不再按数量隐藏盘内文字。
- 每个 sector 现在显式包含 `centerAngle`、`sectorAngle`、`radius`、`labelPosition` 和 `labelRotation`，标签坐标始终按本扇区中心线计算，不共享固定坐标。
- 标签保持径向逐字纵向排版；文本布局只在 `foods` 变化时生成。Wheel 旋转帧只更新 `currentRotation`、disc transform 和 motion phase，不重建标签。
- 密度适配按 `sectorAngle` 决定：大扇区显示完整或较长名称；中等扇区缩小字号、限制字符数量；小扇区进一步缩小字号并截断为短标签。所有 sector 仍保留文字，完整名称由实时 preview 显示。

## 3. Modified Files

- `miniprogram/components/wheel/wheel.js`
  - 增加目标扇区内的随机停止角计算与 `resolvedTargetAngle`。
  - 增加 `sectorAngle`、`labelPosition`、`labelRotation` 扇区描述字段。
  - 移除标签隐藏步长，改为全量标签加基于 sectorAngle 的文本密度约束。
- `CHANGELOG.md`
  - 记录 Sprint 5F Review Fix。
- `docs/INDEX.md`
  - 增加 Review Fix 报告入口。
- `docs/Sprint-5F-Review-Fix-Report.md`
  - 记录本次实现、验证与遗留限制。

## 4. Self Check

- 同一 40 项 Wheel、相同 `selectedIndex` 模拟 10 次：10 个停止角度均不同。
- 上述 10 次停止角度均位于目标扇区中心的 `± sectorAngle * 0.35` 范围内，未跨越相邻扇区。
- 每次模拟的最终 preview index、`complete.selectedIndex` 和预期 `selectedIndex` 一致；每轮只派发一次 complete。
- 20、30、40、50、100 项 Wheel 均生成与 foods 数量相同的标签集合，所有标签拥有中心角、扇区角、坐标和旋转数据。
- 40 项 meal、30 项 drink、50 项 snack 使用各自独立 foods 与 sectorCount，未合并候选池；Combo 完成门控与页面流程未修改。
- 旋转期间未重建 `sectorItems`，Pointer 未修改且保持固定。
- `node --check`、全项目 JSON Parse、`git diff --check`：通过。

## 5. Remaining Issues

- 当前环境无法在微信开发者工具和真机直接验收。`writing-mode: vertical-rl`、50/100 项盘内短标签的实际可读性，以及 100 项 conic-gradient 的帧率仍需在 iOS、Android 真机验证。
- 100 项时每个扇区的可用物理空间有限，盘内文字已完整生成但会使用极短截断名称；Pointer 下方 preview 是完整名称的唯一阅读来源。
- 随机停止偏移当前由 Wheel 视觉层使用 `Math.random()` 生成，仅影响停靠位置，不参与食物随机结果。若未来需要可复现的动画回放，应在不影响结果随机的前提下另行设计视觉随机种子。

## 6. Scope Confirmation

- 未修改 `random.js`、`menuService.js`、`storage.js`、菜单数据、History、页面结构或 Pointer 固定原则。
- 未新增 Storage、网络请求、第三方依赖、业务功能、页面状态或新的食物随机算法。
- 未增加回弹、二次修正、Pointer 动画或伪造 preview；Wheel 仍以 `currentRotation` 作为实时指向的唯一数据源。
- Sprint 5F Review Fix 到此停止，未进入下一 Sprint。
