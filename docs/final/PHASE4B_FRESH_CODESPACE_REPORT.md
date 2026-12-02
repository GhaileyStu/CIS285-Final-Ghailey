# CIS 285 Final Project — Phase 4B Fresh Codespace Verification

## Repository and environment

Local `main`, the locally recorded `origin/main`, and the published `refs/heads/main` all resolved to `14eed67da5b2800c4ba3d70745160141e700e01e`. GitHub confirmed that PR #1 merged into `main` at that SHA. The checkout already contained unstaged README and AI log edits and an untracked Phase 4C review. Those documents were preserved, with the README verification section updated during this review. [Merged pull request #1](https://github.com/GhaileyStu/CIS285-Final-Ghailey/pull/1)

Independent checks used Node.js 24.22.3, npm 11.19.1 and PostgreSQL 17.12 in the existing checkout. Dependencies and generated Prisma Client were available. The local homepage returned HTTP 200 to a HEAD request, and `/api/health/readiness` returned HTTP 200.

## Provisioning and automatic demo creation

The configured Codespaces setup starts PostgreSQL, waits for it, installs dependencies, and uses the package postinstall hook to deploy migrations and generate Prisma Client. The post-create script then runs `npm run seed:demo`. The configured post-attach hook attempts to launch the development server and Codespaces forwards port 3000.

The student confirmed that dependencies were available without a manual installation and that `final-demo` existed before any manual seed run. The configuration and the independently observed database state corroborate the expected setup. The fresh provisioning sequence was observed by the student.

## Initial HTTP 502 and recovery

The student reported an initial forwarded browser HTTP 502 while both internal HTTP requests for the homepage and demo route returned HTTP 200 and all 29 migrations were applied. To recover, the student stopped the server and removed forwarding for port 3000, then restarted the server with:

```bash
npm run dev -- --hostname 0.0.0.0 --port 3000
```

Browser access was restored after the restart and forwarding reset. The exact cause remains unconfirmed. The recovery required manual intervention and used the existing source, dependencies and database. Application source changes, dependency reinstallation, resets and migration repairs were unnecessary. The [README troubleshooting section](../../README.md#troubleshooting-codespaces-502-bad-gateway) provides the full procedure.

## Fresh Codespace acceptance reported by the student

| # | Scenario | Result |
| --- | --- | --- |
| 1 | Created a new Codespace on `main` | Pass |
| 2 | Dependencies available without manual installation | Pass |
| 3 | PostgreSQL connection successful | Pass |
| 4 | All 29 migrations applied | Pass |
| 5 | Local homepage returned HTTP 200 | Pass |
| 6 | Local demo route returned HTTP 200 | Pass |
| 7 | Browser accessibility restored | Pass |
| 8 | Demo group existed before any manual seed run | Pass |
| 9 | Three expected participants present | Pass |
| 10 | Four expected expenses present | Pass |
| 11 | Initial $240 spent against a $200 budget showed $40 over | Pass |
| 12 | $300 budget displayed Under budget | Pass |
| 13 | $240 budget displayed At budget | Pass |
| 14 | Invalid budget `200.001` rejected | Pass |
| 15 | Seed rerun preserved budget and records | Pass |
| 16 | Restored $200 budget displayed Over budget by $40 | Pass |
| 17 | Budget persisted after browser refresh | Pass |

## Independent automated regression on merged main

| Check | Actual result | Exit |
| --- | --- | ---: |
| `npm test` | 54 of 54 suites and 644 of 644 test executions passed across two Jest projects, zero snapshots, 36.942 seconds | 0 |
| `npm run check-types -- --incremental false` | Passed without diagnostics. Incremental output was disabled to avoid writing build metadata. | 0 |
| `npm run lint` | 21 pre-existing warnings and no errors | 0 |
| `npm run check-formatting` | All matched files passed | 0 |
| `npx prisma validate` | Schema valid | 0 |
| `npx prisma migrate status` | 29 migrations found, database schema up to date | 0 |
| `git diff --check` | Passed | 0 |

The observed Jest total matches the documented baseline breakdown of 510 original executions and 134 executions from 67 new cases in two timezone configurations. [Phase 4A publication review](PHASE4A_PUBLICATION_REVIEW.md)

## Independent read-only demo verification

A PostgreSQL repeatable-read transaction reported `transaction_read_only = on`. Queries against the application's database verified `final-demo`, **CIS 285 Final Project — Monthly Budget Demo**, in USD with exactly three participants, Ada, Bruno and Chiara.

| Expense | UTC date | Amount |
| --- | --- | ---: |
| Groceries | 2026-12-01 | $80.00 |
| Dinner | 2026-12-02 | $100.00 |
| Transportation | 2026-12-02 | $60.00 |
| Previous Month Expense | 2026-11-01 | $45.00 |

Eligible positive, non-reimbursement spending was **$240.00** for the observed UTC month, December 2026, and **$45.00** for November 2026. The stored budget was **20,000 cents ($200.00)**, yielding **$40.00 over budget**. The migration ledger contained 29 completed, non-rolled-back entries. The transaction was rolled back after the reads. This verification did not rerun the seed or modify database records.

## Assignment compliance, limitations and readiness

The merged PR implements the approved F3 feature. The README retains the existing quick start, complete 502 recovery steps, demonstration walkthrough, design links, AI disclosure and original MIT-licensed Spliit attribution. It reflects verified main-branch results and links to this report. [Feature plan](feature-plan.md) · [AI log](../../AI_LOG.md) · [Phase 4C review](PHASE4C_README_SUBMISSION_REVIEW.md)

Fresh provisioning, forwarded browser behavior, and the interactive acceptance scenarios were confirmed by the student. The independent follow-up ran in the existing checkout and verified application readiness, regression results, migration status and stored demo data. The initial 502 cause remains unknown.

The repository documentation and demo are ready for final review. The documentation still needs publication, and the separate demonstration video and course submission remain outstanding.
