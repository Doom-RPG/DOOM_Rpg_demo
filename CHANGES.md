# CHANGES

## Suíte de testes automatizados, CI e CLAUDE.md

### Testes (`tests/`)

204 testes em 7 arquivos, todos passando.

- `tests/helpers.ts`: `rhea()` (caso C-1 do Manual) e `ficha(raca, classe, atributos, nivel)`.
- `tests/casos-manual.test.ts` (6): casos C-1 a C-5 do Apêndice C e o exemplo do Ciborgue do capítulo 2.
- `tests/dados.test.ts` (44): contagens do Guia, ids únicos, referências cruzadas de raças, origens, classes, armas, antecedentes, tabelas de conjuração, faixas de honra e pacote de entrada.
- `tests/motor.test.ts` (63): modificadores, proficiência, ajustes raciais, limites 6–17, IVH, compra de 27 pontos, rolagem balanceada, PV e PEP contra as tabelas de referência do Manual, CA de cada classe, deslocamento, perícias repetidas, Especialização, proficiência com armas, munição e Bandoleira, conjuração, honra e rótulos.
- `tests/evolucao.test.ts` (29): requisitos de cada nível, pacote de entrada, subida de nível (todas as 12 classes do 1º ao 20º), selar a criação e validação de cada passo do assistente.
- `tests/store.test.ts` (15): estado inicial, gravação no `localStorage`, combatentes, Interlúdio, avisos, passos do assistente e trocas seguras de raça e classe.
- `tests/telas.test.ts` (43): as 22 rotas abrem sem erro de console; Terminal, navegação, Recrutamento, ficha viva (ataque gasta munição, contadores, descanso), Interlúdio (caso C-2 pela tela), painel do Mestre, Arquivos e componentes (Termo, Retrato, HUD, ponte dos artboards).
- `tests/jornada.test.ts` (4): criação completa da Rhea Vance pelo assistente, Recuar, linhagem do Demônio e compra de 27 pontos.

O arquivo antigo `tests/motor.test.ts` (6 testes) foi dividido entre `casos-manual` e o novo `motor`.

### Correção achada pelos testes

- `src/router.ts`, `src/pages/Jornada.vue`: abrir `/recrutamento/jornada` sem rascunho quebrava a tela (`Cannot read properties of null`). O redirecionamento passou para o `beforeEnter` da rota.

### Configuração

- `vite.config.ts`: `defineConfig` do `vitest/config`, cobertura com v8 (exclui `src/artboards/`, `main.ts`, `env.d.ts`).
- `package.json`: scripts `test:watch` e `test:coverage`; dependências de desenvolvimento `@vue/test-utils`, `happy-dom`, `@vitest/coverage-v8`.
- `.gitignore`: ignora `coverage/`.
- Cobertura atual: 92,6% das linhas, 85,6% dos ramos, 52,9% das funções.

### CI (`.github/workflows/ci.yml`)

- Roda a cada push em `main` ou `Grolla` e a cada PR para `main`.
- Passos: `npm ci`, `npm run test:coverage`, `npm run build`. O relatório de cobertura sobe como artefato por 7 dias.
- Node 22, cache do npm, tempo limite de 10 minutos, execução anterior do mesmo ramo é cancelada.

### CLAUDE.md

- Criado pelo `/init`: comandos, fluxo do `AGENTS.md`, arquitetura (motor único, store, dois tipos de tela, shell, estilo, assistente) e como os testes se organizam.
