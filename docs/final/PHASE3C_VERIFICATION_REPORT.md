# CIS 285 Final Project — Phase 3C Verification Report

## Repository and preservation

The Codespaces checkout is `/workspaces/CIS285-Final-Ghailey` on `feature/ghailey-final` at `0d8115f`. The approved design and sequence were committed locally in `9cf3da2`, before the existing uncommitted Phase 3A and 3B implementation. The starting status matched the Phase 3B inventory. No changes were staged.

The locally recorded upstream `origin/feature/ghailey-final` was `5e3ba1a`. A read-only `git ls-remote --exit-code origin refs/heads/feature/ghailey-final` exited 0 and independently returned `5e3ba1a` for the live remote. Thus the remote branch currently lacks the three local documentation commits, even though an earlier push was reported. Phase 3C did not change Git refs or history. The app readiness endpoint returned HTTP 200 and the local development database reports 29 applied migrations.

## Requirements and evidence

The approved plan numbers the functional requirements 1–4. Its nonfunctional requirement is unnumbered. The [assignment Test results section](feature-plan.md) records the same IDs without changing the approved requirements or design.

| ID and approved wording | Implementation | Named automated evidence and user-confirmed manual evidence | Remaining coverage limits | Result |
| --- | --- | --- | --- | --- |
| **1 — Configure, update and clear.** Given an existing group, when a user saves a valid amount or deliberately clears an existing budget in Settings, then the change persists and appears after refresh. New and existing groups start unset. | `src/components/group-form.tsx`, `src/app/groups/[groupId]/edit/edit-group.tsx`, `src/trpc/routers/groups/update.procedure.ts`, `src/lib/api.ts`, nullable Group column. | Jest tests “prefills the budget and omits an untouched draft while saving existing settings”, “keeps a blank draft invalid until the user explicitly clears it” and “stores exact integer minor units and preserves the existing group and participant update”. Isolated PostgreSQL verified unset on creation, persistence and clearing across separate reads. User confirmed configure, update, clear, ordinary creation and browser refresh. Phase 3A verified the existing group was left unset by migration. | Browser persistence was user-run. Isolated integration exercised the real tRPC handlers without HTTP transport. | Pass |
| **2 — Reject invalid input.** Given a submitted budget that is zero, negative, malformed, over-precision, or above the limit, when the server handles the update, then it returns a validation error before saving anything. | `src/lib/monthly-budget.ts`, `src/lib/schemas.ts`, `src/trpc/routers/groups/update.procedure.ts`, `src/lib/api.ts`. | Jest cases “rejects %s input %j”, “rejects %j before any writes”, “rejects a numeric wire input before any writes” and “validates a replacement using the target currency precision”. An isolated over-precision mutation returned `BAD_REQUEST` with budget and activity count unchanged. User confirmed negative, zero, excess precision and blank input rejection. | The live database case targeted excess precision. The parser and mocked caller tests exercise the broader matrix. | Pass |
| **3 — Show current-month spending.** Given dated expenses and any Stats range selection, when Stats loads, then the budget card shows positive non-reimbursement spending in the current UTC calendar month in group currency. An empty month displays zero. | `src/lib/monthly-budget.ts`, `src/lib/monthly-spending.ts`, `src/trpc/routers/groups/stats/overview.procedure.ts`, Stats client page and card. | Jest tests “uses the full UTC month across a year boundary and excludes income and repayments”, “reports zero for empty or nonqualifying months”, “uses the unfiltered month for budget and preserves the selected range elsewhere” and “returns zero spending and a null budget for an existing unset group”. Isolated PostgreSQL returned 7,000 minor units in the current month during a prior-year Stats range. User confirmed monthly spending and range independence. | Converted expenses and materialized recurrence were covered by typed overview fixtures. | Pass |
| **4 — Show budget status.** Given a configured budget, when spending is below, equal to, or above it, then the card displays Under budget, At budget, or Over budget respectively. Only the over-budget state receives warning styling and text. Expense creation remains available in every state. | `src/app/groups/[groupId]/stats/monthly-budget-card.tsx`, existing expense create procedure and business logic. | Jest “renders the correct status for %i minor units” checks under, equal, strict excess and zero. User confirmed all three status comparisons and saved another expense while over budget. The independent isolated test performed the same over-budget write through the real expense mutation. | No independent browser session was run. The integration verifies server behavior and the browser reports cover the display and interaction. | Pass |
| **Nonfunctional requirement.** Stats adds zero HTTP requests and zero database reads per overview fetch. Existing Jest tests and the TypeScript check must pass. The warning remains identifiable through text without relying on color. | Stats client page and card, overview procedure and pure spending helper. | “uses the unfiltered month for budget and preserves the selected range elsewhere” checks each existing loader is invoked once. The client request-path review found one existing overview query and no card query. The server calculation consumes only those results and performs no additional database operation. “renders the correct status for %i minor units” asserts the alert text. Full Jest and TypeScript passed. | Request and read evidence combines loader assertions and source tracing. No independent browser network capture or SQL-count benchmark was run. Rollover refresh reuses the single query. | Pass |

## User-confirmed manual browser tests

The user tested the running application. These were not independently executed browser tests.

| Scenario | Observed result | Outcome |
| --- | --- | --- |
| December 2026, three participants, USD 60.00 spent and USD 100.00 budget | Under budget | Passed |
| December 2026, USD 60.00 spent and USD 50.00 budget | Over budget by USD 10.00 | Passed |
| December 2026, USD 60.00 spent and USD 60.00 budget | At budget | Passed |
| While USD 10.00 over a USD 50.00 budget, create an additional USD 10.00 expense | Expense saved. Stats showed USD 70.00 spent and Over budget by USD 20.00. | Passed |

The user also confirmed successful budget configuration and update, persistence across browser refresh, Stats date range independence, negative input rejection, zero input rejection, excess decimal precision rejection, blank rejection, explicit clearing, unset budget persistence, ordinary group creation compatibility, currency-change protection and monthly spending display.

## Earlier runtime incident and fresh Codespace behavior

The user initially saw USD 60.00 spent, a budget displayed as `$NaN`, an Under budget status, and the Settings error “Could not save group settings. Your changes are still here. Try again.” Troubleshooting suggestions were to restart the dev server, regenerate Prisma Client, clear the Next.js build cache and refresh the browser. The user's subsequent browser results showed normal saves and comparisons. The exact commands executed and the root cause remain unconfirmed. Stale client generation or cached runtime state is a plausible explanation only. The current runtime readiness check, database integration and user browser results did not produce the symptom. No speculative fix was made.

The existing Codespaces post-create script waits for PostgreSQL, then runs `npm ci || npm install`. With lifecycle scripts enabled, `postinstall` runs `prisma migrate deploy && prisma generate`. Generation runs after successful deployment against the current checkout's schema. Attach starts the app using the generated client. It does not regenerate for an already-running process when schema files change. Isolated deployment passed and the current generated client handled the budget fields. An end-to-end fresh Codespace creation was not independently replayed, and the live remote branch does not yet publish these files.

## Critical implementation review and coverage

- **Money and validation.** The parser accepts only the approved decimal syntax, checks precision before conversion, and bounds the resulting safe integer to 1–1,000,000,000. Unit coverage includes USD, comma fractions, JPY, KWD and custom currency. Literal blank differs from deliberate null and omission. Invalid input returns before activity and group persistence.
- **Currency and persistence.** Recognized codes and custom symbols determine identity. The backend treats empty and null custom codes consistently, preserves omitted currency and budget values where allowed, and requires a clear or replacement if a configured budget's currency changes. The serializable group write uses the observed currency and budget and retains nested participant operations. Separate activity logging can leave activity records after a later update conflict, per the approved design.
- **Stats calculation.** One UTC snapshot defines the full month. `expenseDate` determines inclusion even for an in-month future-dated record. Reimbursements and negative income do not count. Converted expenses contribute their stored group-currency amount. Materialized occurrences contribute once and projections are excluded. Normal Stats still follow the selected range. No budget data access was added to the existing overview loaders.
- **UI and refresh.** The card distinguishes unset, zero, under, equal, over, loading, error and missing groups. The existing group and expense mutations invalidate Stats. Rollover uses the existing overview refetch, focus and visibility checks, and cleans up listeners and timer on unmount. The amount and status text remain usable without color. The editor is absent during ordinary creation and the expense write path contains no budget gate.
- **Coverage changes.** The original 63 feature cases covered parsing, legacy callers, explicit clearing, modeled snapshot conflicts, month boundaries, equality, warnings, form errors and refresh. Phase 3C added “offers refresh guidance for a concurrent save conflict and preserves the budget draft” and “cleans up rollover timers and resume listeners when unmounted”. The isolated integration supplies live concurrency and over-budget expense evidence. Existing assertions were preserved. No reproducible feature defect required a production source change.

## Isolated PostgreSQL integration

A new, uniquely named disposable database was created from `template0` on the local PostgreSQL server via `template1`. Both Prisma deploy and runtime connections were explicitly scoped to the disposable database in child processes. The harness asserted the actual database identity before executing app calls. The migrations deployed all 29 entries. The integration used real `appRouter` calls and PostgreSQL rather than Jest mocks.

- Separate group reads confirmed new group unset, USD 50.00 persistence and explicit null clearing. An invalid decimal mutation left the budget and activity count unchanged.
- An activity table lock delayed both writes after they had read the same snapshot. After release, one currency and budget update committed and the other returned `CONFLICT`. A separate read matched the winning currency and budget and confirmed participant IDs were preserved.
- The real expense procedure accepted USD 60.00 with a USD 50.00 budget and then accepted a further USD 10.00. Comparing Stats with a prior-year range still returned USD 70.00 for the budget month.
- The harness exited 0 and removed only the new disposable database. The user's development groups, participants and expenses were not written. The temporary harness was outside the repository.

## Final verification

| Check | Observed result | Exit |
| --- | --- | ---: |
| Focused frontend Jest tests | 4 suites, 32 executions passed in 12.226 seconds | 0 |
| `npm test` | **52 suites, 640 passing executions, 0 failures**, 0 snapshots, 25.42 seconds | 0 |
| `npm run check-types` | No diagnostics | 0 |
| `npm run lint` | 21 pre-existing UI warnings, no failures | 0 |
| `npm run check-formatting` | All matched files passed | 0 |
| `npx prisma validate` | Schema valid | 0 |
| `npx prisma migrate status` | 29 migrations, development database up to date | 0 |
| `git diff --check` | Passed | 0 |
| Isolated PostgreSQL assertions | Migration, persistence, clear, validation, concurrency and expense cases passed | 0 |

The 640 Jest executions comprise 510 original and 130 feature executions. The 65 feature cases include 49 from Phase 3A, 14 from Phase 3B and two from Phase 3C. Jest runs each case in Los Angeles and Auckland. The independent PostgreSQL assertions are outside these totals.

## Working tree and recommended eventual commit inventory

Every path below is part of the implementation and verification and is recommended for the eventual implementation commit. Phase labels indicate when a path was created or first changed.

| Work | Existing paths modified | New paths |
| --- | --- | --- |
| Phase 3A schema and migration | `prisma/schema.prisma` | `prisma/migrations/20261202191734_add_monthly_group_budget/migration.sql` |
| Phase 3A backend | `src/lib/api.ts`, `src/lib/schemas.ts`, `src/trpc/routers/groups/update.procedure.ts`, `src/trpc/routers/groups/stats/overview.procedure.ts` | `src/lib/monthly-budget.ts` |
| Phase 3A tests | — | `src/lib/monthly-budget.test.ts`, `src/trpc/routers/groups/update.procedure.test.ts`, `src/trpc/routers/groups/stats/overview.procedure.test.ts` |
| Phase 3B frontend | `messages/en-US.json`, `src/components/group-form.tsx`, `src/app/groups/[groupId]/edit/edit-group.tsx`, `src/app/groups/[groupId]/stats/page.client.tsx` | `src/app/groups/[groupId]/stats/monthly-budget-card.tsx` |
| Phase 3B and 3C frontend tests | Phase 3C appended to both Phase 3B files | `src/components/group-form.test.tsx`, `src/app/groups/[groupId]/stats/monthly-budget-card.test.tsx` |
| Phase 3A–3C reporting | `AI_LOG.md`, `docs/final/feature-plan.md` (added Section 5) | `docs/final/PHASE3A_IMPLEMENTATION_REPORT.md`, `docs/final/PHASE3B_IMPLEMENTATION_REPORT.md`, `docs/final/PHASE3C_VERIFICATION_REPORT.md` |

Final Git status on `feature/ghailey-final` is 11 modified tracked files, 11 untracked files and an empty staging area. No unexpected nonignored files were present. Ignored generated Prisma output, local caches, environment files and the temporary integration harness belong outside the commit. No production source, schema, migration, dependency, Codespaces configuration or diagrams changed in Phase 3C. No commit, push, merge or demo-seed work occurred.

## Remaining limitations and Phase 3D

No feature defect blocks the next phase. The historical runtime incident's cause remains unconfirmed. The actual remote branch still points at the starter commit, so review and publish the intended local history before attempting a fresh remote Codespace demonstration. Browser transport, localization beyond the English fallback, and measured SQL deltas were outside the independent integration run.

After approval, implement the approved idempotent demo seed using the current UTC month, a deterministic group and participants, and an initially over-budget comparison. Register it with the existing conditional Codespaces setup hook. Verify initial creation and repeat execution in an isolated or fresh Codespace, then demonstrate under, at and over budget and one successful expense save while over budget.
