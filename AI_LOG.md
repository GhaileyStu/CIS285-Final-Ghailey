# AI Log

## Phase 1 environment and repository review — 2026-12-02

### Complete prompt

```text
# CIS 285 Final Project — Phase 1 Environment and Repository Review

## Project context

Repository: CIS285-Final-Ghailey

Expected branch: feature/ghailey-final

Environment: GitHub Codespaces

Course: CIS 285 Software Engineering Tools, University of Michigan–Dearborn

This final project uses the professor-provided Spliit starter template. The objective is to design and implement exactly one approved feature while preserving the existing application functionality.

This phase authorizes repository inspection and documentation only.

## Previously verified results

- Next.js 16.3.8 development server starts successfully.
- Initial HTTP 502 startup issue was resolved.
- An HTTP 404 initially prevented opening the expense creation page. The page now loads following troubleshooting, but the exact successful intervention and root cause have not been confirmed.
- PostgreSQL connection works.
- All 28 existing Prisma migrations are applied.
- Group creation works.
- A group containing John, Jane, and Jack was created.
- Dinner (Test 1), totaling $60.00, was successfully created and split equally among all three participants.
- John paid $60.00 and has a net positive balance of $40.00.
- Baseline Jest results: 42 of 42 test suites passed, 510 of 510 tests passed, execution time 9.568 seconds.
- npm run check-types produced no reported TypeScript errors.

Distinguish these user-reported observations from independently verified findings.

## Inspection tasks

1. Verify the repository, current branch, remote, and working tree.
2. Inspect the existing repository structure.
3. Identify the installed Node.js, npm, Next.js, React, TypeScript, Prisma, tRPC, and Jest versions.
4. Inspect package.json and identify available development, testing, build, and database commands.
5. Identify the main application layers, including:
   - Browser and user interface
   - Next.js pages and components
   - tRPC routers and procedures
   - Shared business logic
   - Prisma
   - PostgreSQL
6. Inspect the Prisma schema and list all existing models, enums, and major relationships.
7. Identify the existing expense creation workflow and relevant source files.
8. Inspect the Codespaces configuration without modifying it.
9. Run npm test and npm run check-types and record the actual results and exit codes.
10. Identify any existing problems, limitations, or risks relevant to the final project.
11. Identify the files that should be inspected during the upcoming architecture and data model diagram phase.

## Restrictions

- Do not implement any feature.
- Do not select the final project feature.
- Do not create architecture or sequence diagrams yet.
- Do not modify application source code.
- Do not modify .devcontainer/.
- Do not modify the Prisma schema or existing migrations.
- Do not reset, seed, or modify the database.
- Do not change dependencies or configuration.
- Do not stop the running development server.
- Do not create additional branches.
- Do not commit or push.
- Do not expose credentials or environment secrets.
- Preserve all existing files.

## Required deliverables

Save a detailed, reviewable report to:

docs/final/PHASE1_ENVIRONMENT_REVIEW.md

Include:

- Repository and branch verification
- Environment and dependency versions
- Existing architecture overview
- Database model inventory
- Expense creation workflow overview
- Baseline test results
- Setup troubleshooting history
- Confirmed findings and remaining uncertainties
- Recommended preparation for the next phase
- List of files created or modified

Create or append to AI_LOG.md with the complete prompt, summary of results, and saved report location.

Only these documentation changes are authorized.

In your final response, provide the saved report paths, test results, working tree status, and any blockers.

Stop and wait for approval before beginning the next phase.
```

### Results

- Verified the Codespaces checkout on `feature/ghailey-final` and its configured upstream. The starting working tree was clean.
- Recorded installed tool versions, npm commands, application layers, eight Prisma models, three enums, 28 migration files, and the expense creation workflow.
- `npm test` exited 0 with 42/42 suites and 510/510 tests passing in 13.053 seconds. The type-check script exited 0 with no diagnostics and wrote incremental metadata to a temporary directory.
- The local readiness endpoint returned HTTP 200 on retry, verifying a live PostgreSQL query. The migration ledger, demo records, and exact cause of the historical HTTP 404 remain unverified independently.
- Saved the review in [docs/final/PHASE1_ENVIRONMENT_REVIEW.md](docs/final/PHASE1_ENVIRONMENT_REVIEW.md). Phase 2 awaits approval.

## Phase 2A existing system architecture and data model — 2026-12-02

### Complete prompt

````text
# CIS 285 Final Project — Phase 2A Existing System Architecture and Data Model

## Authorization

Phase 1 has been reviewed and approved.

Proceed with Phase 2A only: documentation of the existing Spliit system, corresponding to Step 2 Part A of the CIS 285 final project assignment.

Repository: CIS285-Final-Ghailey

Expected branch: feature/ghailey-final

Environment: GitHub Codespaces

Read the existing Phase 1 environment review and AI_LOG.md before beginning.

## Objective

Produce accurate, source-grounded PlantUML diagrams and written explanations of the existing application before any new feature is selected, designed, or implemented.

## Task 1 — Verify the starting state

- Confirm the repository, current branch, upstream, and working tree.
- Preserve all existing Phase 1 documentation.
- Confirm that no application source changes have occurred.
- Inspect actual source files rather than relying exclusively on the Phase 1 summary.

## Task 2 — Existing architecture component diagram

Create:

design/final/architecture.puml

Use valid PlantUML component diagram syntax.

Include at minimum:

- User and web browser.
- Next.js application boundary.
- Next.js pages and layouts under src/app/.
- React UI components under src/components/ and relevant colocated components.
- tRPC browser client and query integration.
- Next.js tRPC API route handler.
- tRPC routers and procedures under src/trpc/routers/.
- Shared validation and business logic under src/lib/.
- Prisma client and PostgreSQL adapter.
- PostgreSQL database.

Use labeled directional arrows to show actual communication and dependency relationships.

Distinguish browser-side execution from server-side execution where appropriate.

Inspect the relevant source files to establish the real request path.

Do not imply that browser components access PostgreSQL directly.

Keep the diagram readable and appropriate for a university software engineering submission. Avoid unnecessary infrastructure details that obscure the primary architecture.

## Task 3 — Existing database class diagram

Create:

design/final/data-model.puml

Use valid PlantUML class diagram syntax.

Inspect prisma/schema.prisma directly and include all eight existing models:

- Group
- Participant
- Expense
- ExpensePaidFor
- Category
- ExpenseDocument
- RecurringExpenseLink
- Activity

Include all declared model fields and their actual Prisma types.

Represent optional fields, identifiers, foreign keys, unique constraints, and composite primary keys accurately.

Include the three existing enums and their complete members:

- SplitMode
- RecurrenceRule
- ActivityType

Show actual Prisma relationships with correct multiplicities, including one-to-many, optional relationships, and the expense-to-participant join model.

Distinguish payer relationships from beneficiary relationships.

Do not invent relationships based solely on scalar ID field names.

Specifically verify whether RecurringExpenseLink.groupId and Activity.participantId and expenseId are scalar references rather than declared Prisma relations.

Include meaningful cascade behavior where it can be shown without making the diagram unreadable.

Do not invent new fields, models, enums, or relationships.

## Task 4 — Existing system written explanation

Create or update:

docs/final/feature-plan.md

Use the heading:

# Feature plan

Create Section 1:

## 1. Existing system

Include:

- Relative links to the architecture and data model PlantUML files.
- A concise paragraph explaining the architecture diagram.
- A concise paragraph explaining the data model diagram.
- A source-grounded trace of the existing Add expense request.

The expense request trace must explain:

1. Where the user opens the expense creation form.
2. How the Next.js page resolves the group ID.
3. How the client fetches group and category data.
4. How the expense form validates input.
5. How the tRPC mutation reaches the server procedure.
6. How server-side validation and business logic are performed.
7. How Prisma persists the expense and related records to PostgreSQL.
8. How the successful response updates the user interface.

Reference actual source file paths and relevant function names.

Distinguish client-side validation from server-side validation.

Verify the actual write order and transaction boundaries. Do not claim that operations are atomic unless the source confirms it.

Keep Section 1 concise enough that the completed feature plan can fit the assignment's approximately 2–3 page target.

Do not complete feature-specific Sections 2–4 yet.

## Task 5 — Diagram verification

- Check both PlantUML files for syntax and consistency.
- If an existing PlantUML rendering or validation tool is available, use it to verify both diagrams.
- Do not install dependencies or modify the Codespaces configuration to obtain a renderer.
- If rendering cannot be performed, explicitly report that limitation and provide instructions for manual preview.
- Compare every database field, enum member, relationship, and multiplicity against the actual Prisma schema.
- Verify all referenced source paths.
- Check that the diagrams describe the existing application only.
- Run git diff --check.
- Inspect git status and confirm that no unauthorized files changed.

## Restrictions

- Do not select or implement the final project feature.
- Do not create the feature sequence diagram yet.
- Do not modify application source code.
- Do not modify package.json or dependencies.
- Do not modify .devcontainer/.
- Do not modify the Prisma schema.
- Do not modify existing migrations or create new migrations.
- Do not reset, seed, or modify the database.
- Do not change environment variables.
- Do not fix unrelated existing defects.
- Do not stop the running development server.
- Do not create branches, commit, or push.
- Do not expose credentials or secrets.
- Preserve all existing files and documentation.

## Required review report

Save detailed findings and verification results to:

docs/final/PHASE2A_ARCHITECTURE_REVIEW.md

Include:

1. Starting repository and branch status.
2. Source files inspected.
3. Architecture diagram design and rationale.
4. Data model diagram design and rationale.
5. Model and enum completeness verification.
6. Relationship and multiplicity verification.
7. Expense request trace verification.
8. PlantUML syntax and rendering results.
9. Assignment requirement coverage.
10. Remaining uncertainties or limitations.
11. All files created or modified.
12. Final working tree status.
13. Recommended next action.

Append the complete prompt, summary of results, and deliverable locations to AI_LOG.md without overwriting the Phase 1 entry.

Only the following files may be created or modified:

- design/final/architecture.puml
- design/final/data-model.puml
- docs/final/feature-plan.md
- docs/final/PHASE2A_ARCHITECTURE_REVIEW.md
- AI_LOG.md

In your final response, provide the deliverable paths, verification results, any blockers, and confirmation that no application source changes were made.

Stop and wait for review and approval before proceeding to Phase 2B.
````

### Results

- Verified the Codespaces checkout at `5e3ba1a` on `feature/ghailey-final`, aligned with its locally recorded upstream. Preserved the Phase 1 report and log entry.
- Documented the existing browser-to-server path in [architecture.puml](design/final/architecture.puml) and all eight Prisma models and three enums in [data-model.puml](design/final/data-model.puml).
- Traced Add expense in [Feature plan, Section 1](docs/final/feature-plan.md), including the activity insert before the separate expense and nested-record write.
- Recorded verification and manual preview instructions in the [Phase 2A review](docs/final/PHASE2A_ARCHITECTURE_REVIEW.md). The installed PlantUML extension includes a JAR, but the Codespace has no Java runtime for local rendering.
- This phase changed documentation only. Phase 2B awaits approval.

## Phase 2B feature selection and design — 2026-12-02

### Complete prompt

```text
# CIS 285 Final Project — Phase 2B Feature Selection and Design

## Authorization

Phase 1 and Phase 2A have been reviewed and approved.

The user has selected F3 — Monthly Group Budget as the single feature for the CIS 285 final project.

Proceed with Phase 2B design and documentation only. Implementation is not authorized.

Repository: CIS285-Final-Ghailey

Expected branch: feature/ghailey-final

Environment: GitHub Codespaces

## Existing project status

- Baseline Jest results: 42/42 suites and 510/510 tests passed.
- TypeScript verification passed.
- PostgreSQL and Prisma are configured.
- Existing group creation, expense creation, and balance calculations were manually verified.
- Existing architecture and data model diagrams have been completed.
- The user successfully rendered both PlantUML diagrams using a browser-based renderer and confirmed that both looked correct.
- Java and Graphviz installation was unnecessary.
- The historical expense creation HTTP 404 root cause remains unconfirmed.
- No new feature implementation has been authorized.

Read the existing Phase 1 report, Phase 2A report, feature plan, architecture diagrams, and AI_LOG.md before beginning.

## Selected feature

F3 — Monthly Group Budget.

Allow a group to configure one monthly budget amount. On the Stats page, display current-month spending against the configured budget and visually highlight when spending exceeds the budget.

Implementing this feature must not prevent users from creating expenses when their budget is exceeded.

## Task 1 — Verify repository state

- Confirm repository, branch, upstream, current HEAD, and working tree.
- Preserve all existing documentation.
- Identify any changes since Phase 2A.
- Confirm whether application source files remain unchanged from the original starter template.
- Do not undo existing user-created commits.

## Task 2 — Inspect the existing implementation

Inspect the actual repository source to identify the relevant implementation paths for:

- Group creation and editing.
- Group retrieval and update procedures.
- Group validation schemas.
- Existing Stats page and its components.
- Existing statistics tRPC procedures.
- Monthly spending calculations.
- Date range and month-boundary calculations.
- Currency formatting and conversion.
- Expense amounts and integer minor-unit representation.
- Reimbursements and their treatment in spending totals.
- Recurring expenses and their treatment in spending totals.
- Existing query invalidation behavior.
- Existing shadcn/ui components.
- Existing translation conventions.
- Prisma Group model and migration conventions.
- Relevant Jest tests and test utilities.
- Existing Codespaces demo-seed integration.

Pay particular attention to:

- src/lib/monthly-spending.ts
- src/lib/monthly-spending.test.ts
- src/lib/schemas.ts
- src/lib/api.ts
- src/lib/currency.ts
- src/lib/currency-conversion.ts
- src/trpc/routers/groups/
- src/app/groups/[groupId]/stats/
- src/app/groups/[groupId]/stats/stats-range.test.ts
- prisma/schema.prisma
- messages/en-US.json
- package.json
- .devcontainer/post-create.sh

Verify that each proposed path exists. Correct any inaccurate path references in the design rather than assuming they exist.

Identify existing functionality that can be reused instead of duplicated.

## Task 3 — Resolve feature design decisions

Evaluate and document the following decisions before proposing implementation.

### Budget persistence

Prefer one nullable integer field on the existing Group model, representing the monthly budget in the same minor units used by existing expenses.

Determine:

- Exact proposed field name and type.
- Default behavior for existing groups.
- Whether a separate database model is unnecessary.
- How the budget persists across refreshes.
- Whether the existing group update procedure can safely support the budget or a dedicated procedure is more appropriate.

Propose a new additive migration named add_monthly_group_budget, subject to existing naming conventions.

Do not create or apply the migration during this phase.

### Budget validation

Determine the appropriate behavior for:

- Positive budget amounts.
- Zero.
- Negative amounts.
- Empty or missing values.
- Excess decimal precision.
- Non-numeric input.
- Values exceeding supported database or application limits.

Use existing money parsing and validation conventions wherever possible.

Prefer an explicit distinction between an unset budget and a configured positive budget.

Do not silently round invalid input unless that is consistent with existing application behavior and explicitly documented.

### Spending calculation

Inspect the existing monthly spending logic and determine:

- How the current calendar month is defined.
- Which timezone and date conventions are used.
- Whether expenseDate or createdAt determines inclusion.
- How reimbursements affect spending.
- How recurring expenses affect spending.
- How converted foreign-currency expenses affect spending.
- How expenses outside the current month are excluded.
- Whether existing Stats date-range controls could conflict with the current-month budget display.

The budget display must represent the current calendar month, even if other statistics support different date ranges.

Prefer reusing existing spending calculations rather than introducing a second incompatible calculation.

Do not modify existing financial calculation semantics without explicit approval.

### Currency behavior

Determine how the existing application handles group currency and currency changes.

Specify how the budget is displayed and interpreted in the group currency.

If changing a group's currency creates ambiguity for an existing budget, propose the simplest safe behavior consistent with existing application conventions.

### Budget status

Specify the expected behavior when:

- No budget is configured.
- Spending is below the budget.
- Spending exactly equals the budget.
- Spending exceeds the budget.
- Current-month spending is zero.

Exactly reaching the budget must not be incorrectly classified as exceeding it.

Do not block expense creation when the budget is exceeded.

## Task 4 — Complete the feature plan

Update:

docs/final/feature-plan.md

Preserve the approved Section 1 and complete the following sections.

### Section 2 — Existing code affected

List the actual existing files expected to be modified.

For each file, explain its existing responsibility and why the feature affects it.

Separately identify proposed new files.

Distinguish confirmed source paths from proposed new paths.

### Section 3 — Requirements

Write 3–5 functional requirements using Given/When/Then acceptance criteria.

Cover at minimum:

- Configuring and updating the monthly budget.
- Server-side rejection of invalid budget input.
- Persistence of the configured budget.
- Current-month spending comparison.
- Visual highlighting when spending exceeds the budget.

Include at least one measurable nonfunctional requirement.

Preserve existing functionality and the baseline automated tests.

Explicitly define out-of-scope functionality, including:

- Individual participant budgets.
- Category-specific budgets.
- Budget history.
- Email or push notifications.
- Automatic currency conversion of stored budgets unless required by existing behavior.
- Blocking expenses when over budget.
- Unrelated application improvements.

### Section 4 — Design

Include:

1. Proposed Prisma schema change and migration name.
2. Proposed tRPC procedure changes and input/output contracts.
3. Server-side validation rules.
4. Monthly spending calculation and date semantics.
5. Currency and minor-unit handling.
6. Proposed user interface and interaction flow.
7. Loading, empty, invalid-input, and error states.
8. Query invalidation and refresh behavior.
9. Proposed automated testing strategy.
10. Proposed demo-seed behavior.
11. Relative link to the feature sequence diagram.

Include a compact UI wireframe or text-based sketch showing the proposed budget control and Stats page display.

Keep the completed feature plan approximately 2–3 pages of equivalent written content. Place extended technical analysis in the separate review report.

Do not remove required existing-system explanations merely to reduce length.

## Task 5 — Feature sequence diagram

Create:

design/final/sequence.puml

Use valid PlantUML sequence diagram syntax.

Show the proposed feature interaction across:

- User.
- React UI.
- tRPC client.
- Server procedure.
- Business logic or validation.
- Prisma.
- PostgreSQL.

Illustrate:

- Loading the configured budget and current-month spending.
- Entering or updating a budget.
- Server-side validation.
- Rejection of invalid input without persistence.
- Successful persistence.
- Refreshing or invalidating relevant queries.
- Displaying updated spending and budget status.

Use appropriate alt or opt blocks.

Clearly identify this as a proposed feature design, not an existing implemented workflow.

Ensure the sequence diagram agrees with the proposed feature plan.

## Task 6 — Design automated tests

Propose at least three meaningful new Jest tests, following existing colocated test conventions.

Prefer coverage for:

- Valid budget input.
- Invalid budget input.
- Unset budget behavior.
- Current-month expense inclusion and exclusion.
- Spending below budget.
- Spending exactly equal to budget.
- Spending above budget.
- Currency and integer minor-unit handling where relevant.

Identify which tests can use existing mocks and test utilities.

Identify any tests that require additional infrastructure.

The test plan must include server-side validation rather than relying exclusively on client-side checks.

Do not create test files or implement tests yet.

## Task 7 — Demo-seed design

Design an idempotent seed:demo npm script for the later implementation phase.

The eventual demo must include:

- Group ID: final-demo.
- At least three participants.
- Several expenses dated relative to the current calendar month.
- A configured monthly budget.
- A clearly demonstrable budget comparison.

Prefer an initially over-budget demonstration, with the ability to update the budget and demonstrate both under-budget and over-budget states.

Inspect how the existing Codespaces post-create script conditionally invokes seed:demo.

Ensure the proposed seed can support a fresh Codespace without modifying .devcontainer/.

Do not create or execute a seed script during this phase.

## Task 8 — Record Phase 2A rendering verification

Append a short verification entry to:

docs/final/PHASE2A_ARCHITECTURE_REVIEW.md

Record that:

- The user rendered both existing-system PlantUML diagrams using a browser-based renderer.
- The user confirmed that both diagrams looked correct.
- This is user-confirmed visual verification, not an independently executed local rendering check.
- Java and Graphviz were not required for this verification.
- The PlantUML extension preview method was not used.

Preserve the original report and its earlier findings.

## Task 9 — Perform a critical design review

Review the proposed feature plan against the assignment and actual source.

Identify:

- Missing requirements.
- Inconsistent design decisions.
- Validation gaps.
- Currency-related risks.
- Date-boundary risks.
- Existing Stats page integration risks.
- Potential regressions.
- Migration compatibility risks.
- Demo-seed reliability.
- Unnecessary implementation complexity.

Correct documentation-level issues within the authorized scope.

Record the initial findings and any design corrections made.

If an important decision cannot be resolved from the source, document the alternatives and request user approval instead of guessing.

Verify the PlantUML sequence diagram statically. Do not install rendering tools.

Run git diff --check and inspect the complete working tree.

## Restrictions

- Design and documentation only.
- Do not implement the feature.
- Do not modify application source files.
- Do not modify package.json or dependencies.
- Do not modify the Prisma schema.
- Do not create or apply migrations.
- Do not modify existing migration files.
- Do not modify .devcontainer/.
- Do not create or run demo seed scripts.
- Do not create automated test files.
- Do not modify database records.
- Do not change environment variables.
- Do not fix unrelated existing defects.
- Do not stop the running development server.
- Do not create branches, commit, or push.
- Do not expose credentials or secrets.
- Preserve all existing files and user-created commits.

## Required review report

Save detailed findings to:

docs/final/PHASE2B_FEATURE_PLAN_REVIEW.md

Include:

1. Repository and branch verification.
2. Source files inspected.
3. Existing functionality available for reuse.
4. Final proposed feature requirements.
5. Database design and migration proposal.
6. Backend procedure design.
7. Validation decisions and limits.
8. Monthly spending calculation semantics.
9. Currency handling.
10. UI design and interaction flow.
11. Proposed automated test cases.
12. Demo-seed design.
13. Critical design review findings.
14. Design corrections made.
15. Assignment requirement coverage.
16. Remaining uncertainties and blockers.
17. All files created or modified.
18. Final working tree status.
19. Recommended implementation order.

Append the complete prompt, summary of results, critical review findings, and deliverable locations to AI_LOG.md.

Only the following files may be created or modified:

- docs/final/feature-plan.md
- design/final/sequence.puml
- docs/final/PHASE2A_ARCHITECTURE_REVIEW.md
- docs/final/PHASE2B_FEATURE_PLAN_REVIEW.md
- AI_LOG.md

In your final response, provide the saved report paths, proposed design decisions, verification results, remaining blockers, and confirmation that no application source changes were made.

Stop and wait for review and approval.

The approved feature plan must be committed before implementation begins. Do not make that commit yourself during this phase.
```

### Results and design review

- Confirmed the starter application source is unchanged and the branch remains on the Phase 1 documentation commit. Preserved all prior documentation and updated only authorized paths.
- Proposed a nullable integer budget on Group, strict decimal parsing with server-side validation, reuse of the existing update and Stats overview, and a full current UTC calendar month independent of Stats filters.
- Addressed omissions versus explicit clears, currency transitions and concurrent updates, gross spending versus income and reimbursements, month rollover, and non-destructive demo reruns. The warning applies only above the budget and expense creation remains available.
- Saved the [feature plan](docs/final/feature-plan.md), [proposed sequence](design/final/sequence.puml), [Phase 2B review](docs/final/PHASE2B_FEATURE_PLAN_REVIEW.md), and user-confirmed rendering note in the [Phase 2A review](docs/final/PHASE2A_ARCHITECTURE_REVIEW.md).
- Phase 2B awaits review and approval. The approved plan must be committed before implementation.

## Phase 3A database and backend implementation — 2026-12-02

### Complete prompt

```text
# CIS 285 Final Project — Phase 3A Database and Backend Implementation

## Authorization

The user has approved Phase 1, Phase 2A, and Phase 2B.

The selected feature is F3 — Monthly Group Budget.

The user confirms that the approved feature plan has been committed and pushed and that the sequence diagram renders successfully.

Proceed with Phase 3A only: database migration, backend validation, persistence, monthly spending calculation, and targeted backend automated tests.

Repository: CIS285-Final-Ghailey

Expected branch: feature/ghailey-final

Environment: GitHub Codespaces

Frontend implementation, demo-seed implementation, and later phases are not authorized.

## Authoritative design documents

Read these files completely before making changes:

- docs/final/feature-plan.md
- docs/final/PHASE1_ENVIRONMENT_REVIEW.md
- docs/final/PHASE2A_ARCHITECTURE_REVIEW.md
- docs/final/PHASE2B_FEATURE_PLAN_REVIEW.md
- design/final/architecture.puml
- design/final/data-model.puml
- design/final/sequence.puml
- AI_LOG.md

The approved feature plan and Phase 2B review are authoritative for the feature design.

If a material implementation conflict is discovered, stop and document the conflict rather than silently changing the approved requirements.

## Task 1 — Repository and environment preflight

Before implementing:

1. Verify the repository path, branch, remote, HEAD, upstream, and working tree.
2. Confirm that the approved feature plan and sequence diagram are committed in the current branch history.
3. Verify that no unauthorized application changes have occurred.
4. Verify Node, npm, Prisma, and PostgreSQL readiness.
5. Inspect the existing migration ledger and migration directory.
6. Confirm the database target is the intended Codespaces development database without exposing credentials.
7. Inspect existing source files and test patterns.
8. Run the baseline Jest suite and TypeScript check.

Expected baseline:

- 42 passing Jest suites.
- 510 passing tests.
- Passing TypeScript check.

If the branch is incorrect, the approved plan is not committed, unexpected source changes exist, or baseline verification fails, stop and save a blocker report.

Do not automatically switch branches, discard changes, reset the database, or repair unrelated failures.

## Task 2 — Add the Prisma database field

Add the following field to the existing Group model in prisma/schema.prisma:

monthlyBudgetMinor Int?

Requirements:

- Nullable PostgreSQL integer.
- No default budget.
- No backfill.
- No new table.
- No new relationship.
- No index unless explicitly justified and approved.
- Existing groups and ordinary new groups must remain compatible.

Create a new additive Prisma migration using the existing Prisma configuration and the command:

npx prisma migrate dev --name add_monthly_group_budget

Inspect the migration and confirm that its only intended schema change is adding the nullable monthlyBudgetMinor column to Group.

Do not edit, rename, delete, or replace any existing migration.

Do not accept a database reset.

If migration generation or application would require destructive changes, stop and report the problem.

Regenerate the Prisma client using the repository's existing conventions.

Verify:

- Prisma schema validation passes.
- The migration is applied to the intended development database.
- The migration ledger is consistent.
- Existing records are preserved.
- Existing groups have an unset budget.
- No unrelated schema changes occurred.

Do not manually edit generated Prisma client files.

## Task 3 — Implement shared budget validation

Create the approved shared helper:

src/lib/monthly-budget.ts

Inspect and reuse existing currency and money helpers, including:

- getCurrencyFromGroup
- amountAsMinorUnits
- formatCurrency
- formatAmountAsDecimal

Use the actual existing signatures and conventions.

Implement the approved budget parsing and validation contract.

The update input must distinguish:

- Omitted monthlyBudget: preserve the existing budget when currency is unchanged.
- Explicit null: deliberately clear the budget.
- Decimal string: validate and store the configured budget.

For decimal strings:

- Trim surrounding whitespace.
- Accept digits with an optional single decimal separator.
- Accept a period or comma as the decimal separator.
- Require digits before the separator.
- Require at least one digit after a separator.
- Reject grouping separators.
- Reject signs.
- Reject scientific notation.
- Reject non-numeric strings.
- Reject literal blank strings.
- Reject zero and negative amounts.
- Reject excessive decimal precision.
- Reject amounts above the approved limit.

Use the target group currency's precision.

Support the existing recognized currency conventions, including zero-decimal and three-decimal currencies where supported, and the existing custom-currency convention.

Validate decimal precision before invoking any helper that rounds.

The final stored amount must be a safe integer between 1 and 1,000,000,000 minor units inclusive.

Avoid floating-point precision errors and silent rounding of invalid input.

Use existing application validation and error-handling conventions.

## Task 4 — Extend the existing group update backend

Inspect and modify the relevant existing files, including:

- src/lib/schemas.ts
- src/lib/api.ts
- src/trpc/routers/groups/update.procedure.ts

Only modify files necessary for the approved backend design.

Extend the existing groups.update mutation with an optional top-level monthlyBudget field accepting a string or null.

Preserve:

- Existing groupId input.
- Existing groupFormValues input.
- Existing optional participantId input.
- Existing response contract.
- Existing group settings behavior.
- Existing participant update behavior.
- Compatibility with callers that omit monthlyBudget.
- Existing group creation behavior.

Do not require existing clients to submit a budget.

Validate the budget on the server before activity logging or group persistence.

For invalid input, return an appropriate actionable validation error without saving the invalid update.

### Currency changes

Use the existing stored currency and budget and the validated target currency.

When the currency identity is unchanged, omission preserves the stored budget.

When the currency identity changes and a budget is already configured, require an explicit choice:

- Clear the budget using null.
- Re-enter a valid amount in the target currency.

Do not silently reinterpret or automatically convert an existing budget.

Follow the approved currency identity comparison rules:

- Compare supported currency codes for recognized currencies.
- Compare currency symbols for custom currencies.
- Treat null and empty custom currency codes consistently.

Persist the budget and currency together in the same group row update.

Implement the approved conditional update against the observed currency and budget snapshot so that a concurrent settings change cannot silently attach a stale budget to a different currency.

Handle snapshot conflicts with an actionable refresh-and-retry error.

Inspect the actual Prisma version and supported conditional update mechanisms.

Preserve existing nested participant operations.

Do not introduce a read-then-write race that defeats the approved concurrency protection.

The existing separate activity-write ordering is documented as a pre-existing limitation. Do not expand this phase into an unrelated activity logging or audit architecture refactor.

## Task 5 — Implement current-month budget spending

Extend src/lib/monthly-budget.ts with the approved monthly calculation.

Inspect and reuse:

- src/lib/monthly-spending.ts
- src/lib/monthly-spending.test.ts
- Existing Stats date utilities.
- Existing expense and currency types.

Requirements:

- Derive the current YYYY-MM key from one server UTC clock snapshot.
- Use the full UTC calendar month.
- Use expenseDate, not createdAt.
- Include already recorded future-dated expenses within the current month.
- Exclude expenses outside the current month.
- Exclude reimbursements.
- Exclude negative income from gross positive spending.
- Use the stored group-currency Expense.amount.
- Do not use original foreign-currency amounts for budget totals.
- Count actual materialized recurring expense rows once.
- Do not add projected future recurring amounts.
- Return zero when no qualifying expenses exist.

Reuse getMonthlyCategorySpending and its positive expenseAmount bucket according to the approved design.

Pass the existing unfiltered expense list and appropriate month bounds.

Do not use the currently selected Stats date range to determine the budget total.

Do not modify existing monthly chart, balance, reimbursement, currency-conversion, or recurrence calculation semantics.

Make the helper testable with a controlled clock or explicit date input.

## Task 6 — Extend the existing Stats overview procedure

Modify:

src/trpc/routers/groups/stats/overview.procedure.ts

Extend the existing response with:

monthlyBudget: {
  month: string
  budgetMinor: number | null
  spendingMinor: number
  currency: Currency
} | null

Use the repository's actual Currency type.

Preserve all existing response properties and selected-range behavior.

A top-level monthlyBudget value of null indicates a missing group, consistent with the approved design.

An existing group with an unset budget must return the monthly summary with budgetMinor set to null.

Use the existing group and expense data already fetched by the overview.

Do not introduce:

- A separate budget endpoint.
- Additional HTTP requests.
- Additional database reads for the budget summary.
- Duplicate expense retrieval.
- A separate financial aggregation system.

Ensure the budget and spending are interpreted using the same group currency snapshot.

The existing Stats UI must continue to function without displaying the new budget card yet.

## Task 7 — Targeted backend automated tests

Create the approved colocated backend test files as appropriate:

- src/lib/monthly-budget.test.ts
- src/trpc/routers/groups/update.procedure.test.ts
- src/trpc/routers/groups/stats/overview.procedure.test.ts

Follow the existing Jest conventions, mocks, fixtures, and tRPC caller patterns.

Do not add new testing dependencies.

### Budget validation tests

Cover:

- Valid USD amounts.
- Valid comma decimal separator.
- Surrounding whitespace.
- Supported zero-decimal currencies.
- Supported three-decimal currencies.
- Minimum and maximum valid minor-unit amounts.
- Zero.
- Negative values.
- Blank strings.
- Non-numeric strings.
- Scientific notation.
- Grouping separators.
- Excess decimal precision.
- Overflow.
- Explicit null.
- Omitted budget.

### Group update tests

Exercise the actual server procedure or its real validation and persistence path.

Cover:

- Valid budget persistence.
- Exact integer minor-unit storage.
- Explicit clearing.
- Legacy callers omitting monthlyBudget.
- Invalid input rejected before activity and group writes.
- Currency changes with no explicit budget choice.
- Currency changes with deliberate clearing.
- Currency changes with a valid replacement budget.
- Concurrent currency or budget snapshot conflicts.
- Preservation of existing group update behavior.

Do not merely test a mock implementation of the feature.

### Monthly spending tests

Cover:

- Empty month.
- Expenses within the current UTC month.
- Previous-month exclusion.
- Following-month exclusion.
- UTC month and year boundaries.
- Already recorded future-dated expenses within the current month.
- Reimbursement exclusion.
- Negative income exclusion.
- Stored converted expense amounts.
- Materialized recurring expenses.

### Stats overview tests

Cover:

- Budget summary independent of the selected Stats range.
- Existing group with unset budget.
- Missing group behavior.
- Zero current-month spending.
- Correct configured budget and currency.
- Existing overview response compatibility.
- No additional group or expense loader calls.

Use existing test infrastructure.

Do not run destructive database tests against the user's development database.

If database-backed integration tests are necessary, use an explicitly isolated disposable database or defer them with a documented reason.

## Task 8 — Verify implementation

Run and record the actual results of:

npx prisma validate

npx prisma migrate status

npm test

npm run check-types

npm run lint

npm run check-formatting

git diff --check

Use the existing package scripts and report any unavailable command rather than inventing a replacement.

Run focused tests during development, followed by the complete Jest suite.

The full suite must preserve the original 510 passing test executions and include the new backend coverage.

Account for the existing Jest timezone projects when reporting the number of new test cases versus total test executions.

Inspect all changed files and verify that no unrelated modifications occurred.

If any check fails:

- Determine whether the failure is introduced by Phase 3A.
- Fix failures within the authorized scope.
- Do not modify unrelated code to hide pre-existing failures.
- Do not disable tests, loosen assertions, suppress type errors, or bypass validation.
- Record unresolved failures accurately.

## Task 9 — Database preservation and migration verification

Verify the migration without exposing private group or participant information.

Record:

- Migration name and directory.
- SQL statements introduced.
- Migration application status.
- Prisma client generation status.
- Before-and-after record counts where practical.
- Evidence that existing groups remain compatible.
- Whether any development data changed beyond the intended schema migration.

Do not modify or delete existing expense, participant, or group records for manual testing.

Do not seed the final-demo group during this phase.

## Task 10 — Critical implementation review

Review the implementation against the approved feature plan.

Specifically inspect:

- Money precision.
- Integer overflow.
- Currency identity comparisons.
- Omitted versus null semantics.
- Server-side validation.
- Validation before writes.
- Concurrent update safety.
- Existing participant update compatibility.
- UTC date boundaries.
- Reimbursement and income handling.
- Recurrence handling.
- Stats range independence.
- Query response compatibility.
- Migration safety.
- Existing test regressions.

Identify and correct defects within the authorized Phase 3A scope.

Document any decisions made during implementation that were not explicitly specified in the approved design.

## Restrictions

- Implement Phase 3A only.
- Do not implement the Group Settings budget editor.
- Do not implement the Stats budget card.
- Do not modify frontend components or pages.
- Do not add frontend translation keys yet.
- Do not create the demo seed script.
- Do not add the seed:demo package script.
- Do not modify package dependencies or lockfiles.
- Do not modify .devcontainer/.
- Do not modify existing migration files.
- Do not reset or recreate the database.
- Do not delete existing development data.
- Do not modify environment variables.
- Do not implement unrelated features.
- Do not rewrite the approved architecture or data model diagrams; they describe the original system.
- Do not silently change the approved feature plan.
- Do not stop the user's development server without approval.
- Do not create branches.
- Do not commit.
- Do not push.
- Do not merge.
- Do not expose credentials or secrets.
- Preserve all existing files and user-created commits.

## Required review report

Save all findings and implementation results to:

docs/final/PHASE3A_IMPLEMENTATION_REPORT.md

Include:

1. Repository and branch verification.
2. Evidence of the committed feature plan.
3. Baseline verification results.
4. Implementation summary.
5. All created and modified files.
6. Prisma schema change.
7. Migration SQL and application results.
8. Database preservation verification.
9. Budget validation behavior.
10. Group update implementation.
11. Currency-change handling.
12. Concurrency protection.
13. Monthly spending calculation.
14. Stats overview response changes.
15. Automated test cases and results.
16. Full regression test results.
17. TypeScript, lint, formatting, and Prisma verification.
18. Critical implementation review findings.
19. Defects found and corrected.
20. Deviations from the approved design, if any.
21. Remaining blockers or limitations.
22. Final git status and diff summary.
23. Recommended Phase 3B integration steps.

Append the complete prompt, implementation results, important debugging interactions, verification results, and report location to AI_LOG.md.

If the preflight fails or implementation must stop, still save the report and AI log entry describing the blocker.

In your final response, include:

- Saved report paths.
- Migration status.
- Backend implementation status.
- New test coverage.
- Total passing and failing tests.
- Remaining issues.
- Files changed.
- Confirmation that no frontend or demo-seed implementation occurred.
- Confirmation that no commit or push was made.

Stop after Phase 3A and wait for user review and approval.
```

### Implementation results

- Verified the plan and sequence are committed in `9cf3da2` before starting. The branch was clean at `0d8115f`; the recorded upstream was stale relative to the user's push confirmation.
- Baseline: 42/42 suites, 510/510 tests and a clean TypeScript check. Database identity was confirmed using read-only SQL after resolving the URL's implicit database name. All 28 original migration names and checksums matched.
- Generated and inspected migration `20261202191734_add_monthly_group_budget`, applied it to local PostgreSQL and regenerated Prisma Client. All 29 ledger entries match. Group, participant, expense and activity counts were unchanged. Existing budgets are null.
- Implemented validated optional budget persistence, currency-change handling, serializable snapshot protection for nested updates and the independent UTC month budget summary on Stats overview. No UI or seed work was done.
- Corrected optional currency-code handling after the early type check. Relative Jest mocks and a SuperJSON stub keep the real tRPC caller tests compatible with the existing Jest runner. Prisma's generated boilerplate change to the migration lock was restored to its original bytes.
- Full Jest result was 48/48 suites and 608/608 test executions. The added 49 cases ran in both timezone projects. TypeScript, formatting, Prisma validation, migration status and diff checks passed. Lint passed with warnings only in unchanged frontend files.
- Saved the [Phase 3A implementation report](docs/final/PHASE3A_IMPLEMENTATION_REPORT.md). No commit or push was made. Phase 3B awaits review and approval.

## Phase 3B frontend integration — 2026-12-02

### Complete prompt as received

```text
# CIS 285 Final Project — Phase 3B Frontend Integration

## Authorization

Phase 1, Phase 2A, Phase 2B, and Phase 3A have been reviewed and approved.

The selected feature is F3 — Monthly Group Budget.

Proceed with Phase 3B only: frontend integration, localization, query refresh behavior, and targeted frontend automated tests.

Repository: CIS285-Final-Ghailey

Expected branch: feature/ghailey-final

Environment: GitHub Codespaces

Preserve all approved Phase 3A changes, including uncommitted files.

## Authoritative documents

Read completely:

- docs/final/feature-plan.md
- docs/final/PHASE2B_FEATURE_PLAN_REVIEW.md
- docs/final/PHASE3A_IMPLEMENTATION_REPORT.md
- design/final/sequence.puml
- AI_LOG.md

The approved feature plan and implementation reports are authoritative.

Do not silently change the approved feature semantics.

## Existing implementation status

Phase 3A completed:

- Group.monthlyBudgetMinor Int?
- Migration 20261202191734_add_monthly_group_budget.
- 29 applied migrations.
- Shared monthly budget validation and calculation helpers.
- Optional top-level monthlyBudget input on groups.update.
- Additive monthlyBudget response on groups.stats.overview.
- Currency-change protection.
- Conditional group update and serializable transaction.
- 48 passing Jest suites.
- 608 passing test executions.
- Passing TypeScript, Prisma, lint and formatting checks.
- 21 reported lint warnings in unchanged UI files.
- No frontend implementation or demo seed.

The Phase 3A changes may remain uncommitted. Do not discard, overwrite, or revert them.

## Task 1 — Preflight

Verify:

- Repository path and branch.
- Current HEAD and locally recorded upstream.
- Approved feature plan commit.
- Existing Phase 3A working tree changes.
- Applied Prisma migration status.
- Existing backend implementation and test coverage.
- Current application readiness.

Inspect the working tree against the Phase 3A report.

Run the baseline Jest suite and TypeScript check.

Expected baseline: 48 suites and 608 passing test executions.

If unexpected source changes, missing backend functionality, migration problems, or regression failures exist, stop and document the blocker.

Do not reset the database or discard user changes.

## Task 2 — Inspect existing frontend conventions

Inspect the actual source files and relevant components, including:

- src/components/group-form.tsx
- src/app/groups/[groupId]/edit/edit-group.tsx
- src/app/groups/create/create-group.tsx
- src/app/groups/[groupId]/stats/page.client.tsx
- src/app/groups/[groupId]/stats/page.tsx
- src/app/groups/[groupId]/stats/monthly-spending.tsx
- src/app/groups/[groupId]/stats/stats-range.ts
- src/lib/monthly-budget.ts
- src/lib/currency.ts
- src/lib/schemas.ts
- src/trpc/query-client.ts
- messages/en-US.json
- src/i18n/request.ts
- Existing shadcn/ui form, input, button, card, alert and skeleton components.
- Existing React Testing Library tests.

Verify actual paths, signatures, component patterns and translation conventions.

Reuse existing functionality and styling rather than introducing a separate design system.

## Task 3 — Group Settings budget editor

Integrate an optional monthly budget editor into the existing group Settings form.

Requirements:

- Show the budget editor only when editing an existing group.
- Preserve ordinary group creation behavior.
- Display the current saved budget using existing currency formatting helpers.
- Use a labeled decimal input.
- Display the relevant group currency.
- Include explanatory help text.
- Include an explicit Clear budget control.
- Integrate with the existing Save changes interaction.
- Disable duplicate submissions while saving.
- Preserve draft input after validation or server errors.
- Display actionable validation errors.
- Confirm successful persistence using existing application conventions.

Use the existing shared parser from Phase 3A where safe for browser imports.

Do not import server-only database dependencies into client components.

If the shared module cannot safely be imported into the browser, inspect the dependency boundary and report the smallest necessary adjustment. Do not duplicate or weaken the server validation rules.

Maintain distinct states for:

1. Untouched budget: omit monthlyBudget.
2. Deliberate clearing: submit monthlyBudget as null.
3. New or updated budget: submit validated decimal text.

An empty text input must not silently clear an existing budget.

Clearing the editor should be an explicit draft action persisted through the existing save workflow.

Preserve all existing group and participant settings.

Do not introduce a separate budget-save endpoint.

## Task 4 — Currency-change interactions

Follow the approved currency-change contract.

If the effective group currency changes while a budget is configured:

- Do not silently reuse the old numeric amount.
- Prompt the user to explicitly clear the budget or enter a replacement amount in the target currency.
- Display the target currency and appropriate decimal precision.
- Prevent submission of an ambiguous budget choice.
- Preserve unrelated group settings.
- Handle server-side validation and conflict responses.

Use the same currency identity semantics as the approved backend.

Ensure changing currency and then returning to the original currency behaves predictably and does not unintentionally clear or replace the saved budget.

Document the draft-state behavior and any implementation decisions.

## Task 5 — Monthly budget Stats card

Create:

src/app/groups/[groupId]/stats/monthly-budget-card.tsx

Integrate it into the existing Stats page above the date-range controls.

Use the monthlyBudget snapshot returned by groups.stats.overview.

Do not introduce another endpoint, HTTP request, database read, or
```

### Follow-up prompt

```text
Required implementation report

Save detailed results to:

docs/final/PHASE3B_IMPLEMENTATION_REPORT.md

Include:

Repository and branch verification.

Phase 3A preservation verification.

Baseline test results.

Frontend implementation summary.

All created and modified files.

Group Settings editor behavior.

Budget draft, omission and clearing semantics.

Currency-change interactions.

Stats card behavior.

Loading, error and missing-group handling.

Currency formatting and month labeling.

Query invalidation and UTC rollover behavior.

Localization and accessibility.

Automated test cases and actual results.

Full regression results.

TypeScript, lint, formatting and Prisma verification.

Critical review findings.

Defects found and corrected.

Implementation decisions not explicitly specified in the design.

Remaining limitations and blockers.

Final working tree status.

Manual browser testing instructions with expected results.

Recommended Phase 3C testing tasks.

Append the complete prompt, key debugging interactions, results, verification outcomes and report location to AI_LOG.md.

If blocked, still save the report and AI log entry.

In the final response, provide the report paths, implementation status, automated verification results, manual testing instructions, remaining issues, and confirmation that no commit, push, database reset or demo-seed implementation occurred.

Stop after Phase 3B and wait for review and approval.
```

### Phase 3B implementation and verification

- The initial request ended during Task 5. The follow-up supplied the required report and verification scope. Preflight ran before editing. The committed feature plan and all Phase 3A files were preserved.
- Added an edit-only budget field with separate omission, clear and amount states. Drafts are keyed by currency identity, and ambiguous currency changes are blocked before submission. The Stats card reuses the overview response, shows strict excess, and refreshes at UTC rollover and when a stale tab resumes.
- An early form test expected a database-only participant field after Zod parsing. Updated the assertion to the established form contract. Targeted tests also verify a failed save preserves the draft and a pending save cannot be triggered twice.
- Baseline passed 48 suites and 608 test executions. The focused tests passed 28 executions and the full suite passed 52 suites and 636 executions. TypeScript, formatting, Prisma and diff checks passed. Lint reported the same 21 warnings.
- Saved [Phase 3B implementation results and manual test instructions](docs/final/PHASE3B_IMPLEMENTATION_REPORT.md). No commit, push, database reset or demo seed implementation occurred. Phase 3C awaits review and approval.

## Phase 3C final verification — 2026-12-02

### Complete prompt

```text
# CIS 285 Final Project — Phase 3C Final Verification

## Authorization

Phases 1, 2A, 2B, 3A and 3B have been reviewed and approved.

The user has successfully completed all planned manual browser feature tests.

The selected feature is F3 — Monthly Group Budget.

Proceed with final Phase 3C verification, requirements traceability, targeted automated coverage improvements, and correction of confirmed feature-specific defects only.

Repository: CIS285-Final-Ghailey

Expected branch: feature/ghailey-final

Environment: GitHub Codespaces

Preserve all existing committed and uncommitted changes.

## Authoritative documents

Read completely:

- docs/final/feature-plan.md
- docs/final/PHASE1_ENVIRONMENT_REVIEW.md
- docs/final/PHASE2A_ARCHITECTURE_REVIEW.md
- docs/final/PHASE2B_FEATURE_PLAN_REVIEW.md
- docs/final/PHASE3A_IMPLEMENTATION_REPORT.md
- docs/final/PHASE3B_IMPLEMENTATION_REPORT.md
- design/final/sequence.puml
- AI_LOG.md

## Expected automated baseline

- 52 passing Jest suites.
- 636 passing test executions.
- 510 original baseline test executions preserved.
- 63 additional feature test cases executed across two timezone configurations.
- 29 applied Prisma migrations.
- Passing TypeScript, lint, formatting and Prisma checks.
- 21 pre-existing lint warnings.
- Completed monthly budget backend and frontend.
- Demo seed not yet implemented.

## Actual user-confirmed manual testing results

The following results were reported by the user after testing the running application in the browser.

### Budget comparisons

The original test group contained three participants and a USD 60.00 expense.

Test 1:

- Month: December 2026.
- Spent: USD 60.00.
- Budget: USD 100.00.
- Display: Under budget.
- Result: Passed.

Test 2:

- Month: December 2026.
- Spent: USD 60.00.
- Budget: USD 50.00.
- Display: Over budget by USD 10.00.
- Result: Passed.

Test 3:

- Month: December 2026.
- Spent: USD 60.00.
- Budget: USD 60.00.
- Display: At budget.
- Result: Passed.

### Additional manual verification

The user confirmed:

- Configure and update budget: Passed.
- Persistence across browser refresh: Passed.
- Stats date range independence: Passed.
- Negative budget rejection: Passed.
- Zero budget rejection: Passed.
- Excess decimal precision rejection: Passed.
- Blank budget rejection: Passed.
- Explicit budget clearing: Passed.
- Unset budget persistence: Passed.
- Ordinary group creation compatibility: Passed.
- Currency-change protection: Passed.
- Monthly spending display: Passed.

### Expense creation while over budget

The user configured a USD 50.00 budget while the original group had USD 60.00 in spending.

The user successfully created another USD 10.00 expense.

The resulting Stats display was:

- Spent: USD 70.00.
- Budget: USD 50.00.
- Over budget by USD 20.00.

Result: Passed.

This confirms through actual browser testing that the budget is advisory and does not block expense creation.

Record all of these as user-confirmed manual tests, not independently executed agent tests.

## Earlier runtime troubleshooting incident

During initial manual testing, the user observed:

- Spent: USD 60.00.
- Budget: $NaN.
- Status: Under budget.
- Group Settings save failed with the message: "Could not save group settings. Your changes are still here. Try again."

The assistant recommended restarting the development server, regenerating the Prisma client, clearing the Next.js build cache, and refreshing the browser.

Subsequent user-confirmed tests showed that budget configuration and comparison worked correctly.

The symptoms are no longer present in the reported browser results.

However, the exact root cause and exact troubleshooting commands executed by the user were not independently confirmed.

Document stale Prisma generation or cached runtime state as a possible explanation, not a proven root cause.

Do not introduce speculative production code changes for a symptom that is no longer reproducible.

Inspect whether the existing startup and postinstall behavior reliably generates the current Prisma client in a fresh Codespace.

## Task 1 — Repository preflight

Verify:

- Repository path.
- Current branch.
- HEAD and working tree.
- Existing approved implementation changes.
- Approved feature plan commit preceding implementation.
- Prisma migration status.
- Application readiness.

Inspect the actual remote branch with a read-only Git operation if network access permits.

Distinguish the locally recorded upstream from the actual remote state.

Do not push or merge.

## Task 2 — Requirements traceability

Review every functional and nonfunctional requirement in the approved feature plan.

Map each requirement to:

- Relevant implementation files.
- Actual automated test names.
- User-confirmed manual tests.
- Verification evidence.
- Remaining coverage limitations.
- Pass, fail or not verified status.

Use the actual requirement IDs and wording from the approved plan.

Do not mark a requirement as passing solely because implementation code exists.

## Task 3 — Critical implementation review

Inspect the actual source and tests for:

- Integer minor-unit precision.
- Server-side validation before writes.
- Budget minimum and maximum limits.
- Omitted versus explicit null behavior.
- Budget persistence and clearing.
- Currency-change protection.
- Conditional update and concurrency handling.
- Existing participant update compatibility.
- Current UTC month boundaries.
- Stats date range independence.
- Reimbursement and income exclusion.
- Stored converted expense amounts.
- Materialized recurring expenses.
- Strict over-budget comparison.
- Unset, zero, under, at and over-budget states.
- Loading and error handling.
- UTC rollover and refresh behavior.
- Timer and event listener cleanup.
- Query invalidation.
- Accessible warning text.
- Preservation of ordinary group creation.
- Expense creation remaining available while over budget.
- No additional request or database read per overview fetch.

Review the previous NaN symptom and determine whether any reproducible feature-specific defect remains.

Do not weaken approved validation or financial semantics.

## Task 4 — Automated coverage assessment

Review the 63 new test cases introduced during Phases 3A and 3B.

Add meaningful regression tests only where genuine coverage gaps exist.

Prioritize confirmed requirements and risks, including:

- Invalid server-side budget input.
- Legacy group update callers.
- Explicit clearing.
- Currency changes and snapshot conflicts.
- UTC month boundaries.
- Budget equality.
- Strict over-budget comparison.
- Existing expense creation behavior.
- Query refresh behavior.

Use existing Jest and React Testing Library infrastructure.

Do not add unnecessary duplicate tests or dependencies.

Do not modify existing assertions to conceal failures.

## Task 5 — PostgreSQL integration verification

Determine whether an isolated disposable PostgreSQL database can safely be used for integration testing.

If feasible, verify:

- Migration deployment.
- Budget persistence across separate reads.
- Explicit clearing.
- Atomic currency and budget persistence.
- Concurrent conflicting updates.
- Expense creation while over budget.

Never run write-based integration tests against the user's existing development database.

Do not reset or delete existing databases.

If safe isolation is unavailable, document the limitation rather than risking user data.

Distinguish the user's successful live browser persistence tests from independently executed integration tests and mocked concurrency tests.

## Task 6 — Correct confirmed defects only

If verification identifies a reproducible defect within the approved feature, implement the smallest necessary correction and add regression coverage.

Document the defect, root cause, correction and verification.

If correction requires changing the approved feature design, database schema, existing migrations or unrelated application behavior, stop and request approval.

If no defects are discovered, do not modify production source code unnecessarily.

## Task 7 — Full regression verification

Run and record actual results for:

- npm test
- npm run check-types
- npm run lint
- npm run check-formatting
- npx prisma validate
- npx prisma migrate status
- git diff --check

Preserve all original baseline tests and approved feature tests.

Report new test cases separately from executions across timezone projects.

Report all failures and warnings accurately.

Do not suppress errors or weaken tests.

## Task 8 — Assignment-required test results

Add the assignment-required Test results section to:

docs/final/feature-plan.md

Include a concise table containing:

- Requirement ID.
- Test name or verification method.
- Pass, fail or not verified result.

Use actual automated and user-confirmed manual results.

Clearly distinguish manual browser verification from automated testing.

Preserve the approved architecture description, requirements and feature design.

Do not silently rewrite the approved design.

Keep extended verification details in the separate Phase 3C report.

## Task 9 — Prepare the implementation review

Inspect the complete working tree and provide:

- All files created during Phases 3A, 3B and 3C.
- All modified files.
- Migration files.
- Test files.
- Documentation files.
- Any unexpected files that should not be committed.
- Recommended explicit file list for the eventual implementation commit.

Do not stage or commit files yet.

## Restrictions

- Complete Phase 3C only.
- Do not implement the demo seed.
- Do not add seed:demo to package.json.
- Do not modify dependencies or lockfiles.
- Do not modify .devcontainer/.
- Do not modify the Prisma schema or migrations.
- Do not reset databases.
- Do not modify the user's existing groups, participants or expenses.
- Do not rewrite the approved diagrams.
- Do not implement unrelated features.
- Do not create branches.
- Do not commit.
- Do not push.
- Do not merge.
- Do not expose credentials or secrets.
- Preserve all existing files and user-created commits.

## Required verification report

Save all findings and results to:

docs/final/PHASE3C_VERIFICATION_REPORT.md

Include:

1. Repository and branch verification.
2. Approved implementation preservation.
3. Requirements-to-tests mapping.
4. All user-confirmed manual test results.
5. Earlier runtime troubleshooting incident.
6. Confirmed versus suspected root causes.
7. Automated coverage assessment.
8. New tests added, if any.
9. Confirmed defects and corrections, if any.
10. PostgreSQL integration verification or limitations.
11. Full regression test results.
12. TypeScript, lint, formatting and Prisma results.
13. Assignment Test results section updates.
14. Remaining risks and blockers.
15. All created and modified files.
16. Recommended files for the eventual implementation commit.
17. Final Git status.
18. Recommended Phase 3D demo-seed implementation steps.

Append the complete prompt, actual manual results, troubleshooting history, findings, corrections, verification results and report location to AI_LOG.md.

If blocked, still save the report and AI log entry.

In your final response, provide the saved report paths, actual verification results, remaining limitations, changed files, and confirmation that no demo-seed implementation, commit or push occurred.

Stop after Phase 3C and wait for review and approval.
```

### Phase 3C findings and verification

- Verified `feature/ghailey-final` at `0d8115f` with the approved plan locally committed in `9cf3da2`. The locally recorded upstream and independent `git ls-remote` both returned `5e3ba1a`; the remote branch currently lacks the local documentation commits.
- Recorded the user-confirmed December 2026 browser comparisons: USD 60.00 spent against USD 100.00 (Under), USD 50.00 (Over by USD 10.00), and USD 60.00 (At). With the USD 50.00 budget, a further USD 10.00 expense saved and the card showed USD 70.00 spent and Over by USD 20.00. User also confirmed configuration, updating, refresh persistence, filter independence, validation, clearing, unset persistence, ordinary creation, currency protection and monthly spending.
- Recorded the earlier USD 60.00 spent, `$NaN`, Under budget and failed Settings save incident. Restart, Prisma generation, Next.js cache clearing and browser refresh were suggested. The resolution was user-confirmed, and the exact cause and commands remain unverified. Existing Codespaces lifecycle commands deploy migrations and generate the client during successful dependency installation.
- Independently deployed all 29 migrations to a disposable PostgreSQL database. Real tRPC callers verified persistence and clearing across reads, invalid input before writes, concurrent snapshot rejection with matching winning currency and budget, and expense creation while over budget. Removed only the disposable database. No application-data writes targeted the existing development database.
- Added two frontend cases for conflict guidance and draft retention, and rollover cleanup. Production code was preserved. Focused Jest passed 32 executions. Full Jest passed 52 suites and 640 executions, with all 510 baseline and 130 feature executions passing. TypeScript, formatting, Prisma and Git checks passed. Lint retained 21 pre-existing warnings.
- Added assignment Test results to the [feature plan](docs/final/feature-plan.md) and saved the [Phase 3C verification report](docs/final/PHASE3C_VERIFICATION_REPORT.md). No demo seed, commit or push. Phase 3D awaits review and approval.

## Phase 3D demo seed implementation — 2026-12-02

### Complete prompt

```text
# CIS 285 Final Project — Phase 3D Demo Seed Implementation

## Authorization

Phases 1, 2A, 2B, 3A, 3B and 3C have been reviewed and approved.

The selected feature is F3 — Monthly Group Budget.

Proceed with Phase 3D only: implement and verify the assignment-required demonstration seed.

Repository: CIS285-Final-Ghailey

Expected branch: feature/ghailey-final

Environment: GitHub Codespaces

Preserve all existing committed and uncommitted work.

## Authoritative documents

Read completely:

- docs/final/feature-plan.md
- docs/final/PHASE1_ENVIRONMENT_REVIEW.md
- docs/final/PHASE2B_FEATURE_PLAN_REVIEW.md
- docs/final/PHASE3A_IMPLEMENTATION_REPORT.md
- docs/final/PHASE3B_IMPLEMENTATION_REPORT.md
- docs/final/PHASE3C_VERIFICATION_REPORT.md
- AI_LOG.md

The approved feature design and implementation reports are authoritative.

## Current approved baseline

- 52 passing Jest suites.
- 640 passing Jest executions.
- 510 original baseline executions preserved.
- 65 new feature test cases across two timezone configurations.
- 16 successful user-confirmed manual verification scenarios.
- 29 applied Prisma migrations.
- Successful isolated PostgreSQL integration verification.
- Passing TypeScript, lint, formatting and Prisma checks.
- 21 pre-existing lint warnings.
- No known reproducible monthly budget defect.
- Demo seed not yet implemented.

The previous verification confirmed that the live remote feature branch still points to the starter commit, while local HEAD contains three additional documentation commits.

Do not attempt to resolve this Git synchronization issue during Phase 3D.

## Task 1 — Preflight

Verify:

- Repository path and branch.
- Current HEAD and working tree.
- Preservation of all approved Phase 3A–3C changes.
- Existing Prisma schema and generated client.
- Migration status.
- Existing PostgreSQL connection.
- Application readiness.
- Current package scripts.
- Existing Codespaces post-create behavior.

Run the baseline Jest suite and TypeScript check.

Expected baseline: 52 suites and 640 passing executions.

If unexpected changes or baseline failures exist, document them before proceeding.

Do not discard or reset user changes.

## Task 2 — Inspect seed infrastructure

Inspect:

- package.json
- package-lock.json
- prisma/schema.prisma
- prisma.config.ts
- src/lib/prisma.ts
- Existing scripts and seed utilities.
- Existing expense creation and allocation logic.
- Existing category initialization migrations.
- Existing TypeScript execution tooling.
- .devcontainer/post-create.sh
- .devcontainer/devcontainer.json

Confirm that the existing post-create script conditionally invokes npm run seed:demo after dependencies, migrations and Prisma Client generation are ready.

Do not modify any .devcontainer files.

Reuse existing TypeScript execution tools and Prisma connection conventions.

Do not add dependencies unless an unavoidable blocker is identified and separately approved.

## Task 3 — Implement the demo seed

Create the approved demonstration seed script, preferably:

scripts/seed-demo.ts

Use the actual repository conventions if another location is necessary, and document the reason.

Create a demonstration group with:

- Exact group ID: final-demo.
- Descriptive group name identifying the final project demonstration.
- USD group currency.
- Three deterministic participants.
- Monthly budget: 20000 minor units, representing USD 200.00.
- Three deterministic current-month expenses totaling 24000 minor units.
- At least one previous-month expense to demonstrate date-range exclusion.
- Valid category references.
- Valid payer and beneficiary relationships.
- Valid equal-split allocation data.

Suggested current-month expenses:

- Groceries: USD 80.00.
- Dinner: USD 100.00.
- Transportation: USD 60.00.

Suggested previous-month expense:

- Previous Month Expense: USD 45.00.

Participant names and expense descriptions may be adjusted to match repository conventions.

Do not change the approved totals or initial budget comparison.

Use the actual Prisma model definitions and existing financial conventions.

Store amounts as integer minor units.

Do not manually create inconsistent expense allocations.

Do not introduce fictional model fields or unsupported enum values.

## Task 4 — Date handling

Use a single current UTC clock snapshot.

Derive expense dates dynamically from the current UTC calendar month.

Ensure:

- Current-month expenses fall within the current UTC month.
- The previous-month expense falls within the preceding UTC month.
- January-to-December year rollover works.
- The seed works when executed on the first day of a month.
- No dependency on December 2026 or any other hardcoded calendar month.
- Date-only values follow the application's existing expense date conventions.

The initial Stats budget comparison must be:

- Current-month spending: USD 240.00.
- Monthly budget: USD 200.00.
- Over budget by USD 40.00.

The previous-month expense must not contribute to the budget spending.

## Task 5 — Idempotency and database safety

The seed must be safe to execute repeatedly.

If final-demo already exists:

- Do not duplicate participants or expenses.
- Do not overwrite its budget.
- Do not overwrite edited expenses.
- Do not reset its dates.
- Do not delete existing demonstration data.
- Do not modify other groups.
- Report that the demonstration group already exists.

Create the initial group and related records transactionally so that a failed initial seed does not leave partial demonstration data.

Use deterministic identifiers where appropriate.

Handle concurrent seed execution safely.

If another process creates final-demo concurrently, verify the expected existing group after rollback before treating the duplicate as a successful no-op.

Do not suppress unrelated database errors.

Close database connections cleanly.

Return a nonzero exit code on unexpected failures.

Never expose database credentials or connection secrets.

Do not reset or recreate the user's development database.

## Task 6 — Register the seed command

Add the assignment-required package script:

seed:demo

Use the existing TypeScript execution tooling to run the demo seed.

Preserve all existing package scripts.

Do not modify dependencies or package-lock.json unless separately authorized.

Do not modify .devcontainer/.

Verify that the existing conditional post-create hook recognizes the registered script.

## Task 7 — Isolated database verification

Reuse the safe disposable PostgreSQL database approach demonstrated during Phase 3C.

Use a uniquely named disposable database.

Assert the actual database identity before performing writes.

Deploy all 29 migrations and generate the required Prisma Client if necessary.

Run npm run seed:demo against the isolated database.

Verify:

- Exactly one group with ID final-demo.
- Exactly three expected participants.
- Exactly three intended current-month expenses.
- The intended previous-month expense.
- Correct payer and beneficiary relationships.
- Correct split allocation semantics.
- Budget equals 20000 minor units.
- Current-month spending equals 24000 minor units.
- Over-budget difference equals 4000 minor units.
- The previous-month expense is excluded from the current-month budget calculation.

Use the actual Stats overview procedure or approved calculation path to verify the budget result.

Run npm run seed:demo a second time.

Verify that record counts and existing values remain unchanged.

Modify the disposable demonstration group's budget or an expense, then run the seed again.

Verify that the user's simulated changes are preserved.

Where safely feasible, test concurrent initial seed execution.

Remove only the uniquely created disposable database after verification.

Never perform destructive testing against the user's development database.

If isolation cannot be established safely, document the blocker.

## Task 8 — Automated coverage

Add meaningful seed-specific tests using existing test infrastructure where practical.

Prioritize:

- UTC month date generation.
- Previous-month year rollover.
- Correct totals.
- Idempotency.
- Transactional creation.
- Existing demonstration data preservation.

Distinguish unit tests, mocked tests and live database integration verification.

Do not add unnecessary duplicate tests.

Do not modify existing assertions to hide failures.

## Task 9 — Final verification

Run and record:

- Focused seed tests, if added.
- npm test
- npm run check-types
- npm run lint
- npm run check-formatting
- npx prisma validate
- npx prisma migrate status
- git diff --check

Preserve all 640 existing passing Jest executions.

Report actual new test cases and executions separately.

Verify the existing development database remains intact.

Do not run the seed against the user's development database during this agent session. The user will execute it manually after reviewing the report.

## Task 10 — Prepare manual demonstration instructions

Provide exact instructions for the user to run:

npm run seed:demo

Then open:

/groups/final-demo

Explain how to navigate to Stats and Group Settings.

Provide expected results for:

1. Initial budget USD 200.00, spending USD 240.00, Over budget by USD 40.00.
2. Updated budget USD 300.00, Under budget.
3. Updated budget USD 240.00, At budget.
4. Updated budget USD 200.00, Over budget by USD 40.00.
5. Invalid budget rejection.
6. Expense creation while over budget.
7. Repeated seed execution without overwriting existing demonstration data.

Distinguish expected results from actual independently executed verification.

## Task 11 — Final implementation inventory

Inspect all Phase 3A–3D changes.

Provide an explicit recommended file list for the eventual implementation commit.

Identify ignored files, generated artifacts, caches, temporary harnesses, environment files and credentials that must not be committed.

Do not stage or commit files.

## Restrictions

- Implement Phase 3D only.
- Preserve all approved monthly budget functionality.
- Do not modify the approved financial semantics.
- Do not change the Prisma schema.
- Do not create or modify migrations.
- Do not modify .devcontainer/.
- Do not add unnecessary dependencies.
- Do not modify unrelated application functionality.
- Do not reset or recreate existing databases.
- Do not delete existing groups, participants or expenses.
- Do not modify existing development records.
- Do not rewrite approved architecture or design diagrams.
- Do not create branches.
- Do not commit.
- Do not push.
- Do not merge.
- Do not force-push or reset Git history.
- Do not expose secrets.

## Required implementation report

Save all findings and results to:

docs/final/PHASE3D_DEMO_SEED_REPORT.md

Include:

1. Repository and branch verification.
2. Approved implementation preservation.
3. Baseline test results.
4. Existing Codespaces seed-hook verification.
5. Seed implementation summary.
6. All created and modified files.
7. Demo group configuration.
8. Participant and expense configuration.
9. Current and previous UTC month handling.
10. Idempotency and transactional behavior.
11. Concurrent execution handling.
12. Initial isolated database seed results.
13. Repeated seed execution results.
14. Existing demonstration data preservation results.
15. Actual Stats calculation verification.
16. New automated tests, if any.
17. Full regression verification results.
18. Database preservation confirmation.
19. Manual demonstration instructions.
20. Implementation decisions not explicitly specified in the approved design.
21. Remaining limitations and blockers.
22. Complete recommended implementation commit inventory.
23. Final Git status.
24. Recommended Phase 4A GitHub publication steps.

Append the complete prompt, debugging interactions, implementation decisions, actual verification results and report location to AI_LOG.md.

If blocked, still save the report and AI log entry.

In the final response, provide the report paths, implementation status, verification results, exact demo instructions, remaining limitations and confirmation that no commit, push, merge or development database reset occurred.

Stop after Phase 3D and wait for review and approval.
```

### Phase 3D implementation and verification

- Confirmed the expected branch, approved Phase 3C working tree, PostgreSQL readiness and 29 matching migrations. Baseline Jest passed 52 suites and 640 executions. TypeScript passed.
- Added the seed and command using existing tsx, dotenv and Prisma. Deterministic participants and expenses use one UTC snapshot, migrated category IDs and the application's equal-split inputs. Only a concurrent unique conflict at the group insert is eligible for no-op handling after rollback and an existence check.
- In disposable PostgreSQL, deployed 29 migrations and verified two concurrent initial seeds produced one group. Actual Stats returned 24,000 spent against 20,000 budget and excluded the prior-month 4,500. Reruns preserved the complete fixture and simulated edits. A separate participant collision produced exit 1 and rolled back all demo creation. No troubleshooting changes to approved application code were needed.
- Both disposable databases were removed. Development counts and the migration ledger were unchanged, and development had no final-demo group.
- Added two date and totals cases. Focused Jest passed four executions. Full Jest passed 54 suites and 644 executions. TypeScript, formatting, migration status, Prisma validation and Git checks passed. Lint retained the same 21 warnings.
- Saved the [Phase 3D report and exact demo steps](docs/final/PHASE3D_DEMO_SEED_REPORT.md). No commit, push, merge or development database reset occurred. Phase 4A awaits approval.

## Phase 4A final publication review — 2026-12-02

### Complete prompt

```text
# CIS 285 Final Project — Phase 4A Final Publication Review

## Authorization

All planned implementation and feature verification phases have been reviewed and approved.

Selected feature: F3 — Monthly Group Budget.

Repository: CIS285-Final-Ghailey

Expected branch: feature/ghailey-final

Environment: GitHub Codespaces

The user has already committed and pushed the completed Phase 3 implementation.

Perform a final publication, assignment compliance, security and regression review before creating the pull request.

Do not implement additional features.

Do not stage, commit, push, merge or create a pull request. The user will personally perform these operations after reviewing your report.

## Latest user-confirmed Git state

The user executed Git preflight commands and obtained:

- Current branch: feature/ghailey-final.
- Local HEAD: ea9a81c56a42c8cfdcc3eb5ee4a758c4d25c46f2.
- Remote feature branch: ea9a81c56a42c8cfdcc3eb5ee4a758c4d25c46f2.
- Remote main: 5e3ba1a063bd2e53917b2f8e1d840f033d95b044.
- Working tree: clean.
- Local and remote divergence: 0 ahead, 0 behind.

Commit history:

- ea9a81c — Phase 3 - Feature Implementation and Testing
- 0d8115f — Phase 1 & 2 AI Log
- 9cf3da2 — Phase 2 - Existing Architecture and New Feature Design
- 42e360f — Phase 1 - Environment setup Complete and approved
- 5e3ba1a — Initial commit

The earlier unpublished-history issue has been resolved.

Verify the current state independently.

Do not assume that the previous uncommitted implementation inventory remains uncommitted.

## Authoritative documents

Read completely:

- docs/final/feature-plan.md
- docs/final/PHASE1_ENVIRONMENT_REVIEW.md
- docs/final/PHASE2A_ARCHITECTURE_REVIEW.md
- docs/final/PHASE2B_FEATURE_PLAN_REVIEW.md
- docs/final/PHASE3A_IMPLEMENTATION_REPORT.md
- docs/final/PHASE3B_IMPLEMENTATION_REPORT.md
- docs/final/PHASE3C_VERIFICATION_REPORT.md
- docs/final/PHASE3D_DEMO_SEED_REPORT.md
- design/final/architecture.puml
- design/final/data-model.puml
- design/final/sequence.puml
- AI_LOG.md

## Approved baseline

- 54 passing Jest suites.
- 644 passing automated test executions.
- All 510 original test executions preserved.
- 67 new automated test cases across two timezone configurations.
- 16 successful user-confirmed manual feature tests.
- Eight successful user-confirmed demo verification scenarios.
- 29 applied Prisma migrations.
- Successful isolated PostgreSQL integration verification.
- Successful seed concurrency, idempotency and transaction rollback verification.
- Passing TypeScript, lint, formatting and Prisma checks.
- 21 pre-existing lint warnings.
- No known reproducible feature defect.

## User-confirmed demo verification

The user confirmed:

1. npm run seed:demo completed successfully.
2. /groups/final-demo opened successfully.
3. Three participants and four expenses were present.
4. Initial Stats displayed USD 240.00 spent, USD 200.00 budget and Over budget by USD 40.00.
5. Updating the budget to USD 300.00 displayed Under budget.
6. Updating the budget to USD 240.00 displayed At budget.
7. Repeating the seed preserved the edited USD 240.00 budget without duplicating expenses.
8. Restoring the USD 200.00 budget displayed Over budget by USD 40.00.

Record these as user-confirmed browser results.

A fresh Codespace on the merged main branch has not yet been verified.

## Task 1 — Verify Git state

Inspect:

- Repository root and configured remote.
- Current branch and HEAD.
- Working tree and index.
- Actual remote feature and main branches.
- Local and remote divergence.
- Complete commit history.
- Approved design commit chronology.
- Implementation commit contents.

Verify that ea9a81c contains the complete approved Phase 3 implementation.

Compare the implementation commit against the 26-path inventory in the Phase 3D report.

Identify any missing, unexpected or sensitive committed files.

Inspect the complete proposed pull request diff from main to the feature branch.

Confirm that the feature branch can be merged into the user's own main branch.

Do not alter Git history.

## Task 2 — Assignment compliance review

Verify:

- Required feature branch.
- Public repository visibility, where verifiable.
- Architecture diagram.
- Data model diagram.
- Sequence diagram.
- Feature plan.
- Given/When/Then functional requirements.
- Nonfunctional requirement.
- Out-of-scope declaration.
- Database and tRPC design.
- UI design.
- Assignment-required Test results section.
- Required automated tests.
- AI_LOG.md.
- Exact final-demo group ID.
- npm run seed:demo.
- Existing automatic Codespaces seed hook.
- Original LICENSE.
- Original Spliit attribution.

Confirm that no original migration or .devcontainer file was modified relative to the starter commit.

Identify any missing assignment deliverables.

Do not claim that the pull request, fresh Codespace verification, final README, video or submission are already complete.

## Task 3 — Public repository security review

Review the committed changes and complete feature branch history that are already published to GitHub.

Check for:

- Environment files.
- Database credentials.
- Authentication tokens.
- API keys.
- Passwords.
- Personal test-account information.
- Sensitive development logs.
- Generated Prisma output.
- Local databases.
- node_modules.
- Next.js caches.
- Temporary integration harnesses.
- Other unintended files.

Inspect AI_LOG.md and all phase reports for accidental sensitive information.

Do not print secret values.

If a potential secret is detected, report only its location and type.

Because the implementation is already published, clearly identify any confirmed credential exposure requiring immediate revocation or rotation.

Do not delete files or rewrite history without separate approval.

Stop before recommending a merge if a publication security issue remains.

## Task 4 — Final regression verification

Run and record actual results for:

- npm test
- npm run check-types
- npm run lint
- npm run check-formatting
- npx prisma validate
- npx prisma migrate status
- git diff --check

Verify application readiness.

Preserve all 644 existing passing Jest executions.

Report any deviations from the approved baseline.

Do not change source code or tests.

Do not write to the development database or rerun the seed.

## Task 5 — Record final demo browser results

Append a concise user-confirmed browser verification section to:

docs/final/PHASE3D_DEMO_SEED_REPORT.md

Record all eight successful demo scenarios supplied in this prompt.

Preserve the existing implementation and isolated database findings.

Do not claim independent browser execution or fresh Codespace provisioning.

## Task 6 — Prepare final publication documentation

Create:

docs/final/PHASE4A_PUBLICATION_REVIEW.md

Include:

1. Repository and branch verification.
2. Local and actual remote commit state.
3. Approved design commit chronology.
4. Implementation commit inventory.
5. Comparison against the approved 26-path inventory.
6. Complete pull request diff review.
7. Assignment compliance assessment.
8. Security and sensitive-file review.
9. Original migration and Codespaces preservation.
10. Final automated verification results.
11. User-confirmed feature and demo results.
12. Remaining assignment deliverables.
13. Remaining limitations and blockers.
14. Pull request readiness recommendation.
15. Exact commands for committing the final review documentation.
16. Exact push and remote verification commands.
17. Recommended pull request title and description.
18. Recommended merge method preserving design and implementation history.
19. Final Git status.
20. Phase 4B fresh Codespace verification instructions.

Append the complete prompt, findings, verification results and report location to AI_LOG.md.

## Task 7 — Prepare the documentation-only commit

The implementation is already committed.

The only authorized changes during this review are:

- AI_LOG.md
- docs/final/PHASE3D_DEMO_SEED_REPORT.md
- docs/final/PHASE4A_PUBLICATION_REVIEW.md

Provide an exact git add command for these three files.

Recommend the commit message:

Phase 4A - Final publication review and demo verification

Do not actually stage or commit anything.

## Restrictions

- No new feature implementation.
- No production source changes.
- No test changes.
- No dependency or lockfile changes.
- No Prisma schema or migration changes.
- No .devcontainer changes.
- No database writes or resets.
- No removal of original LICENSE or Spliit attribution.
- No branch creation.
- No staging.
- No commits.
- No pushes.
- No pull request creation.
- No merges.
- No force-push, rebase or history rewriting.
- No exposure of secrets.

Preserve all existing user work.

If blocked, still save the review report and AI log entry.

In your final response, provide the saved report paths, actual verification results, pull request readiness, changed files, remaining limitations and confirmation that no commit, push or merge occurred.

Stop and wait for review.
```

### Phase 4A findings and verification

- Verified local HEAD and the actual remote feature branch at `ea9a81c` and actual remote main at `5e3ba1a`. GitHub confirms the repository is public and allows merge commits. The Phase 3 commit matches the 26-path inventory exactly and the full published comparison has 32 paths.
- Reviewed five published commits for credential patterns and unintended files. Starter defaults, environment lookups and fixture matches were classified without recording values. No confirmed active credential exposure or unexpected committed file was identified. The original migrations, Codespaces setup, MIT LICENSE and Spliit attribution are preserved.
- Full Jest passed 54 suites and 644 executions. TypeScript, formatting, Prisma validation and status, and Git whitespace checks passed. Lint retained 21 pre-existing warnings. Local readiness returned HTTP 200.
- Appended eight user-confirmed browser demo checks to the [Phase 3D report](docs/final/PHASE3D_DEMO_SEED_REPORT.md). Prior user-confirmed feature results and isolated PostgreSQL verification remain separate. Fresh merged-main Codespace, final README, video and submission remain pending.
- During the review, an external commit `a0d735c` advanced both local and live remote feature refs. Compared it to `ea9a81c` and verified that its only change was the Phase 3D browser appendix. The remaining working tree contains only the AI log and the new publication report.
- Saved the [Phase 4A publication review](docs/final/PHASE4A_PUBLICATION_REVIEW.md), including the exact documentation commit and push commands, proposed pull request text and fresh Codespace verification steps. Only the three approved documentation paths received review updates. The agent performed no staging, commit, push, pull request creation or merge.


## Phase 4C final README and submission review — 2026-12-02

### Complete prompt

```text
# CIS 285 Final Project — Phase 4C Final README and Submission Preparation

## Authorization

Repository: GhaileyStu/CIS285-Final-Ghailey

Repository root: /workspaces/CIS285-Final-Ghailey

Expected branch: main

Approved feature: F3 — Monthly Group Budget

University: University of Michigan–Dearborn

Course: CIS 285 Software Engineering Tools

The feature implementation is complete, and the user has confirmed all 17 fresh Codespace acceptance scenarios passed.

Perform final README preparation and submission readiness review only.

Do not implement additional features.

Do not stage, commit, push, merge or create pull requests.

## Task 1 — Review existing documentation

Read:

- README.md
- LICENSE
- AI_LOG.md
- docs/final/feature-plan.md
- docs/final/PHASE3A_IMPLEMENTATION_REPORT.md
- docs/final/PHASE3B_IMPLEMENTATION_REPORT.md
- docs/final/PHASE3C_VERIFICATION_REPORT.md
- docs/final/PHASE3D_DEMO_SEED_REPORT.md
- docs/final/PHASE4A_PUBLICATION_REVIEW.md
- docs/final/PHASE4B_FRESH_CODESPACE_REPORT.md
- design/final/architecture.puml
- design/final/data-model.puml
- design/final/sequence.puml

Inspect the repository's current Git status, commit history, package scripts and existing Codespaces configuration.

If the Phase 4B report is missing, identify that limitation. Do not fabricate final regression results or claim that missing verification was completed.

Preserve all existing user work.

## Task 2 — Add the final project README section

Add a new section at the very top of README.md titled:

# CIS 285 Final Project

Include:

- University of Michigan–Dearborn.
- CIS 285 Software Engineering Tools.
- Student name, using the actual verified name from existing project documentation. If unavailable, request confirmation rather than inventing a name.
- Selected feature: F3 — Monthly Group Budget.
- A concise explanation of the implemented feature.
- Clear instructions for the instructor or grader.
- Links to the feature plan, architecture diagram, data model diagram, sequence diagram, merged pull request and AI_LOG.md.
- Appropriate credit to the original Spliit project.

Preserve the original README content below the new section. Do not remove existing attribution, badges, images, links or licensing information.

## Task 3 — Explain the implemented feature

Explain that the monthly budget feature allows group members to:

- Configure a monthly spending budget.
- Update or clear an existing budget.
- View current UTC-calendar-month spending.
- Compare spending against the configured budget.
- See Under budget, At budget and Over budget states.
- Receive an informational warning when spending exceeds the budget.
- Continue recording expenses even when over budget.

Explain that the budget uses current-month eligible expenses rather than the selected Stats date range.

Mention that invalid amounts are rejected and that amounts are stored using integer minor currency units.

Keep the explanation accessible to a grader who has not previously reviewed the implementation.

## Task 4 — Provide fresh Codespace startup instructions

Write a numbered quick-start guide:

1. Open the public project repository.
2. Ensure the main branch is selected.
3. Select Code, Codespaces, and Create codespace on main.
4. Wait for Codespaces initialization to finish.
5. Explain that the existing setup installs dependencies, initializes PostgreSQL, deploys Prisma migrations, generates Prisma Client and invokes the demonstration seed.
6. Open the forwarded port 3000 if the application is already running.
7. If the development server is not running, open a terminal and run:

   npm run dev

8. Open the Ports tab and use the globe icon next to port 3000.
9. Append /groups/final-demo to the forwarded application URL.

Do not hardcode the student's temporary Codespace hostname. Every grader will receive a different forwarded URL.

Do not claim that development server startup was fully automatic during the student's fresh Codespace verification.

Do not instruct the grader to manually reinstall dependencies, reset PostgreSQL or rerun migrations as routine startup steps.

## Task 5 — Mandatory Codespaces port troubleshooting

Include a clearly visible subsection immediately after the quick-start instructions titled:

### Troubleshooting: Codespaces 502 Bad Gateway

This section is mandatory because the student encountered a persistent 502 error during fresh Codespace verification.

Provide the following exact troubleshooting sequence:

1. Open the terminal running the development server.
2. Press Ctrl+C to stop the server if it is running.
3. Open the Ports tab.
4. Right-click port 3000 and select Stop Forwarding Port.
5. Restart the application with:

   npm run dev -- --hostname 0.0.0.0 --port 3000

6. Wait for the Next.js Ready message.
7. Return to the Ports tab.
8. If port 3000 was not automatically forwarded, select Forward a Port and enter 3000.
9. Ensure the port protocol is HTTP.
10. Open the forwarded application using the globe icon.
11. Navigate to /groups/final-demo.

Keep port visibility private. Public port visibility is not required.

If the problem persists, instruct the grader to open a second terminal and run:

   curl -I http://localhost:3000

   curl -I http://localhost:3000/groups/final-demo

   npx prisma migrate status

Explain the expected results:

- Both HTTP requests return 200 OK.
- Prisma reports that the database schema is up to date.
- The verified project contains 29 migrations.

State that this workaround successfully restored browser accessibility during the student's fresh Codespace acceptance testing.

State that the exact underlying cause of the initial 502 was not independently established.

Do not suggest that the monthly budget implementation caused the 502.

Do not claim that no manual startup intervention was needed.

No application source changes, dependency reinstallation, database resets or migration repairs were necessary to resolve the observed issue.

## Task 6 — Provide a reproducible grader demonstration

Document the automatically seeded demonstration group:

- Group ID: final-demo.
- Group name: CIS 285 Final Project — Monthly Budget Demo.
- Currency: USD.
- Participants: Ada, Bruno and Chiara.

Include the demonstration expenses:

| Expense | Amount |
| --- | ---: |
| Groceries | $80.00 |
| Dinner | $100.00 |
| Transportation | $60.00 |
| Previous Month Expense | $45.00 |
| All-time total | $285.00 |

Explain that a newly initialized demonstration group contains $240.00 in current-month spending and $45.00 in previous-month spending.

The initial monthly budget is $200.00.

Provide the following grader walkthrough:

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Open /groups/final-demo | Three participants and four expenses |
| 2 | Open Stats | $240 spent, $200 budget, $40 over budget |
| 3 | Open group settings and set budget to 300 | $60 remaining, Under budget |
| 4 | Set budget to 240 | At budget |
| 5 | Attempt to save 200.001 | Invalid amount rejected |
| 6 | Restore budget to 200 | Over budget by $40 |
| 7 | Refresh Stats | Budget remains saved |

Explain that the previous-month expense is excluded from current-month budget spending.

Explain that changing the Stats date range does not change the current-month budget calculation.

Explain that the initial expected amounts assume a newly seeded, unmodified demonstration group in the UTC month in which it was created.

## Task 7 — Document the seed command

Include:

   npm run seed:demo

Explain:

- The existing Codespaces setup automatically invokes this command when initializing the environment.
- The grader should not need to run it manually during successful fresh provisioning.
- The command can be rerun to verify idempotency.
- Existing demonstration data and user edits are preserved.
- Rerunning the seed does not create duplicate participants or expenses.
- Rerunning the seed does not reset an existing group's budget.
- Rerunning the seed does not roll existing expense dates forward into a new month.

Do not execute the seed during this documentation phase.

## Task 8 — Document automated verification

Provide commands for the grader:

   npm test

   npm run check-types

   npm run lint

   npm run check-formatting

   npx prisma validate

   npx prisma migrate status

Use the latest independently verified results from the available reports.

Previously verified baseline:

- 54 passing Jest suites.
- 644 passing test executions.
- 510 original baseline executions preserved.
- 67 new test cases executed across two timezone configurations.
- 21 pre-existing lint warnings.
- 29 applied Prisma migrations.

Clearly distinguish unique test cases from test executions.

Record that all 17 fresh Codespace acceptance scenarios passed according to the user's confirmation.

Do not claim final main-branch automated regression results unless supported by actual verification evidence.

## Task 9 — Include required project links

Add working relative links to:

- docs/final/feature-plan.md
- design/final/architecture.puml
- design/final/data-model.puml
- design/final/sequence.puml
- AI_LOG.md
- docs/final/PHASE4B_FRESH_CODESPACE_REPORT.md, if present.

Identify and verify the actual merged pull request URL.

Do not invent a pull request number.

Include a concise note explaining the use of AI-assisted development and link to AI_LOG.md.

Preserve and acknowledge the original Spliit project and MIT license.

Do not invent a demonstration video URL. The video will be recorded separately.

## Task 10 — Review README usability

Verify that:

- The CIS 285 section appears at the top.
- The grader can identify the selected feature immediately.
- Startup instructions are clear.
- The 502 troubleshooting procedure is easy to locate.
- The successful network-binding command is exact.
- The port-forwarding reset procedure is included.
- No temporary Codespace hostname is hardcoded.
- Demonstration steps are reproducible.
- Expected results match the implementation.
- Relative links resolve to existing repository files.
- The merged pull request link is accurate.
- Original README content is preserved.
- Original attribution and LICENSE are preserved.
- No credentials or private environment values are exposed.

Run git diff --check.

## Task 11 — Save a reviewable report

Create:

docs/final/PHASE4C_README_SUBMISSION_REVIEW.md

Include:

1. Executive summary.
2. README changes.
3. Assignment requirement coverage.
4. Fresh Codespace quick-start instructions.
5. Exact 502 troubleshooting instructions.
6. Demonstration walkthrough verification.
7. Automated testing documentation.
8. Project link verification.
9. Original README and attribution preservation.
10. Outstanding submission requirements.
11. Missing or unverified information.
12. Final Git status.
13. Exact recommended documentation commit inventory.
14. Final README readiness recommendation.
15. Recommended 3–5 minute demonstration video outline.

Append the complete prompt, actual findings, results and report location to AI_LOG.md.

## Restrictions

Only these files may be created or modified during this phase:

- README.md
- AI_LOG.md
- docs/final/PHASE4C_README_SUBMISSION_REVIEW.md

Preserve any existing uncommitted Phase 4B documentation.

Do not modify:

- Application source code.
- Tests.
- Dependencies.
- Lockfiles.
- Prisma schema.
- Existing migrations.
- Seed scripts.
- .devcontainer configuration.
- LICENSE.
- Existing architecture or design documents.

Do not perform database writes or resets.

Do not stage, commit, push, merge or rewrite Git history.

Do not create a new branch or pull request.

Save the report even if a blocker is discovered.

In your final response, provide:

- README summary.
- Exact troubleshooting section added.
- Verified project links.
- Saved report paths.
- Assignment readiness assessment.
- Outstanding requirements.
- Changed file inventory.
- Confirmation that no commit or push occurred.

Stop and wait for user review.
```

### Phase 4C findings and verification

- Started with a clean `main` checkout at `14eed67`, equal to the locally recorded `origin/main`. GitHub’s pull request API confirmed [PR #1](https://github.com/GhaileyStu/CIS285-Final-Ghailey/pull/1) merged from `feature/ghailey-final` to `main` at the exact local SHA.
- Prepended grader instructions covering the F3 behavior, provisioning, private HTTP port recovery, demo and seed rerun behavior. Static inspection of the Stats card confirmed that $60 remaining is the difference between the displayed amounts at a $300 budget. The card displays Under budget. The original README and MIT License were preserved byte for byte.
- The user confirmed all 17 fresh Codespace acceptance scenarios and supplied the successful recovery sequence. The Phase 4B report is absent and the initial 502 cause is unverified. Phase 4A independently recorded 54 suites and 644 passing executions, including 510 baseline executions and 134 executions from 67 new cases run in two timezones. TypeScript, formatting and Prisma validation passed, lint had 21 pre-existing warnings, and 29 migrations were applied. The automated baseline predates the merge.
- Requested confirmation of the student’s full name because the available documentation and Git history identify only the GitHub account. The final video remains pending. No new automated regression, seed or database operations ran.
- Verified the relative README links and ran `git diff --check`. Saved the [Phase 4C README and submission review](docs/final/PHASE4C_README_SUBMISSION_REVIEW.md). Only README.md, AI_LOG.md and the review report changed. No staging, commit, push, merge or pull request creation occurred.

### Phase 4C follow-up

The user requested that the README omit the student name. Removed the student line and updated the review report to close the name confirmation item.
