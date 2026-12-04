# CHANGES

## ci: workflows passam a chamar os reutilizáveis da organização

### Contexto

A organização ganhou o repositório `Doom-RPG/.github` com workflows reutilizáveis
(`workflow_call`): `ci-node.yml` (testes + build Node/Vite) e `auto-assign.yml`
(atribuição de responsável). O demo deixa de repetir essa lógica e passa só a dispará-la,
para todos os repositórios da organização seguirem o mesmo CI.

### `.github/workflows/ci.yml`

- Antes: job próprio com `actions/checkout@v4`, `actions/setup-node@v4` (Node 22, cache npm),
  `npm ci`, `npm run test:coverage`, `npm run build` e upload da cobertura (`actions/upload-artifact@v4`).
- Agora: job `testes` chama `Doom-RPG/.github/.github/workflows/ci-node.yml@main` com
  `node-version: "22"`, `test-script: "test:coverage"` e `build-script: "build"`.
- O reutilizável faz os mesmos passos, já com `checkout@v7`, `setup-node@v7` e
  `upload-artifact@v7`, e guarda a cobertura como artifact `cobertura` por 7 dias.
- Mantidos: gatilhos (push em `main`/`Grolla`, PR para `main`), `concurrency` com
  `cancel-in-progress` e `permissions: contents: read`.
- Saiu o `timeout-minutes: 10` local; o reutilizável usa 15 minutos.

### `.github/workflows/auto-assign.yml`

- Antes: chamava `pozil/auto-assign-issue` (v4.1.0, fixada por commit) direto.
- Agora: job `assign` chama `Doom-RPG/.github/.github/workflows/auto-assign.yml@main` com
  `assignees: "victoraugustotlb"` e `num-of-assignees: 1`. A mesma ação, no mesmo commit,
  roda dentro do reutilizável.
- Mantidos: gatilhos (issue e PR abertos) e permissões `issues: write` / `pull-requests: write`.

### `tests/workflows.test.ts`

- Novo bloco `workflow CI`: gatilhos, chamada ao `ci-node.yml@main`, Node 22, scripts
  `test:coverage`/`build`, `contents: read` e `cancel-in-progress`.
- Bloco `workflow auto-assign` atualizado: exige a chamada ao `auto-assign.yml@main`, proíbe
  o uso direto da ação no repositório e confere responsável e quantidade.
- Resultado: 7 testes passando (4 falhavam antes da migração).

### `CLAUDE.md`

- Seção de CI explica que os workflows locais só disparam os reutilizáveis de `Doom-RPG/.github`.

### Não mudou

- `proof-html.yml` continua igual (não há reutilizável equivalente).

### Atenção

- Os reutilizáveis precisam estar na `main` do `Doom-RPG/.github`, e esse repositório precisa
  ser público. Sem isso o CI do demo falha com "workflow was not found".
