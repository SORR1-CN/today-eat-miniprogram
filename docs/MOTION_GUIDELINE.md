# Motion Guideline

## 目录

- 动画目标
- Motion Principles
- Wheel Rotation Flow
- Pointer Behavior
- Candidate Pool Refresh Timing
- Result Reveal Timing
- Touch Feedback Timing
- Animation State
- Motion Constraints
- Error Handling
- Future Extension

## 1. 动画目标

Motion 的目标是让随机选择过程清晰、可信、轻松，并保留真实转盘的仪式感。

动画不能改变随机结果，不能把用户的注意力从“快速完成选择”转向等待或装饰。用户应能理解当前处于准备、旋转、停止、对齐还是结果展示阶段。

本规范只冻结后续动画实现的设计契约。本 Sprint 不实现任何动画、CSS Animation、旋转、回弹、震动或 History 写入。

## 2. Motion Principles

- **真实转盘**：Wheel 通过连续旋转、减速、停止和对齐表达真实转盘，不使用抽卡或结果闪现替代。
- **结果不可提前揭示**：动画完成、Pointer 对齐前，不显示最终 ResultCard。
- **Pointer 是固定基准**：Pointer 永远固定，Wheel 围绕固定 Pointer 旋转。
- **候选池不可中途变化**：一轮动画开始后，Wheel 的 `foods` 和 `selectedIndex` 不得改变。
- **页面控制状态**：页面负责业务状态和流程，组件只呈现页面传入的视觉状态。
- **节奏有始有终**：开始、进行中、减速、停止、对齐和结果展示应有明确边界。
- **轻量反馈**：动画不使用强烈闪烁、无限循环、大幅缩放或长时间等待。
- **布局稳定**：动画和状态切换不能改变 Wheel 舞台、Pointer、状态区和按钮区的尺寸。
- **可恢复**：异常或中断时回到已定义的 `Idle` 或 `Error`，不留下半完成结果。
- **原生体验**：遵守微信小程序触控、安全区和设备性能约束。

## 3. Wheel Rotation Flow

### 3.1 冻结流程

```text
Preparing
    ↓
Candidate Pool Ready
    ↓
Wheel Ready
    ↓
Start Spin
    ↓
Acceleration
    ↓
Constant Speed
    ↓
Deceleration
    ↓
Stopping
    ↓
Bounce
    ↓
Pointer Alignment
    ↓
Result Reveal
    ↓
ResultCard
```

### 3.2 子阶段归属

上面的流程节点是动画设计子阶段，不是新增的公开页面状态：

| Motion 子阶段 | 对外视觉状态 |
| --- | --- |
| Preparing、Candidate Pool Ready、Wheel Ready | `Preparing` |
| Start Spin、Acceleration、Constant Speed、Deceleration | `Spinning` |
| Stopping、Bounce、Pointer Alignment | `Stopping` |
| Result Reveal、ResultCard | `Result` |
| 等待用户开始 | `Idle` |

`Stopping` 是 Wheel 的视觉状态，不改变既有页面业务状态机；页面仍负责业务状态切换，组件不能自行把页面改为 Result。

### 3.3 节奏建议

以下是后续实现的初始规划范围，不是本 Sprint 的代码参数：

| 阶段 | 建议节奏 | 目的 |
| --- | --- | --- |
| Acceleration | 200ms 至 300ms | 让开始动作有明确起势。 |
| Constant Speed | 700ms 至 1000ms | 建立持续旋转的真实感。 |
| Deceleration | 600ms 至 900ms | 让用户感知结果正在接近。 |
| Stopping / Bounce / Alignment | 180ms 至 300ms | 完成停止、轻微回弹和指针对齐。 |
| Result Reveal | 对齐后 100ms 至 180ms | 给状态切换留出清晰间隔。 |

具体数值需在后续微信开发者工具和真实设备验证后调整，但不得改变状态顺序和数据契约。

## 4. Pointer Behavior

- Pointer 永远固定在 Wheel 舞台的指定位置。
- Pointer 不旋转，不随 Wheel 改变角度。
- Pointer 不参与随机结果计算。
- `selectedIndex` 由页面或流程层确定，Pointer 只负责提供视觉指向基准。
- Pointer 不读取菜单、Storage 或随机工具。
- Pointer 不自行修改 `visualState` 或页面业务状态。

### 4.1 是否允许轻微弹动

当前冻结方案：**不允许 Pointer 独立弹动**。

停止时的轻微回弹应由 Wheel 的停止表现承载，Pointer 继续保持固定。如果未来需要增强触感或视觉反馈，只能在独立 Review 后评估一个极轻量、一次性的整体对齐反馈，不能让 Pointer 参与旋转或结果计算。本 Sprint 不实现任何弹动。

## 5. Candidate Pool Refresh Timing

候选池生命周期冻结如下：

```text
页面准备完成
    ↓
buildCandidatePool()
    ↓
Wheel 接收 foods
    ↓
确定 selectedIndex
    ↓
动画开始
    ↓
动画结束后不得修改 Candidate Pool
    ↓
用户确认或选择再转
    ↓
下一轮重新生成 Candidate Pool
```

规则：

- `buildCandidatePool()` 是页面级唯一候选池入口。
- 当前实现可以返回可用菜单前 8 项；后续真正的随机候选池只允许替换该方法。
- Wheel 只接收候选池，不读取完整菜单、不读取 Storage、不调用 random。
- 一轮从 Wheel Ready 到 Result 完成前，`foods` 不得新增、删除、排序或替换。
- `selectedIndex` 必须在动画开始前确定，动画过程中不可改变。
- “再转一次”结束当前轮次并重新进入 Preparing，下一轮才刷新候选池。
- “就吃这个”完成确认后，不刷新当前轮次的候选池。
- 候选项少于 8 项时以 Empty Sector 显示空扇区，不复制已有食物项。

## 6. Result Reveal Timing

ResultCard 的出现顺序冻结为：

```text
动画结束
    ↓
Pointer 对齐
    ↓
（未来允许一次轻触觉反馈）
    ↓
Result Reveal
    ↓
ResultCard 出现
```

约束：

- 动画未结束时不得展示最终 ResultCard。
- Pointer 未完成对齐时不得展示最终 ResultCard。
- Result Reveal 只展示已经确定的结果，不重新随机、不修改 Candidate Pool。
- “就吃这个”仍是用户确认事件，ResultCard 出现不等于 History 写入。
- “再转一次”不写入 History，并进入下一轮 Preparing。

## 7. Touch Feedback Timing

本 Sprint 不实现震动或其他触觉反馈，只冻结时机：

- 点击 SpinButton：立即提供按钮按下视觉反馈；不在本 Sprint 触发震动。
- Wheel 开始：进入 `Spinning` 后保持稳定进行中反馈。
- Wheel 停止并完成 Pointer Alignment：未来允许一次轻量触觉反馈。
- ResultCard 出现：使用静态结果和文案表达完成，不连续震动。
- 用户确认“就吃这个”：未来可在确认成功后提供一次轻量反馈，但不能代替文字或视觉反馈。

触觉反馈必须使用微信官方轻量 API，禁止连续震动和长时间震动；具体实现需要后续 Sprint 单独确认。

## 8. Animation State

Wheel 组件只允许接收以下 `visualState`：

- `Idle`
- `Preparing`
- `Spinning`
- `Stopping`
- `Result`

状态含义：

| visualState | 含义 |
| --- | --- |
| `Idle` | Wheel 已就绪但尚未开始。 |
| `Preparing` | Candidate Pool 或 Wheel 输入正在准备。 |
| `Spinning` | Wheel 正在加速、匀速或减速。 |
| `Stopping` | Wheel 正在停止、回弹或完成 Pointer 对齐。 |
| `Result` | 已完成对齐，允许展示 ResultCard。 |

组件禁止：

- 自行修改页面状态。
- 自行生成 Candidate Pool。
- 自行确定 `selectedIndex`。
- 自行触发 History 写入。
- 使用未冻结的额外公开状态替代以上状态。

## 9. Motion Constraints

- 不使用 CSS Animation、无限循环动画或未确认的动画库。
- 不在本 Sprint 实现 `rotate`、旋转角度计算、回弹动画或 Pointer 动画。
- 不修改 `random.js`、`menuService.js`、`storage.js` 或现有页面业务逻辑。
- 不在动画过程中修改 `foods`、`selectedIndex` 或候选池顺序。
- 不允许重复点击导致多轮动画并行运行。
- 不允许动画期间显示最终结果或写入 History。
- 动画失败时不能伪造 Result，也不能把未完成结果当作用户确认结果。
- 动画必须在窄屏、长屏和不同设备性能下保持可理解，不以持续等待换取装饰效果。
- Wheel、Pointer、ResultCard 和按钮的布局尺寸在状态变化时保持稳定。
- 具体页面只通过 Props 和事件通信，组件之间不得互相读取数据。

## 10. Error Handling

| 场景 | 状态处理 | 结果处理 |
| --- | --- | --- |
| category 无效 | 页面进入 `Error` | 不创建 Candidate Pool，不启动 Wheel。 |
| 菜单读取失败 | 页面进入 `Error` | 不启动动画，允许页面级重试。 |
| Candidate Pool 为空 | 页面进入 `Empty` | 不启动 Wheel，不展示最终 ResultCard。 |
| Wheel 输入数量异常 | 页面或组件拒绝无效输入 | 缺少项显示 Empty Sector，不复制食物。 |
| selectedIndex 无效 | 页面进入 `Error` 或阻止启动 | 不开始旋转，不猜测结果。 |
| 动画中断 | 页面恢复 `Idle` 或进入 `Error` | 不展示结果，不写 History。 |
| 动画完成事件重复 | 只接受第一个有效完成事件 | 防止重复 Result Reveal 和重复后续操作。 |
| 页面离开动画未完成 | 使回调失效 | 不更新已离开页面，不保存未确认结果。 |

错误提示应使用用户可理解的文字，不展示内部错误堆栈或实现细节。

## 11. Future Extension

以下内容仅作为后续实现评估，不在本 Sprint 开发：

- 将 `buildCandidatePool()` 从当前前 8 项映射替换为经过 Review 的随机候选池策略。
- 根据实际设备表现调整加速、匀速、减速和对齐时长。
- 评估 Wheel 的缓动曲线、轻微回弹和停止手感。
- 在 Pointer 固定原则不变的前提下评估一次性对齐反馈。
- 在用户确认边界明确后接入 History 持久化。
- 在 UI Guideline 允许范围内接入一次性轻触觉反馈。

Future Extension 不授权提前进入 V2、登录、云同步、AI 推荐或其他未确认功能。
