# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O que é

Portal Argent: site da campanha de RPG de mesa "DOOM: O Jogo de RPG" (sistema Protocolo Argent, baseado em D&D 5e). Aplicação web em Vite + Vue 3 + TypeScript, sem backend: o estado fica no `localStorage`. Todo o texto da interface e os identificadores de domínio são em português (pt-BR).

## Comandos

```bash
npm run dev          # servidor local em http://localhost:5173
npm run build        # build de produção em dist/
npm test             # suíte completa (vitest run)
npm run test:coverage                       # suíte com cobertura (relatório em coverage/)
npm run test:watch                          # modo watch
npx vitest run tests/motor.test.ts          # um arquivo
npx vitest run -t "C-1"                     # testes cujo nome casa com o texto
```

Não há linter nem typecheck configurados (`vue-tsc` não está instalado); o build do Vite não verifica tipos.

O CI (`.github/workflows/ci.yml`) roda `npm ci`, `npm run test:coverage` e `npm run build` a cada push em `main`, `DEV` ou `Grolla`, a cada PR para `main` e por disparo manual (`workflow_dispatch`). Os workflows daqui só disparam: a lógica fica nos workflows reutilizáveis do repositório `Doom-RPG/.github` (`ci-node.yml`, `auto-assign.yml`), chamados com `@main`. `tests/workflows.test.ts` confere essa ligação.

## Testes

Tudo em `tests/` na raiz. Os testes de regras rodam em Node; os de tela (`store`, `telas`, `jornada`) começam com `// @vitest-environment happy-dom` e montam o `App` com o roteador real.

- `casos-manual`: casos do Apêndice C do Manual, com valores exatos. Se um deles quebrar, o erro é do motor, não do teste.
- `dados`: integridade das tabelas (toda referência cruzada aponta para algo que existe).
- `motor`, `evolucao`: fórmulas, proficiência, munição, subida de nível e validação dos passos.
- `telas`: toda rota abre sem erro de console, mais os fluxos da ficha viva, Interlúdio, Comando e Arquivos.
- `jornada`: criação completa pelo assistente.

`tests/helpers.ts` traz `rhea()` (caso C-1) e `ficha(raca, classe, atributos, nivel)`. Em testes de tela, chame `resetar()` no `beforeEach` e espere `vi.dynamicImportSettled()` depois de navegar: as páginas são carregadas sob demanda.

## Fluxo de trabalho obrigatório (AGENTS.md)

`AGENTS.md` define o processo e vale para toda tarefa. Pontos que mudam o que você faz:

- Escreva os testes da feature antes do código, sempre em `tests/` na raiz. Depois rode só os testes da feature.
- Ao terminar, documente tudo em `CHANGES.md`; a mensagem de commit sai desse arquivo. Depois do commit, esvazie o `CHANGES.md`.
- Espere a validação do usuário antes de commitar.
- Uma única branch de trabalho: `Grolla`. Commit, push e PR para `main` a partir dela; não crie branch por feature.
- Commits e PRs levam a tag de co-autoria pedida no `AGENTS.md`.

## Arquitetura

### Motor de regras único

`src/rules/` é a fonte de toda a mecânica. As telas nunca calculam nada por conta própria.

- `dados.ts`: tabelas do sistema (raças, origens, classes com progressão 1–20, antecedentes, perícias, armaduras, armas, munição, células Argent, honra, cartões de regra em `REGRAS`).
- `motor.ts`: funções puras sobre o tipo `Personagem`. `derivar(p, ateNivel?)` devolve tudo o que é calculado (PV, PEP, CA com a fórmula em texto, perícias, ataques, CDs). `subirNivel` devolve a ficha nova e a lista "antes → depois". `pendencia(p, passo)` é a validação de cada passo do assistente. `selar` fecha a criação.

Regra de modelo: `Personagem` guarda só dados-base (atributos distribuídos, escolhas, estado em jogo). Valores derivados nunca são gravados; são recalculados por `derivar`. Ao acrescentar uma regra, mude `dados.ts`/`motor.ts` e cubra com teste, não a tela.

Os números vêm de `refs/DOOM_RPG_Manual_do_Sistema.pdf` (caps. 2–9 e Apêndices A–C). O Apêndice C traz casos de teste com valores exatos (C-1, C-2…), já cobertos em `tests/`. O Manual é restrito ao Mestre: use-o para o cálculo, mas não publique o texto dele na interface. Texto voltado ao jogador vem do Guia do Combatente.

### Estado

`src/store/index.ts` exporta um `reactive` único (`store`) persistido por `watch` no `localStorage` (chave `portal-argent/v1`): campanha, combatentes, rascunho da criação e papel (jogador ou mestre). Na primeira carga ele semeia a ficha de exemplo Rhea Vance. O nível que um combatente pode alcançar no Interlúdio é `campanha.nivelGrupo + campanha.interludio`.

### Dois tipos de tela

- `src/pages/`: telas escritas à mão, ligadas ao `store` e ao motor (Terminal, Recrutamento, Raça, Classe, Origens, Jornada, Combatentes, Ficha, Interlúdio, Comando, Arquivos). Um só template responsivo.
- `src/artboards/`: telas geradas mecanicamente a partir dos artboards do design, com conteúdo de exemplo fixo (Crônica, Livro, Escriba, Codex, Componentes, Estados). Cada uma tem versão desktop e `*Mobile`; `components/Dual.vue` escolhe pela largura (até 767 px é celular). A lógica delas é uma classe `DCLogic` com `state`/`setState`/`renderVals()`, adaptada para Vue por `src/lib/dc.ts`. Vários arquivos de `artboards/` (Terminal, Recrutamento, RacaMaykr, JornadaAtributos, FichaViva) não têm rota: serviram de base para as páginas reais e ficam como referência visual.

Para tornar real uma tela de `artboards/`, crie a página em `src/pages/` e troque a rota em `src/router.ts`.

### Shell e navegação

`App.vue` é a raiz `.pa.app`: renderiza `SiteNav` (desktop) ou `MobileNav` (celular), os avisos (`avisar()` do store) e o `router-view`. Rotas com `meta.bare` (a Jornada) trazem o próprio cabeçalho. As telas vindas do design usam `<a href="/rota">` comum; um listener de clique em `App.vue` converte links internos em navegação do roteador, então `href` interno funciona sem `router-link`.

### Estilo

`src/styles/portal.css` é a folha do design, copiada sem alterações: classes utilitárias (`pn`, `btn`, `chip`, `tag`, `at`, `trk`, `mira`, `ammo`…) mais variáveis de cor e fonte em `:root`. O layout de cada tela vem em `style` inline, como no design. Ajustes do app ficam em `src/styles/app.css`. Reaproveite as classes existentes em vez de criar CSS novo; a cor brasa (`--brasa`) é reservada à ação principal de cada tela.

### Assistente de criação

`src/lib/jornada.ts` define a ordem dos passos (`passosDe`: Treino e Protocolos somem quando não se aplicam) e as trocas seguras (`aplicarRaca`, `aplicarClasse` desfazem o que dependia da escolha anterior). `pages/Jornada.vue` edita `store.rascunho` diretamente; ao selar, a ficha vai para `store.combatentes`.
