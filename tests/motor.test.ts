import { describe, expect, it } from 'vitest'
import { conjuntoValido, derivar, municaoInicial, novoPersonagem, selar, subirNivel, atributoCriacao, type Personagem } from '@/rules/motor'

/** Caso C-1 do Manual do Sistema: Rhea Vance, Humana, Fuzileira, nível 1. */
export function rhea(): Personagem {
  const p = novoPersonagem('Rhea Vance', 1, 'padrao')
  p.tratamento = 1
  p.raca = 'humano'
  p.classe = 'fuzileiro'
  p.antecedente = 'fuzileiro_bg'
  p.estilo = 'defesa'
  p.atributosBase = { FOR: 14, DES: 15, CON: 13, INT: 10, SAB: 12, CAR: 8 }
  p.pericias = { raca: ['percepcao'], classe: ['atletismo', 'intimidacao'], trocas: ['sobrevivencia', 'intuicao'] }
  return p
}

describe('Apêndice C · casos de teste', () => {
  it('C-1 · Rhea Vance no nível 1', () => {
    const p = rhea()
    const d = derivar(p)
    expect(d.atr).toEqual({ FOR: 13, DES: 15, CON: 13, INT: 12, SAB: 13, CAR: 8 })
    expect(d.pvMax).toBe(11)
    expect(d.pepMax).toBe(3)
    expect(d.ca).toBe(17)
    expect(d.iniciativa).toBe(2)
    expect(d.prof).toBe(2)
    expect(d.tr.FOR.valor).toBe(3)
    expect(d.tr.CON.valor).toBe(3)
    const per = Object.fromEntries(d.pericias.filter((s) => s.prof).map((s) => [s.id, s.valor]))
    expect(per).toEqual({ tecnologia: 3, percepcao: 3, atletismo: 3, intimidacao: 1, sobrevivencia: 3, intuicao: 3 })
    expect(d.percepcaoPassiva).toBe(13)
    const atk = Object.fromEntries(d.ataques.map((a) => [a.id, `${a.bonus} ${a.dano}`]))
    expect(atk.escopeta_combate).toBe('4 2d6 + 2')
    expect(atk.rifle_pesado).toBe('4 2d6 + 2')
    expect(atk.pistola_uac).toBe('4 1d8 + 2')
    expect(d.cdArma).toBe(12)
    expect(municaoInicial(p)).toEqual({ cartuchos: 15, balas: 45 })
    expect(d.execucao).toBe('1d6+1')
    const s = selar(p)
    expect(s.honra).toBe(0)
    expect(s.estado.galoes).toBe(1)
    expect(s.estado.pv).toBe(11)
  })

  it('C-2 · Rhea do 3º ao 5º (IVH +2 Des no 4º, Cristal em PEP)', () => {
    let p = selar(rhea())
    p = subirNivel(p, { cristal: 'pv' }).p // nível 2 (cristal não entra no caso: desfaz abaixo)
    p.cristais = []
    p = subirNivel(p, { subclasse: 'Veterano' }).p
    expect(derivar(p).pvMax).toBe(25)
    expect(derivar(p).pepMax).toBe(7)
    const n4 = subirNivel(p, { ivh: { nivel: 4, tipo: 'atributo', valores: { DES: 2 } }, cristal: 'pep' })
    const d4 = derivar(n4.p)
    expect(d4.pvMax).toBe(32)
    expect(d4.pepMax).toBe(14)
    expect(d4.ataques.find((a) => a.id === 'escopeta_combate')!.bonus).toBe(5)
    expect(d4.cdArma).toBe(13)
    expect(n4.mudancas.find((m) => m.rotulo === 'PV')).toEqual({ rotulo: 'PV', antes: '25', depois: '32' })
    const d5 = derivar(subirNivel(n4.p, {}).p)
    expect(d5.atr.DES).toBe(17)
    expect(d5.pvMax).toBe(39)
    expect(d5.pepMax).toBe(16)
    expect(d5.ca).toBe(17)
    expect(d5.prof).toBe(3)
    const esc = d5.ataques.find((a) => a.id === 'escopeta_combate')!
    expect(`${esc.bonus} ${esc.dano}`).toBe('6 2d6 + 3')
    expect(d5.cdArma).toBe(14)
    expect(d5.tr.FOR.valor).toBe(4)
    expect(d5.tr.CON.valor).toBe(4)
    expect(d5.percepcaoPassiva).toBe(14)
    expect(d5.execucao).toBe('1d6+5')
  })

  it('C-3 e C-4 · rolagem balanceada', () => {
    expect(conjuntoValido([16, 15, 13, 11, 9, 7])).toEqual({ soma: 3, valido: true })
    expect(conjuntoValido([17, 16, 16, 15, 14, 12])).toEqual({ soma: 14, valido: false })
  })

  it('C-5 · limite de 17 na criação', () => {
    const p = novoPersonagem('Kael', 1)
    p.raca = 'sentinela'
    p.atributosBase.FOR = 17
    expect(atributoCriacao(p, 'FOR')).toBe(17)
  })

  it('exemplo do cap. 2 · Ciborgue de base humana, Fuzileiro', () => {
    const p = novoPersonagem('Unidade', 1)
    p.raca = 'ciborgue'
    p.racaOpcoes.baseCiborgue = 'humana'
    p.racaOpcoes.atributoCiborgue = 'FOR'
    p.classe = 'fuzileiro'
    p.atributosBase = { FOR: 15, CON: 14, DES: 13, SAB: 12, INT: 10, CAR: 8 }
    const d = derivar(p)
    expect(d.atr).toEqual({ FOR: 16, DES: 13, CON: 16, INT: 10, SAB: 12, CAR: 7 })
    expect(d.ca).toBe(17) // armadura 16 + Chassi 1
  })

  it('Sentinela nunca soma proficiência em Armas UAC', () => {
    const p = novoPersonagem('Kael', 1)
    p.raca = 'sentinela'
    p.racaOpcoes.reliquia = 'crisol'
    p.classe = 'fuzileiro'
    p.atributosBase = { FOR: 15, DES: 14, CON: 13, INT: 12, SAB: 10, CAR: 8 }
    const d = derivar(p)
    expect(d.ataques.find((a) => a.id === 'escopeta_combate')!.bonus).toBe(2) // só DES
    expect(d.ataques.find((a) => a.id === 'crisol')!.proficiente).toBe(true)
  })
})
