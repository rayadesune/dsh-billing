---
description: "为 DeepSeek Harness 的 billing Remote 提供 DeepSeek 账号余额，以及会话、每轮和每日花费计价。"
kind: "package-reference"
---

# @rayadesu/dsh-llm-billing

[English](README.md) | 中文

## 概述

这个包提供 DeepSeek Harness 计费界面读取的 DeepSeek 账号余额，以及按会话、每轮和每日估算的花费。它用配置的 API key 读取 `/user/balance`，没有 key 时改用已登录 DeepSeek 账号的凭据，并按公布的峰谷价格表对已记录用量计价。其他宿主插件可以消费它提供的 `billing` Remote 和 `billingTodaySpend` 投影。大多数用户安装 [@rayadesu/dsh-billing](../../README.zh.md) Bundle，它会连同浏览器界面一起挂载本包。

## 目录

- [使用此包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用此包

组合需要 `billing` Remote 或花费投影时，把它作为 `llm-billing` 行挂载；否则安装 Bundle 即可。

### 何时选择

只有在其他宿主插件要消费 `billing` 或 `billingTodaySpend` 投影时才直接选本包；需要余额与花费界面时，安装 [@rayadesu/dsh-billing](../../README.zh.md)，它会连同浏览器半一起挂载本包。

### 最小配置

```yaml
- id: llm-billing
  name: '@rayadesu/dsh-llm-billing'
  config: {}
```

空配置会解析 `DEEPSEEK_API_KEY`（或 `apiKeyEnv` 指定的凭据引用），再取 `$DEEPSEEK_BASE_URL` 或 `https://api.deepseek.com`；完整 schema（`apiKeyEnv`、`baseURL`、`models`、`billing`）声明在 [`src/index.ts`](src/index.ts)。没有解析到 API key 时，余额读取会通过 `deepseekAuth` 兜底使用已登录的 DeepSeek 账号。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节 — 点击展开</summary>

插件每次调用时解析凭据，`/user/balance` 缓存 15 秒、单次请求 5 秒超时；今日花费缓存 60 秒，背后是按 revision 门控的扫描。它优先使用 `billingTodaySpend` 投影，缺失时回退到会话日志事件；分叉会话跳过 `inheritedEventCount` 之前的继承事件，持久化通过 handle 的 `list` / `open` 面读取。

| 路径 | 作用 |
| --- | --- |
| [`src/index.ts`](src/index.ts) | 插件入口、配置 schema、Remote 注册 |
| [`src/balance.ts`](src/balance.ts) | `/user/balance` 传输与账号认证 |
| [`src/billing.ts`](src/billing.ts) | 计价、北京日键、分叉边界 |
| [`src/today-spend.ts`](src/today-spend.ts) | 会话与每日汇总 |
| [`src/projection.ts`](src/projection.ts) | `billingTodaySpend` 投影单元 |

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [@rayadesu/dsh-billing](../../README.zh.md) — 可安装的 Bundle 概览。
- [@rayadesu/dsh-client-ui-billing](../ui-billing/README.zh.md) — 浏览器界面。
- [更新日志](../../CHANGELOG.md) — 版本历史。

-----

<a id="model-experience"></a>
## 模型体验

无，因为插件只读取已记录的会话用量和账号余额，不添加提示词或工具。

#### KV 缓存影响

没有影响；模型请求、消息和 Session 事件都不变。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- 会话与每日花费只为配置了 `billing.models` 费率行的模型计价；未配置费率的模型不计花费。
- 余额读取需要 DeepSeek API key 或已登录的 DeepSeek 账号；否则徽标会显示额度不可用。
- 分叉会话会排除继承前缀事件，因此刚分叉的会话在跑出自己的回合前花费为零。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者细节 — 点击展开</summary>

无。

</details>
