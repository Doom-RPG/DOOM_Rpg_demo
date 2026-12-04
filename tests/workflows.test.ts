import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ler = (nome: string) => readFileSync(fileURLToPath(new URL(`../.github/workflows/${nome}`, import.meta.url)), 'utf8')

// Os workflows do demo só disparam; a lógica mora nos reutilizáveis da organização
// (repositório Doom-RPG/.github), para todos os repositórios seguirem o mesmo CI.
const ORG = 'Doom-RPG/.github/.github/workflows'

describe('workflow CI', () => {
  const yml = ler('ci.yml')

  it('roda a cada push em main, DEV ou Grolla e a cada PR para main', () => {
    expect(yml).toMatch(/push:\s+branches: \[main, DEV, Grolla\]/)
    expect(yml).toMatch(/pull_request:\s+branches: \[main\]/)
  })

  it('pode ser disparado à mão pela aba Actions', () => {
    // execução que falha na largada não aceita "Re-run": o disparo manual cobre esse caso
    expect(yml).toMatch(/^\s+workflow_dispatch:/m)
  })

  it('chama o CI reutilizável da organização', () => {
    expect(yml).toContain(`uses: ${ORG}/ci-node.yml@main`)
  })

  it('mantém Node 22, testes com cobertura e build', () => {
    expect(yml).toMatch(/node-version: "22"/)
    expect(yml).toMatch(/test-script: "test:coverage"/)
    expect(yml).toMatch(/build-script: "build"/)
  })

  it('só lê o repositório e cancela execuções antigas da mesma ref', () => {
    expect(yml).toMatch(/permissions:\s+contents: read/)
    expect(yml).toMatch(/cancel-in-progress: true/)
  })
})

describe('workflow auto-assign', () => {
  const yml = ler('auto-assign.yml')

  it('roda ao abrir issue e ao abrir PR, com permissão para atribuir nos dois', () => {
    expect(yml).toMatch(/issues:\s+types: \[opened\]/)
    expect(yml).toMatch(/pull_request:\s+types: \[opened\]/)
    expect(yml).toMatch(/issues: write/)
    expect(yml).toMatch(/pull-requests: write/)
  })

  it('chama o auto-assign reutilizável da organização', () => {
    // a versão da ação (fixada por commit, v4+, que entende PRs) fica no reutilizável
    expect(yml).toContain(`uses: ${ORG}/auto-assign.yml@main`)
    expect(yml).not.toMatch(/pozil\/auto-assign-issue/)
  })

  it('mantém o responsável definido pela organização', () => {
    expect(yml).toMatch(/assignees: "victoraugustotlb"/)
    expect(yml).toMatch(/num-of-assignees: 1/)
  })
})
