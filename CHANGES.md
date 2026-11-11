# CHANGES

## Portal Argent: site da campanha DOOM RPG (primeira versão)

Aplicação web em Vite + Vue 3 + TypeScript, feita a partir do design "Portal Argent — Design do site" e dos PDFs em `refs/`.

### Estrutura

- `index.html`, `vite.config.ts`, `tsconfig.json`, `package.json`: projeto Vite. `npm run dev` sobe em `http://localhost:5173`.
- `src/styles/portal.css`: folha de estilo do design, sem alterações. `src/styles/app.css`: ajustes do app (navegação fixa, gaveta, avisos, impressão).
- `public/img/`: 13 imagens do design (raças, origens, armas, Serrat, ARC Mech).
- `.claude/launch.json`: configuração do servidor local para a prévia.

### Regras (`src/rules/`)

- `dados.ts`: banco de dados do Protocolo Argent. 5 raças, 4 origens, 12 classes com progressão 1–20, 13 antecedentes, 18 perícias, armaduras, arsenal, munição, células Argent, honra, pacote de entrada e cartões de regra.
- `motor.ts`: motor único de cálculo (Manual do Sistema, Apêndice B). Atributos com ajustes raciais e limite 6–17, PV, PEP, CA com fórmula explicada, perícias com troca de repetidas, proficiência com armas (inclui Desdém pela Pólvora), ataques, CDs, munição, rolagem balanceada, compra de 27 pontos, subida de nível com lista "antes → depois" e validações de cada passo.
- `tests/motor.test.ts`: 6 testes. Casos C-1, C-2, C-3, C-4 e C-5 do Apêndice C do Manual, o exemplo do Ciborgue do capítulo 2 e a regra do Sentinela com Armas UAC.

### Telas

- Com dados reais: Terminal, Recrutamento (Dossiê com nome, foto e rascunho), raças (roda de seleção, comparação, gaveta), classes, origens, Jornada em até 10 passos com HUD vivo, Meus Combatentes, ficha viva (modo sessão, rolagem de ataques, munição, condições), Interlúdio, painel do Mestre e Arquivos com busca.
- Vindas direto dos artboards do design, com conteúdo de exemplo (`src/artboards/`, desktop e celular): Crônica, Livro (estante e capítulo), notas de cena, revisão do capítulo, Codex, biblioteca de componentes e estados.
- `src/lib/dc.ts`: ponte que roda a lógica dos artboards como componentes Vue.

### Estado

- `src/store/index.ts`: campanha, combatentes e rascunho guardados no `localStorage`. Vem com a Rhea Vance de exemplo no nível 3.

### Verificado

- `npm test`: 6 testes passam.
- `npm run build`: compila sem erros.
- No navegador: criação de uma Humana Fuzileira (PV 11, PEP 3, CA 17 no nível 1) e Interlúdio da Rhea do 3º ao 5º (PV 39, PEP 16, Escopeta +6).

### Pendente

- Celular não testado nas telas com dados reais.
- Impressão do dossiê, painel do Mestre, compra de 27 pontos, rolagem balanceada e as demais raças e classes sem teste no navegador.
- Listas de protocolos não extraídas do Guia: os nomes são digitados à mão.
- Cristal Sentinela a cada nível par é suposição (tabela 9.5 do PDF saiu embaralhada na extração).
- Perfil de Mestre sem senha.
