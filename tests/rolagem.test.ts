import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  derivar, novoPersonagem, podeRolar, rolar4d6, rolagemLivre, rolarAtributos, rolarDadoDeVida, rolagemBalanceada,
  selar, subirNivel, METODOS,
} from '@/rules/motor'
import { interpretarExpressao, rolarExpressao } from '@/lib/rolagem'
import { ficha } from './helpers'

/** Faz Math.random devolver, em ordem, os valores pedidos para dados de `faces` lados. */
function forcar(...pares: [number, number][]) {
  const fila = pares.map(([faces, v]) => (v - 1) / faces + 0.0001)
  return vi.spyOn(Math, 'random').mockImplementation(() => fila.shift() ?? 0)
}
afterEach(() => vi.restoreAllMocks())

describe('atributos · métodos', () => {
  it('os três métodos do jogador e a rolagem balanceada do Mestre', () => {
    expect(METODOS).toEqual({ padrao: 'Conjunto padrão', compra27: 'Compra de 27 pontos', rolagem: 'Rolar dados', rolagem_balanceada: 'Rolagem balanceada' })
  })
})

describe('atributos · 4d6, descarta o menor (D&D)', () => {
  it('soma os três maiores e aponta o dado descartado', () => {
    forcar([6, 3], [6, 6], [6, 1], [6, 4])
    expect(rolar4d6()).toEqual({ dados: [3, 6, 1, 4], descartado: 2, total: 13 })
  })

  it('com dados iguais, descarta só um deles', () => {
    forcar([6, 2], [6, 2], [6, 5], [6, 2])
    const r = rolar4d6()
    expect(r.total).toBe(9)
    expect(r.dados.filter((_, i) => i !== r.descartado)).toEqual([2, 5, 2])
  })

  it('rolagem livre: seis resultados na ordem rolada, sem validar o conjunto', () => {
    const r = rolagemLivre()
    expect(r.rolagens).toHaveLength(6)
    expect(r.valores).toEqual(r.rolagens.map((x) => x.total))
    for (const x of r.rolagens) {
      expect(x.dados).toHaveLength(4)
      expect(x.total).toBeGreaterThanOrEqual(3)
      expect(x.total).toBeLessThanOrEqual(18)
    }
  })

  it('a rolagem balanceada (R-2.3) continua separada e igual', () => {
    const r = rolagemBalanceada()
    expect(r.conjuntos.length).toBeGreaterThanOrEqual(1)
    expect(r.valores).toHaveLength(6)
  })
})

describe('atributos · rolar e rolar novamente na ficha', () => {
  it('cada rolagem fica no registro de auditoria e limpa a distribuição', () => {
    const p = novoPersonagem('Kael', 1, 'rolagem')
    p.atributosBase.FOR = 15
    expect(rolarAtributos(p, null)).toBe(true)
    expect(p.valoresRolados).toHaveLength(6)
    expect(p.atributosBase.FOR).toBeNull()
    expect(p.rolagensLog).toHaveLength(1)
    expect(p.rolagensLog[0]).toMatchObject({ tipo: 'atributos' })
    expect(p.rolagensLog[0].valores).toEqual(p.valoresRolados)
    expect(rolarAtributos(p, null)).toBe(true)
    expect(p.rolagensLog).toHaveLength(2)
  })

  it('limite de rerolagens do Mestre: a primeira rolagem não conta', () => {
    const p = novoPersonagem('Kael', 1, 'rolagem')
    expect(podeRolar(p, 'atributos', 1)).toBe(true)
    rolarAtributos(p, 1)
    expect(podeRolar(p, 'atributos', 1)).toBe(true) // ainda tem 1 rerolagem
    rolarAtributos(p, 1)
    expect(podeRolar(p, 'atributos', 1)).toBe(false)
    expect(rolarAtributos(p, 1)).toBe(false)
    expect(p.rolagensLog).toHaveLength(2)
    expect(podeRolar(p, 'atributos', 0)).toBe(false)
    expect(podeRolar(p, 'atributos', null)).toBe(true) // sem limite
  })
})

describe('PV · média fixa ou Dado de Vida rolado (D&D 5e)', () => {
  const fuz = () => ficha('humano', 'fuzileiro', { CON: 13 }, 1) // CON 13 → +1, d10

  it('no 1º nível, o máximo do dado + CON nos dois métodos', () => {
    const p = fuz()
    expect(derivar(p).pvMax).toBe(11)
    p.pvMetodo = 'rolar'
    expect(derivar(p).pvMax).toBe(11)
  })

  it('a partir do 2º, usa as rolagens gravadas na ficha', () => {
    const p = fuz()
    p.nivel = 3
    expect(derivar(p).pvMax).toBe(25) // 11 + 2 × (6 + 1)
    p.pvMetodo = 'rolar'
    p.pvRolagens = [3, 10]
    const d = derivar(p)
    expect(d.pvMax).toBe(26) // 11 + (3 + 1) + (10 + 1)
    expect(d.pvFormula).toContain('rolado')
  })

  it('cada nível rolado dá no mínimo 1 PV', () => {
    const p = ficha('humano', 'condutor', { CON: 6 }, 2) // CON 6 → −2, d6
    p.pvMetodo = 'rolar'
    p.pvRolagens = [1]
    expect(derivar(p).pvMax).toBe(4 + 1) // 6 − 2 = 4 no 1º; 1 − 2 → mínimo 1
  })

  it('nível sem rolagem gravada usa a média', () => {
    const p = fuz()
    p.nivel = 2
    p.pvMetodo = 'rolar'
    expect(derivar(p).pvMax).toBe(18)
  })

  it('rolar o Dado de Vida usa o dado da classe e registra para auditoria', () => {
    const p = fuz()
    forcar([10, 7])
    expect(rolarDadoDeVida(p, 2, null)).toBe(7)
    expect(p.rolagensLog.at(-1)).toMatchObject({ tipo: 'pv', nivel: 2, valores: [7] })
    expect(podeRolar(p, 'pv', 0, 2)).toBe(false)
    expect(rolarDadoDeVida(p, 2, 0)).toBeNull()
  })

  it('subir de nível grava a rolagem e soma no máximo', () => {
    let p = selar(fuz())
    p.pvMetodo = 'rolar'
    const r = subirNivel(p, { pvRolagem: 9 })
    p = r.p
    expect(p.pvRolagens).toEqual([9])
    expect(derivar(p).pvMax).toBe(21) // 11 + 9 + 1
    expect(r.mudancas.find((m) => m.rotulo === 'PV')).toMatchObject({ antes: '11', depois: '21' })
  })
})

describe('rolador · expressões de dados', () => {
  it('entende NdF, modificadores, vários termos e d100', () => {
    expect(interpretarExpressao('2d6+3')).toEqual({ termos: [{ n: 2, f: 6, sinal: 1 }], mod: 3 })
    expect(interpretarExpressao('d20')).toEqual({ termos: [{ n: 1, f: 20, sinal: 1 }], mod: 0 })
    expect(interpretarExpressao(' 1D8 + 1d6 - 2 ')).toEqual({ termos: [{ n: 1, f: 8, sinal: 1 }, { n: 1, f: 6, sinal: 1 }], mod: -2 })
    expect(interpretarExpressao('1d100')).toEqual({ termos: [{ n: 1, f: 100, sinal: 1 }], mod: 0 })
    expect(interpretarExpressao('5')).toEqual({ termos: [], mod: 5 })
  })

  it('recusa o que não é rolagem', () => {
    for (const e of ['', 'abc', '0d6', '2d0', '2d', '1000d6', '2d6++3', 'd']) expect(interpretarExpressao(e), e).toBeNull()
    expect(rolarExpressao('xyz')).toBeNull()
  })

  it('rola e mostra a fórmula com cada dado', () => {
    forcar([6, 4], [6, 5])
    const r = rolarExpressao('2d6+3')!
    expect(r.total).toBe(12)
    expect(r.formula).toBe('2d6+3: [4, 5] + 3 = 12')
    expect(new Date(r.quando).toString()).not.toBe('Invalid Date')
  })

  it('vantagem e desvantagem rolam dois d20 e guardam o outro', () => {
    forcar([20, 7], [20, 15])
    const v = rolarExpressao('1d20+5', 'vantagem')!
    expect(v.total).toBe(20)
    expect(v.grupos[0]).toMatchObject({ dados: [15], descartados: [7] })
    expect(v.formula).toContain('vantagem')
    forcar([20, 7], [20, 15])
    const d = rolarExpressao('1d20+5', 'desvantagem')!
    expect(d.total).toBe(12)
  })

  it('subtrair um dado entra negativo no total', () => {
    forcar([8, 6], [4, 3])
    expect(rolarExpressao('1d8-1d4')!.total).toBe(3)
  })
})
