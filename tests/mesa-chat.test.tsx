// @vitest-environment happy-dom
// Chat da mesa VTT: horário, agrupamento, ↑ repete comando, histórico salvo por campanha e "ir para o fim".
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { resetar } from '@/store'
import { abrir, type Tela } from './util/abrir'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))

let tela: Tela | null = null
const T0 = new Date(2026, 11, 10, 21, 5).getTime()
let agora = T0

beforeEach(() => {
  resetar()
  localStorage.clear()
  agora = T0
  vi.spyOn(Date, 'now').mockImplementation(() => agora)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  tela?.unmount()
  tela = null
  cleanup()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

const caixa = () => screen.getByLabelText('Mensagem') as HTMLTextAreaElement
const msgs = () => [...screen.getByRole('log').querySelectorAll('[data-msg]')] as HTMLElement[]
async function enviar(texto: string) {
  await act(async () => fireEvent.change(caixa(), { target: { value: texto } }))
  await act(async () => fireEvent.keyDown(caixa(), { key: 'Enter' }))
}
const seta = async (key: 'ArrowUp' | 'ArrowDown') => {
  await act(async () => fireEvent.keyDown(caixa(), { key }))
}

describe('Mesa VTT: chat de partida', () => {
  it('cada mensagem mostra o horário', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('avançando')
    expect(msgs()[0].querySelector('time')!.textContent).toBe('21:05')
  })

  it('mensagens seguidas da mesma pessoa se agrupam; outra pessoa ou 5 min depois abre bloco novo', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('um')
    agora += 30_000
    await enviar('dois')
    let m = msgs()
    expect(m[0].hasAttribute('data-cont')).toBe(false)
    expect(m[1].hasAttribute('data-cont')).toBe(true)
    expect(m[1].querySelector('time')).toBeNull()
    agora += 6 * 60_000
    await enviar('três')
    m = msgs()
    expect(m[2].hasAttribute('data-cont')).toBe(false)
    await act(async () => fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Rhea Voss' } }))
    await enviar('quatro')
    expect(msgs()[3].hasAttribute('data-cont')).toBe(false)
  })

  it('↑ e ↓ percorrem o que já foi enviado', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('/r 1d20')
    await enviar('oi')
    expect(caixa().value).toBe('')
    await seta('ArrowUp')
    expect(caixa().value).toBe('oi')
    await seta('ArrowUp')
    expect(caixa().value).toBe('/r 1d20')
    await seta('ArrowUp')
    expect(caixa().value).toBe('/r 1d20')
    await seta('ArrowDown')
    expect(caixa().value).toBe('oi')
    await seta('ArrowDown')
    expect(caixa().value).toBe('')
  })

  it('↑ não apaga o que está sendo escrito', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('oi')
    await act(async () => fireEvent.change(caixa(), { target: { value: 'rascunho' } }))
    await seta('ArrowUp')
    expect(caixa().value).toBe('rascunho')
  })

  it('histórico do chat fica salvo por campanha', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('lembrem do cartão vermelho')
    tela.unmount()
    cleanup()
    tela = await abrir('/jogar/fobos-em-chamas')
    expect(screen.getByRole('log').textContent).toContain('lembrem do cartão vermelho')
    tela.unmount()
    cleanup()
    tela = await abrir('/jogar/marte-setor-9')
    expect(msgs()).toHaveLength(0)
  })

  it('lendo mensagens antigas aparece "ir para as recentes"; enviar volta ao fim', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('um')
    const log = screen.getByRole('log')
    Object.defineProperty(log, 'scrollHeight', { configurable: true, value: 1000 })
    Object.defineProperty(log, 'clientHeight', { configurable: true, value: 200 })
    log.scrollTop = 100
    await act(async () => fireEvent.scroll(log))
    const ir = screen.getByRole('button', { name: 'Ir para as mensagens recentes' })
    log.scrollTop = 800
    await act(async () => fireEvent.click(ir))
    expect(screen.queryByRole('button', { name: 'Ir para as mensagens recentes' })).toBeNull()
    log.scrollTop = 100
    await act(async () => fireEvent.scroll(log))
    expect(screen.getByRole('button', { name: 'Ir para as mensagens recentes' })).toBeTruthy()
    await enviar('dois')
    expect(screen.queryByRole('button', { name: 'Ir para as mensagens recentes' })).toBeNull()
  })
})
