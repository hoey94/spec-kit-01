# Quickstart: 企业级官网（001）验证指南

**Feature**: [spec.md](../spec.md) | **Plan**: [plan.md](../plan.md) | **Contracts**: [contracts/](./contracts/)

本指南用于在实现完成后端到端验证"纯前端企业官网"。下文命令对应 [plan.md](../plan.md) 中约定的项目结构；实现阶段需先建立 `package.json` 脚本与配置文件。

## Prerequisites

- Node.js 22 LTS 与 npm（校验与构建在 Node 22 上通过）
- Git 仓库与可访问的内容仓库权限
- 外部表单服务账号（默认 Formspree，端点写入环境变量）
- Git provider OAuth 或托管平台提供的 Git Gateway（供 `/admin/` 后台使用）
- 需求方提供的品牌素材、文案、案例与法律信息

## Setup

```bash
npm install
cp .env.example .env
# 在 .env 中填写 PUBLIC_FORMSPREE_ENDPOINT、PUBLIC_ANALYTICS_ID
npm run dev
```

开发服务器启动后访问 `http://localhost:4321`。未配置环境变量时，站点必须仍可正常浏览，仅表单提交与统计不可用。

## Validation Scenarios

| 编号 | 验证场景 | 步骤 | 预期结果 | 依据 |
|---|---|---|---|---|
| V1 | 首页首屏与全站导航 | 打开首页；用 Tab 键遍历主要入口；分别在 1440 / 768 / 375 px 视口查看 | 品牌标识、一句话价值主张、核心能力概览、CTA 首屏可见；导航一致且焦点清晰；无横向滚动 | FR-001/002/012/014；SC-001/005 |
| V2 | 能力与场景浏览 | 从导航进入能力页，再点进关联场景 | 每项能力含名称、用户价值、使用方式；3 次点击内到达目标场景 | FR-003/004；SC-002/003 |
| V3 | 表单校验与提交 | 先空提交、再填错邮箱、最后完整提交 | 错误字段被明确指出且已填内容保留；成功提交显示确认与跟进方式；外部服务收件箱收到线索 | FR-009/010/011；SC-004；[表单契约](./contracts/contact-form.md) |
| V4 | 信任与自助信息 | 依次查看客户案例、安全合规、帮助、隐私页面 | 案例含客户标识/场景/成效；安全与隐私说明完整；帮助入口 3 次点击内可达 | FR-005/006/007/017 |
| V5 | SEO 与首屏性能 | 查看页面源码的 title/description/OG；访问 `sitemap.xml`、`robots.txt`；运行 Lighthouse | 元数据与实际内容一致；Lighthouse 性能 ≥ 90、无障碍 ≥ 95、SEO ≥ 95 | FR-013；SC-006 |
| V6 | 内容草稿与发布 | 登录 `/admin/`，新建一条 `draft: true` 内容，检查前台；审核后改为发布并重新构建 | 草稿前台不可见；发布并构建后可见；全程无自研后端参与 | FR-015/016；[内容 Schema](./contracts/content-schema.md)、[CMS 认证](./contracts/cms-auth.md) |
| V7 | 统计事件 | 打开页面并提交一次测试咨询，查看统计看板 | 出现 `pageview` 与 `form_submit`，载荷无个人信息 | FR-018；[统计契约](./contracts/analytics.md) |
| V8 | 构建产物 | `npm run build` 后检查 `dist/`，再 `npm run preview` | 产物只含静态文件；无服务端代码、无数据库配置；预览站行为与开发态一致 | U-1 门禁 |

## Quality Gates

```bash
npm run check        # astro check + TypeScript 类型校验
npm run test:e2e     # Playwright：导航、表单、响应式、键盘
npm run lighthouse   # 性能/无障碍/SEO 门禁
npm run build        # 生成静态产物 dist/
```

全部命令退出码为 0，且 Lighthouse 达到 V5 阈值，视为通过。

## Deployment

将 `dist/` 部署到任意静态托管/CDN，配置自定义域名与 HTTPS；在托管平台完成环境变量注入与 Git Gateway 配置。首次上线前确认隐私说明、备案信息与表单通知邮箱已就位。

## Publish & Rebuild（运营发布流程）

1. 在 `/admin/` 后台创建或编辑内容，保存时保持 `draft: true`。
2. 内容负责人审核客户标识、成效数据与未公开信息。
3. 审核通过后把 `draft` 改为 `false` 并提交。
4. 执行 `npm run build` 生成新的 `dist/`；草稿不会进入产物或 `sitemap.xml`。
5. 部署 `dist/` 到静态托管，确认前台页面与社交分享信息正常。
6. 如需撤回，把 `draft` 改回 `true` 并重新构建部署。

2026-11-28 实测：Lighthouse 性能 / 无障碍 / SEO 均为 100。

## Expected Outcomes

- 6 个用户故事的核心路径均可在纯前端环境下独立验证
- 无自研后端、无数据库、无运行时 API；所有外部依赖可替换且失败时页面仍可用
- SC-001 ~ SC-009 中可在验收阶段测量的项目均有对应验证记录
