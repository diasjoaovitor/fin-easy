# FinEasy

Aplicação WEB para gerenciamento de finanças pessoais desenvolvida com [Vue.js](https://vuejs.org/).

Projeto desenvolvido como parte dos meus estudos em **Vue.js**, sendo este, meu primeiro contato com esta tecnologia.

![Página inicial](./.github/assets/wallet.png)

## ✨ Tecnologias

- 🖼️ **Frontend**: [Vue 3](https://vuejs.org/) e [Vuetify 3](https://vuetifyjs.com/en/) para uma experiência de desenvolvimento de IU moderna e reativa
- 🗃️ **Gerenciamento de estado**: integrado ao [Pinia](https://pinia.vuejs.org/), a solução de gerenciamento de estado modular e intuitiva para Vue.
- 🚦 **Roteamento**: utiliza o [Vue Router](https://router.vuejs.org/) para navegação SPA
- 💻 **Experiência de desenvolvimento aprimorada**: beneficie-se da verificação de tipo estático do [TypeScript](https://www.typescriptlang.org/) e do conjunto de [plug-ins ESLint](https://eslint.vuejs.org/) para Vue, garantindo qualidade e consistência do código.
- ⚡ **Ferramentas de última geração**: construção de frontend com [Vite](https://vitejs.dev/), uma ferramenta extremamente rápida que impulsiona a próxima geração de aplicativos web.
- 🧩 **Importação automatizada de componentes**: Simplifique seu fluxo de trabalho com [unplugin-vue-components](https://github.com/unplugin/unplugin-vue-components), importando componentes automaticamente conforme você os usa.
- 🛠️ **Vue fortemente tipado**: Use [vue-tsc](https://github.com/johnsoncodehk/volar/tree/master/packages/vue-tsc) para verificar o tipo de seus componentes Vue e aproveite uma experiência de desenvolvimento robusta.
- 💪 **Backend como serviço**: com o [Firebase](https://firebase.google.com/), foi fornecido o serviço de **autenticação** e **banco de dados**.

## 💿 Instalação

Requer o Node 24 (versão em `.nvmrc`) e o pnpm, que o `corepack enable` instala na versão definida em `package.json`.

```sh
git clone https://github.com/diasjoaovitor/fin-easy.git
cd fin-easy
mv .env.example .env
```

Crie um projeto no [Firebase](https://firebase.google.com/), preencha as variáveis de configuração no arquivo `.env` e habilite o `Firestore` e o `Authentication`.

```sh
pnpm install
pnpm dev
```

## 🤝 Contribuindo

O projeto está passando por uma modernização, planejada em [`docs/modernization-spec.md`](./docs/modernization-spec.md) e dividida nas issues #2 a #12.

- [`AGENTS.md`](./AGENTS.md): convenções do projeto (estrutura, código, testes, branches e commits), válidas para pessoas e agentes de IA.
- [`docs/development-workflow.md`](./docs/development-workflow.md): o fluxo de uma tarefa, da issue ao merge.

## 📑 Licença

[MIT](http://opensource.org/licenses/MIT)
