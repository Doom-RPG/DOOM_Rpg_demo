// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { derivar, novoPersonagem, selar } from '@/rules/motor'
import { aplicarClasse, aplicarRaca, passosDe, rascunhoAtual } from '@/lib/jornada'
import { avisar, avisos, combatente, nivelAlvo, niveisPendentes, removerCombatente, resetar, salvarCombatente, store } from '@/store'
import { rhea } from './helpers'

const CHAVE = 'portal-argent/v1'

beforeEach(() => {
  resetar()
  avisos.splice(0)
})

describe('store · estado inicial e persistência', () => {
  it('vem com a campanha e a Rhea Vance de exemplo no nível 3', () => {
    expect(store.campanha).toMatchObject({ ato: 'II', capitulo: 5, nivelGrupo: 3, interludio: 2, metodo: 'padrao' })
    expect(store.combatentes).toHaveLength(1)
    const p = combatente('rhea-vance')!
    const d = derivar(p)
    expect(p).toMatchObject({ nivel: 3, status: 'aprovado', honra: 2, subclasse: 'Veterano' })
    expect(d.pvMax).toBe(25)
    expect(d.pepMax).toBe(7)
    expect(p.estado).toMatchObject({ pv: 18, pep: 3, municao: { cartuchos: 9, balas: 32 } })
    expect(combatente('ninguem')).toBeNull()
  })

  it('grava no localStorage a cada mudança', async () => {
    store.campanha.titulo = 'Portões de Tycho'
    await nextTick()
    const salvo = JSON.parse(localStorage.getItem(CHAVE)!)
    expect(salvo.v).toBe(1)
    expect(salvo.campanha.titulo).toBe('Portões de Tycho')
    expect(salvo.combatentes[0].id).toBe('rhea-vance')
  })

  it('não grava valores derivados na ficha', async () => {
    store.papel = 'mestre'
    await nextTick()
    const ficha = JSON.parse(localStorage.getItem(CHAVE)!).combatentes[0]
    for (const derivado of ['pvMax', 'pepMax', 'ca', 'ataques', 'prof']) expect(ficha).not.toHaveProperty(derivado)
  })

  it('resetar devolve os dados de exemplo', () => {
    store.combatentes = []
    store.papel = 'mestre'
    store.campanha.nivelGrupo = 9
    resetar()
    expect(store.combatentes).toHaveLength(1)
    expect(store.papel).toBe('jogador')
    expect(store.campanha.nivelGrupo).toBe(3)
  })
})

describe('store · combatentes e Interlúdio', () => {
  it('salvar acrescenta ou substitui pelo id; remover tira', () => {
    const novo = selar(rhea())
    salvarCombatente(novo)
    expect(store.combatentes).toHaveLength(2)
    const copia = { ...novo, nome: 'Rhea II' }
    salvarCombatente(copia)
    expect(store.combatentes).toHaveLength(2)
    expect(combatente(novo.id)!.nome).toBe('Rhea II')
    removerCombatente(novo.id)
    expect(store.combatentes.map((c) => c.id)).toEqual(['rhea-vance'])
  })

  it('nível alvo = nível do grupo + Interlúdio, com teto em 20', () => {
    expect(nivelAlvo()).toBe(5)
    store.campanha.interludio = 0
    expect(nivelAlvo()).toBe(3)
    store.campanha.nivelGrupo = 19
    store.campanha.interludio = 2
    expect(nivelAlvo()).toBe(20)
  })

  it('níveis pendentes: ficha aprovada deve o que falta; rascunho não deve nada', () => {
    const p = combatente('rhea-vance')!
    expect(niveisPendentes(p)).toBe(2)
    store.campanha.interludio = 1
    expect(niveisPendentes(p)).toBe(1)
    store.campanha.interludio = 0
    expect(niveisPendentes(p)).toBe(0)
    store.campanha.interludio = 2
    expect(niveisPendentes(novoPersonagem('Rascunho', 1))).toBe(0)
  })
})

describe('store · avisos', () => {
  afterEach(() => vi.useRealTimers())

  it('aviso aparece e some sozinho', () => {
    vi.useFakeTimers()
    avisar('Combatente registrado. O Inferno foi avisado.')
    avisar('Configuração instável.', true)
    expect(avisos.map((a) => [a.texto, a.erro])).toEqual([['Combatente registrado. O Inferno foi avisado.', false], ['Configuração instável.', true]])
    vi.advanceTimersByTime(5000)
    expect(avisos).toHaveLength(0)
  })
})

describe('assistente · passos e trocas seguras', () => {
  it('rascunho novo entra no nível e no método da mesa', () => {
    store.campanha.nivelGrupo = 5
    store.campanha.metodo = 'compra27'
    const p = rascunhoAtual()
    expect(p).toMatchObject({ nivel: 5, metodo: 'compra27', status: 'rascunho' })
    expect(rascunhoAtual()).toBe(store.rascunho)
  })

  it('Fuzileiro no nível 3: 9 passos, com Treino e sem Protocolos', () => {
    const p = rhea()
    p.nivel = 3
    const { passos, nota } = passosDe(p)
    expect(passos.map((s) => s.id)).toEqual(['raca', 'origem', 'classe', 'atributos', 'antecedente', 'pericias', 'treino', 'arsenal', 'juramento'])
    expect(nota).toContain('Protocolos saiu da barra')
    expect(nota).toContain('nível de entrada é 3')
  })

  it('nível 1 tira o Treino; conjurador ganha Protocolos', () => {
    expect(passosDe(rhea()).passos.map((s) => s.id)).not.toContain('treino')
    const c = novoPersonagem('Ilya', 3)
    c.raca = 'maykr'
    c.classe = 'condutor'
    const ids = passosDe(c).passos.map((s) => s.id)
    expect(ids).toHaveLength(10)
    expect(ids).toContain('protocolos')
  })

  it('sem classe: Protocolos ainda não aparece', () => {
    expect(passosDe(novoPersonagem('X', 1)).passos.map((s) => s.id)).toEqual(['raca', 'origem', 'classe', 'atributos', 'antecedente', 'pericias', 'arsenal', 'juramento'])
  })

  it('trocar a raça desfaz o que dependia dela e avisa', () => {
    const p = rhea()
    p.racaOpcoes.versatil = ['DES', 'CON']
    aplicarRaca(p, 'sentinela')
    expect(p.raca).toBe('sentinela')
    expect(p.honra).toBe(1)
    expect(p.racaOpcoes.versatil).toBeNull()
    expect(p.pericias).toMatchObject({ raca: [], trocas: [] })
    expect(p.pericias.classe).toEqual(['atletismo', 'intimidacao']) // classe fica
    expect(avisos.at(-1)!.texto).toContain('Raça trocada')
  })

  it('escolher a mesma raça não muda nada; a primeira escolha não avisa', () => {
    const p = rhea()
    aplicarRaca(p, 'humano')
    expect(p.pericias.raca).toEqual(['percepcao'])
    const novo = novoPersonagem('X')
    aplicarRaca(novo, 'maykr')
    expect(avisos).toHaveLength(0)
  })

  it('trocar a classe limpa perícias, treino e arsenal da anterior', () => {
    const p = rhea()
    p.subclasse = 'Veterano'
    p.armasExtras = ['super_escopeta']
    p.ivh = [{ nivel: 4, tipo: 'atributo', valores: { DES: 2 } }]
    aplicarClasse(p, 'condutor')
    expect(p).toMatchObject({ classe: 'condutor', subclasse: null, estilo: null, armasExtras: [], ivh: [], especializacoes: [] })
    expect(p.pericias.classe).toEqual([])
    expect(p.pericias.raca).toEqual(['percepcao']) // raça fica
    expect(avisos.at(-1)!.texto).toContain('Classe trocada')
  })
})
