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
