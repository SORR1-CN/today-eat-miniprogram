# Sprint 8D-A Pointer Visual Fix Report

## 1. 问题定位

检查结果确认 Wheel 没有重复渲染两个 Pointer 组件：

- 单轮 Spin 只有一个 `<pointer />`。
- Combo 的 Meal、Drink、Snack 各有一个 `<pointer />`，分别属于各自 Wheel。
- Pointer 组件 WXML 内只有一个 `.pointer__triangle` 元素。

视觉上的“双指针”来自 `pointer.wxss`：

```text
.pointer__triangle          外层三角
.pointer__triangle::before  内层三角
```

两层三角在 Light/Dark 主题中颜色反差明显，因此被识别为新旧两个 Pointer。

## 2. 修改内容

修改文件：

- `miniprogram/components/pointer/pointer.wxss`
  - 删除 `.pointer__triangle::before` 内层三角。
  - 保留一个 `.pointer__triangle` 作为唯一视觉 Pointer。
  - 主三角直接使用 `--pointer-body`。
  - `--pointer-edge` 改为单一轮廓阴影，不再构成第二个形状。
  - 保留中央珊瑚短线作为材质强调。

未修改 WXML、JS、Wheel 或 Spin 事件文件。

## 3. 最终结构

```text
pointer component
  -> one pointer root
  -> one triangle body
  -> one small accent mark
```

每个 Wheel 顶部只存在一个完整三角 Pointer，不再有嵌套三角。

## 4. 微信开发者工具验证

环境：

- 微信开发者工具 Stable `v2.01.2510290`
- 模拟器：<SIMULATOR_DEVICE>
- 验证方式：现有 IDE 实例热编译、实际页面切换、Spin/Combo 运行和截图观察。
- Problems 面板：未检测到工作区问题。

| 场景 | 结果 | 说明 |
|---|---|---|
| Dark Single Idle | PASS | Wheel 顶部只有一个 Pointer，位于中心径向线。 |
| Dark Single Spinning | PASS | Wheel 旋转时 Pointer 固定，不跟随 disc rotation。 |
| Dark Single Result | PASS | Result 正常出现，最终落点与 Preview 正常。 |
| Dark Combo Idle | PASS | 三个 Wheel 各有且仅有一个 Pointer。 |
| Dark Combo Spin / Result | PASS | 三轮正常完成，Pointer 固定，Combo Result 正常。 |
| Light Single Idle | PASS | Light Pointer 只有一个钛白三角主体。 |
| Light Combo Spin / Result | PASS | 三个 Light Pointer 均为单一形状，运行和 Result 正常。 |
| Theme restore | PASS | 验收结束后已恢复 Dark。 |

截图位于 `docs/Sprint-8D-A-Pointer-Fix-Screenshots/`，核心证据：

- [dark-single-spinning.png](Sprint-8D-A-Pointer-Fix-Screenshots/dark-single-spinning.png)
- [dark-single-result.png](Sprint-8D-A-Pointer-Fix-Screenshots/dark-single-result.png)
- [dark-combo-spinning.png](Sprint-8D-A-Pointer-Fix-Screenshots/dark-combo-spinning.png)
- [dark-combo-result.png](Sprint-8D-A-Pointer-Fix-Screenshots/dark-combo-result.png)
- [light-combo-spinning.png](Sprint-8D-A-Pointer-Fix-Screenshots/light-combo-spinning.png)
- [light-combo-result.png](Sprint-8D-A-Pointer-Fix-Screenshots/light-combo-result.png)

## 5. 静态检查

- Pointer WXML triangle element count：`1`。
- Nested triangle pseudo-element：`false`。
- `node --check`：PASS，23 个 JavaScript 文件。
- JSON Parse：PASS，15 个 JSON 文件。
- `git diff --check`：PASS；仅有仓库既有 LF/CRLF 提示。

## 6. 未影响范围

本修复未修改：

- Pointer index 计算
- `sectorchange`
- `currentRotation`
- Physics Motion
- Preview 事件与数据流
- `selectedIndex`
- Wheel sector generation
- Result 状态机
- 音效触发逻辑
- `random.js`
- `menuService.js`
- `historyService.js`
- Storage 结构

修复只影响 Pointer 的视觉绘制层。
