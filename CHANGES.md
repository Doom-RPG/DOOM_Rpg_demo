# CHANGES

## ci: CI roda na DEV e aceita disparo manual

### Contexto

O fluxo de trabalho passou a usar a branch `DEV` (PR `DEV → main`), mas o CI só rodava no push
em `main`/`Grolla`. Além disso, o CI do merge do PR #3 falhou na largada (o repositório
`Doom-RPG/.github` ainda era privado) e o GitHub não permite "Re-run" de execução que falha
na largada; sem `workflow_dispatch` não havia como rodar o CI de novo sem um commit novo.

### `.github/workflows/ci.yml`

- `push.branches`: `[main, Grolla]` → `[main, DEV, Grolla]`.
- Novo gatilho `workflow_dispatch:`, para rodar o CI à mão pela aba Actions.
- PR para `main`, `concurrency`, permissões e a chamada ao `ci-node.yml@main` não mudaram.

### `tests/workflows.test.ts`

- Teste de gatilhos agora exige `push` em `[main, DEV, Grolla]`.
- Novo teste: o workflow tem `workflow_dispatch`.
- Resultado: 8 testes passando (2 falhavam antes da mudança).

### `CLAUDE.md`

- Seção de CI lista os gatilhos novos (`DEV` e disparo manual).

### Observação

- Push na `DEV` com PR aberto para `main` roda o CI duas vezes (uma pelo push, outra pelo PR),
  porque as refs são diferentes e o `concurrency` não junta as duas.
