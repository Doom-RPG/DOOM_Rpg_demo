import { describe, expect, it } from 'vitest'
import { FONTES_PM, TETO_ATO } from '@/rules/dados'
import { encerrarCapitulo, somaPM, type RegistroPM } from '@/rules/motor'

/** Manual R-9.1 (Pontos de Marco) e R-9.2 (teto por ato). */
const reg = (...fontes: (keyof typeof FONTES_PM)[]): RegistroPM[] =>
  fontes.map((fonte, i) => ({ id: String(i), fonte, pm: FONTES_PM[fonte].pm, quando: '2026-11-19T20:00:00Z' }))

describe('marcos · fontes de PM (R-9.1)', () => {
  it('tabela de fontes com os valores do Manual', () => {
    expect(Object.fromEntries(Object.entries(FONTES_PM).map(([k, v]) => [k, v.pm]))).toEqual({
      arena_facil: 1, arena_media: 2, arena_dificil: 3, arena_mortal: 4,
      chefe: 3, fase_colossal: 3, objetivo_principal: 3, objetivo_secundario: 1, segredo_maior: 1,
    })
    expect(FONTES_PM.objetivo_secundario.max).toBe(3)
    expect(FONTES_PM.segredo_maior.max).toBe(2)
    for (const f of Object.values(FONTES_PM)) expect(f.nome.length).toBeGreaterThan(3)
  })

  it('teto por ato: I ≤ 5, II ≤ 10, III ≤ 15, IV ≤ 20', () => {
    expect(TETO_ATO).toEqual({ I: 5, II: 10, III: 15, IV: 20 })
  })

  it('exemplo do Manual: 23 PM; com mais um secundário e um segredo, 25', () => {
    const base = reg('arena_media', 'arena_media', 'arena_dificil', 'arena_dificil', 'arena_mortal', 'chefe', 'objetivo_principal', 'objetivo_secundario', 'objetivo_secundario', 'segredo_maior')
    expect(somaPM(base)).toBe(23)
    expect(somaPM([...base, ...reg('objetivo_secundario', 'segredo_maior')])).toBe(25)
  })

  it('secundários contam no máximo 3; segredos maiores, no máximo 2', () => {
    expect(somaPM(reg('objetivo_secundario', 'objetivo_secundario', 'objetivo_secundario', 'objetivo_secundario'))).toBe(3)
    expect(somaPM(reg('segredo_maior', 'segredo_maior', 'segredo_maior'))).toBe(2)
  })

  it('ajuste manual soma ou subtrai, e o total nunca fica negativo', () => {
    const r = reg('arena_facil')
    expect(somaPM([...r, { id: 'a', fonte: 'ajuste', pm: 4, quando: '', nota: 'resgate de civis' }])).toBe(5)
    expect(somaPM([...r, { id: 'b', fonte: 'ajuste', pm: -9, quando: '' }])).toBe(0)
  })
})

describe('marcos · encerrar capítulo (R-9.1, R-9.2)', () => {
  it('1 nível com menos de 25 PM; 2 com 25 ou mais', () => {
    expect(encerrarCapitulo({ nivelGrupo: 1, ato: 'I', pm: 24 })).toEqual({ niveis: 1, cristais: 0, nivelFinal: 2 })
    expect(encerrarCapitulo({ nivelGrupo: 1, ato: 'I', pm: 25 })).toEqual({ niveis: 2, cristais: 0, nivelFinal: 3 })
    expect(encerrarCapitulo({ nivelGrupo: 1, ato: 'I', pm: 0 })).toEqual({ niveis: 1, cristais: 0, nivelFinal: 2 })
  })

  it('o nível que passaria do teto vira 1 Cristal Sentinela por personagem', () => {
    expect(encerrarCapitulo({ nivelGrupo: 4, ato: 'I', pm: 30 })).toEqual({ niveis: 1, cristais: 1, nivelFinal: 5 })
    expect(encerrarCapitulo({ nivelGrupo: 5, ato: 'I', pm: 10 })).toEqual({ niveis: 0, cristais: 1, nivelFinal: 5 })
    expect(encerrarCapitulo({ nivelGrupo: 5, ato: 'I', pm: 26 })).toEqual({ niveis: 0, cristais: 2, nivelFinal: 5 })
  })

  it('nunca acima do 20º', () => {
    expect(encerrarCapitulo({ nivelGrupo: 19, ato: 'IV', pm: 30 })).toEqual({ niveis: 1, cristais: 1, nivelFinal: 20 })
    expect(encerrarCapitulo({ nivelGrupo: 20, ato: 'IV', pm: 5 })).toEqual({ niveis: 0, cristais: 1, nivelFinal: 20 })
  })

  it('reproduz o exemplo de ritmo do Manual: campanha de 14 capítulos', () => {
    const atos = ['I', 'I', 'I', 'II', 'II', 'II', 'II', 'III', 'III', 'III', 'III', 'IV', 'IV', 'IV'] as const
    const ganhos = [1, 2, 1, 1, 2, 1, 1, 1, 2, 1, 1, 2, 2, 1]
    const finais = [2, 4, 5, 6, 8, 9, 10, 11, 13, 14, 15, 17, 19, 20]
    let nivel = 1
    atos.forEach((ato, i) => {
      const r = encerrarCapitulo({ nivelGrupo: nivel, ato, pm: ganhos[i] === 2 ? 26 : 18 })
      expect(r.niveis, `capítulo ${i + 1}`).toBe(ganhos[i])
      expect(r.cristais, `capítulo ${i + 1}`).toBe(0)
      nivel = r.nivelFinal
      expect(nivel, `capítulo ${i + 1}`).toBe(finais[i])
    })
  })
})
