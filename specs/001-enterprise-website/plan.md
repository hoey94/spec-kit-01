# Implementation Plan: 企业级官网（001）

**Branch**: `001-enterprise-website` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-enterprise-website/spec.md`

**Note**: 本方案按用户约束"不要后端，只要前端"设计：无自研服务端、无数据库、无运行时 API。

## Summary

交付一个纯前端静态企业官网，覆盖品牌首页、产品/服务能力、场景方案、客户案例、安全合规、帮助文档、咨询转化与法律信息。采用 Astro 静态生成 + TypeScript + Tailwind CSS；咨询表单通过可配置的第三方表单服务提交，运营内容通过 Git 仓库与纯前端 Decap CMS 后台维护，访问数据通过外部统计脚本采集。产物为可直接部署到静态托管/CDN 的目录。

## Technical Context

**Language/Version**: TypeScript 5.x；Node.js 20 LTS（仅构建/开发期）

**Primary Dependencies**: Astro 5.x、@astrojs/check、Tailwind CSS 4.x、@playwright/test、Decap CMS 3.x（纯前端后台）、Formspree（外部表单端点）、Plausible（外部统计脚本）

**Storage**: N/A（无数据库）。内容以 Markdown/MDX + YAML frontmatter 存于 Git 仓库；草稿通过 `draft: true` 在构建时排除；线索由外部表单服务承载。

**Testing**: `astro check`（类型/模板校验）、Playwright 端到端测试（导航、表单、响应式、键盘）、Lighthouse CLI（性能 ≥ 90、无障碍 ≥ 95、SEO ≥ 95）

**Target Platform**: 静态托管/CDN；现代浏览器最近两个大版本；桌面、平板、手机三类视口

**Project Type**: static web site（frontend-only，无后端运行时）

**Performance Goals**: 主要页面首屏内容常规网络下 ≤ 3 秒（SC-006）；内容页默认零客户端 JavaScript；Lighthouse 性能 ≥ 90、无障碍 ≥ 95、SEO ≥ 95

**Constraints**: 无自研后端、无数据库、无服务端运行时；表单/统计依赖外部服务且端点可配置；无公开用户账号、在线支付与社区；首期仅简体中文；品牌素材、案例与法律文案由需求方提供

**Scale/Scope**: 约 8~10 个公开页面、30~50 条内容项、3 类屏幕尺寸、1 种语言；单仓库单项目

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` 当前为未批准的模板占位内容，无生效的项目原则条款，因此没有来自宪法的强制门禁；以下为本次用户约束转化出的可执行门禁。

| Gate | 规则 | 结果 |
|---|---|---|
| U-1 | 不引入自研后端、数据库或服务端运行时 | PASS（静态生成 + 外部服务） |
| U-2 | 咨询表单可提交且企业侧可查看记录 | PASS（Formspree 端点 + 服务侧收件箱/邮件通知） |
| U-3 | 运营可独立维护内容并控制草稿/发布 | PASS（Decap CMS 前端后台 + `draft` frontmatter + Git 认证） |
| U-4 | 搜索可见、社交分享、性能与无障碍达标 | PASS（构建期元数据、静态 HTML、语义化、Lighthouse 门禁） |
| U-5 | 范围不含登录/支付/社区/多语言 | PASS（与规格 Assumption 一致） |

**Phase 1 后重新评估**: U-1 ~ U-5 均保持 PASS。外部表单服务与 Git 认证属于外部依赖，未引入自研后端；草稿不进入静态产物，未发布内容不会对外暴露。

## Project Structure

### Documentation (this feature)

```text
specs/001-enterprise-website/
├── plan.md              # 本文件（/speckit.plan 输出）
├── research.md          # Phase 0 研究成果
├── data-model.md        # Phase 1 数据/内容模型
├── quickstart.md        # Phase 1 验证指南
├── contracts/           # Phase 1 契约
└── tasks.md             # Phase 2 输出（本命令不创建）
```

### Source Code (repository root)

```text
src/
├── assets/                  # 品牌图片、图标、字体
├── components/              # 导航、页脚、卡片、CTA、咨询表单等 Astro 组件
├── content/                 # Astro content collections
│   ├── capabilities/        # 产品/服务能力
│   ├── scenarios/           # 场景/解决方案
│   ├── cases/               # 客户案例
│   ├── help/                # 帮助文章
│   └── site-config.json     # 品牌、导航、页脚、SEO 默认值
├── layouts/                 # 全站布局与 SEO 元信息
├── pages/
│   ├── index.astro
│   ├── capabilities/
│   ├── scenarios/
│   ├── cases/
│   ├── security.astro
│   ├── help/
│   ├── contact.astro
│   ├── privacy.astro
│   └── legal.astro
├── scripts/                 # 客户端 TypeScript（表单校验、交互增强）
├── styles/                  # 全局样式与设计令牌
└── env.d.ts
public/
├── favicon.svg
├── robots.txt
└── og-default.png
admin/                       # Decap CMS 纯前端后台
├── index.html
└── config.yml
tests/
├── e2e/                     # Playwright 端到端测试
└── lighthouse/              # 性能/无障碍/SEO 门禁配置
astro.config.mjs
tsconfig.json
package.json
.env.example                 # PUBLIC_FORMSPREE_ENDPOINT / PUBLIC_ANALYTICS_ID
```

**Structure Decision**: 单仓库单项目，所有前端源码位于仓库根目录的 `src/`；`admin/` 为独立的纯前端 CMS 页面，不参与站点主体构建产物之外的服务端逻辑；不创建 `backend/`、`api/` 或任何服务端目录。

## Phase 0 / Phase 1 Artifacts

- [research.md](./research.md)：技术栈、无后端表单、内容维护、统计、SEO/性能、测试策略的决策与备选方案
- [data-model.md](./data-model.md)：内容实体、字段、关系、校验规则与状态流转
- [contracts/](./contracts/)：表单提交契约、内容 schema 契约、统计事件契约、CMS 认证契约
- [quickstart.md](./quickstart.md)：可运行的搭建与端到端验证指南

## Complexity Tracking

无 Constitution 违规项，无需填写。
