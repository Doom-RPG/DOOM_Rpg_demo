import { describe, expect, it } from 'vitest'
import { ARMAS, ATRS, CLASSES, CONJUNTO_PADRAO, type ClasseId } from '@/rules/dados'
import {
  ajustesRaciais, armasDe, atributoCriacao, atributoFinal, conjuntoValido, conjuraNoNivel, custoCompra, derivar,
  faixaHonra, mod, municaoInicial, municaoMax, nivelBandoleira, novoPersonagem, prof, proficiente, resumoPericias,
  rolagemBalanceada, rolar, rotulo, sinal, tiposMunicao,
} from '@/rules/motor'
import { ficha, rhea } from './helpers'

describe('motor · fórmulas básicas (caps. 1 e 2)', () => {
  it('mod(v) = piso((v − 10) ÷ 2)', () => {
    const tabela: [number, number][] = [[1, -5], [3, -4], [7, -2], [8, -1], [10, 0], [11, 0], [15, 2], [17, 3], [20, 5], [30, 10]]
    for (const [v, m] of tabela) expect(mod(v), `valor ${v}`).toBe(m)
  })

  it('proficiência por nível (R-4.1)', () => {
    const esperado = [2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6]
    expect(Array.from({ length: 20 }, (_, i) => prof(i + 1))).toEqual(esperado)
  })

  it('sinal usa o menos tipográfico', () => {
    expect(sinal(3)).toBe('+3')
    expect(sinal(0)).toBe('+0')
    expect(sinal(-2)).toBe('−2')
  })

  it('ficha nova começa vazia e como rascunho', () => {
    const p = novoPersonagem('Kael', 3, 'compra27')
    expect(p.status).toBe('rascunho')
    expect(p.nivel).toBe(3)
    expect(p.metodo).toBe('compra27')
    expect(ATRS.every((a) => p.atributosBase[a] === null)).toBe(true)
    expect(derivar(p).completo).toBe(false)
    expect(novoPersonagem().id).not.toBe(novoPersonagem().id)
  })
})

describe('motor · atributos e raças', () => {
  it('ajustes fixos de cada raça', () => {
    expect(ajustesRaciais(ficha('humano', 'fuzileiro'))).toEqual({ INT: 2, SAB: 1, FOR: -1 })
    expect(ajustesRaciais(ficha('sentinela', 'berserker'))).toEqual({ FOR: 2, CON: 2, INT: -1 })
    expect(ajustesRaciais(ficha('maykr', 'condutor'))).toEqual({ INT: 2, CAR: 1, FOR: -1 })
  })

  it('Variante Versátil troca INT +2 e SAB +1 por +1 em dois atributos; FOR −1 fica', () => {
    const p = ficha('humano', 'fuzileiro')
    p.racaOpcoes.versatil = ['DES', 'CON']
    expect(ajustesRaciais(p)).toEqual({ FOR: -1, DES: 1, CON: 1 })
  })

  it('linhagem do Demônio: Imp DES +2, Cavaleiro FOR +2', () => {
    const p = ficha('demonio', 'herege')
    expect(ajustesRaciais(p)).toEqual({ CON: 1, CAR: -1 })
    p.racaOpcoes.linhagem = 'imp'
    expect(ajustesRaciais(p).DES).toBe(2)
    p.racaOpcoes.linhagem = 'cavaleiro'
    expect(ajustesRaciais(p).FOR).toBe(2)
    expect(ajustesRaciais(p).DES).toBeUndefined()
  })

  it('Ciborgue escolhe +1 em Força ou Inteligência', () => {
    const p = ficha('ciborgue', 'engenheiro')
    p.racaOpcoes.atributoCiborgue = 'INT'
    expect(ajustesRaciais(p)).toEqual({ CON: 2, CAR: -1, INT: 1 })
  })

  it('limites na criação: mínimo 6, máximo 17 (R-2.5)', () => {
    const p = ficha('sentinela', 'berserker', { FOR: 16, INT: 6 })
    expect(atributoCriacao(p, 'FOR')).toBe(17)
    expect(atributoCriacao(p, 'INT')).toBe(6)
    p.atributosBase.CAR = null
    expect(atributoCriacao(p, 'CAR')).toBeNull()
  })

  it('IVH eleva até 20 e só conta do nível em diante', () => {
    const p = ficha('humano', 'fuzileiro', { DES: 15 }, 8)
    p.ivh = [{ nivel: 4, tipo: 'atributo', valores: { DES: 2 } }, { nivel: 6, tipo: 'atributo', valores: { DES: 2 } }, { nivel: 8, tipo: 'atributo', valores: { DES: 2 } }]
    expect(atributoFinal(p, 'DES', 3)).toBe(15)
    expect(atributoFinal(p, 'DES', 4)).toBe(17)
    expect(atributoFinal(p, 'DES')).toBe(20)
  })

  it('talento no lugar do IVH não mexe em atributo', () => {
    const p = ficha('humano', 'fuzileiro', { DES: 15 }, 4)
    p.ivh = [{ nivel: 4, tipo: 'talento', talento: 'Executor Brutal' }]
    expect(atributoFinal(p, 'DES')).toBe(15)
  })

  it('compra de 27 pontos (R-2.2)', () => {
    expect(custoCompra({ FOR: 8, DES: 8, CON: 8, INT: 8, SAB: 8, CAR: 8 })).toBe(0)
    expect(custoCompra({ FOR: 15, DES: 15, CON: 15, INT: 8, SAB: 8, CAR: 8 })).toBe(27)
    expect(custoCompra({ FOR: 15, DES: 14, CON: 13, INT: 12, SAB: 10, CAR: 8 })).toBe(27)
    expect(custoCompra({ FOR: null, DES: null, CON: null, INT: null, SAB: null, CAR: null })).toBe(0)
  })
})

describe('motor · rolagem balanceada (R-2.3)', () => {
  it('conjunto padrão é válido; sem nenhum 13 é inválido', () => {
    expect(conjuntoValido(CONJUNTO_PADRAO).valido).toBe(true)
    expect(conjuntoValido([12, 12, 12, 12, 12, 12])).toEqual({ soma: 6, valido: false })
    expect(conjuntoValido([13, 10, 10, 10, 10, 10]).valido).toBe(false) // soma +1, abaixo de +3
  })

  it('rolar devolve dados dentro das faces', () => {
    const dados = rolar(200, 6)
    expect(dados).toHaveLength(200)
    expect(dados.every((v) => Number.isInteger(v) && v >= 1 && v <= 6)).toBe(true)
  })

  it('sempre devolve seis valores válidos ou o conjunto padrão, com auditoria', () => {
    for (let i = 0; i < 60; i++) {
      const r = rolagemBalanceada()
      expect(r.valores).toHaveLength(6)
      expect(r.conjuntos.length).toBeGreaterThanOrEqual(1)
      expect(r.conjuntos.length).toBeLessThanOrEqual(3)
      if (r.usouPadrao) {
        expect(r.valores).toEqual(CONJUNTO_PADRAO)
        expect(r.conjuntos.every((c) => !c.valido)).toBe(true)
      } else {
        expect(conjuntoValido(r.valores).valido).toBe(true)
      }
      for (const c of r.conjuntos) {
        expect(c.rolagens).toHaveLength(6)
        for (const g of c.rolagens) {
          expect(g.dados).toHaveLength(4)
          expect(g.total).toBe(g.dados.reduce((s, v) => s + v, 0) - Math.min(...g.dados))
        }
      }
    }
  })
})

describe('motor · PV e PEP (cap. 5)', () => {
  // tabela de referência do Manual: PV com CON +2 por Dado de Vida
  const PV: Record<number, [number, number, number, number]> = {
    1: [8, 10, 12, 14], 3: [20, 24, 28, 32], 5: [32, 38, 44, 50], 10: [62, 73, 84, 95], 20: [122, 143, 164, 185],
  }
  const POR_DV: ClasseId[] = ['condutor', 'herege', 'fuzileiro', 'berserker'] // d6, d8, d10, d12

  it.each(Object.keys(PV).map(Number))('PV máximos no nível %i com CON +2', (n) => {
    POR_DV.forEach((c, i) => expect(derivar(ficha('maykr', c, { CON: 14 }, n)).pvMax, c).toBe(PV[n][i]))
  })

  it('PEP base = máx(2; 2 × N + CON)', () => {
    const base: [number, number][] = [[1, 4], [3, 8], [5, 12], [8, 18], [10, 22], [20, 42]]
    for (const [n, pep] of base) expect(derivar(ficha('maykr', 'herege', { CON: 14 }, n)).pepMax, `nível ${n}`).toBe(pep)
    expect(derivar(ficha('maykr', 'herege', { CON: 6 })).pepMax).toBe(2) // mínimo 2
  })

  it('cada nível vale pelo menos 1 PV, mesmo com Constituição péssima', () => {
    const p = ficha('maykr', 'condutor', { CON: 6 }, 5) // d6: média 4, CON −2
    expect(derivar(p).pvMax).toBe(6 - 2 + 4 * 2)
  })

  it('Guardião Praetor soma o nível ao PEP', () => {
    expect(derivar(ficha('humano', 'guardiao', { CON: 12 }, 1)).pepMax).toBe(3 + 1)
    expect(derivar(ficha('humano', 'guardiao', { CON: 12 }, 6)).pepMax).toBe(13 + 6)
  })

  it('Cristais Sentinela: +5 PV ou +5 PEP cada, só do nível em que entraram', () => {
    const p = ficha('humano', 'fuzileiro', { CON: 10 }, 6)
    const antes = derivar(p)
    p.cristais = [{ nivel: 2, escolha: 'pv' }, { nivel: 4, escolha: 'pep' }, { nivel: 6, escolha: 'pep' }]
    const d = derivar(p)
    expect(d.pvMax).toBe(antes.pvMax + 5)
    expect(d.pepMax).toBe(antes.pepMax + 10)
    expect(derivar(p, 4).pepMax).toBe(derivar({ ...p, cristais: [] }, 4).pepMax + 5)
  })
})

describe('motor · Classe de Armadura (5.3)', () => {
  it('Berserker: Pele Calejada 10 + DES + CON', () => {
    expect(derivar(ficha('maykr', 'berserker', { DES: 14, CON: 14 })).ca).toBe(14)
  })
  it('Médico: Colete de Combate 13 + DES (máx. 2) + escudo', () => {
    expect(derivar(ficha('maykr', 'medico', { DES: 14 })).ca).toBe(17)
    expect(derivar(ficha('maykr', 'medico', { DES: 17 })).ca).toBe(17)
  })
  it('Punho de Argent: 10 + DES + SAB', () => {
    expect(derivar(ficha('maykr', 'punho', { DES: 15, SAB: 14 })).ca).toBe(14)
  })
  it('Guardião: armadura 16 + Escudo-Serra 2 = 18, sem Destreza', () => {
    expect(derivar(ficha('humano', 'guardiao', { DES: 16, FOR: 14 })).ca).toBe(18)
  })
  it('Infiltrador: Traje Tático 12 + DES', () => {
    expect(derivar(ficha('maykr', 'infiltrador', { DES: 16 })).ca).toBe(15)
  })
  it('sem armadura: 10 + DES', () => {
    expect(derivar(ficha('maykr', 'engenheiro', { DES: 14 })).ca).toBe(12)
  })
  it('Demônio Cavaleiro sem armadura: Pele Couraçada 13 + DES', () => {
    const p = ficha('demonio', 'condutor', { DES: 14 })
    p.racaOpcoes.linhagem = 'cavaleiro'
    expect(derivar(p).ca).toBe(15)
    expect(derivar(p).caFormula).toContain('Pele Couraçada')
  })
  it('Ciborgue: +1 sempre (Chassi Operacional)', () => {
    expect(derivar(ficha('ciborgue', 'engenheiro', { DES: 12 })).ca).toBe(12)
    expect(derivar(ficha('ciborgue', 'fuzileiro', { FOR: 13 })).ca).toBe(17)
  })
  it('Estilo Defesa só vale com armadura', () => {
    const p = ficha('humano', 'fuzileiro', { FOR: 14 })
    expect(derivar(p).ca).toBe(16)
    p.estilo = 'defesa'
    expect(derivar(p).ca).toBe(17)
    expect(derivar(p).caFormula).toBe('CA 17 = Armadura de Combate UAC 16 + Estilo Defesa 1. Armadura pesada: a Destreza não entra.')
  })
  it('Maykr não usa armadura pesada: troca por Peitoral e avisa', () => {
    const d = derivar(ficha('maykr', 'fuzileiro', { DES: 14 }))
    expect(d.ca).toBe(16)
    expect(d.avisos.join(' ')).toContain('Estrutura Etérea')
  })
  it('armadura pesada sem a Força mínima: −3 m e aviso', () => {
    const d = derivar(ficha('humano', 'fuzileiro', { FOR: 12 })) // 12 − 1 da raça = 11 < 13
    expect(d.desl).toBe(6)
    expect(d.avisos.join(' ')).toContain('Força 13')
  })
})

describe('motor · deslocamento, testes e perícias', () => {
  it('deslocamento base por raça', () => {
    expect(derivar(ficha('humano', 'herege')).deslTxt).toBe('9 m')
    expect(derivar(ficha('maykr', 'herege')).deslTxt).toBe('7,5 m')
    expect(derivar(ficha('demonio', 'herege')).deslTxt).toBe('10,5 m')
  })
  it('Berserker +3 m no 5º; Punho ganha movimento do 2º em diante', () => {
    expect(derivar(ficha('humano', 'berserker', {}, 4)).desl).toBe(9)
    expect(derivar(ficha('humano', 'berserker', {}, 5)).desl).toBe(12)
    expect(derivar(ficha('humano', 'punho', {}, 1)).desl).toBe(9)
    expect(derivar(ficha('humano', 'punho', {}, 2)).desl).toBe(12)
    expect(derivar(ficha('humano', 'punho', {}, 18)).desl).toBe(18)
  })
  it('testes de resistência: proficiência só nos dois da classe', () => {
    for (const c of CLASSES) {
      const d = derivar(ficha('maykr', c.id))
      expect(ATRS.filter((a) => d.tr[a].prof)).toEqual(ATRS.filter((a) => c.tr.includes(a)))
    }
  })
  it('perícia repetida não acumula e vira troca (R-4.3)', () => {
    const p = rhea()
    p.pericias.trocas = []
    const r = resumoPericias(p)
    expect(r.repetidas).toBe(2)
    expect(r.faltamTrocas).toBe(2)
    expect(derivar(p).pericias.find((s) => s.id === 'atletismo')!.valor).toBe(3) // prof uma vez só
    expect(derivar(p).avisos.join(' ')).toContain('repetida')
  })
  it('troca inválida (perícia que já tem) é ignorada', () => {
    const p = rhea()
    p.pericias.trocas = ['atletismo', 'medicina']
    const r = resumoPericias(p)
    expect(r.trocas).toEqual(['medicina'])
    expect(r.faltamTrocas).toBe(1)
  })
  it('linhagem do Demônio dá Acrobacia (Imp) ou Atletismo (Cavaleiro)', () => {
    const p = ficha('demonio', 'herege')
    p.racaOpcoes.linhagem = 'imp'
    expect([...resumoPericias(p).todas].sort()).toEqual(['acrobacia', 'intimidacao'])
    p.racaOpcoes.linhagem = 'cavaleiro'
    expect([...resumoPericias(p).todas].sort()).toEqual(['atletismo', 'intimidacao'])
  })
  it('Especialização dobra a proficiência', () => {
    const p = ficha('maykr', 'infiltrador', { DES: 14 })
    p.pericias.classe = ['furtividade', 'acrobacia', 'percepcao', 'enganacao']
    p.especializacoes = ['furtividade']
    const d = derivar(p)
    expect(d.pericias.find((s) => s.id === 'furtividade')!.valor).toBe(2 + 4)
    expect(d.pericias.find((s) => s.id === 'acrobacia')!.valor).toBe(2 + 2)
  })
})

describe('motor · armas e proficiência (R-6.1)', () => {
  const tem = (p: ReturnType<typeof ficha>, id: string) => proficiente(p, ARMAS[id])

  it('Humano é proficiente em todas as Armas UAC, qualquer classe', () => {
    const p = ficha('humano', 'medico')
    expect(tem(p, 'chaingun')).toBe(true)
    expect(tem(p, 'lanca_foguetes')).toBe(true)
    expect(tem(p, 'crisol')).toBe(false)
  })
  it('Desdém pela Pólvora: Sentinela nunca soma proficiência em Armas UAC', () => {
    const p = ficha('sentinela', 'fuzileiro', { DES: 14 })
    for (const id of ['pistola_uac', 'escopeta_combate', 'rifle_pesado', 'chaingun']) expect(tem(p, id), id).toBe(false)
    expect(tem(p, 'retalhador')).toBe(true) // Arma de Cerco
    expect(tem(p, 'crisol')).toBe(true)
    expect(tem(p, 'lamina_oculta')).toBe(true)
    p.racaOpcoes.reliquia = 'crisol'
    const d = derivar(p)
    expect(d.ataques.find((a) => a.id === 'escopeta_combate')!.bonus).toBe(2) // só DES
    expect(d.ataques.find((a) => a.id === 'escopeta_combate')!.formula).toContain('Desdém pela Pólvora')
  })
  it('todos os demais são proficientes na Pistola UAC', () => {
    for (const r of ['humano', 'maykr', 'demonio', 'ciborgue'] as const) expect(tem(ficha(r, 'punho'), 'pistola_uac'), r).toBe(true)
  })
  it('Ciborgue: base humana dá UAC Táticas; base sentinela dá Relíquias', () => {
    const p = ficha('ciborgue', 'condutor')
    expect(tem(p, 'escopeta_combate')).toBe(false)
    p.racaOpcoes.baseCiborgue = 'humana'
    expect(tem(p, 'escopeta_combate')).toBe(true)
    expect(tem(p, 'chaingun')).toBe(false)
    p.racaOpcoes.baseCiborgue = 'sentinela'
    expect(tem(p, 'martelo')).toBe(true)
  })
  it('Fuzileiro usa tudo, menos Relíquias Argent', () => {
    const p = ficha('maykr', 'fuzileiro')
    expect(tem(p, 'chaingun')).toBe(true)
    expect(tem(p, 'empalador')).toBe(true)
    expect(tem(p, 'crisol')).toBe(false)
  })
  it('armas de cada ficha: kit + Pistola + armas da raça', () => {
    expect(armasDe(rhea())).toEqual(['escopeta_combate', 'rifle_pesado', 'pistola_uac'])
    const s = ficha('sentinela', 'berserker')
    s.racaOpcoes.reliquia = 'martelo'
    expect(armasDe(s)).toEqual(['mangual', 'escopeta_combate', 'pistola_uac', 'lamina_oculta', 'martelo'])
    const d = ficha('demonio', 'herege')
    d.racaOpcoes.linhagem = 'imp'
    expect(armasDe(d)).toEqual(['adaga', 'pistola_uac', 'garras', 'bola_fogo'])
  })
  it('corpo a corpo usa Força; acuidade usa o maior; distância usa Destreza', () => {
    const p = ficha('maykr', 'infiltrador', { FOR: 10, DES: 16 }) // FOR 9 (−1), DES +3
    const d = derivar(p)
    expect(d.ataques.find((a) => a.id === 'faca')!.bonus).toBe(3 + 2)
    expect(d.ataques.find((a) => a.id === 'escopeta_combate')!.bonus).toBe(3 + 2)
    const b = derivar(ficha('sentinela', 'berserker', { FOR: 15, DES: 10 }))
    expect(b.ataques.find((a) => a.id === 'mangual')!.bonus).toBe(3 + 2)
    expect(b.ataques.find((a) => a.id === 'mangual')!.dano).toBe('1d10 + 3')
  })
  it('Bola de Fogo Infernal escala no 5º, 11º e 17º, sem modificador no dano', () => {
    const p = ficha('demonio', 'herege', { DES: 14 })
    p.racaOpcoes.linhagem = 'imp'
    const dano = (n: number) => derivar(p, n).ataques.find((a) => a.id === 'bola_fogo')!.dano
    expect([1, 4, 5, 11, 17].map(dano)).toEqual(['1d10', '1d10', '2d10', '3d10', '4d10'])
  })
  it('estilos: Arquearia +2 no ataque à distância; Duelismo +2 no dano corpo a corpo', () => {
    const p = rhea()
    p.estilo = 'arquearia'
    expect(derivar(p).ataques.find((a) => a.id === 'escopeta_combate')!.bonus).toBe(6)
    const g = ficha('humano', 'guardiao', { FOR: 15 })
    g.estilo = 'duelismo'
    expect(derivar(g).ataques.find((a) => a.id === 'escudo_serra')!.dano).toBe('1d6 + 4')
  })
  it('armas extras entram na lista sem repetir o kit', () => {
    const p = rhea()
    p.armasExtras = ['super_escopeta', 'escopeta_combate']
    expect(armasDe(p)).toEqual(['escopeta_combate', 'rifle_pesado', 'super_escopeta', 'pistola_uac'])
  })
})

describe('motor · munição e Bandoleira (R-7.1)', () => {
  it('munição inicial é metade da reserva dos tipos usados', () => {
    expect(tiposMunicao(rhea())).toEqual(['cartuchos', 'balas'])
    expect(municaoInicial(ficha('maykr', 'engenheiro'))).toEqual({ celulas: 30 })
    expect(municaoInicial(ficha('maykr', 'punho'))).toEqual({})
  })
  it('Reservatório Interno do Ciborgue sobe um nível de Bandoleira', () => {
    const p = ficha('ciborgue', 'fuzileiro')
    p.racaOpcoes.reservatorio = 'cartuchos'
    expect(nivelBandoleira(p, 'cartuchos')).toBe(1)
    expect(municaoMax(p, 'cartuchos')).toBe(40)
    expect(municaoMax(p, 'balas')).toBe(90)
    expect(municaoInicial(p)).toEqual({ cartuchos: 20, balas: 45 })
  })
  it('Logística de Guerra (Fuzileiro 7º) e Cristais somam, com teto em II', () => {
    const p = ficha('ciborgue', 'fuzileiro', {}, 7)
    p.racaOpcoes.reservatorio = 'cartuchos'
    expect(nivelBandoleira(p, 'cartuchos')).toBe(2)
    expect(nivelBandoleira(p, 'balas')).toBe(1)
    p.cristais = [{ nivel: 2, escolha: 'bandoleira:cartuchos' }, { nivel: 4, escolha: 'bandoleira:balas' }]
    expect(nivelBandoleira(p, 'cartuchos')).toBe(2)
    expect(municaoMax(p, 'balas')).toBe(180)
  })
  it('Argent nunca ganha Bandoleira', () => {
    const p = ficha('humano', 'fuzileiro', {}, 20)
    expect(nivelBandoleira(p, 'argent')).toBe(0)
  })
})

describe('motor · conjuração, honra e rótulos', () => {
  it('CD e ataque de protocolo pelo atributo da classe (R-6.2)', () => {
    const d = derivar(ficha('maykr', 'condutor', { CAR: 15 })) // CAR 16 → +3
    expect(d.cdProtocolo).toBe(8 + 2 + 3)
    expect(d.ataqueProtocolo).toBe(5)
    expect(d.cca).toBe('2')
    expect(d.conj).toMatchObject({ atr: 'CAR', truques: 4, conhecidas: 2 })
  })
  it('meio-conjurador só conjura do 2º nível; não conjurador nunca', () => {
    expect(conjuraNoNivel(ficha('humano', 'guardiao', {}, 1))).toBe(false)
    expect(derivar(ficha('humano', 'guardiao', {}, 1)).cdProtocolo).toBeNull()
    expect(derivar(ficha('humano', 'guardiao', {}, 2)).cca).toBe('2')
    expect(conjuraNoNivel(ficha('humano', 'berserker', {}, 20))).toBe(false)
  })
  it('terço: só a subclasse certa, do 3º em diante', () => {
    const p = ficha('humano', 'fuzileiro', {}, 3)
    expect(conjuraNoNivel(p)).toBe(false)
    p.subclasse = 'Veterano'
    expect(conjuraNoNivel(p)).toBe(false)
    p.subclasse = 'Soldado Tecnológico'
    expect(conjuraNoNivel(p)).toBe(true)
    expect(derivar(p).cca).toBe('2')
    expect(conjuraNoNivel(p, 2)).toBe(false)
  })
  it('Herege usa células de pacto', () => {
    expect(derivar(ficha('demonio', 'herege', {}, 5)).cca).toBe('2 × 3º')
  })
  it('faixas de honra (R-7.7)', () => {
    const faixas: [number, string][] = [[-8, 'Infame'], [-6, 'Infame'], [-5, 'Temido'], [-2, 'Temido'], [-1, 'Neutro'], [1, 'Neutro'], [2, 'Respeitado'], [5, 'Respeitado'], [6, 'Lendário'], [8, 'Lendário']]
    for (const [h, nome] of faixas) expect(faixaHonra(h).nome, `honra ${h}`).toBe(nome)
    const p = rhea()
    p.honra = 2
    expect(derivar(p).honra).toMatchObject({ valor: 2, faixa: 'Respeitado', pct: 62.5 })
  })
  it('rótulo respeita o gênero', () => {
    const p = rhea()
    expect(rotulo(p)).toBe('Humana · Fuzileira UAC')
    p.genero = 'masculino'
    p.subclasse = 'Veterano'
    expect(rotulo(p)).toBe('Humano · Fuzileiro UAC (Veterano)')
    expect(rotulo(novoPersonagem())).toBe('')
  })
  it('CD de arma = 8 + prof + DES; Execução cura 1d6 + nível', () => {
    const d = derivar(ficha('maykr', 'infiltrador', { DES: 16 }, 9))
    expect(d.cdArma).toBe(8 + 4 + 3)
    expect(d.execucao).toBe('1d6+9')
    expect(d.dv).toBe('d8')
  })
})
