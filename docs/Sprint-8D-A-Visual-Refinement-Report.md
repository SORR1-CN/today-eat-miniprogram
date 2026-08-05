# Sprint 8D-A Visual Refinement Report

## 1. 完成结果

本 Sprint 将 Sprint 8D 的视觉方向进一步收敛为两套明确的材质语言：

- Light：钛白釉面、柔和陶瓷色、暖珊瑚行动色。
- Dark：中性石墨灰背景、金属表盘、银灰主行动按钮、少量珊瑚强调。

设计使用现有微信小程序 Design System 和 `ui-design` 工作流完成，没有引用外部组件或视觉模板。核心记忆点是同一 Wheel 在两种主题下分别呈现“陶瓷餐盘”和“精密金属表盘”，而不是简单明暗切换。

## 2. 修改文件

- `miniprogram/styles/design-system.wxss`
  - 重建 Light/Dark 背景、Surface、Wheel、Pointer、Logo 和主按钮材质 Token。
- `miniprogram/components/wheel/wheel.js`
  - 仅更新 Light Wheel 的视觉 fallback 色值；未改 sector、label 或 rotation 计算。
- `miniprogram/components/wheel/wheel.wxss`
  - 增加单层主题材质高光、Wheel 标签阴影 Token 和中心轴层级。
- `miniprogram/components/pointer/pointer.wxss`
  - 使用 `translateX(-50%)` 精确居中，并建立外缘、主体、强调色三层视觉。
- `miniprogram/utils/motionConfig.js`
  - 调整 5 秒运动的阶段比例、距离比例和减速指数。
- `miniprogram/pages/spin/spin.wxss`
  - Error 重试按钮接入主题主按钮表面。
- `miniprogram/pages/food/food.wxss`
  - 添加、保存和空状态主按钮接入主题主按钮表面。
- `miniprogram/pages/history/history.wxss`
  - 空状态主按钮接入主题主按钮表面。
- `docs/Sprint-8D-A-Screenshots/*`
  - 微信开发者工具运行截图。
- `docs/Sprint-8D-A-Visual-Refinement-Report.md`
  - 本报告。

## 3. Design Decision

### Light

- 背景由泛绿暖灰改为钛白纵向材质，保持内容读取干净。
- Wheel 六色使用钛白、香槟、雾蓝、鼠尾草、柔和珊瑚和灰紫。
- Wheel 通过一层径向釉面高光、内阴影和暖白轮缘形成餐盘质感。
- Pointer 以钛白为主体，珊瑚只保留为中央短线，不再是一整块亮色三角。
- 主按钮降低珊瑚饱和度，保留温暖感但减少亮橙感。

### Dark

- 背景改为 `#303033 -> #242426 -> #1C1C1E` 的中性石墨渐变，不再有墨绿或蓝绿色偏。
- Surface 使用 `#28282B`、`#303034` 等中性灰，边框和文字层级同步去色相。
- Wheel 改用银灰、钛灰、枪灰、暗铜、深蓝灰和石墨色，不复用 Light 的彩色暗化版本。
- Wheel 使用单层斜向金属反射，中心轴改为银灰金属面。
- 主按钮使用银灰表面和深色文字；珊瑚仅用于结果强调、状态线和 Logo 小细节。
- Logo 使用银灰主体、深色餐盘线和珊瑚 Pointer/中心点，不再与主按钮同色。

## 4. Pointer 修正

旧定位使用 `left: 50% + margin-left: -34rpx + scale()`。本次改为：

```text
left: 50%
transform: translateX(-50%) scale(var(--pointer-scale))
transform-origin: 50% 0
```

单轮大 Wheel 与 Combo 三 Wheel 的开发者工具截图均确认 Pointer 位于 Wheel 顶部中心径向线上。Pointer 仍是独立固定组件，不参与 Wheel rotation。

## 5. Animation 变化

总时长保持 `5000ms`，未增加等待。

| 配置 | Sprint 8D | Sprint 8D-A |
|---|---:|---:|
| Acceleration 时间 | 12% | 9% |
| Cruise 时间 | 16% | 13% |
| Deceleration 时间 | 72% | 78% |
| Acceleration 距离 | 10% | 9% |
| Cruise 距离 | 26% | 25% |
| Deceleration 距离 | 64% | 66% |
| Deceleration exponent | 2.8 | 2.3 |

新参数使阶段交界速度接近连续：加速结束、巡航、减速开始的归一化角速度约为 `2.00 / 1.92 / 1.95`。按 6 圈基础旋转估算，最后 1 秒仍保留约 `62°`，最后 0.5 秒保留约 `13°`，形成可见的“慢下来 -> 滑过最后几格 -> 停止”。

运动算法、目标角、停止扇区和完成事件均未改变，仅调整已有配置参数。

## 6. 性能影响

- 未新增图片、字体、依赖或网络资源。
- 未增加 Splash、定时等待或 App 初始化任务。
- Wheel 材质只增加一个 CSS 伪元素和一层主题渐变。
- Pointer 和按钮反馈仍使用 `transform`、颜色和阴影。
- Wheel 总运动时长保持 5 秒，帧更新和 `setData` 链路未改变。

## 7. Validation

### 环境

- 微信开发者工具 Stable `v2.01.2510290`
- 项目：`<PROJECT_ROOT>\miniprogram`
- 模拟器：<SIMULATOR_DEVICE>
- 日期：2026-08-03，Asia/Shanghai
- 验证方式：现有 IDE 实例热编译、模拟器实际点击、主题切换、Spin/Combo 运行、Problems 面板和截图观察。

CLI `auto` 因已有 IDE 实例在 34 秒内未返回；未关闭用户实例。项目仍由现有开发者工具实例完成热编译与实际运行，Problems 面板显示“目前尚未在工作区检测到问题”，状态栏 Error/Warning 为 0/0。

### 运行结果

| 场景 | 结果 | 说明 |
|---|---|---|
| Dark Home | PASS | 石墨灰背景、银灰主入口、双色 Logo 正常。 |
| Light Single Idle | PASS | 陶瓷 Wheel、钛白 Pointer 和珊瑚按钮正常。 |
| Light Single Late Deceleration | PASS | 约 4.2 秒时仍处于减速与 Preview 更新状态。 |
| Light Single Result | PASS | Wheel 停止、Preview 和 Result 正常。 |
| Dark Single Idle | PASS | 金属表盘、中心轴、Pointer 中心线和按钮正常。 |
| Dark Combo Late Deceleration | PASS | 三个 Wheel 同时运行，布局和 Preview 正常。 |
| Dark Combo Result | PASS | 三个结果完整展示，主次按钮层级正常。 |
| Theme switch | PASS | Light/Dark 立即切换；验收结束恢复 Dark。 |
| Dynamic menu | PASS | 默认 `meal=100`、`drink=80`、`snack=80` 正常运行；视觉代码无固定数量分支。 |
| Sound event chain | PASS* | 单轮和 Meal Combo 的 `sectorchange -> playTick()` 绑定未修改；Drink/Snack 仍无声音绑定。实际扬声器听感未独立确认。 |

### 截图

核心截图位于 `docs/Sprint-8D-A-Screenshots/`：

- [dark-home.png](Sprint-8D-A-Screenshots/dark-home.png)
- [dark-single-idle.png](Sprint-8D-A-Screenshots/dark-single-idle.png)
- [dark-combo-late-deceleration.png](Sprint-8D-A-Screenshots/dark-combo-late-deceleration.png)
- [dark-combo-result.png](Sprint-8D-A-Screenshots/dark-combo-result.png)
- [light-single-idle.png](Sprint-8D-A-Screenshots/light-single-idle.png)
- [light-single-late-deceleration.png](Sprint-8D-A-Screenshots/light-single-late-deceleration.png)
- [light-single-result.png](Sprint-8D-A-Screenshots/light-single-result.png)

### 静态检查

- `node --check`：PASS，23 个 JavaScript 文件。
- JSON Parse：PASS，15 个 JSON 文件。
- Motion config sum：PASS，时间比例与距离比例均为 `1`。
- `git diff --check`：PASS；仅有仓库既有 LF/CRLF 提示。

## 8. 未修改业务确认

本 Sprint 未修改：

- `random.js`
- `menuService.js`
- `historyService.js`
- `storage.js` 与 Storage 结构
- Wheel 数据结构
- sector generation
- `centerAngle`、`sectorAngle`、`radius`、`labelPosition`
- `currentRotation` 数据结构与唯一来源原则
- Pointer index 计算
- Preview 事件
- `selectedIndex`
- Physics Motion 数据逻辑
- Result 状态机
- Sound Service 与音效触发逻辑

Sprint 8D-A 完成，停止进入下一 Sprint。
