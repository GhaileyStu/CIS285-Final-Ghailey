# CIS 285 Final Project — Phase 2B Feature Plan Review

## Repository and branch verification

The Codespaces checkout is `/workspaces/CIS285-Final-Ghailey` on `feature/ghailey-final`. HEAD is `42e360f` (Phase 1 approved), one commit ahead of locally recorded `origin/feature/ghailey-final` at `5e3ba1a`. The remote is configured as `https://github.com/GhaileyStu/CIS285-Final-Ghailey`. The only committed change from the starter commit is the Phase 1 report. The starting working tree matched the end of Phase 2A and contained five untracked documentation files. There were no tracked changes. The upstream comparison uses local refs.

## Source inspected and reuse

| Area | Confirmed paths and findings |
| --- | --- |
| Group settings | `src/app/groups/create/create-group.tsx` and `src/app/groups/[groupId]/edit/edit-group.tsx` mount `src/components/group-form.tsx`. Edit gets details, calls update, then invalidates `groups`. The Create and Edit forms share `groupFormSchema` in `src/lib/schemas.ts`. |
| Group backend | `src/trpc/routers/groups/index.ts`, `src/trpc/routers/groups/create.procedure.ts`, `src/trpc/routers/groups/get.procedure.ts`, `src/trpc/routers/groups/getDetails.procedure.ts`, `src/trpc/routers/groups/update.procedure.ts`, and `src/lib/api.ts`. `getGroup` includes participants and all group scalars. The detail query already exposes that result. `updateGroup` checks existence, writes activity, then calls `prisma.group.update` with nested participant changes. |
| Stats | `src/app/groups/[groupId]/stats/page.tsx`, `src/app/groups/[groupId]/stats/page.client.tsx`, `src/app/groups/[groupId]/stats/monthly-spending.tsx`, `src/app/groups/[groupId]/stats/stats-range.ts`, `src/app/groups/[groupId]/stats/stats-range.test.ts`, `src/trpc/routers/groups/stats/index.ts`, `src/trpc/routers/groups/stats/overview.procedure.ts`, and `src/trpc/routers/groups/stats/month-expenses.procedure.ts`. The overview loads group and a single expense list, then gets recurring data. It filters the expense list for normal Stats sections. The month drilldown also applies the selected range. |
| Money and date behavior | `src/lib/monthly-spending.ts`, `src/lib/monthly-spending.test.ts`, `src/lib/totals.ts`, `src/lib/currency.ts`, `src/lib/currency-conversion.ts`, `src/lib/utils.ts`, and `src/app/groups/[groupId]/expenses/expense-form.tsx`. Reuse the monthly chart's positive spending bucket, group currency precision, and formatting. The existing amount converter rounds, so validate precision before using it. |
| Cache | `src/trpc/query-client.ts`, `src/app/groups/[groupId]/expenses/create-expense-form.tsx`, `src/app/groups/[groupId]/expenses/edit-expense-form.tsx`, and the group edit wrapper. Group updates invalidate the router namespace. Expense create, update and delete already invalidate `groups.stats`. The default stale time is 30 seconds. |
| UI and translations | `src/components/ui/form.tsx`, `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/components/ui/card.tsx`, `src/components/ui/skeleton.tsx`, `src/components/ui/alert.tsx`, `messages/en-US.json`, and `src/i18n/request.ts`. Reuse shadcn/ui and next-intl. English default keys are merged into other locales. |
| Migrations and demo | `prisma/schema.prisma`, `prisma/migrations/20250405152338_add_group_currency_code/migration.sql`, `prisma/migrations/20240108194443_add_categories/migration.sql`, `package.json`, and `.devcontainer/post-create.sh`. The code already has Prisma, tsx, category fixtures in SQL and a conditional demo invocation after npm installation. |
| Verification patterns | `jest.config.ts`, `src/lib/api.test.ts`, `src/lib/schemas.test.ts`, `src/lib/monthly-spending.test.ts`, `src/lib/currency-conversion.test.ts`, and `src/components/ui/form.test.tsx`. Existing examples cover mocked Prisma, date fixtures and React Testing Library. Jest already runs in Los Angeles and Auckland timezones. |

## Proposed requirements

[Feature plan Sections 2–4](feature-plan.md) specify one group budget that can be configured, replaced or cleared. Invalid data is rejected server-side before activity or group writes. A budget survives refresh and Stats compares it against current UTC calendar-month positive spending. The interface distinguishes unset, under, exactly at and over budget, with a textual warning only when over. Expense creation stays available. The budget summary adds zero HTTP requests or database reads to each overview fetch and preserves the baseline suite and type check.

## Database and backend contracts

Add `monthlyBudgetMinor Int?` to `Group` through the proposed `prisma/migrations/<timestamp>_add_monthly_group_budget/migration.sql`, with a timestamp after the latest existing migration. The SQL adds one nullable integer column. Existing and ordinary new groups start unset, with no backfill, default value, index, relationship, or separate table. Regenerate Prisma client during implementation. The existing group reads automatically return the new scalar.

Keep the existing `groups.update` mutation with `groupId`, `groupFormValues`, and optional `participantId`; add optional top-level `monthlyBudget: string | null`. An omitted field preserves the budget when currency is unchanged. Accept string or null only. The existing procedure has no explicit return payload and keeps that contract. `GroupForm` keeps the draft and clear state separately from the shared creation schema, with shared parsing available to client and server. The create procedure and form flow continue to create unset groups. Use the proposed validator before any write. Pass the normalized integer or null to the group row update together with the currency and other settings. Follow the existing separate activity write order. Only the budget and currency are saved in the same Prisma group write.

Use the target currency from validated group form data and the current stored budget and currency from the existing read. If the currency identity changes and the budget is configured, reject an omitted budget with an actionable error. Require a deliberate clear or a freshly entered amount in the target currency. Compare supported currency codes for recognized currencies and the symbol for custom currencies; treat null and empty codes as the same custom representation. Confirm the budget and stored currency snapshot when writing after a read, using a conditional row update and treating a conflict as a refresh-and-retry error. This avoids leaving a concurrently configured budget attached to a newly selected currency. The pre-existing activity-write ordering can still leave an activity row on a later persistence failure or conflict. Changing the audit design is outside this feature.

Add `monthlyBudget: { month: string, budgetMinor: number | null, spendingMinor: number, currency: Currency } | null` to the existing overview. Top-level null means the group was absent. The inner nullable amount means unset. Reuse the group returned by the overview to format its budget and spending using the same currency snapshot. The standard group retrieval and details responses otherwise need only the new scalar, and the other stats procedures keep their contracts.

## Validation and currency decisions

- Trim the input and accept digits with at most one decimal separator, either a period or comma. Require digits before the separator and at least one after it if present. Reject both separators in one value, grouping, signs, scientific notation, non-numeric strings, and blank strings. In the form, untouched means omit and an explicit clear sends null.
- Limit decimal digits to the precision resolved by `getCurrencyFromGroup`, including zero-digit currencies such as JPY and two-digit custom currencies. Validate precision before using `amountAsMinorUnits`, which rounds by design. With valid precision, check the result is a safe integer from 1 through 1,000,000,000 minor units. The cap matches the incoming expense mutation's upper bound in minor units and sits below PostgreSQL's 2,147,483,647 signed-integer limit. Reject zero, negatives, overflow and excess precision without saving.
- Format with `formatCurrency` and prefill the editor with `formatAmountAsDecimal`. Preserve the entry if the server rejects it. The group update code currently assigns currency fields and edits participants. It contains no rewrite of stored expense amounts. Preserve those semantics, even though group settings copy references minor-unit differences. Clear or re-enter a budget on currency identity changes to avoid inadvertent reinterpretation, with no foreign exchange conversion of budgets.

## Current-month calculation

Derive `YYYY-MM` once from the server's UTC clock for the response. Budget inclusion follows the full UTC calendar month, from the first day through its last day or equivalently before the first day of the following month. Use date-only `expenseDate`, including already entered future-dated expenses within that month. `createdAt` has no role in inclusion. Pass the overview's unfiltered group expenses to `getMonthlyCategorySpending` with `from` and `to` both naming dates within that month. Those options bound month buckets. Read the exact key's `expenseAmount`, defaulting to zero when no bucket is returned.

The helper filters reimbursements and separates positive expense amounts from negative income. The budget tracks gross positive spending, consistent with the monthly category chart's positive series. The Stats totals and trend can use different signed totals. A repayment contributes zero. Converted expenses contribute their stored group-currency `amount` only, and original amount and rate stay informational for budgeting. `getGroupExpenses` materializes due recurrence before returning rows, so each stored occurrence contributes once by its own date. The active-subscription summary is separate and should supply neither forecasts nor totals to the budget.

`stats-range.ts` uses browser-local dates and its This month preset ends at local today. Earlier or narrower selections can also hide part of a month in the chart. The budget card labels its own UTC month, sits before the range selector and uses the unfiltered list. Return the server month key and render the label without converting midnight UTC into the previous local month. When crossing UTC month rollover, invalidate the overview while mounted and recheck on focus or visibility. A stale previous-month response should show a refreshing state until the new month loads. No polling or second data endpoint is needed.

## UI and query flow

Show the budget editor in existing group Settings. Use a labeled optional decimal input, help text, field error messages, an explicit Clear budget control, and existing save UI. On currency change with a budget, prompt for clear or new value and avoid reusing the previous amount in the new currency. While saving, disable duplicate submissions. Preserve input on errors and confirm saves. Use `GroupForm` and `Stats.MonthlyBudget` translation keys.

Place the budget card above Stats filters. Show the month, spending and formatted budget, or an unset message with an Edit budget link. For a loaded empty month, display zero. Show Under budget for spending below the budget, At budget for equality, and Over budget with warning text, highlighting and the difference only for strict greater-than. Loading shows a skeleton; errors show a retry; missing groups do not show an apparent zero. Group edits retain existing group invalidation and expense mutations retain existing stats invalidation. See the [proposed sequence diagram](../../design/final/sequence.puml).

## Proposed automated tests and new paths

| Proposed colocated file | Cases |
| --- | --- |
| `src/lib/monthly-budget.test.ts` | Shared parser accepts valid USD, three-digit and JPY amounts and normalizes comma input. Reject zero, negatives, blanks, grouping, non-numeric strings, overflow and excess precision. The current-month helper uses a fixed instant across UTC month and year boundaries, excludes adjacent months and reimbursements, separates income, includes an in-month future entry, and returns zero for an empty month. Use the existing monthly-spending fixture pattern. |
| `src/trpc/routers/groups/update.procedure.test.ts` | Call the actual procedure via a tRPC caller with mocked Prisma, using the pattern in `src/lib/api.test.ts`. Assert invalid budget inputs reject before activity and group persistence. Check exact minor units, explicit null, omission, and currency-change rejection without a choice. Cover a stale currency/budget snapshot conflict before any group update can take effect. No network or database required. |
| `src/trpc/routers/groups/stats/overview.procedure.test.ts` | Mock group and expense loaders, set the date, vary the range and assert identical budget comparisons while other stats remain filtered. Check converted stored amounts and a materialized recurring row. Verify the existing loaders are called once and unset differs from missing group. |
| `src/app/groups/[groupId]/stats/monthly-budget-card.test.tsx` | React Testing Library verifies loading, error/retry, unset, zero, below, exactly equal and over-budget warning text. Verify group-currency formatting and absence of a warning at equality. |

Other proposed files are `src/lib/monthly-budget.ts` for validation and the single-month calculation, `src/app/groups/[groupId]/stats/monthly-budget-card.tsx` for presentation, `scripts/seed-demo.ts`, and the timestamped migration. Existing Jest and jsdom suffice for the planned tests. Mocked tests do not verify PostgreSQL migration deployment or cross-reload persistence in a running browser. A later fresh Codespace or isolated disposable database should verify upgrade, seed startup, reload and saving an expense while over budget.

## Demo-seed design

Register `seed:demo` as a tsx script during implementation, using existing tooling. `.devcontainer/post-create.sh` runs the command when present after npm installation runs Prisma migration deployment and generation. Use the app's Prisma adapter and a transaction. When `final-demo` is absent, create the USD group, three deterministic participants, an equal split per expense and deterministic expense IDs. Use the migration-seeded category 0 for basic expense rows. Compute a single UTC calendar snapshot and store dates at UTC midnight. Put three current-month expenses totaling $240 on dates between the first day and today, allowing shared dates early in the month. Add a previous-month expense to show exclusion. Set the initial budget to 20,000 minor units.

If `final-demo` exists, exit without overwriting user edits or duplicating rows. Handle a concurrent unique-key conflict by checking whether the group now exists after rollback, with other failures surfaced and connections closed. This is a one-time fixture per database. Rerunning next month preserves the existing records, so the initial over-budget demonstration is guaranteed for a fresh Codespace. In the demonstration, change the budget to $300 to show Under budget and to $240 to show At budget.

## Critical design review and corrections

| Initial concern | Correction in the final design |
| --- | --- |
| Reusing selected-range chart output can show a partial or previous month. | Derive a bounded month from the unfiltered overview expenses while preserving the rest of the selected-range response. |
| Spending could accidentally use net income, reimbursements or projected recurring amounts. | Use the positive monthly category bucket for actual expense rows and document the difference from net totals. |
| Expense normalization silently rounds or truncates excess decimals. | Submit decimal text and reject excess precision on the server before converting to integer minor units. |
| An empty form value, absent key or currency change could clear or reinterpret a saved budget. | Use omission, explicit null and positive decimal text with distinct meanings. Require a fresh currency-change choice when relevant and condition the group write on the observed state. |
| The budget might be mistaken for an enforcement rule, or equality for exceeding. | Use strict greater-than and presentation-only warnings. Expense mutation contracts stay unchanged. |
| The cache can survive a UTC month boundary and mislabel amounts. | Return the server month key and recheck at rollover and on resume. |
| A seed rerun could duplicate expenses, reset edits or create partial data. | Use deterministic identifiers, a transactional first run and a no-op for an existing demo group. |
| A new endpoint, model or financial aggregation would add unnecessary complexity. | Extend the existing update and overview and reuse the Group row and monthly spending helper. |
| Nullable migration and generated type changes could affect existing groups and older clients. | Use an additive nullable integer, regenerate the client, keep update input optional, and test legacy omissions and unset old rows. |

## Assignment coverage and limitations

The feature plan preserves approved Section 1 and adds affected paths, four functional acceptance criteria, measurable nonfunctional criteria, exclusions, a wireframe, backend and UI design, and testing and demo plans. The proposed sequence covers reading, saving, invalid input and refresh. Phase 2A's report now records the user's browser-based visual verification. This phase statically checked the proposed PlantUML sequence; local rendering was outside the verification performed. The existing expense-route 404 cause remains unknown.

Review approval includes two product choices. A full UTC calendar month matches the monthly chart’s date buckets, while a browser-local month-to-date view would match the date selector and vary by viewer timezone. Gross positive spending matches the monthly category chart, while net spending would allow income to offset budget usage. The plan proposes the full UTC month and gross positive spending. For a currency change, the proposed clear-or-re-enter choice avoids both automatic conversion and silent relabeling. No source ambiguity blocks this design, and no implementation work was started.

## Files and working tree

| Path | Phase 2B change |
| --- | --- |
| `docs/final/feature-plan.md` | Appended Sections 2–4 after the approved existing-system section. |
| `design/final/sequence.puml` | Created the proposed feature sequence. |
| `docs/final/PHASE2A_ARCHITECTURE_REVIEW.md` | Appended the user's rendering verification. |
| `docs/final/PHASE2B_FEATURE_PLAN_REVIEW.md` | Created this review. |
| `AI_LOG.md` | Appended prompt, results, critical findings and deliverable locations. |

The branch remains one commit ahead of the local upstream. Seven untracked files are present, including the two earlier existing-system diagrams. There are no tracked modifications. The only difference between the starter and HEAD is the committed Phase 1 report. `git diff --check` and separate checks of the untracked deliverables passed.

## Recommended implementation order

1. Review the feature plan and sequence, approve Phase 2B, and commit the approved plan before beginning implementation.
2. Add the nullable migration and regenerate Prisma, then implement and test validation and group updates.
3. Extend Stats overview with the bounded monthly calculation, then wire the settings editor and Stats card with localized copy and refresh behavior.
4. Add the demo seed, verify an isolated fresh Codespace and rerun the baseline and new automated checks.
