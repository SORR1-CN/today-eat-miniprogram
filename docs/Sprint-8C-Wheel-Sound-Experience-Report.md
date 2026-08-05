# Sprint 8C Wheel Sound Experience Report

## 1. 完成内容

本 Sprint 增加了轻量 Wheel Sector Tick 音效，并将触发点接入 Wheel 已有的 Pointer index 变化事件。音效只作为表现层工作，不改变菜单、旋转、Pointer、Preview 或 Result 数据流。

实现规则：

- 单轮模式：当前 Wheel 经过新扇区时播放一次 tick。
- Combo 模式：只有 Meal Wheel 绑定并发出 tick，Drink 和 Snack 不绑定声音事件。
- 停止阶段不额外播放声音，避免结果落点重复触发。
- 音效开关默认开启，More 页面提供“声音效果”开关。
- 音频首次触发时才创建 `InnerAudioContext`，不在启动阶段预加载。

## 2. 音效来源与文件信息

- 来源：项目内程序生成的原创短音效，无外部下载、无网络请求。
- 音色方向：短促衰减的木质点击感，包含低比例纹理噪声，避免电子按钮音色。
- 文件：`miniprogram/assets/audio/wheel-tick.wav`
- 格式：RIFF/WAVE，PCM，单声道，22050 Hz，16-bit。
- 时长：约 52 ms。
- 文件大小：2338 bytes。
- 授权：未引入第三方音源；音效由项目生成脚本产生，可按项目自有素材处理。
- 生成脚本：`scripts/generate-wheel-tick.js`

## 3. 数据流影响确认

```text
currentRotation
  -> getPointerIndex(currentRotation, sectorItems.length)
  -> emitPreview() 比较 Pointer index
  -> sectorchange
  -> soundService.playTick()
```

动态菜单兼容性：

- 事件比较使用当前 `sectorItems.length` 推导出的 index。
- 未写死 10、50、100 等数量。
- 未绑定具体菜名或固定 sector。
- 新增、删除或禁用食物后，Wheel 继续使用刷新后的动态 sector 数量，音效代码无需调整。

Combo 的声音链路只存在于 Meal Wheel：

```text
Meal Wheel sectorchange -> onMealWheelSectorChange -> playTick
Drink/Snack Wheel       -> 无声音事件绑定
```

设置使用既有 `settings` 存储对象中的 `soundEnabled` 属性，没有新增 Storage key，也没有修改 `storage.js` 的结构或接口。

## 4. 修改文件

- `miniprogram/utils/soundService.js`
  - 新增按需创建、开关读取、音量控制和最小触发间隔控制。
- `miniprogram/components/wheel/wheel.js`
  - 在已有 Pointer index 推导后发出 `sectorchange`，不改 sector 计算和运动模型。
- `miniprogram/pages/spin/spin.js`
  - 接收单轮和 Meal Wheel 的 sector 变化事件并调用声音服务。
- `miniprogram/pages/spin/spin.wxml`
  - 仅为单轮 Wheel 和 Meal Wheel 增加事件绑定。
- `miniprogram/pages/more/more.js`
  - 读取并保存声音开关。
- `miniprogram/pages/more/more.wxml`
  - 增加“声音效果”原生开关行。
- `miniprogram/pages/more/more.wxss`
  - 对声音开关行和原生 switch 做现有风格内的尺寸适配。
- `miniprogram/assets/audio/wheel-tick.wav`
  - 新增 52 ms 本地 WAV 资源。
- `scripts/generate-wheel-tick.js`
  - 新增音效资源生成脚本。
- `docs/Sprint-8C-Wheel-Sound-Experience-Report.md`
  - 本报告。

## 5. 性能与兼容性

- 不修改 `app.js`，不阻塞 AppService 初始化和 Home 首屏。
- 不使用网络实时请求、`setInterval` 或按时间猜测触发。
- `playTick()` 只在真实 sector index 变化时调用，并设置 20 ms 最小触发间隔。
- 当前音频资源只有 2338 bytes，首次播放才创建音频上下文。
- 音量设置为 0.34，并遵循系统静音开关。

## 6. Validation

| 检查项 | 结果 | 说明 |
|---|---|---|
| `node --check` | PASS | 23 个 JavaScript 文件通过 |
| JSON Parse | PASS | 15 个 JSON 文件通过 |
| `git diff --check` | PASS | 无 whitespace error；仅有既有 LF/CRLF 提示 |
| WAV 资源检查 | PASS | RIFF/WAVE、单声道、22050 Hz、16-bit、52 ms |
| 事件绑定检查 | PASS | 单轮 1 个、Meal Combo 1 个；Drink/Snack 为 0 个 |
| 固定数量依赖检查 | PASS | soundService 未出现 10/50/100 固定分支 |
| 微信开发者工具路径 | PASS | `<DEVTOOLS_PATH>` 存在，版本为 Stable v2.01.2510290 |
| CLI 能力 | PASS | `cli.bat --help` 可正常返回 |
| DevTools 编译完成状态 | 未完成 | 当前已有 IDE 实例，`cli.bat open` 在 24 秒内未返回；未强制关闭用户实例 |
| 实际听感确认 | 未完成 | 本轮未取得可复核的 DevTools 模拟器声音输出，因此不将听感写成通过 |

静态事件链路已确认，音效开关的页面接线已确认；真实单轮连续 tick、Combo 仅 Meal 发声以及系统静音行为仍需在可操作的 DevTools 模拟器或真机中补做运行级确认。

## 7. Scope Confirmation

本 Sprint 未修改以下业务职责或核心数据：

- `random.js`
- `menuService.js`
- `historyService.js`
- Storage key 结构与 `storage.js`
- Wheel sector generation
- `centerAngle`、`sectorAngle`、`radius`、`labelPosition`
- `currentRotation`
- Pointer index 计算规则
- Physics Motion 模型
- Preview 数据流
- `selectedIndex`
- Result 状态机

Sprint 8C 到此停止，不进入下一 Sprint。
