# CIS 285 Final Project — Phase 3B Frontend Integration Report

## Repository and baseline

The GitHub Codespaces checkout is `/workspaces/CIS285-Final-Ghailey` on `feature/ghailey-final`. HEAD is `0d8115f` and the locally recorded `origin/feature/ghailey-final` is `5e3ba1a`, three commits behind local HEAD. The approved plan is committed in `9cf3da2`. The starting working tree matched the Phase 3A report, with six tracked modifications and six untracked paths. The approved migration, schema, validator, procedures, backend tests, report and other prior artifacts were preserved. The AI log was appended.

Preflight confirmed 29 migrations and an up-to-date schema. The running application's readiness endpoint returned HTTP 200. Baseline Jest passed 48 suites and 608 test executions in 11.078 seconds. The baseline TypeScript check exited 0. No source or migration blocker was found.

## Group Settings editor

The existing group edit form now includes a labeled decimal input and an explicit Clear budget button. Ordinary group creation uses the same existing form without the editor. The editor displays the recognized currency code or custom currency symbol and precision. It prefills a configured budget using `formatAmountAsDecimal` and reuses the approved parser for browser validation. Its import graph uses the browser-safe Prisma exports for types and enums and does not load the database client.

| Draft state | Save request |
| --- | --- |
| Untouched | The edit wrapper omits the top-level `monthlyBudget` property. |
| Deliberate clear | Clear budget empties the editor as a draft action and shows a status message. Save sends `null`. |
| Amount entered | The entered decimal text is validated with the target currency precision and passed to `groups.update`. |
| Input erased by typing | A blank draft is invalid. The stored budget remains configured. |

The Save button uses the existing pending state, with an additional in-flight guard for repeated submissions. Invalid drafts and failed requests leave the draft and other settings in place. Errors distinguish field validation, server validation, concurrency conflicts, and general save failures. Success uses an announced inline confirmation after the existing mutation and cache invalidation. If group details fail to load, the edit route presents an error in place of the creation-form fallback.

Currency identity follows the backend's recognized code or custom symbol rules. When switching to a new identity with a saved budget, the old amount is withheld and the editor requires a replacement or explicit clear. Drafts are kept by currency identity within the edit session. Returning to the stored currency shows its saved amount or any draft already made there. A draft for another currency is never sent with the original currency. After a successful save, drafts are cleared and the refreshed group supplies the saved amount.

## Stats card and refresh

The card sits above the date range selector and uses only the `monthlyBudget` snapshot in the existing overview response. The amount format uses the snapshot currency and active locale. The month label uses the server's month key and an explicit UTC formatter so the first day cannot shift into the previous month in a west-of-UTC locale.

| State | Display |
| --- | --- |
| Initial load | Labeled skeleton while the overview is pending. |
| Missing group | A distinct missing-group message without amounts. |
| Overview error | Localized error and a Retry button that refetches the overview. |
| Previous-month snapshot at rollover | Refreshing state until the current snapshot arrives. |
| Unset budget | Current spending, unset message and Edit budget link. |
| Zero spending | Formatted zero after the query succeeds. |
| Under, at, or over budget | Localized status. Only strict excess displays a destructive alert with the formatted difference. |

Budget saves retain the group mutation's broad `groups` invalidation. Existing expense mutations already invalidate Stats queries. The card adds no query or database read to an overview load. At UTC rollover it refreshes the existing overview and rechecks on focus or visibility when a suspended tab returns. The timer uses the browser-safe maximum delay, is cleaned up on unmount, and deduplicates requests for a stale month. The page passes `cancelRefetch: false` so the rollover check does not restart an overview request already in flight. The Stats filter continues to affect the existing report sections, while the card uses the independent budget snapshot.

## Localization and accessibility

New English keys live in `GroupForm.MonthlyBudget` and `Stats.MonthlyBudget`. The existing locale merge supplies English fallback for locales without these keys, and currency and month formatting still use the active locale. The input has an explicit label, decimal keyboard hint, description, invalid state and associated error text. Save and clear messages use status semantics, and warning and error text remains meaningful without color. Settings and retry controls are keyboard accessible.

## Automated verification

| Check | Result | Exit |
| --- | --- | ---: |
| Focused Jest run | 4 suites and 28 executions passed in 4.687 seconds | 0 |
| `npm test` | 52 suites and 636 executions passed, 0 failures, 9.339 seconds | 0 |
| `npm run check-types` | Passed without diagnostics | 0 |
| `npm run lint` | Passed with the same 21 pre-existing warnings | 0 |
| `npm run check-formatting` | All matched files passed | 0 |
| Prettier on `messages/en-US.json` | Already formatted | 0 |
| `npx prisma validate` | Schema valid | 0 |
| `npx prisma migrate status` | 29 migrations, database up to date | 0 |
| `git diff --check` | Passed | 0 |

Fourteen new cases execute in both Los Angeles and Auckland, adding 28 executions to the 608 Phase 3A baseline. Form tests cover creation isolation, saved display and omission, blank versus explicit clear, currency choice and return, validation, pending save protection, and draft retention after a rejected request. Card tests cover under, equal, over, zero, unset, snapshot currency, link, loading, missing group, retry, UTC year rollover, focus deduplication and tab visibility.

## Critical review and implementation decisions

- The first focused run expected the participant's database-only `groupId` in validated form output. The existing Zod schema returns `id` and `name`. The test now asserts the actual contract. Production participant behavior was left intact.
- The editor keeps its monetary draft separate from the shared group creation schema, and the edit wrapper omits the mutation field entirely for an untouched budget. A client-side precheck rejects an ambiguous currency change and the server remains authoritative.
- Rollover uses the browser UTC clock to notice a stale snapshot and the server's month for the actual displayed totals. A materially incorrect browser clock can cause the card to request an update prematurely. No polling or separate endpoint was introduced.
- Existing lint warnings remain, including the existing React Hook Form warning at the moved currency field. No additional warnings were introduced.
- This phase used React Testing Library and read-only readiness and migration checks. Interactive browser saves and live concurrent mutation tests remain unverified against PostgreSQL. No application data was modified during verification. The original expense-route 404 remains outside this phase.

## Files and working tree

| Phase 3B path | Change |
| --- | --- |
| `src/components/group-form.tsx` | Budget editor, draft and save feedback |
| `src/app/groups/[groupId]/edit/edit-group.tsx` | Optional mutation field and group-load error |
| `src/app/groups/[groupId]/stats/page.client.tsx` | Integrates card and reuses overview refetch |
| `src/app/groups/[groupId]/stats/monthly-budget-card.tsx` | New card and rollover handling |
| `messages/en-US.json` | English fallback strings |
| `src/components/group-form.test.tsx` | New form tests |
| `src/app/groups/[groupId]/stats/monthly-budget-card.test.tsx` | New card tests |
| `docs/final/PHASE3B_IMPLEMENTATION_REPORT.md` | New report |
| `AI_LOG.md` | Appended prompt, debugging and results |

The branch and HEAD are unchanged. Git lists ten modified tracked paths and ten untracked paths, including the preserved Phase 3A work. The index is unchanged. No commit, push, database reset, schema change or demo-seed implementation occurred in Phase 3B.

## Manual browser testing

Use a disposable group in the forwarded Codespaces application for these checks.

1. Create an ordinary group and verify that creation has no budget field. In that group's Stats, expect an unset message, zero spending and an **Edit budget** link above the period controls.
2. Open **Edit budget**, enter a positive amount such as USD 100.00 and save. Expect a confirmation. Reload Settings and Stats and verify that the amount persists.
3. Blank the input by typing and save. Expect a validation message and the stored amount to remain. Then click **Clear budget** and Save. Reload Stats and expect the unset message.
4. Reconfigure a budget and change the group currency. Expect a blank target-currency draft and a prompt to clear or re-enter the budget. Return to the original currency before saving and expect the old value. Switch again, enter an amount valid for the target precision, and verify it saves only with the deliberate choice.
5. In a USD test group with a USD 100.00 budget, enter current UTC month expenses totaling USD 75.00, then add USD 25.00, then USD 5.00. Expect Under budget, At budget, and Over budget by USD 5.00. Add a further expense while over budget and verify it saves normally.
6. Switch Stats to a custom range excluding those expenses. Expect the budget card to stay on the same UTC month with the same comparison, while the normal Stats sections follow the range. If devtools throttling is available, retry after a failed overview and confirm the budget recovers.
7. On a narrow display, tab to the amount, clear, save and Stats link. Verify all states remain legible and that over-budget text can be understood without color.

## Recommended Phase 3C verification

Run the manual scenarios in a disposable group or approved isolated environment. Verify actual persistence across reload, adding expenses while over budget, currency change and conflict behavior across sessions, and viewport and keyboard behavior. Once authorized for demonstration work, verify a fresh Codespace and the proposed demo seed separately.
