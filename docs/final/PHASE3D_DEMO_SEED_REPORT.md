# CIS 285 Final Project — Phase 3D Demo Seed Report

## Repository and preflight

The GitHub Codespaces checkout is `/workspaces/CIS285-Final-Ghailey` on `feature/ghailey-final` at `0d8115f`. The locally recorded upstream is `origin/feature/ghailey-final` at `5e3ba1a`, three commits behind local HEAD. The approved design was committed locally in `9cf3da2`. Phase 3C independently observed the same starter commit on the live remote. Phase 3D left remote synchronization untouched.

The starting working tree matched the approved Phase 3C inventory. The generated Prisma Client already includes `Group.monthlyBudgetMinor`. The application and migration connections identified the same local PostgreSQL 17.12 database, all 29 migration names and checksums matched, and the running app's readiness endpoint returned HTTP 200. The baseline `npm test` passed 52 suites and 640 test executions in 16.043 seconds. The baseline TypeScript check passed without diagnostics.

## Existing setup and seed implementation

The existing `.devcontainer/devcontainer.json` runs `.devcontainer/post-create.sh` when a Codespace is created. That script waits for local PostgreSQL, runs `npm ci || npm install`, then checks whether `npm run` lists `seed:demo`. npm's unchanged `postinstall` deploys migrations and generates Prisma Client before the hook reaches the seed. The registered command was detected by the same npm-script listing and grep check. A full fresh Codespace provisioning run was not replayed.

The single package script addition is `"seed:demo": "tsx scripts/seed-demo.ts"`. [The seed](../../scripts/seed-demo.ts) loads local environment configuration with existing dotenv and uses the existing Prisma PostgreSQL adapter through `src/lib/prisma.ts`. No dependency, lockfile, schema, migration or Codespaces change was needed. The benchmark seed uses its own high-volume path. The demo reuses the application client, where four expenses fit easily within one transaction.

The seed creates `final-demo` named **CIS 285 Final Project — Monthly Budget Demo**, with USD currency and a 20,000 minor-unit budget. The participants are Ada, Bruno and Chiara. Their IDs are `final-demo-ada`, `final-demo-bruno` and `final-demo-chiara`.

| Expense and deterministic ID | UTC month | Minor units | Category | Payer |
| --- | --- | ---: | --- | --- |
| Groceries (`final-demo-groceries`) | Current | 8,000 | Groceries, 9 | Ada |
| Dinner (`final-demo-dinner`) | Current | 10,000 | Dining Out, 8 | Bruno |
| Transportation (`final-demo-transportation`) | Current | 6,000 | Transportation, 27 | Chiara |
| Previous Month Expense (`final-demo-previous-month`) | Previous | 4,500 | General, 0 | Ada |

The source category migration creates all four category IDs. Each expense has three beneficiary rows with one share each and `EVENLY` split mode. The application allocates indivisible minor units using its existing expense-ID rotation. The seed stores the amount and share inputs and does not persist calculated per-person amounts or alter split logic. It relies on the database defaults for nonrecurring, non-reimbursement expenses.

A single UTC clock snapshot sets current-month dates to days 1, 2 and 3, clamped to today when run near the start of the month. The historical expense is dated the first day of the preceding UTC month. All dates are at UTC midnight to match the application's date-only convention. JavaScript's UTC month normalization handles January to December rollover. The participant names, payer rotation and clamped date placement are fixture choices within the approved design.

## Transactions, idempotency and concurrency

The seed checks for `final-demo` before writing. If found, the command reports that it already exists and exits successfully. It preserves dates, budget, participants and expenses, including edited values. The initial group, participants, expenses and beneficiary rows are written in one Prisma transaction.

Only a unique violation during the initial Group insert is treated as a possible concurrent seed. The failed transaction unwinds, then the command verifies that the expected `final-demo` row exists before reporting a successful no-op. Other errors, including participant or expense identifier collisions, exit nonzero. The Prisma connection is disconnected in a `finally` block. Failures report a generic message and a recognized Prisma error code when available, without logging connection details.

## Independent isolated PostgreSQL verification

Two uniquely named disposable databases were created from `template0`, with the child processes' Prisma migration and runtime URLs scoped to those databases and their identities asserted. Each accepted all 29 migrations through `prisma migrate deploy`. The current generated client already contained the required field. Both databases were removed after the checks.

| Scenario | Actual result |
| --- | --- |
| Concurrent initial creation | A PostgreSQL table lock ensured two independent `npm run seed:demo` processes reached the first insert. One created the fixture and the other returned a verified no-op. Both exited 0. |
| Fixture and relationships | Exactly one group, three expected participants, three current-month expenses and one preceding-month expense. Valid category IDs, payers and all three beneficiary rows were confirmed. The app's share calculation summed to each expense total and never differed by more than one minor unit between participants. |
| Actual Stats overview | The real tRPC caller returned USD currency, 24,000 spent, 20,000 budget and a 4,000 minor-unit difference. The all-time total was 28,500, demonstrating that the prior-month 4,500 was excluded from the budget comparison. |
| Repeated run | Exited 0 and reported the existing group. Full before-and-after records, including dates, were equal. |
| Preserve simulated user edits | Changed the disposable budget to 30,000 and edited Dinner's title and amount. Rerunning left all fields, counts and dates unchanged. |
| Failed initial seed | In a separate disposable database, a participant-ID collision from an unrelated fixture caused `P2002` and exit 1. The group and expense writes rolled back, and the unrelated fixture remained. |

The development database received no seed or test writes. Read-only checks before and after found two groups, six participants, two expenses, 18 activities and two configured budgets. After verification, development contained zero matching `final-demo` groups, and PostgreSQL listed no remaining Phase 3D disposable databases.

## Automated verification

| Command | Observed result | Exit |
| --- | --- | ---: |
| Focused seed Jest run | Two test suites, four executions, 2.476 seconds | 0 |
| `npm test` | 54 suites, **644 passing executions**, zero failures or snapshots, 27.899 seconds | 0 |
| `npm run check-types` | No diagnostics | 0 |
| `npm run lint` | 21 pre-existing warnings, no seed diagnostics | 0 |
| `npm run check-formatting` | All matched files passed | 0 |
| Prettier check of the package and both seed files | Passed | 0 |
| `npx prisma validate` | Schema valid | 0 |
| `npx prisma migrate status` | 29 migrations, development database up to date | 0 |
| `git diff --check` | Passed | 0 |

The two new unit cases cover UTC midnight on January 1, year rollover, the expected current-month dates and the 24,000 and 4,500 totals. Each runs in Los Angeles and Auckland, adding four executions to the 640 baseline executions. The live PostgreSQL transaction, collision and no-op assertions were separate from Jest. No existing assertion or financial behavior changed.

## Manual demonstration

The following are the expected browser results for a newly created demo group this UTC month. The initial Stats numbers and seed preservation were independently verified through the integration described above. The agent did not run this browser walkthrough or seed the development database.

1. In the Codespaces terminal at the repository root, run:

   ```bash
   npm run seed:demo
   ```

2. Open `/groups/final-demo` on the forwarded Codespaces app and select **Stats**. Expect **Spent: $240.00**, **Budget: $200.00**, and **Over budget by $40.00**.
3. Use **Edit budget** on the card or open the group's **Settings** tab (`/groups/final-demo/edit`). Enter `300.00`, click **Save**, then return to Stats. Expect **Under budget**.
4. Repeat with `240.00` and then `200.00`. Expect **At budget** and **Over budget by $40.00**, respectively.
5. Enter `0` or `200.001` and attempt to save. Expect validation and the saved $200.00 budget to remain.
6. While over budget, open **Expenses**, select **Add expense** and save a positive $10.00 expense dated within the current UTC month. Expect the expense to save and Stats to show $250.00 spent and **Over budget by $50.00**.
7. Run `npm run seed:demo` again. Expect the existing-group message and no duplicate or overwritten data. You can edit the budget or an expense before this step to demonstrate preservation.

The initial comparison applies only to first creation in the current UTC month. Existing demo rows intentionally retain their original dates and amounts on subsequent runs. There were no Phase 3D blockers. The earlier remote discrepancy and reproduction of a complete fresh Codespace startup remain publication checks.

## Phase 3D changes and explicit publication inventory

Phase 3D created `scripts/seed-demo.ts`, `scripts/seed-demo.test.ts` and this report. It modified `package.json` and appended the log. All prior work was preserved. The following 26 paths are the proposed eventual implementation commit inventory relative to current HEAD.

| Area | Explicit paths |
| --- | --- |
| Backend | `src/lib/api.ts`, `src/lib/schemas.ts`, `src/lib/monthly-budget.ts`, `src/trpc/routers/groups/update.procedure.ts`, `src/trpc/routers/groups/stats/overview.procedure.ts` |
| Database | `prisma/schema.prisma`, `prisma/migrations/20261202191734_add_monthly_group_budget/migration.sql` |
| Frontend | `messages/en-US.json`, `src/components/group-form.tsx`, `src/app/groups/[groupId]/edit/edit-group.tsx`, `src/app/groups/[groupId]/stats/page.client.tsx`, `src/app/groups/[groupId]/stats/monthly-budget-card.tsx` |
| Demo | `package.json`, `scripts/seed-demo.ts` |
| Tests | `src/lib/monthly-budget.test.ts`, `src/trpc/routers/groups/update.procedure.test.ts`, `src/trpc/routers/groups/stats/overview.procedure.test.ts`, `src/components/group-form.test.tsx`, `src/app/groups/[groupId]/stats/monthly-budget-card.test.tsx`, `scripts/seed-demo.test.ts` |
| Documentation | `AI_LOG.md`, `docs/final/feature-plan.md`, `docs/final/PHASE3A_IMPLEMENTATION_REPORT.md`, `docs/final/PHASE3B_IMPLEMENTATION_REPORT.md`, `docs/final/PHASE3C_VERIFICATION_REPORT.md`, `docs/final/PHASE3D_DEMO_SEED_REPORT.md` |

The working tree contains 12 tracked modifications and 14 untracked files, with an empty index. Ignore generated Prisma output, `.next/`, `*.tsbuildinfo`, `node_modules/`, local environment files, credentials, and test or cache outputs. The integration harnesses are under `/tmp` outside the checkout and are outside the publication inventory. No unexpected nonignored files were present. There was no commit, push, merge or development database reset.

## Recommended Phase 4A publication steps

After approval, check the actual remote branch and compare it with local history. Review and stage only the explicit implementation inventory. Verify the staged diff and confirm generated and credential-bearing files are excluded before committing. If the live remote still has the starter as an ancestor, publish the approved feature branch with an ordinary fast-forward push once authorized. Verify the resulting remote tip and use a fresh Codespace to check migration deployment, Prisma generation and automatic demo creation. Review any upstream divergence before proceeding.

## User-confirmed browser demo verification

The user reported the following eight successful checks on the running application.

| Check | User-confirmed result |
| --- | --- |
| Run `npm run seed:demo` | Completed successfully. |
| Open `/groups/final-demo` | The demo group opened. |
| Inspect fixture | Three participants and four expenses were present. |
| Initial Stats | USD 240.00 spent, USD 200.00 budget, Over budget by USD 40.00. |
| Set the budget to USD 300.00 | Under budget. |
| Set the budget to USD 240.00 | At budget. |
| Run the seed again | Kept the USD 240.00 budget and created no duplicate expenses. |
| Restore the budget to USD 200.00 | Over budget by USD 40.00. |

These are user-confirmed outcomes. The independent isolated PostgreSQL findings above are separate. A fresh Codespace on merged `main` remains unverified.
