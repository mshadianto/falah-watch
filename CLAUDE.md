# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository shape

The entire project is a **single file**: `FALAH-Watch.jsx` (~1,800 lines, ~87 KB). There is no `package.json`, no build config, no test suite, no git history, no other source files. It is described in its own header as a "standalone single-file React app."

Practical implications:
- The file exceeds the Read tool's default token budget. Use `offset` + `limit` to read sections, or `Grep` to jump to specific symbols.
- There is no install/build/test command to run. Treat changes as editorial — verify by reading the surrounding code, not by running anything. If asked to "run" or "test" the app, surface the lack of tooling and ask the user how they preview it (e.g. they likely paste it into a sandbox like CodeSandbox or a Vite/CRA shell elsewhere).
- Dependencies referenced but not declared anywhere: `react`, `lucide-react`. Any new dep needs the same external host, so prefer staying within these two.

## Domain context

The app is an internal forensic-analytics dashboard for **BPKH** (Badan Pengelola Keuangan Haji — Indonesia's Hajj Fund Management Agency). The unit of work is an **FPPA** (Formulir Permohonan Pencairan Anggaran — budget disbursement request). The audience is the BPKH Komite Audit. The UI, copy, and AI prompts are in **Bahasa Indonesia** — preserve language and tone (formal audit register) when editing user-facing strings or LLM prompts.

The hard-coded user is "M Sopian Hadianto / Komite Audit" (`TopBar`, sidebar avatar "SH"). The displayed dataset is fully synthetic, generated at module load by `generateFPPAs()`.

## Architecture

### Detection pipeline (the part to understand first)

Six pure top-level functions form an analysis pipeline. They run **once**, inside a single `useMemo` in `App` (`FALAH-Watch.jsx:400-415`), and their outputs feed every page:

1. `computeZScores` — per-division mean/stdev, attaches `zScore` to each FPPA.
2. `computeBenford` — first-digit distribution + chi-square + MAD against the canonical `benfordExpected` table.
3. `detectSplits` — clusters same-vendor+division FPPAs within a 7-day window where each item is below the 200 jt threshold but the cluster total isn't (configurable inline at `FALAH-Watch.jsx:274`).
4. `isRoundNumber` / `isVeryRound` — round-number bias.
5. `computeVendorConcentration` — vendor share of spend; vendors with >5% spend become `highConcVendors`.
6. `computeVelocity` — weekend/off-hours/end-of-month submissions.

The aggregator is `computeRiskScore(fppa, ctx)` (`FALAH-Watch.jsx:346`), which **adds** weighted contributions from each detector into a 0–100 score, capped at 100, with a parallel `factors` array of `{k, v, c}` (label, value, color). `severityOf(score)` then bands the score into KRITIS / TINGGI / SEDANG / RENDAH / NORMAL with paired color + background.

When tuning thresholds, weights, or adding a detector: update both `computeRiskScore` (scoring) and the relevant page component (display), and consider whether the engineered anomalies in `generateFPPAs` should still be flagged at the new thresholds — those records exist as fixtures and silently breaking them removes the only validation signal.

### Component tree

`App` owns three pieces of state (`tab`, `picked`, `memoFor`) and the `engine` memo. It dispatches to one of eight page components by `tab`:

`Dashboard` · `Watchlist` · `BenfordPage` · `OutlierPage` · `SplitsPage` · `VelocityPage` · `VendorPage` · `AIAgent`

Two modals overlay any page: `DrillDown` (FPPA detail, opened via `setPicked`) and `MemoModal` (auto-generated audit memo, opened via `setMemoFor`).

### Styling

There is no CSS framework. All styling is either:
- The `T` theme object at the top of the file (navy/gold SAPA palette + severity ramp + per-detector colors) — changing a color here propagates app-wide.
- Inline `style={{...}}` objects on each element.
- A small set of utility classes (`panel`, `btn`, `table`, `badge`) injected by the `<Fonts/>` component as a global `<style>` tag.

When adding UI, follow this pattern rather than introducing className conventions or external CSS.

### LLM integration (RAQIB)

Two components call the Anthropic Messages API directly from the browser via `fetch("https://api.anthropic.com/v1/messages", ...)`:
- `MemoModal` (`FALAH-Watch.jsx:1530`) — generates a draft audit memo for one FPPA.
- `AIAgent` (`FALAH-Watch.jsx:1648`) — chat assistant with the engine snapshot in the system prompt.

Both currently:
- Use the model id `claude-sonnet-4-20250514` (a legacy alias). When updating model versions, update **both** call sites; the displayed "Powered by Claude Sonnet 4" label in `AIAgent` is a third spot to keep in sync.
- Send no `x-api-key` header and no `anthropic-dangerous-direct-browser-access` header. The fetches will only work behind a proxy that injects auth, or in an environment that has been configured for direct browser access. Don't "fix" this by hard-coding a key — surface the deployment assumption to the user.
- Build their context as a long Bahasa Indonesia template literal that interpolates engine outputs (risk scores, Benford MAD, split clusters, top-flagged FPPAs). Edits to detector outputs may require updating these prompts so RAQIB still has the right data.

## Conventions worth matching

- Currency formatting goes through `fmtRp` (full) or `fmtRpShort` (M/jt/rb suffix) — don't reinvent.
- Dates in the dataset are `dd/mm/yyyy` strings; parse via the local `parseDate` helper, not `new Date(str)`.
- The `riskFactors` array drives both badges and memo prompts; when adding a factor, give it a short first word (badges render `factor.k.split(" ")[0]`) and a color from `T`.
- Indonesian audit terminology in the codebase: `divisi` (division), `vendor`, `keperluan` (purpose), `jumlah` (amount), `tglfppa` (FPPA date), `submitDay`/`submitHour` (submission timestamp parts).
