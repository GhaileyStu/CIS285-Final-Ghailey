# Feature plan

## 1. Existing system

The [architecture diagram](../../design/final/architecture.puml) shows Spliit's Next.js App Router serving pages and layouts from `src/app/` and rendering client-side React UI from shared and colocated components. In the browser, tRPC and TanStack Query send HTTP requests to the Next.js tRPC handler. The handler routes requests to typed procedures that use shared validation and server-side business logic. Only the server's Prisma client and PostgreSQL adapter communicate with the database. Server routes can also call shared logic directly, as the group layout does when loading metadata.

The [data model diagram](../../design/final/data-model.puml) shows the eight Prisma models and three enums. A group contains participants, expenses, and activities. Each expense has one payer, and `ExpensePaidFor` links it to beneficiaries and stores their shares. Expenses can have documents and a current-frame recurrence link. The diagram records Prisma's optional category relation and the required foreign key in the migration SQL. The recurrence link's `groupId`, the expense's `recurringExpenseLinkId`, and the activity's `participantId` and `expenseId` are scalar fields.

### Add expense request

1. The Add expense button in `src/app/groups/[groupId]/expenses/page.client.tsx` links to `/groups/<groupId>/expenses/create`. In `src/app/groups/[groupId]/expenses/create/page.tsx`, `ExpensePage` awaits the route's `params` and passes `groupId` and runtime flags to `CreateExpenseForm`.
2. In `src/app/groups/[groupId]/expenses/create-expense-form.tsx`, `CreateExpenseForm` calls `trpc.groups.get.useQuery` and `trpc.categories.list.useQuery`. Their procedures read the group with participants and list categories through `getGroup` and `getCategories` in `src/lib/api.ts`. The wrapper renders `ExpenseForm` when both results are available.
3. In `src/app/groups/[groupId]/expenses/expense-form.tsx`, React Hook Form uses `zodResolver(expenseFormSchema)` and `handleSubmit` for client validation. The shared Zod schema in `src/lib/schemas.ts` checks fields and split totals and normalizes share values. The wrapper submits the validated values, group ID, optional active participant ID, and client-generated expense ID.
4. `src/trpc/client.tsx` sends `groups.expenses.create` through `httpBatchLink` to `/api/trpc`. `src/app/api/trpc/[trpc]/route.ts` passes the request to `fetchRequestHandler` with `appRouter`. In `src/trpc/routers/groups/expenses/create.procedure.ts`, `createGroupExpenseProcedure` parses the mutation input with Zod, including the same expense schema, and calls `createExpense`.
5. `createExpense` in `src/lib/api.ts` loads the group, checks payer and beneficiary membership, and awaits `logActivity`, which calls `prisma.activity.create`. It then calls `prisma.expense.create` with nested beneficiary and document writes and a recurrence-link create when applicable. `src/lib/prisma.ts` connects those writes to PostgreSQL via `PrismaPg`. The activity write is outside the expense nested write. There is no enclosing transaction across the two calls.
6. The procedure returns the expense ID. The wrapper invalidates expense and statistics queries, then navigates to the group route. `src/app/groups/[groupId]/page.tsx` redirects to the expense list.

## 2. Existing code affected

F3 — Monthly Group Budget

| Confirmed existing path | Expected change |
| --- | --- |
| `prisma/schema.prisma` | Add one optional minor-unit amount to `Group`. |
| `src/lib/schemas.ts` and `src/lib/api.ts` | Validate budget input and persist it in the existing group update. |
| `src/trpc/routers/groups/update.procedure.ts` | Extend the existing update input and preserve its response. |
| `src/components/group-form.tsx` and `src/app/groups/[groupId]/edit/edit-group.tsx` | Add an edit-only budget field and wire save, clear, and errors into group settings. |
| `src/trpc/routers/groups/stats/overview.procedure.ts` | Add a range-independent current-month result to the existing response. |
| `src/app/groups/[groupId]/stats/page.client.tsx` | Place the budget card above the Stats range selector. |
| `messages/en-US.json` and `package.json` | Add localized default copy and register the future `seed:demo` command. |

Proposed new files are a timestamped `prisma/migrations/<timestamp>_add_monthly_group_budget/migration.sql`, a Stats `monthly-budget-card.tsx`, a shared `src/lib/monthly-budget.ts` helper and colocated Jest tests, and `scripts/seed-demo.ts`. See the [design review](PHASE2B_FEATURE_PLAN_REVIEW.md) for exact proposed paths and test cases.

## 3. Requirements

1. **Configure, update and clear.** Given an existing group, when a user saves a valid amount or deliberately clears an existing budget in Settings, then the change persists and appears after refresh. New and existing groups start unset.
2. **Reject invalid input.** Given a submitted budget that is zero, negative, malformed, over-precision, or above the limit, when the server handles the update, then it returns a validation error before saving anything.
3. **Show current-month spending.** Given dated expenses and any Stats range selection, when Stats loads, then the budget card shows positive non-reimbursement spending in the current UTC calendar month in group currency. An empty month displays zero.
4. **Show budget status.** Given a configured budget, when spending is below, equal to, or above it, then the card displays Under budget, At budget, or Over budget respectively. Only the over-budget state receives warning styling and text. Expense creation remains available in every state.

**Nonfunctional requirement.** Stats adds zero HTTP requests and zero database reads per overview fetch. Existing Jest tests and the TypeScript check must pass. The warning remains identifiable through text without relying on color.

**Out of scope.** Individual and category budgets, budget history, email and push notifications, automatic conversion of stored budgets, blocked expense creation, and unrelated improvements.

## 4. Design

**Storage and contract.** Add `Group.monthlyBudgetMinor Int?` via `add_monthly_group_budget` with a nullable column and no backfill. Extend `groups.update` with an optional top-level `monthlyBudget` whose value is a decimal string in major units or explicit `null`. Omission preserves the stored budget when the currency is unchanged. The server uses the target currency precision and stores an integer from 1 through 1,000,000,000 minor units. Accept digits with an optional period or comma decimal separator, up to the currency precision. Trim whitespace and reject malformed text, literal blanks, grouping separators, signs and excess precision. The UI sends null only for deliberate clearing. On a real currency change, prompt users with an existing budget to clear it or re-enter it in the new currency. Require an explicit choice server-side and store currency and budget in the same group update.

**Read and calculation.** Add `monthlyBudget: { month: string, budgetMinor: number | null, spendingMinor: number, currency: Currency } | null` to `groups.stats.overview`. The server derives `YYYY-MM` from its UTC clock and feeds the already fetched expenses to `getMonthlyCategorySpending` with both bounds in that month. Read the bucket's `expenseAmount` or zero. Use `expenseDate` across the full month, including already recorded future-dated expenses in that month. Count materialized installments and converted `Expense.amount` in group minor units. Exclude reimbursements and income, and leave other Stats calculations intact.

```text
Group Settings                         Stats · Monthly budget · December 2026
Monthly budget (USD) [ 200.00 ]        $240.00 spent / $200.00 budget
[Clear budget] [Save changes]          Over budget by $40.00
                                       [Edit budget]   Stats range controls below
```

**Interaction and refresh.** Reuse localized shadcn/ui inputs, field messages, cards and skeletons. Disable duplicate saves while pending, retain input and show actionable messages on errors, and confirm a successful save. Show an unset card with current spending and an Edit budget link. A query failure shows an error and retry, and a missing group or initial load never appears as zero spending. Once loaded, show zero for an empty month and use strict `>` for warnings. Existing group and expense invalidations refresh Stats. Recheck at UTC rollover while mounted and on visibility/focus if a suspended tab crosses the boundary.

**Verification and demo.** Test the actual update procedure with mocked writes, UTC month boundaries with the spending fixtures, and UI status and failure states with Jest. Later, an idempotent `seed:demo` will create `final-demo`, three participants, $240 of current-month expenses and a $200 budget. The demo can increase the budget above $240 to show the under-budget state. See the [proposed sequence diagram](../../design/final/sequence.puml).

## 5. Test results

| Requirement ID | Verification method | Result |
| --- | --- | --- |
| 1 — Configure, update and clear | Jest verified draft omission and explicit clearing. Isolated PostgreSQL verified persistence through separate reads. The user confirmed configure, update, clear and refresh in the browser. | Pass |
| 2 — Reject invalid input | Jest exercised server rejection before writes. Isolated PostgreSQL verified excess precision did not change budget or activity. The user confirmed negative, zero, excess precision and blank rejection in the browser. | Pass |
| 3 — Show current-month spending | Jest verified UTC boundaries, zero spending and range independence. Isolated PostgreSQL confirmed range-independent updated spending. The user confirmed month totals and date range independence in the browser. | Pass |
| 4 — Show budget status | Jest verified under, equal and strict excess. The user confirmed all three statuses and added an expense while over budget. Isolated PostgreSQL independently verified expense creation while over budget. | Pass |
| Nonfunctional requirement | Overview loader-count test and client request-path review verified reuse of the existing query. Jest verified textual warnings and passed 640 executions. TypeScript passed. | Pass |

See the [Phase 3C verification report](PHASE3C_VERIFICATION_REPORT.md) for named tests, evidence boundaries and the earlier runtime incident.
