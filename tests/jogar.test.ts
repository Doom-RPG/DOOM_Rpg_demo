// Regras da área Jogar (hub de campanhas e chat da mesa): funções puras, sem tela.
import { describe, expect, it } from 'vitest'
import { rolarExpressao } from '@/lib/rolagem'
import { CAMPANHAS_EXEMPLO, agruparCom, campanhaPorId, contarPorFiltro, criticoDe, dadosDaRolagem, estadoDoDado, filtrarCampanhas, horaDe, interpretarComando, navegarHistorico, resultadoVisivel, siglaDe, type MensagemMesa,
  aplicarMencao, apelidoMencao, mencionaNome, mencionaQuem, separarMencoes, sugestoesMencao,
  entrarNaIniciativa, ordenarIniciativa, proximoTurno, type LugarIniciativa } from '@/lib/jogar'
import type { ResultadoRolagem } from '@/lib/rolagem'

describe('jogar · hub de campanhas', () => {
  it('o exemplo tem campanhas como Mestre e como combatente, com ids únicos', () => {
    const ids = CAMPANHAS_EXEMPLO.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(CAMPANHAS_EXEMPLO.some((c) => c.papel === 'mestre')).toBe(true)
    expect(CAMPANHAS_EXEMPLO.some((c) => c.papel === 'jogador')).toBe(true)
  })

  it('filtra por papel', () => {
    expect(filtrarCampanhas(CAMPANHAS_EXEMPLO, 'todas')).toHaveLength(CAMPANHAS_EXEMPLO.length)
    expect(filtrarCampanhas(CAMPANHAS_EXEMPLO, 'mestre').every((c) => c.papel === 'mestre')).toBe(true)
    expect(filtrarCampanhas(CAMPANHAS_EXEMPLO, 'jogador').every((c) => c.papel === 'jogador')).toBe(true)
  })

  it('conta campanhas por filtro', () => {
    const n = contarPorFiltro(CAMPANHAS_EXEMPLO)
    expect(n.todas).toBe(CAMPANHAS_EXEMPLO.length)
    expect(n.mestre + n.jogador).toBe(n.todas)
  })

  it('acha a campanha pelo id', () => {
    expect(campanhaPorId('fobos-em-chamas')?.nome).toBe('Fobos em Chamas')
    expect(campanhaPorId('nao-existe')).toBeUndefined()
  })
})

describe('jogar · comandos do chat', () => {
  it('/r e /roll rolam à vista; /gr e /gmroll só para o Mestre', () => {
    expect(interpretarComando('/r 1d20+5')).toEqual({ tipo: 'rolagem', expr: '1d20+5', oculta: false })
    expect(interpretarComando('/roll d20')).toEqual({ tipo: 'rolagem', expr: 'd20', oculta: false })
    expect(interpretarComando('/gr 2d6')).toEqual({ tipo: 'rolagem', expr: '2d6', oculta: true })
    expect(interpretarComando('/GMROLL 1d8 + 2')).toEqual({ tipo: 'rolagem', expr: '1d8+2', oculta: true })
  })

  it('rolagem com expressão inválida vira erro', () => {
    expect(interpretarComando('/r abc')?.tipo).toBe('erro')
    expect(interpretarComando('/r')?.tipo).toBe('erro')
  })

  it('/w sussurra para alguém', () => {
    expect(interpretarComando('/w Kade cuidado com o imp')).toEqual({ tipo: 'sussurro', para: 'Kade', texto: 'cuidado com o imp' })
    expect(interpretarComando('/w mestre tenho o cartão')).toEqual({ tipo: 'sussurro', para: 'mestre', texto: 'tenho o cartão' })
    expect(interpretarComando('/w Kade')?.tipo).toBe('erro')
  })

  it('texto comum é mensagem; vazio não envia; comando desconhecido é erro', () => {
    expect(interpretarComando('  avançando pelo hangar ')).toEqual({ tipo: 'texto', texto: 'avançando pelo hangar' })
    expect(interpretarComando('   ')).toBeNull()
    expect(interpretarComando('/dança')?.tipo).toBe('erro')
  })
})

describe('jogar · dados no chat', () => {
  it('achata os grupos da rolagem em dados com faces e sinal', () => {
    const r = rolarExpressao('3d6-1d4+2')!
    const dados = dadosDaRolagem(r)
    expect(dados).toHaveLength(4)
    expect(dados.slice(0, 3).every((d) => d.faces === 6 && d.sinal === 1)).toBe(true)
    expect(dados[3]).toMatchObject({ faces: 4, sinal: -1 })
  })

  it('marca máximo e 1 natural', () => {
    expect(estadoDoDado(20, 20)).toBe('max')
    expect(estadoDoDado(1, 20)).toBe('min')
    expect(estadoDoDado(7, 20)).toBe('')
  })

  it('sigla do avatar', () => {
    expect(siglaDe('Rhea Voss')).toBe('RV')
    expect(siglaDe('Kade')).toBe('K')
    expect(siglaDe('Mestre (MJ)')).toBe('MM')
    expect(siglaDe('')).toBe('?')
  })
})

describe('jogar · chat: pacote base', () => {
  const msg = (quem: string, em: number, extra: Partial<MensagemMesa> = {}): MensagemMesa => ({ id: `${quem}${em}`, quem, cor: '#000', texto: 'oi', em, ...extra })
  const t0 = new Date(2026, 11, 10, 21, 5).getTime()

  it('horário da mensagem em hh:mm', () => {
    expect(horaDe(t0)).toBe('21:05')
    expect(horaDe(new Date(2026, 0, 1, 7, 3).getTime())).toBe('07:03')
    expect(horaDe(undefined)).toBe('')
  })

  it('agrupa mensagens seguidas da mesma pessoa em até 5 minutos', () => {
    expect(agruparCom(undefined, msg('Kade', t0))).toBe(false)
    expect(agruparCom(msg('Kade', t0), msg('Kade', t0 + 60_000))).toBe(true)
    expect(agruparCom(msg('Kade', t0), msg('Kade', t0 + 5 * 60_000 + 1))).toBe(false)
    expect(agruparCom(msg('Kade', t0), msg('Vex', t0 + 1000))).toBe(false)
    // sussurro e rolagem oculta não se misturam com mensagem aberta
    expect(agruparCom(msg('Kade', t0), msg('Kade', t0 + 1000, { para: 'mestre' }))).toBe(false)
    expect(agruparCom(msg('Kade', t0), msg('Kade', t0 + 1000, { oculta: true }))).toBe(false)
    // mensagem antiga sem horário não agrupa
    expect(agruparCom(msg('Kade', 0, { em: undefined }), msg('Kade', t0))).toBe(false)
  })

  it('↑/↓ percorrem os comandos enviados, do mais recente ao mais antigo', () => {
    const h = ['/r 1d20', 'oi', '/r 2d6+3']
    expect(navegarHistorico(h, -1, 'cima')).toEqual({ idx: 0, texto: '/r 2d6+3' })
    expect(navegarHistorico(h, 0, 'cima')).toEqual({ idx: 1, texto: 'oi' })
    expect(navegarHistorico(h, 2, 'cima')).toEqual({ idx: 2, texto: '/r 1d20' })
    expect(navegarHistorico(h, 1, 'baixo')).toEqual({ idx: 0, texto: '/r 2d6+3' })
    expect(navegarHistorico(h, 0, 'baixo')).toEqual({ idx: -1, texto: '' })
    expect(navegarHistorico([], -1, 'cima')).toBeNull()
  })
})

describe('jogar · chat: rolagens melhores', () => {
  it('/r com adv/vant e dis/desv antes ou depois da expressão', () => {
    expect(interpretarComando('/r adv 1d20+5')).toEqual({ tipo: 'rolagem', expr: '1d20+5', oculta: false, modo: 'vantagem' })
    expect(interpretarComando('/r 1d20+5 dis')).toEqual({ tipo: 'rolagem', expr: '1d20+5', oculta: false, modo: 'desvantagem' })
    expect(interpretarComando('/r vant')).toEqual({ tipo: 'rolagem', expr: '1d20', oculta: false, modo: 'vantagem' })
    expect(interpretarComando('/r desv +3')).toEqual({ tipo: 'rolagem', expr: '1d20+3', oculta: false, modo: 'desvantagem' })
    expect(interpretarComando('/gr ADV d20-1')).toEqual({ tipo: 'rolagem', expr: 'd20-1', oculta: true, modo: 'vantagem' })
  })

  it('vantagem fora de um único d20 é erro', () => {
    const r = interpretarComando('/r adv 2d6')
    expect(r?.tipo).toBe('erro')
    expect(r?.tipo === 'erro' && r.texto).toMatch(/um único d20/)
    expect(interpretarComando('/r adv dis 1d20')?.tipo).toBe('erro')
  })

  const res = (grupos: { n: number; f: number; dados: number[]; descartados?: number[] }[]): ResultadoRolagem => ({
    expr: '', rotulo: '', modo: 'normal', mod: 0, total: 0, formula: '', quando: '',
    grupos: grupos.map((g) => ({ sinal: 1 as const, descartados: [], ...g })),
  })

  it('crítico e falha crítica só no d20 natural de um único d20', () => {
    expect(criticoDe(res([{ n: 1, f: 20, dados: [20] }]))).toBe('sucesso')
    expect(criticoDe(res([{ n: 1, f: 20, dados: [1] }]))).toBe('falha')
    expect(criticoDe(res([{ n: 1, f: 20, dados: [12] }]))).toBeUndefined()
    expect(criticoDe(res([{ n: 1, f: 20, dados: [20], descartados: [3] }]))).toBe('sucesso')
    expect(criticoDe(res([{ n: 2, f: 20, dados: [20, 4] }]))).toBeUndefined()
    expect(criticoDe(res([{ n: 1, f: 6, dados: [6] }]))).toBeUndefined()
  })

  it('dados descartados vêm marcados depois dos que valem', () => {
    const d = dadosDaRolagem(res([{ n: 1, f: 20, dados: [17], descartados: [4] }]))
    expect(d).toEqual([{ v: 17, faces: 20, sinal: 1 }, { v: 4, faces: 20, sinal: 1, descartado: true }])
  })

  it('resultado de /gr só aparece para o Mestre', () => {
    const aberta = { id: 'a', quem: 'Kade', cor: '', total: 9 }
    const oculta = { ...aberta, oculta: true }
    expect(resultadoVisivel(aberta, 'jogador')).toBe(true)
    expect(resultadoVisivel(oculta, 'jogador')).toBe(false)
    expect(resultadoVisivel(oculta, 'mestre')).toBe(true)
  })
})

describe('jogar · chat: menções', () => {
  const NOMES = ['Grolla', 'Rhea Voss', 'Mestre (MJ)', 'Rhea Vance']

  it('separa o texto em trechos e menções', () => {
    expect(separarMencoes('@Rhea cuidado com o @mestre!')).toEqual([
      { tipo: 'mencao', v: 'Rhea' },
      { tipo: 'texto', v: ' cuidado com o ' },
      { tipo: 'mencao', v: 'mestre' },
      { tipo: 'texto', v: '!' },
    ])
    expect(separarMencoes('sem menção')).toEqual([{ tipo: 'texto', v: 'sem menção' }])
    // e-mail não é menção
    expect(separarMencoes('rafa@uac.mil')).toEqual([{ tipo: 'texto', v: 'rafa@uac.mil' }])
  })

  it('menção casa com o primeiro nome, o nome inteiro sem espaços ou o começo dele, sem acento nem caixa', () => {
    expect(mencionaNome('rhea', 'Rhea Voss')).toBe(true)
    expect(mencionaNome('RheaVoss', 'Rhea Voss')).toBe(true)
    expect(mencionaNome('voss', 'Rhea Voss')).toBe(true)
    expect(mencionaNome('mestre', 'Mestre (MJ)')).toBe(true)
    expect(mencionaNome('mj', 'Mestre (MJ)')).toBe(true)
    expect(mencionaNome('kade', 'Rhea Voss')).toBe(false)
    expect(mencionaNome('jose', 'José')).toBe(true)
    expect(mencionaNome('rh', 'Rhea Voss')).toBe(false)
  })

  it('mensagem menciona a pessoa por nome ou com @todos', () => {
    expect(mencionaQuem('@Rhea olha isso', 'Rhea Voss')).toBe(true)
    expect(mencionaQuem('@Rhea olha isso', 'Grolla')).toBe(false)
    expect(mencionaQuem('@todos rolem iniciativa', 'Grolla')).toBe(true)
    expect(mencionaQuem(undefined, 'Grolla')).toBe(false)
  })

  it('apelido da menção: primeiro nome quando é único, senão o nome inteiro junto', () => {
    expect(apelidoMencao('Grolla', NOMES)).toBe('Grolla')
    expect(apelidoMencao('Mestre (MJ)', NOMES)).toBe('Mestre')
    expect(apelidoMencao('Rhea Voss', NOMES)).toBe('RheaVoss')
  })

  it('sugere nomes enquanto se escreve @ e algo', () => {
    expect(sugestoesMencao('oi @rh', 6, NOMES)).toEqual({ inicio: 3, nomes: ['Rhea Voss', 'Rhea Vance'] })
    expect(sugestoesMencao('@', 1, NOMES)).toEqual({ inicio: 0, nomes: [...NOMES, 'todos'] })
    expect(sugestoesMencao('@to', 3, NOMES)).toEqual({ inicio: 0, nomes: ['todos'] })
    expect(sugestoesMencao('oi rh', 5, NOMES)).toBeNull()
    expect(sugestoesMencao('@rh e mais', 10, NOMES)).toBeNull()
    expect(sugestoesMencao('@kade', 5, NOMES)).toBeNull()
    expect(sugestoesMencao('rafa@u', 6, NOMES)).toBeNull()
  })

  it('aplica a menção escolhida no lugar do termo, com espaço depois', () => {
    expect(aplicarMencao('oi @rh', 3, 6, 'Rhea Voss', NOMES)).toEqual({ texto: 'oi @RheaVoss ', cursor: 13 })
    // já há espaço depois: não duplica
    expect(aplicarMencao('@me tudo bem', 0, 3, 'Mestre (MJ)', NOMES)).toEqual({ texto: '@Mestre tudo bem', cursor: 8 })
  })
})

describe('jogar · chat: iniciativa', () => {
  it('/init e /iniciativa rolam 1d20 com o modificador e marcam a rolagem como iniciativa', () => {
    expect(interpretarComando('/init +2')).toEqual({ tipo: 'rolagem', expr: '1d20+2', oculta: false, iniciativa: true })
    expect(interpretarComando('/iniciativa')).toEqual({ tipo: 'rolagem', expr: '1d20', oculta: false, iniciativa: true })
    expect(interpretarComando('/init -1')).toEqual({ tipo: 'rolagem', expr: '1d20-1', oculta: false, iniciativa: true })
    expect(interpretarComando('/init adv +3')).toEqual({ tipo: 'rolagem', expr: '1d20+3', oculta: false, iniciativa: true, modo: 'vantagem' })
    expect(interpretarComando('/init banana')?.tipo).toBe('erro')
  })

  const L = (nome: string, total: number, mod = 0): LugarIniciativa => ({ nome, total, mod, cor: '' })

  it('ordem: maior total; empate pelo maior modificador; depois pelo nome', () => {
    const o = ordenarIniciativa([L('Vex', 12, 1), L('Kade', 18), L('Rhea', 12, 3), L('Ana', 12, 1)])
    expect(o.map((x) => x.nome)).toEqual(['Kade', 'Rhea', 'Ana', 'Vex'])
  })

  it('rolar de novo troca o lugar de quem já estava', () => {
    let l = entrarNaIniciativa([], L('Kade', 10))
    l = entrarNaIniciativa(l, L('Rhea', 15))
    l = entrarNaIniciativa(l, L('Kade', 19))
    expect(l.map((x) => [x.nome, x.total])).toEqual([['Kade', 19], ['Rhea', 15]])
  })

  it('próximo turno anda na ordem e vira a rodada no fim', () => {
    expect(proximoTurno(0, 1, 3)).toEqual({ turno: 1, rodada: 1 })
    expect(proximoTurno(2, 1, 3)).toEqual({ turno: 0, rodada: 2 })
    expect(proximoTurno(0, 4, 1)).toEqual({ turno: 0, rodada: 5 })
  })
})
