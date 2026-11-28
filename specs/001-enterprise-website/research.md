# Phase 0 Research: 企业级官网（001）

**Feature**: [spec.md](../spec.md) | **Constraint**: 纯前端，无自研后端（用户明确要求）

## Research Tasks

| 编号 | 待决问题 | 来源 |
|---|---|---|
| R1 | 前端框架与站点生成方式 | Technical Context / NEEDS CLARIFICATION |
| R2 | 无后端咨询表单与线索接收 | FR-009 ~ FR-011、外部依赖 |
| R3 | 运营人员内容维护与草稿发布 | FR-015 / FR-016、外部依赖 |
| R4 | 访问与转化数据 | FR-018、外部依赖 |
| R5 | SEO、社交分享与性能达标 | FR-013、SC-006 |
| R6 | 测试与验收方式 | SC-001 ~ SC-009 |

## R1 前端框架与站点生成

**Decision**: 采用 Astro 5 静态站点生成 + TypeScript 5 + Tailwind CSS 4。内容页默认零客户端 JavaScript，仅咨询表单按需激活客户端脚本。Node.js 20 仅用于本地构建与开发服务器，不产生运行时服务。

**Rationale**: 2026 年业界普遍将 Astro 视为内容型站点的默认选择（[Best React frameworks in 2026](https://byteledger.vizleo.com/blog/best-react-frameworks-2026)、[前端工具选型](https://cloud.kd.cn/ask/259958.html)）：默认零 JS、构建期预渲染，直接支撑 SC-006 的首屏 3 秒目标与 FR-013 的搜索可见性；静态产物可部署到任意 CDN/对象存储，无需服务器运行时，符合"不要后端"。

**Alternatives considered**:
- Vite + React SPA：客户端渲染，SEO 与首屏较弱，需额外预渲染方案；拒绝。
- Next.js：默认包含服务端运行时，与"不要后端"冲突；拒绝。
- 纯 HTML/CSS/JS：可行但组件复用与多页面内容维护成本高；作为降级备选，不采用。

## R2 无后端咨询表单

**Decision**: 表单在前端做必填项与邮箱格式校验，提交到可配置的第三方表单服务端点（默认 Formspree，备选 Web3Forms）。环境变量提供端点，不写入仓库硬编码地址。企业侧通过服务提供的收件箱/邮件通知查看与跟进线索。

**Rationale**: [Formspree 官方说明](https://formspree.io/html/)明确支持纯 HTML 表单、无需服务器代码；[无后端表单方案对比](https://blog.mingxuan.tech/2026/07/52373.html)显示 Formspree（50 封/月免费）与 Web3Forms（250 封/月免费）可用，而 FormSubmit.co 已离线。第三方端点能给出明确的成功/失败反馈，满足 SC-004 的提交成功率与 FR-011 的企业侧查看需求，且不引入任何自研后端。

**Alternatives considered**:
- `mailto:` 链接：无法保证提交成功，也不提供企业侧记录，不满足 SC-004 / FR-011；拒绝。
- 自研 API + 数据库：直接违反用户约束；拒绝。
- 仅在本地展示"已提交"而不实际发送：虚假反馈，不可接受；拒绝。

## R3 内容维护与草稿发布

**Decision**: 内容以 Markdown/MDX + YAML frontmatter 存放于仓库的 Astro content collections；使用 Decap CMS 3.x 作为**纯前端**可视化编辑后台，通过 Git provider OAuth / 托管平台提供的 Git Gateway 认证，编辑结果以提交形式写回仓库。frontmatter 的 `draft: true` 使内容不进入静态构建输出，从而实现草稿与发布控制及审核环节。

**Rationale**: [Decap CMS 官网](https://decapcms.org/)说明其可嵌入任意静态站点，无数据库、无内容 API；[相关评测](https://busyless.space/headless-cms/decap-cms)指出它本质只是一个前端应用，认证可交给 Git provider / Git Gateway。这样既满足 FR-015"运营人员无需技术协助"与 FR-016"未发布内容仅授权人员可见"，又不新增自研后端。

**Alternatives considered**:
- 直接编辑仓库 Markdown：需要技术协助，违反 FR-015；拒绝。
- WordPress 等服务端 CMS：需要后端，违反用户约束；拒绝。
- 用在线文档/表格承载内容：样式、SEO 与发布控制不可控；拒绝。

**Dependency note**: 若托管环境无法提供 Git Gateway 或 Git OAuth，则 `/admin/` 后台不可用；此时内容维护退回仓库编辑，属于范围变更，需在规划阶段与需求方确认，不在本方案中默认假设。

## R4 访问与转化数据

**Decision**: 引入外部隐私友好型统计脚本（默认 Plausible，可配置为其他兼容脚本），采集页面浏览与咨询提交事件；不自建统计接口、不存储用户个人身份信息。

**Rationale**: FR-018 只要求"提供访问与咨询转化数据"，外部脚本即可满足；避免自研后端，同时降低隐私合规负担。

**Alternatives considered**:
- 自托管 Umami：需要服务端与数据库；拒绝。
- 完全依赖托管平台自带统计：可作为备选，但数据口径与可移植性较弱。

## R5 SEO、分享与性能

**Decision**: 使用 Astro 静态生成；每个公开页面在构建期输出 title、description、canonical、Open Graph 与 Twitter Card 元数据，配图由内容配置提供；生成 `sitemap.xml` 与 `robots.txt`。全站语义化 HTML、图片必填 `alt`、键盘可达焦点样式，断点覆盖桌面/平板/手机。

**Rationale**: 静态 HTML 天然可被搜索引擎抓取；构建期元数据避免客户端渲染导致的分享预览缺失；语义化与 `alt` 直接对应 FR-013 / FR-014，Lighthouse 作为量化门禁。

**Alternatives considered**: 客户端动态注入 meta 标签（爬虫与分享抓取不稳定）；拒绝。

## R6 测试与验收

**Decision**: 三层验证：`astro check` + TypeScript 类型检查、`@playwright/test` 端到端测试（导航、表单校验/提交、响应式、键盘操作）、Lighthouse CLI（性能 ≥ 90、无障碍 ≥ 95、SEO ≥ 95）。

**Rationale**: SC-001 ~ SC-009 是可度量结果，需自动化与人工可用性测试结合；Playwright 可覆盖多尺寸视口与键盘操作，Lighthouse 直接量化性能/无障碍/SEO。

**Alternatives considered**: 仅人工验收：无法稳定复现与量化；拒绝。

## Frontend-only Scope Adaptations

| 规格条款 | 纯前端落点 | 说明 |
|---|---|---|
| FR-009 / FR-010 / FR-011 | 前端校验 + Formspree 端点 + 服务侧收件箱/通知 | 无自研 API，线索由外部服务接收与查看 |
| FR-015 / FR-016 | Decap CMS 前端后台 + `draft` frontmatter + Git 认证 | 无数据库，内容版本由 Git 承载 |
| FR-018 | 外部统计脚本 | 不自建统计服务 |
| 其余 FR | 静态页面、组件与客户端脚本 | 全部在前端实现 |

## Open Items

无未解决的 NEEDS CLARIFICATION。外部账号（表单服务、Git provider）、域名/备案、品牌素材与客户案例内容为实施前置条件，不是设计阻塞项。
