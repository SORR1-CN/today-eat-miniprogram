# Sprint 3 Planning

## 目录

- Planning 范围
- 页面命名与职责
- Spin 页面设计
- 组件设计
- 组件树
- 状态机
- 交互流程
- 动画流程
- 异常流程
- 设计冻结规则
- 开发建议
- 本阶段不包含

## 1. Planning 范围

Sprint 3 当前处于 Planning 阶段，目标是冻结 Spin 页面和组件体系的设计边界，为后续开发提供稳定契约。

本阶段只输出页面、组件、状态、交互、动画和异常处理方案，不实现 Spin 页面、组件、动画或新的业务逻辑。Sprint 0 至 Sprint 2 已确认的代码和 Data Foundation 保持不变。

本阶段的设计必须继续遵守以下边界：

- 使用微信小程序原生 JavaScript、WXML 和 WXSS。
- 不新增第三方依赖、后端、数据库、网络请求或云开发。
- 页面负责流程编排，组件负责展示和局部交互，工具层负责数据处理。
- UI 和组件不直接读取 Storage。
- `menuService` 是菜单数据的统一入口，`random` 只接收外部数据。
- History 只保存用户点击“就吃这个”确认的最终结果，不保存每一次转盘结果。

## 2. 页面命名与职责

页面名称和路径统一如下：

| 页面 | 路径 | 职责 |
| --- | --- | --- |
| Home | `pages/home/home` | 展示欢迎语、四个随机入口和 More 入口。 |
| Spin | `pages/spin/spin` | 根据 `category` 编排候选池、转盘状态、随机结果和结果展示。 |
| More | `pages/more/more` | 作为 App 的功能导航中心，提供 Food Management、History、About 入口。 |
| Food Management | `pages/food/food` | 当前为占位入口，后续承接用户菜单管理职责。 |
| History | `pages/history/history` | 展示本地历史随机结果。 |
| About | `pages/about/about` | 展示作者信息和联系方式。 |

本次结构调整将 `pages/menu` 重命名为 `pages/more`。`More` 只表示功能导航，不承担 Food Management 的数据管理职责。

### 2.1 Home 与 More 的边界

- Home 不增加新的功能按钮，继续保留四个分类入口和一个 More 入口。
- Home 不读取菜单数据、不执行随机、不读取或写入 Storage。
- More 只负责导航到 Food Management、History 和 About。
- More 不合并菜单、不处理历史记录，也不在本阶段增加新的导航目标。

## 3. Spin 页面设计

### 3.1 页面职责

Spin 是唯一转盘页面，根据页面参数 `category` 切换四种模式：

- `meal`：正餐随机。
- `drink`：饮品随机。
- `snack`：零食随机。
- `combo`：套餐模式，同时产生正餐、饮品和零食结果。

Spin 页面负责：

1. 读取并校验 `category`。
2. 调用 `menuService.getFoods(category)` 获取最终可用菜单；`combo` 模式分别获取三个分类的数据。
3. 判断是否存在可用食物，并决定进入 Empty 或正常流程。
4. 形成本轮候选池。
5. 将候选数据交给纯随机工具确定结果。
6. 驱动页面状态和 Wheel 的动画显示。
7. 在动画完成后展示 ResultCard，等待用户确认后再交给历史记录流程处理。
8. 处理返回、进入 Food Management 等页面级导航。

Spin 页面不负责：

- 直接调用微信 Storage API。
- 直接读取 `defaultMenu.js`。
- 在页面中复制系统菜单与用户菜单的合并逻辑。
- 在组件内执行随机算法或写入历史记录。
- 为 meal、drink、snack、combo 创建重复页面。

### 3.2 页面布局

Spin 页面采用稳定的单列结构，具体视觉数值由 `05-UI-Guideline.md` 统一约束：

```text
Spin Page
├── 页面标题 / 当前分类
├── 转盘区域
│   ├── Wheel
│   └── Pointer
├── 状态提示区域
│   ├── Loading
│   ├── EmptyState
│   └── ResultCard
└── SpinButton
```

布局要求：

- Wheel、Pointer 和 SpinButton 的核心尺寸稳定，状态切换不导致页面跳动。
- Pointer 固定在转盘指示位置且始终不旋转，只有 Wheel 承担旋转视觉。
- Loading、EmptyState 和 ResultCard 按状态显示，不同时占用同一主状态区域。
- 结果内容必须在窄屏和长屏中完整可读，不能遮挡转盘或操作按钮。
- 页面处理安全区域，转盘区域在不同手机尺寸中保持清晰的视觉中心。

### 3.3 数据契约

单分类模式的页面输入是一个合法分类参数和对应的可用食物数组。可用食物必须来自 `menuService.getFoods(category)`，并已满足 `enabled === true`。

`combo` 模式不把 `combo` 当作食物数据分类。它需要分别取得 meal、drink、snack 三个分类的可用数据；任意一个分类为空，整个套餐流程进入 Empty，不开始转盘。

候选池规则：

- 默认候选数量为 8。
- 可用菜单多于 8 项时，随机抽取 8 个不重复食物。
- 可用菜单少于 8 项时，使用实际数量，不重复填充。
- 可用菜单恰好为 8 项时，全部进入候选池。
- Wheel 只展示本轮候选项，不展示全部系统菜单和用户菜单。
- 后续候选数量允许配置，但不应改变 Wheel 的输入契约。

随机工具只接收页面准备好的外部数组或分类对象。随机工具不读取 Storage、`defaultMenu` 或 `menuService`，也不负责动画和历史记录。

## 4. 组件设计

组件保持单一职责，并由 Spin 页面统一编排。组件通过属性接收数据，通过事件向页面反馈用户意图或动画完成，不直接访问 Storage 和数据服务。

### Wheel

- 展示本轮候选项组成的真实转盘。
- 冻结 Props：`foods`、`selectedIndex`、`visualState`、`duration`。
- `foods` 表示本轮候选项；`selectedIndex` 表示页面确定的最终结果索引；`visualState` 表示 Idle、Preparing、Spinning、Stopping 或 Result；`duration` 表示本轮动画时长。
- Wheel 固定提供 8 个视觉扇区，候选项不足时显示 Empty Sector 占位，不复制已有食物项。
- 负责旋转、减速、轻微回弹等视觉表现。
- Wheel 旋转时 Pointer 保持固定，Pointer 不参与旋转。
- 动画完成后只派发一次完成事件。
- 不决定随机结果，不读取菜单，不写历史。

### Pointer

- 显示固定的转盘指针。
- 为 Wheel 提供稳定的结果指向基准。
- 始终固定在页面指定位置，不随 Wheel 一起旋转。
- 不参与随机、动画控制、导航或 Storage 操作。

### SpinButton

- 展示开始随机的主要操作。
- 根据页面传入的状态呈现可用、准备中、旋转中或禁用状态。
- 支持 loading 状态：读取菜单、准备候选池或等待当前轮次完成时显示进行中反馈，并禁止重复点击。
- 点击时向页面派发开始事件。
- 不自行调用随机工具，不在组件内防重复写业务状态。

### ResultCard

- 展示最终结果。
- 统一支持单项结果和 combo 结果。
- 冻结两个操作：`再转一次` 和 `就吃这个`。
- `再转一次` 表示放弃当前结果，不写入 History，并由页面重新准备下一轮。
- `就吃这个` 表示用户确认当前结果，页面只为该次确认写入一条 History 记录。
- 不修改结果，不写历史，不重新合并菜单。

### EmptyState

- 展示没有可用食物时的说明和恢复操作。
- 默认提示为：`当前分类暂无可用食物，请先添加菜单。`
- 用户点击恢复操作时向页面派发事件。
- 不自行跳转 Food Management，导航由 Spin 页面处理。

### Loading

- 表示读取菜单或准备候选池期间的进行中状态。
- 保持主内容区域的尺寸稳定，减少布局跳动。
- 不发起读取、不修改页面数据，不承担错误判断。

组件不互相读取数据。组件之间的协调、状态切换、数据服务调用和导航均由页面负责。

## 5. 组件树

```text
Spin Page
├── Wheel
├── Pointer
├── SpinButton
├── ResultCard
├── EmptyState
└── Loading
```

组件树是 Spin 页面设计冻结结果。后续实现可以根据 WXML 组织方式调整节点层级，但不得改变组件的职责边界和通信方向。

## 6. 状态机

### 6.1 状态定义

| 状态 | 含义 | 进入条件 | 退出条件 |
| --- | --- | --- | --- |
| `Idle` | 已准备好，可以开始一次随机。 | 页面准备完成且有可用候选数据。 | 用户点击 SpinButton，或发生页面级错误。 |
| `Preparing` | 正在读取分类数据或准备候选池。 | 页面进入、分类变化或一次随机开始前。 | 数据准备完成进入 Idle，数据为空进入 Empty，读取/校验失败进入 Error。 |
| `Spinning` | Wheel 正在执行本轮真实转盘动画。 | Idle 状态开始随机并已确定候选池与目标结果。 | Wheel 唯一完成事件触发后进入 Result，动画中断或失败进入 Error。 |
| `Result` | 已展示结果，等待用户确认或再次随机。 | Wheel 完成并确定结果，但用户尚未确认。 | 点击“就吃这个”完成确认，点击“再转一次”进入 Preparing，或用户返回离开页面。 |
| `Empty` | 当前没有可用食物，不能启动随机。 | 分类为空、全部禁用或 combo 任一分类为空。 | 用户进入 Food Management、返回，或数据重新准备。 |
| `Error` | 数据读取、校验或动画流程不可用。 | Storage、数据结构、参数或动画发生不可恢复错误。 | 用户重试成功进入 Preparing，或用户返回离开页面。 |

### 6.2 合法状态流

正常流程：

```text
进入页面 → Preparing → Idle → Spinning → Result
                                      ├─ 再转一次 → Preparing → Idle → Spinning → Result
                                      └─ 就吃这个 → 写入一次 History → 完成本轮
```

异常流程：

```text
Preparing → Empty
Preparing → Error
Idle → Error
Spinning → Error
```

状态约束：

- 同一时刻只能有一个页面主状态。
- `Preparing` 和 `Spinning` 时禁止再次开始随机。
- `Empty` 和 `Error` 时不允许启动 Wheel 动画。
- `Result` 只展示已经确定的结果，不自动写入 History，也不重新计算结果。
- 只有“就吃这个”确认事件允许写入 History；“再转一次”、返回和离开页面都不写入当前结果。
- Wheel 的动画结束事件必须有唯一处理入口，重复事件不得重复写历史或重复展示结果。
- 页面离开时必须使未完成的动画回调失效，避免离开页面后继续更新页面状态。

## 7. 交互流程

### 7.1 进入页面

```text
进入 Spin
    ↓
读取 category
    ↓
category 合法？
    ├─ 否 → Error → 提示并允许返回
    └─ 是 → Preparing
              ↓
        调用 menuService.getFoods(category)
        combo 则分别获取 meal、drink、snack
              ↓
        是否存在可用食物？
              ├─ 否 → EmptyState
              │        ├─ 进入 Food Management
              │        └─ 返回
              └─ 是 → 形成候选池 → Idle
```

### 7.2 开始随机

```text
Idle
  ↓ 点击 SpinButton
Preparing
  ↓ 确定本轮候选池
确定目标结果
  ↓
Spinning
  ↓ Wheel 完成唯一事件
Result
  ├─ 点击“再转一次” → 当前结果不写入 History → Preparing
  └─ 点击“就吃这个” → 确认当前结果 → 写入一条 History 记录
```

对于 combo，目标结果是 meal、drink、snack 三项组成的套餐；只有三类都存在可用食物时才能进入动画。

## 8. 动画流程

### 8.1 动画目标

Spin 必须表现为真实转盘，而不是抽卡、列表切换或单纯弹出随机结果。动画应降低等待感，同时保留开始、旋转、停止和结果确认的仪式感。

### 8.2 动画顺序

```text
所有可用菜单
    ↓
随机抽取本轮候选池（默认 8 项）
    ↓
候选项组成 Wheel
    ↓
确定目标结果
    ↓
开始旋转
    ↓
逐步减速
    ↓
轻微回弹并对齐 Pointer
    ↓
触发一次轻量触觉反馈
    ↓
展示最终结果
```

动画设计原则：

- Wheel 展示本轮候选项，不展示全部菜单。
- 候选池项目不重复；数量不足 8 项时不通过重复项目填满。
- 菜单数量增加时，候选池和 Wheel 契约不变，不需要修改页面结构。
- Pointer 始终固定不旋转，Wheel 旋转到目标分区。
- 触觉反馈遵循 UI Guideline：只使用官方轻量震动 API，禁止连续或长时间震动。
- 动画过程中的点击不改变目标结果，也不重新开始计时或旋转。
- 本 Planning 阶段只冻结流程，暂不实现动画。

## 9. 异常流程

| 场景 | 处理原则 | 允许的恢复动作 |
| --- | --- | --- |
| `category` 缺失 | 进入 Error，不猜测默认分类。 | 返回或重新进入有效路径。 |
| `category` 非法 | 进入 Error，不调用随机。 | 返回。 |
| 分类没有可选食物 | 进入 Empty，提示“当前分类暂无可用食物，请先添加菜单。” | 进入 Food Management 或返回。 |
| 用户菜单为空 | 只要系统菜单可用，仍使用系统菜单；不是单独错误。 | 继续正常流程。 |
| 所有菜单项均禁用 | 过滤后为空，进入 Empty。 | 进入 Food Management 或返回。 |
| combo 任一分类为空 | 整个 combo 进入 Empty，不生成部分套餐，不开始动画。 | 进入 Food Management 或返回。 |
| Storage 读取异常 | 不展示内部错误细节，进入 Error。 | 重试或返回。 |
| 菜单字段不完整 | 不把无效项放入候选池，必要时进入 Error；不得静默产生不确定结果。 | 重试或返回。 |
| 候选池生成失败 | 不进入 Spinning，进入 Error。 | 重试。 |
| 连续点击 SpinButton | 只接受第一次有效点击，后续点击被忽略或禁用。 | 等待当前状态结束。 |
| Spinning 中再次点击 | 不改变目标结果，不重启动画。 | 等待动画完成。 |
| 动画中断 | 终止当前轮次，不写入不完整结果，进入 Error 或恢复 Idle。 | 重试或返回。 |
| 动画结束事件重复 | 只处理首个有效完成事件；在用户确认前不写 History。 | 无需额外操作。 |
| 用户点击“再转一次” | 放弃当前结果，不写入 History，重新进入 Preparing。 | 等待下一轮准备完成。 |
| 用户点击“就吃这个”多次 | 只接受第一次确认，避免同一结果重复写入 History。 | 等待确认流程完成。 |
| 导航失败 | 保留当前页面状态并展示可理解的失败反馈。 | 用户再次操作或返回。 |
| 页面离开时仍在动画 | 使动画完成回调失效，避免离页更新状态。 | 重新进入页面后重新准备。 |

异常提示面向用户应简洁明确；内部错误信息只用于调试，不直接展示。

## 10. 设计冻结规则

在 Sprint 3 Planning Review 通过后，后续 Spin Development 应遵守：

1. Spin 仍是唯一转盘页面，不按分类复制页面。
2. 页面统一通过 `menuService.getFoods(category)` 获取单分类最终可用菜单。
3. `combo` 由三个有效分类组成，不新增独立数据分类。
4. `random` 只接收外部传入数据，不读取 Storage、默认数据或 UI 状态。
5. 组件不直接读取 Storage，不直接处理菜单合并、随机和历史记录业务；ResultCard 只派发确认或再转事件。
6. Wheel 只展示动态候选池，默认候选数量为 8，不能绑定默认菜单总量。
7. 页面状态只能使用本规划定义的主状态，不能用互相矛盾的多个布尔值替代状态机。
8. 空分类必须阻止动画并展示 EmptyState。
9. History 只记录用户点击“就吃这个”确认的结果。
10. 所有新增公共函数遵守 `08-Code-Style.md` 的 JSDoc 规范。
11. 本阶段冻结的是设计，不授权提前实现 V1.1 或 V2.0 功能。

## 11. 开发建议

- Development 开始前先以本规划、`04-Architecture.md` 和 `09-Component-Spec.md` 作为评审基线。
- 先实现单分类模式的状态和 Wheel 输入契约，再复用同一流程承接 drink、snack 和 combo。
- 先验证空分类、全部禁用、连续点击和动画结束重复事件，再完善正常结果展示。
- 使用固定的页面状态和单一事件入口，避免页面、组件和工具层各自维护一份随机流程。
- 在微信开发者工具和真实设备上验证安全区域、转盘尺寸、长屏布局、触觉反馈和动画中断行为。
- 完成实现后更新对应 Sprint Report 与 `CHANGELOG.md`，并在 Review 通过前不进入下一 Sprint。

## 12. 本阶段不包含

- 不开发 Spin 页面功能。
- 不创建 Wheel、Pointer、SpinButton、ResultCard、EmptyState 或 Loading 组件文件。
- 不实现转盘动画或触觉反馈调用。
- 不修改 Home 页面。
- 不修改 `defaultMenu.js`、`storage.js`、`menuService.js`、`random.js` 或 `validator.js`。
- 不实现历史记录、Food Management 或其他页面业务。
- 不新增第三方依赖、网络请求、后端、数据库或云开发。
- 不进入 Sprint 4。
