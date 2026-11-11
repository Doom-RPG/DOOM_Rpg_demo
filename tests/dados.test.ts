import { describe, expect, it } from 'vitest'
import {
  ANTECEDENTES, ARMADURAS, ARMAS, ATRS, CCA, CLASSES, CONJUNTO_PADRAO, CUSTO_COMPRA, ESTILOS, FAIXAS_HONRA, MUNICAO,
  ORIGEM, ORIGENS, PACOTE_ENTRADA, PERICIA, PERICIAS, RACAS, REGRAS, RELIQUIAS,
} from '@/rules/dados'

/** Integridade do banco de dados: toda referência cruzada aponta para algo que existe. */
describe('dados · contagens do Guia', () => {
  it('5 raças, 4 origens, 12 classes, 13 antecedentes, 18 perícias', () => {
    expect(RACAS).toHaveLength(5)
    expect(ORIGENS).toHaveLength(4)
    expect(CLASSES).toHaveLength(12)
    expect(ANTECEDENTES).toHaveLength(13)
    expect(PERICIAS).toHaveLength(18)
  })

  it('ids únicos em cada tabela', () => {
    for (const lista of [RACAS, ORIGENS, CLASSES, ANTECEDENTES, PERICIAS]) {
      const ids = lista.map((x) => x.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('conjunto padrão soma +5 em modificadores e a compra de 15 custa 9', () => {
    expect(CONJUNTO_PADRAO.reduce((s, v) => s + Math.floor((v - 10) / 2), 0)).toBe(5)
    expect(CUSTO_COMPRA).toEqual({ 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 })
  })
})

describe('dados · raças e origens', () => {
  it.each(RACAS.map((r) => [r.id, r] as const))('%s tem origem, perícias e imagem válidas', (_id, r) => {
    expect(ORIGEM[r.origem]).toBeDefined()
    expect(ORIGEM[r.origem].racas).toContain(r.id)
    for (const s of r.pericias) expect(PERICIA[s], s).toBeDefined()
    for (const a of Object.keys(r.ajustes)) expect(ATRS).toContain(a)
    expect(r.img).toMatch(/^\/img\/.+\.(jpg|png)$/)
    expect(r.fortes.length).toBeGreaterThanOrEqual(3)
    expect(r.fracos.length).toBeGreaterThanOrEqual(3)
    expect(r.honra).toBeGreaterThanOrEqual(-1)
    expect(r.honra).toBeLessThanOrEqual(1)
  })

  it('honra inicial: Sentinela +1, Demônio −1, demais 0', () => {
    expect(Object.fromEntries(RACAS.map((r) => [r.id, r.honra]))).toEqual({ humano: 0, sentinela: 1, maykr: 0, demonio: -1, ciborgue: 0 })
  })

  it('toda origem lista só raças que existem', () => {
    const ids = RACAS.map((r) => r.id as string)
    for (const o of ORIGENS) for (const r of o.racas) expect(ids).toContain(r)
  })
})

describe('dados · classes', () => {
  it.each(CLASSES.map((c) => [c.id, c] as const))('%s referencia perícias, armas e armadura que existem', (_id, c) => {
    expect([6, 8, 10, 12]).toContain(c.dv)
    expect(c.tr).toHaveLength(2)
    for (const a of [...c.tr, ...c.principal, ...c.sugestao]) expect(ATRS).toContain(a)
    expect(new Set(c.sugestao).size).toBe(6)
    for (const s of c.pericias) expect(PERICIA[s], s).toBeDefined()
    expect(c.pericias.length).toBeGreaterThanOrEqual(c.nPericias)
    for (const k of [...c.kit, ...c.profExtras]) expect(ARMAS[k], k).toBeDefined()
    if (c.armadura) expect(ARMADURAS[c.armadura]).toBeDefined()
  })

  it.each(CLASSES.map((c) => [c.id, c] as const))('%s tem progressão do 1º ao 20º e IVH nos níveis certos', (_id, c) => {
    for (let n = 1; n <= 20; n++) expect(c.niveis[n], `nível ${n}`).toBeTruthy()
    for (const n of c.ivh) expect(c.niveis[n]).toContain('IVH')
    for (const n of [4, 8, 12, 16, 19]) expect(c.ivh).toContain(n)
    expect(c.subclasses.opcoes.length).toBeGreaterThanOrEqual(2)
    expect(c.subclasses.nivel).toBeGreaterThanOrEqual(1)
    expect(c.subclasses.nivel).toBeLessThanOrEqual(3)
  })

  it('IVH extra: Fuzileiro no 6º e 14º, Infiltrador no 10º', () => {
    const ivh = Object.fromEntries(CLASSES.map((c) => [c.id, c.ivh.length]))
    expect(ivh.fuzileiro).toBe(7)
    expect(ivh.infiltrador).toBe(6)
    expect(Object.values(ivh).filter((n) => n === 5)).toHaveLength(10)
  })

  it('tabelas de conjuração têm 20 níveis', () => {
    for (const t of Object.values(CCA)) expect(t).toHaveLength(20)
    for (const c of CLASSES) {
      if (c.conj?.truques) expect(c.conj.truques).toHaveLength(20)
      if (c.conj?.conhecidas) expect(c.conj.conhecidas).toHaveLength(20)
    }
  })

  it('conjuradores completos começam com 2 células de 1º nível', () => {
    expect(CCA.completo[0]).toBe('2')
    expect(CCA.completo[19]).toBe('4·3·3·3·3·2·2·1·1')
    expect(CCA.meio[0]).toBe('')
    expect(CCA.meio[1]).toBe('2')
    expect(CCA.terco[2]).toBe('2')
    expect(CCA.pacto[10]).toBe('3 × 5º')
  })
})

describe('dados · arsenal, antecedentes e honra', () => {
  it('toda arma tem dano no formato XdY e munição de tipo conhecido', () => {
    for (const a of Object.values(ARMAS)) {
      expect(a.dano, a.id).toMatch(/^\d+d\d+$/)
      if (a.mun) {
        expect(MUNICAO[a.mun.tipo], a.id).toBeDefined()
        expect(a.mun.gasto).toBeGreaterThan(0)
      }
    }
  })

  it('relíquias e imagens de armas existem', () => {
    for (const r of RELIQUIAS) expect(ARMAS[r].cat).toBe('reliquia')
    expect(ARMAS.pistola_uac.mun).toBeUndefined()
  })

  it('reserva de munição cresce com a Bandoleira (R-7.1)', () => {
    expect(MUNICAO.cartuchos.reserva).toEqual([30, 40, 50])
    expect(MUNICAO.balas.reserva).toEqual([90, 135, 180])
    for (const m of Object.values(MUNICAO)) expect(m.reserva[1]).toBeGreaterThanOrEqual(m.reserva[0])
  })

  it('antecedentes dão duas perícias diferentes que existem', () => {
    for (const a of ANTECEDENTES) {
      expect(a.pericias[0]).not.toBe(a.pericias[1])
      for (const s of a.pericias) expect(PERICIA[s], a.id).toBeDefined()
    }
  })

  it('faixas de honra cobrem −8 a +8 sem buraco nem sobreposição', () => {
    for (let h = -8; h <= 8; h++) expect(FAIXAS_HONRA.filter((f) => h >= f.min && h <= f.max), `honra ${h}`).toHaveLength(1)
  })

  it('pacote de entrada cresce com o nível', () => {
    for (let i = 1; i < PACOTE_ENTRADA.length; i++) {
      expect(PACOTE_ENTRADA[i].nivel).toBeGreaterThan(PACOTE_ENTRADA[i - 1].nivel)
      expect(PACOTE_ENTRADA[i].cristais).toBeGreaterThanOrEqual(PACOTE_ENTRADA[i - 1].cristais)
    }
  })

  it('cartões de regra e estilos têm texto', () => {
    for (const r of Object.values(REGRAS)) {
      expect(r.titulo).toBeTruthy()
      expect(r.texto.length).toBeGreaterThan(20)
      expect(r.fonte).toContain('Guia do Combatente')
    }
    expect(Object.keys(ESTILOS)).toContain('defesa')
  })
})
