# CHANGES

## Migração de stack: Vite + Vue 3 → Next.js 15 + React 19 (telas e funcionalidades idênticas)

Testes: 524 passando em 21 arquivos (`npm test`). As 5 falhas restantes já existiam antes da migração e não têm relação com ela: `imagens` (a pasta `refs/` foi apagada do disco) e `workflows` (o `ci.yml` local difere do esperado). `npm run build` (Next, com checagem de tipos) passa com as 19 rotas.

Decisões do usuário: migração no lugar, dentro de `DOOM_Rpg_demo/`; estado com Valtio; só os artboards com rota portados; publicação em servidor Next (Node/Vercel).

### 1. Stack e configuração
- `package.json`: entra `next`, `react`, `react-dom`, `valtio`, `@vitejs/plugin-react`, `@testing-library/*`, `@types/*`. Sai `vue`, `vue-router`, `@vitejs/plugin-vue`, `@vue/test-utils`. `vite` fica fixado na 5, só como base do Vitest 2.
- Scripts: `dev` (`next dev`, porta 3000), `build` (`next build`), `start`, `test`, `test:watch`, `test:coverage`, `typecheck`.
- `next.config.ts`: `basePath` por `NEXT_PUBLIC_BASE_PATH` e os redirects `/recrutamento/racas` → `/humano` e `/recrutamento/classes` → `/fuzileiro`.
- `tsconfig.json` com o plugin do Next. `vitest.config.ts` com React, `testTimeout` de 20 s e navegação do happy-dom desligada. `.gitignore`: `.next`, `next-env.d.ts`. `.claude/launch.json` na porta 3000.
- Removidos: `index.html`, `src/main.ts`, `src/App.vue`, `src/router.ts`, `src/env.d.ts`, `vite.config.ts` e todos os `.vue`.

### 2. Estado
- `src/store/base.ts` (novo): tipos, `CHAVE`, `inicial()`, `migrar()`, `carregar()`, `gravar()` e `criarAcoes()` (todas as ações do store, com o mesmo corpo de antes).
- `src/store/index.ts`: `proxy()` do Valtio + `subscribe` para o `localStorage`, na mesma chave `portal-argent/v1`. Os dados já salvos continuam abrindo. A API exportada não mudou.
- `src/lib/vivo.ts`: `useVivo(store)` (a tela redesenha a cada mudança e lê/escreve direto no proxy) e `useLocal()` (estado local reativo).

### 3. Rotas, moldura e navegação
- `src/app/`: uma pasta por rota, com `page.tsx` fino. As rotas são as mesmas 19 do `router.ts` antigo, mais o `not-found.tsx`.
- `src/app/layout.tsx` + `components/ClientRoot.tsx`: o `Shell` roda só no navegador (`ssr: false`), como o SPA, sem flash de layout.
- `components/Shell.tsx` (antigo `App.vue`): nav desktop/celular, avisos, atalho "/", links `<a href>` internos viram `router.push`, rota *bare* da Jornada, volta ao topo a cada rota.
- `components/NavLink.tsx`: mantém as classes `router-link-active` do CSS. `SiteNav.tsx` (`forwardRef` com `focar`) e `MobileNav.tsx`.

### 4. Componentes e telas
- 16 componentes em `.tsx` (Arte, Retrato, ImagemMidia, Gaveta e Termo com `createPortal`, ImprimirDossie, FichaImpressa, SeletorProtocolos, HudCombatente, RoladorDados, EditorAmeaca, DetalheProtocolo, ImportarCampanha, Restrito, Visor3D, Dual).
- 18 telas em `src/telas/*.tsx` (a pasta `src/pages` foi renomeada, porque o Next reservaria o nome). Os templates foram convertidos de forma mecânica a partir do `<template>` Vue, com o parser oficial do Vue; a lógica foi portada à mão.
- `src/artboards/`: Componentes, Estados e EstadosMobile. A lógica `DCLogic` foi copiada em `componentes.logica.js` e é ligada por `useArtboard()` (`src/lib/dc.ts`). Os artboards sem rota foram para `referencia/artboards-vue/`, fora do build.
- `src/lib/cx.ts`: `cx` (`:class`), `sx` (`:style`), `vf` (`v-for` sobre objeto/número), `nativo` (o `@change` nativo, que confirma só no blur/Enter, usado no número do ato e do capítulo). `src/lib/form.ts`: `numero` (`v-model.number`). `src/lib/viewport.ts`: `useIsMobile` com `useSyncExternalStore`. `src/lib/arte.ts`: base do site por `NEXT_PUBLIC_BASE_PATH`. `src/types/css.d.ts`: variáveis CSS inline.

### 5. Correções de comportamento achadas na migração
- No Chrome atual, `window.scrollTo` devolve uma Promise. Um efeito de corpo curto a devolvia ao React como "limpeza" e quebrava a troca de rota (achado no navegador real; o happy-dom não reproduz). Todos os efeitos agora usam chaves, e há um teste de regressão em `shell.test.tsx`.
- `v-if` com condição composta (`a || b`) e com valor `0`: as condições vão entre parênteses e com `!!`, para não aparecer "0" na tela.
- Select com `v-model` + `@change` (condições da ficha viva): um `onChange` só, que atualiza o modelo primeiro.

### 6. Testes
- Os testes de tela do Vue foram portados com as mesmas asserções: `telas.test.tsx` (60), `jornada.test.tsx`, `livro.test.tsx`, `codex.test.tsx`, `impressao.test.tsx`, `posicionar.test.tsx`. Novos: `infra.test.tsx` (store Valtio, viewport, ponte dos artboards), `shell.test.tsx` e `componentes.test.tsx`.
- `tests/util/abrir.tsx` monta o app pela tabela de `src/app/**/page.tsx` e pelos redirects do `next.config.ts`. `tests/util/navegacao.tsx` é o dublê de `next/navigation` e `next/link`. `tests/util/dom.ts` e `tests/util/montar.tsx` imitam a API do `@vue/test-utils`.
- `store.test.ts`: espera um tick do relógio no lugar do `nextTick` do Vue (o Valtio grava depois de um microtask).

### 7. Verificação no navegador
- Next (`next start`) e Vue (`vite`) lado a lado, em 1440×900 e 390×844. As 18 rotas tiveram a mesma quantidade de elementos, o mesmo texto e a mesma posição/tamanho de cada elemento. As diferenças vistas eram só das animações (brasas, holograma) e do tempo de carga das imagens.
- Fluxo real: Dossiê → Jornada → passo 2, sem erros no console.

### Pendências
- O CI (`.github/workflows/ci.yml`) chama `npm run test:coverage` e `npm run build`, que continuam existindo, então não foi alterado. Os testes de `workflows` já falhavam antes.
- Suíte E2E com Playwright: ficou de fora (exige baixar navegadores). A verificação foi feita no navegador do app.
- Commit, push e PR: aguardam a sua validação. A branch atual é `DEV`; o `AGENTS.md` pede `Grolla`.

---

## Rodada de revisão (notas de 17/11): campanha do zero, marcos, criação, artes, ficha impressa, rolador, Livro, Codex e Bestiário

Testes: 502 em 17 arquivos, todos passando (`npm test`). `npm run build` passa. Casos C-1 a C-5 do Manual sem mudança.

Decisões do usuário: Node e Git instalados via winget; sincronização por arquivo JSON (exportar/importar); combatente novo sempre no 1º nível e alcança o grupo pelo Interlúdio (mesmos Cristais do pacote R-9.6); troca da perícia repetida (raça + antecedente) no passo Antecedente; PV no 1º nível sempre o máximo do dado.

### 0. Referências e artes
- `refs/` já tinha o Guia v3 e o Manual de 18/11. `refs/pacote-manifesto.csv`: manifesto do pacote.
- `public/img/pacote/`: as 73 imagens do pacote. `public/img/pacote/sem-faixa/`: raças R02–R05 e classes K01–K12 recortadas (80% de cima, sem esticar) para onde o site põe o próprio título.
- `public/models/indice.json`: lista dos modelos 3D publicados com o site (vazia).

### 1. Campanha do zero e Pontos de Marco
- `src/store/index.ts`: versão 2. Sem Rhea nem campanha de exemplo; Ato I, Cap. 1, nível 1. `migrar()`: tira `rhea-vance`, zera a campanha só se ainda for a de exemplo, `tratamento` → `genero`, texto antigo de protocolos → `anotacoes`. Novos estados: `marcos`, `feed`, `rancho`, `prisao`, `livro`, `bestiario`, `aliados`, `modelos`, `metodoTravado`, `limiteRerolagens`. `registrarPM`, `ajustarPM`, `removerPM`, `pmAtual`, `encerrarCapituloAtual`.
- `src/rules/dados.ts`: `FONTES_PM`, `PM_DOIS_NIVEIS`, `TETO_ATO`. `src/rules/motor.ts`: `somaPM`, `encerrarCapitulo` (1 ou 2 níveis, teto do ato e do 20º, excedente vira Cristal).
- `Comando.vue`: painel de PM (botões por fonte, ajuste com motivo, registro com desfazer, previsão, chave de visibilidade, Encerrar capítulo). Cristais do teto ficam em `cristaisPendentes` e são escolhidos no Interlúdio.
- Rhea só existe em `tests/helpers.ts` (`rhea()`, `rheaNoNivel3()`).

### 2. Criação de personagem
- Atributos: o jogador escolhe Conjunto padrão, Compra de 27 ou Rolar dados (4d6, menor riscado), com "Rolar novamente" e limite do Mestre; registro de auditoria em `rolagensLog`. Rolagem balanceada intacta. PV: "Média fixa" ou "Rolar Dado de Vida" (`pvMetodo`, `pvRolagens`), rolado no Interlúdio.
- Perícias: "Já tem" desabilitado (`aria-disabled`) em classe e Habilidoso (`opcoesPericias`, `periciasJaTem`); painel de trocas removido; repetida raça + antecedente pede a troca no Antecedente (`sobreposicaoRacaAntecedente`).
- Tooltips: `Termo.vue` com Teleport, `position: fixed`, vira para cima, margem de 12 px, rolagem, Esc, clique fora e folha no celular (`src/lib/posicionar.ts`).
- Gênero (Masculino, Feminino, Outros) no Juramento; Outros usa os nomes do Guia.
- Protocolos: `src/rules/protocolos.ts` com os 186 cartões do 8.7 e as listas do 8.8 (gerados do Guia). `SeletorProtocolos.vue` respeita truques, conhecidos/preparados e nível máximo (R-8.2/R-8.3, caso C-22); `DetalheProtocolo.vue` mostra o cartão completo, também na ficha viva.
- Treino e pacote de entrada saíram da Jornada.

### 3. Imagens
- Raças, classes, 28 armas, equipamentos, coletáveis, power-ups, melhorias, Serrat (G01) e ARC Mech (G02) mapeados; Crisol com A23 e V01 como miniatura. 12 armas novas do Guia cap. 5 (Gauss, Balista, Acelerador, Ciclador, Pulverizador, Devastador, Chainshot, Lançador de Granadas de Cerco, Maça do Pavor, BFG 9000, Unmaykr, BFC); armas de TR mostram CD.
- `src/lib/arte.ts` (BASE_URL) e `Arte.vue` (largura/altura, lazy, ícone de falha, poço #1F2024). Router usa `createWebHistory(BASE_URL)`.

### 4. Ficha impressa
- `FichaImpressa.vue` + `ImprimirDossie.vue` + `src/styles/impressao.css`: Ficha de Combatente do Guia (A4, frente e verso) no estilo do Portal; usada na Jornada e na ficha viva.

### 5. Ficha viva
- `RoladorDados.vue`: d4–d100, quantidade, modificador, expressão livre (`src/lib/rolagem.ts`), vantagem/desvantagem, rolagens rápidas e histórico com hora e fórmula. Inventário com artes; protocolos com detalhe e edição.

### 6. Livro, Crônica e Escriba
- Páginas reais: `Livro.vue`, `LivroCapitulo.vue`, `Cronica.vue`, `EscribaNotas.vue`, `EscribaRevisao.vue` (rotas trocadas). O Mestre cria, edita, ordena, apaga e publica atos e capítulos, com capa, imagens no texto e objetivos. Imagens no IndexedDB (`src/lib/midia.ts`). Exportar/importar campanha (`src/lib/pacote.ts`, `ImportarCampanha.vue`): o arquivo dos jogadores leva só o publicado e revelado.

### 7. Codex
- `Codex.vue`: todas as categorias funcionam; contagens dos dados (`src/lib/codex.ts`); revelação separada de lore, táticas e Ponto Fraco; sem fichas de números. `Visor3D.vue`: three.js sob demanda, STL/3MF, girar, zoom, mover, restaurar, girar sozinho, luzes Inferno/Marte/Urdak, estados de carregando e erro, prévia 2D. Envio de modelo até 25 MB.

### 8. Bestiário
- `src/rules/bestiario.ts`: 31 fichas do Manual cap. 14 e tabela R-10.5. `grauDoND`, `xpDoND`, `profDoND`, `limiarVacilante`, `custoMotosserra`, `derivarInimigo`, `validarInimigo`, `inimigoVazio`. `EditorAmeaca.vue` e seção Bestiário no Comando (busca, filtros por facção e grau, criar, duplicar, apagar).

### Outros
- `tests/setup.ts`: localStorage em memória quando o Node 25+ esconde o do happy-dom.
- `Gaveta.vue` agora vai para o `<body>` (ficava sob a barra do site).
- Dependência nova: `three@^0.170.0`.

### Verificação no navegador (desktop 1366 px e celular 375 px) e correções
- Conferidos: Terminal vazio, Recrutamento, Jornada (raça, atributos rolados, arsenal com cartão perto do rodapé), ficha viva com rolador, Comando (PM e Bestiário), Livro (criar, editar, capa e imagem no texto pelo IndexedDB, publicar), Crônica, Escriba (notas, pacote sem a nota secreta, revisão e publicação), Codex (categorias, envio de um .stl e visor 3D com girar e luz Urdak), ficha impressa (frente e verso) e cartão de regra como folha no celular. Nenhuma rota rola para o lado em 375 px.
- `FichaImpressa.vue` / `impressao.css`: a classe `.val` colidia com a `.val` do design (chip escuro de valor); virou `.fi-val`. Números da tabela de armas não quebram linha.
- `Terminal.vue`: a porta do Recrutamento passava da tela no celular e era cortada; agora encolhe e o botão "Entrar" desce para baixo do título.
- `Cronica.vue`, `EscribaNotas.vue`, `EscribaRevisao.vue`: o acento de "CRÔNICA" encostava no caminho (crumbs); mais espaço entre os dois.
- `Codex.vue`: as abas quebram linha no painel estreito ("Ponto Fraco" ficava cortado); envio de modelo 3D virou botão.
- `RoladorDados.vue`: no celular, a lista de 33 rolagens rápidas começa fechada.
- `src/lib/livro.ts` (`publicarRevisao`): publicar a revisão do Escriba substituía o texto inteiro e apagava as imagens que o Mestre tinha inserido; agora elas continuam, no fim do capítulo, e a Revisão avisa antes. Teste novo em `tests/livro.test.ts`.

### Testes novos ou reescritos
`marcos`, `rolagem`, `pericias`, `genero`, `bestiario`, `imagens`, `posicionar`, `impressao`, `livro`, `codex`; `dados`, `store`, `telas`, `jornada`, `motor`, `evolucao` atualizados.
