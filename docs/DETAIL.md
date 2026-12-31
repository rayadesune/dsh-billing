# Billing

Shows the DeepSeek account balance and estimated spend directly in DeepSeek Harness.

![Billing overview: session-header badge and open detail panel](../preview-overview.png)

- **Header chip** — remaining balance and today's spend across all sessions.
- **Detail panel** — today's tokens and spend, bucket breakdown, and top sessions by today's spend.
- **Turn cost** — estimated cost at the end of each completed turn's actions.
- **Composer pill** — conversation spend, including delegated subagents.

Balances come from `/user/balance`; spend figures are estimates priced from recorded session usage. Configure the `llm-billing` row on the Plugins page, or sign in to DeepSeek / set `DEEPSEEK_API_KEY`.
