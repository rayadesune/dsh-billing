---
description: "Shows DeepSeek balance and today's spend, per-turn cost, conversation spend, and a session ranking in the DeepSeek Harness session header and composer."
kind: "package-bundle"
---

# @rayadesu/dsh-billing

English | [中文](README.zh.md)

## Summary

This bundle adds a DeepSeek balance and spend display to DeepSeek Harness: a session-header chip with the remaining balance and today's spend, a detail panel with a session-spend ranking, a per-turn cost, and a composer spend pill. No shipped dsh profile includes it; add it to a dsh 0.4 profile with one `dsh plugin` command and remove it the same way. The balance reads `/user/balance` with an API key or a signed-in DeepSeek account; spend figures are estimates priced from recorded usage, not billing statements.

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

### Install into a profile

Install the bundle on dsh 0.4 (`>=0.4.0-rc.2 <0.5.0-0`):

```text
dsh plugin --profile <name> add @rayadesu/dsh-billing
dsh plugin --profile <name> remove @rayadesu/dsh-billing
```

The bundle treats both plugin packages as regular dependencies, so one install pulls them into the profile's flat `node_modules` and inserts the `llm-billing` and `ui-billing` rows. A profile outside that dsh range is refused by the compatibility preflight.

### What you get

- **Session-header chip** — remaining balance and today's spend across all sessions; opens the detail panel.
- **Detail panel** — today's tokens and spend by billing bucket, the today session-spend ranking, refresh, and a `?` scope note.
- **Turn cost** — each completed turn's estimated amount at the end of the message actions row.
- **Composer spend pill** — this conversation's spend, including delegated subagent sessions, with a bucket breakdown card.

Feature preview: [docs/DETAIL.md](docs/DETAIL.md).

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

`cordis.patch.yml` inserts the `llm-billing` host row and the `ui-billing` browser row. The host package owns `/user/balance`, the pricing table, session and day aggregation, and the `billing` Remote; the browser package mounts that Remote and contributes the four UI surfaces.

| Path | Role |
| --- | --- |
| [`cordis.patch.yml`](cordis.patch.yml) | Bundle layer rows |
| [`packages/llm-billing`](packages/llm-billing/README.md) | Host provider and pricing |
| [`packages/ui-billing`](packages/ui-billing/README.md) | Browser badge, panel, pill, turn cost |

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [@rayadesu/dsh-llm-billing](packages/llm-billing/README.md) — host provider, pricing, and balance fallback.
- [@rayadesu/dsh-client-ui-billing](packages/ui-billing/README.md) — browser surfaces and refresh behavior.
- [Changelog](CHANGELOG.md) — release history.

-----

<a id="model-experience"></a>
## Model Experience

None, as the composed plugins only read recorded session usage and account balance and add no prompt or tool.

#### KV Cache effect

No effect; no model request, message, or Session event changes.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- The balance is live `/user/balance`; session, turn, and today spends are estimates at published peak/off-peak rates, not billing statements.
- DSH 0.2 and 0.3 are unsupported; the bundle requires dsh `>=0.4.0-rc.2 <0.5.0-0`.
- Pricing defaults follow the published DeepSeek table and can be overridden through the `llm-billing` row's `billing` config.
- The balance chip needs a resolvable API key or a signed-in DeepSeek account.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
