# 吃啥？

「吃啥？」是一个本地优先的微信小程序，帮助用户用轻量随机转盘快速结束“今天吃什么”的选择纠结。

## 核心功能

- 正餐、饮品、零食分类随机。
- Combo 模式一次决定完整搭配。
- 支持系统菜单与用户自定义菜单管理。
- 结果确认后保存本地历史记录，最多保留 50 条。
- 支持跟随系统、浅色和深色主题。
- Wheel 旋转支持轻量 sector tick 音效，并可在 More 页面关闭。

## 产品体验

产品强调快速进入、温暖视觉和克制反馈。Wheel 是主要交互焦点，Pointer 固定在顶部，Preview 始终来自当前旋转角度，Result 负责最终确认。

Motion 使用分阶段物理表现：轻微加速、高速巡航、非线性减速和最后滑移。音效只响应真实 Pointer sector 变化，不使用时间模拟。

公开反馈邮箱：`2429231431@qq.com`

## 技术特点

- 微信小程序原生开发。
- JavaScript、WXML、WXSS。
- 本地 Storage，无登录、后端或网络请求依赖。
- 动态 sector 渲染，菜单数量变化不改变 Wheel 数据链路。
- 语义 Design Token 支持 Light / Dark Theme。

## 项目结构

```text
project009（今天吃什么微信小程序）
├── miniprogram
│   ├── components       # Wheel、Pointer、Result、Loading 等组件
│   ├── pages            # Home、Spin、Food、History、More、About
│   ├── styles           # Design System Token
│   ├── utils            # random、menu、history、theme、sound、motion 服务
│   └── data             # 默认菜单
├── docs                 # 架构、设计、验证和发布文档
├── scripts              # 资源生成与辅助脚本
└── .gitignore
```

## 本地运行

1. 使用微信开发者工具导入 `miniprogram/` 目录。
2. 根据开发者工具提示完成编译。
3. 从 Home 进入 Combo 或分类 Wheel。

本项目不需要配置 API Key，也不依赖外部服务。

## 发布说明

发布前请确认：

- 私有 IDE 配置、环境变量、密钥和原始截图未被提交。
- 发布安全报告中的扫描结果已复核。
- 小程序平台所需的 AppID 和发布权限由项目负责人在私有环境中配置。

## License

当前尚未选择开源许可证。本项目在许可证明确前不授予公开使用、修改或再分发许可。
