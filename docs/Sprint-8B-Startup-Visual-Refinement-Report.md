# Sprint 8B Startup Visual Refinement Report

## 1. 修改文件

- `miniprogram/styles/design-system.wxss`
  - 新增语义化 `--bg-wash`，分别为 Light/Dark 提供低对比暖色洗色。
- `miniprogram/pages/home/home.wxss`
  - 缩短 Home 入场和级联动画。
  - 增加低成本背景渐变。
  - 统一菜单与分类按钮 pressed 反馈。
- `miniprogram/components/loading/loading.wxml`
  - 将等待提示改为“先别急，答案马上就来”。
- `miniprogram/components/spin-button/spin-button.wxss`
  - 优化主操作按钮 pressed 反馈。
- `miniprogram/components/result-card/result-card.wxss`
  - 优化确认/重转按钮 pressed 反馈。
- `miniprogram/pages/more/more.wxss`
  - 统一返回、主题选项和主题面板按钮反馈。
- `miniprogram/pages/history/history.wxss`
  - 统一返回、清空、删除和空状态按钮反馈。
- `miniprogram/pages/food/food.wxss`
  - 统一添加、编辑、删除和表单按钮反馈。
- `miniprogram/pages/about/about.wxml`
  - 重排产品信息、功能说明、使用信息和底部签名结构。
- `miniprogram/pages/about/about.wxss`
  - 调整 About 层级、间距和底部弱化签名样式。
- `docs/Brand-Asset-Roadmap.md`
  - 记录未来品牌资产规划。
- `docs/Sprint-8B-Startup-Visual-Refinement-Report.md`
  - 本 Sprint 报告。

本 Sprint 未修改任何 JS、随机逻辑、菜单逻辑、Storage、Theme Service 或 Wheel 数据流。

## 2. 设计决策

### 启动体验

继续使用 Home 首屏本身作为入口，没有新增 Splash、定时器、阻塞初始化或人为等待。视觉动画只服务于品牌进入感，并进一步压缩首屏级联：

- Logo 入场：`220ms` 调整为 `180ms`。
- Hero 入场：`260ms + 40ms delay` 调整为 `220ms + 20ms delay`。
- 分类卡片：`280ms` 调整为 `220ms`。
- 主 Combo 按钮的动画延迟调整为 `0ms`，优先保证可见和可点击。
- 分类辅助按钮延迟压缩到 `50ms`、`70ms`、`90ms`。

Logo 保持餐盘 + 转盘指针的无文字结构，仅使用克制的 `scale + opacity` 出现，不旋转、不弹跳、不添加粒子。

### 首页氛围

Home 使用 Design Token 驱动的低对比 `--bg-wash` 渐变，Light 为暖珊瑚洗色，Dark 为暖炭灰中的柔和珊瑚洗色。没有增加图片背景或高噪声纹理，不影响 Wheel 颜色辨识和文字对比度。

### 按钮反馈

主要按钮统一使用 `translateY(1rpx) scale(0.98)`、轻微透明度变化和 pressed shadow。反馈不改变盒子尺寸、不影响布局，也不触碰点击逻辑。

### Loading

Loading 只调整辅助文案为“先别急，答案马上就来”，没有修改 Wheel 动画、`currentRotation`、`selectedIndex` 或 Preview 事件。

## 3. About 信息层级调整

About 现在按照以下顺序组织：

```text
产品身份
  Logo / 吃啥？ / 一句话介绍
功能价值
  能做什么
使用信息
  Version / Feedback
开源信息
  敬请期待
作者故事
  设计初衷 / 作者 / 致谢
```

具体变化：

- 移除 Developer 主信息行，Developer 改为底部作者署名。
- 功能说明提前到 Version/Feedback 之前，突出用户价值。
- 设计初衷、作者、致谢从大卡片改为底部低权重签名区。
- 保留完整产品介绍、版本、邮箱复制、功能清单和开源占位。
- About 页面仍复用现有 Light/Dark Token 和 Logo 图形。

## 4. 性能影响分析

- 未新增图片、网络请求、依赖或初始化任务。
- 未新增 Splash 或固定等待时间。
- 所有新增动画只使用 `opacity`、`transform` 和既有 shadow。
- CSS 渐变为轻量背景绘制，不增加资源下载和解码成本。
- About 只调整 WXML 结构和 WXSS，未新增页面状态或业务计算。
- Wheel、Physics Motion、Preview 和 Result 状态机没有任何接入。

编译重载期间模拟器会出现短暂空白，这是 DevTools AppService 重载现象；等待后 Home 正常恢复。本 Sprint 没有增加额外延迟。

## 5. 验证结果

### 静态检查

| 检查 | 结果 |
|---|---|
| `node --check` | Pass，22 个 JavaScript 文件 |
| JSON Parse | Pass，15 个 JSON 文件 |
| `git diff --check` | Pass；仅有既有 LF/CRLF 提示 |

### 微信开发者工具运行验证

- 环境：微信开发者工具 Stable v2.01.2510290。
- 通过 IDE“普通编译”重新编译。
- 编译后 Home 正常恢复，无 WXSS token error、WXML 编译错误或 JS 运行错误。
- Home Light：Logo、暖色洗色、主入口和分类入口正常，主按钮仍是第一操作路径。
- Spin/Combo：三轮盘正常渲染，点击后进入 Spinning，Preview 更新，Loading 文案显示，约 6 秒后 ResultCard 正常出现。
- Result：Combo 结果、主次按钮和结果层级正常，本轮未点击确认，避免新增测试历史。
- More Light：返回入口、我的菜单、主题模式、历史记录和关于入口正常显示。
- About：产品身份、功能卡、Version/Feedback 和底部签名区实际重载并可见。
- Dark 主题：8A 已有 DevTools 运行证据；8B 新增的 `--bg-wash`、按钮反馈和 About 结构均使用现有语义 Token，未改变主题核心逻辑。本轮未重新完成一次系统主题切换，因此不将其标记为 8B 的新鲜 Dark 运行通过项。

### Console 记录

Console warning 数量会因重复编译和页面切换累加。本轮观察到的内容仍属于已有兼容性/初始化提示，包括：

- 组件收到初始非 Array `foods` 的 warning。
- 页面/组件 WXSS 对 tag、ID 或 attribute selector 的兼容性提示。
- DevTools Worker 环境日志。
- 既有系统 API 弃用提示。

本 Sprint 未修改这些 warning，因为它们不构成编译失败，且清理它们会扩大到业务或架构范围。

### 截图

截图位于项目 `输出/`：

- `Sprint-8B-DevTools-Compile.png`
- `Sprint-8B-Home-Light-AfterWait.png`
- `Sprint-8B-Home-After-About.png`
- `Sprint-8B-Combo-Spinning-Active.png`
- `Sprint-8B-Combo-Result.png`
- `Sprint-8B-More-Light.png`
- `Sprint-8B-More-Current-Light.png`

其中 `Sprint-8B-More-Light.png` 为本轮实际 More Light 页面证据；`Sprint-8B-More-Current-Light.png` 保留作导航点击后的状态记录。

## 6. 未修改业务确认

本 Sprint 未修改：

- `random.js`
- `menuService.js`
- `historyService.js`
- Storage 数据结构
- Wheel 数据结构
- sector generation
- `centerAngle`
- `sectorAngle`
- `radius`
- `labelPosition`
- `currentRotation`
- Pointer 逻辑
- Physics Motion
- Preview 事件
- `selectedIndex`
- Result 状态机
- Theme Service 核心逻辑
- `foods -> Wheel -> Result` 数据链路

Sprint 8B 完成后停止，不进入下一 Sprint。
