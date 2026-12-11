// @vitest-environment happy-dom
// Área Jogar: porta no header, hub de campanhas (/jogar) e mesa VTT (/jogar/[id]).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react'
import { CAMPANHAS_EXEMPLO } from '@/lib/jogar'
import { avisos, resetar } from '@/store'
import { abrir, router, type Tela } from './util/abrir'
import { flushPromises } from './util/dom'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))

let tela: Tela | null = null
let erros: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  resetar()
  localStorage.clear()
  avisos.splice(0)
  erros = vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  tela?.unmount()
  tela = null
  cleanup()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

const clicar = async (el: Element) => {
  await act(async () => fireEvent.click(el))
  await flushPromises()
}
const cartoes = () => [...document.querySelectorAll('[data-campanha]')]

describe('jogar · porta no header', () => {
  it('botão Jogar abre o menu com Minhas campanhas e Criar campanha; Esc fecha', async () => {
    tela = await abrir('/')
    const porta = screen.getByRole('button', { name: /jogar/i })
    expect(porta.getAttribute('aria-expanded')).toBe('false')
    await clicar(porta)
    expect(porta.getAttribute('aria-expanded')).toBe('true')
    const menu = screen.getByRole('region', { name: 'Jogar' })
    expect(within(menu).getByRole('link', { name: /minhas campanhas/i }).getAttribute('href')).toBe('/jogar')
    expect(within(menu).getByRole('link', { name: /criar campanha/i })).toBeTruthy()
    expect(within(menu).queryByText(/mesa vtt/i)).toBeNull()
    await act(async () => fireEvent.keyDown(document, { key: 'Escape' }))
    expect(screen.queryByRole('region', { name: 'Jogar' })).toBeNull()
  })

  it('as portas de texto do site continuam as mesmas', async () => {
    tela = await abrir('/')
    const portas = [...document.querySelectorAll('.navl a')].map((a) => a.textContent)
    expect(portas).toEqual(['Recrutamento', 'Livro', 'Crônica', 'Arquivos', 'Codex', 'Meus Combatentes'])
  })

  it('o link do menu leva ao hub e fecha o menu', async () => {
    tela = await abrir('/')
    await clicar(screen.getByRole('button', { name: /jogar/i }))
    await clicar(screen.getByRole('link', { name: /minhas campanhas/i }))
    expect(router.currentRoute.value.path).toBe('/jogar')
    expect(screen.queryByRole('region', { name: 'Jogar' })).toBeNull()
  })
})

describe('jogar · hub', () => {
  it('lista as campanhas e filtra por papel', async () => {
    tela = await abrir('/jogar')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/minhas campanhas/i)
    expect(cartoes()).toHaveLength(CAMPANHAS_EXEMPLO.length)
    await clicar(screen.getByRole('tab', { name: /como mestre/i }))
    const mestre = CAMPANHAS_EXEMPLO.filter((c) => c.papel === 'mestre').length
    expect(cartoes()).toHaveLength(mestre)
    expect(screen.getByRole('tab', { name: /como mestre/i }).getAttribute('aria-selected')).toBe('true')
    expect(erros).not.toHaveBeenCalled()
  })

  it('cada cartão leva à mesa da campanha', async () => {
    tela = await abrir('/jogar')
    const primeiro = cartoes()[0] as HTMLElement
    const entrar = within(primeiro).getByRole('link', { name: /mesa/i })
    expect(entrar.getAttribute('href')).toBe(`/jogar/${CAMPANHAS_EXEMPLO[0].id}`)
  })
})

describe('jogar · mesa VTT', () => {
  it('ocupa a tela sem a nav do site', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    expect(document.querySelector('header.nav')).toBeNull()
    expect(screen.getByRole('link', { name: /voltar ao hub/i }).getAttribute('href')).toBe('/jogar')
    expect(erros).not.toHaveBeenCalled()
  })

  it('não tem ferramenta nem aba de dados: rolagem só pelo chat', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    expect(screen.queryByRole('button', { name: /rolar dados/i })).toBeNull()
    expect(screen.queryByRole('tab', { name: /dados/i })).toBeNull()
  })

  it('/r no chat rola e mostra os dados e o total', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    const log = screen.getByRole('log')
    const antes = log.querySelectorAll('[data-msg]').length
    const caixa = screen.getByLabelText('Mensagem')
    await act(async () => fireEvent.change(caixa, { target: { value: '/r 2d6+3' } }))
    await act(async () => fireEvent.keyDown(caixa, { key: 'Enter' }))
    await flushPromises()
    const msgs = log.querySelectorAll('[data-msg]')
    expect(msgs.length).toBe(antes + 1)
    const ultima = msgs[msgs.length - 1] as HTMLElement
    expect(ultima.textContent).toContain('rolando 2d6+3')
    expect(ultima.querySelectorAll('[data-dado]')).toHaveLength(2)
    const total = Number(ultima.querySelector('[data-total]')!.textContent)
    expect(total).toBeGreaterThanOrEqual(5)
    expect(total).toBeLessThanOrEqual(15)
    expect((caixa as HTMLTextAreaElement).value).toBe('')
  })

  it('texto comum vira mensagem de quem fala; comando errado avisa', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    const caixa = screen.getByLabelText('Mensagem')
    await act(async () => fireEvent.change(caixa, { target: { value: 'avançando pelo hangar' } }))
    await clicar(screen.getByRole('button', { name: 'Enviar' }))
    expect(screen.getByRole('log').textContent).toContain('avançando pelo hangar')
    await act(async () => fireEvent.change(caixa, { target: { value: '/r banana' } }))
    await clicar(screen.getByRole('button', { name: 'Enviar' }))
    expect(screen.getByRole('alert').textContent).toMatch(/não entendi/i)
  })

  it('zoom e recolher ferramentas', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    const valor = () => screen.getByTestId('zoom').textContent
    expect(valor()).toBe('50')
    await clicar(screen.getByRole('button', { name: 'Aproximar' }))
    expect(valor()).toBe('60')
    await clicar(screen.getByRole('button', { name: 'Centralizar visão' }))
    expect(valor()).toBe('50')
    expect(screen.getByRole('toolbar', { name: 'Ferramentas' })).toBeTruthy()
    await clicar(screen.getByRole('button', { name: 'Recolher ferramentas' }))
    expect(screen.queryByRole('toolbar', { name: 'Ferramentas' })).toBeNull()
  })

  it('scroll do mouse no palco dá e tira zoom, com o trilho acompanhando', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    const valor = () => screen.getByTestId('zoom').textContent
    const palco = screen.getByLabelText('Mesa da cena')
    const botao = () => (document.querySelector('.jg-trilho-b') as HTMLElement).style.top
    const antes = botao()
    await act(async () => fireEvent.wheel(palco, { deltaY: -100 }))
    expect(valor()).toBe('60')
    expect(botao()).not.toBe(antes)
    await act(async () => fireEvent.wheel(palco, { deltaY: 100 }))
    await act(async () => fireEvent.wheel(palco, { deltaY: 100 }))
    expect(valor()).toBe('40')
    // passos pequenos (trackpad) se acumulam até um degrau
    await act(async () => fireEvent.wheel(palco, { deltaY: -40 }))
    expect(valor()).toBe('40')
    await act(async () => fireEvent.wheel(palco, { deltaY: -60 }))
    expect(valor()).toBe('50')
    // limites
    for (let i = 0; i < 30; i++) await act(async () => fireEvent.wheel(palco, { deltaY: 100 }))
    expect(valor()).toBe('10')
  })

  it('palco vazio é um plano quadriculado, sem escolher imagem nem voz e vídeo', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    expect(screen.queryByText('Escolher imagem')).toBeNull()
    expect(screen.queryByText('Arte ou mapa da cena')).toBeNull()
    expect(screen.queryByRole('button', { name: /voz e vídeo/i })).toBeNull()
    expect(document.querySelector('.jg-voz')).toBeNull()
    const grade = screen.getByTestId('grade')
    expect(grade.style.backgroundSize).toContain('48px')
    await clicar(screen.getByRole('button', { name: 'Aproximar' }))
    expect(screen.getByTestId('grade').style.backgroundSize).not.toContain('48px 48px')
  })

  it('abas do painel trocam o conteúdo', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await clicar(screen.getByRole('tab', { name: 'Diário' }))
    expect(screen.queryByRole('log')).toBeNull()
    expect(screen.getByText('Planta do Hangar 3')).toBeTruthy()
    await clicar(screen.getByRole('tab', { name: 'Chat' }))
    expect(screen.getByRole('log')).toBeTruthy()
  })

  it('campanha inexistente mostra aviso e volta ao hub', async () => {
    tela = await abrir('/jogar/nao-existe')
    expect(screen.getByText(/campanha não encontrada/i)).toBeTruthy()
    expect(screen.getByRole('link', { name: /voltar ao hub/i }).getAttribute('href')).toBe('/jogar')
  })
})
