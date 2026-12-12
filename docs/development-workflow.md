# Development workflow

How work goes from an idea to a merged change. Most steps are backed by something in the repository (issue template, git hooks, CI and the rules in `AGENTS.md`). The pull request format, the merge method and closing the issue from the pull request (sections 8 and 9) are conventions defined here. A step that depends on tooling not in place yet names the issue that adds it, e.g. "(#3)", as in `AGENTS.md`.

```mermaid
flowchart LR
  A[Plan with grill-me] --> B[Create issues]
  B --> C[Pick an issue]
  C --> D[Create a branch]
  D --> E[Implement and test]
  E --> F[Commit]
  F --> G[Push]
  G --> H[Pull request and CI]
  H --> I[Merge closes the issue]
```

## 1. Plan with `grill-me`

Before creating tasks, run the `/grill-me` skill (a user-level skill, not shipped with this repository) and describe the feature, page or decision to plan. It interviews you one question at a time, walks down each branch of the decision tree, gives a recommended answer for every question and explores the codebase instead of asking whenever the code can answer.

The output of that session is a set of decisions. Turn them into tasks, each one small enough to fit in a single pull request. The modernization issues (#2 to #12) came from [`modernization-spec.md`](./modernization-spec.md).

## 2. Create the issues

Create each task from the **Tarefa** template (`.github/ISSUE_TEMPLATE/task.md`), in the GitHub UI or with `gh issue create`. Issues are written in Portuguese (see Language in [`AGENTS.md`](../AGENTS.md)), so the template sections are too:

| Section  | What goes in it                                                                                                                                                      |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contexto | Why the task exists and the current state. Describe the problem, not the solution.                                                                                   |
| Tarefas  | A checklist with one verifiable deliverable per item. Use `code` for routes, files and components. Ask only for tests of our own logic (see Testing in `AGENTS.md`). |
| Notas    | Optional. Decisions already made, what is **not** part of the issue and which issues it depends on (`Depende de #<n>`). Remove if empty.                             |

Then:

- Write the title as a short summary in Portuguese, for example `Páginas de entradas e saídas`.
- Record dependencies in Notas, so the order of work is explicit.

## 3. Pick an issue

Take the lowest-numbered open issue whose dependencies (the `Depende de #<n>` lines in Notas) are already closed. Read the whole issue, including Notas, before starting.

When an AI agent picks the issue, it presents a summary of the plan (branch, steps, files and open decisions) and waits for explicit approval before changing anything (see Task Rules in [`AGENTS.md`](../AGENTS.md)).

## 4. Create a branch

Never work on `main`. Branch names follow `<scope>/<title>#<issue>` (see Branch Rules in [`AGENTS.md`](../AGENTS.md)). Quote the name, since `#` is special in shells:

```bash
git switch main && git pull
git switch -c 'feat/incomes-page#12'
```

## 5. Implement and test

- Use the Context7 MCP for the documentation of any library, framework or CLI (Vue, Vue Router, Pinia, VeeValidate, Zod, Firebase, Vite...), and the Vuetify MCP for Vuetify component APIs and the v3 → v4 migration.
- Adding a shared component or a page's private one? Use the `new-component` skill.
- Designing or reshaping UI? Use the `frontend-design` skill, keeping Vuetify components and utility classes over custom CSS (see Components in [`AGENTS.md`](../AGENTS.md)).
- After changing anything under `src/components`, `src/pages` or `src/layouts`, run the `ui-reviewer` subagent.
- Check a UI change in the browser with the Playwright MCP, against `pnpm dev` and the Firebase emulators (#8). `pnpm db:seed` creates a verified user with sample data.
- Install dependencies with `pnpm add -E <pkg>` (or `pnpm add -D -E <pkg>`), so versions stay pinned (#3).
- Add or update tests alongside the code: unit tests as `src/**/*.test.ts` (Vitest, #5) and end-to-end tests in `src/tests/e2e` (Playwright, #11). Test only our own logic (see Testing in [`AGENTS.md`](../AGENTS.md)); a task asking for any other test is dropped.
- If the task changes a convention, update `AGENTS.md` and `README.md` in the same branch.
- Before committing, run the `review-copy` skill on the diff to review naming, comments, test descriptions and UI copy.

Check locally before committing:

```bash
pnpm type-check && pnpm eslint:check && pnpm prettier:check && pnpm spell:check && pnpm test
```

Until #3, the equivalent is `npm run lint && npm run prettier:check && npm run build` (`lint` already fixes what it can, and `build` includes the type-check).

## 6. Commit

Follow the Commit Rules in [`AGENTS.md`](../AGENTS.md): English, imperative, lowercase, with a body and an `Issue: #<number>` line. Type the plain prefix (`feat: ...`) and the `commit-msg` hook adds the emoji (#3); until then, type the emoji yourself.

- Keep each commit a single logical change.
- Body lines are limited to 100 characters by `commitlint`; a longer line rejects the commit (#3).
- `pre-commit` runs `lint-staged` (ESLint, Prettier, cspell and `vitest related`) on the staged files (#3, #5).
- Stage only the files that belong to the change.

## 7. Push

```bash
git push -u origin 'feat/incomes-page#12'
```

`pre-push` runs `pnpm type-check` (#3) and the Playwright suite (#11). The push is rejected if either fails.

## 8. Open the pull request

Open a pull request against `main` (`gh pr create` or the GitHub UI), in English:

- **Title:** a short summary of the change.
- **Body:** the template in `.github/pull_request_template.md`: a `Summary` (what changed and why), a `Test plan` (what was checked) and `Closes #<issue>` so that merging closes the issue.
- **CI** (`.github/workflows/ci.yml`) runs commitlint over the PR's commits, type-check, ESLint, Prettier, cspell, the unit tests and the e2e tests (#3, #5, #11). Everything must be green.
- **Vercel** builds a preview deployment of the pull request; check the change there when it touches the UI.

## 9. Merge and close

1. In the issue, tick every completed checklist item (`- [x]`). Do not close an issue with unchecked items unless they were dropped or moved, and say so in a comment.
2. Merge with **Create a merge commit** (or **Rebase and merge**). Both keep every commit of the pull request as it was linted by CI. The merge commit itself (`Merge pull request #...`) is created on `main` after CI runs, so it is never checked by `commitlint` and does not need to follow the Commit Rules.
3. If the pull request changed `firestore.rules`, publish them with `pnpm exec firebase deploy --only firestore:rules`; if it needs a data migration, run its script in `scripts/` with a `.env.production.local` (#8).
4. Delete the branch, then update the local `main`:

   ```bash
   git switch main && git pull
   git branch -d 'feat/incomes-page#12'
   ```

5. Confirm the issue is closed as completed.

## Changes without an issue

Documentation or workflow changes that have no issue also have no branch name to follow. Commit them to `main` only when that was agreed explicitly. CI only runs on pull requests (#3), so the git hooks are the only gate for these.
