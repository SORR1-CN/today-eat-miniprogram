# Sprint 8A Brand Identity Report

## 1. 修改文件

- `miniprogram/styles/design-system.wxss`
  - 新增共享无文字 Logo 图形样式。
- `miniprogram/pages/home/home.wxml`
  - Home 顶部品牌标记改为纯图形结构。
- `miniprogram/pages/home/home.wxss`
  - 接入 Logo 图形样式。
  - 缩短 Home 入场动画和卡片级联间隔。
- `miniprogram/pages/about/about.wxml`
  - About 页面复用同一纯图形 Logo。
- `miniprogram/pages/about/about.wxss`
  - 移除旧的文字图标样式。
- `docs/Sprint-8A-Brand-Identity-Report.md`
  - 本 Sprint 报告。

未修改 `app.js`、`themeService.js`、业务数据、Wheel、Storage 或任何随机/结果逻辑。没有新增图片资源、网络请求或第三方依赖。

## 2. Logo 方案说明

### 方案：餐盘 + 转盘指针

Logo 使用一个圆形餐盘内圈和一个指向盘面的指针，表达：

- 圆盘：饮食与餐桌。
- 指针：随机选择与决策。
- 珊瑚色表面：延续现有品牌主色。
- 暖白/暖炭灰内层：跟随现有 Light/Dark Design Token。

Logo 本身不包含文字，不依赖中文字体，也没有复杂插画细节。Home 的文字“吃啥？”仍作为独立 wordmark 展示，不混入 Logo 图形。

### 选择 CSS 图形的原因

本 Sprint 没有调用 Image API：当前 Logo 只需要简单几何形状，CSS 图形比 PNG 更轻，不增加图片解码、网络或首屏资源成本，也方便 Light/Dark 主题自动适配。后续如确定正式品牌图标，再替换为小尺寸静态资源即可，不需要改变页面业务结构。

## 3. 启动体验变化

本 Sprint 没有增加 Splash、固定停留时间、定时器或 AppService 阻塞逻辑。

仅调整 Home 已有的视觉入场：

- 页面淡入：`360ms` 调整为 `220ms`。
- Hero 入场：`420ms + 80ms delay` 调整为 `260ms + 40ms delay`。
- 分类卡片：`420ms` 调整为 `280ms`。
- 卡片级联延迟压缩到 `60ms`、`90ms`、`110ms`、`130ms`。
- 顶部品牌标记增加一次轻微缩放淡入，使用 `opacity` 和 `transform`。

这些变化只影响绘制效果，不阻止页面事件绑定和 Home 交互。主路径仍为：

```text
打开小程序 -> Home -> 点击“开始决定今天吃什么”
```

## 4. 性能影响分析

- 新 Logo 没有图片请求、图片解码或额外资源体积。
- 没有增加 `onLaunch` 等初始化工作，也没有人为等待。
- 动画只使用 `opacity`、`transform`，并减少了总持续时间和级联间隔。
- 没有接入 Wheel `currentRotation`、Physics Motion、Pointer 或 Result 动画。
- Home/About 只增加了少量静态 WXML 节点，未增加全局状态或业务计算。

预期结果是品牌标记更快可见，首屏等待感降低，同时不改变 Home 可交互时间的业务路径。

## 5. 验证结果

### 静态检查

| 检查 | 结果 |
|---|---|
| `node --check` | Pass，22 个 JavaScript 文件 |
| JSON Parse | Pass，15 个 JSON 文件 |
| `git diff --check` | Pass；仅有既有 LF/CRLF 提示 |

### 微信开发者工具

- 环境：微信开发者工具 Stable v2.01.2510290。
- 通过 IDE“普通编译”重新编译项目。
- 编译后模拟器正常恢复 Home，没有 WXSS token error 或 JS/WXML 编译错误。
- Console 未发现新的项目错误；仍存在既有 DevTools/兼容性 warning，包括 `wx.getSystemInfoSync` 弃用提示、全局 WXSS 选择器提示、Wheel 初始 `foods` 类型提示和 Worker 环境日志，本 Sprint 未处理。

### 页面与主题

- Home Light：Logo 无文字，主入口仍为首屏最高视觉权重。
- Home Dark：Logo、按钮和三类入口保持可读，主题颜色正常继承。
- More Light/Dark：主题选择器和页面布局正常。
- About Dark：新 Logo 实际渲染，产品信息卡片和文字层级正常。
- 验收结束前已恢复浅色主题状态。

截图位于 `输出/`：

- `Sprint-8A-DevTools-Compile-Home-AfterWait.png`
- `Sprint-8A-Home-Dark.png`
- `Sprint-8A-More-Light.png`
- `Sprint-8A-Theme-More-Dark.png`
- `Sprint-8A-About-Dark-Logo-Verified.png`
- `Sprint-8A-Restored-Light.png`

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
- Result 状态机
- Theme Service 核心逻辑
- `foods -> Wheel -> Result` 数据链路

Sprint 8A 完成后停止，不进入后续 Sprint。
