---
description: "Provides DeepSeek account balance and session, turn, and day spend pricing for the billing Remote in DeepSeek Harness."
kind: "package-reference"
---

# @rayadesu/dsh-llm-billing

English | [中文](README.zh.md)

## Summary

This package provides the DeepSeek account balance and estimated session, turn, and day spend read by the DeepSeek Harness billing surfaces. It reads `/user/balance` with the configured API key or, when none is available, the signed-in DeepSeek account's credential, and prices recorded usage with the published peak and off-peak table. Other host plugins can consume its `billing` Remote and `billingTodaySpend` projection. Most users install the [@rayadesu/dsh-billing](../../README.md) bundle, which mounts this package with the browser surfaces.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Mount the plugin as a `llm-billing` row when a composition needs the `billing` Remote or the spend projection; otherwise install the bundle.

### When to choose it

Choose this package directly only when another host plugin consumes `billing` or the `billingTodaySpend` projection; for the balance and spend interface, install [@rayadesu/dsh-billing](../../README.md), which mounts this package with the browser half.

### Minimal configuration

```yaml
- id: llm-billing
  name: '@rayadesu/dsh-llm-billing'
  config: {}
```

An empty config resolves `DEEPSEEK_API_KEY` (or the credential reference named by `apiKeyEnv`), then `$DEEPSEEK_BASE_URL` or `https://api.deepseek.com`; the full schema (`apiKeyEnv`, `baseURL`, `models`, `billing`) is declared in [`src/index.ts`](src/index.ts). When no API key resolves, the balance read falls back to the signed-in DeepSeek account through `deepseekAuth`.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The plugin resolves credentials per call, caches `/user/balance` for 15 seconds with a 5-second timeout, and caches today's spend for 60 seconds behind a revision-gated scan. It prefers the `billingTodaySpend` projection and falls back to session-log events; forked sessions skip events below `inheritedEventCount`, and persistence is read through the handle `list` / `open` surface.

| Path | Role |
| --- | --- |
| [`src/index.ts`](src/index.ts) | Plugin entry, config schema, Remote registration |
| [`src/balance.ts`](src/balance.ts) | `/user/balance` transport and account auth |
| [`src/billing.ts`](src/billing.ts) | Pricing, Beijing day key, fork boundary |
| [`src/today-spend.ts`](src/today-spend.ts) | Session and day aggregation |
| [`src/projection.ts`](src/projection.ts) | `billingTodaySpend` projection unit |

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [@rayadesu/dsh-billing](../../README.md) — installable bundle overview.
- [@rayadesu/dsh-client-ui-billing](../ui-billing/README.md) — browser surfaces.
- [Changelog](../../CHANGELOG.md) — release history.

-----

<a id="model-experience"></a>
## Model Experience

None, as the plugin only reads recorded session usage and account balance and adds no prompt or tool.

#### KV Cache effect

No effect; no model request, message, or Session event changes.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- Session and day spends price only models with a `billing.models` rate row; an unpriced model contributes no cost.
- Balance reads need a DeepSeek API key or a signed-in DeepSeek account; otherwise the badge reports balance unavailable.
- Inherited fork-prefix events are excluded, so a freshly forked session prices to zero until it runs its own turns.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
