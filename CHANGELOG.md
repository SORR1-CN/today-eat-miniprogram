# Changelog

## v1.0.0

- 发布「吃啥？」v1.0.0：分类与 Combo 随机转盘、菜单管理、历史记录、Light/Dark Theme、音效开关和 About 产品信息均已纳入发布版本。
- Wheel 保持动态 sector、固定 Pointer、Preview 与 Result 数据链路；Motion 使用约五秒分阶段惯性表现。
- 完成发布前安全审计、Git 忽略规则和本地验证记录整理。

## v1.0.0-rc.1

- 完成发布候选版本安全审查和仓库上传规则整理。
- 保留公开作者署名 `SoRR1` 与产品反馈邮箱 `2429231431@qq.com`。
- 排除私有 IDE 配置、环境文件、临时日志和原始验证截图。

## Sprint 0

- 日期：未在既有 Sprint Report 中记录（本次按历史记录整理）
- 标题：Project Foundation

### 完成内容

- 建立项目目录结构和 `docs` 文档体系。
- 建立项目概览、需求、开发规格、架构、UI、默认数据和 Roadmap 文档骨架。
- 初始化原生微信小程序工程结构，不引入后端、网络请求或第三方依赖。
- 确认本地优先、页面职责分离、默认菜单与用户菜单分离等基础边界。

### Review Fix

- Sprint 0 关闭报告中的文档补全要求调整为随开发进展维护，不作为当前开发前置条件。
- 后续开发如需求或实现发生变化，应同步更新 Spec、PRD 和 Development Spec。

## Sprint 1

- 日期：未在既有 Sprint Report 中记录（本次按历史记录整理）
- 标题：Home 页面开发与 Review Fix

### 完成内容

- 实现 Home 欢迎语、四个随机入口和 More 入口。
- 四个入口导航至 Spin 的 `meal`、`drink`、`snack` 和 `combo` 模式。
- 增加页面进入淡入、按钮按下缩放和官方轻触觉反馈。
- 处理安全区域、iPhone、Android 和长屏适配基础。

### Review Fix

- Home 职责最终收敛为欢迎语、四个随机入口和 More 入口。
- `pages/menu` 重命名为 `pages/more`，More 调整为全 App 功能导航中心。
- More 增加 Food Management、History 和 About 三个导航入口。
- 新增 Food Management 占位页。
- Architecture 同步确认 Home、More 和 Food Management 的职责边界。

## Sprint 2

- 日期：未在既有 Sprint Report 中记录（本次按历史记录整理）
- 标题：Data Foundation 与 Review Fix

### 完成内容

- 完善 `defaultMenu.js`，录入 meal 40 项、drink 30 项、snack 30 项默认菜单。
- 实现 Storage 统一封装及 `history`、`userFoods`、`settings`、`version` Key。
- 新增 `menuService.js`、`random.js` 和 `validator.js`。
- 确认系统菜单、用户菜单、最终菜单、启用状态、字段校验和随机工具的职责边界。

### Review Fix

- 移除 Storage 全局 `clear()`，改为按 Key 清理接口。
- 增加 `menuService.getFoods(category)` 统一菜单入口。
- Random 改为只接受外部数据，不读取 Storage、defaultMenu 或 menuService。
- 为 utils 公共函数补充 JSDoc。

## Sprint 3

- 日期：未在既有 Sprint Report 中记录（本次按历史记录整理）
- 标题：Spin Planning、页面命名重构与 UX Review Fix

### 完成内容

- 将 `pages/menu` 统一重命名为 `pages/more`。
- 冻结 Spin 页面布局、组件树、状态机、交互流程、候选池和动画流程。
- 冻结 Wheel、Pointer、SpinButton、ResultCard、EmptyState 和 Loading 的组件职责。
- 新增 Code Style、Component Spec、Git Workflow 和 UX Decision 文档。
- 明确 Spin 是唯一随机页面，默认候选池数量为 8。

### Review Fix

- History 只记录用户点击“就吃这个”确认后的最终结果。
- Result 状态增加“再转一次”和“就吃这个”确认分支。
- Wheel 建议 Props 冻结为 `foods`、`targetIndex`、`status`、`duration`。
- Pointer 固定不旋转，仅 Wheel 负责旋转。
- SpinButton 增加 loading 状态说明。
- ResultCard 冻结“再转一次”和“就吃这个”两个操作。

## Sprint 4C

- 日期：2026-07-31
- 标题：Motion Planning

### 完成内容

- 新增 `docs/MOTION_GUIDELINE.md`。
- 冻结 Wheel Rotation Flow、Pointer Behavior、Candidate Pool 生命周期和 ResultCard 出现时机。
- 冻结公开视觉状态 `Idle`、`Preparing`、`Spinning`、`Stopping`、`Result`。
- 同步更新 PROJECT_CONTEXT、Component Spec、UX Decision、Sprint 3 Planning 和 INDEX。

### Review Fix

- None

## Sprint 5A

- 日期：2026-07-31
- 标题：Wheel Rotation Foundation

### 完成内容

- Wheel 接入真实基础旋转、固定 6 圈和目标扇区对齐。
- 页面接入 `calculateTargetAngle()`、`duration` 和 Wheel `complete` 事件。
- Combo 保持三个独立 Wheel，并在全部完成后展示结果。
- 仅使用线性过渡，未实现减速、回弹、震动或 History。

### Review Fix

- `transitionend` 作为 Wheel 正常完成入口，Timer 保留为 fallback。
- 增加完成事件幂等保护，确保每轮只派发一次 `complete`。
- 统一 Wheel Motion 常量，使用 `DEFAULT_ROTATION_COUNT` 和 `DEGREES_PER_TURN`。

## Sprint 5B

- 日期：2026-07-31
- 标题：Motion Quality

### 完成内容

- Wheel 接入 Ease-Out、轻微 Back Ease 回弹和最终精确对齐。
- Combo 三个 Wheel 保持同步启动、同步停止和全部完成后展示结果。
- ResultCard 增加轻量 Fade + Up 出现效果。

### Review Fix

- None

## Sprint 5C

- 日期：2026-07-31
- 标题：Motion Polish

### 完成内容

- 新增统一 Motion 配置入口。
- Combo Wheel 接入 0ms / 60ms / 120ms stagger。
- 完善动画 Timer 清理、页面离开清理和 Result 门控。
- ResultCard Reveal 参数接入统一配置。

### Review Fix

- None

## Sprint 5D

- 日期：2026-07-31
- 标题：Motion Polish Finalization & Device Readiness

### 完成内容

- Motion Config 按 Wheel、Result Reveal、Combo Motion 分层。
- 新增默认关闭且 Release 禁用的集中式 Motion Debug。
- 完善 Combo stagger、页面离开清理和 WXSS 稳定性细节。
- 完成静态和运行级 Motion 自检，整理真机验证清单。

### Review Fix

- None

## Sprint 5E

- 日期：2026-08-01
- 标题：Dynamic Wheel Architecture Upgrade

### 完成内容

- Wheel 从固定 8 扇区升级为由 `foods.length` 驱动的动态 N 扇区。
- Pointer index、实时 preview 与最终 selectedIndex 统一按动态 sector angle 计算。
- Combo 的三组候选池、转盘和结果绑定保持独立。

### Review Fix

- None

## Sprint 5F

- 日期：2026-08-01
- 标题：Dynamic Wheel Refinement & Real Physics Motion

### 完成内容

- 修复动态文本定位，改为按各自极坐标独立定位的径向逐字排版，并按密度限制盘内标签数量。
- Wheel 接入约 6000ms 的加速、高速与自然减速三阶段运动；预览仍只由实时 rotation 计算。
- 移除旧的线性运动配置，Wheel 最终自然停止至已选扇区，不使用回弹。

### Review Fix

- 50 项及以上启用高密度稀疏标签策略；20 至 49 项限制盘内标签密度，避免 Combo 小转盘文字重叠。
- 停止角度改为在已选扇区中心的安全范围内随机偏移，结果绑定不变。
- 取消动态文字隐藏策略，所有扇区生成标签；高密度时只缩小字号和截断文本。

## Sprint 6A

- 日期：2026-07-31
- 标题：Device Validation & UI Polish

### 完成内容

- 完成 Home、More、Spin 及既有按钮组件的尺寸和间距微调。
- 统一关键按钮的窄屏触控高度，保持安全区、颜色、圆角和现有页面结构不变。
- 完成 JavaScript、JSON、路由和 UI 修改范围的静态检查。
- 记录微信开发者工具和真实设备验证的当前环境限制。

### Review Fix

- None

## Sprint 6B

- 日期：2026-08-01
- 标题：Wheel UX Polish（最终体验优化）

### 完成内容

- 修正连续多轮 Wheel 目标角度计算，保证 Pointer、Wheel、`selectedIndex` 和 ResultCard 结果一致。
- 增加单分类和 Combo 完成事件的结果索引校验。
- 增加基于候选池的 Wheel 实时结果预览，并在完成时锁定最终结果。
- 优化 Pointer、径向 Wheel 文字、当前扇区高亮、Wheel 尺寸和 ResultCard 视觉层级。
- 移除停止后的 Bounce，保持 `3800ms` Ease-Out 自然停止。
- 优化 Spin 页面标题、结果文案和首屏按钮布局。
- More 页面增加返回 Home 入口。

### Review Fix

- None

## Sprint 6A - Menu Library Expansion

- 日期：2026-08-01
- 标题：Menu Library Expansion & Data Structure Upgrade

### 完成内容

- 默认菜单版本升级至 `1.1.0`，扩充为 meal 100 项、drink 80 项、snack 80 项。
- 增加 `schemaVersion` 元数据，继续使用稳定 `id`、完整 `name`、`category`、`source`、`enabled`、`weight` 和 `createdAt` 字段。
- Wheel 不再在 JavaScript 数据层截断名称，所有 food 标签完整进入组件，显示裁切由视觉容器负责。

### Review Fix

- None

## Sprint 6B - Food Management Foundation

- 日期：2026-08-01
- 标题：Food Management Foundation + Dynamic Wheel Text Layout Refinement

### 完成内容

- Storage 增加用户菜单专用读写接口，menuService 增加用户食物创建、添加、更新启用状态和删除能力。
- 系统菜单与用户菜单继续通过 `getFoods(category)` 合并，并保持 `enabled === true` 过滤。
- Wheel 标签字号提升，保持完整名称、全量标签、动态中心线定位和视觉裁切。

### Review Fix

- None

## Sprint 6C

- 日期：2026-08-01
- 标题：Food Management UI + Wheel Label Position Calibration

### 完成内容

- 实现 Food Management 页面分类查看、添加、编辑、启用切换和用户食物删除。
- 系统菜单保持只读，页面通过 menuService 操作用户菜单。
- 校准 Wheel 标签容器的中心定位、旋转中心和 Combo 紧凑布局。

### Review Fix

- None

## Sprint 6D

- 日期：2026-08-01
- 标题：UI/UX Polish + Real Device Validation

### 完成内容

- 完成动态 Wheel 10、50、100 sector 的静态和运行级模拟验证，确认 sector、Pointer preview、selectedIndex 与 Result 绑定链路未破坏。
- 调整单分类 Spin Wheel stage 宽度，使窄屏下页面横向内容区与 Wheel 尺寸一致。
- 增加 Spin 页面 `onShow()` 菜单刷新入口：从 Food Management 返回后重新读取菜单，Spinning 状态保持当前动画和候选池不变。
- 完成 Home、Spin、More、Food Management 的安全区、按钮、文字溢出和 Combo 排版复核。
- 补充真实设备验证清单，并记录当前环境未安装微信开发者工具的限制。

### Review Fix

- None

## Sprint 6F

- 日期：2026-08-01
- 标题：Global UI/UX Design System Polish

### 完成内容

- 新增全局 Design System 令牌，统一页面背景、内容表面、主色、文字、分割线、圆角和阴影。
- Home 将 Combo 入口提升为“开始决定今天吃什么”主入口，其他分类作为辅助入口。
- 统一 Spin Preview、ResultCard、Food Management、More 和基础按钮的视觉层级与按下反馈。
- 增加轻量 Loading 呼吸反馈，保持现有 Result Reveal 和 Motion 数据流。

### Review Fix

- None

## Sprint 6G

- 日期：2026-08-01
- 标题：UI/UX Final Polish + Theme Preparation

### 完成内容

- 增加语义化 Theme-ready Design Token，并保留现有 `--ds-*` 兼容别名。
- 收口 Home、Spin、ResultCard、Food Management 和 More 的标题、间距、圆角、阴影和按钮高度。
- Food Management 的分类、来源和启用状态改为轻量标签。
- 保持深色模式未实现，不新增主题切换入口。

### Review Fix

- None
