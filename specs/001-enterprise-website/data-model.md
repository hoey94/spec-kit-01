# Phase 1 Data Model: 企业级官网（001）

**Feature**: [spec.md](../spec.md) | **Plan**: [plan.md](../plan.md)

本站无数据库。以下为构建期内容模型与外部服务中的逻辑实体定义；内容文件存于 Git 仓库，静态构建时读取，草稿不进入对外产物。

## Entities

### SiteConfig

- **Path**: `src/content/site-config.json`
- **Purpose**: 品牌、导航、页脚与 SEO 默认值，供全站组件读取
- **Fields**: `brandName`（必填）、`logo`（必填，含 `alt`）、`tagline`（必填）、`description`（必填）、`contactEmail`（必填）、`phone`（选填）、`address`（选填）、`legalInfo`（必填）、`nav`（导航项数组，每项含 `label` 与 `href`）、`footerLinks`（数组）、`seoDefaults`（`title`、`description`、`image`）
- **Validation**: 品牌名、标识、价值主张、描述、联系邮箱与法律信息必填；所有链接在构建时可解析到站内页面或明确的外部地址

### Capability（产品/服务能力）

- **Path**: `src/content/capabilities/*.md`
- **Fields**: `slug`（唯一）、`title`、`value`（用户价值）、`usage`（典型使用方式）、`icon`（选填）、`order`、`relatedScenarios`（slug 数组）、`draft`（布尔）、`updatedAt`
- **Validation**: `slug` 唯一；`title`、`value`、`usage` 必填；`draft: true` 的条目不出现在构建产物与列表中（FR-003、FR-016）

### Scenario（场景/解决方案）

- **Path**: `src/content/scenarios/*.md`
- **Fields**: `slug`、`title`、`role`（目标角色）、`problem`（业务问题）、`solution`、`capabilities`（Capability slug 数组）、`outcomes`（成效数组）、`order`、`draft`、`updatedAt`
- **Validation**: 至少关联 1 项 Capability；`role`、`problem`、`solution`、`outcomes` 必填（FR-004）

### CaseStudy（客户案例）

- **Path**: `src/content/cases/*.md`
- **Fields**: `slug`、`client`（可脱敏标识）、`background`、`scenario`（关联 Scenario slug，选填）、`results`（可量化成效数组）、`quote`（选填）、`order`、`draft`、`updatedAt`
- **Validation**: `client`、`background`、`results` 必填；客户标识按脱敏约定填写（FR-005）

### HelpArticle（帮助内容）

- **Path**: `src/content/help/*.md`
- **Fields**: `slug`、`title`、`category`、`body`、`relatedCapability`（选填）、`publishedAt`、`draft`、`updatedAt`
- **Validation**: `title`、`category`、`body` 必填；正文图片必须提供 `alt`（FR-007、FR-014）

### ContentPage（安全合规、隐私、法律信息等）

- **Path**: `src/content/pages/*.md`
- **Fields**: `slug`、`title`、`body`、`updatedAt`、`draft`
- **Validation**: `title`、`body` 必填；隐私说明须包含收集范围、使用目的与联系方式（FR-006、FR-017）

### Inquiry（咨询线索，外部服务实体）

- **Storage**: 第三方表单服务，不在本仓库或浏览器本地存储
- **Fields**: `name`、`company`、`email`、`phone`（选填）、`message`、`sourceSection`、`submittedAt`、`status`
- **Validation**: 姓名、企业、邮箱、需求描述必填；邮箱须符合格式；提交失败保留已填值；重复提交给出已收到反馈（FR-009 ~ FR-011）
- **Note**: `status` 由外部服务侧流转，前端不提供状态修改入口

### AnalyticsEvent（统计事件）

- **Storage**: 外部统计服务，不落本地存储
- **Fields**: `type`（`pageview` | `form_submit`）、`page`、`occurredAt`、匿名会话标识
- **Validation**: 不得携带姓名、邮箱、电话等个人身份信息；统计脚本加载失败不得阻断页面（FR-018）

### MediaAsset

- **Fields**: `path`、`alt`（必填）、`width`（选填）、`height`（选填）
- **Validation**: 所有公开图片必须提供替代说明；核心内容不得只存在于图片中（FR-014）

## Relationships

- `Scenario.capabilities[]` → `Capability.slug`（多对多）；能力页可反向列出关联场景
- `CaseStudy.scenario` → `Scenario.slug`（可选，多对一）
- `HelpArticle.relatedCapability` → `Capability.slug`（可选，多对一）
- `SiteConfig.nav[]` → 站内页面路由或内容集合条目
- `Capability` / `Scenario` / `HelpArticle` / `ContentPage` 通过 `draft` 共同决定是否在构建期输出

## Validation Rules

1. 所有集合条目的 `slug` 在各自集合内唯一
2. 必填字段缺失时类型检查失败，构建中止，不静默降级
3. 公开页面必须命中 SEO 默认值或提供页面级 `title` / `description` / 分享图（FR-013）
4. 图片无 `alt` 时校验失败（FR-014）
5. `draft: true` 的条目从公开列表与详情路由中排除（FR-016）
6. 咨询表单校验规则与 [contact-form 契约](./contracts/contact-form.md) 一致

## State Transitions

**Content（内容条目）**

```text
draft --审核通过--> published
published --撤回--> draft
```

- `draft` 仅授权人员可在 `/admin/` 后台查看；`published` 才进入静态产物

**Inquiry（线索，外部服务内）**

```text
submitted --> received --> following-up --> closed
```

- 前端只负责提交与反馈，不读取或修改上述状态

## Build-time Behavior

- 静态构建读取内容集合并按 `draft` 过滤，生成 HTML 与 `sitemap.xml`
- 外部表单端点与统计 ID 从环境变量注入构建产物，仓库中仅保留 `.env.example` 占位
- 构建产物为纯静态文件目录，可直接部署到静态托管/CDN
