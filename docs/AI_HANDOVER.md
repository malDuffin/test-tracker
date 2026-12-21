## 21 December 2026, 12:32 UTC | Codex with Playwright | Recovery after a catalogue download fails

Mal asked to resolve the outstanding Android review issues and document the before and after screens. In Test Tracker the first catalogue failure showed an English action to people using translated screens. Even after a successful retry, the suggestions stayed closed until a second tap. The comparison used local production builds with a simulated 503 on the first request.

**GitHub**  [PR 11](https://github.com/malDuffin/test-tracker/pull/11) from fix/catalogue-retry-languages merged at f13cdf72acc1dfec7e8074b7c7a41026918c9009. This documentation update follows the code merge.

**Deployment**  No production deployment or live SHA. The unpublished Lovable project named Test Tracker describes a blank page. Its revision c0575ab2 does not appear in this Git history. There are no GitHub deployments or configured Pages site. No publishing, migrations, data edits or changes to held work. A portable static build and screenshots accompany the Android review.

## 21 December 2026, 11:34 UTC | Codex | Phone layout and faster first load

- Mal asked for mobile loading and rendering improvements and automated Android checks. GitHub [PR #9](https://github.com/malDuffin/test-tracker/pull/9) merged to main at `b7f280ce9412fac160eaf0b3f3750f4b3ab3bb6f`.
- `src/App.tsx`, `src/components/{AppearanceToggle,Guide,Form}.tsx` and `src/lib/{catalogue,format}.ts` now keep the search field within the first phone screen, leave the medical disclaimer visible and let people reopen the guide. Search loads the index on first focus. Links with a gene or condition request it immediately. Queries stay on the device. Locale formatters and country choices are reused. `tests/catalogue-load.test.ts` checks shared requests and retry after failure.
- On a local 360 by 800 touch viewport, initial decoded page and resource bytes fell from 1,032,711 to 324,277. This defers the index until search. The input starts at 558 CSS pixels, previously 1,224. These are local emulation measurements, with no claim about carrier-specific speed or real phone hardware.
- `bun run test --minWorkers=1 --maxWorkers=2 tests/{appearance-toggle,testMap,data,params,suite,catalogue-load}.test.ts` passed all 39 focused tests. Baseline passed 38 without the new test. Vitest needed both worker bounds on this host. `bun run typecheck` and `bun run build` passed. The separate lazy 404 scene still produces Vite's chunk size warning.
- Playwright on local production assets ran at 320, 360 and 412 CSS pixels. Search, selection, the DMD test map, Hindi, reopening guidance, retrying a failed request, changing query, selecting India and opening a Kenya deep link passed. Search to map also passed at 1.6 Mbps, 150 ms latency and 3x CPU slowdown. Only relevant tests ran.
- Deployment remains pending. The repository records no hosting project or live SHA. No migration, clinical changes or Lovable chat use. Hosting remains a decision for Mal. The new retry message uses the existing English fallback where a translation is absent. Physical device validation remains open.

## 12 December 2026 · Bilingual language options

https://github.com/malDuffin/test-tracker/pull/7 merged at `848f7cbe9225e8c1327e4089b8c6aa7b905986a8`. Merged and awaiting publication. Tests and production build passed. No database changes. Zero Lovable chat credits.

# AI Handover Guide: Test Tracker

## 8 Dec 2026 · Grok Bot · Animated 404 page

- What: unknown routes show a floating 404 on simulated water with a Go to home button. Code is in `src/components/not-found/`; read its README for the design, the licence decision (inspired by Sourany Phomhome's "Lost at Sea", no code copied) and how to tune it.
- Wiring: `src/components/NotFoundRoute.tsx` (own i18n: `t`, `useLang`, `setLanguage`), rendered by `src/main.tsx` when `isKnownPath` in `src/lib/route.ts` is false (the app has no router). Four strings were added to `public/i18n/en.json` and the 30 translated language files (`_meta.json` counts raised by 4); Ulster Scots has no file and shows English. `three` and `@types/three` were added. The theme observer also watches `data-rdp-mode` and `data-contrast`.
- GitHub: PR #5 (squash `14518d2310cc08e61cbb40e396bfae72786ca0ac`).
- Tests: `tests/notFoundWater.test.ts`, `tests/notFoundCopy.test.ts` and `tests/route.test.ts`. Typecheck, 138 tests and build pass.
- Deploy state: GitHub main has it; nothing is deployed because Test Tracker has no Lovable host.
- To continue: keep the page lazy (do not import `tideScene` from the main bundle), keep the strings translated through this app's own i18n, and keep the copy free of em and en dashes. If you add a language, add the four 404 strings too (the copy test will tell you).
- Unfinished: nothing known.

## 6 December 2026 · Codex · Planet backgrounds across the suite

Planet passes its resolved light or dark mode and chrome hue on app launch. Changes reach open frames without reloading them, including Body nested inside Variant Visual and Movement nested inside Body. The receiver preserves standalone settings and gives high contrast precedence.

| App | Merged application commit | Observed production commit |
| --- | --- | --- |
| planet | `cf443dec0443144f589afb7995361d1276a98fe3` | `c9d8895ede03f7ec9d8a6712825d1e69ce9f58ba` |
| body | `6796b5a1b69720cc067ea369247e980877f9306b` | `83b04d01561ac73bae0c4c54d4ca52dabd55d8f7` |
| exon | `3ec8220284f3eb5b66ec10ed4a8d3241b2014dc0` | `73cc3f076c01d2f41b61a387f47768c93207c315` |
| motion | `938a4278c718df08b692bbe33af39af78b320a17` | `4f37d85996e418205d187d0f5027f2a7f8ca88fc` |

All seven production builds passed. Pixel 5 Chromium and iPhone 13 WebKit profiles exercised first load, nested palette updates and standalone launches. The six receiver builds rendered the themed background on both profiles. The Variant Visual Bun button suite could not load a Vite-only import.meta.glob dependency. Two publishing requests per authorized project remained pending at verification. Zero Lovable chat credits. No database migration.


Read this before changing anything, then add your session to `docs/AI_CHANGELOG.md` (what changed,
tests, deploy state, unfinished work; GitHub state and deployed state written separately).
Rules for every AI: `AGENTS.md`.

<!-- STATE-SNAPSHOT:BEGIN -->
## Current state snapshot (21 December 2026, 12:32 UTC, Codex)

- GitHub main includes PR 11 at f13cdf72acc1dfec7e8074b7c7a41026918c9009 plus the documentation update. No live deployment or live SHA for this app.
- The catalogue retry action, query recovery and phone result layout passed the mobile check in scripts/check-phone-retry.py. All 51 targeted unit tests, typecheck and production build passed. Only relevant checks ran. The full suite baseline was not remeasured.
- There is no pending code work for retry. Native-speaker review and physical handset checks remain open. Ulster Scots is partial. The next hosting decision is where to connect the GitHub source before a first publication. RDP draft PR 298 stays on hold. No new approvals for these code changes.

<!-- STATE-SNAPSHOT:END -->

## What it is

A free, static web app in the Rare Disease Planet suite. Families pick a condition or gene (or "No
diagnosis yet" and some symptoms), their country, and whether they have a doctor. They see:

1. Summary (condition, genes, what kind of change the variant is, look-alike gene notes).
2. **Free routes to check first**: the public route for their country (named routes for England,
   Scotland, Wales, Northern Ireland and Ireland; a generic "ask your health service" card elsewhere,
   which says we have not checked that country) and matching free sponsored programmes, with the
   sponsor data-sharing note and country limits.
3. **Which test first?** (only when the variant is unknown): testing order by condition type.
4. **Tests that look at this gene**: best test per lab from the NIH Genetic Testing Registry, with a
   Yes / Partly / No / Unknown verdict. Hand-checked labs show their prices and ordering rules.
5. **Broad tests**: hand-checked exomes, genomes (and microarrays for region syndromes) with prices,
   source badges, "last checked", doctor rules, turnaround, sample, raw data, counselling, countries.
6. **No doctor? Ways to get a test ordered** (when the family says No or Not sure, and always for
   undiagnosed).
7. **Consumer DNA kits: not a diagnosis** (collapsed), with a per-kit line for the chosen condition.
8. Questions to ask the lab, next steps (links to RDP, Variant Visual, Rare Disease Body), footer
   disclaimers, credits and contact.

## Stack and layout

Vite 5 + React 18 + TypeScript + Tailwind 3, the same shape as Variant Visual (index.html at the
root, `src/main.tsx`, `@` alias to `src`). No backend, no env vars, no database.

```text
index.html                 entry
src/App.tsx                page, form state, URL params, footer
src/components/Form.tsx    condition combobox, variant box, symptoms, country (+ UK nation), doctor
src/components/Results.tsx all result sections
src/components/ui.tsx      Section, Card, VerdictBadge, PriceList, Checked, SourceLink
src/lib/variant.ts         classifyVariant(): snv, indel, exon_cnv, large_cnv, repeat, mtdna, methylation, d4z4, unknown
src/data/subtypes.ts       condition subtypes shown as toggles (FSHD now); reusable for other conditions
src/lib/rules.ts           profileFor(): condition type, needed kinds, testing order, notes, sources
src/lib/coverage.ts        judgeCoverage() verdict rules; abilitiesFromGtr() GTR method flags to abilities
src/lib/params.ts          parseParams() for ?name ?gene ?variant ?country ?nation ?lang ?mode ?subtype (?fshd_type) ?d4z4_ru
src/lib/catalogue.ts       condition search and resolve (data: public/data/catalogue.json)
src/lib/gtr.ts             loads public/data/gtr/meta.json and per-letter shards on demand
src/data/*.ts              hand-checked labs/offers, programmes, public routes, consumer kits, symptoms, countries
src/i18n/                  t(), language list (same as RDB/RDP), loads public/i18n/<code>.json
scripts/sync-catalogue.ts  rebuild catalogue.json from VV + RDP repos (bun)
scripts/build_gtr_index.py rebuild GTR shards (downloads 13 MB test_version.gz, deletes it after)
scripts/extract-ui-strings.mjs  collect English UI strings into public/i18n/en.json
scripts/translate_ui.py    offline machine translation (NLLB-200 1.3B, CTranslate2) of missing keys
tests/                     vitest: variant types, coverage verdicts, testing order, URL params, data rules
docs/research/             research notes, plan and the draft lab data this app was built from
```

## Coverage rules (src/lib/coverage.ts)

- Gene not in the test: **No**. Gene inclusion unknown: **Unknown**.
- Every needed kind found: **Yes**.
- Main kind (first in the needed list) cannot be found and nothing else is found: **No**.
- Nothing clearly found or missing: **Unknown**. Anything else: **Partly**.
- Needed kinds: the known variant's kind if a variant was given; otherwise the condition profile
  (for example DMD: missing/extra exons, single-letter, small indel; repeat disorders: repeat).
- GTR lists methods per test, not per gene. For tests with 3 genes or fewer, an unlisted repeat or
  methylation method counts as "cannot". For bigger panels it counts as "unclear". Missing or extra
  exons not listed always counts as "unclear" (ask the lab).
- Exomes: single letters and small indels yes; repeats and methylation no; CNV and mtDNA only where
  the lab says so. Genomes: CNV, repeats and mtDNA "unknown" unless the lab says so.

## Subtypes (src/data/subtypes.ts)

- For a condition with known types (FSHD now), the variant box becomes toggle buttons. The first
  option must be "unknown" and is the default. Option ids are stable and shared with RDP and VV.
- Each option can set `needed`, `steps`, `notes`, `sources`, `genes` (genes whose GTR tests we show),
  `specialTests` (a group key in `public/data/gtr/special.json`), `repeats` (show the repeat units box)
  and `custom` (free text kept as "Custom: <text>", never rewritten). `applySubtype()` merges it into
  the normal profile; special tests and genes always come from the option.
- A set can add `parseVariant` (read `?variant=` formats), `repeatNotes` and `display`.
- The choice (id, repeat units, custom text, gene change) lives in React state only.
- To add a condition: add a SubtypeSet with a `matches` rule, options and sources. If it needs tests
  that gene lists cannot describe, add an entry to `SPECIAL` in `scripts/build_gtr_index.py` (a name
  rule plus an explicit method rule; never hand-add labs) and rebuild.
- FSHD parsing and stored strings come from `src/lib/fshdType.ts`, a copy of Variant Visual's file
  (kept in step with RDP `src/lib/fshd-type.ts`). Change all three apps together.
- Mal's rule: toggles and sliders instead of text boxes wherever possible, Unknown by default.
- FSHD ids: unknown, fshd1, fshd2-smchd1, fshd2-dnmt3b, fshd2-lrif1, fshd1-fshd2, fshd1-mosaic,
  fshd1-4q-deletion, custom. `specialMethods` on an option filters the special tests by GTR method
  (the 4q deletion option shows only optical mapping or molecular combing labs).

## Rare Disease Planet integration (src/lib/suite.ts)

Test Tracker works on its own and is opened by RDP. The contract (same names as RDP, SPJ and VV):

- Link: `?from=rdp&name=<condition>&gene=<SYMBOL>&lang=<RDP code>`. RDP never sends variants,
  profile data or tokens. `from=rdp` (or an RDP referrer, or `embed=rdp`) shows the "You came from
  Rare Disease Planet" guide and the test map intro.
- Overlay: `?embed=rdp` hides our header (RDP draws the title bar and close button) and the "Find
  other families on Rare Disease Planet" link. A screen reader h1 stays.
- Reading settings: `?font=opendyslexia|comic-sans ?size=large|xl ?spacing=comfortable
  ?contrast=high ?cvd=protan|tritan|mono`, applied as data attributes on `<html>` (index.css).
- Live changes while embedded: `{ type: "rdp:ui-prefs", source: "rare-disease-planet", prefs }` and
  `{ type: "rdp:lang", source: "rare-disease-planet", lang }`. Accepted only when the page is in a
  frame, the event comes from `window.parent`, and the origin is exactly one of `RDP_ORIGINS`
  (rarediseaseplanet.com, www.rarediseaseplanet.com). Everything else is ignored.
- Languages: the RDP list (32 codes incl. it, cy, gd, ur, bn, sw, id). Unknown codes fall back to
  English. Ulster Scots covers search, retry and the 404 page. Other text falls back to English.
- Nothing is stored on the device (no localStorage, cookies or analytics); the guide shows on every visit.
- Appearance (Light, Dark, Auto): `src/lib/planet-background.ts` and `src/components/AppearanceToggle.tsx`
  (header, or a small row above the form when embedded). First visit is Light; Auto follows the device live.
  Planet's `?rdpTheme=<mode>-<hue>` (and `rdp:background` messages) is only the starting default: a choice made
  here wins for the visit and Planet re-sending the same theme is ignored. The choice is kept in
  sessionStorage only (tab session), so the "nothing is stored" promise holds. Colours are HSL tokens in
  `index.css` (`html[data-theme="dark"]`); use `bg-surface` for inputs and chips, never `bg-white`.
  High contrast keeps its own light surfaces in both themes.

## Test map (src/lib/testMap.ts, src/components/TestMap.tsx)

Mobile-first summary under the condition card: gene chips from the catalogue (tap to switch gene,
lab count from the registry, "at least N labs list tests for all genes above" overlap line), then one
card per kind of test (single gene, gene panel, deletion/duplication such as MLPA from GTR methods;
exome, genome, microarray from the hand-checked offers) with a chip per needed kind of change, and a
"Where tests overlap" list. Every cell comes from GTR methods or hand-checked abilities; when the
source does not say, it shows "Not clear". A green chip held by fewer than half the labs shows as
"Partly" with "n of N look for it".

## Data rules

- Never invent a price, ability, programme, eligibility rule or country. Each price has a badge:
  lab's own, charity guide estimate (UDNF 25 Mar 2026), clinic's own, sale, income-based, or price on
  request. Rows older than 90 days show "may be out of date".
- Lab, test and programme details stay in English (translated UI says so).
- PanelApp is not used (terms).
- The UDNF guide text is not committed (it is the charity's document); we link to it.

## Commands

| Command | Purpose |
| --- | --- |
| `bun install` | install |
| `bun run dev` | dev server on port 8080 |
| `bun run test` | vitest |
| `bun run typecheck` | TypeScript |
| `bun run build` | static build to `dist/` |
| `VV_REPO=../ee-repo RDP_REPO=../rdp-repo bun scripts/sync-catalogue.ts` | refresh catalogue |
| `python3 scripts/build_gtr_index.py` | refresh GTR index (needs `scripts/.catalogue-genes.txt` from the sync) |
| `node scripts/extract-ui-strings.mjs` then `NLLB_DIR=... python scripts/translate_ui.py` | refresh translations |

## Deployment

- GitHub: https://github.com/malDuffin/test-tracker (`main`) is the source of truth.
- The unpublished Lovable shell named Test Tracker has a different commit history. Verify the intended host and connect the actual source before a first publication. Confirm the correct revision, badge off and remix off. Do not publish the blank page.
- New Lovable projects start on Lovable's TanStack Start template. If Lovable's build does not accept
  this plain Vite app, follow the Newborn Screening Guide approach: keep Lovable's template files
  (vite config, router, server, package.json) and render `<App />` from the index route.

## Known gaps (v1)

- Public routes checked only for the UK (4 nations) and Ireland. Other countries see a generic card.
- No Irish private lab or clinic prices found. EU labs (Blueprint, CENTOGENE, CeGaT) are quote-only.
- Invitae exome price conflict (UDNF 3,522 USD vs an undated third-party copy of 1,250 USD) is shown.
- Probably Genetic countries and the PTC Pinpoint programme status are not verified.
- AncestryDNA wording not checked on Ancestry's own site.
- GTR entries for some big labs are years old (shown on each card).
- Translations are machine made (offline NLLB) and not medically reviewed; keys the model could not
  translate cleanly fall back to English (see public/i18n/_meta.json).
- No clinical review of the testing-order rules yet (Mal's plan suggested a genetic counsellor review).
- "Report a wrong price" uses email for now, not the suite's central report list.
