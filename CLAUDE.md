# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O que é

Portal Argent: site da campanha de RPG de mesa "DOOM: O Jogo de RPG" (sistema Protocolo Argent, baseado em D&D 5e). Aplicação web em Next.js 15 (App Router) + React 19 + TypeScript, sem backend: o estado fica no `localStorage` (store Valtio). Até dez/2026 era Vite + Vue 3; a migração manteve telas, rotas e comportamento idênticos. Todo o texto da interface e os identificadores de domínio são em português (pt-BR).

## Comandos

```bash
npm run dev          # servidor local em http://localhost:3000
npm run build        # build de produção do Next em .next/ (checa os tipos)
npm start            # serve o build de produção
npm run typecheck    # tsc --noEmit no projeto inteiro
npm test             # suíte completa (vitest run)
npm run test:coverage                       # suíte com cobertura (relatório em coverage/)
npm run test:watch                          # modo watch
npx vitest run tests/motor.test.ts          # um arquivo
npx vitest run -t "C-1"                     # testes cujo nome casa com o texto
```

O `next build` verifica os tipos das telas. `npm run typecheck` cobre também os testes (três erros antigos em `tests/dados.test.ts` continuam lá).

O CI (`.github/workflows/ci.yml`) roda `npm ci`, `npm run test:coverage` e `npm run build` a cada push em `main` ou `Grolla` e a cada PR para `main`.

## Testes

Tudo em `tests/` na raiz. Os testes de regras rodam em Node; os de tela (`telas`, `jornada`, `livro`, `codex`, `shell`…) começam com `// @vitest-environment happy-dom`.

Os testes de tela montam o app como o Next monta: `tests/util/abrir.tsx` acha a página de `src/app/**/page.tsx` que casa com o caminho (com os `redirects()` do `next.config.ts`) e a desenha dentro do `Shell`. Precisam do dublê de navegação no topo do arquivo:

```ts
vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))
```

`tests/util/dom.ts` imita a API do `@vue/test-utils` (`find`, `findAll`, `trigger`, `setValue`, `text`), que os testes de tela usavam antes da migração, e assim as asserções continuaram as mesmas. `router.push` / `router.currentRoute.value.path` vêm de `tests/util/abrir.tsx`.

- `casos-manual`: casos do Apêndice C do Manual, com valores exatos. Se um deles quebrar, o erro é do motor, não do teste.
- `dados`: integridade das tabelas (toda referência cruzada aponta para algo que existe).
- `motor`, `evolucao`: fórmulas, proficiência, munição, subida de nível e validação dos passos.
- `telas`: toda rota abre sem erro de console, mais os fluxos da ficha viva, Interlúdio, Comando e Arquivos.
- `jornada`: criação completa pelo assistente.

`tests/helpers.ts` traz `rhea()` (caso C-1) e `ficha(raca, classe, atributos, nivel)`. Em testes de tela, chame `resetar()` no `beforeEach` e `flushPromises()` (de `tests/util/dom.ts`) depois de mexer no store fora de um `trigger`.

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

Os números vêm de `refs/DOOM_RPG_Manual_do_Sistema.pdf` (caps. 2–9 e Apêndices A–C). Desde dez/2026 os documentos do sistema ficam no repositório privado [Doom-RPG/docs](https://github.com/Doom-RPG/docs), fora deste; o manifesto do pacote de artes que os testes usam fica em `tests/fixtures/pacote-manifesto.csv`. O Apêndice C traz casos de teste com valores exatos (C-1, C-2…), já cobertos em `tests/`. O Manual é restrito ao Mestre: use-o para o cálculo, mas não publique o texto dele na interface. Texto voltado ao jogador vem do Guia do Combatente.

### Estado

`src/store/index.ts` exporta um `proxy` único do Valtio (`store`), persistido por `subscribe` no `localStorage` (chave `portal-argent/v1`, a mesma da época do Vue, então os dados salvos continuam valendo): campanha, combatentes, rascunho da criação e papel (jogador ou mestre). Tipos, `inicial()`, `migrar()` e as ações (`criarAcoes`) moram em `src/store/base.ts`. O nível que um combatente pode alcançar no Interlúdio é `campanha.nivelGrupo + campanha.interludio`.

Nas telas, `useVivo(store)` (de `src/lib/vivo.ts`) liga o componente ao store: qualquer mudança redesenha a tela, e a tela lê e escreve direto no proxy (`store.campanha.titulo = …`), como no Vue. O estado local de uma tela vai em `useLocal(() => ({ … }))`. Nunca mute um objeto de `snapshot`/`useSnapshot`, porque ele é congelado.

### Dois tipos de tela

- `src/telas/`: telas ligadas ao `store` e ao motor (Terminal, Recrutamento, Raça, Classe, Origens, Jornada, Combatentes, Ficha, Interlúdio, Comando, Arquivos, Livro, Crônica, Escriba, Codex). Um só template responsivo.
- `src/artboards/`: telas do design com conteúdo de exemplo fixo (Componentes, Estados e EstadosMobile, em `/sistema/*`). `components/Dual.tsx` escolhe a versão pela largura (até 767 px é celular). A lógica de Componentes é uma classe `DCLogic` (`artboards/componentes.logica.js`, copiada do design) ligada ao React por `useArtboard()` de `src/lib/dc.ts`. Os artboards sem rota (Terminal, Recrutamento, RacaMaykr, JornadaAtributos, FichaViva…) ficam em `referencia/artboards-vue/` como referência visual, fora do build.

Rotas: uma pasta por rota em `src/app/`, com um `page.tsx` fino que só desenha a tela de `src/telas/`. Parâmetros com `useParams()`. Os redirects `/recrutamento/racas` e `/recrutamento/classes` ficam em `next.config.ts`. A rota inexistente cai em `src/app/not-found.tsx`.

Helpers de equivalência com o Vue, em `src/lib/cx.ts`: `cx` (`:class`), `sx` (`:style`), `vf` (`v-for` sobre objeto ou número) e `nativo` (o `@change` nativo, que só dispara ao confirmar; o `onChange` do React dispara a cada tecla). Em `src/lib/form.ts`: `numero` (`v-model.number`). Efeitos com corpo curto: use chaves, porque no Chrome atual `window.scrollTo` devolve uma Promise e o React a trataria como função de limpeza.

### Shell e navegação

`src/app/layout.tsx` carrega o CSS global e as fontes e monta `ClientRoot`, que carrega `components/Shell.tsx` só no navegador (`dynamic(..., { ssr: false })`): estado e largura da tela vivem lá, como no SPA antigo, sem divergência de hidratação. O `Shell` é a raiz `.pa.app`: renderiza `SiteNav` (desktop) ou `MobileNav` (celular), os avisos (`avisar()` do store) e a tela da rota, com `key` pelo caminho. As rotas de `ROTAS_BARE` (a Jornada) trazem o próprio cabeçalho. As telas vindas do design usam `<a href="/rota">` comum; um listener de clique no `Shell` converte links internos em `router.push`. `NavLink` mantém as classes `router-link-active` que o CSS usa.

### Estilo

`src/styles/portal.css` é a folha do design, copiada sem alterações: classes utilitárias (`pn`, `btn`, `chip`, `tag`, `at`, `trk`, `mira`, `ammo`…) mais variáveis de cor e fonte em `:root`. O layout de cada tela vem em `style` inline, como no design. Ajustes do app ficam em `src/styles/app.css`. Reaproveite as classes existentes em vez de criar CSS novo; a cor brasa (`--brasa`) é reservada à ação principal de cada tela.

### Assistente de criação

`src/lib/jornada.ts` define a ordem dos passos (`passosDe`: Treino e Protocolos somem quando não se aplicam) e as trocas seguras (`aplicarRaca`, `aplicarClasse` desfazem o que dependia da escolha anterior). `telas/Jornada.tsx` edita `store.rascunho` diretamente; ao selar, a ficha vai para `store.combatentes` e o rascunho só é apagado quando a Jornada desmonta (depois da troca de tela). Sem rascunho, a Jornada manda de volta a `/recrutamento`.
