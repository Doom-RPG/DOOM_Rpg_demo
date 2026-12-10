# Portal Argent

Site da campanha de RPG de mesa **DOOM: O Jogo de RPG** (sistema Protocolo Argent, baseado em D&D 5e). Reúne a criação guiada de personagens, a ficha em jogo, o andamento da campanha e as ferramentas do Mestre.

> O Inferno não espera. Registre seu combatente.

Projeto de fã, sem fins comerciais.

## Funcionalidades

| Área | O que faz | Rota |
| --- | --- | --- |
| Terminal | Campanha em curso, ordens do dia e combatentes | `/` |
| Recrutamento | Dossiê (nome, foto, rascunho), raças, origens e classes | `/recrutamento` |
| Jornada | Criação em até 10 passos, com o HUD calculando PV, PEP, CA e ataques | `/recrutamento/jornada` |
| Meus Combatentes | Ficha viva com modo sessão, rolagem de ataques, munição e condições | `/combatentes` |
| Interlúdio | Subida de nível guiada, com "antes → depois" | `/combatentes/:id/interludio` |
| Arquivos | Glossário de regras e busca | `/arquivos` |
| Comando | Painel do Mestre: campanha, grupo, Interlúdio e fichas | `/comando` |

Ainda com conteúdo de exemplo, vindo direto do design: Crônica (`/cronica`), Livro (`/livro`), notas de cena e revisão de capítulo (`/comando/notas`, `/comando/revisao`) e Codex (`/codex`).

## Como rodar

Requer Node.js e npm (o CI usa Node 22).

```bash
npm install
```

```bash
npm run dev
```

O site abre em `http://localhost:3000`.

| Comando | O que faz |
| --- | --- |
| `npm run build` | Build de produção do Next em `.next/` (checa os tipos) |
| `npm start` | Serve o build de produção em `http://localhost:3000` |
| `npm run typecheck` | Checagem de tipos do projeto inteiro |
| `npm test` | Suíte de testes |
| `npm run test:watch` | Testes em modo watch |
| `npm run test:coverage` | Testes com relatório de cobertura em `coverage/` |

## Tecnologias

Next.js 15 (App Router), React 19, TypeScript, Valtio (estado), Three.js (visor 3D), Vitest, Testing Library e happy-dom.

Publicação: servidor Node (`npm run build && npm start`) ou Vercel. Para servir num subcaminho, defina `NEXT_PUBLIC_BASE_PATH` (ex.: `/portal`) no build.

## Estrutura

```
src/rules/       banco de dados e motor de regras
src/app/         rotas do Next (uma pasta por rota, page.tsx fino)
src/store/       estado da aplicação (Valtio)
src/telas/       telas ligadas aos dados
src/artboards/   telas vindas do design (biblioteca do sistema)
src/components/  componentes compartilhados
src/styles/      folha de estilo do design e ajustes do app
public/img/      imagens
referencia/      artboards Vue originais, só como referência visual (fora do build)
tests/           testes automatizados (tests/fixtures/: manifesto do pacote de artes)
```

Toda a mecânica passa por `src/rules/`: a ficha guarda só os dados-base, e os valores derivados são recalculados a cada leitura. As telas não fazem contas por conta própria.

## Dados e privacidade

Não há backend. Fichas e campanha ficam no `localStorage` do navegador, então cada pessoa vê apenas os próprios dados. O app já vem com uma ficha de exemplo, Rhea Vance.

O perfil de Mestre é alternado pelo botão de perfil, **sem senha**. Não serve como controle de acesso.

Os documentos do sistema (Manual, Guia do Combatente, briefing e design do site) ficam no repositório privado [Doom-RPG/docs](https://github.com/Doom-RPG/docs), em `refs/`. O Manual do Sistema é de uso restrito do Mestre: não distribua aos jogadores nem torne aquele repositório público.

## Testes e CI

Os testes cobrem os casos do Apêndice C do Manual do Sistema, a integridade dos dados, o motor de regras, o estado, as rotas e a criação completa de um combatente.

O GitHub Actions roda testes e build (`.github/workflows/ci.yml`) a cada push em `main` ou `Grolla` e a cada PR para `main`.

## Pendências conhecidas

- Telas com dados reais ainda não validadas em celular.
- Listas de protocolos não foram extraídas do Guia: os nomes são digitados à mão.
- A frequência do Cristal Sentinela (a cada nível par) precisa ser conferida no Manual.
- Armazenamento compartilhado entre o grupo ainda não existe.

## Como contribuir

O processo está em [AGENTS.md](AGENTS.md): testes antes do código, trabalho na branch `Grolla` e PR para `main`. A arquitetura está detalhada em [CLAUDE.md](CLAUDE.md).
