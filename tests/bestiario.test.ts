import { describe, expect, it } from 'vitest'
import { BESTIARIO_BASE, TABELA_ND } from '@/rules/bestiario'
import { custoMotosserra, derivarInimigo, grauDoND, inimigoVazio, limiarVacilante, profDoND, validarInimigo, xpDoND } from '@/rules/motor'

/** Manual do Sistema, cap. 14 · "Resumo do bestiário": criatura, grau, ND, XP, papel, CA, PV. */
const RESUMO: [string, string, string, number, string, number, number][] = [
  ['zumbi', 'Extra-baixo', '1/8', 25, 'Forragem', 8, 16],
  ['alma', 'Extra-baixo', '1/4', 50, 'Assaltante', 12, 9],
  ['gargula', 'Extra-baixo', '1/4', 50, 'Atirador', 13, 13],
  ['tropa', 'Extra-baixo', '1/4', 50, 'Forragem', 14, 11],
  ['imp', 'Baixo', '1/2', 100, 'Assaltante', 13, 12],
  ['soldado', 'Baixo', '1/2', 100, 'Atirador', 14, 18],
  ['escudo', 'Baixo', '1', 200, 'Elite', 15, 33],
  ['drone_maykr', 'Baixo', '1', 200, 'Atirador', 14, 22],
  ['pinky', 'Médio', '2', 450, 'Bruto', 15, 45],
  ['espectro', 'Médio', '3', 700, 'Bruto', 15, 52],
  ['prowler', 'Médio', '2', 450, 'Assaltante', 14, 52],
  ['carcaca', 'Médio', '3', 700, 'Controlador', 14, 71],
  ['revenant', 'Médio-alto', '4', 1100, 'Atirador', 14, 90],
  ['caco', 'Médio-alto', '5', 1800, 'Bruto', 15, 110],
  ['cav_infernal', 'Médio-alto', '5', 1800, 'Bruto', 16, 104],
  ['whiplash', 'Médio-alto', '4', 1100, 'Assaltante', 15, 90],
  ['arachnotron', 'Alto', '7', 2900, 'Atirador', 17, 150],
  ['mancubus', 'Alto', '8', 3900, 'Bruto', 16, 182],
  ['elemental_dor', 'Alto', '7', 2900, 'Controlador', 15, 165],
  ['cav_pavor', 'Alto', '9', 5000, 'Elite', 18, 195],
  ['barao', 'Capitão', '12', 8400, 'Elite / Chefe', 18, 230],
  ['archvile', 'Capitão', '11', 7200, 'Controlador / Chefe', 16, 215],
  ['doomhunter', 'Capitão', '12', 8400, 'Chefe', 18, 220],
  ['marauder', 'Capitão', '14', 11500, 'Chefe / Duelista', 18, 190],
  ['tirano', 'Capitão', '14', 11500, 'Chefe / Elite', 19, 290],
  ['gladiador', 'Comandante', '18', 20000, 'Chefe', 19, 300],
  ['ciberdemonio', 'Comandante', '19', 22000, 'Chefe', 19, 330],
  ['aranha', 'Comandante', '19', 22000, 'Chefe', 19, 350],
  ['khan', 'General', '23', 50000, 'Chefe de Campanha', 20, 330],
  ['ahzrak', 'General', '23', 50000, 'Chefe de Campanha', 21, 400],
  ['icone', 'General', '26', 90000, 'Chefe Final', 21, 420],
]

describe('bestiário · as 31 fichas do Manual (cap. 14)', () => {
  it('31 criaturas: 28 Infernais, 2 Maykr, 1 UAC; ids únicos', () => {
    expect(BESTIARIO_BASE).toHaveLength(31)
    expect(new Set(BESTIARIO_BASE.map((i) => i.id)).size).toBe(31)
    const f: Record<string, number> = {}
    for (const i of BESTIARIO_BASE) f[i.faccao] = (f[i.faccao] ?? 0) + 1
    expect(f).toEqual({ Infernal: 28, Maykr: 2, UAC: 1 })
  })

  it.each(RESUMO)('%s bate com o resumo do Manual', (id, grau, nd, xp, papel, ca, pv) => {
    const i = BESTIARIO_BASE.find((x) => x.id === id)!
    expect(i, id).toBeDefined()
    expect({ grau: i.grau, nd: i.nd, xp: i.xp, papel: i.papel, ca: i.ca, pv: i.pv }).toEqual({ grau, nd, xp, papel, ca, pv })
  })

  it('toda ficha tem os campos de R-11.3', () => {
    for (const i of BESTIARIO_BASE) {
      expect(i.nome.length, i.id).toBeGreaterThan(2)
      expect(i.tipo.length, i.id).toBeGreaterThan(2)
      expect(['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso']).toContain(i.tamanho)
      expect(Object.keys(i.atributos)).toEqual(['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'])
      expect(i.acoes.length, i.id).toBeGreaterThan(0)
      expect(i.deslocamento.length, i.id).toBeGreaterThan(0)
      expect(i.nota.length, i.id).toBeGreaterThan(5)
      expect(i.revelado).toEqual({ ficha: false, lore: false, taticas: false, pontoFraco: false })
    }
  })

  it('pontos fracos do Guia com alvo, arma ideal e efeito', () => {
    const pf = (id: string) => BESTIARIO_BASE.find((i) => i.id === id)!.pontoFraco
    expect(pf('caco')).toEqual({ alvo: 'Boca aberta', armaIdeal: 'Bomba de Adesão, granada', efeito: 'Engole o explosivo e fica Vacilante na hora.' })
    expect(pf('elemental_dor')).toMatchObject({ alvo: 'Núcleo exposto', armaIdeal: 'Lança-Foguetes, Chainshot' })
    expect(pf('zumbi')).toEqual({ alvo: '', armaIdeal: '', efeito: '' })
  })
})

describe('bestiário · valores derivados do ND (R-10.2, R-10.5)', () => {
  it('tabela-mestra com 34 linhas, de ND 0 a 30', () => {
    expect(TABELA_ND).toHaveLength(34)
    expect(TABELA_ND[0]).toMatchObject({ nd: '0', grau: 'Extra-baixo', xp: 10, prof: 2 })
    expect(TABELA_ND.at(-1)).toMatchObject({ nd: '30', grau: 'General', xp: 155000, prof: 9 })
  })

  it('grau, XP e proficiência saem do ND', () => {
    expect([grauDoND('1/8'), xpDoND('1/8'), profDoND('1/8')]).toEqual(['Extra-baixo', 25, 2])
    expect([grauDoND('5'), xpDoND('5'), profDoND('5')]).toEqual(['Médio-alto', 1800, 3])
    expect([grauDoND('11'), xpDoND('11'), profDoND('11')]).toEqual(['Capitão', 7200, 4])
    expect([grauDoND('23'), xpDoND('23'), profDoND('23')]).toEqual(['General', 50000, 7])
    expect(grauDoND('99')).toBeNull()
  })

  it('Vacilante: 15% dos PV arredondado para cima, só até Capitão', () => {
    expect(limiarVacilante(16, 'Extra-baixo')).toBe(3)
    expect(limiarVacilante(9, 'Extra-baixo')).toBe(2)
    expect(limiarVacilante(230, 'Capitão')).toBe(35)
    expect(limiarVacilante(330, 'Comandante')).toBeNull()
  })

  it('custo da motosserra pelo grau', () => {
    expect(['Extra-baixo', 'Baixo', 'Médio', 'Médio-alto', 'Alto', 'Capitão', 'Comandante', 'General'].map((g) => custoMotosserra(g as never)))
      .toEqual(['1 galão', '1 galão', '2 galões', '2 galões', '3 galões', 'Imune', 'Imune', 'Imune'])
  })

  it.each(BESTIARIO_BASE.map((i) => [i.id, i] as const))('%s: derivados batem com a ficha impressa', (_id, i) => {
    const d = derivarInimigo(i)
    expect(d.grau).toBe(i.grau)
    expect(d.xp).toBe(i.xp)
    expect(d.prof).toBe(i.prof)
    expect(d.motosserra).toBe(i.motosserra)
    const lim = i.vacilante.match(/com (\d+) PV/)
    expect(d.vacilante).toBe(lim ? Number(lim[1]) : null)
    expect(validarInimigo(i).erros).toEqual([])
  })

  it('validação aponta grau trocado, PV zerado e atributo fora de 1–30', () => {
    const i = { ...inimigoVazio(), nome: 'Imp Ancestral', nd: '2', grau: 'Baixo' as const, pv: 0, atributos: { FOR: 12, DES: 40, CON: 12, INT: 8, SAB: 10, CAR: 7 } }
    const v = validarInimigo(i)
    expect(v.erros).toContain('Grau Baixo não corresponde ao ND 2 (Médio).')
    expect(v.erros).toContain('PV precisa ser maior que 0.')
    expect(v.erros).toContain('DES 40 fora de 1–30.')
  })

  it('ficha nova parte de ND 1/4 com tudo vazio', () => {
    const i = inimigoVazio()
    expect(i).toMatchObject({ nd: '1/4', grau: 'Extra-baixo', xp: 50, prof: 2, faccao: 'Infernal' })
    expect(validarInimigo({ ...i, nome: 'X', pv: 10, ca: 12 }).erros).toEqual([])
  })
})
