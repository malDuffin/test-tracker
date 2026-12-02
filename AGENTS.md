# AGENTS.md: rules for any AI working on Test Tracker

Read `docs/AI_HANDOVER.md` first. Record every change in `docs/AI_CHANGELOG.md` (what, tests, deploy
state, unfinished work; GitHub state and deployed state written separately).

1. GitHub `malDuffin/test-tracker` (`main`) is the source of truth. Hosts only build it.
2. Never edit through Lovable chat (costs credits). Lovable is hosting only. Lovable badge OFF,
   remix OFF.
3. Never invent prices, coverage, programmes, eligibility or clinical facts. Every row needs a
   source URL and the date it was checked. If unsure, say "Ask the lab" or "price on request".
4. Do not use Genomics England PanelApp data (its terms forbid this use without an agreement).
5. Plain language (reading age about 11), patient and family first. No em dashes in UI copy.
6. No PII, no accounts, no analytics with PII. Nothing from URL parameters is stored.
7. Contact address is team@rarediseaseplanet.com. Never use a personal address.
8. No affiliate links, no ranking by payment. Neutral wording about every lab and kit.
9. Keep generated data small (sharded JSON). Delete raw GTR downloads after building.
10. Run `bun run test` and `bun run build` before pushing.

<!-- SHARED-DEV:BEGIN -->
# Shared development guide for any AI: Test Tracker (TT)

This section is tool-neutral. It is for Grok Bot, Codex, Cursor, Claude, Copilot or any other AI (or person) who edits this repo. The rest of this file holds project specific coding rules; follow those too.

## Project facts (updated 2 Dec 2026)

- **Purpose:** free, independent guide that helps families choose a genetic test for a rare condition, free routes first. Part of the RDP suite. See the project-specific rules at the top of this file; they take priority.
- **Live:** not deployed. No Lovable hosting project exists yet (needs Mal). GitHub: `malDuffin/test-tracker`.
- **Stack:** Vite + React + TypeScript + Tailwind (same shape as Variant Visual), vitest.
- **Commands:** `bun install`, `bun run test`, `bun run typecheck`, `bun run build`.
- **Known test baseline:** 70 vitest tests passing at v1 (23 Nov 2026), typecheck and build clean. Re-run to confirm.
- **Key places:** `src/data/` (catalogue, GTR shards, hand-checked labs, prices with source URL and checked date), `scripts/` (GTR build), `docs/research/`.

### Handoff protocol (any AI, Grok Bot included)

GitHub `main` is the single source of truth. Work that exists only on a laptop, a box or a chat is lost to the next AI, so never leave it there.

**Before you start**
1. `git fetch origin && git checkout main && git pull --rebase`. Never force push, amend or rebase commits that are already pushed (Lovable syncs from GitHub and would lose history).
2. Read `docs/AI_HANDOVER.md` (current state: what is deployed, what is not, what is unfinished, test baseline) and the newest entries in `docs/AI_CHANGELOG.md`.
3. Check open PRs (`gh pr list`). Do not touch held PRs or another AI's open branch; rebase onto `origin/main` just before you merge.
4. Install, then run the test and typecheck commands above once, so you know the failing baseline before you change anything.

**While you work**
- Small PRs from a branch, never straight to `main`. Merge when ready; push every branch you create.
- Push early. If you stop mid-task, push a branch and record it under "Unfinished work" in `docs/AI_HANDOVER.md`.
- Never write secrets, tokens, passwords or personal data (names, emails, contact details of families, children or members) to git, docs, PR text or `VITE_` variables.

**When you finish (every time)**
1. Add an entry to `docs/AI_CHANGELOG.md`: who (which AI and tool), date and time, request, files, PR numbers and merge SHAs, exact test commands with results, migration needed or applied, deployed yes/no and the live `data-commit-sha`. Write GitHub state and deployed state separately.
2. Update `docs/AI_HANDOVER.md`: main SHA versus live SHA, unfinished work, known failing test baseline (change it if you changed it), pending approvals from Mal, next steps.
3. Changelog and handover updates go in a docs PR that is merged but not republished (a docs-only commit does not change the live app, so the live SHA will trail `main` by docs commits only).
4. Confirm nothing is left only locally: `git status`, `git log origin/main..HEAD`, `git stash list`, and no unpushed branches.

**Deploying (only if Mal's standing permission applies)**
- Publish through Lovable `deploy_project` (never Lovable chat, it costs credits; 0 credits is the target). The first deploy is often stale: open the live site, read `data-commit-sha` in the HTML, compare it with the `main` SHA you expect, and redeploy once if it is older.
- Batch publishes where you can. Docs-only merges are not republished.

**What the next AI must update after you:** `docs/AI_CHANGELOG.md` (new entry) and `docs/AI_HANDOVER.md` (state section). **What Grok Bot must do when picking up after another AI:** pull, read both docs, check `git log` for commits that have no changelog entry (another AI may have skipped it), add the missing entries first, then continue.

### Standing rules from Mal (apply to every AI)
- No em dashes in any text written for Mal, users or docs. Plain words.
- Never use malachyduffin@gmail.com. Use team@rarediseaseplanet.com (support@rarediseaseplanet.com for support issues).
- Database migrations and newsletter sends need Mal's explicit approval. Draft them and stop. (The weekly auto-send is the one standing approval: Wednesdays 14:00 Europe/London.)
- Never invent clinical data. Leave Joubert syndrome data unchanged.
- Never name children, families or contacts from source posts and never store their emails.
- Privacy by design: GDPR and HIPAA minded, no tracking of individuals, no PII in logs, tests or screenshots.
- Lovable badge and remix stay off. Mid-range Android phone on slow 4G is the performance baseline.
- Held PRs stay untouched: VV #87, RDP #116, #124, #132, #298 (draft), RDB #80, Inheritance Explorer #2 and #6.
<!-- SHARED-DEV:END -->
