// @vitest-environment happy-dom
// Mesa VTT integrada ao chat: régua e efeitos anunciam a medida; /init e o quadro de iniciativa com turnos.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react'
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

const quadro = () => screen.getByTestId('quadro')
const msgs = () => [...screen.getByRole('log').querySelectorAll('[data-msg]')] as HTMLElement[]
const ultima = () => msgs()[msgs().length - 1]
const clicar = async (el: Element) => {
  await act(async () => fireEvent.click(el))
}
const botao = (nome: string) => screen.getByRole('button', { name: nome })
async function arrastar(x1: number, y1: number, x2: number, y2: number) {
  const q = quadro()
  await act(async () => fireEvent.pointerDown(q, { clientX: x1, clientY: y1, button: 0, pointerId: 1 }))
  await act(async () => fireEvent.pointerMove(q, { clientX: x2, clientY: y2, pointerId: 1 }))
  await act(async () => fireEvent.pointerUp(q, { clientX: x2, clientY: y2, pointerId: 1 }))
}
async function enviar(texto: string) {
  const c = screen.getByLabelText('Mensagem')
  await act(async () => fireEvent.change(c, { target: { value: texto } }))
  await act(async () => fireEvent.keyDown(c, { key: 'Enter' }))
}
const falarComo = async (nome: string) => {
  await act(async () => fireEvent.change(screen.getByRole('combobox'), { target: { value: nome } }))
}
const quadroIni = () => screen.queryByRole('region', { name: 'Iniciativa' })
const lugares = () => [...quadroIni()!.querySelectorAll('[data-lugar]')] as HTMLElement[]

describe('Mesa VTT: régua e efeitos no chat', () => {
  it('régua anuncia a medida no chat ao soltar', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await clicar(botao('Medir distância (R)'))
    await arrastar(0, 0, 48 * 4, 48 * 2)
    expect(ultima().getAttribute('data-evento')).toBe('medida')
    expect(ultima().textContent).toContain('Grolla')
    expect(ultima().textContent).toContain('4 quadros · 6 m')
  })

  it('medida de zero quadro não vai ao chat; anunciar pode ser desligado', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await clicar(botao('Medir distância (R)'))
    await arrastar(10, 10, 15, 12)
    expect(msgs()).toHaveLength(0)
    const anunciar = botao('Anunciar no chat')
    expect(anunciar.getAttribute('aria-pressed')).toBe('true')
    await clicar(anunciar)
    expect(botao('Anunciar no chat').getAttribute('aria-pressed')).toBe('false')
    await arrastar(0, 0, 48 * 3, 0)
    expect(msgs()).toHaveLength(0)
  })

  it('área de efeito anuncia o raio no chat', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await clicar(botao('Efeitos (E)'))
    await arrastar(100, 100, 100 + 48 * 4, 100)
    expect(ultima().getAttribute('data-evento')).toBe('area')
    expect(ultima().textContent).toContain('raio 6 m')
  })
})

describe('Mesa VTT: iniciativa pelo chat', () => {
  it('/init rola, entra no quadro de iniciativa e ordena pelo total', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    expect(quadroIni()).toBeNull()
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.5).mockReturnValueOnce(0.9)
    await enviar('/init +2')
    expect(ultima().textContent).toContain('Iniciativa')
    expect(lugares().map((l) => l.textContent)).toEqual(['13Grolla'])
    await falarComo('Rhea Voss')
    await enviar('/init')
    expect(lugares().map((l) => l.querySelector('b')!.textContent)).toEqual(['Rhea Voss', 'Grolla'])
    expect(within(quadroIni()!).getByText(/Rodada 1/)).toBeTruthy()
    expect(lugares()[0].hasAttribute('data-vez')).toBe(true)
  })

  it('próximo turno passa a vez, anuncia no chat e vira a rodada; encerrar limpa', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.9).mockReturnValueOnce(0.1)
    await enviar('/init')
    await falarComo('Rhea Voss')
    await enviar('/init')
    await clicar(botao('Próximo turno'))
    expect(lugares()[1].hasAttribute('data-vez')).toBe(true)
    expect(ultima().getAttribute('data-evento')).toBe('turno')
    expect(ultima().textContent).toContain('Vez de Rhea Voss')
    await clicar(botao('Próximo turno'))
    expect(lugares()[0].hasAttribute('data-vez')).toBe(true)
    expect(within(quadroIni()!).getByText(/Rodada 2/)).toBeTruthy()
    expect(ultima().textContent).toContain('rodada 2')
    await clicar(botao('Encerrar combate'))
    expect(quadroIni()).toBeNull()
    expect(ultima().textContent).toContain('Combate encerrado')
  })

  it('quadro de iniciativa fica salvo com a campanha', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await enviar('/init +1')
    tela.unmount()
    cleanup()
    tela = await abrir('/jogar/fobos-em-chamas')
    expect(lugares()).toHaveLength(1)
  })

  it('jogador vê o quadro, mas só o Mestre passa o turno', async () => {
    tela = await abrir('/jogar/marte-setor-9')
    await enviar('/init')
    expect(quadroIni()).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Próximo turno' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Encerrar combate' })).toBeNull()
  })

  it('Diário: iniciativa da ficha e "rolar iniciativa do grupo" entram no quadro', async () => {
    store.combatentes.push(rheaNoNivel3())
    tela = await abrir('/jogar/fobos-em-chamas')
    await clicar(screen.getByRole('tab', { name: 'Diário' }))
    await clicar(botao('Rolar iniciativa do grupo'))
    expect(screen.getByRole('tab', { name: 'Chat' }).getAttribute('aria-selected')).toBe('true')
    expect(lugares().map((l) => l.querySelector('b')!.textContent)).toEqual(['Rhea Vance'])
  })
})
