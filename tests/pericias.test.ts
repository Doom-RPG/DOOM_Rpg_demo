import { describe, expect, it } from 'vitest'
import { derivar, opcoesPericias, pendencia, periciasJaTem, resumoPericias, sobreposicaoRacaAntecedente } from '@/rules/motor'
import { ficha, rhea } from './helpers'

/** Perícias que o personagem já tem ficam desabilitadas; a sobreposição raça + antecedente vira troca no Antecedente. */
describe('perícias · "Já tem"', () => {
  it('reúne raça (com a linhagem do Demônio), Habilidoso e antecedente', () => {
    const p = ficha('demonio', 'berserker')
    p.racaOpcoes.linhagem = 'cavaleiro'
    p.antecedente = 'piloto' // atletismo, percepção
    expect([...periciasJaTem(p)].sort()).toEqual(['atletismo', 'intimidacao', 'percepcao'])
    const h = ficha('humano', 'fuzileiro')
    h.pericias.raca = ['furtividade']
    h.antecedente = 'cientista' // história, tecnologia
    expect([...periciasJaTem(h)].sort()).toEqual(['furtividade', 'historia', 'tecnologia'])
  })

  it('na lista da classe, o que já tem vem marcado e não conta como escolha', () => {
    const p = ficha('sentinela', 'berserker') // raça: atletismo, ocultismo
    p.antecedente = 'heroi' // adestrar, sobrevivência
    const ops = opcoesPericias(p, 'classe')
    expect(ops.filter((o) => o.jaTem).map((o) => o.id).sort()).toEqual(['adestrar', 'atletismo', 'sobrevivencia'])
    expect(ops.filter((o) => !o.jaTem).map((o) => o.id).sort()).toEqual(['intimidacao', 'percepcao', 'xenobiologia'])
  })

  it('Habilidoso do Humano não oferece o que já tem nem o que marcou na classe', () => {
    const p = ficha('humano', 'fuzileiro')
    p.antecedente = 'piloto'
    p.pericias.classe = ['acrobacia']
    const ops = opcoesPericias(p, 'habilidoso')
    const ja = ops.filter((o) => o.jaTem).map((o) => o.id).sort()
    expect(ja).toEqual(['acrobacia', 'atletismo', 'percepcao', 'tecnologia'])
    expect(ops).toHaveLength(18)
  })

  it('a escolha de Habilidoso aparece como "Já tem" na classe', () => {
    const p = ficha('humano', 'fuzileiro')
    p.pericias.raca = ['intuicao']
    expect(opcoesPericias(p, 'classe').find((o) => o.id === 'intuicao')!.jaTem).toBe(true)
  })
})

describe('perícias · sem trocas por repetição no passo Perícias', () => {
  it('o passo Perícias não cobra mais trocas', () => {
    const p = ficha('humano', 'fuzileiro')
    p.antecedente = 'tecnico' // intuição, persuasão
    p.pericias.raca = ['percepcao']
    p.pericias.classe = ['atletismo', 'acrobacia']
    expect(pendencia(p, 'pericias')).toBeNull()
  })

  it('marcar na classe uma perícia que já tem é recusado', () => {
    const p = ficha('humano', 'fuzileiro')
    p.antecedente = 'piloto'
    p.pericias.raca = ['intuicao']
    p.pericias.classe = ['atletismo', 'acrobacia'] // atletismo vem do antecedente
    expect(pendencia(p, 'pericias')).toContain('Atletismo')
  })

  it('C-1 continua igual: a ficha da Rhea com trocas antigas ainda soma as mesmas perícias', () => {
    const per = derivar(rhea()).pericias.filter((s) => s.prof).map((s) => s.id).sort()
    expect(per).toEqual(['atletismo', 'intimidacao', 'intuicao', 'percepcao', 'sobrevivencia', 'tecnologia'])
    expect(resumoPericias(rhea()).trocas).toEqual(['sobrevivencia', 'intuicao'])
  })
})

describe('perícias · raça + antecedente repetidos (troca no Antecedente)', () => {
  it('aponta as perícias do antecedente que a raça já dá', () => {
    const p = ficha('sentinela', 'berserker')
    p.antecedente = 'acolito' // intuição, ocultismo
    expect(sobreposicaoRacaAntecedente(p)).toEqual(['ocultismo'])
    p.antecedente = 'errante' // atletismo, sobrevivência
    expect(sobreposicaoRacaAntecedente(p)).toEqual(['atletismo'])
    p.antecedente = 'heroi'
    expect(sobreposicaoRacaAntecedente(p)).toEqual([])
  })

  it('a linhagem do Demônio também conta', () => {
    const p = ficha('demonio', 'berserker')
    p.racaOpcoes.linhagem = 'imp' // acrobacia
    p.antecedente = 'musico' // acrobacia, atuação
    expect(sobreposicaoRacaAntecedente(p)).toEqual(['acrobacia'])
  })

  it('o Antecedente só sela com a troca feita, e a troca precisa ser uma perícia nova', () => {
    const p = ficha('sentinela', 'berserker')
    p.antecedente = 'acolito'
    expect(pendencia(p, 'antecedente')).toBe('escolha 1 perícia no lugar de Ocultismo')
    p.pericias.trocas = ['atletismo'] // a raça já dá
    expect(pendencia(p, 'antecedente')).toBe('escolha 1 perícia no lugar de Ocultismo')
    p.pericias.trocas = ['historia']
    expect(pendencia(p, 'antecedente')).toBeNull()
    expect(periciasJaTem(p).has('historia')).toBe(true)
    expect(derivar(p).pericias.find((s) => s.id === 'historia')!.prof).toBe(true)
  })

  it('sem sobreposição, nada a trocar', () => {
    const p = ficha('maykr', 'condutor')
    p.antecedente = 'golpista'
    expect(pendencia(p, 'antecedente')).toBeNull()
  })
})
