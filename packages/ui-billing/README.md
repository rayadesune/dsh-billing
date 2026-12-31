---
description: "Shows DeepSeek balance, today's spend, conversation spend, and turn cost in the DeepSeek Harness browser UI."
kind: "package-reference"
---

# @rayadesu/dsh-client-ui-billing

English | [中文](README.zh.md)

## Summary

This browser plugin adds a session-header chip for the DeepSeek account balance and today's spend, a detail panel with today's bucket breakdown and session ranking, a turn-cost amount at the end of each completed turn, and a composer pill for this conversation's spend including delegated subagents. It mounts the `billing` Remote from [@rayadesu/dsh-llm-billing](../llm-billing/README.md) and updates conversation spend live from the `billingTodaySpend` projection. The balance is read from `/user/balance`; spend amounts are estimates. Most users get it through the [@rayadesu/dsh-billing](../../README.md) bundle.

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

Let the bundle mount the `ui-billing` browser row; mount this package directly only when a profile already provides the `billing` Remote.

### When to choose it

Choose this package directly only when composing the browser surfaces without the bundle; otherwise install [@rayadesu/dsh-billing](../../README.md), which mounts both halves.

### Minimal configuration

```yaml
- id: ui-billing
  name: '@rayadesu/dsh-client-ui-billing'
```

The row has no settings. The package declares its browser half through `dsh.client` and `exports["./client"]` in [`package.json`](package.json), and needs the `billing` Remote from [@rayadesu/dsh-llm-billing](../llm-billing/README.md) at runtime.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The browser half reads the mounted `remote:billing` namespace and contributes four slot entries: the header chip and detail panel, the turn-cost entry in the assistant-actions row, and the composer spend pill. Conversation spend follows the pushed projection; today's spend reads are cached on the host and refreshed on mount, a settled turn, panel open, and manual refresh. The balance keeps the last settled value and polls every five minutes while the page is visible.

| Path | Role |
| --- | --- |
| [`src/client/index.ts`](src/client/index.ts) | Browser plugin entry and slot registration |
| [`src/client/BalanceBadge.tsx`](src/client/BalanceBadge.tsx) | Session-header chip and detail panel |
| [`src/client/SpendCard.tsx`](src/client/SpendCard.tsx) | Composer spend pill and cost card |
| [`src/client/useBillingData.ts`](src/client/useBillingData.ts) | Remote reads, projection subscription, refresh |

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [@rayadesu/dsh-billing](../../README.md) — installable bundle overview.
- [@rayadesu/dsh-llm-billing](../llm-billing/README.md) — host provider and pricing.
- [Changelog](../../CHANGELOG.md) — release history.

-----

<a id="model-experience"></a>
## Model Experience

None, as the plugin renders account-level provider facts for a human and adds no prompt or tool.

#### KV Cache effect

No effect; no model request, message, or Session event changes.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- Spend figures are estimates priced from recorded usage; the provider's billing is authoritative.
- The session ranking shows at most the top 10 conversations and merges subagent sessions into the delegating row.
- Spend amounts need a matching pricing row; the balance chip needs a resolvable API key or a signed-in DeepSeek account.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
