# Test Tracker

Free, independent guide that helps families choose a genetic test for a rare condition, especially a
private test when they cannot get one through their doctor. Part of the Rare Disease Planet suite.

- Free public routes and free sponsored programmes first.
- Test cards: price with a source badge and "last checked" date, whether a doctor is needed (and how
  to get one), turnaround, sample, raw data, counselling, countries, link.
- Coverage verdict **Yes / Partly / No / Unknown**, judged by the gene **and** the kind of change.
- A sensible testing order when the change is not known (for example Duchenne: missing or extra exons
  first, then sequencing).
- "No diagnosis yet" route that starts from symptoms or body areas.
- Consumer DNA kits in a separate, collapsed "Not a diagnosis" section.
- Thirty-two language options, including English and partial Ulster Scots. Machine translations have not been medically reviewed.

Not medical advice. No accounts, no tracking, nothing typed is stored. No affiliate links.

## Run it

```bash
bun install        # or npm install
bun run dev        # http://localhost:8080
bun run test       # vitest
bun run build      # static site in dist/
bun run preview    # serve dist/
```

## Check mobile search after a network failure

Run `bun run build`, then `python3 scripts/check-phone-retry.py` with Python Playwright
and Chromium installed. Set `PW_CHROME_PATH` for a custom Chromium executable.
Add `--output screenshots` to save the error and recovery screens. The check starts
a temporary local server. It verifies the retry prompt in every language and tests
one-tap recovery for a typed query and a deep link in Swahili, Hindi and Arabic.

## Open it from another app

```
https://<host>/?name=Duchenne%20muscular%20dystrophy&gene=DMD&variant=deletion%20of%20exons%2045-50&country=GB&nation=sct&lang=fr
```

| Parameter | Meaning |
| --- | --- |
| `name` | Condition name (any name or alias from the suite catalogue) |
| `gene` | Gene symbol |
| `variant` | HGVS (c./p./m.) or plain words ("deletion of exons 45 to 50", "CGG repeat") |
| `country` | ISO 3166 two-letter code (`UK` is read as `GB`) |
| `nation` | UK only: `eng`, `sct`, `wls`, `nir` |
| `lang` | Language code, as in Rare Disease Planet |
| `mode=undiagnosed` | Open the symptoms route |
| `fshd_type` (or `subtype`) | Condition type, for example `fshd1`, `fshd2-smchd1`, `fshd1-fshd2`, `fshd1-mosaic`, `fshd1-4q-deletion`, `custom` |
| `d4z4_ru` | FSHD: D4Z4 repeat units (1 to 150) |
| `d4z4_hap` | FSHD: `4qA`, `4qB` or `4A166` |

Nothing passed in is stored.

## Data

| File | What | How it is made |
| --- | --- | --- |
| `public/data/catalogue.json` | Condition names, aliases, genes, kind | `bun scripts/sync-catalogue.ts` from Variant Visual and Rare Disease Planet |
| `public/data/gtr/*.json` | Gene to tests index (best test per lab, methods, last update) | `python3 scripts/build_gtr_index.py` from the NCBI Genetic Testing Registry (public domain). The raw download is deleted after the build |
| `src/data/labs.ts` | Hand-checked labs, clinics, prices, abilities | By hand, with a source URL and date on every price |
| `src/data/programmes.ts` | Free sponsored programmes | By hand, with sources |
| `src/data/publicRoutes.ts` | Public routes (NHS England, Scotland, Wales, Northern Ireland, Ireland HSE/CHI) | By hand, with sources |
| `src/data/consumer.ts` | Consumer kits | By hand, with sources |
| `public/i18n/*.json` | UI translations | `node scripts/extract-ui-strings.mjs`, then `scripts/translate_ui.py` (offline NLLB model, machine translated) |

Credits: NCBI Genetic Testing Registry (https://www.ncbi.nlm.nih.gov/gtr/). Some prices: UDNF Clinical
Genetic Testing Lab Comparison Guide, updated 25 Mar 2026 (marked on each card). PanelApp is not used.

See `docs/AI_HANDOVER.md` before changing anything.
