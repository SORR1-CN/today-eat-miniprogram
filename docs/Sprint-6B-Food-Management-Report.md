# Sprint 6B Report

- 日期：2026-08-01
- 标题：Food Management Foundation + Dynamic Wheel Text Layout Refinement

> 说明：项目中已有 `Sprint-6B-Report.md`，其对应此前的 Wheel UX Polish。本报告使用带任务语义的文件名，避免覆盖既有 Sprint 记录。

## 1. Wheel Text Layout Refinement

- 每个 food 继续生成独立 label，并使用 `centerAngle`、`sectorAngle`、`radius`、`labelPosition` 和 `labelRotation` 生成布局。
- `.wheel__sector` 通过 `translate(-50%, -50%)` 将标签容器中心锁定到 `labelPosition`；标签自身按 `labelRotation` 旋转，转盘旋转时随 disc 一起同步旋转。
- 盘内字号已提升：10 项使用 20rpx、50 项使用 14rpx、100 项使用 11rpx，并根据扇区角度同步调整宽度、高度和行高。
- 移除了数据层名称截断；`sectorItems[].label` 直接使用完整 `food.name`。过长文本仍由标签容器的尺寸和 `overflow: hidden` 负责视觉裁切。
- 所有 food 都保留 label，不按数量隐藏或删除；Pointer Preview 和 Result 继续读取完整 food 对象。

## 2. Food Management Foundation

### Data Flow

```text
Food Management / future caller
        ↓
menuService.addUserFood()
        ↓
storage.setUserFoods()
        ↓
menuService.getUserFoods()
        ↓
menuService.getFoods(category)
        ↓
Spin candidate pool
        ↓
Wheel foods.length → dynamic sectors
```

- Storage 新增 `getUserFoods()` 与 `setUserFoods()`，页面不需要直接访问微信 Storage。
- `menuService.createUserFood()` 负责生成统一字段结构，强制 `source: 'user'`，默认 `enabled: true`、`weight: 1` 和 ISO `createdAt`。
- `menuService.addUserFood()` 持久化新增数据并检查 ID 冲突。
- `updateUserFood()` 支持修改用户食物字段，`setUserFoodEnabled()` 提供禁用/恢复入口，`removeUserFood()` 提供删除入口。
- `getFoods(category)` 保持原有统一入口，系统菜单和用户菜单合并后过滤禁用项；Spin 现有流程无需修改。

## 3. Modified Files

- `miniprogram/utils/storage.js`：增加用户菜单专用读写接口。
- `miniprogram/utils/menuService.js`：增加用户食物规范化、创建、持久化、更新、启用状态和删除接口。
- `miniprogram/components/wheel/wheel.js`：提高动态标签字号和布局参数，保持完整名称与动态扇区契约。
- `CHANGELOG.md`：记录本 Sprint。
- `docs/INDEX.md`：登记本报告。
- `docs/Sprint-6B-Food-Management-Report.md`：记录本 Sprint 交付结果。

未修改 `random.js`、Spin 页面、Pointer、Physics Motion、History、网络请求或页面结构。Food Management 页面仍保持占位，本 Sprint 只完成 foundation 数据能力。

## 4. Architecture Impact

- Menu Service 继续是系统菜单与用户菜单的唯一合并入口。
- Storage 只负责指定用户菜单 Key 的持久化，不承担分类、随机或 UI 逻辑。
- Wheel 仍只负责 `foods → dynamic sectors → rotation → Pointer index → preview`。
- Spin 仍负责随机结果、selectedIndex 和流程状态。
- 新增、禁用或删除用户食物后，下一次 `getFoods()` / Spin preparation 会得到新的数量；Wheel 收到新的 `foods` Prop 后自动重建 sector。

## 5. Self Check

- 默认菜单加载：通过。
- 新增用户食物：通过，数据包含完整名称、唯一 ID、正确分类、`source: user`、`enabled`、`weight` 和 `createdAt`。
- 新增后对应分类数量增加：通过。
- 禁用用户食物后 `getFoods()` 过滤：通过；恢复启用后重新出现：通过。
- 删除用户食物后分类数量恢复：通过。
- 100 项 Wheel 动态模拟：sector、label、Pointer preview、selectedIndex、Result complete 一致：通过。
- 10/50/100 项文字布局模拟：每个 sector 均有 label，label 内容与原始 `food.name` 一致：通过。
- Combo 三个独立 Wheel：通过。
- Wheel 未读取 Storage、menuService 或 random：通过静态检查。
- `node --check`、全项目 JSON Parse、`git diff --check`：通过。

## 6. Remaining Issues

- Food Management 页面仍为占位，当前只提供可供未来 UI 调用的数据服务接口；本 Sprint 未实现表单、列表或交互 UI。
- 当前环境未连接微信开发者工具或真机，需继续验证高密度文字裁切、字号提升后的 Combo 小 Wheel 可读性和 100 项 conic-gradient 性能。
- 新增用户食物后，已打开页面需要重新执行页面 preparation 或重新进入 Spin 才会刷新候选池；当前没有新增全局数据观察机制。

## 7. Scope Confirmation

- 未修改 random 核心职责、Wheel 结果计算、Pointer 固定逻辑、Physics Motion、History、网络请求或云开发。
- 未新增第三方依赖，未改变现有页面状态机和产品结构。
- Sprint 6B Foundation 完成后停止，未进入下一 Sprint。
