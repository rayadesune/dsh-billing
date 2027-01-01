# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions: [Semantic Versioning](https://semver.org/).

## [3.0.1] — pending publish

### Documentation and repository conventions
- Rewrote the three README pairs to the DSH package templates (frontmatter, Summary under 100 words, folded internals, Model Experience, Known Limitations, Dev Note) and kept them concise.
- Added bilingual plugin detail documents (`docs/DETAIL.md` / `docs/DETAIL.zh.md`) as the official single-image preview over a self-contained 640×360 `docs/preview.svg`, wired through `meta.detail` in the bundle locale files; eight-language locale metadata for all packages, with the bundle description carrying usage and limitations.
- `README.i18n.yaml` records now use per-heading normalized-section hashes; `pnpm run verify-translation-pairing` checks bilingual line/structure signatures, language switchers, source-side link locales, and record freshness.
- Browser dictionaries now cover all eight shipped DSH UI languages (`zh`, `en`, `ja`, `es`, `fr`, `de`, `ru`, `pt`), registered together with key- and placeholder-identical copy; English plugin titles follow sentence case.
- Bundle manifest now declares `type`, `main`, `exports["."]`, `./icon`, and a Cordis peer; the browser plugin declares its primitives/chat peers and client inject entries; subpackages export `./icon` and package their exported `src`; dsh engine range is capped at `<0.5.0-0`; icons follow the 36×36 self-contained SVG artwork convention.

## [3.0.0] — 2027-01-01

### Changed
- **dsh 0.2/0.3 compatibility dropped; the plugin now targets dsh 0.4 only.**
  `@deepseek-ai/dsh*` peers are `^0.4.0-rc.2 || ^0.4.1-alpha.1`, `engines.dsh`
  is `>=0.4.0-rc.2`, and the dev/test toolchain builds against 0.4.0-rc.2
  (Cordis 4.3, typert-generator 0.4.0-rc.2) instead of 0.2.2-rc.5.
- Removed legacy runtime shims:
  - the client reads only the Cordis 4.3 `remote:billing` service key;
  - live sessions read only `Session.snapshotEvents()` /
    `inheritedEventCount` (no `Session.events` / `header.seedLength` fallback);
  - persistence uses only the handle surface and its `{ eventState, events }`
    read result (`ScannerHandleRead` / `handleReadEvents` removed);
  - the account balance fallback uses only `ctx.deepseekAuth.authorize`;
  - the projection unit `init` takes the dsh 0.4 header and inherited count.
- The browser bundle requires `@deepseek-ai/dsh-client-ui-primitives/client`
  (the 0.4 client entry); the test harness inlines the 0.4 packages, imports
  primitives sources for rendering, and tracks 0.4 module-loader lazy chunks.
- The local patch for `@deepseek-ai/dsh-typert-generator` is refreshed to
  0.4.0-rc.2 (external merged-interface declarations are not treated as a
  build failure) and the workspace pins it via `patchedDependencies`.
- Docs describe the 0.4-only support policy and the Trusted Publishing release
  workflow.

## [2.2.1] — 2027-01-01

### Added
- **Balance falls back to the signed-in DeepSeek account when no API key is
  configured.** The balance read still prefers the configured API key
  (`apiKeyEnv`, default `DEEPSEEK_API_KEY`); when no key resolves it releases
  the signed-in account credential through `ctx.deepseekAuth.authorize`
  (`accepts: ['account']`, `billing: 'account'`, destination
  `${baseURL}/user/balance`, dsh 0.3+), or
  `ctx.deepseekAccount.resolveRequestCredential` when only the account service
  is mounted. Account requests carry the account token and client-identity
  headers instead of `Authorization: Bearer`; a 401/403 invalidates that
  credential through the account service, and sign-out revokes in-flight
  requests. On 0.2.2, where neither service exists, behavior is unchanged
  (missing API key still fails with `MISSING_CREDENTIAL`).

### Changed
- The detail panel's failure row now tells the reader to check the API key or
  sign in, and its no-balance row says "account" instead of "API key".

## [2.2.0] — 2026-12-31

### Changed
- Compatible with dsh 0.4.0-rc.2: `@deepseek-ai/dsh*` peer ranges widened to
  `^0.2.2-rc.5 || ^0.3.0-rc.2 || ^0.4.0-rc.2` (the `engines.dsh` floor already
  admitted the 0.4.0 line, so the compatibility preflight was not what blocked
  upgrades; the peers now name the line explicitly as well).
- The client half resolves the `billing` Remote namespace through Cordis 4.3's
  `remote:billing` associated service key (dsh 0.4) and falls back to the
  legacy `remote.billing` spelling on older runtimes, which still normalize the
  dotted form only until a later Cordis breaking release.
- Host and client sources typecheck against the 0.4.0-rc.2 packages; the
  build/test toolchain stays on the 0.2.2-rc.5 line because the published
  0.4.0-rc.2 client test-runtime imports unpublished source modules.

## [2.1.1] — 2026-12-16

### Fixed
- **Session spend could double-bill a replaced sample.** The incremental
  `getSessionSpend` path merged a cached prefix spend with a freshly folded
  tail; a same-`(turn, step)` replacement pair straddling the boundary (an
  `assistant/attempt` stream sample plus the `assistant/message` that replaces
  it) then counted both, overstating the session by up to the pair's first
  sample. The cache now continues the fold STATE across reads
  (`SessionSpendCache`), which also carries the latest request model across
  the boundary so a tail `assistant/attempt` prices at its own route.
- A malformed `beijingDayRangeOfKey` input no longer silently resolves to a
  rolled-over neighbouring day (`2026-02-31`, years 0–99); it reads as
  unparseable.
- `formatTokens` renders `0` for a non-finite counter instead of `NaNK`.
- The client specs no longer fail on `window.localStorage`: the jsdom setup
  installs an in-memory Storage stand-in when the environment has none.

### Changed
- `SessionTurnSpendFolder` folds a Turn's events as they arrive instead of
  buffering the whole Turn to fold at `turn/end` (identical results; a
  never-closing Turn no longer accumulates every event in memory).
- A scan that hits the today-events hard cap leaves the truncated session out
  of the aggregate and ranking instead of reporting its partial fold
  (`llm-billing: today's events exceeded …` still warns).
- Session titles are cached per log length, so a scan no longer re-walks every
  live session's full log every 60 seconds to re-read a title that cannot have
  changed.
- The once-per-model "no pricing row" diagnostic goes through `ctx.logger`
  (injectable via `setUnpricedReporter`) instead of `console.warn`.
- Usage samples with a NaN or negative token counter are ignored as malformed
  instead of poisoning spend totals.
- A failure of the credentials seam is wrapped as `LlmError` (`TRANSPORT`)
  like every other lookup failure.
- The badge's balance poll no longer starts on a page that mounts hidden.
- Stale in-flight reads can no longer overwrite newer results (fetch-order
  guards) in the badge and the spend pill.

### Added
- `engines.dsh: ">=0.2.2-rc.5"` on all three packages: dsh's plugin
  compatibility gate (0.3.0+) decides on this range alone, so future dsh
  upgrades no longer require a plugin release to pass the preflight.
- `SessionSpendCache` (exported) plus regression tests pinning the
  read-boundary equality at every cut.

## [2.1.0] — 2026-12-15

### Changed
- Compatible with dsh 0.3.0-rc.2: `@deepseek-ai/dsh*` peer ranges widened to
  `^0.2.2-rc.5 || ^0.3.0-rc.2` (0.3.0 runs a plugin compatibility preflight
  that denies rows whose peers do not cover the runtime).
- `assertUsableApiKey` implemented locally (`dsh-llm` dropped its export in
  0.3.0-rc.2); the diagnostic text is unchanged.
- `SessionLineage.origin` widened for the 0.3.0 `SessionOrigin` union.

## [2.0.0] — 2026-12-08

### Added
- Billing bundle `@rayadesu/dsh-billing` over `dsh-llm-billing` (host Remote)
  and `dsh-client-ui-billing` (header badge, per-turn cost, composer pill):
  per-event peak/off-peak pricing with rate revisions, Beijing-day today
  spend with per-session ranking and subagent roll-up, turn costs, and the
  balance-series day consumption.
