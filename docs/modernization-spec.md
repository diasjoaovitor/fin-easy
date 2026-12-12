# Especificação: modernização do FinEasy

> Levantamento feito em 08/12/2026. Compara o estado atual do repositório com as convenções do **inova-class** (`~/dev/inovaclass/inova-class`), do **easy-ponto** (`~/dev/supermercado-baratao/easy-ponto`) e do **cotacoes** (`~/dev/supermercado-baratao/cotacoes`) e com o que a comunidade Vue recomenda hoje (template do `create-vue`, guias de migração oficiais do Vue Router, Vuetify, Pinia e VeeValidate).
>
> As stacks dos projetos citados são só referência. O que se aproveita deles são as convenções de ferramental, fluxo e organização. Para a arquitetura, a referência principal é o **cotacoes**, que também é uma SPA client-side sobre Firebase (Auth + Firestore) e não tem servidor próprio.

## 1. Diagnóstico

O último commit é de 14/01/2025. O projeto foi gerado com o `create-vuetify` da época e nunca recebeu o ferramental que os outros projetos ganharam depois.

### 1.1 Defasagem de dependências

| Pacote                                 | Atual       | Mais recente | Observação                                                                    |
| -------------------------------------- | ----------- | ------------ | ----------------------------------------------------------------------------- |
| `vue`                                  | ^3.4.31     | 3.5.47       | minor                                                                         |
| `vuetify`                              | ^3.6.14     | **4.4.0**    | major: tipografia MD3, breakpoints, CSS reset, `@layer`, tema padrão `system` |
| `vue-router`                           | ^4.4.0      | **5.6.1**    | major: absorveu o `unplugin-vue-router` (file-based routing nativo)           |
| `unplugin-vue-router`                  | ^0.10.0     | —            | **sai**: substituído por `vue-router/vite`                                    |
| `pinia`                                | ^2.1.7      | **4.1.0**    | duas majors: ESM-only e `@vue/devtools-api` passa a ser peer obrigatório      |
| `vite` / `@vitejs/plugin-vue`          | ^5.4 / ^5.1 | 8.4 / 6.1    | três majors do Vite                                                           |
| `typescript`                           | ~5.6.3      | 7.0.2        | o `create-vue` ainda fixa **~6.0**: ficar no 6 até o `vue-tsc` suportar o 7   |
| `vue-tsc`                              | ^2.1.10     | 3.4.1        | major                                                                         |
| `eslint` / `eslint-plugin-vue`         | ^9 / ^9     | 10 / 10      | majors                                                                        |
| `firebase`                             | ^11.1.0     | 13.4.0       | duas majors: conferir o changelog antes                                       |
| `vee-validate`                         | ^4.15.0     | 4.15.1       | a v5 (em desenvolvimento) aceita Standard Schema direto, sem `toTypedSchema`  |
| `yup`                                  | ^1.6.1      | 1.7.1        | **migrado para Zod 4** (D4)                                                   |
| `unplugin-auto-import` / `-components` | 0.17 / 0.27 | 21 / 32      | ver decisão D2                                                                |
| `husky` / `lint-staged`                | 9 / 15      | 9 / 17       |                                                                               |

Problemas no `package.json`:

- Versões com `^`/`*` (`roboto-fontface: "*"`), contra a regra de versões exatas dos projetos de referência.
- `pinia` e `vue-router` estão em `devDependencies`, mas são dependências de runtime.
- Dependências duplicadas ou sem uso: `sass` **e** `sass-embedded`; `roboto-fontface` **e** `unplugin-fonts` carregando Roboto do Google; `core-js` sem uso aparente; `@date-io/dayjs` (Vuetify tem adapters próprios); `uuid` (o `crypto.randomUUID()` nativo resolve).
- `env.d.ts` referencia `vite-plugin-vue-layouts/client`, que não está instalado.
- `vite.config.mts` tem `define: { 'process.env': {} }` e `resolve.extensions`, resquícios do template antigo.
- `.nvmrc` em `lts/iron` (Node 20), que perdeu suporte na Vercel em 01/10/2026. Os projetos de referência usam `lts/krypton` + `engines.node: 24.x`.
- npm em vez de pnpm.

### 1.2 Código

- **Barrels em todo lugar** (`@/utils`, `@/constants`, `@/models`, `@/services`, ...). Os dois projetos de referência proíbem: causam import circular, dois caminhos para o mesmo módulo e fazem o Vite/Vitest carregar tudo.
- **Store única e genérica** (`stores/app.ts`, ~330 linhas): mistura auth, finanças, anos, loading e alerta. O `handler` recebe `context: any` e muta `this` de fora. Regra de negócio (atualizar anos, recorrência) vive na store.
- **Services como classes + `interfaces/`**: `AuthService`, `FinanceService`, `YearService` com uma interface cada só para tipar a si mesmas. Os projetos de referência usam objetos de funções (`<domain>Model`, `database`).
- **Auth no componente de layout**: `Layout.vue` registra `onAuthStateChanged` (sem `unsubscribe`) e redireciona com `router.push`, decidindo o layout por uma lista `publicRoutes` hardcoded. O recomendado é um guard global no router (`beforeEach`) com metadados de rota (`definePage({ meta })`) e layouts por grupo de rotas.
- **Componentes de uma palavra** (`Layout`, `Dialog`, `Alert`, `Loader`, `Period`) com `vue/multi-word-component-names` desligada. É regra **essencial** do style guide do Vue, e `Dialog` colide com o elemento `<dialog>`.
- **Props de callback no lugar de eventos** (`Period` recebe `handleMonthChange`; `AuthFormLayout` recebe `request`). No Vue o idiomático é `defineModel()` para `v-model` e `defineEmits` tipado.
- `FinanceForm` sincroniza `overlay` prop ↔ ref local com dois `watch` (o `defineModel()` resolve), usa `!` em `find(...)!` e grava frequência pelo **rótulo** em pt-BR (`'Não repetir'`) em vez do valor.
- `pages/expenses.vue` e `pages/incomes.vue` são placeholders (`<template>expenses</template>`), linkados no menu.
- Textos da UI em inglês (`Sign In`, `Sign Up`) e rotas em inglês (`/signin`), contra a convenção dos projetos de referência (UI e rotas em pt-BR, código em inglês).
- Não há regras de segurança do Firestore (`firestore.rules`) nem `firebase.json` versionados.
- **Nenhum teste.**

### 1.3 Ferramental

| Item                   | fin-easy                                           | inova-class / easy-ponto                                                                                                                                                                                                                        |
| ---------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gerenciador de pacotes | npm                                                | pnpm, versões exatas (`pnpm add -E`), `minimumReleaseAge: 10080` em `pnpm-workspace.yaml`, `allowBuilds`                                                                                                                                        |
| Node                   | `lts/iron`                                         | `lts/krypton` + `engines.node: 24.x`                                                                                                                                                                                                            |
| ESLint                 | vue + ts, regras desligadas                        | + `unicorn`, `simple-import-sort`, `promise`, `prefer-arrow-functions`, `prettier`, `@eslint/json`, `@eslint/markdown`, `no-restricted-imports` por camada                                                                                      |
| Prettier               | igual (sem `;`, aspas simples, sem trailing comma) | igual, arquivo `.prettierrc`, `.prettierignore`                                                                                                                                                                                                 |
| `.editorconfig`        | só arquivos de código                              | `[*]` com `root = true`                                                                                                                                                                                                                         |
| Ortografia             | —                                                  | `cspell` com `en` + `pt_BR` e `flagWords` para `nao`/`voce`                                                                                                                                                                                     |
| Hooks                  | `pre-commit` com `npx`                             | `pre-commit` (lint-staged via `pnpm exec`, com `vitest related`), `commit-msg` (emoji + commitlint), `pre-push` (type-check + testes)                                                                                                           |
| Commits                | `git-commit-msg-linter`                            | `commitlint-config-emoji-convention` + hook que prefixa o emoji                                                                                                                                                                                 |
| CI                     | push + PR: lint, prettier, build                   | só PR: commitlint do range, type-check, eslint, prettier, cspell, unit, integração, e2e                                                                                                                                                         |
| Testes                 | —                                                  | Vitest (unit, e integration nos dois com Postgres) e Playwright (e2e); o cotacoes usa só unit + e2e                                                                                                                                             |
| Fluxo e IA             | —                                                  | `AGENTS.md` + `CLAUDE.md` (`@AGENTS.md`), `docs/development-workflow.md`, template de issue, `.claude/settings.json` (`ask` em `git commit`), skills `new-component` e `review-copy`, agente `ui-reviewer`, `.mcp.json` (Context7 + Playwright) |

## 2. Padrões a adotar

Cada item diz de onde vem: **[ref]** = inova-class/easy-ponto, **[vue]** = recomendação da comunidade Vue, **[adapt]** = padrão de referência adaptado porque aqui é uma SPA Vue, não Next.js.

### 2.1 Pacotes e ambiente

- **[ref]** pnpm, versões exatas em `dependencies`/`devDependencies`, `packageManager` fixado, `pnpm-workspace.yaml` com `minimumReleaseAge: 10080` e `allowBuilds`.
- **[ref]** `.nvmrc` `lts/krypton` + `engines.node: 24.x`. O `create-vue` exige `^22.18.0 || >=24.12.0`, compatível.
- **[ref]** Na Vercel, `ENABLE_EXPERIMENTAL_COREPACK=1` para usar o pnpm do `packageManager`.
- **[ref]** Scripts com os mesmos nomes: `eslint:check`/`eslint:fix`, `prettier:check`/`prettier:fix`, `spell:check`, `type-check`, `test`, `test:watch`, `test:e2e`, `test:e2e:ui`, `services:up`/`services:down`, `db:seed` (como no cotacoes).
- **[vue]** `type-check` como `vue-tsc --build` (sem `--force`) e `build` como `run-p type-check "build-only {@}" --`, como no `create-vue`.
- **[vue]** TypeScript fixado em `~6.0` (o mesmo do `create-vue`), não no 7, até o `vue-tsc` suportar.
- **[vue]** `vite-plugin-vue-devtools` em dev, como no `create-vue`.

### 2.2 Dependências

- **[vue]** `vue-router` 5 com `vue-router/vite` no lugar do `unplugin-vue-router` (o plugin precisa vir **antes** de `Vue()` no `vite.config`). Seguir o guia `v4-to-v5` para trocar os imports (`vue-router/auto` → `vue-router`, Volar plugins no `tsconfig`).
- **[vue]** Vuetify 4. O guia oficial permite migrar em etapas (snippets que restauram grid, tipografia, elevação, CSS reset e breakpoints) e há `vuetify-codemods`. Pontos que afetam este projeto: `text-h6`/`text-caption`/`text-h4` → classes MD3; `h1`/`h2` perdem o reset de margem; `VBtn` deixa de ser maiúsculo; breakpoint `md` cai de 960 para 840; definir `defaultTheme` explicitamente; `optimizeDeps.include` dos overlays para não quebrar o z-index no dev.
- **[vue]** Pinia 4 + `@vue/devtools-api` instalado junto (o template do `create-vue` não adiciona, mas o guia do Pinia exige).
- Zod 4 no lugar do Yup (D4, já feito). O `@vee-validate/zod` 4.15 exige Zod 3, então `src/schemas/typed-schema.ts` adapta o schema ao `TypedSchema` do `vee-validate` 4; removê-lo quando o VeeValidate 5 estabilizar. Mensagens em pt-BR com `z.config(pt())`, como no easy-ponto, e `satisfies z.ZodType<TCreateData<T>>` quando o schema espelha a entidade, como no cotacoes.
- **[vue]** `@vue/eslint-config-typescript` com `defineConfigWithVueTs` + `vueTsConfigs`, como gera o `create-vue`.
- Remover `uuid` (→ `crypto.randomUUID()`), `core-js`, `roboto-fontface` ou `unplugin-fonts` (manter um), `sass` (manter `sass-embedded`), `@date-io/dayjs` se o adapter de dayjs embutido do Vuetify atender.

### 2.3 Estrutura e camadas **[adapt]**

O inova-class e o easy-ponto separam `app` (frontend) de camadas de servidor. Numa SPA com Firebase tudo roda no cliente, mas a separação entre UI, regra de negócio e acesso a dados continua valendo. O cotacoes já resolveu isso para Firebase: não tem `repositories/`. Um `database` genérico em `infra/` faz as consultas, e os models montam o caminho da coleção e chamam esse objeto. Sigo o mesmo desenho:

```text
src/
  pages/                 # file-based routing (vue-router 5); segmentos em pt-BR
    (auth)/              # grupo: entrar, cadastro, redefinir-senha, verificar-email
    (app)/               # grupo: carteira (index), entradas, saidas
  layouts/ ou componentes de layout por grupo de rota
  components/
    ui/                  # blocos visuais genéricos (sobre Vuetify)
    blocks/<domain>/     # peças compostas reutilizadas entre páginas
  composables/           # use-<name>.ts (equivalente Vue de `hooks/`)
  stores/                # <domain>-store.ts, setup stores
  models/<domain>/       # model.ts (exporta <domain>Model), types.ts, schema.ts, utils.ts
  infra/                 # firebase-config.ts, database.ts, errors.ts, dayjs.ts, rschedule.ts, scripts/
  constants/ types/ utils/  # folhas: não importam nenhuma camada
  tests/                 # e2e/, orchestrator.ts, seed.ts, _mocks/, _utils/
```

- **[ref: cotacoes]** Imports só descem: `pages` → `components`/`composables` → `stores` → `models` → `infra`. `constants`, `types` e `utils` são folhas e só podem importar `import type` de `@/models/*/types`. Testes ficam fora da regra. Tudo reforçado com `no-restricted-imports` no ESLint. Só `infra/database.ts` importa o SDK do Firestore.
- **[ref]** Sem barrels (`index.ts`): importar cada módulo do seu arquivo.
- **[ref]** Imports da mesma pasta ou subpasta direta são relativos; o resto via `@/`, nunca `../` (regra no ESLint).
- **[ref]** O model valida a própria entrada (`schema.parse(input)`) e lança erros de `infra/errors.ts` (`AppError` com `message` e `action` em pt-BR para o usuário). Erros do Firebase são mapeados para eles num só lugar (o atual `getAuthErrorMessage` vira esse mapeamento).
- **[ref: cotacoes]** No arquivo de model, cada função é um `const` que devolve a `Promise` do `database` diretamente, sem `async`. O objeto `<domain>Model`, que lista as funções, fica no fim do arquivo:

  ```ts
  const PATH = 'finances'
  const findByPeriod = (period: string): Promise<TFinance[]> =>
    database.findMany({ path: getUserPath(PATH), queryConstraints: [...] })
  export const financeModel = { findByPeriod, create, update, deleteUniqueById }
  ```

- **[ref]** Aliases de tipo com prefixo `T`. Some a pasta `interfaces/` (as classes viram objetos de funções).
- **[ref]** Tudo o mais perto possível de onde é usado: um componente usado por uma única página fica numa pasta privada ao lado dela. Com file-based routing isso exige excluir essas pastas da geração de rotas (`exclude` do plugin, ex. `**/_components/**`).
- **[vue]** Arquivos `.vue` em **PascalCase** e nomes de componente com **mais de uma palavra** (`AppLayout`, `ConfirmDialog`, `AppAlert`, `PeriodSelect`, `FinanceForm`); arquivos `.ts` em kebab-case. Configurar `unicorn/filename-case` para aceitar PascalCase em `.vue` e deixar `pages/` em kebab-case (o nome do arquivo vira a URL).

### 2.4 Componentes e estado **[vue]**

- `<script setup lang="ts">` em todos os componentes, props tipadas com `defineProps<T>()` (com destructuring reativo do Vue 3.5 para valores padrão) e eventos tipados com `defineEmits<{...}>()`.
- `defineModel()` no lugar do par prop + `watch` + `emit('update:x')` (`FinanceForm`, `Period`, `Dialog`).
- Eventos em vez de props de função (`Period`, `AuthFormLayout`).
- Stores no formato **setup store** (`defineStore('finance', () => { ... })`), uma por domínio (`auth`, `finance`, `notification`), sem regra de negócio: chamam os models. `storeToRefs` ao desestruturar.
- O estado do usuário logado vira uma store `auth` alimentada por um único `onAuthStateChanged`, consumida pelo guard do router.
- Guard global em `router.beforeEach`: rotas do grupo `(app)` exigem usuário com e-mail verificado; rotas de `(auth)` redirecionam o usuário logado. Metadados via `definePage({ meta: { ... } })`.
- `defineOptions({ name })` não é necessário com file-based routing; nomes de rota tipados pelo `typed-router.d.ts`.

### 2.5 Linting, formatação e ortografia **[ref] + [vue]**

- `eslint.config.ts` (o `create-vue` usa `jiti` para config em TS) com: `eslint-plugin-vue` `flat/recommended` (sem desligar `multi-word-component-names`), `@vue/eslint-config-typescript`, `unicorn/recommended` (com os mesmos overrides do inova-class), `simple-import-sort`, `promise`, `prefer-arrow-functions`, `eslint-config-prettier`, `@eslint/json`, `@eslint/markdown` (com as quatro regras desligadas por causa do bug eslint/markdown#619) e `no-restricted-imports` por camada.
- **[ref]** `@typescript-eslint/explicit-function-return-type` em `src/**/*.ts` exceto testes, composables e stores (como o easy-ponto faz com hooks).
- **[ref]** `.prettierrc` igual ao atual, `.prettierignore` com `pnpm-lock.yaml` e arquivos gerados (`typed-router.d.ts`, `components.d.ts`).
- **[ref]** `cspell` com `en` + `pt_BR`, `@cspell/dict-pt-br`, `.cspell/project-words.txt` e `flagWords` para `nao`/`voce`.
- **[ref]** `.editorconfig` com `root = true` e `[*]`.
- Não adotar `oxlint` nem `oxfmt` agora (são opções do `create-vue`, mas nenhum projeto de referência usa).

### 2.6 Testes

- **[ref] + [vue]** Vitest, projeto `unit`, ambiente `jsdom`, arquivos `*.test.ts` ao lado do código. Para componentes: `@vue/test-utils` (padrão do `create-vue`) ou `@testing-library/vue` (mais próximo do `@testing-library/react` dos projetos de referência). Ver decisão D5.
- **[ref: cotacoes]** Duas suítes, sem uma de integração separada:
  - **Vitest** só para testes unitários (segundos, sem rede e sem emulador): funções puras e os cenários de erro que exigem forçar uma rejeição do banco, com `vi.spyOn(financeModel, 'create').mockRejectedValueOnce(...)` na store ou no composable. Não há mocks globais, e o `vitest.setup.ts` restaura os mocks antes de cada teste. O `test.env` do `vite.config.ts` carrega `.env.development` com `loadEnv`, porque o modo `test` só lê `.env.test`.
  - **Playwright** para os fluxos de ponta a ponta contra os emuladores. Cada teste cria o próprio usuário e semeia só os dados de que precisa. Como os dados de cada usuário ficam isolados em `users/{uid}`, a suíte roda com `fullyParallel` sem limpar o emulador. `pnpm test:e2e` reinicia os emuladores antes, porque a memória do emulador do Firestore só cresce.
- **[ref: cotacoes]** `src/tests/orchestrator.ts` roda em Node puro e reusa os models reais contra os emuladores: `createUserData()`, `createUser()`, `verifyEmail()` (via `applyActionCode`) e `populateDatabase()`. É bem mais rápido que preencher pela UI. Os dados vêm de `@faker-js/faker` (`fakerPT_BR`) e os e-mails levam `randomUUID()`.
- **[ref: cotacoes]** `pnpm db:seed` cria um usuário verificado com dados de exemplo nos emuladores, para testes manuais.
- **[ref]** Testar só lógica nossa. Prioridades iniciais: `transformToRecurringFinance`, `getWallet`, formatadores de moeda, cálculo de período, mapeamento de erros do Firebase e as regras do `financeModel` (criar, editar e excluir recorrência).

### 2.7 Firebase **[ref: cotacoes]**

**Configuração (`src/infra/firebase-config.ts`)**

- Exporta `app`, `firestore`, `auth` e `getUserPath(collection)`, que devolve `users/${uid}/${collection}`.
- Lê as variáveis com `import.meta.env ?? process.env`, para que o orchestrator e o seed rodem em Node puro.
- Conecta nos emuladores (`connectAuthEmulator` na porta 9099 e `connectFirestoreEmulator` na 8080) sempre que `MODE !== 'production'`. Assim, dev, Vitest e Playwright nunca tocam o projeto real.
- Prefixo `VITE_` direto (`VITE_API_KEY`, `VITE_PROJECT_ID`, ...) no lugar do `VITE_APP_*` atual.

**Acesso a dados (`src/infra/database.ts`)**

- Um objeto `database` genérico: `findUniqueById`, `findMany` (com `queryConstraints`), `create`, `createMany`, `update`, `updateMany`, `deleteUniqueById` e `deleteMany`.
- Grava `id`, `createdAt` e `updatedAt` automaticamente, com `serverTimestamp()` no banco e `Timestamp.now()` no valor devolvido.
- Divide as escritas em lote em blocos de 500 (`writeBatch`). A recorrência do fin-easy cria e apaga várias finanças de uma vez, então usa essa parte.
- Substitui o `getTimestamp()` em string UTC usado hoje.

**Modelagem e regras**

- Dados por usuário em `users/{uid}/finances`. Hoje é uma coleção global `finances` filtrada por `userRef`. Com o `getUserPath`, a regra fica simples e o campo `userRef` deixa de existir.
- `firestore.rules`: só o próprio usuário, com e-mail verificado (`request.auth.token.email_verified == true`), lê e escreve em `users/{uid}/**`. Depois de verificar o e-mail na mesma sessão é preciso renovar o token com `getIdToken(true)`. O `reload()` não basta, e o fluxo atual de `verify-email` precisa disso.
- `firestore.indexes.json`, se o `findByPeriod` (`where` + `orderBy` na mesma subcoleção) exigir índice composto.
- Mudar a modelagem exige um script de migração dos dados de produção (`finances` e `years` globais → `users/{uid}/...`). No cotacoes esses scripts ficam em `scripts/` e são rodados à mão com um `.env.production.local` ignorado pelo git.
- Reavaliar a coleção `years` (decisão D6). O mesmo dado pode sair das próprias finanças, o que elimina a escrita extra em toda criação ou edição.

**Ambiente local**

- `.env.development` versionado, sem segredos, com `VITE_PROJECT_ID=demo-fin-easy`. O prefixo `demo-` faz o Firebase recusar qualquer acesso a recursos reais. Ele substitui o `.env.example`.
- `firebase.json` (regras e emuladores de Auth, Firestore e UI, com `singleProjectMode`) e `.firebaserc` com o projeto real.
- `firebase-tools` como devDependency, executado com `pnpm exec firebase`.
- `pnpm services:up` e `services:down` (`src/infra/scripts/emulators.ts`) sobem os emuladores em segundo plano só se ainda não estiverem rodando, gravam o log em `firebase-emulators.log` e esperam as portas responderem. O `pnpm dev` chama `services:up` antes do `vite`. Os emuladores precisam de Java.
- O emulador só carrega `firestore.rules` ao iniciar. As regras vão para produção à mão (`pnpm exec firebase deploy --only firestore:rules`), porque a hospedagem não as publica.

**CI e IA**

- CI em três jobs só em PR: `commitlint`, `check` (type-check, eslint, prettier, cspell, test) e `e2e` (Java 21 via `actions/setup-java`, Chromium e `pnpm test:e2e`). Em caso de falha, sobem como artefato `test-results/` e `firebase-emulators.log`. A CI usa o `.env.development` versionado, sem secrets. Um ruleset na `main` exige os três jobs.
- MCP do Firebase no `.mcp.json`. Ele usa a conta logada no CLI, ou seja, produção: só leitura, a pedido do usuário. O `.claude/settings.json` pede confirmação antes de cada chamada a ele, além de `git commit`, `git push` e `gh pr create`.

### 2.8 Idioma **[ref]**

- **pt-BR**: UI, textos de erro (`message`/`action`), metadados, `README.md`, issues e template de issue, segmentos de rota (`/entrar`, `/cadastro`, `/redefinir-senha`, `/verificar-email`, `/entradas`, `/saidas`). Aqui os projetos divergem: o easy-ponto usa rotas em pt-BR, e o cotacoes, em inglês (`/signin`). Fico com pt-BR porque a rota faz parte da UI (decisão D11).
- **Inglês**: código, comentários, descrições de teste, commits, branches, PRs, `AGENTS.md`, `docs/` e `.claude/`.
- Comentários só registram o **porquê**, de preferência com referência.

### 2.9 Git, CI e fluxo **[ref]**

- `commitlint` + `commitlint-config-emoji-convention`, hook `commit-msg` que prefixa o emoji, `pre-commit` com `lint-staged` (eslint, prettier, `vitest related --project unit`, cspell) via `pnpm exec`, `pre-push` com `type-check` e `test:e2e`.
- CI só em `pull_request`, nos três jobs do cotacoes (ver 2.7).
- Branches `<scope>/<title>#<issue>`, template de issue em pt-BR (Contexto / Tarefas / Notas), PR com `Summary`, `Test plan` e `Closes #N`.
- `AGENTS.md` (convenções; o `CLAUDE.md` só importa `@AGENTS.md`), `docs/development-workflow.md`, `.claude/settings.json` com `ask` em `git commit`, `.mcp.json` com Context7 e Playwright (via `pnpm dlx`) e o **Vuetify MCP**, que tem ferramentas específicas para a migração v3 → v4.
- Skills e agentes adaptados ao Vue/Vuetify: `new-component` (componente Vuetify ou próprio, sem barrel, PascalCase), `review-copy` (praticamente igual) e `ui-reviewer` (semântica de `v-btn` com `to`/`href`, `<div @click>`, acessibilidade dos componentes Vuetify, uso de `defineModel`/emits).

## 3. Plano de execução

Cada fase vira uma ou mais issues, cada uma cabendo num PR. A ordem minimiza retrabalho: primeiro o ferramental que vai validar o resto, depois as atualizações, depois o refactor, com testes entrando antes das partes mais arriscadas.

| Fase | Entrega                     | Conteúdo                                                                                                                                                                                                             |
| ---- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | Documentação e fluxo        | `AGENTS.md`, `CLAUDE.md`, `docs/development-workflow.md`, template de issue, `.claude/` (settings, skills, agente), `.mcp.json`, `README.md` atualizado.                                                             |
| 1    | Ferramental                 | pnpm + `pnpm-workspace.yaml`, Node 24, versões exatas, limpeza de dependências, husky + commitlint + lint-staged, `.editorconfig`, cspell, CI só em PR.                                                              |
| 2    | ESLint e Prettier           | `eslint.config.ts` completo (sem as regras por camada ainda), `eslint:fix` e correções manuais.                                                                                                                      |
| 3    | Testes de base              | Vitest + testes unitários da lógica pura atual (recorrência, carteira, formatadores, período), para proteger as atualizações seguintes.                                                                              |
| 4    | Build e roteamento          | Vite 8, `@vitejs/plugin-vue` 6, TypeScript 6, `vue-tsc` 3, Vue 3.5, Vue Router 5 (sai `unplugin-vue-router`), Pinia 4 + `@vue/devtools-api`.                                                                         |
| 5    | Vuetify 4                   | Primeiro com os snippets de compatibilidade, depois a migração de classes (tipografia, botões, breakpoints) com `vuetify-codemods` e o Vuetify MCP.                                                                  |
| 6    | Firebase                    | Firebase 13, `firebase-config.ts`, `database.ts`, `firebase.json`, regras, emuladores, `.env.development`, `services:up`, orchestrator. Inclui a migração para `users/{uid}/...` e o script de migração de produção. |
| 7    | Camadas                     | `models/` sobre o `database`, fim das classes, de `interfaces/` e dos barrels; `no-restricted-imports` por camada.                                                                                                   |
| 8    | Estado, rotas e componentes | Stores por domínio (setup stores), guard no router, grupos `(auth)`/`(app)`, rotas em pt-BR, `defineModel`/emits, renomear componentes de uma palavra, textos da UI em pt-BR.                                        |
| 9    | E2E                         | Playwright cobrindo cadastro, verificação, login, criar/editar/excluir lançamento simples e recorrente.                                                                                                              |
| 10   | Funcionalidades pendentes   | Páginas `entradas` e `saidas` (hoje placeholders) ou remoção delas do menu.                                                                                                                                          |

## 4. Decisões em aberto

| #   | Decisão                                                          | Recomendação                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D1  | Manter o Vuetify ou migrar para outra base de UI                 | **Manter e ir para o Vuetify 4.** A migração é pequena e reversível por partes. Trocar de biblioteca seria reescrever a UI inteira, fora do escopo de "atualizar".                                                                                                                                                                                                                                                                                                                                                                                                             |
| D2  | Auto-import (`unplugin-auto-import` / `unplugin-vue-components`) | **Remover os dois** e importar explicitamente APIs do Vue e componentes próprios, de acordo com a regra "importe cada módulo do seu arquivo". Manter só o `autoImport` do `vite-plugin-vuetify` para os componentes do Vuetify (é o que a própria Vuetify recomenda e evita importar `VBtn` em todo arquivo).                                                                                                                                                                                                                                                                  |
| D3  | Biblioteca de dados assíncronos                                  | **Pinia Colada** se quiser cache, loading e invalidação declarativos (é o caminho oficial do ecossistema e integra com os data loaders do Vue Router 5). Sem ela, stores setup simples bastam para o tamanho atual do app.                                                                                                                                                                                                                                                                                                                                                     |
| D4  | Yup → Zod                                                        | **Decidido: migrar.** Feito na branch `refactor/yup-to-zod`, antes das outras fases. Como o `@vee-validate/zod` 4.x só aceita Zod 3, um adaptador `toTypedSchema` próprio (`src/schemas/typed-schema.ts`) faz a ponte até o VeeValidate 5, que aceita Standard Schema direto.                                                                                                                                                                                                                                                                                                  |
| D5  | Biblioteca de teste de componente                                | **`@testing-library/vue`**, para manter o mesmo estilo de consulta por papel/texto dos projetos de referência. `@vue/test-utils` é o padrão do `create-vue` e serve se preferir.                                                                                                                                                                                                                                                                                                                                                                                               |
| D6  | Coleção `years`                                                  | Remover e derivar os anos das próprias finanças, ou manter só ano mínimo/máximo.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| D7  | Backend                                                          | **Manter Firebase** nesta modernização. Migrar para Postgres + Better Auth (stack dos projetos de referência) é outro projeto.                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| D8  | Versionar a especificação                                        | Este arquivo serve de base para as issues; depois de criá-las, pode ser removido (o `AGENTS.md` passa a ser a fonte das convenções).                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| D9  | Migrar para Nuxt                                                 | **Não.** O app é um painel privado atrás de login, com Firebase no cliente: SSR e SEO não trazem ganho. Com o Firebase Auth do SDK cliente, o SSR ainda exige cookies de sessão e conta de serviço, o que torna o Nuxt mais complicado aqui. Em modo `ssr: false`, o Nuxt vira só uma camada de convenções (auto-imports, layouts, módulos) sobre o que o Vue Router 5 + Vite já entregam. O Nuxt passa a valer se o app ganhar servidor próprio (por exemplo, sair do Firebase para Postgres + auth no servidor, como no inova-class). Aí ele é o equivalente Vue do Next.js. |
| D10 | Hospedagem                                                       | **Manter a Vercel**: já está configurada (`vercel.json` com fallback de SPA) e serve bem um site estático. Alternativas equivalentes: Netlify (usada no cotacoes e historicamente a mais próxima da comunidade Vue) ou Firebase Hosting (tudo num só console, e o `firebase deploy` publicaria regras e site juntos). Para uma SPA estática a escolha quase não muda o código.                                                                                                                                                                                                 |
| D11 | Idioma das rotas                                                 | **pt-BR**, como no easy-ponto, porque a URL é parte da UI. O cotacoes usa inglês; escolher um dos dois e registrar no `AGENTS.md`.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
