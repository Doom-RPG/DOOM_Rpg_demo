// Regras da área Jogar (hub de campanhas e chat da mesa): funções puras, sem tela.
import { describe, expect, it } from 'vitest'
import { rolarExpressao } from '@/lib/rolagem'
import { CAMPANHAS_EXEMPLO, campanhaPorId, contarPorFiltro, dadosDaRolagem, estadoDoDado, filtrarCampanhas, interpretarComando, siglaDe } from '@/lib/jogar'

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
