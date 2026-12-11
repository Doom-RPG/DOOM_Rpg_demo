// @vitest-environment happy-dom
// Chat da mesa VTT: vantagem/desvantagem, crítico, /gr só para o Mestre e rolagens pela ficha (aba Diário).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { resetar, store } from '@/store'
import { abrir, type Tela } from './util/abrir'
import { rheaNoNivel3 } from './helpers'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))

let tela: Tela | null = null

beforeEach(() => {
  resetar()
  localStorage.clear()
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
const ultima = () => {
  const m = screen.getByRole('log').querySelectorAll('[data-msg]')
  return m[m.length - 1] as HTMLElement
}
async function enviar(texto: string) {
  await act(async () => fireEvent.change(caixa(), { target: { value: texto } }))
  await act(async () => fireEvent.keyDown(caixa(), { key: 'Enter' }))
}
const clicar = async (el: Element) => {
  await act(async () => fireEvent.click(el))
}

describe('Mesa VTT: rolagens no chat', () => {
  it('/r adv rola dois d20, risca o descartado e marca vantagem', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('/r adv 1d20+5')
    const m = ultima()
    expect(m.querySelectorAll('[data-dado]')).toHaveLength(2)
    expect(m.querySelectorAll('[data-descartado]')).toHaveLength(1)
    expect(m.textContent).toContain('vantagem')
    const fica = Number(m.querySelector('[data-dado]:not([data-descartado])')!.textContent)
    expect(Number(m.querySelector('[data-total]')!.textContent)).toBe(fica + 5)
  })

  it('vantagem fora de um d20 avisa e não rola', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('/r adv 2d6')
    expect(screen.getByRole('alert').textContent).toMatch(/um único d20/)
    expect(screen.getByRole('log').querySelectorAll('[data-msg]')).toHaveLength(0)
  })

  it('20 natural destaca crítico; 1 natural destaca falha crítica', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    await enviar('/r 1d20+2')
    expect(ultima().getAttribute('data-critico')).toBe('sucesso')
    expect(ultima().textContent).toContain('Crítico!')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    await enviar('/r 1d20+2')
    expect(ultima().getAttribute('data-critico')).toBe('falha')
    expect(ultima().textContent).toContain('Falha crítica')
    await enviar('/r 2d6')
    expect(ultima().hasAttribute('data-critico')).toBe(false)
  })

  it('/gr: o Mestre vê o resultado', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('/gr 1d20')
    expect(ultima().querySelectorAll('[data-dado]')).toHaveLength(1)
    expect(ultima().textContent).toContain('Só o Mestre')
  })

  it('/gr: o jogador não vê o resultado, só que houve rolagem secreta', async () => {
    tela = await abrir('/jogar/marte-setor-9')
    await enviar('/gr 1d20')
    expect(ultima().querySelectorAll('[data-dado]')).toHaveLength(0)
    expect(ultima().querySelector('[data-total]')).toBeNull()
    expect(ultima().textContent).toMatch(/em segredo/i)
  })
})

describe('Mesa VTT: rolar pela ficha (Diário)', () => {
  beforeEach(() => {
    store.combatentes.push(rheaNoNivel3())
  })

  it('Diário lista os combatentes do grupo; clicar numa perícia rola no chat em nome do combatente', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await clicar(screen.getByRole('tab', { name: 'Diário' }))
    await clicar(screen.getByRole('button', { name: /Rhea Vance/ }))
    await clicar(screen.getByRole('button', { name: 'Rolar Atletismo (+3)' }))
    // volta ao chat para mostrar o resultado
    expect(screen.getByRole('tab', { name: 'Chat' }).getAttribute('aria-selected')).toBe('true')
    const m = ultima()
    expect(m.textContent).toContain('Rhea Vance')
    expect(m.textContent).toContain('Atletismo')
    expect(m.textContent).toContain('1d20+3')
  })

  it('modo vantagem do Diário vale para a próxima rolagem', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await clicar(screen.getByRole('tab', { name: 'Diário' }))
    await clicar(screen.getByRole('button', { name: /Rhea Vance/ }))
    await clicar(screen.getByRole('radio', { name: 'Vantagem' }))
    await clicar(screen.getByRole('button', { name: 'Rolar Iniciativa (+2)' }))
    expect(ultima().querySelectorAll('[data-descartado]')).toHaveLength(1)
    expect(ultima().textContent).toContain('vantagem')
  })

  it('ataque rola acerto e dano da arma', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await clicar(screen.getByRole('tab', { name: 'Diário' }))
    await clicar(screen.getByRole('button', { name: /Rhea Vance/ }))
    await clicar(screen.getByRole('button', { name: 'Rolar ataque: Pistola UAC (+4)' }))
    expect(ultima().textContent).toContain('Pistola UAC')
    expect(ultima().textContent).toContain('1d20+4')
    await clicar(screen.getByRole('tab', { name: 'Diário' }))
    await clicar(screen.getByRole('button', { name: 'Rolar dano: Pistola UAC (1d8+2)' }))
    expect(ultima().textContent).toContain('1d8+2')
    expect(ultima().querySelectorAll('[data-dado]')).toHaveLength(1)
  })

  it('sem combatentes, o Diário avisa', async () => {
    store.combatentes.splice(0)
    tela = await abrir('/jogar/fobos-em-chamas')
    await clicar(screen.getByRole('tab', { name: 'Diário' }))
    expect(screen.getByText(/nenhum combatente/i)).toBeTruthy()
  })
})
