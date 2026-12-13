---
name: new-component
description: Creates a new Vue component following the project conventions (script setup, typed props/emits/defineModel, Vuetify, PascalCase multi-word name in a kebab-case file, no barrels). Use when asked for a new component, shared (src/components/ui or src/components/blocks/<domain>) or private to a page (pages/.../_components).
---

## Where the component goes

- `src/components/ui/` — a generic building block over Vuetify, with no domain knowledge (e.g. `AppAlert`, `ConfirmDialog`). It doesn't import from `@/models/*` or `@/stores/*`.
- `src/components/blocks/<domain>/` — a domain component reused by more than one page (e.g. `blocks/finance/finance-form.vue`, `blocks/finance/period-select.vue`).
- Used by a single page? It isn't shared: create it in the `_components/` folder next to that page (excluded from route generation).

Until #9 and #10 are merged, components still live flat in `src/components/`. Put a new one where the current code would, and follow the rest of this skill.

## Steps

1. Pick a **PascalCase name with more than one word** (`FinanceSummary`, not `Summary`), which doesn't clash with an HTML element. Create the file in kebab-case (`finance-summary.vue`) and use the component in PascalCase (`<FinanceSummary>`). There is no barrel: whoever uses it imports it from its own file (`@/components/ui/confirm-dialog.vue`, or a relative path inside the same page).
2. Implement it following `AGENTS.md`:
   - `<script setup lang="ts">`, arrow functions;
   - props with `defineProps<T>()` and reactive destructuring for defaults; the props type is `T<Name>Props` when exported;
   - events with typed `defineEmits<{ ... }>()`, never callback props (except where the return value is needed);
   - `defineModel()` for any value bound with `v-model` (e.g. a dialog's open state or a selected period), never a prop + local ref + `watch`;
   - handlers named `handle[Subject][Action]`, booleans `is*`/`has*`;
   - Vuetify components (auto-imported) and utility classes before custom CSS; Vue APIs and our own components imported explicitly (after #6);
   - semantics: `v-btn` with `to`/`href` for navigation, never `<div @click>`; `aria-label` on icon-only buttons; a `label` on every input; a title on dialogs;
   - UI copy in Portuguese (pt-BR);
   - forms validated with a Zod schema through `toTypedSchema` (`src/schemas/typed-schema.ts`);
   - non-trivial logic in a pure function (in `models/<domain>/utils.ts` or a composable `use-<name>.ts`), not in the template.
3. Run the checks (`pnpm type-check`, `pnpm eslint:check`, `pnpm prettier:check` and `pnpm spell:check`). If the component has logic of its own (a calculation, filter or mapping), test that pure function in a `*.test.ts` next to it; UI flows belong in Playwright.
4. Run the `ui-reviewer` subagent on the change.
