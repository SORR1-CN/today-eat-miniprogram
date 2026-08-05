# Sprint 6G Report

## 1. 修改文件

- `miniprogram/styles/design-system.wxss`
- `miniprogram/pages/home/home.wxss`
- `miniprogram/pages/spin/spin.wxss`
- `miniprogram/pages/more/more.wxss`
- `miniprogram/pages/food/food.wxml`
- `miniprogram/pages/food/food.wxss`
- `miniprogram/components/result-card/result-card.wxss`
- `miniprogram/components/spin-button/spin-button.wxss`
- `miniprogram/components/loading/loading.wxss`
- `miniprogram/components/wheel/wheel.wxss`

本 Sprint 没有修改任何 JavaScript 文件、数据文件或业务接口。

## 2. 修改原因

### Theme-ready Design Token

- 增加 `--bg-primary`、`--surface-primary`、`--text-primary`、`--text-secondary`、`--border-color`、`--shadow-card` 等语义 Token。
- 增加按钮高度、输入框高度、圆角和状态色 Token。
- 保留 `--ds-*` 兼容别名，现有组件无需改变数据流即可使用未来主题覆盖。
- 未实现深色模式，也未增加主题切换入口。

### Home

- 将顶部菜单按钮、Hero 标题和主入口之间的空白收紧。
- 保持 Combo 主入口的最高视觉权重，三个分类入口继续作为辅助入口。
- 菜单按钮尺寸收敛到统一触控规格。

### Spin

- 标题、Wheel、Preview 和操作按钮继续保持明确的纵向阅读顺序。
- 标题与 Wheel 顶部间距略微增加，避免 Pointer 视觉区域过于贴近标题。
- Preview 和主要按钮使用统一高度与主题 Token。

### Result

- ResultCard 操作按钮使用统一主按钮高度。
- 结果卡片继续保持“就吃这个”为主操作、“再转一次”为次操作。

### Food Management

- 分类、来源和启用状态改为轻量标签，降低列表中辅助信息的识别成本。
- 表单输入、保存、取消和列表操作统一按钮高度与圆角。
- 列表标签允许换行，避免窄屏下元信息挤压主名称。

### More

- 标题栏高度、返回入口和导航列表行高与其他页面收敛。
- 减少导航列表的垂直空白，使功能入口更快进入首屏。
- 未增加主题切换功能，仅通过 Token 层预留未来主题覆盖能力。

## 3. UI 影响范围

- 影响 Home、Spin、ResultCard、Food Management、More 以及 Loading、Wheel、SpinButton 的视觉层。
- 影响颜色、圆角、阴影、间距、按钮高度、标签表现和按下反馈。
- 不改变页面路由、事件名称、组件 Props、状态条件或动画时序。

## 4. 未修改业务确认

以下内容未修改：

- `random.js`
- `menuService` 数据逻辑
- Storage 数据结构
- Wheel rotation 数据流
- Pointer index 计算
- preview 事件
- `selectedIndex`
- Physics Motion
- Result 状态机
- History 逻辑

数据流保持：

```text
foods
↓
candidate pool
↓
Wheel
↓
preview
↓
Result
```

## 5. Self Check

- Home 主入口视觉权重：通过静态核对。
- 五个页面标题层级、圆角、阴影和按钮高度：通过静态核对。
- Food 分类/来源/启用标签：通过 WXML 与 WXSS 核对。
- ResultCard 主次按钮：通过静态核对。
- Loading、Empty、Error、Result 状态结构：未改变。
- Theme Token 与旧 `--ds-*` 别名：通过文件核对。
- `node --check`：20 个 JavaScript 文件通过。
- JSON Parse：15 个 JSON 文件通过。
- `git diff --check`：通过。

## 6. Remaining Issues

- 当前环境没有微信开发者工具，尚未完成真机像素级验证。
- CSS custom properties 在不同微信基础库版本中的自定义组件继承行为仍需真机确认；组件已保留 fallback 值。
- Home 窄屏三列辅助入口、Food 长名称标签和 Combo Preview 需要在目标设备确认实际换行效果。
- 主题切换尚未实现，仅完成语义 Token 预留。

## 7. 后续 Theme System 建议

后续实现主题时，只覆盖页面根节点或全局主题容器中的语义 Token，例如：

```css
.theme-dark {
  --bg-primary: ...;
  --surface-primary: ...;
  --text-primary: ...;
  --text-secondary: ...;
  --border-color: ...;
  --shadow-card: ...;
}
```

不修改页面业务逻辑、Wheel 数据流和组件事件契约。

本 Sprint 完成后停止，不进入下一 Sprint。
