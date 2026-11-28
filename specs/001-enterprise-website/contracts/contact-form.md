# Contract: 咨询表单提交（前端 → 外部表单服务）

**Spec**: [FR-009 ~ FR-011](../spec.md) | **Data**: [data-model.md](../data-model.md)

## Interface

- **Direction**: 浏览器表单 → 第三方表单服务端点（默认 Formspree，可切换）
- **Endpoint**: 由构建期环境变量 `PUBLIC_FORMSPREE_ENDPOINT` 提供；仓库中不硬编码真实地址
- **Method**: `POST`，请求头 `Accept: application/json`，以 JSON 提交
- **No backend**: 不调用任何自研 API；服务端行为完全由外部服务承担

## Fields

| 字段 | 类型 | 必填 | 校验规则 | 说明 |
|---|---|---|---|---|
| `name` | string | 是 | 非空，去除首尾空白后长度 > 0 | 访客姓名 |
| `company` | string | 是 | 非空 | 企业名称 |
| `email` | string | 是 | 符合通用邮箱格式 | 联系邮箱 |
| `phone` | string | 否 | 若填写，仅允许数字、`+`、`-`、空格 | 联系电话 |
| `message` | string | 是 | 非空 | 需求描述 |
| `sourceSection` | string | 是 | 由页面上下文自动填充 | 来源板块，便于线索分类 |

## UI States

| 状态 | 触发 | 期望表现 |
|---|---|---|
| `idle` | 初始 | 表单可填写，提交按钮可用 |
| `validating` | 点击提交 | 前端逐字段校验；失败时定位到首个错误字段并展示具体原因 |
| `submitting` | 校验通过 | 提交按钮不可重复点击，避免重复线索 |
| `success` | 收到 2xx | 展示确认信息与后续跟进方式；清空表单 |
| `error` | 收到 4xx/5xx 或网络失败 | 展示友好错误与重试入口；**保留已填内容** |

## Payload Shape（示意）

```json
{
  "name": "访客姓名",
  "company": "企业名称",
  "email": "name@example.com",
  "phone": "可选",
  "message": "需求描述",
  "sourceSection": "首页"
}
```

## Responses

- **2xx**: 视为提交成功；同时触发 `form_submit` 统计事件（不含个人信息）
- **4xx / 5xx / 网络异常**: 视为失败；不显示"已提交"，保留表单值并允许重试
- **超时**: 采用与网络异常相同的处理，不静默重试

## Enterprise Side

- 线索出现在外部表单服务的收件箱/仪表盘，并按配置发送邮件通知
- 企业侧查看与跟进在该服务中完成；前端不提供线索列表或状态修改界面

## Edge Cases

- 重复提交：提交中禁用按钮；若服务返回"已收到"类反馈，展示成功态且不产生重复线索
- 校验失败：已填内容不清空
- 统计脚本或表单端点不可用时：页面其余内容仍可正常浏览
