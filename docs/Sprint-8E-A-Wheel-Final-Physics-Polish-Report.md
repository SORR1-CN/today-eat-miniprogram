# Sprint 8E-A Wheel Final Physics Polish Report

## 1. 修改文件

- `miniprogram/utils/motionConfig.js`
  - 仅调整 Wheel Motion 的阶段时间、距离分配和曲线参数。
- `miniprogram/components/wheel/wheel.js`
  - 本 Sprint 复核了现有四阶段插值、Pointer index、Preview 和 `sectorchange` 链路，未修改文件。
- `docs/Sprint-8E-A-Wheel-Final-Physics-Polish-Report.md`
  - 本 Sprint 报告。
- `docs/Sprint-8E-A-Screenshots/`
  - 保存编译、Light/Dark 单轮、Light Combo 和 Glide 状态截图。

未修改 WXML、WXSS、Pointer、Theme、Sound 或任何业务数据文件。

## 2. Motion 参数变化

总时长保持 `5000ms`，只是把后段重量感从 Cruise/短 Glide 重新分配到更长的减速与 Glide：

| 阶段 | Sprint 8D-B | Sprint 8E-A | 作用 |
|---|---:|---:|---|
| Acceleration | 400ms / 8% | 350ms / 7% | 快速但不突兀地进入旋转 |
| Cruise | 2000ms / 40% | 1700ms / 34% | 保留高速反馈 |
| Deceleration | 1800ms / 36% | 1750ms / 35% | 前缓后明显的惯性消耗 |
| Glide | 800ms / 16% | 1200ms / 24% | 拉开最后 tick 间隔并自然停住 |

距离分配：

| 阶段 | 距离比例 | 6 圈下的角度 |
|---|---:|---:|
| Acceleration | 5.2% | 112.32deg |
| Cruise | 50.0% | 1080deg |
| Deceleration | 39.8% | 859.68deg |
| Glide | 5.0% | 108deg |

阶段时间和距离比例均分别合计为 `1.0`，目标 rotation 与停止角度没有变化。

## 3. 曲线设计说明

Acceleration 保持既有二次加速，避免起步瞬间满速。

Cruise 保持线性恒速段，但缩短至 `1700ms`，为后段释放时间。

Deceleration 继续使用现有 cubic Hermite 插值，参数调整为：

- `startSlope: 1.30`
- `endSlope: 0.48`

这样减速入口速度约为巡航速度，前半段仍有惯性，后半段逐渐明显减速。

Glide 使用强 ease-out：

- `glideExponent: 2.6`
- 时长 `1200ms`
- 距离 `5%`

Glide 入口仍有可见惯性，末端速度收敛到零。数学回归显示：

- 进度全程单调递增。
- 最终 progress 精确为 `1`。
- 阶段边界归一化速度约为 `1.478 → 1.474 → 0.544 → 0`。
- 最后 1 秒保留约 `67.23deg`。
- 最后 0.5 秒保留约 `11.09deg`。

## 4. Glide 优化说明

最后阶段从原来的约 `54deg / 800ms` 增加到约 `108deg / 1200ms`。这不是延长用户等待，而是让相同 5 秒内最后一段具有可见的“慢下来、继续滑过、停住”过程。

Glide 每一帧仍由既有 `renderMotionFrame()` 更新 `currentRotation`。没有增加额外定时器，也没有在停止时补写角度，因此不会出现最后一帧跳转。

## 5. 音效同步确认

- 未修改 `soundService.js`。
- 未增加按时间播放、`setInterval` 或模拟 tick 的逻辑。
- 既有链路保持：

```text
currentRotation
  -> Pointer index
  -> sectorchange
  -> tick
```

- Glide 仍然使用真实 Pointer index 变化触发 `sectorchange`。
- Combo 仍只有 Meal Wheel 作为声音来源，Drink/Snack 没有新增声音绑定。
- 运行截图确认单轮和 Combo 的旋转、Preview、Result 正常；音效资源和播放策略本 Sprint 未改动。

## 6. 性能影响

- 总时长不变，未增加启动等待或页面进入等待。
- 沿用原有约 `16ms` 帧循环。
- 仅增加/调整每帧分段插值计算，没有新增依赖、资源、网络请求或初始化任务。
- 未改变 `setData`、Preview 或 Result 完成链路。

## 7. 静态检查

执行日期：2026-08-04。

| 检查 | 结果 |
|---|---|
| `node --check` | PASS，23 个 JS 文件 |
| JSON Parse | PASS，15 个 JSON 文件 |
| `git diff --check` | PASS；仅有工作区既有 LF/CRLF 转换提示 |
| Motion 数学回归 | PASS，单调性、边界速度和最终 progress 均符合预期 |

## 8. 微信开发者工具验证

环境：

- 微信开发者工具 Stable `v2.01.2510290`
- 项目：`<PROJECT_ROOT>\miniprogram`
- 模拟器：DevTools 当前 Android 大屏模拟设备，显示约 `366 x 742px`
- 验证方式：工具栏重新编译、模拟器页面导航、单轮 Spin、Combo Spin、Light/Dark 切换

| 场景 | 结果 | 实际现象 |
|---|---|---|
| Dark Single | PASS | Wheel 正常旋转至 Glide，Pointer 固定，Preview 更新，Result 正常出现 |
| Light Single | PASS | 从 Home 重新进入后完成单轮，Glide 后 Result 稳定显示 |
| Light Combo | PASS | Meal/Drink/Snack 三轮均运行，Preview 与 Combo Result 三项结果一致 |
| Light Theme | PASS | 背景、Wheel、Pointer 和 Result 均正常 |
| Dark Theme | PASS | 石墨背景、金属 Wheel、Pointer 和 Result 均正常 |
| 重新编译 | PASS | 无白屏，页面可正常加载 |

截图目录：`docs/Sprint-8E-A-Screenshots/`。

DevTools Console 还显示了与本 Sprint 无关的既有提示，包括：

- `components/result-card/result-card.wxss:112` 的 WXSS tag selector 兼容性提示。
- `wx.getWindowInfo/wx.getAppBaseInfo` 相关系统兼容提示。
- `WAWorker.js` 的 `reportRealtimeAction:fail not support` 环境提示。
- Wheel 初始属性值类型提示：`expected <Array> but got non-array value`，运行时回退为空数组。

以上均不在本 Sprint 允许修改范围内，本轮未修改，也未发现由 Motion 参数导致的 WXML/WXSS/JS 运行错误。

## 9. 未修改业务确认

本 Sprint 未修改：

- `random.js`
- `menuService.js`
- `historyService.js`
- `storage.js` 及 Storage 数据结构
- `themeService.js`
- `soundService.js`
- Wheel sector generation
- sector 数量逻辑
- `currentRotation` 数据结构
- `selectedIndex`
- Pointer 组件与 Pointer index 计算
- Preview 数据流与 Preview 事件
- Result 状态机
- 菜单数据和页面业务流程
- UI 样式

本 Sprint 仅修改从既有起始 rotation 到既有目标 rotation 之间的时间/距离插值表现。
