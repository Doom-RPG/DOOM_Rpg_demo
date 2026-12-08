# CHANGES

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
