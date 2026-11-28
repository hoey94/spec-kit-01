# Contract: 纯前端内容后台认证与写回

**Spec**: [FR-015 / FR-016](../spec.md) | **Schema**: [content-schema.md](./content-schema.md)

## Interface

- **Entry**: 静态站点下的 `/admin/` 页面，加载 Decap CMS 前端应用
- **Authentication**: 委托 Git provider OAuth 或托管平台提供的 Git Gateway；本仓库不实现认证服务、不存储账号密码
- **Storage**: 编辑结果以 Git commit 写回内容仓库；草稿与发布由 frontmatter `draft` 控制

## Roles & Permissions

| 角色 | 可访问 | 操作 |
|---|---|---|
| 授权编辑人员 | `/admin/` 与其中所有集合 | 新增、编辑、保存草稿、提交审核、发布/撤回 |
| 匿名访客 | 公开页面 | 只读；无法访问草稿内容 |
| 开发者 | 仓库 | 维护 schema 与配置，不参与日常内容录入 |

## Write Flow

```text
编辑内容 --> 保存草稿(draft: true) --> 审核 --> 发布(draft: false) --> 重新构建/部署 --> 对外可见
```

- 草稿提交只写入仓库，不进入静态产物；未经审核不得切换为发布状态
- 每次写回形成 Git 提交记录，可追溯修改人与时间
- 发布后需重新构建静态站点，访客才能看到更新（对应 SC-009 的 1 个工作日目标）

## Failure Modes

- Git provider / Git Gateway 不可用：后台提示认证失败，公开站点不受影响
- 提交冲突：后台提示冲突并要求刷新后重试，不覆盖他人内容
- schema 校验失败：阻止保存，提示具体字段

## No-backend Guarantee

`/admin/` 是纯前端页面，认证与内容写回完全依赖外部 Git 服务；项目不新增服务端代码、数据库或自建 API。
