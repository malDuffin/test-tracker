## 21 December 2026, 12:32 UTC | Codex with Playwright | Recovery after a catalogue download fails

Mal asked to resolve the outstanding Android review issues and document the before and after screens. In Test Tracker the first catalogue failure showed an English action to people using translated screens. Even after a successful retry, the suggestions stayed closed until a second tap. The comparison used local production builds with a simulated 503 on the first request.

**GitHub**  [PR 11](https://github.com/malDuffin/test-tracker/pull/11) from fix/catalogue-retry-languages merged at f13cdf72acc1dfec7e8074b7c7a41026918c9009. This documentation update follows the code merge.

**Deployment**  No production deployment or live SHA. The unpublished Lovable project named Test Tracker describes a blank page. Its revision c0575ab2 does not appear in this Git history. There are no GitHub deployments or configured Pages site. No publishing, migrations, data edits or changes to held work. A portable static build and screenshots accompany the Android review.

src/App.tsx and src/components/Form.tsx separate the error and action, restore focus for an existing query and make space for results above the next field on phones. public/i18n/*.json provides translated search, loading and retry text for every language choice, including the new partial Ulster Scots file. scripts/extract-ui-strings.mjs keeps the three existing appearance labels on regeneration. scripts/translate_ui.py records how the copy was produced. README.md describes the mobile check. Translations remain machine-generated and have not been medically reviewed.

- Before changes, `bun run test --minWorkers=1 --maxWorkers=1 tests/{suite,catalogue-load,notFoundCopy}.test.ts` passed 16 tests. `bun run typecheck` and `bun run build` passed. In the comparison harness, `python "$T/retry.py" --build "$T/base" --stage before --output "$T"` showed no visible suggestions after retry in Swahili, Hindi and Arabic. T was the temporary review folder.
- `node scripts/extract-ui-strings.mjs` generated 403 keys. `bun run test --minWorkers=1 --maxWorkers=1 tests/{suite,catalogue-load,catalogue-languages,notFoundCopy,appearance-toggle}.test.ts` passed 51 focused tests, including the new file tests/catalogue-languages.test.ts. `bun run typecheck` and `bun run build` passed. The lazy 404 scene still gives a size warning. Only relevant tests ran.
- `python scripts/check-phone-retry.py --output "$T"` captured the new screens. `python -u scripts/check-phone-retry.py` verified all 32 language choices with extra-large text and high contrast at 320 px. It also passed typed searches and Kenya DMD links after a forced 503 in Swahili and Hindi at 360 × 800 and Arabic at 320 × 640. `python -u check-phone-retry.py` passed again in the extracted review ZIP. These checks used Chromium touch emulation.

## 21 December 2026, 11:34 UTC | Codex | Phone layout and faster first load

- Mal asked for mobile loading and rendering improvements and automated Android checks. GitHub [PR #9](https://github.com/malDuffin/test-tracker/pull/9) merged to main at `b7f280ce9412fac160eaf0b3f3750f4b3ab3bb6f`.
- `src/App.tsx`, `src/components/{AppearanceToggle,Guide,Form}.tsx` and `src/lib/{catalogue,format}.ts` now keep the search field within the first phone screen, leave the medical disclaimer visible and let people reopen the guide. Search loads the index on first focus. Links with a gene or condition request it immediately. Queries stay on the device. Locale formatters and country choices are reused. `tests/catalogue-load.test.ts` checks shared requests and retry after failure.
- On a local 360 by 800 touch viewport, initial decoded page and resource bytes fell from 1,032,711 to 324,277. This defers the index until search. The input starts at 558 CSS pixels, previously 1,224. These are local emulation measurements, with no claim about carrier-specific speed or real phone hardware.
- `bun run test --minWorkers=1 --maxWorkers=2 tests/{appearance-toggle,testMap,data,params,suite,catalogue-load}.test.ts` passed all 39 focused tests. Baseline passed 38 without the new test. Vitest needed both worker bounds on this host. `bun run typecheck` and `bun run build` passed. The separate lazy 404 scene still produces Vite's chunk size warning.
- Playwright on local production assets ran at 320, 360 and 412 CSS pixels. Search, selection, the DMD test map, Hindi, reopening guidance, retrying a failed request, changing query, selecting India and opening a Kenya deep link passed. Search to map also passed at 1.6 Mbps, 150 ms latency and 3x CPU slowdown. Only relevant tests ran.
- Deployment remains pending. The repository records no hosting project or live SHA. No migration, clinical changes or Lovable chat use. Hosting remains a decision for Mal. The new retry message uses the existing English fallback where a translation is absent. Physical device validation remains open.


## 8 Dec 2026, 20:03 London | Grok Bot | Animated 404 page (Test Tracker)

- Request: Mal asked (8 Dec 2026) to add the three.js animated 404 page from Sourany Phomhome's LinkedIn post to all apps. A floating 4, 0 and 4 sit on simulated water behind the heading, with a prominent Go to home button (and Go back when there is history).
- Licence: the "Lost at Sea" repo (souranyp-stack/lost-at-sea) has no licence file, so no code was copied. This is an original, much lighter implementation (1D wave-equation water, digits drawn with THREE.Shape). Credit and design notes are in `src/components/not-found/README.md`.
- GitHub: PR #5 (squash `14518d2310cc08e61cbb40e396bfae72786ca0ac`).
- Where: `src/components/NotFoundRoute.tsx` (own i18n: `t`, `useLang`, `setLanguage`), rendered by `src/main.tsx` when `isKnownPath` in `src/lib/route.ts` is false (the app has no router). Four strings were added to `public/i18n/en.json` and the 30 translated language files (`_meta.json` counts raised by 4); Ulster Scots has no file and shows English. `three` and `@types/three` were added. The theme observer also watches `data-rdp-mode` and `data-contrast`. The shared component lives in `src/components/not-found/` (`waterSim.ts`, `quality.ts`, `palette.ts`, `digits.ts`, `tideScene.ts`, `NotFoundScene.tsx`, `NotFoundPage.tsx`, `not-found.css`).
- Behaviour: three.js loads by dynamic import only on the 404 route, after a plain accessible 404 (heading, text, Go to home) shows instantly. Phones get a pixel ratio cap of 1.25, fewer columns and bubbles and no antialiasing; the scene pauses when the tab is hidden and steps its quality down below about 24 fps. A static CSS version shows for prefers-reduced-motion, no WebGL, Save-Data, 2G or 1 GB devices. The colours are read from the page background and primary button, so Light, Dark and `?rdpTheme=` follow the app. Real h1 ("404. Page not found"), visible focus, canvas hidden from assistive tech.
- Copy: translated into 30 language files plus English; the copy test fails on any em or en dash.
- Tests: `tests/notFoundWater.test.ts`, `tests/notFoundCopy.test.ts` and `tests/route.test.ts`. Typecheck, 138 tests and build pass.
- Bundle: Main chunk unchanged apart from a small wrapper; the page chunk is 6 KB gzip and three.js (143 KB gzip) loads only on the 404 path.
- Deployed: not deployed. Test Tracker has no Lovable host, so this change is on GitHub only.
- Not done: none known. Live screenshots are in `/workspace/shots-share/404-*.png` on the box (not in git).
- No migration. No secrets. No Lovable chat credits.

## 6 December 2026 · Codex · Planet backgrounds across the suite

Planet passes its resolved light or dark mode and chrome hue on app launch. Changes reach open frames without reloading them, including Body nested inside Variant Visual and Movement nested inside Body. The receiver preserves standalone settings and gives high contrast precedence.

| App | Merged application commit | Observed production commit |
| --- | --- | --- |
| planet | `cf443dec0443144f589afb7995361d1276a98fe3` | `c9d8895ede03f7ec9d8a6712825d1e69ce9f58ba` |
| body | `6796b5a1b69720cc067ea369247e980877f9306b` | `83b04d01561ac73bae0c4c54d4ca52dabd55d8f7` |
| exon | `3ec8220284f3eb5b66ec10ed4a8d3241b2014dc0` | `73cc3f076c01d2f41b61a387f47768c93207c315` |
| motion | `938a4278c718df08b692bbe33af39af78b320a17` | `4f37d85996e418205d187d0f5027f2a7f8ca88fc` |

All seven production builds passed. Pixel 5 Chromium and iPhone 13 WebKit profiles exercised first load, nested palette updates and standalone launches. The six receiver builds rendered the themed background on both profiles. The Variant Visual Bun button suite could not load a Vite-only import.meta.glob dependency. Two publishing requests per authorized project remained pending at verification. Zero Lovable chat credits. No database migration.

# AI Changelog: Test Tracker

Newest first. Times are Europe/London. Every AI adds an entry: what changed, tests, deploy state,
unfinished work. Write GitHub state and deployed state separately.

## 2026-12-08 Light, Dark and Auto appearance (Grok Bot)

Requested by Mal (8 Dec 2026): every Rare Disease Planet web app gets a Light, Dark and Auto theme, using the Variant Visual pattern (Planet's theme is only the starting default; a choice made in the app wins for the visit).

GitHub changes (no migration, no secrets): `src/lib/planet-background.ts` replaced with the shared module (Planet handshake, session override, Auto follows `prefers-color-scheme`); new `src/components/AppearanceToggle.tsx` in the header (a small row above the form when embedded); dark HSL tokens, a `surface` colour and a `no-ink` text colour in `src/index.css` and `tailwind.config.ts` (`bg-white` replaced by `bg-surface`); five new strings in all 31 `public/i18n/*.json` files (Ulster Scots has no file yet and shows English). First visit stays Light. The choice is kept in sessionStorage only, so "nothing is stored on the device" still holds. High contrast keeps light surfaces in both themes; the Planet backdrop now follows the mode actually shown.
Deployed: nowhere (no Lovable hosting project exists yet), so nothing live changed.
Tests: 127 vitest pass (14 theme-override, 3 toggle); `tsc` clean; production build ok. Screenshots checked in Chromium (dark, Auto with a dark system) and WebKit (Planet dark with a Light override).
Unfinished: no inline script before first paint, so a non-default choice can flash for a moment on load. Translations of the five strings are new and not reviewed by a native speaker.

## 2026-12-02 Shared development handover: AGENTS.md guide, state snapshot (Grok Bot)

Requested by Mal (2 Dec 2026): make sure everything is pushed to GitHub so another AI can edit and Grok Bot can continue after it, and say what each side must update.

GitHub changes (docs only, no code, no migration): `AGENTS.md` gains a tool-neutral "Shared development guide for any AI" section (project facts, commands, key places, test baseline, handoff protocol, standing rules); `docs/AI_HANDOVER.md` gets a "Current state snapshot" at the top (not deployed, baseline).
Deployed: not republished (docs only). The live app is unchanged.
Push audit: no unpushed legitimate work was found in this repo's clones on the box; stale local branches are all merged or tied to PRs. Held PRs were not touched.
Tests: not run (docs only).
Next AI: follow the handoff protocol in `AGENTS.md`; replace the snapshot in `docs/AI_HANDOVER.md` when you finish.

## 2026-11-29: RDP integration, mobile-first guide and test map (Grok Bot)

Mal (29 Nov 2026): every app should work on its own but mainly integrate with RDP; mobile first for
people new to it; when opened from RDP, highlight the genes and show which tests overlap.

- Integration (src/lib/suite.ts): `?embed=rdp` (no double header), `?from=rdp`, RDP reading settings
  (font, size, spacing, contrast, colour blind) from the URL and from origin-checked postMessage
  (`rdp:ui-prefs`, `rdp:lang`), links to Variant Visual and Rare Disease Body carry the language.
- Languages: the full RDP list. Added it, cy, gd, ur (RTL), bn, sw, id, machine translated offline
  (NLLB-200 1.3B, not medically reviewed, see public/i18n/_meta.json). New strings translated into
  every language the same way.
- Mobile first: a three-step guide with big buttons (different text when RDP filled in the
  condition, with "Show me the test map"), "Jump to" buttons, every control at least 44 px, no
  sideways scrolling at 390 px.
- Test map: see AI_HANDOVER "Test map". Uses only GTR methods and hand-checked abilities.
- String extractor: `msg("...")` marks keys kept in tables. translate_ui.py: new languages, a check
  that drops stray Latin words in non-Latin scripts, and EN_ONLY (names of kinds of test stay in
  English, like lab and test names, because NLLB turned "Exome" and "Gene panel" into wrong words).
  Test map chips reuse the already translated kind-of-change and verdict words. A few obviously
  wrong machine translations were removed by hand so those lines show English.
- Android mid-range (Mal, 29 Nov): web fonts no longer block the first paint. Checked in Chrome
  Android emulation at 360 and 412 px, 4x CPU throttle, Slow 4G: first paint about 1.1 s, no
  sideways scroll, no tap targets under 32 px, no console errors (local build). First load is about
  82 KB JS + 157 KB catalogue + 10 KB registry index + one 25 KB gene shard, gzipped.
- Tests: suite, postMessage, languages, test map (see commit). Headless checks (Chrome, 390 px and
  1280 px, embedded in an RDP-origin parent page): no console errors, no overflow, header hidden when
  embedded, settings and language applied from URL and messages, wrong-source message ignored.
  Screenshots: /workspace/screenshots-testtracker/ (box only).
- GitHub: merged to main via PR. Deployed: NOT deployed. Test Tracker still has no host (no Lovable
  project exists; creating one sends a Lovable chat message and connecting GitHub needs Mal).
- RDP: draft PR adds the link builder and an admin-preview "Genetic test options" link, inert
  (TEST_TRACKER_URL null) until hosting exists.

## 2026-11-23 (evening): FSHD type picker, full translations (Grok Bot)

Mal's FSHD decisions (23 Nov 2026, finalised in t2175): the variant box for FSHD becomes a type
picker, with D4Z4 sizing first. Research: /workspace/fshd-variant-options/RESEARCH.md (not in repo).

- New reusable pattern `src/data/subtypes.ts`: a SubtypeSet (question, match rule, options, optional
  `parseVariant`, `repeatNotes`, `display`). When a condition matches, the variant box is replaced by
  toggle buttons, "Unknown" first and default. Each option sets the kinds of change needed, the
  testing order, notes, sources, the genes shown and an optional special test group.
- FSHD options and stable ids (shared with RDP and VV): `unknown`, `fshd1`, `fshd2-smchd1`,
  `fshd2-dnmt3b` (sometimes called FSHD4), `fshd2-lrif1` (sometimes called FSHD3), `fshd1-fshd2`,
  `fshd1-mosaic`, `fshd1-4q-deletion` (Mal, t2179: proximal 4q35 deletions that remove part or all
  of D4Z4, so the repeat count may not be readable), `custom` (Other: free text shown back as "Custom: <text>", trimmed, never rewritten;
  a "this looks like" hint offers a switch, the person confirms).
- FSHD1, combined and mosaic get an optional repeat units box plus an EcoRI kb helper
  ((kb minus 5) / 3.3, FSHD Society), shown as an estimate. Range notes: 1-3, 1-7, 8-10 borderline
  (suggest methylation and FSHD2 genes), 11+.
- Suggested tests: Unknown/FSHD1/Other: D4Z4 sizing first (panels, exomes, genomes and kits cannot
  measure D4Z4), then FSHD2. FSHD2 genes: that gene's panels plus 4qA and D4Z4 methylation. Combined:
  D4Z4 sizing and SMCHD1 (a panel alone scores Partly). Mosaic: sizing that can detect mosaicism
  (optical genome mapping or pulsed-field Southern blot), with a note that older tests can miss it.
  4q deletion: optical genome mapping or molecular combing (special tests filtered to labs listing
  those methods), or an extended Southern blot that also uses the D4Z4 and 4qA probes, because a
  4q deletion can remove the usual p13E-11 probe site. Sources: GeneReviews NBK1443, the 2024
  guidelines (from the 268th ENMC workshop) and Lemmers et al. 2022 (Hum Mol Genet).
- URL: `?subtype=<id>` or `?fshd_type=<id>` (also accepts `fshd1-plus-fshd2` and `mosaic-fshd1`), `?d4z4_ru=<n>`, and
  `?variant=` in the shared formats ("FSHD1: 5 RU, 4qA", "FSHD2: SMCHD1 c.1876A>G",
  "FSHD1+FSHD2: 9 RU + SMCHD1 c...", "Mosaic FSHD1: 4 RU", "FSHD1 with a 4q deletion" or DPED wording, "Custom: ...", "Unknown", FSHD3/FSHD4).
  Unrecognised text becomes Custom with the original words. Nothing is stored.
- New variant kind `d4z4`. Exomes, genomes, microarrays and kits are "no" for it. GTR flag F_D4Z4 is
  set only when an FSHD test lists optical mapping, Southern blot or molecular combing.
- New `public/data/gtr/special.json` from GTR (file of 15 Nov 2026): 4 D4Z4 sizing tests, from
  Biogipuzkoa (Spain), Bionano Laboratories (US), CHEO (Canada) and University of Iowa (US), shown in
  "Special tests for this condition". Raw GTR dump deleted again.
- Translations: all 23 non-English languages done offline (NLLB-200 distilled 1.3B), marked machine
  translated in `public/i18n/_meta.json` and in the app. Keys that failed checks fall back to English.
- Tests, typecheck and build: see the commit message. GitHub: pushed to main. Deployed: not deployed.
  Lovable: no project, 0 credits.
- Later the same evening (Mal, final ids live in RDP/VV): `src/lib/fshdType.ts` copied from Variant
  Visual main (b411bbd) so parsing and stored strings match all three apps ("FSHD1: 6 RU, 4qA",
  "FSHD2 (SMCHD1): c.1876A>G", "FSHD1 + FSHD2: 9 RU, SMCHD1 ...", "FSHD1 with a 4q deletion: 3 RU").
  Params: `fshd_type` (or `subtype`, or `variant`), `d4z4_ru`, `d4z4_hap`. Toggles and sliders, not
  text boxes: repeat units are Unknown / slider / EcoRI kb slider (estimate), haplotype is Unknown /
  4qA / 4qB / 4A166 toggles. Only Other keeps a text box. 4q deletion also gets the optional units.
- Not done: methylation % (VV has it), passing d4z4_ru / d4z4_hap on to VV links.

## 2026-11-23: v1 first build (Grok Bot)

Mal approved building v1 on 23 Nov 2026: worldwide from the start, charity guide prices with a source
badge, consumer kits in a separate "not a diagnosis" section, URL parameters for RDP, testing order
when the variant is unknown, an undiagnosed route, and hosting on a Lovable hosting-only project with
GitHub as the source of truth.

- New repo malDuffin/test-tracker. Vite + React + TypeScript + Tailwind, same shape as Variant Visual.
- Screens: one page with the form (condition search or symptoms, optional variant, country with UK
  nation, doctor yes/no/not sure) and results (summary, free routes first, which test first, tests
  that look at this gene, broad tests, no-doctor ordering routes, consumer kits collapsed, questions
  to ask, next steps, footer disclaimers and credits).
- Data:
  - Catalogue: 1,498 conditions and 1,416 genes from Variant Visual (c405609) plus 68 Rare Disease
    Planet-only names (RDP 36d66d84); 296 marked "not usually one gene", 29 region syndromes, 9 mtDNA.
  - GTR index (file dated 15 Nov 2026, 63,423 current tests): 1,415 of 1,416 catalogue genes have tests
    (missing: H1-8); 247 labs in 35 countries; up to 40 labs per gene (best test per lab), 37,203 rows,
    4 MB total in 27 shards. Raw dump deleted after the build.
  - Hand-checked: 14 labs, clinics and ordering services, 24 test offers, 8 sponsored programmes,
    5 public routes (England, Scotland, Wales, Northern Ireland, Ireland), 5 consumer kits. Every price
    has a source URL and the date checked (23 Nov 2026).
- i18n: same language list as RDB/RDP; public/i18n/<code>.json keyed by English text; 23 languages
  machine translated offline (NLLB-200 1.3B), not medically reviewed, with a notice in the app.
- Tests: 70 vitest tests (variant classification, coverage verdicts, testing order, URL params, data
  sources, programme matching, catalogue and GTR index, no em dashes, contact address). Typecheck and
  build clean.
- GitHub: pushed to main (see git log). Deployed: not deployed anywhere. No Lovable project created,
  0 Lovable credits.
- Unfinished: Lovable hosting project and GitHub connect (needs Mal), public routes for more
  countries, Irish private options, clinical review of rules, suite links into Test Tracker from
  VV/RDP/RDB, central "report a wrong price" flow.

## 12 December 2026 · Bilingual language options

Language pickers show the native name followed by its translation in the current interface language. Identical names appear once. No database changes.

12 December 2026 · Bilingual language options

https://github.com/malDuffin/test-tracker/pull/7 merged at `848f7cbe9225e8c1327e4089b8c6aa7b905986a8`. Merged and awaiting publication. Tests and production build passed. No database changes. Zero Lovable chat credits.

