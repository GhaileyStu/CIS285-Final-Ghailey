# CIS 285 Final Project — Phase 3A Implementation Report

## Repository and preflight

The Codespaces checkout was `/workspaces/CIS285-Final-Ghailey` on `feature/ghailey-final`, with a clean starting working tree at `0d8115f`. The locally recorded upstream was `origin/feature/ghailey-final` at `5e3ba1a`, three commits behind local HEAD. The configured remote points to `https://github.com/GhaileyStu/CIS285-Final-Ghailey`. The remote was not contacted. Both the approved feature plan and the proposed sequence diagram are tracked at HEAD and were committed in `9cf3da2`. All changes from the starter commit to preflight HEAD were documentation. The successful sequence render and push were user-reported.

Preflight used Node.js 24.22.3, npm 11.19.1 and Prisma 7.10.0. The application and Prisma migration URLs both connected to the same local PostgreSQL 17.12 database and public schema. An authenticated read-only check compared database and schema names and server start time. The running app returned HTTP 200 from the readiness endpoint. Prisma status showed 28 migrations, and direct inspection matched all 28 names and checksums to the migration directory. Only connection metadata and aggregate counts were recorded.

The baseline `npm test` exited 0 with 42 suites and 510 passing test executions in 12.764 seconds. The baseline type check exited 0 without diagnostics and directed incremental metadata to a temporary path.

## Schema, migration and database preservation

Added `monthlyBudgetMinor Int?` to `Group`. The generated migration is [20261202191734_add_monthly_group_budget](../../prisma/migrations/20261202191734_add_monthly_group_budget/migration.sql). The SQL contains one statement.

```sql
ALTER TABLE "Group" ADD COLUMN "monthlyBudgetMinor" INTEGER;
```

Generated the migration with `--create-only` to inspect the SQL first, then applied it using `npx prisma migrate dev --name add_monthly_group_budget`. Both commands exited 0. The migration has no default, backfill, table, relation or index and required no reset. Prisma rewrote the existing migration lock's boilerplate comment during generation. The file was restored byte for byte. The original 28 migration SQL files are unchanged. `npx prisma generate` exited 0 and generated Prisma Client 7.10.0 to the ignored `src/generated/prisma/` directory.

| Read-only verification | Before | After |
| --- | ---: | ---: |
| Groups | 1 | 1 |
| Participants | 3 | 3 |
| Expenses | 1 | 1 |
| Activities | 1 | 1 |
| Applied migration ledger rows matching on name and checksum | 28 | 29 |
| Non-null group budgets | Column absent | 0 |

PostgreSQL reports the new column as nullable `integer` with no default. All existing groups therefore remain unset, and ordinary group creation continues to omit the field. Phase 3A made no application data writes against the development database or manual budget updates. The migration added the column and wrote its ledger records.

## Backend implementation

**Validation.** The existing `groups.update` mutation accepts optional top-level `monthlyBudget` as a string or null. A missing key preserves the stored value when the effective currency is unchanged. Explicit null clears it. The shared parser accepts trimmed digits with one optional period or comma separator and requires digits on both sides if a separator is present. It rejects blanks, signs, exponents, grouping syntax, non-numeric text, excess precision and values outside 1 through 1,000,000,000 minor units. It bounds the integer digits and checks currency precision before invoking the existing rounding helper. Within the accepted range, floating-point error remains far below half a minor unit. Currency precision comes from the target group currency, including zero digits, three digits and the two-digit custom currency convention. Formatting helpers were inspected for Phase 3B use.

**Persistence and currency.** `updateGroup` resolves recognized currency identity by code and custom currency identity by symbol. Null and empty codes both support the custom convention. A legacy update that omits `currencyCode` retains the stored code for validation and persistence. An effective currency change on a group with a budget requires a deliberate null or a valid amount in the target currency. The procedure rejects invalid choices before activity logging. Its success response remains void, and ordinary group creation and the existing participant create, update and delete operations retain their contracts.

**Concurrency.** The group update uses Prisma 7.10's unique selector with the group ID and the observed raw currency, currency code and budget. It persists currency and budget in the same update and retains nested participant writes. The nested update runs at serializable isolation because Prisma can use multiple SQL statements to evaluate the filter and perform relation writes. Prisma P2025 and P2034 become a tRPC `CONFLICT` with refresh-and-retry guidance. Activity logging remains separate and occurs before the group update. A conflict or persistence error can leave an activity row, as permitted by the approved design.

**Monthly spending and Stats.** Overview reads one UTC clock snapshot and uses the existing unfiltered expense list and `getMonthlyCategorySpending` with both month bounds set to the first day of the current UTC month. The date-only `expenseDate` determines inclusion, including expenses already recorded for later in the month. The positive `expenseAmount` bucket excludes income and reimbursements, uses the stored group-currency amount and counts actual materialized recurrence rows without projecting other occurrences. An empty bucket produces zero. The selected Stats range still applies to the existing properties. The additive `monthlyBudget` response is null for a missing group, or contains `month`, nullable `budgetMinor`, `spendingMinor` and `currency` for an existing group. The budget and currency come from the same group result. There are no added requests or database reads for the summary.

## Automated verification

| Command | Result | Exit |
| --- | --- | ---: |
| Focused Jest run of the three backend files | 6 suites and 98 test executions passed in 2.066 seconds | 0 |
| `npm test` | 48 suites and 608 tests passed, 0 failures, 0 snapshots, 27.441 seconds | 0 |
| `npm run check-types` | No diagnostics | 0 |
| `npm run lint` | Passed with 21 warnings in unchanged UI files | 0 |
| `npm run check-formatting` | All matched files follow Prettier style | 0 |
| `npx prisma validate` | Schema valid | 0 |
| `npx prisma migrate status` | 29 migrations, database up to date | 0 |
| `git diff --check` | Passed | 0 |

The three new test files contain 49 cases, yielding 98 executions across Los Angeles and Auckland. They cover supported currency precision, limits and error strings, null and omission, the actual tRPC group update with mocked Prisma, conflict responses, nested participant operations, empty and bounded UTC months, materialized recurrence and converted amounts, Stats range independence and existing loader call counts. All 510 baseline executions also passed in the full run.

## Critical review and corrections

- An early TypeScript check identified that legacy callers can omit the currency code. The implementation now resolves that case from the stored code, and a regression case covers it.
- The existing Jest runner resolves relative mock names and rejects direct loading of the ESM serializer in these new suites. The tests use relative module mocks and stub only the HTTP serializer, which direct tRPC calls bypass. They exercise real procedure input parsing and backend logic. No dependencies, Jest configuration or existing assertions changed.
- The database target check initially expected an explicit database path. The URLs use the PostgreSQL default database convention. Comparing actual server-reported identities confirmed the intended local database before migration.
- Used a serializable transaction for the nested group write as an implementation detail of the approved snapshot guard. No approved requirement or response contract changed. The activity boundary stays as designed.
- Tests use mocked mutations and simulated conflicts. An integration test of concurrent writes against PostgreSQL was deferred to an isolated environment to avoid development data writes. Database verification in this phase covered migration SQL, ledger, column metadata and record counts.
- There are no Phase 3A blockers. The earlier expense-route 404 remains outside this phase.

## Files and final working tree

| Path | Change |
| --- | --- |
| `prisma/schema.prisma` | Modified |
| `prisma/migrations/20261202191734_add_monthly_group_budget/migration.sql` | Created |
| `src/lib/monthly-budget.ts` | Created |
| `src/lib/schemas.ts` | Modified |
| `src/lib/api.ts` | Modified |
| `src/trpc/routers/groups/update.procedure.ts` | Modified |
| `src/trpc/routers/groups/stats/overview.procedure.ts` | Modified |
| `src/lib/monthly-budget.test.ts` | Created |
| `src/trpc/routers/groups/update.procedure.test.ts` | Created |
| `src/trpc/routers/groups/stats/overview.procedure.test.ts` | Created |
| `docs/final/PHASE3A_IMPLEMENTATION_REPORT.md` | Created |
| `AI_LOG.md` | Appended |

The working tree on `feature/ghailey-final` has six modified tracked files and six untracked files. No changes are staged. Frontend, translations, package files, existing migrations, Codespaces configuration, approved plans and diagrams are unchanged. No frontend or demo-seed implementation occurred. No commit or push was made.

## Recommended Phase 3B integration

After approval, wire the shared parser and existing formatting helpers into the group Settings editor and use the overview's budget snapshot in the Stats card. Cover strict over-budget highlighting, clear and currency-change interactions, error handling, and UTC rollover refresh. Verify saving an expense while over budget in an isolated demonstration or test environment.
