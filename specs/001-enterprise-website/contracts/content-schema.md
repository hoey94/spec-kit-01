# Contract: 内容 Schema 与发布语义

**Spec**: [FR-003 ~ FR-007、FR-015 ~ FR-017](../spec.md) | **Data**: [data-model.md](../data-model.md)

内容以 Markdown/MDX + YAML frontmatter 存放于 `src/content/`，由 Astro content collections 在构建期读取。Decap CMS 负责在浏览器中编辑这些文件。

## Collections

| Collection | 路径 | 必填 frontmatter | 选填 frontmatter |
|---|---|---|---|
| `capabilities` | `src/content/capabilities/*.md` | `slug`, `title`, `value`, `usage`, `order`, `draft` | `icon`, `relatedScenarios`, `updatedAt` |
| `scenarios` | `src/content/scenarios/*.md` | `slug`, `title`, `role`, `problem`, `solution`, `capabilities`, `outcomes`, `order`, `draft` | `updatedAt` |
| `cases` | `src/content/cases/*.md` | `slug`, `client`, `background`, `results`, `order`, `draft` | `scenario`, `quote`, `updatedAt` |
| `help` | `src/content/help/*.md` | `slug`, `title`, `category`, `body`, `draft` | `relatedCapability`, `publishedAt`, `updatedAt` |
| `pages` | `src/content/pages/*.md` | `slug`, `title`, `body`, `draft` | `updatedAt` |

## Common Fields

- `slug`: 小写字母、数字与连字符；集合内唯一；同时作为详情页路由标识
- `draft`: 布尔值，默认 `true`；仅 `false` 进入静态构建产物
- `order`: 数字，用于控制列表展示顺序
- `updatedAt`: ISO 日期字符串，由编辑流程维护

## Draft / Publish Semantics

1. `draft: true`：仅在 `/admin/` 后台可由授权人员查看；不进入 `sitemap.xml`、列表页与详情页
2. `draft: false`：构建期输出到静态产物，对外可见
3. 未公开信息在切换为发布前必须经过指定审核环节；审核责任由内容负责人承担，系统以 draft 状态作为技术保障
4. 已发布内容撤回时改回 `draft: true` 并重新构建/发布

## Validation

- 必填字段缺失或 `slug` 重复时，`astro check` 与构建均失败
- Markdown 正文中的图片必须提供替代说明（对应 FR-014）
- 站内链接必须指向存在的页面/条目；外部链接允许但需显式标记
- 每个公开页面必须提供 `title` 与 `description`，或继承 `site-config.json` 中的 `seoDefaults`

## CMS Mapping

Decap CMS 的 `config.yml` 集合定义须与上述 schema 一致；后台写入的是仓库中的 Markdown 文件，不写入数据库，也不调用自研 API。
