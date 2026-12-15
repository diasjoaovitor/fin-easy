# FinEasy

Aplicação WEB para gerenciamento de finanças pessoais desenvolvida com [Vue.js](https://vuejs.org/).

Projeto desenvolvido como parte dos meus estudos em **Vue.js**, sendo este, meu primeiro contato com esta tecnologia.

![Página inicial](./.github/assets/wallet.png)

## ✨ Tecnologias

- 🖼️ **Frontend**: [Vue 3](https://vuejs.org/) e [Vuetify 4](https://vuetifyjs.com/en/) para uma experiência de desenvolvimento de IU moderna e reativa
- 🗃️ **Gerenciamento de estado**: integrado ao [Pinia](https://pinia.vuejs.org/), a solução de gerenciamento de estado modular e intuitiva para Vue.
- 🚦 **Roteamento**: utiliza o [Vue Router](https://router.vuejs.org/) para navegação SPA
- 💻 **Experiência de desenvolvimento aprimorada**: beneficie-se da verificação de tipo estático do [TypeScript](https://www.typescriptlang.org/) e do conjunto de [plug-ins ESLint](https://eslint.vuejs.org/) para Vue, garantindo qualidade e consistência do código.
- ⚡ **Ferramentas de última geração**: construção de frontend com [Vite](https://vitejs.dev/), uma ferramenta extremamente rápida que impulsiona a próxima geração de aplicativos web.
- 🛠️ **Vue fortemente tipado**: Use [vue-tsc](https://github.com/johnsoncodehk/volar/tree/master/packages/vue-tsc) para verificar o tipo de seus componentes Vue e aproveite uma experiência de desenvolvimento robusta.
- 💪 **Backend como serviço**: com o [Firebase](https://firebase.google.com/), foi fornecido o serviço de **autenticação** e **banco de dados**.

## 💿 Instalação

Requer o Node 24 (versão em `.nvmrc`), o pnpm, que o `corepack enable` instala na versão definida em `package.json`, e o Java, usado pelos emuladores do Firebase.

```sh
git clone https://github.com/diasjoaovitor/fin-easy.git
cd fin-easy
pnpm install
pnpm dev
```

Fora de produção, a aplicação usa os emuladores de Auth e Firestore do Firebase, com os valores do `.env.development`. Não é preciso criar nenhum projeto nem configurar segredos. O `pnpm dev` sobe os emuladores antes do servidor, e o `pnpm db:seed` cria um usuário verificado com dados de exemplo. As credenciais dele ficam em `seed-credentials.json`. A interface dos emuladores fica em http://localhost:4000.

Os testes de ponta a ponta rodam no Chromium do Playwright, instalado uma vez com `pnpm exec playwright install chromium`. O `pnpm test:e2e` reinicia os emuladores e roda a suíte.

## 🔑 Variáveis de ambiente

As variáveis de produção ficam na Vercel. Para usá-las localmente, por exemplo num script de `scripts/`, crie um `.env.production.local`, que o git ignora.

| Variável                   | Descrição                                   |
| -------------------------- | ------------------------------------------- |
| `VITE_API_KEY`             | Chave de API do app web do Firebase         |
| `VITE_AUTH_DOMAIN`         | Domínio do Firebase Authentication          |
| `VITE_PROJECT_ID`          | ID do projeto no Firebase                   |
| `VITE_STORAGE_BUCKET`      | Bucket do Cloud Storage do projeto          |
| `VITE_MESSAGING_SENDER_ID` | ID do remetente do Firebase Cloud Messaging |
| `VITE_APP_ID`              | ID do app web no Firebase                   |
| `VITE_MEASUREMENT_ID`      | ID de métricas do Google Analytics          |

As regras do Firestore (`firestore.rules`) não são publicadas pela Vercel. Depois do merge de uma mudança nelas, publique-as com `pnpm exec firebase deploy --only firestore:rules`.

## 🤝 Contribuindo

O projeto está passando por uma modernização, planejada em [`docs/modernization-spec.md`](./docs/modernization-spec.md) e dividida nas issues #2 a #12.

- [`AGENTS.md`](./AGENTS.md): convenções do projeto (estrutura, código, testes, branches e commits), válidas para pessoas e agentes de IA.
- [`docs/development-workflow.md`](./docs/development-workflow.md): o fluxo de uma tarefa, da issue ao merge.

## 📑 Licença

[MIT](http://opensource.org/licenses/MIT)
