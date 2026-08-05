# Sprint 6A Report

- 日期：2026-08-01
- 标题：Menu Library Expansion & Data Structure Upgrade

> 说明：项目中已有 `Sprint-6A-Report.md`，其对应此前的 Device Validation & UI Polish。本报告使用带任务语义的文件名，避免覆盖既有 Sprint 记录。

## 1. Menu Data Structure Design

- 默认菜单继续采用按 `meal`、`drink`、`snack` 组织的对象结构，不新增独立 `combo` 数据集合。
- 菜单项统一保留以下字段：`id`、`name`、`category`、`enabled`、`weight`、`source`、`createdAt`。
- 默认数据的 `source` 为 `system`，用户数据仍可使用 `user`；稳定 ID 采用分类前缀和三位序号，便于未来删除、分类管理和 History 关联。
- 导出增加 `schemaVersion: 1`，菜单版本升级为 `1.1.0`。这只增加数据元信息，不改变 `menuService.getFoods()`、Random 或 Spin 的接口。
- 现有 `menuService` 已能读取系统菜单、读取用户菜单、按分类合并并过滤 `enabled === true`；本 Sprint 无需重复实现该职责。

## 2. Default Menu Expansion

| 分类 | 数量 | 覆盖方向 |
| --- | ---: | --- |
| meal | 100 | 中式主食、快餐、面食、日韩料理、西式料理、地方特色 |
| drink | 80 | 茶饮、咖啡、果汁、奶制饮品、气泡饮 |
| snack | 80 | 膨化零食、烘焙、甜品、坚果、夜宵小吃 |

- 新增条目通过统一 `buildSystemItems()` 构造，所有字段完整，名称保留原始完整文本。
- 已执行全局 ID 唯一性、分类一致性、名称去重、字段完整性、来源和启用状态校验。
- `combo` 仍由 meal、drink、snack 三个最终菜单各选择一项，不维护第四份默认数据。

## 3. Wheel Text Display Correction

- 移除了 `wheel.js` 中对 food 名称的 JS 截断。`sectorItems[].label` 现在直接使用完整 `food.name`，因此 Pointer Preview、Result 和 Wheel 输入不会丢失名称内容。
- 每个扇区仍按自身 `centerAngle`、`sectorAngle`、`radius`、`labelPosition` 和 `labelRotation` 生成独立布局数据。
- 现有 `wheel__sector` / `wheel__label` 视觉容器负责 `max-height`、`overflow: hidden` 和纵向文字裁切；文本过长时只限制可视区域，不修改数据。
- 所有 food sector 均生成标签，不再根据数量设置隐藏步长。高密度场景只调整字号、容器尺寸和可视裁切范围。
- 旋转期间只更新 `currentRotation`、disc transform 和 motion phase，不重新生成 sector 或 label 数据。

## 4. Modified Files

- `miniprogram/data/defaultMenu.js`：升级菜单版本与 schema 元数据，扩充三类默认菜单至 260 项，并统一生成新增对象。
- `miniprogram/components/wheel/wheel.js`：停止 JS 名称截断，保留完整标签并继续按动态扇区生成布局数据。
- `docs/06-Default-Data.md`：同步当前默认菜单规模、版本和实现约定。
- `CHANGELOG.md`：记录本次菜单库扩展与数据结构维护。
- `docs/INDEX.md`：登记本报告。
- `docs/Sprint-6A-Menu-Library-Report.md`：记录本 Sprint 交付结果。

未修改 `menuService.js`、`random.js`、`storage.js`、Spin 页面、Pointer 或 History 数据接口。

## 5. Architecture Impact

```text
defaultMenu.js
    ↓
menuService.getFoods(category)
    ↓
Spin candidate pool
    ↓
Wheel sector generation
    ↓
currentRotation / Pointer index / preview / Result
```

- Menu Service 继续负责菜单读取、用户菜单合并和分类过滤。
- Random 继续只接受外部数组并返回随机结果。
- Wheel 继续只负责动态 sector、视觉显示、rotation 和 Pointer index 计算。
- Storage、History、页面状态机和 Combo 流程均未改变。

## 6. Self Check

- 默认菜单数量：meal 100、drink 80、snack 80：通过。
- 全部 260 项字段、分类、来源、启用状态和 ID 唯一性校验：通过。
- `menuService.getFoods('meal'/'drink'/'snack')` 分类读取：通过，返回 100/80/80。
- 100 项 Wheel 模拟：sector 数量、完整 label、Pointer preview、selectedIndex 和 Result complete：通过。
- Combo 模拟：meal 100、drink 80、snack 80 保持三个独立 Wheel，均通过。
- 20/50/100 项布局数据均逐项生成，未隐藏 sector，未重建旋转期间的 `sectorItems`：通过。
- Wheel 未读取 Storage、menuService 或 random：通过静态检查。
- `node --check`、全项目 JSON Parse、`git diff --check`：通过。

## 7. Remaining Issues

- 当前环境未连接微信开发者工具或真机，100 项 conic-gradient、纵向文字裁切和 Combo 小 Wheel 的实际帧率与可读性仍需设备验证。
- 100 项下所有标签数据都完整保留，但由于物理扇区空间有限，部分名称会被视觉容器裁切；完整名称可通过 Pointer Preview 读取。
- 默认菜单继续以静态 JS 维护；用户新增、删除和分类管理仍需后续 Food Management Sprint 实现，本 Sprint 未提前开发业务页面。

## 8. Scope Confirmation

- 未修改 random 核心职责、menuService 接口、Storage、History、Pointer 固定原则或页面结构。
- 未新增第三方依赖、网络请求、数据库、云开发或新的业务逻辑。
- 未改变 Spin、Wheel、Combo、Pointer Preview 和 Result 的数据流。
- Sprint 6A Menu Library Expansion 完成后停止，未进入下一 Sprint。
