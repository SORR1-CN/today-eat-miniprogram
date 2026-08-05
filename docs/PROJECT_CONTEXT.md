# Project Context

## 文档定位

本文档是“今天吃什么”项目的长期上下文入口，供后续 Sprint、Review 和新的 Agent 快速了解当前已经确认的项目边界与设计决策。

本文档是当前共识的摘要，不替代详细规范。涉及具体需求、架构、UI、组件和代码规范时，应继续以对应文档为准：

- `00-Project-Overview.md` 至 `03-Development-Spec.md`：项目、需求和开发规格。
- `04-Architecture.md`：页面、模块、数据流和 Storage 架构。
- `05-UI-Guideline.md`：视觉与交互规范。
- `06-Default-Data.md`：默认菜单数据规范。
- `07-Roadmap.md`：已确认的版本路线图。
- `08-Code-Style.md`：代码组织与工具层约束。
- `09-Component-Spec.md`：组件职责和通信边界。
- `10-Git-Workflow.md`：分支、Review 和交付流程。
- `11-UX-Decision.md`：Spin 用户确认流程的冻结决策。
- `MOTION_GUIDELINE.md`：Wheel Motion、Pointer、候选池生命周期和结果展示时机规范。
- `Sprint-3-Planning.md`：Spin 设计冻结方案。

## 1. Project Overview

### 项目名称

今天吃什么（微信小程序）

### 一句话介绍

通过真实随机转盘，帮助用户快速结束“今天吃什么”的选择纠结。

### 项目定位

本项目的目标是降低用户的决策成本，而不是寻找最佳答案。用户选择一个随机分类，转盘给出一个结果；用户可以继续随机，也可以确认最终选择。

### 项目目标

- 让用户用较少操作完成用餐选择。
- 用轻量、真实的转盘过程提供明确结果和适度仪式感。
- 使用本地默认菜单和用户菜单，保持功能简单、可理解、可维护。
- 通过单一 Spin 页面统一承载 meal、drink、snack 和 combo 模式。

### 目标用户

需要快速解决“今天吃什么”选择问题、希望减少纠结成本的微信用户。

### 本项目不是

- 菜谱。
- 推荐算法平台。
- 外卖平台。
- 餐厅查询、商家或地图服务。

### 本项目是

帮助用户快速完成“今天吃什么”这一决策的小程序。

## 2. Design Philosophy

当前已经确认的设计理念如下：

- **真实转盘**：通过转盘旋转、减速、回弹和指针定位呈现真实随机过程，不使用抽卡替代转盘。
- **仪式感**：开始、旋转、停止、确认各阶段有清晰反馈，让结果更容易被接受。
- **极简**：只保留完成选择所需的核心操作，不把产品扩展成内容或服务平台。
- **治愈**：视觉和交互保持轻松、友好、低压力，帮助用户结束纠结。
- **微信原生体验**：遵守微信小程序页面、触控、安全区、Storage 和官方反馈 API 的使用习惯。
- **高一致性**：页面、组件、状态、文案和交互反馈遵循统一规范。
- **页面职责单一**：一个页面只负责一个明确的业务或导航职责。
- **工具层职责单一**：工具只处理所属数据或通用逻辑，不混入 UI、动画和页面流程。

## 3. Architecture Summary

### Home

应用入口，只负责欢迎语、四个随机入口和 More 入口。Home 不负责随机、菜单合并、Storage 或历史记录。

### Spin

唯一随机页面。根据 `category` 处理 `meal`、`drink`、`snack` 和 `combo`，负责菜单获取编排、候选池、状态机、转盘过程、结果确认和页面级导航。

### More

整个 App 的功能导航中心，只提供 Food Management、History 和 About 入口，不处理菜单数据或历史记录业务。

### Food Management

食物管理页面的正式职责入口。当前为占位页，后续承接用户菜单管理，不在本 Sprint 实现业务。

### History

展示本地历史记录。History 只保存用户点击“就吃这个”确认后的最终结果，不保存每一次未确认的随机结果。

### About

展示作者信息和联系方式，不参与随机、菜单和历史记录流程。

## 4. Frozen Decisions

### Home

Home 仅负责：

- 欢迎语。
- 四个随机入口。
- More 入口。

### More

More 仅负责进入：

- Food Management。
- History。
- About。

### Spin

- Spin 是唯一随机页面。
- 不按分类复制页面。
- `combo` 由 meal、drink、snack 三个分类组成，不是独立食物分类。
- 页面统一通过 `menuService` 获取最终可用菜单。

### Wheel

- 展示动态候选池，不展示全部菜单。
- 默认候选数量为 8；少于 8 项时使用实际数量，不重复填充。
- Pointer 固定在指定位置，不旋转。
- 只有 Wheel 旋转，保留真实转盘的仪式感。
- 冻结 Props 为 `foods`、`selectedIndex`、`visualState`、`duration`。
- Wheel 固定提供 8 个视觉扇区，缺少候选项时显示 Empty Sector 占位，不复制食物项。

### Result and History

- 转盘停止只代表展示结果，不代表用户最终确认。
- ResultCard 只保留“再转一次”和“就吃这个”两个操作。
- “再转一次”放弃当前结果，不写入 History。
- “就吃这个”确认当前结果，只写入一条 History 记录。
- 同一确认操作重复触发不得产生重复记录。

### Random

- 不读取 Storage。
- 不读取 `menuService`。
- 不读取 `defaultMenu`。
- 不负责动画。
- 只接收外部传入的数据并返回随机结果。

### menuService

`menuService` 是统一菜单入口，负责读取系统菜单、读取用户菜单、合并菜单和过滤 `enabled === true`。页面不自行组合多个菜单来源。

### Storage

- UI 和页面禁止直接访问微信 Storage API。
- Storage 读写由统一工具封装。
- 已确认 Key 包括 `history`、`userFoods`、`settings` 和 `version`。
- 清理操作必须限定到明确 Key，不使用全局清理接口。

### State Machine

Spin 的主状态为：

- `Idle`
- `Preparing`
- `Spinning`
- `Result`
- `Empty`
- `Error`

正常流程为：`Preparing → Idle → Spinning → Result`。Result 状态等待用户确认或再次随机；Empty 和 Error 不允许启动转盘。

### Motion

- Motion 只允许使用 `Idle`、`Preparing`、`Spinning`、`Stopping`、`Result` 五个公开视觉状态。
- Acceleration、Constant Speed、Deceleration、Bounce 和 Pointer Alignment 是 Motion 子阶段，不是额外状态。
- Pointer 永远固定、不旋转、不参与结果计算。
- Candidate Pool 只通过页面级 `buildCandidatePool()` 生成；动画开始后不得修改，下一轮才重新生成。
- ResultCard 必须在动画完成、Pointer 对齐和 Result Reveal 之后出现。
- 当前只完成 Motion Planning，不实现动画、震动或 History 持久化。

## 5. Development Principles

### 页面

页面负责页面级状态、流程编排、用户操作响应和导航，不直接承担共享数据实现。

### 组件

组件负责展示和局部交互，通过属性接收数据、通过事件通知页面。组件不得直接读取 Storage、菜单服务或随机工具，也不得互相读取数据。

### 工具层

工具层负责数据处理和通用逻辑，保持与 UI、动画和页面生命周期分离。

### UI 与 Storage

UI 不得直接读取或写入 Storage。所有持久化行为必须通过统一 Storage 工具和页面流程完成。

### Random

Random 只负责随机结果，不负责动画、触觉反馈、页面状态或历史记录写入。

### menuService

所有最终菜单读取统一经过 `menuService`，页面不得自行合并系统菜单和用户菜单。

### 依赖方向

页面编排流程，组件展示 UI，工具处理数据，数据模块提供默认数据，静态资源只作为资源被引用。依赖方向保持简单、单向、可测试。

## 6. Sprint Progress

| Sprint | 状态 | 已确认内容 |
| --- | --- | --- |
| Sprint 0 | 已完成 | Project Foundation、目录结构、文档体系和初始架构约定。 |
| Sprint 1 | 已完成 | Home 页面入口及 Review Fix 后的 More 导航职责。 |
| Sprint 2 | 已完成 | Default Data、Storage、menuService、random 和 validator 数据基础。 |
| Sprint 3 | 已完成 | Spin Planning、组件体系、状态机、交互和 UX Review Fix。 |
| Sprint 4 | 已完成 | 已完成 Spin Skeleton、候选池、结果绑定、静态 UI 和 Motion 契约冻结。 |
| Sprint 5A | 已完成 | 已完成 Wheel 基础旋转、目标对齐和完成事件保护。 |
| Sprint 5B | 已完成 | 已完成 Ease-Out、轻量回弹和结果展示节奏。 |
| Sprint 5C | 已完成 | 已完成 Motion 参数统一、Combo stagger 和动画清理。 |
| Sprint 5D | 已完成 | 已完成 Motion Debug、配置分层和 Device Readiness 静态准备。 |
| Sprint 6A | 已完成（设备验证待执行） | 已完成 UI Polish 和静态检查；微信开发者工具及真机验证受当前环境限制。 |

## 7. Current Milestone

当前已经完成：

- Foundation。
- Home。
- Data Foundation。
- Spin Planning。

当前里程碑为 Sprint 6A Device Validation & UI Polish。已完成现有 UI 的尺寸和间距打磨，以及 JavaScript、JSON 和差异检查；微信开发者工具和真实设备验证仍需在具备对应环境后执行。

后续任何工作都应继续以本上下文、Architecture、Component Spec、Code Style、Sprint 3 Planning、UX Decision 和 MOTION_GUIDELINE 作为开发基线，并等待当前设备验证结果后再决定下一阶段。

## 8. Roadmap

以下路线图来自已经确认的 `07-Roadmap.md`，本上下文不新增版本功能：

### V1.0

- 转盘。
- 默认菜单。
- 用户菜单。
- 历史记录。
- 关于页面。

V1.0 保持本地优先，不包含登录、云同步、后端、数据库、网络请求、商家、地图、AI 推荐或社交分享。

### V1.1

- 最近吃过降低概率。
- 收藏菜品。
- 更多设置。

### V1.2

以本地体验、稳定性、数据兼容和适配质量优化为主，不扩大核心产品范围。

### V2.0

既有路线图仅评估以下方向：

- 云同步。
- 登录。
- AI 推荐。
- 多设备同步。

V2.0 不属于当前开发范围，也不得提前进入 V1 或 Sprint 4 实现。
