# CIS 285 Final Project — Phase 4C README and Submission Review

## 1. Executive summary

The README now opens with a grader guide for F3 — Monthly Group Budget on merged `main`. GitHub confirms pull request #1 merged into `main` at local HEAD `14eed67`. The student confirmed all 17 fresh Codespace scenarios passed. The available independent automated baseline comes from Phase 4A before the merge.

## 2. README changes

The new section identifies the university, course and feature, explains budget behavior, and gives the grader startup, recovery, demo, seed and verification steps. Project links, AI disclosure and upstream credit appear before the preserved starter README. The student requested that the README omit their name.

## 3. Assignment requirement coverage

| Area | Review outcome |
| --- | --- |
| Project identity | University of Michigan–Dearborn, CIS 285 Software Engineering Tools and F3 are at the top. The student requested that their name be omitted. |
| Feature | Configure, update and clear, UTC month spending, range independence, three comparison states, informational warning, continued expense entry, validation and integer minor units are covered. |
| Grader access | Fresh Codespace instructions, private forwarded port 3000, demo path and the 502 recovery sequence are included. |
| Demonstration | Fixture, seven-step walkthrough and seed idempotency are covered. |
| Verification | Phase 4A automated results and student-confirmed fresh acceptance are attributed to their sources. |
| Submission materials | Design, plan, merged PR, AI log and MIT credit are linked. Video remains outstanding. |

## 4. Fresh Codespace quick start

1. Open the [public project repository](https://github.com/GhaileyStu/CIS285-Final-Ghailey).
2. Ensure the `main` branch is selected.
3. Select **Code** → **Codespaces** → **Create codespace on main**.
4. Wait for Codespaces initialization to finish. To see progress, open the command palette and select **Codespaces: View Creation Log**.
5. The Codespaces setup initializes PostgreSQL, installs dependencies, deploys Prisma migrations, generates Prisma Client, and invokes the demonstration seed.
6. If the application is already running, open forwarded port **3000**.
7. If the development server is not running, open a terminal and run:

   ```bash
   npm run dev
   ```

8. Open the **Ports** tab and use the globe icon next to port **3000**.
9. Append `/groups/final-demo` to your Codespace’s forwarded application URL.

The Compose configuration starts PostgreSQL. The post-create script waits for PostgreSQL and installs dependencies. The package postinstall hook deploys migrations and generates Prisma Client, then the post-create script invokes the seed. The post-attach command attempts to start the server. Fresh acceptance required manual intervention.

## 5. Exact 502 troubleshooting instructions

### Troubleshooting: Codespaces 502 Bad Gateway

1. Open the terminal running the development server.
2. Press **Ctrl+C** to stop the server if it is running.
3. Open the **Ports** tab.
4. Right-click port **3000** and select **Stop Forwarding Port**.
5. Restart the application with:

   ```bash
   npm run dev -- --hostname 0.0.0.0 --port 3000
   ```

6. Wait for the Next.js **Ready** message.
7. Return to the **Ports** tab.
8. If port **3000** was not automatically forwarded, select **Forward a Port** and enter `3000`.
9. Ensure the port protocol is **HTTP**. Keep port visibility **Private**.
10. Open the forwarded application using the globe icon.
11. Navigate to `/groups/final-demo`.

If the problem persists, open a second terminal and run:

```bash
curl -I http://localhost:3000
curl -I http://localhost:3000/groups/final-demo
npx prisma migrate status
```

Both HTTP requests should return **200 OK**, and Prisma should report that the database schema is up to date. The verified project contains **29 migrations**.

The student confirmed that this workaround restored browser access during fresh Codespace acceptance testing. The exact underlying cause of the initial 502 remains unverified. The server restart and port-forwarding reset were sufficient. Application source changes, dependency reinstallation, database resets, and migration repairs were unnecessary.

## 6. Demonstration walkthrough verification

Compared the walkthrough to the seed fixtures, settings validation, Stats card and UTC calculation. The seeded group starts at $240.00 current-month spending and a $200.00 limit, with $45.00 dated to the prior month. The $300 setting yields Under budget, and the $60 difference is calculated from the displayed amounts. The UI displays the Under budget label and the spent and budget amounts. At $240 the status is At budget, USD rejects the third decimal in `200.001`, and restoring $200 yields the $40 warning. The previous-month expense and the Stats date selector leave the current-month amount unaffected. Phase 3D documents database seed checks and prior user-confirmed browser results. Phase 4C performed a static review and ran no seed or browser walkthrough. [Phase 3D demo seed report](PHASE3D_DEMO_SEED_REPORT.md)

## 7. Automated testing documentation

README lists Jest, TypeScript, lint, formatting, Prisma validation and migration-status commands. Phase 4A reports 54 passing suites and 644 passing executions, comprising 510 original executions and 134 executions of 67 new cases across two timezones. TypeScript, formatting and Prisma validation passed. Lint passed with 21 pre-existing warnings. Prisma reported 29 applied migrations and an up-to-date schema. Static inspection counted 29 migration directories. [Phase 4A publication review](PHASE4A_PUBLICATION_REVIEW.md)

## 8. Project link verification

- Resolved the README’s relative targets for the [feature plan](feature-plan.md), [architecture](../../design/final/architecture.puml), [data model](../../design/final/data-model.puml), [sequence](../../design/final/sequence.puml), [AI log](../../AI_LOG.md), [Phase 4A report](PHASE4A_PUBLICATION_REVIEW.md) and [MIT License](../../LICENSE).
- GitHub’s API returned `merged: true`, base `main`, head `feature/ghailey-final` and merge SHA `14eed67da5b2800c4ba3d70745160141e700e01e`, matching local HEAD. [Merged pull request #1](https://github.com/GhaileyStu/CIS285-Final-Ghailey/pull/1)
- The Phase 4B report path is absent, so the README omits its link.

## 9. Original README and attribution preservation

The original README is retained byte for byte below the new section, including badges, images, links, and Spliit attribution. The tracked MIT License matches HEAD. The new grader material includes only localhost diagnostics and the public repository URL for setup, with no personal forwarded hostname, credentials or private environment values.

## 10. Outstanding submission requirements

Review the documentation, record the 3–5 minute demonstration video, and submit the repository and video through the course’s submission process. Publishing the reviewed documentation remains a separate user action. Add the Phase 4B link if the report is later made available.

## 11. Missing or unverified information

The Phase 4B report is absent from this checkout. All 17 fresh Codespace scenarios are student-confirmed. Independent post-merge regression results and the exact initial 502 cause remain unverified. The video will be recorded separately.

## 12. Final Git status

```text
## main...origin/main
 M AI_LOG.md
 M README.md
?? docs/final/PHASE4C_README_SUBMISSION_REVIEW.md
```

HEAD remains `14eed67`, matching the locally recorded `origin/main`. The index is empty. `git diff --check` passed. No staging, commit, push, branch change, merge, pull request creation, seed, or database write occurred.

## 13. Exact recommended documentation commit inventory

| Path | Change |
| --- | --- |
| `README.md` | Modified, grader section prepended |
| `AI_LOG.md` | Modified, full Phase 4C prompt and findings appended |
| `docs/final/PHASE4C_README_SUBMISSION_REVIEW.md` | Added |

## 14. Final README readiness recommendation

Ready for user review. The grader can follow the walkthrough using the documented startup and recovery steps. Final submission remains pending the video and course submission.

## 15. Recommended 3–5 minute demonstration video outline

- **0:00–0:30** — Introduce the course, F3, the public repository and the merged PR. Show where to start a fresh Codespace and find the 502 recovery steps.
- **0:30–1:15** — Open the seeded group in a prepared Codespace. Show the participants, four expenses and initial $40 over-budget warning.
- **1:15–2:30** — Save $300 and $240 to show Under and At budget. Attempt $200.001 to show validation, restore $200 and refresh Stats.
- **2:30–3:15** — Change the Stats date range, explain UTC month inclusion, and show that expense recording remains available over budget.
- **3:15–3:45** — Point to the diagrams, verification results and AI log.
