<!--
Sync Impact Report
- Version change: 未批准模板（占位） → 1.0.0（首次批准，等同 MAJOR）
- Modified principles:
  - [PRINCIPLE_1_NAME] → I. 中文优先交付文档
  - [PRINCIPLE_2_NAME] → II. 纯前端边界
  - [PRINCIPLE_3_NAME] → III. 静态优先与性能预算
  - [PRINCIPLE_4_NAME] → IV. 可访问性与语义化
  - [PRINCIPLE_5_NAME] → V. 内容与发布治理
- Added sections: 项目约束（替换 [SECTION_2_NAME]）、开发流程与质量门禁（替换 [SECTION_3_NAME]）
- Removed sections: 无
- Follow-up TODOs: 无。已生成的 001 号功能文档不在本命令范围内改写；如需统一语言须另行提出。
-->

# 企业级官网（001）Constitution

## Core Principles

### I. 中文优先交付文档

所有后续交付的规格类文档 MUST 以简体中文撰写。文档范围包括 `spec.md`、
`plan.md`、`tasks.md`、`research.md`、`data-model.md`、`quickstart.md`、
`contracts/`、`checklists/`。英文 MUST 仅用于技术专有名词、框架或产品名称、
标准标识符与代码/命令示例。禁止出现整句英文叙述或英文段落标题。

理由：需求方与评审者在同一语言下核对验收标准，避免翻译偏差导致返工。

### II. 纯前端边界

功能 MUST 在静态前端内实现。禁止新增自研服务端、数据库或运行时 API。
外部能力 MUST 通过可配置端点接入，且端点失败时不得阻断页面其余内容。

理由：用户明确要求"不要后端，只要前端"；静态产物可部署至任意 CDN。

### III. 静态优先与性能预算

内容页 MUST 在构建期预渲染，并默认零客户端 JavaScript。Lighthouse 性能、
无障碍、SEO 得分 MUST 分别不低于 90、95、95。常规网络下首屏内容 MUST
在 3 秒内可见。

理由：对应 SC-006 与搜索可见性要求，静态输出是达成该目标的最短路径。

### IV. 可访问性与语义化

所有图片 MUST 提供替代说明。主要操作 MUST 支持键盘完成。页面 MUST 使用
语义化地标，并保持清晰的键盘焦点样式。

理由：对应 FR-014 与 SC-005，避免交互对部分访客不可用。

### V. 内容与发布治理

内容条目 MUST 通过 `draft` 状态控制可见性。未经审核的内容 MUST NOT 进入
静态产物或站点地图。发布 MUST 通过重新构建完成。外部服务凭据 MUST 通过
环境变量注入，不得写入仓库。

理由：对应 FR-015、FR-016，保证运营人员可独立维护且未公开信息不外泄。

## 项目约束

- 技术栈：Astro 5、TypeScript 5、Tailwind CSS 4；Node.js 22 LTS 用于校验与构建。
- 项目类型：静态网站，无后端运行时；构建产物位于 `dist/`。
- 外部依赖：表单服务默认 Formspree，统计服务默认 Plausible，内容后台认证
  依赖 Git Gateway 或 Git provider OAuth，均作为外部服务而非自研后端。
- 交付语言：规格类文档使用简体中文；技术专有名词与标准标识符保留英文。
- 品牌素材、客户案例与法律文案由需求方提供；仓库内示例内容仅作占位。

## 开发流程与质量门禁

- 任何实现 MUST 先通过 `npm run check` 与 `npm run build`。
- 端到端验证 MUST 覆盖桌面与移动视口；`npm run test:e2e` 与
  `npm run lighthouse` 必须达到上述性能与质量阈值。
- 每次生成规格类文档后 MUST 按原则 I 复核语言合规性。
- 每个功能变更 MUST 在对应功能的 `tasks.md` 中逐项标记完成状态。

## Governance

本章程优先于项目内其他临时约定；发生冲突时以本章程为准。

修订流程：提出修订 → 说明影响与版本类型 → 更新 Sync Impact Report →
获得项目所有者确认 → 记录批准日期。

版本策略采用语义化版本：MAJOR 用于删除或重新定义原则；MINOR 用于新增原则
或实质性扩展；PATCH 用于措辞澄清与非语义修正。PATCH 不得改变验收门槛。

合规审查：每次 `/speckit.plan`、`/speckit.tasks`、`/speckit.implement`
执行时 MUST 核对本章程；不符合项 MUST 在继续前修正，或记录明确豁免理由。

**Version**: 1.0.0 | **Ratified**: 2026-11-28 | **Last Amended**: 2026-11-28
