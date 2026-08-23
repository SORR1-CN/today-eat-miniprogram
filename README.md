# 食盘由缘

「食盘由缘」是一个本地优先的微信小程序，产品简称「吃啥」。它用轻量随机转盘帮助你快速结束“今天吃什么”的选择纠结。

## Status

食盘由缘 v1.0.0.2 adds direct sharing to friends and WeChat Moments.

Current version focuses on a stable local-first decision experience, including Wheel interaction, Combo selection, history management and the theme system.

## 核心功能

- 正餐、饮品、零食分类随机选择。
- Combo 模式一次决定完整搭配。
- 支持系统菜单与用户自定义菜单管理。
- 结果确认后保存本地历史记录，最多保留 50 条。
- 支持跟随系统、浅色和深色主题。
- 实时 Wheel tick 音效暂时关闭，相关扩展能力保留供后续版本继续优化。

## 产品体验

产品强调快速进入、温暖视觉和克制反馈。Wheel 是主要交互焦点，Pointer 固定在顶部，Preview 展示当前选择，Result 用于最终确认。

转盘 Motion 包含轻微加速、高速巡航、非线性减速和最后滑移。Pointer Preview 由轻量 sampler 同步，视觉旋转由 CSS transition 完成。

## 技术特点

- 微信小程序原生开发。
- JavaScript、WXML、WXSS。
- 本地 Storage，无登录、后端或网络请求依赖。
- 动态 sector 渲染，菜单数量变化不会改变 Wheel 数据链路。
- 语义 Design Token 支持 Light / Dark Theme。

## 项目结构

```text
today-eat-miniprogram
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

项目主要使用本地数据，不依赖外部后端服务。

## Author

SoRR1

Feedback: 2429231431@qq.com

## License

This repository is currently published for project demonstration.
Usage, modification, and redistribution rights are not granted unless explicitly permitted by the author.
