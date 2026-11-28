# Contract: 外部统计事件

**Spec**: [FR-018](../spec.md) | **Data**: [data-model.md](../data-model.md)

## Interface

- **Provider**: 外部隐私友好统计服务（默认 Plausible，可替换）
- **Configuration**: 构建期环境变量 `PUBLIC_ANALYTICS_ID`；未配置时不加载脚本，站点功能不受影响
- **No backend**: 不自建采集接口、不落库、不使用本地存储保存个人身份信息

## Events

| 事件 | 触发时机 | 载荷 |
|---|---|---|
| `pageview` | 公开页面加载完成 | 页面路径、标题、匿名会话标识 |
| `form_submit` | 咨询表单收到 2xx 成功响应 | 页面路径、来源板块、时间戳 |

## Rules

1. 事件载荷不得包含姓名、企业、邮箱、电话或需求描述
2. 统计脚本加载失败不得阻断页面渲染或表单提交
3. 失败重试不产生重复计数；重复提交防护由[表单契约](./contact-form.md)负责
4. 数据在看板中按页面、来源板块与时间维度聚合，用于评估官网效果（SC-007）

## Verification

- 在 `npm run dev` 中打开任意页面，确认统计脚本发起请求且控制台无报错
- 提交测试咨询后，在统计看板确认 `form_submit` 事件出现，且载荷中无个人信息
