// @vitest-environment happy-dom
// Mesa VTT (/jogar/[id]): chat começa limpo e as ferramentas da barra esquerda funcionam.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { resetar } from '@/store'
import { abrir, type Tela } from './util/abrir'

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

const abrirMesa = async () => (tela = await abrir('/jogar/fobos-em-chamas'))
const quadro = () => screen.getByTestId('quadro')
const ferramenta = async (rotulo: string) => {
  await act(async () => fireEvent.click(screen.getByRole('button', { name: rotulo })))
}
/** Arrasta no quadro de (x1,y1) a (x2,y2), em pixels de tela. */
const arrastar = async (x1: number, y1: number, x2: number, y2: number, extra: Record<string, unknown> = {}) => {
  const q = quadro()
  await act(async () => fireEvent.pointerDown(q, { clientX: x1, clientY: y1, button: 0, pointerId: 1, ...extra }))
  await act(async () => fireEvent.pointerMove(q, { clientX: (x1 + x2) / 2, clientY: (y1 + y2) / 2, pointerId: 1, ...extra }))
  await act(async () => fireEvent.pointerMove(q, { clientX: x2, clientY: y2, pointerId: 1, ...extra }))
  await act(async () => fireEvent.pointerUp(q, { clientX: x2, clientY: y2, pointerId: 1, ...extra }))
}
const tecla = async (key: string, extra: Record<string, unknown> = {}) => {
  await act(async () => fireEvent.keyDown(window, { key, ...extra }))
}
const conta = (sel: string) => document.querySelectorAll(sel).length

describe('Mesa VTT: chat limpo', () => {
  it('chat abre sem mensagens de exemplo, só com as dicas', async () => {
    await abrirMesa()
    const log = screen.getByRole('log')
    expect(log.querySelectorAll('[data-msg]').length).toBe(0)
    expect(log.textContent).toContain('Dicas de chat')
  })
})

describe('Mesa VTT: ferramentas', () => {
  it('troca de ferramenta por clique e por atalho de teclado', async () => {
    await abrirMesa()
    const sel = screen.getByRole('button', { name: /Selecionar/ })
    expect(sel.getAttribute('aria-pressed')).toBe('true')
    await ferramenta('Desenhar (B)')
    expect(screen.getByRole('button', { name: /Desenhar/ }).getAttribute('aria-pressed')).toBe('true')
    await tecla('h')
    expect(screen.getByRole('button', { name: /Mover a visão/ }).getAttribute('aria-pressed')).toBe('true')
    expect(quadro().dataset.ferr).toBe('mao')
  })

  it('atalhos não disparam enquanto se digita no chat', async () => {
    await abrirMesa()
    const caixa = screen.getByLabelText('Mensagem')
    await act(async () => fireEvent.keyDown(caixa, { key: 'b' }))
    expect(screen.getByRole('button', { name: /Selecionar/ }).getAttribute('aria-pressed')).toBe('true')
  })

  it('pincel desenha um traço; Ctrl+Z desfaz; limpar apaga os desenhos', async () => {
    await abrirMesa()
    await ferramenta('Desenhar (B)')
    await arrastar(100, 100, 200, 150)
    expect(conta('[data-traco]')).toBe(1)
    expect(document.querySelector('[data-traco]')!.getAttribute('d')).toMatch(/^M/)
    await tecla('z', { ctrlKey: true })
    expect(conta('[data-traco]')).toBe(0)
    await arrastar(100, 100, 200, 150)
    await arrastar(300, 100, 320, 180)
    expect(conta('[data-traco]')).toBe(2)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Limpar desenhos' })))
    expect(conta('[data-traco]')).toBe(0)
  })

  it('cor do pincel vem da paleta escolhida', async () => {
    await abrirMesa()
    await ferramenta('Desenhar (B)')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Cor Brasa' })))
    await arrastar(10, 10, 60, 60)
    expect(document.querySelector('[data-traco]')!.getAttribute('stroke')).toBe('var(--brasa)')
  })

  it('texto: clique abre a caixa, Enter grava, Esc cancela', async () => {
    await abrirMesa()
    await ferramenta('Texto (T)')
    await act(async () => fireEvent.pointerDown(quadro(), { clientX: 120, clientY: 80, button: 0, pointerId: 1 }))
    const caixa = screen.getByLabelText('Texto na mesa')
    await act(async () => fireEvent.change(caixa, { target: { value: 'Porta trancada' } }))
    await act(async () => fireEvent.keyDown(caixa, { key: 'Enter' }))
    expect(screen.queryByLabelText('Texto na mesa')).toBeNull()
    expect(document.querySelector('[data-texto]')!.textContent).toBe('Porta trancada')
    await act(async () => fireEvent.pointerDown(quadro(), { clientX: 300, clientY: 80, button: 0, pointerId: 1 }))
    await act(async () => fireEvent.keyDown(screen.getByLabelText('Texto na mesa'), { key: 'Escape' }))
    expect(conta('[data-texto]')).toBe(1)
  })

  it('régua mostra quadros e metros enquanto arrasta e some ao soltar', async () => {
    await abrirMesa()
    await ferramenta('Medir distância (R)')
    const q = quadro()
    await act(async () => fireEvent.pointerDown(q, { clientX: 0, clientY: 0, button: 0, pointerId: 1 }))
    await act(async () => fireEvent.pointerMove(q, { clientX: 48 * 4, clientY: 48 * 2, pointerId: 1 }))
    expect(screen.getByTestId('regua').textContent).toBe('4 quadros · 6 m')
    await act(async () => fireEvent.pointerUp(q, { clientX: 48 * 4, clientY: 48 * 2, pointerId: 1 }))
    expect(screen.queryByTestId('regua')).toBeNull()
  })

  it('mão arrasta a visão: a grade acompanha', async () => {
    await abrirMesa()
    const grade = () => screen.getByTestId('grade').style.backgroundPosition
    const antes = grade()
    await ferramenta('Mover a visão (H)')
    await arrastar(100, 100, 160, 130)
    expect(grade()).not.toBe(antes)
    expect(grade()).toBe('60px 30px')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Centralizar visão' })))
    expect(grade()).toBe('0px 0px')
  })

  it('névoa cobre células ao arrastar, Shift revela, e pode ser removida', async () => {
    await abrirMesa()
    await ferramenta('Névoa de guerra (N)')
    await arrastar(10, 10, 48 * 2 + 10, 10)
    expect(conta('[data-nevoa]')).toBe(3)
    await arrastar(10, 10, 10, 10, { shiftKey: true })
    expect(conta('[data-nevoa]')).toBe(2)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Remover névoa' })))
    expect(conta('[data-nevoa]')).toBe(0)
  })

  it('efeitos: arrastar cria área circular com o raio em metros', async () => {
    await abrirMesa()
    await ferramenta('Efeitos (E)')
    await arrastar(100, 100, 100 + 48 * 4, 100)
    expect(conta('[data-area]')).toBe(1)
    expect(document.querySelector('[data-area-rotulo]')!.textContent).toBe('raio 6 m')
  })

  it('selecionar: clicar num desenho seleciona, arrastar move, Delete apaga', async () => {
    await abrirMesa()
    await ferramenta('Efeitos (E)')
    await arrastar(100, 100, 196, 100)
    await ferramenta('Selecionar (V)')
    const area = document.querySelector('[data-area]') as Element
    const cx = area.getAttribute('cx')
    await act(async () => fireEvent.pointerDown(area, { clientX: 100, clientY: 100, button: 0, pointerId: 1 }))
    await act(async () => fireEvent.pointerMove(quadro(), { clientX: 150, clientY: 100, pointerId: 1 }))
    await act(async () => fireEvent.pointerUp(quadro(), { clientX: 150, clientY: 100, pointerId: 1 }))
    expect(document.querySelector('[data-area]')!.getAttribute('cx')).not.toBe(cx)
    expect(conta('[data-selecionado]')).toBe(1)
    await tecla('Delete')
    expect(conta('[data-area]')).toBe(0)
  })
})
