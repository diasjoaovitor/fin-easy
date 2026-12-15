# AGENTS.md

Guidance for AI agents (Claude Code and others) working in this repository. `CLAUDE.md` only imports this file.

This file describes the **target state** of the project, as planned in [`docs/modernization-spec.md`](./docs/modernization-spec.md). A convention that doesn't hold in the code yet names the issue that implements it, e.g. "(#12)". Until that issue is merged, follow the code as it is for that point, and don't implement a convention that belongs to another issue as part of an unrelated task.

## Project Conventions

### Scope

This is **FinEasy**, a personal finance web app: each user records incomes and expenses, simple or recurring (`@rschedule`), browses them by month and sees the wallet balance of the period. The stack: Vue 3 + TypeScript + Vite + Vuetify, with Firebase (Auth + Firestore) as the backend, Pinia, VeeValidate and Zod. There is no server of our own: the browser talks to Firestore directly, and `firestore.rules` is what keeps each user's data private.

### Language

- **Portuguese (pt-BR):** GitHub issues (titles and bodies), the issue template, `README.md` and everything users see: UI copy, alerts, validation and error messages (`message`/`action`) and route segments (`/entrar`, `/cadastro`, `/redefinir-senha`, `/verificar-email`, `/entradas`, `/saidas`), since the URL is part of the UI.
- **English:** code (identifiers and comments), test descriptions, commit messages, branch names, pull requests (title and body), `AGENTS.md`, `docs/` and the AI setup under `.claude/`. `docs/modernization-spec.md` is the exception: it is the pt-BR planning document the issues came from, and stays as it is.

### Package manager

- Use **pnpm** only (never npm/yarn/npx).
- Versions are pinned exact (no `^`/`~`) for `dependencies` and `devDependencies` in `package.json`. Install new deps with `pnpm add -E <pkg>` (or `pnpm add -D -E <pkg>`) — never hand-edit version strings.
- `-E` only takes effect when no version is given. `pnpm add -E <pkg>@<version>` and packages already in `package.json` still get a `^`. In those cases, remove the carets right after (`sed -i -E 's/"\^([0-9])/"\1/' package.json`) and run `pnpm install`.
- `minimumReleaseAge` in `pnpm-workspace.yaml` (7 days, in minutes) keeps pnpm from resolving a version published less than a week ago.
- The exact-version rule does not apply to MCP servers (`.mcp.json`) or scripts, which may use `@latest` (e.g. `pnpm dlx @playwright/mcp@latest`). They must still run through `pnpm dlx`.
- The Node version is pinned in `.nvmrc` (`lts/krypton`), and `engines.node` (`24.x`) in `package.json` follows its major, for hosts that ignore `.nvmrc`. The pnpm version is in `packageManager`; Vercel uses it through `ENABLE_EXPERIMENTAL_COREPACK=1`.
- TypeScript stays on `~6.0`, as in `create-vue`, until `vue-tsc` supports TypeScript 7.
- `firebase-tools` is a devDependency: run its CLI with `pnpm exec firebase`.
- `@/*` resolves to `src/*`.

### Commands

```bash
pnpm dev              # start the Firebase emulators and the dev server
pnpm build            # type-check and production build (vue-tsc + vite build)
pnpm preview          # serve the production build locally
pnpm test             # run the Vitest unit tests once
pnpm test:watch       # run the Vitest unit tests in watch mode
pnpm test:e2e         # restart the emulators and run the Playwright e2e tests
pnpm test:e2e:ui      # restart the emulators and run the e2e tests in Playwright's UI mode
pnpm type-check       # type-check (vue-tsc --build)
pnpm eslint:check     # lint
pnpm eslint:fix       # lint and auto-fix
pnpm prettier:check   # check formatting
pnpm prettier:fix     # format
pnpm spell:check      # check spelling (cspell)
pnpm services:up      # start the Firebase emulators (Auth + Firestore) in the background, unless they are already running
pnpm services:down    # stop the emulators
pnpm db:seed          # create a verified user with sample data in the emulators
```

To run a single test file:

```bash
pnpm vitest run src/models/finance/utils.test.ts
pnpm playwright test src/tests/e2e/finance.spec.ts
```

### Environment & local services

- The committed `.env.development` holds the local values and needs no secret: outside production, the app always uses the Firebase emulators. The `demo-fin-easy` project ID makes Firebase refuse any access to real resources. The same file serves Vite in `pnpm dev`, Vitest (`test.env` in `vite.config.mts`, since the `test` mode only reads `.env.test`), Playwright and `services:up`. It replaces `.env.example`.
- The production variables (`VITE_API_KEY`, `VITE_AUTH_DOMAIN`, `VITE_PROJECT_ID`, `VITE_STORAGE_BUCKET`, `VITE_MESSAGING_SENDER_ID`, `VITE_APP_ID` and `VITE_MEASUREMENT_ID`) live in Vercel and are listed in the "Variáveis de ambiente" section of `README.md`; keep that table in sync when adding one. To use them locally (e.g. a script in `scripts/`), create a git-ignored `.env.production.local`.
- The emulators need Java. `pnpm services:up` (`src/infra/scripts/emulators.ts`) starts them in the background only when they aren't running yet, writes their output to `firebase-emulators.log` and waits for Auth and Firestore to answer.
- The emulator data lives in memory while the emulators run, so it survives restarts of `pnpm dev` and is gone after `pnpm services:down` and `pnpm test:e2e`, which restarts the emulators before the suite: the Firestore emulator's memory only grows, even when documents are deleted.
- The emulator loads `firestore.rules` only on start: after changing the rules, run `pnpm services:down` and start it again.

### Production & deployment

- The app is a static SPA hosted on **Vercel**, linked to the GitHub repository: a merge to `main` deploys to production, and each pull request gets a preview deployment. `vercel.json` rewrites every path to `/index.html`, so the file-based routes work on a reload.
- `vite build` runs in `production` mode, so `.env.development` is not loaded: the build takes the `VITE_*` variables set in the Vercel project, and with them the app connects to the real Firebase project (`src/infra/firebase-config.ts` only connects to the emulators when `MODE` is not `production`). The `VITE_*` values end up in the public bundle: they identify the Firebase project, and the access control is in `firestore.rules`.
- `firestore.rules` is not deployed by Vercel: publish it with `pnpm exec firebase deploy --only firestore:rules` after merging a change to it.
- Data migrations of the production project (e.g. moving `finances` to `users/{uid}/finances`) are scripts in `scripts/`, run by hand after the merge with a `.env.production.local`, before publishing the `firestore.rules` change that comes with them.

### Project structure

```text
src/
├── components/
│   ├── ui/              # Generic Vuetify-based building blocks, with no domain knowledge (AppAlert, AppLoader, ConfirmDialog)
│   └── blocks/<domain>/ # Domain components reused by more than one page (FinanceForm, FinanceList, PeriodSelect)
├── composables/         # Shared composables (use-<name>.ts)
├── constants/           # Shared constants
├── infra/               # firebase-config.ts, database.ts, errors.ts, rschedule.ts, zod.ts, scripts/
├── layouts/             # App shell of each route group (AppLayout, AuthLayout)
├── models/<domain>/     # model.ts (<domain>Model), types.ts, schema.ts, utils.ts
├── pages/               # File-based routes (vue-router 5), kebab-case pt-BR segments
│   ├── (auth)/          # _parent.vue, entrar, cadastro, redefinir-senha, verificar-email
│   └── (app)/           # _parent.vue, carteira (index), entradas, saidas
├── plugins/             # Vuetify and plugin registration
├── router/              # Router instance, navigation guard and route access rules (access.ts)
├── stores/              # Setup stores, one per domain (<domain>-store.ts)
├── tests/               # e2e suite, orchestrator, seed, fixtures and test helpers (see Testing)
├── types/               # Generic types
├── utils/               # Utility functions
├── app.vue
└── main.ts
```

Outside `src/`: `docs/` (project docs) and `scripts/` (production migration scripts, run by hand).

#### Layers

Layers only import from the ones below them (any of them, not just the next one), and ESLint (`@typescript-eslint/no-restricted-imports` in `eslint.config.ts`) enforces the direction:

```text
pages, layouts → components, composables → stores → models → infra
```

- `constants`, `types` and `utils` are leaves: they import from no layer, only from other leaves.
- `infra` and the leaves may import types from `@/models/*/types` (`import type`), but not code.
- Only `src/infra/database.ts` and `src/infra/firebase-config.ts` import the Firestore SDK, and only `firebase-config.ts` initializes Firebase. The models build their queries with the `where`, `orderBy` and `limit` that `database.ts` re-exports; `import type` from `firebase/firestore` is allowed anywhere.
- Tests (`*.test.ts` and `src/tests/`) are outside the layer rule.

**`src/infra/`** — `database.ts` exposes a generic `database` object (`findUniqueById`, `findMany` with `queryConstraints`, `create`, `createMany`, `update`, `updateMany`, `deleteUniqueById`, `deleteMany`) over Firestore. Every document automatically gets `id`, `createdAt` and `updatedAt` (`serverTimestamp()` in the database, `Timestamp.now()` in the returned value), and batch writes are split in chunks of 500. Data is per user: the models build the path with `getUserPath(PATH)`, which returns `users/${uid}/${PATH}`. `errors.ts` defines `AppError` (`message` and `action`, in pt-BR) and `toAppError(error)`, which maps the Firebase and Zod errors to it in a single place: add new Firebase codes there. `zod.ts` sets the pt-BR messages and holds the shared field schemas (`requiredString`, `email`).

**`firestore.rules`** — only the user, with a verified email, reads and writes `users/{uid}/**`. Since the rule reads the `email_verified` claim from the ID token, refresh the token (`getIdToken(true)`) whenever the email is verified during the session — `reload()` is not enough.

**`src/models/`** — domain models. Each model validates its own input (`schema.parse(input)`) and defines the business operations (including the recurrence rules) by calling `database` with the collection path. The functions are `const` arrow functions. One that only calls `database` is not marked `async` and returns its `Promise` directly; one that chains several steps is `async` and uses `await`, since ESLint forbids `.then()` chains (`unicorn/prefer-await`). The `<domain>Model` object that lists them goes at the end of the file.

```typescript
// models/finance/model.ts
import { database } from '@/infra/database'
import { getUserPath } from '@/infra/firebase-config'
import type { TCreateData, TUpdateData } from '@/types/generics'

import type { TFinance } from './types'

const PATH = 'finances'

const findByPeriod = (period: string): Promise<TFinance[]> =>
  database.findMany({ path: getUserPath(PATH), queryConstraints: [...] })

const create = (data: TCreateData<TFinance>): Promise<TFinance> =>
  database.create({ path: getUserPath(PATH), data })

const update = (data: TUpdateData<TFinance>): Promise<TFinance> =>
  database.update({ path: getUserPath(PATH), data })

const deleteUniqueById = (id: string): Promise<string> =>
  database.deleteUniqueById({ path: getUserPath(PATH), id })

export const financeModel = { findByPeriod, create, update, deleteUniqueById }
```

**`src/stores/`** — setup stores (`defineStore('finance', () => { ... })`), one per domain (`auth`, `finance`, `notification`), with no async data library (decision D3: Pinia Colada isn't worth it at the app's size). They hold state and call the models; business rules live in the models, not in the stores. Use `storeToRefs` when destructuring state. The `auth` store is fed by a single `onAuthStateChanged` listener. An action that calls a model goes through `notificationStore.run(action, { isLoading, errorTitle, successTitle })`, which toggles the loader, shows the alert and resolves to `true` on success, so the page can close a form or navigate only when the action worked.

### Routing

- File-based routing with vue-router 5 (`vue-router/vite`, which must come **before** `Vue()` in the Vite plugins). Route names and params are typed by the generated `src/typed-router.d.ts`.
- Route groups: `(auth)` pages redirect a signed-in user with a verified email to the app; `(app)` pages require a signed-in user with a verified email. Each group's `_parent.vue` renders its layout and declares `definePage({ meta: { access } })` for the whole group; a page overrides it in its own `definePage` (`verificar-email` is `unverified`). The global `router.beforeEach` guard in `src/router/index.ts` waits for the restored session and redirects with `getAccessRedirect` (`src/router/access.ts`). Components don't redirect on auth changes: after an action (sign-in, sign-up, sign-out) the page navigates, and the guard decides where the user may go.
- A component used by a single page lives in a `_components/` folder next to it, which the router plugin excludes from route generation (`exclude` in `vite.config.mts`).
- Page file names are kebab-case: they become the URL.

### Components

- `<script setup lang="ts">` in every component.
- Props typed with `defineProps<T>()`, using Vue 3.5 reactive props destructuring for defaults; events typed with `defineEmits<{ ... }>()`; `ref`s typed when the initial value doesn't give the type. ESLint enforces these (`vue/component-api-style`, `vue/block-lang`, `vue/define-props-declaration`, `vue/define-emits-declaration`, `vue/require-typed-ref`).
- `defineModel()` for anything bound with `v-model`, instead of a prop + local ref + `watch` + `emit('update:x')`. A boolean model follows the boolean naming (`v-model:is-open`).
- Emit events instead of receiving callback props (`@submit`, `@change`), except where a component needs the callback's return value.
- Component names in **PascalCase** with **more than one word** (`AppLayout`, `ConfirmDialog`, `PeriodSelect`), as required by the Vue style guide (`vue/multi-word-component-names`; pages are exempt, since their name comes from the URL), and used in PascalCase in templates (`<ConfirmDialog>`). Every file is kebab-case, `.vue` files included (`confirm-dialog.vue`).
- Vuetify components are auto-imported by `vite-plugin-vuetify`. Vue APIs and our own components are imported explicitly (decision D2).
- Prefer Vuetify components and utility classes over custom CSS; global Vuetify settings go in `src/styles/settings.scss` and `src/plugins/vuetify.ts`.
- Semantics: navigation uses `v-btn`/`v-list-item` with `to` (internal) or `href` (external), actions use `v-btn`, never `<div @click>`; icon-only buttons have an `aria-label`; inputs have a `label`; dialogs have a title.

### Forms

- Schemas in Zod 4, with pt-BR messages (`z.config(z.locales.ptBR())` as the fallback in `src/infra/zod.ts`). Each domain schema lives in `models/<domain>/schema.ts`: the form schema (`financeFormSchema`), with the values as the form holds them, and the model's input schema (`financeInputSchema`), which uses `satisfies z.ZodType<TFinanceInput>` to stay in sync with the input type.
- VeeValidate 4 takes the schema through our own `toTypedSchema` adapter (`src/utils/typed-schema.ts`), since `@vee-validate/zod` 4.x only supports Zod 3. Drop the adapter once VeeValidate 5, which accepts Standard Schema directly, is stable.
- Enum options shown in a select come from a single constant list, and the stored value is the option's value, never its pt-BR label (`recurringOptions`, bound with `item-title="label"` and `item-value="value"`).

### Code style

- `./` imports are only for the same folder or a direct subfolder; use `@/` for everything else. ESLint forbids `../`.
- No barrels: don't create an `index.ts` that only re-exports. Import each module from its own file (`@/models/finance/types`, `@/stores/finance-store`, `@/components/ui/confirm-dialog.vue`). Barrels cause circular imports and make Vite and Vitest load every module.
- Always use arrow functions in `.ts` files and `<script setup>`.
- Type aliases start with `T` (`TFinance`, `TSchema`). There is no `interfaces/` folder.
- Collection path constants in models use `SCREAMING_SNAKE_CASE` (`const PATH = 'finances'`).
- Explicit return types on functions in `src/**/*.ts`, except tests, composables and stores.

#### Naming

- Handlers follow `handle[Subject][Action]` (`handleFormOpen`, `handleDeleteDialogConfirm`, `handlePeriodChange`). `onSubmit` is the exception, matching the native `<form @submit>`.
- Booleans start with `is`/`has` (`isFormOpen`, `isLoading`, `hasFinances`).
- `form[Entity]` for the entity being edited in a form, `[entity]ToDelete` for the one in a delete dialog.
- Composables are `use-<name>.ts` exporting `use<Name>`; stores are `<domain>-store.ts` exporting `use<Domain>Store`; models export `<domain>Model`.
- Names don't use abbreviations (`index`, `event`, `error`, `previous`...); the only accepted ones are `props`, `ref`, `params`, `utils` and `env`.
- The same concept has the same name everywhere: `finance` (an income or expense entry), `income`, `expense`, `wallet`, `period`, `recurrence`.

### Linting & formatting

- ESLint flat config in `eslint.config.ts`: `@eslint/js` `recommended`, `@vue/eslint-config-typescript` (`withVueTs` + `vueTsConfigs.recommendedTypeChecked`, which lints with type information), `eslint-plugin-vue` `flat/recommended`, `unicorn` (`recommended`, with the rules that clash with the conventions off), `simple-import-sort`, `promise`, `prefer-arrow-functions`, `@eslint/json`, `@eslint/markdown` and `eslint-config-prettier`. `unicorn/filename-case` requires kebab-case for every file.
- `pnpm eslint:check` runs with `--max-warnings 0`: a warning fails the check, as in `lint-staged` and CI.
- Spelling: `cspell` with the `en` and `pt_BR` dictionaries. Project terms go in `.cspell/project-words.txt`, one per line, lowercase. `flagWords` in `cspell.json` rejects the unaccented spelling of common Portuguese words (`não`, `você`).
- The `review-copy` skill (`.claude/skills/review-copy/`) reviews the text in the code (naming, comments, test descriptions, UI copy, docs); use it on a diff before opening a pull request.
- Prettier: single quotes, no semicolons, no trailing commas. Base whitespace rules (2 spaces, LF) are in `.editorconfig`.
- Generated files (`pnpm-lock.yaml`, `src/typed-router.d.ts`) are ignored by Prettier and never edited by hand.

### Code comments

- Comments only record **why** a decision was made, ideally with a reference (docs link, issue number, upstream bug). Never write comments that explain what the code does or how it works.
- Default to no comment. Add one only for a non-obvious choice that someone might "fix" by mistake.
- Write comments in English.

### Git hooks (husky)

- `pre-commit`: runs `lint-staged` on the staged files only: ESLint, Prettier and cspell, and `vitest related --run --project unit` for the code files.
- `commit-msg`: rewrites plain prefixes (`feat:`, `fix:`...) to the emoji version from the Commit Rules below and validates them with `commitlint` (`commitlint-config-emoji-convention`). Type the plain word and let the hook add the emoji.
- `pre-push`: runs `pnpm type-check` and `pnpm test:e2e`.

### Testing

```text
src/
├── **/*.test.ts         # unit tests (Vitest), next to the code they test
└── tests/
    ├── _mocks/          # fixtures
    ├── _utils/          # unit test helpers
    ├── e2e/             # e2e suite (Playwright): *.spec.ts, fixtures.ts (the `orchestrator` fixture) and utils.ts
    ├── orchestrator.ts  # createUserData / createUser / verifyEmail / populateDatabase against the emulators
    └── seed.ts          # data of `pnpm db:seed`
```

- **Vitest** — unit tests only, which run in seconds, with no network and no emulators: pure functions (recurrence, wallet, formatters, period, error mapping) and error scenarios that need to force a database rejection, with `vi.spyOn(financeModel, 'create').mockRejectedValueOnce(...)` in the store or composable. One test file per module, with the same name (`utils.ts` → `utils.test.ts`). Each file mocks only what it uses; there are no global mocks, and `vitest.setup.ts` restores every mock before each test. Every file runs in `jsdom`. Component tests, when worth it, use `@testing-library/vue` (decision D5).
- **Playwright** — every end-to-end UI flow (sign-up, email verification, sign-in, create/edit/delete a simple and a recurring entry, period change), in a real browser, against the Firebase emulators. Playwright builds the app in `development` mode and serves it with `vite preview` on port 4173, since the dev server, which serves each module apart, slows the parallel tests down to the timeout. Each `test()` creates its own user through the orchestrator and seeds only the data it needs; since each user's data is isolated under `users/{uid}`, the tests run in parallel (`fullyParallel`) and never clear the emulator.
- `orchestrator.ts` reuses the real models against the emulators, with data from `@faker-js/faker` (`fakerPT_BR`) and a `randomUUID()` in each email. Node can't resolve some of the app's imports (`dayjs/plugin/utc`, with no extension), so the specs get it from the `orchestrator` fixture (`src/tests/e2e/fixtures.ts`), which loads it with Vite's `runnerImport`, as `pnpm db:seed` does. A spec imports from `@/` only types and modules with no such dependency (e.g. `@/constants/months`).
- The e2e tests find elements as the user does, by role and label (`getByRole`, `getByLabel`, `getByText`), with no `data-testid`. A `v-select` is opened with the keyboard and its option found by typing (`selectOption` in `src/tests/e2e/utils.ts`), since its list is virtual.
- Only test logic we wrote. Don't test library behavior (Vuetify, Zod, VeeValidate, rschedule).

### CI (GitHub Actions)

`.github/workflows/ci.yml` runs only on pull requests and repeats the hooks' checks, which can be skipped with `--no-verify`. A ruleset on `main` requires the jobs to pass before merging. The jobs use the committed `.env.development`, with no secrets.

- **`commitlint`** — validates every commit of the PR (`--from` the base SHA, `--to` the head SHA).
- **`check`** — `pnpm type-check`, `pnpm eslint:check`, `pnpm prettier:check`, `pnpm spell:check` and `pnpm test`.
- **`e2e`** — installs Java and Playwright's Chromium and runs `pnpm test:e2e`. On failure, `test-results/` and `firebase-emulators.log` are kept as artifacts.

When renaming a job, update the required checks in the `main` ruleset (Settings → Rules).

### AI tooling

- **MCPs** (`.mcp.json`): **Context7** for library docs (Vue, Vuetify, Vue Router, Pinia, VeeValidate, Zod, Firebase, Vite...); **Playwright** to open the app in the browser and check a change; **Vuetify MCP** (hosted, `https://mcp.vuetifyjs.com/mcp`) for Vuetify component APIs. The **Firebase** MCP uses the account signed in to the `firebase` CLI, that is, the **production** project: only read data when the user asks, and never write or delete anything on their behalf.
- **Skills** (`.claude/skills/`):
  - `new-component` — a new shared component in `components/ui` or `components/blocks`, or a page's private one.
  - `review-copy` — reviews naming, comments, test descriptions, UI copy and docs.
- **Subagents** (`.claude/agents/`): `ui-reviewer` reviews the changed components and pages against the conventions in this file.
- `.claude/settings.json` asks for confirmation before every `git commit`, `git push`, `gh pr create` and Firebase MCP call.

## Development Workflow

The end-to-end flow (planning, issues, branches, commits, pull requests and closing) is described in [`docs/development-workflow.md`](./docs/development-workflow.md). Follow it for any issue. The rules below are mandatory.

## Branch Rules

Work for an issue is committed on a new branch, never directly on `main`. Branch names follow `<scope>/<title>#<issue>`:

- `<scope>` is one of the semantic prefixes from the Commit Rules below, without the emoji (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`, ...).
- `<title>` is a short, lowercase, hyphen-separated summary in English.
- `#<issue>` is the number of the associated issue.

Examples: `feat/incomes-page#12`, `refactor/yup-to-zod#1`. `#` is special in shells, so quote the branch name in commands (e.g. `git switch -c 'feat/incomes-page#12'`).

## Issue Rules

Before closing an issue, tick every completed checklist item (`- [x]`) in its body, e.g. with `gh issue edit <number> --body-file <file>`. Don't close an issue that still has unchecked items unless they were dropped or moved, and say so in the closing comment.

## Documentation Rules

`AGENTS.md` and `README.md` record only project conventions: what to do, where things live and how to handle a given case. Answers to the user's one-off questions (e.g. "why don't we use X?") stay in the conversation. Keep a "why" only when it prevents a likely mistaken "fix". If a task changes a convention, update `AGENTS.md` (and `README.md`, when it covers it) in the same branch. When an issue implements a convention marked with its number here, remove the marker and the note about the current state.

## Task Rules

Never start working on a task on your own, even when asked to move on to the next one or in auto/agentic mode. First present a summary of the plan (the issue, branch name, steps, files touched and any open decisions) and wait for explicit approval before creating the branch, installing dependencies or editing code. Read-only investigation (issues, docs, code) needs no approval.

## Commit Rules

Never run `git commit` on your own, even in auto/agentic mode. Only propose a commit message when the user asks for one, and create the commit only after explicit approval of that message. The same applies to `git push` and to opening the pull request.

Commit messages must be in English and follow this format:

- Use the following semantic prefixes: `🎉 init, ✨ feat, 🐛 fix, 📚 docs, 💎 style, 📦 refactor, 🚀 perf, 🚨 test, 🛠 build, ⚙️ ci, ♻️ chore, 🗑 revert`
- The subject must be in the imperative mood and in lowercase.
- Write the body as a list.
- Reference an associated issue by number, if it exists, using the format `Issue: #<number>`.

Example:

```text
✨ feat: add incomes page

- Create incomes page
- List the incomes of the period
- Link the page in the navigation

Issue: #12
```
