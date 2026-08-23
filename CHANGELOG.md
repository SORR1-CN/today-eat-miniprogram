# Changelog

## v1.0.0.2

- 首页支持分享给好友和分享到朋友圈，分享后统一进入「食盘由缘」首页。

## v1.0.0.1 - First Stable Release

- 正式产品名称统一为「食盘由缘」，产品简称为「吃啥」。
- 完成真机稳定性验证，Single Spin、Combo、Preview 与 Result 流程正常。
- Wheel 视觉旋转使用 CSS transition，JS sampler 仅同步 Pointer Preview 和生命周期状态。
- 优化移动设备运行压力，修复随机卡顿并将 Preview 更新稳定在约 30fps。
- 完善 Light / Dark Theme、详情页导航栏主题与 More 页面返回体验。
- 暂时关闭实时 Wheel tick 音效以保证移动端稳定；音频服务、设置兼容和未来扩展入口继续保留。
- 启用微信小程序组件按需注入，保持本地优先且无后端依赖的运行方式。

## v1.0.0

- 首次发布分类与 Combo 随机转盘。
- 提供菜单管理、历史记录、Light / Dark Theme 和 About 产品信息。
- 支持动态菜单数量、固定 Pointer、实时 Preview 与 Result 确认流程。
