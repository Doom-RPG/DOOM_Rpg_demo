// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { derivar, novoPersonagem, selar } from '@/rules/motor'
import { aplicarAntecedente, aplicarClasse, aplicarRaca, passosDe, rascunhoAtual } from '@/lib/jornada'
import {
  ajustarPM, avisar, avisos, combatente, encerrarCapituloAtual, migrar, nivelAlvo, niveisPendentes, pmAtual, registrarPM,
  removerCombatente, removerPM, resetar, salvarCombatente, store,
} from '@/store'
import { rhea, rheaNoNivel3 } from './helpers'

// o Valtio grava o estado depois de um microtask; esperar um tick do relógio cobre isso
const nextTick = () => new Promise((ok) => setTimeout(ok, 0))

const CHAVE = 'portal-argent/v1'

beforeEach(() => {
  resetar()
  avisos.splice(0)
})

describe('store · campanha começa do zero', () => {
  it('Ato I, Capítulo 1, nível 1, Interlúdio fechado, sem sessão ao vivo nem textos', () => {
    expect(store.v).toBe(2)
    expect(store.campanha).toMatchObject({
      ato: 'I', capitulo: 1, titulo: '', resumo: '', nivelGrupo: 1, interludio: 0, metodo: 'padrao', metodoTravado: false,
      limiteRerolagens: null, proximaSessao: '', proximaSessaoLonga: '', desdeAUltima: '', aviso: '', aoVivo: false,
    })
    expect(store.campanha.marcos).toEqual({ registro: [], historico: [], visivel: false })
    expect(store.combatentes).toEqual([])
    expect(store.rascunho).toBeNull()
    expect(combatente('rhea-vance')).toBeNull()
  })

  it('grava no localStorage a cada mudança, já na versão 2', async () => {
    store.campanha.titulo = 'Portões de Tycho'
    salvarCombatente(selar(rhea()))
    await nextTick()
    const salvo = JSON.parse(localStorage.getItem(CHAVE)!)
    expect(salvo.v).toBe(2)
    expect(salvo.campanha.titulo).toBe('Portões de Tycho')
    expect(salvo.combatentes).toHaveLength(1)
  })

  it('não grava valores derivados na ficha', async () => {
    salvarCombatente(selar(rhea()))
    await nextTick()
    const ficha = JSON.parse(localStorage.getItem(CHAVE)!).combatentes[0]
    for (const derivado of ['pvMax', 'pepMax', 'ca', 'ataques', 'prof']) expect(ficha).not.toHaveProperty(derivado)
  })

  it('resetar volta ao zero, sem nenhum exemplo', () => {
    salvarCombatente(selar(rhea()))
    store.papel = 'mestre'
    store.campanha.nivelGrupo = 9
    resetar()
    expect(store.combatentes).toHaveLength(0)
    expect(store.papel).toBe('jogador')
    expect(store.campanha.nivelGrupo).toBe(1)
  })
})

describe('store · migração da versão 1', () => {
  const exemploV1 = () => ({
    v: 1, papel: 'jogador', som: false,
    campanha: {
      ato: 'II', capitulo: 5, titulo: 'A Fornalha de Kadingir', resumo: 'O portal se abriu sobre a refinaria. Do outro lado, o calor tem voz.',
      nivelGrupo: 3, interludio: 2, metodo: 'padrao', proximaSessao: 'SÁB 14/11 · 19:30', proximaSessaoLonga: 'Sessão 13 · sábado, 14 de novembro, 19:30',
      desdeAUltima: 'O grupo cruzou o portal de Kadingir. A honra de Rhea subiu para Respeitada.',
      aviso: 'Tragam a ficha atualizada. Quem chegar sem munição, volta para o Rancho.', aoVivo: true,
    },
    combatentes: [
      { ...rheaNoNivel3(), id: 'rhea-vance', tratamento: 1, genero: undefined, protocolos: '' },
      { ...rheaNoNivel3(), id: 'kael', nome: 'Kael', tratamento: 0, genero: undefined, protocolos: 'Chama Argent\nBênção Sentinela' },
    ],
    rascunho: null, vindoDaJornada: false,
  })

  it('tira a Rhea semeada e zera a campanha de exemplo', () => {
    const e = migrar(exemploV1())
    expect(e.v).toBe(2)
    expect(e.combatentes.map((c) => c.id)).toEqual(['kael'])
    expect(e.campanha).toMatchObject({ ato: 'I', capitulo: 1, titulo: '', nivelGrupo: 1, interludio: 0, aoVivo: false })
  })

  it('tratamento vira gênero (0 → masculino, 1 → feminino) e o texto de protocolos vai para as anotações', () => {
    const v1 = exemploV1()
    v1.combatentes[0].id = 'outra'
    const e = migrar(v1)
    expect(e.combatentes.map((c) => c.genero)).toEqual(['feminino', 'masculino'])
    const kael = e.combatentes.find((c) => c.id === 'kael')!
    expect(kael.protocolos).toEqual([])
    expect(kael.anotacoes).toContain('Chama Argent')
    expect(kael).toMatchObject({ pvMetodo: 'media', pvRolagens: [], cristaisPendentes: 0 })
    expect(kael).not.toHaveProperty('tratamento')
  })

  it('campanha que o Mestre já mudou é mantida', () => {
    const v1 = exemploV1()
    v1.campanha.titulo = 'Portões de Tycho'
    const e = migrar(v1)
    expect(e.campanha).toMatchObject({ ato: 'II', capitulo: 5, titulo: 'Portões de Tycho', nivelGrupo: 3 })
    expect(e.campanha.marcos).toEqual({ registro: [], historico: [], visivel: false })
  })

  it('rascunho antigo também migra', () => {
    const v1 = exemploV1()
    ;(v1 as Record<string, unknown>).rascunho = { ...novoPersonagem('Vex'), tratamento: 1, genero: undefined, protocolos: '' }
    expect(migrar(v1).rascunho!.genero).toBe('feminino')
  })

  it('lixo ou versão desconhecida começa do zero', () => {
    expect(migrar(null).combatentes).toEqual([])
    expect(migrar({ v: 99 }).campanha.ato).toBe('I')
  })
})

describe('store · Pontos de Marco do capítulo', () => {
  it('registra fontes e ajustes, e mantém o registro', () => {
    registrarPM('arena_media')
    registrarPM('chefe')
    ajustarPM(2, 'resgate de civis')
    expect(pmAtual()).toBe(7)
    expect(store.campanha.marcos.registro.map((r) => r.fonte)).toEqual(['arena_media', 'chefe', 'ajuste'])
    removerPM(store.campanha.marcos.registro[0].id)
    expect(pmAtual()).toBe(5)
  })

  it('encerrar o capítulo abre o Interlúdio, avança o capítulo e guarda o histórico', () => {
    for (let i = 0; i < 9; i++) registrarPM('arena_mortal') // 36 PM
    const r = encerrarCapituloAtual()
    expect(r).toEqual({ niveis: 2, cristais: 0, nivelFinal: 3 })
    expect(store.campanha).toMatchObject({ interludio: 2, capitulo: 2, nivelGrupo: 1 })
    expect(store.campanha.marcos.registro).toEqual([])
    expect(store.campanha.marcos.historico[0]).toMatchObject({ ato: 'I', capitulo: 1, pm: 36, niveis: 2, cristais: 0 })
  })

  it('no teto do ato, cada combatente recebe o Cristal pendente', () => {
    store.campanha.nivelGrupo = 5
    const p = rheaNoNivel3()
    salvarCombatente(p)
    registrarPM('arena_facil')
    expect(encerrarCapituloAtual()).toEqual({ niveis: 0, cristais: 1, nivelFinal: 5 })
    expect(combatente(p.id)!.cristaisPendentes).toBe(1)
    expect(store.campanha.interludio).toBe(0)
  })
})

describe('store · combatentes e Interlúdio', () => {
  it('salvar acrescenta ou substitui pelo id; remover tira', () => {
    const novo = selar(rhea())
    salvarCombatente(novo)
    expect(store.combatentes).toHaveLength(1)
    salvarCombatente({ ...novo, nome: 'Rhea II' })
    expect(store.combatentes).toHaveLength(1)
    expect(combatente(novo.id)!.nome).toBe('Rhea II')
    removerCombatente(novo.id)
    expect(store.combatentes).toEqual([])
  })

  it('nível alvo = nível do grupo + Interlúdio, com teto em 20', () => {
    expect(nivelAlvo()).toBe(1)
    store.campanha.nivelGrupo = 3
    store.campanha.interludio = 2
    expect(nivelAlvo()).toBe(5)
    store.campanha.nivelGrupo = 19
    expect(nivelAlvo()).toBe(20)
  })

  it('quem entra depois começa no 1º e alcança o grupo pelo Interlúdio', () => {
    store.campanha.nivelGrupo = 5
    const p = selar(rhea())
    expect(niveisPendentes(p)).toBe(4)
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
  it('rascunho novo sempre entra no 1º nível, com o método da mesa', () => {
    store.campanha.nivelGrupo = 5
    store.campanha.metodo = 'compra27'
    const p = rascunhoAtual()
    expect(p).toMatchObject({ nivel: 1, metodo: 'compra27', status: 'rascunho' })
    expect(rascunhoAtual()).toBe(store.rascunho)
  })

  it('nunca há Treino: Fuzileiro tem 8 passos, sem Protocolos', () => {
    const { passos, nota } = passosDe(rhea())
    expect(passos.map((s) => s.id)).toEqual(['raca', 'origem', 'classe', 'atributos', 'antecedente', 'pericias', 'arsenal', 'juramento'])
    expect(nota).toContain('Protocolos saiu da barra')
  })

  it('conjurador ganha Protocolos', () => {
    const c = novoPersonagem('Ilya', 1)
    c.raca = 'maykr'
    c.classe = 'condutor'
    expect(passosDe(c).passos.map((s) => s.id)).toEqual(['raca', 'origem', 'classe', 'atributos', 'antecedente', 'pericias', 'arsenal', 'protocolos', 'juramento'])
  })

  it('trocar a raça desfaz o que dependia dela e avisa', () => {
    const p = rhea()
    p.racaOpcoes.versatil = ['DES', 'CON']
    aplicarRaca(p, 'sentinela')
    expect(p).toMatchObject({ raca: 'sentinela', honra: 1 })
    expect(p.racaOpcoes.versatil).toBeNull()
    expect(p.pericias).toMatchObject({ raca: [], trocas: [] })
    expect(avisos.at(-1)!.texto).toContain('Raça trocada')
  })

  it('a raça nova leva embora as perícias de classe que ela já dá', () => {
    const p = rhea()
    p.pericias.classe = ['atletismo', 'percepcao']
    aplicarRaca(p, 'sentinela') // atletismo, ocultismo
    expect(p.pericias.classe).toEqual(['percepcao'])
  })

  it('escolher a mesma raça não muda nada; a primeira escolha não avisa', () => {
    const p = rhea()
    aplicarRaca(p, 'humano')
    expect(p.pericias.raca).toEqual(['percepcao'])
    aplicarRaca(novoPersonagem('X'), 'maykr')
    expect(avisos).toHaveLength(0)
  })

  it('trocar o antecedente limpa a troca e tira da classe o que ficou repetido', () => {
    const p = novoPersonagem('X')
    p.raca = 'humano'
    p.classe = 'fuzileiro'
    p.pericias = { raca: ['furtividade'], classe: ['atletismo', 'acrobacia'], trocas: ['historia'] }
    aplicarAntecedente(p, 'piloto') // atletismo, percepção
    expect(p.antecedente).toBe('piloto')
    expect(p.pericias).toEqual({ raca: ['furtividade'], classe: ['acrobacia'], trocas: [] })
    expect(avisos.at(-1)!.texto).toContain('Atletismo')
  })

  it('trocar a classe limpa perícias, protocolos e arsenal da anterior', () => {
    const p = rhea()
    p.subclasse = 'Veterano'
    p.armasExtras = ['super_escopeta']
    p.protocolos = ['chama_argent']
    aplicarClasse(p, 'condutor')
    expect(p).toMatchObject({ classe: 'condutor', subclasse: null, estilo: null, armasExtras: [], ivh: [], especializacoes: [], protocolos: [] })
    expect(p.pericias.classe).toEqual([])
    expect(p.pericias.raca).toEqual(['percepcao'])
    expect(avisos.at(-1)!.texto).toContain('Classe trocada')
  })

  it('valores derivados batem com o motor para a ficha de teste', () => {
    expect(derivar(rheaNoNivel3())).toMatchObject({ pvMax: 25, pepMax: 7 })
  })
})
