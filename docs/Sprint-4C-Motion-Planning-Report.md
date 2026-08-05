# Sprint 4C Motion Planning Report

## 1. 完成内容

- 新增 `docs/MOTION_GUIDELINE.md`。
- 冻结 Wheel 从 Preparing 到 ResultCard 的完整 Motion 流程。
- 明确动画子阶段与公开 `visualState` 的映射关系。
- 冻结 Pointer 永远固定、不旋转、不参与结果计算的行为。
- 冻结 Candidate Pool 的生成、传递、锁定和下一轮刷新时机。
- 冻结 ResultCard 必须在动画完成、Pointer 对齐和 Result Reveal 之后出现。
- 冻结触觉反馈的未来时机，但本 Sprint 未实现震动。
- 同步更新 PROJECT_CONTEXT、Component Spec、UX Decision、Sprint 3 Planning、INDEX 和 CHANGELOG。

## 2. Self Check

- 公开 Wheel 视觉状态仅包含 `Idle`、`Preparing`、`Spinning`、`Stopping`、`Result`。
- Acceleration、Constant Speed、Deceleration 等仅作为 Motion 子阶段，不新增页面或组件状态。
- Candidate Pool 只允许通过页面级 `buildCandidatePool()` 生成。
- Wheel 接收 `foods`、`selectedIndex`、`visualState`、`duration`。
- 动画期间 Candidate Pool 和 selectedIndex 保持不变。
- ResultCard 不会在动画结束前出现。
- Pointer 方案保持固定纯 CSS，不新增图片资源。
- 未修改 JavaScript、WXML、WXSS、random、menuService 或 Storage。
- 未实现 rotate、CSS Animation、回弹、震动或 History。

## 3. Found Issues

- 当前实现尚未接入真实 Candidate Pool 随机策略，`buildCandidatePool()` 仍是前 8 项映射。
- `selectedIndex` 仍是后续动画开发前的占位契约。
- 当前未在微信开发者工具或真实设备验证动画节奏，Motion 数值属于后续实现的初始规划范围。
- 既有 Sprint Report 保留各阶段历史描述，不在本 Sprint 改写。

## 4. Next Boundary

后续动画开发必须复用本 Sprint 冻结的状态、Candidate Pool 生命周期、Pointer 行为、ResultCard 时机和 Props 契约。

本报告结束后停止，不进入 Sprint 4D 或动画实现。
