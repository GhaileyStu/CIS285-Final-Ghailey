# CIS 285 Final Project — Phase 2A Architecture Review

## Starting repository state

The Codespaces checkout was `/workspaces/CIS285-Final-Ghailey`, on `feature/ghailey-final` at `5e3ba1a`, equal to the locally recorded `origin/feature/ghailey-final`. The configured remote was `https://github.com/GhaileyStu/CIS285-Final-Ghailey`. The two Phase 1 documents were untracked and there were no tracked changes. This review compares against the local upstream ref.

## Source inspected

- App Router and UI — `src/app/layout.tsx`, `src/app/cached-functions.ts`, `src/app/groups/[groupId]/layout.tsx`, `src/app/groups/[groupId]/page.tsx`, and `page.client.tsx`, `create/page.tsx`, `create-expense-form.tsx`, and `expense-form.tsx` within `src/app/groups/[groupId]/expenses/`.
- Transport — `src/trpc/client.tsx`, `src/trpc/init.ts`, and `src/app/api/trpc/[trpc]/route.ts`.
- Routing — `src/trpc/routers/_app.ts`, `src/trpc/routers/groups/index.ts`, `src/trpc/routers/groups/get.procedure.ts`, `src/trpc/routers/groups/expenses/index.ts`, `src/trpc/routers/groups/expenses/create.procedure.ts`, and `src/trpc/routers/categories/list.procedure.ts`.
- Validation and persistence — `src/lib/schemas.ts`, `src/lib/api.ts`, `src/lib/prisma.ts`, `prisma/schema.prisma`, and migration SQL for the category, document and recurrence relations.

## Architecture design

The [component diagram](../../design/final/architecture.puml) separates browser execution from the server inside the Next.js application. The root layout mounts `TRPCProvider`. Browser hooks use TanStack Query and tRPC's `httpBatchLink` at `/api/trpc`. The server route delegates to `fetchRequestHandler`, which dispatches through the root router and nested procedures. The group layout's metadata read illustrates a server-side call to business logic through `cached.getGroup`. Form validation appears as a shared module because the expense form and tRPC procedure import the same schema. Business logic invokes the generated Prisma client through `src/lib/prisma.ts`, and its `PrismaPg` adapter is the database boundary. The diagram focuses on the path used by expenses and omits unrelated integrations.

## Data model design and verification

The [class diagram](../../design/final/data-model.puml) reproduces Prisma names, field types, nullable markers, arrays, defaults and database type annotations. It marks relation-defining scalar fields as FK, includes the compound key for `ExpensePaidFor`, and shows the current-frame unique key and recurrence indexes. The enum definitions reproduce all members in schema order.

| Model | Fields checked |
| --- | ---: |
| Group | 10 |
| Participant | 6 |
| Expense | 22 |
| ExpensePaidFor | 5 |
| Category | 4 |
| ExpenseDocument | 6 |
| RecurringExpenseLink | 7 |
| Activity | 8 |
| **Total** | **68** |

The three enums match `SplitMode` (4 values), `RecurrenceRule` (5), and `ActivityType` (6).

| Prisma association | Multiplicity at the named ends | Deletion rule |
| --- | --- | --- |
| Group – Participant | 1 group per participant, 0..* participants per group | Cascade |
| Group – Expense | 1 group per expense, 0..* expenses per group | Cascade |
| Group – Activity | 1 group per activity, 0..* activities per group | Cascade |
| Participant – Expense | 1 payer per expense, 0..* paid expenses per participant | Cascade |
| Category – Expense | 0..1 category per expense in the Prisma API, 0..* expenses per category | Migration SQL requires `categoryId` and restricts deletion of referenced categories |
| Expense – ExpensePaidFor | 1 expense per split entry, 0..* split entries per expense | Cascade |
| Participant – ExpensePaidFor | 1 beneficiary per split entry, 0..* split entries per participant | Cascade |
| Expense – ExpenseDocument | 0..1 expense per document, 0..* documents per expense | Migration SQL sets `expenseId` to null |
| Expense – RecurringExpenseLink | 1 current-frame expense per link, 0..1 current-frame link per expense | Cascade |

The recurring relationship is owned by `RecurringExpenseLink.currentFrameExpenseId`. `RecurringExpenseLink.groupId`, `Expense.recurringExpenseLinkId`, and `Activity.participantId` and `expenseId` are scalar fields. The diagram has no association edges for those fields. The category and document deletion details are corroborated by `prisma/migrations/20240108194443_add_categories/migration.sql` and `prisma/migrations/20240128193431_update_documents/migration.sql`.

## Add expense trace and transaction boundary

[Feature plan Section 1](feature-plan.md) follows the expense-list link through the App Router page, group and category queries, browser form validation and the tRPC mutation. The server parses the Zod input before `createExpense` reads the group and checks payer and beneficiary membership. The awaited `logActivity` calls `prisma.activity.create` first. The separate `prisma.expense.create` call then includes the beneficiary rows, document rows and optional recurrence link as nested writes. These two Prisma calls have no enclosing transaction. A failure of the expense write can therefore leave the already recorded activity. On success, the returned expense ID completes the mutation, and the form wrapper invalidates expense and statistics queries and navigates to the group route, which redirects to its expense list.

## Verification and scope

- Compared the diagram source against the schema for field names and types, key constraints, enum members and association ends. Checked documentation references and diagram link targets against the checkout.
- Reviewed PlantUML structure statically, including package boundaries, aliases, association targets, multiplicities and diagram delimiters. The VS Code PlantUML extension bundles a JAR, but a Java runtime and Graphviz were unavailable. Local parser and rendering checks could not run.
- For manual preview in an existing PlantUML-capable VS Code environment, open each `.puml` file and select **PlantUML: Preview Current Diagram** from the Command Palette. Inspect the browser/server boundary, all member rows and the association end labels.
- `git diff --check` passed. A separate whitespace check covered the untracked documentation, which Git's tracked diff does not inspect.
- The two existing-system diagrams and Section 1 cover Step 2 Part A. This was a static source review, with no browser flow replay or database schema introspection. The historical expense-route 404 remains unexplained.

## File and working tree review

| Phase 2A path | Change |
| --- | --- |
| `design/final/architecture.puml` | Created |
| `design/final/data-model.puml` | Created |
| `docs/final/feature-plan.md` | Created with Section 1 |
| `docs/final/PHASE2A_ARCHITECTURE_REVIEW.md` | Created |
| `AI_LOG.md` | Appended the complete prompt, results and locations |

The checkout remained on `feature/ghailey-final`. During the review, HEAD advanced to `42e360f` (`Phase 1 - Environment setup Complete and approved`), one commit ahead of the locally recorded upstream. That commit, made outside this review, adds only the Phase 1 report. Git lists the four new deliverables and the appended log as untracked. The Phase 1 report and original log entry were preserved byte for byte. The final working tree has no tracked modifications, and the full diff from the starting commit contains no application source changes.

## Recommended next action

Review the diagrams and Section 1, preview both diagrams in a PlantUML-capable environment, and approve Phase 2A before starting Phase 2B.

## User-confirmed rendering

Before approving Phase 2A, the user rendered both existing-system PlantUML diagrams with a browser-based renderer and confirmed that both looked correct. This was user-confirmed visual verification. The local rendering checks described above remain unexecuted. The browser-based check required neither Java nor Graphviz, and the PlantUML extension preview was not used.
