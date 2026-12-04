import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ler = (nome: string) => readFileSync(fileURLToPath(new URL(`../.github/workflows/${nome}`, import.meta.url)), 'utf8')

describe('workflow auto-assign', () => {
  const yml = ler('auto-assign.yml')

  it('roda ao abrir issue e ao abrir PR, com permissão para atribuir nos dois', () => {
    expect(yml).toMatch(/issues:\s+types: \[opened\]/)
    expect(yml).toMatch(/pull_request:\s+types: \[opened\]/)
    expect(yml).toMatch(/issues: write/)
    expect(yml).toMatch(/pull-requests: write/)
  })

  it('usa uma versão da ação que entende PRs, fixada por commit', () => {
    // a tag antiga "v1" só lê payload.issue e falha em PR com "Couldn't find issue info"
    const uso = yml.match(/uses: pozil\/auto-assign-issue@([0-9a-f]{40}) # v(\d+)\.\d+\.\d+/)
    expect(uso).not.toBeNull()
    expect(Number(uso![2])).toBeGreaterThanOrEqual(4)
  })

  it('mantém o responsável definido pela organização', () => {
    expect(yml).toMatch(/assignees: victoraugustotlb/)
    expect(yml).toMatch(/numOfAssignee: 1/)
  })
})
