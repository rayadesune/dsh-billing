---
description: "在 DeepSeek Harness 的会话头部和输入框中显示 DeepSeek 余额、今日花费、每轮开销、对话花费和会话排行。"
kind: "package-bundle"
---

# @rayadesu/dsh-billing

[English](README.md) | 中文

## 概述

这个 Bundle 在 DeepSeek Harness 中添加 DeepSeek 余额与花费显示：会话头部的余额与今日花费徽标、带会话花费排行的详情面板、每轮开销，以及输入框里的对话花费胶囊。没有任何内置 dsh profile 包含它；在 dsh 0.4 profile 中用一条 `dsh plugin` 命令安装，也可用同样的方式移除。余额使用 API key 或已登录 DeepSeek 账号读取 `/user/balance`；花费数据是按已记录用量估算的结果，不是账单。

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

### 安装到 profile

在 dsh 0.4（`>=0.4.0-rc.2 <0.5.0-0`）中安装：

```text
dsh plugin --profile <name> add @rayadesu/dsh-billing
dsh plugin --profile <name> remove @rayadesu/dsh-billing
```

该 Bundle 把两个插件包都声明为普通依赖，因此一次安装就会把它们拉进 profile 的扁平 `node_modules`，并插入 `llm-billing` 和 `ui-billing` 两行。版本超出上述 dsh 区间的 profile 会被兼容性预检拒绝。

### 功能

- **会话头部徽标** — 剩余余额与所有会话的今日花费；点击打开详情面板。
- **详情面板** — 今日 Token 与各计费桶花费、今日会话花费排行、刷新按钮，以及 `?` 范围说明。
- **每轮开销** — 已完成回复的操作行末尾显示本轮估算金额。
- **输入框花费胶囊** — 当前对话的花费（含委派的子代理会话），点击展开分项卡片。

功能预览：[docs/DETAIL.zh.md](docs/DETAIL.zh.md)。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节 — 点击展开</summary>

`cordis.patch.yml` 插入 `llm-billing` 宿主行与 `ui-billing` 浏览器行。宿主包负责 `/user/balance`、价格表、会话与每日汇总和 `billing` Remote；浏览器包挂载该 Remote，并提供四个界面表面。

| 路径 | 作用 |
| --- | --- |
| [`cordis.patch.yml`](cordis.patch.yml) | Bundle 层插入的行 |
| [`packages/llm-billing`](packages/llm-billing/README.zh.md) | 宿主提供方与计价 |
| [`packages/ui-billing`](packages/ui-billing/README.zh.md) | 浏览器徽标、面板、胶囊、每轮开销 |

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [@rayadesu/dsh-llm-billing](packages/llm-billing/README.zh.md) — 宿主提供方、计价与余额兜底。
- [@rayadesu/dsh-client-ui-billing](packages/ui-billing/README.zh.md) — 浏览器界面与刷新行为。
- [更新日志](CHANGELOG.md) — 版本历史。

-----

<a id="model-experience"></a>
## 模型体验

无，因为组合的插件只读取已记录的会话用量和账号余额，不添加提示词或工具。

#### KV 缓存影响

没有影响；模型请求、消息和 Session 事件都不变。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- 余额来自实时 `/user/balance`；会话、每轮和今日花费按公布峰谷价格估算，不是账单。
- 不支持 dsh 0.2 和 0.3；Bundle 要求 dsh `>=0.4.0-rc.2 <0.5.0-0`。
- 价格默认值跟随 DeepSeek 公布表，可通过 `llm-billing` 行的 `billing` 配置覆盖。
- 余额徽标需要可解析的 API key 或已登录的 DeepSeek 账号。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者细节 — 点击展开</summary>

无。

</details>
