# CIS 285 Final Project — Phase 1 Environment and Repository Review

University of Michigan–Dearborn · CIS 285 Software Engineering Tools · 2026-12-02

## Repository and environment

The checkout at `/workspaces/CIS285-Final-Ghailey` is on the expected branch, `feature/ghailey-final`, at `5e3ba1a` (`Initial commit`). The configured fetch and push remote is `origin`, pointing to `https://github.com/GhaileyStu/CIS285-Final-Ghailey`. The working tree was clean before documentation, and the branch was 0 ahead and 0 behind its locally recorded upstream. The remote itself was not contacted. The runtime exposed `CODESPACES=true`.

| Tool or dependency | Installed version |
| --- | --- |
| Node.js | 24.22.3 |
| npm | 11.19.1 |
| Next.js | 16.3.8 |
| React / React DOM | 19.3.0 |
| TypeScript | 7.0.2 |
| Prisma CLI, client, and PostgreSQL adapter | 7.10.0 |
| tRPC client, React Query integration, and server | 11.19.0 |
| Jest | 30.5.2 |
| PostgreSQL Node driver (`pg`) | 8.23.1 |

Versions came from the runtime executables and the local npm dependency tree. The manifest requires Node.js 24+ and npm 11+. Codespaces config specifies the PostgreSQL 17 image. The running database's exact server version was not queried.

## Repository structure and application layers

| Area | Responsibility and entry points |
| --- | --- |
| Browser and React UI | Next.js App Router pages under `src/app/` cover group creation and expense, balance, statistics, and activity views. Client components run forms and issue queries and mutations. Shared components live in `src/components/`, translation messages in `messages/`, and static assets and service worker in `public/`. |
| Next.js server | Server pages and layouts handle route parameters and metadata. `src/app/api/trpc/[trpc]/route.ts` handles tRPC GET and POST requests. Route handlers also expose health checks, exports, upload, and group purge. |
| tRPC | `src/trpc/client.tsx` configures the browser client and query provider. `src/trpc/init.ts` defines context and procedure setup. `src/trpc/routers/_app.ts` composes group and category routers. Group subrouters cover expenses, balances, activity, and statistics. |
| Shared validation and business logic | `src/lib/schemas.ts` defines Zod validation and normalized form values. `src/lib/api.ts` coordinates persistence and activity records. `shares.ts`, `balances.ts`, `currency.ts`, `currency-conversion.ts`, `totals.ts`, and `recurrence.ts` implement calculations in `src/lib/`. |
| Prisma and PostgreSQL | `prisma/schema.prisma` defines PostgreSQL models and generates a client under `src/generated/prisma/`. `src/lib/prisma.ts` builds the runtime client with the PostgreSQL adapter. `prisma.config.ts` configures Prisma CLI migration access. `prisma/migrations/` contains 28 migration SQL files. |
| Verification and operations | Jest tests are colocated with source. `e2e/` contains Playwright coverage. `perf/`, `scripts/`, Compose files and `.github/workflows/ci.yml` contain benchmarking, local tooling and CI configuration. |

## Commands in package.json

| Purpose | Commands |
| --- | --- |
| Development and production | `npm run dev` starts Next.js development. `npm run build` builds production output. `npm start` serves that output. |
| Static checks | `npm run lint` runs Oxlint. `npm run check-types` runs `tsc --noEmit`. `npm run check-formatting` checks formatting. `npm run prettier` rewrites formatting. |
| Jest and browser tests | `npm test` runs Jest. `npm run e2e` runs the e2e script. `e2e:up`, `e2e:down`, `e2e:logs`, `e2e:test`, and `e2e:report` manage the stack, tests and report. |
| Container build and startup | `npm run build-image` invokes the image build script. `npm run start-container` starts Compose using `container.env`. |
| Database setup | The npm `postinstall` hook executes `prisma migrate deploy && prisma generate`. The repository also has `scripts/start-local-db.sh`. No `seed:demo` script is currently declared. |
| Benchmarks and data generation | `npm run perf` and the `perf:up`, `perf:seed`, `perf:bench`, `perf:down`, and `perf:logs` scripts drive the benchmark workflow. `npm run generate-currency-data` invokes the currency-data generator. |

Only the Jest and TypeScript scripts were run. Installing dependencies would invoke migration deployment, and performance seeding writes data.

## Codespaces configuration

- `.devcontainer/devcontainer.json` selects the Compose `app` service, runs `.devcontainer/post-create.sh` on creation and `npm run dev` on attach, forwards port 3000, and opens it in the browser. It requests 2 CPUs and 8 GB of memory.
- `.devcontainer/docker-compose.yml` uses a Node 24 devcontainer and PostgreSQL 17. The app shares the database service's network namespace, so PostgreSQL is reachable at localhost:5432. DB startup uses a health check and a persistent named volume.
- `.devcontainer/post-create.sh` initializes `.env` from the example when needed, sets `BASE_URL` for the forwarded Codespaces host, polls the database port, attempts `npm ci` with an `npm install` fallback, and conditionally calls `seed:demo` when defined. The install hook applies migrations and generates the client. `next.config.mjs` reads the base URL when configuring allowed Server Action origins.

Configuration inspection was static. No setup scripts were rerun, and no credential values are recorded here.

## Prisma model inventory

| Model | Role and relationships |
| --- | --- |
| `Group` | Owns participants, expenses, and activities. Stores display currency, optional currency code and information, creation time, and scheduled deletion time. |
| `Participant` | Belongs to one group. Can pay many expenses and appear in many beneficiary rows. |
| `Category` | Stores a name and category grouping. Can categorize many expenses. The schema declares `Expense.category` optional and gives `categoryId` a default of 0. |
| `Expense` | Belongs to one group and has one payer. Owns beneficiary and document collections and may have a current-frame recurrence link. Stores a PostgreSQL date, amount in minor units, optional original currency/amount and decimal conversion rate, reimbursement flag, split mode, recurrence rule and notes. |
| `ExpensePaidFor` | Expense-to-participant join with a composite primary key of `expenseId` and `participantId`. Stores the share value interpreted according to the expense's split mode. |
| `ExpenseDocument` | Stores a document URL and dimensions and has a nullable expense reference. |
| `RecurringExpenseLink` | References its current-frame expense through a unique foreign key. Stores the group ID as a scalar, next occurrence date, next expense creation timestamp, and optional anchor day. |
| `Activity` | Belongs to a group. Optional participant and expense IDs are scalar references, and optional `data` holds event details. |

Group deletion cascades to participants, expenses, and activities through schema relations. Expense beneficiary rows cascade on deletion of their expense or participant. The payer relation and current-frame recurrence relation also specify cascade behavior.

| Enum | Members |
| --- | --- |
| `SplitMode` | `EVENLY`, `BY_SHARES`, `BY_PERCENTAGE`, `BY_AMOUNT` |
| `RecurrenceRule` | `NONE`, `DAILY`, `WEEKLY`, `MONTHLY`, `YEARLY` |
| `ActivityType` | `UPDATE_GROUP`, `CREATE_EXPENSE`, `UPDATE_EXPENSE`, `DELETE_EXPENSE`, `SCHEDULE_GROUP_DELETION`, `RESTORE_GROUP` |

## Expense creation workflow

1. The expense list links to `/groups/<groupId>/expenses/create`. Receipt and reimbursement entry points can pass initial values through query parameters.
2. `src/app/groups/[groupId]/expenses/create/page.tsx` resolves the group ID and supplies runtime feature flags to `create-expense-form.tsx`. The client wrapper fetches the group and categories over tRPC and renders `expense-form.tsx` once both are available.
3. The shared React Hook Form uses the Zod expense schema. The wrapper creates an expense ID early so the split preview and saved calculation use the same seed for leftover minor units. The form can pass the active participant ID for activity attribution.
4. `src/trpc/routers/groups/expenses/create.procedure.ts` validates the mutation input and delegates to `src/lib/api.ts#createExpense`. The server checks the group and verifies that the payer and selected beneficiaries belong to it.
5. The server records activity and then calls Prisma to create the expense and nested beneficiary/document rows, plus a recurrence link when applicable. The mutation returns the expense ID. On success, the client invalidates expense and statistics queries and navigates to the group route, which redirects to its expense list.

## Baseline commands and results

| Command run | Actual result | Exit code |
| --- | --- | --- |
| `npm test` | 42/42 suites passed, 510/510 tests passed, 0 snapshots, 13.053 seconds | 0 |
| `npm run check-types -- --tsBuildInfoFile /tmp/cis285-phase1.tsbuildinfo` | Completed with no TypeScript diagnostics | 0 |

The TypeScript flag placed incremental compiler metadata outside the repository. Jest runs the suite in America/Los_Angeles and Pacific/Auckland to exercise date handling on both sides of UTC. Its configuration excludes the Playwright e2e directory. No production build, browser suite, or database-writing workflow was run.

## Setup troubleshooting and evidence

| Topic | User-reported history | Independent Phase 1 evidence |
| --- | --- | --- |
| Server and initial HTTP 502 | Next.js 16.3.8 starts and the initial 502 was resolved. | Installed Next.js version confirmed. A local readiness request timed out after 5 seconds, then a retry with a 30-second limit returned HTTP 200. The local request did not verify the forwarded Codespaces URL or the earlier 502's cause. |
| Expense creation HTTP 404 | The page now loads after troubleshooting. The effective intervention and root cause are unknown. | Route source and its expense-list links exist. No reproduction or browser request for a demo group was performed. The earlier 404 remains unexplained. |
| Database and migrations | PostgreSQL connection works and all 28 migrations are applied. | Readiness HTTP 200 verified that the application could execute `SELECT 1` through Prisma. There are 28 migration SQL files in the checkout. The database migration ledger was not queried. |
| Group, expense and balance | John, Jane, and Jack were created. John paid $60.00 for Dinner (Test 1), split equally, with a +$40.00 net balance for John. | Source inspection confirmed the create and split paths. At $20.00 per participant, the reported +$40.00 is consistent with the inputs. The demo records and their displayed balance were not rechecked. |
| Jest and TypeScript | 42/42 suites and 510/510 tests passed in 9.568 seconds. TypeScript reported no errors. | Both reruns exited 0. Jest matched the prior counts and took 13.053 seconds. |

The command sandbox could not start because the host denied namespace creation. Approved execution outside that sandbox allowed the checks and documentation to proceed.

## Existing limitations and project risks

- If the expense insert fails after the activity write succeeds, the two independent operations can leave an activity entry without an expense. This follows from the source write order and was not reproduced.
- The create form generates a new expense ID after a mutation error. If a save committed and the response was lost, a manual retry could create a second expense with the new ID. This is a source-level possibility.
- The create wrapper renders nothing until group and category data are available. When investigating a future report of a missing form, check the HTML response, the group ID and subsequent tRPC requests separately.
- Expense calculations intersect with date-only handling, integer minor units, original-currency conversion, all four split modes, reimbursements and recurring expenses. A change that touches these paths should account for existing records and dependent views.
- Automated Jest and TypeScript results establish a code baseline. The forwarded browser path and browser-level end-to-end behavior remain outside this verification.

## Preparation for the architecture and data model phase

| Subject | Files to inspect |
| --- | --- |
| Browser and routing | `src/app/layout.tsx`, `src/app/groups/create/page.tsx`, `src/app/groups/create/create-group.tsx`, `src/app/groups/[groupId]/layout.tsx`, `layout.client.tsx` and `page.tsx` in the same group directory. |
| Expense UI | `src/app/groups/[groupId]/expenses/create/page.tsx` and `page.client.tsx`, `expense-list.tsx`, `create-expense-form.tsx`, `expense-form.tsx`, and `edit-expense-form.tsx` in the expense directory. |
| Transport and procedures | `src/trpc/client.tsx`, `src/trpc/init.ts`, `src/app/api/trpc/[trpc]/route.ts`, `src/trpc/routers/_app.ts`, `src/trpc/routers/groups/index.ts`, and its `expenses/index.ts` and `expenses/create.procedure.ts`. |
| Calculations and persistence | `src/lib/api.ts`, `schemas.ts`, `shares.ts`, `balances.ts`, `currency-conversion.ts`, `recurrence.ts`, and `prisma.ts` under `src/lib/`. |
| Database relationships | `prisma/schema.prisma`, `prisma.config.ts`, and `prisma/migrations/*/migration.sql`. Use the migration history to check how constraints, currency data and recurrence evolved. |
| Behavior examples | `src/lib/api.test.ts`, `schemas.test.ts`, `shares.test.ts` and `balances.test.ts` under `src/lib/`, plus `e2e/core.spec.ts`, `e2e/split-modes.spec.ts`, `e2e/multi-currency.spec.ts`, `e2e/reimbursements.spec.ts` and `e2e/recurrence.spec.ts`. |

Once the next phase is approved, use those files to establish diagram boundaries and distinguish foreign keys from scalar IDs. If the HTTP 404 returns, record the requested path, HTTP status, server log context and any tRPC errors before changing setup.

## Files created

- `docs/final/PHASE1_ENVIRONMENT_REVIEW.md`
- `AI_LOG.md`

No existing repository file was modified. Phase 2 awaits approval.
