---
description: "在 DeepSeek Harness 浏览器界面中显示 DeepSeek 余额、今日花费、对话花费和每轮开销。"
kind: "package-reference"
---

# @rayadesu/dsh-client-ui-billing

[English](README.md) | 中文

## 概述

浏览器界面在会话头部显示 DeepSeek 账号余额与今日花费，在详情面板显示今日 Token、花费与会话排行，在每个已完成回合末尾显示估算开销，并在输入框旁显示当前对话花费（含委派子代理）。对话花费实时更新，页面可见时余额会定时刷新。余额读取需要 DeepSeek API key 或已登录的 DeepSeek 账号，花费金额为估算值。大多数用户安装 [@rayadesu/dsh-billing](../../README.zh.md) Bundle，它会连同 [@rayadesu/dsh-llm-billing](../llm-billing/README.zh.md) 数据源一起挂载本界面。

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

让 Bundle 挂载 `ui-billing` 浏览器行；只有 profile 已经提供 `billing` Remote 时才直接挂载本包。

### 何时选择

只有在不使用 Bundle、单独组合浏览器界面时才直接选本包；否则安装 [@rayadesu/dsh-billing](../../README.zh.md)，它会同时挂载宿主与浏览器两半。

### 最小配置

```yaml
- id: ui-billing
  name: '@rayadesu/dsh-client-ui-billing'
```

该行没有配置项。包在 [`package.json`](package.json) 中通过 `dsh.client` 与 `exports["./client"]` 声明浏览器半，运行时需要 [@rayadesu/dsh-llm-billing](../llm-billing/README.zh.md) 提供 `billing` Remote。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节 — 点击展开</summary>

浏览器半读取已挂载的 `remote:billing` 命名空间，并贡献四个 slot 条目：头部徽标与详情面板、操作行中的每轮开销条目，以及输入框花费胶囊。对话花费跟随推送的投影；今日花费读取在宿主侧缓存，并在挂载、回合结束、打开面板和手动刷新时更新。余额保留最后一次已落定值，页面可见时每五分钟轮询一次。

| 路径 | 作用 |
| --- | --- |
| [`src/client/index.ts`](src/client/index.ts) | 浏览器插件入口与 slot 注册 |
| [`src/client/BalanceBadge.tsx`](src/client/BalanceBadge.tsx) | 会话头部徽标与详情面板 |
| [`src/client/SpendCard.tsx`](src/client/SpendCard.tsx) | 输入框花费胶囊与花费卡片 |
| [`src/client/useBillingData.ts`](src/client/useBillingData.ts) | Remote 读取、投影订阅、刷新 |

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [@rayadesu/dsh-billing](../../README.zh.md) — 可安装的 Bundle 概览。
- [@rayadesu/dsh-llm-billing](../llm-billing/README.zh.md) — 宿主提供方与计价。
- [更新日志](../../CHANGELOG.md) — 版本历史。

-----

<a id="model-experience"></a>
## 模型体验

无，因为插件只为人类渲染账户级的提供方事实，不添加提示词或工具。

#### KV 缓存影响

没有影响；模型请求、消息和 Session 事件都不变。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- 花费金额是按已记录用量估算的结果；实际计费以服务商为准。
- 会话排行最多显示前 10 个对话，并把子代理会话并入委派它的那一行。
- 花费金额需要有对应费率行；余额徽标需要可解析的 API key 或已登录 DeepSeek 账号。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者细节 — 点击展开</summary>

无。

</details>
