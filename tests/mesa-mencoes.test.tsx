// @vitest-environment happy-dom
// Chat da mesa VTT: @menções destacam a mensagem para quem foi citado; @ na caixa sugere nomes.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react'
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

const caixa = () => screen.getByLabelText('Mensagem') as HTMLTextAreaElement
const msgs = () => [...screen.getByRole('log').querySelectorAll('[data-msg]')] as HTMLElement[]
const escrever = async (texto: string) => {
  await act(async () => fireEvent.change(caixa(), { target: { value: texto, selectionStart: texto.length, selectionEnd: texto.length } }))
}
const tecla = async (key: string) => {
  await act(async () => fireEvent.keyDown(caixa(), { key }))
}
const falarComo = async (nome: string) => {
  await act(async () => fireEvent.change(screen.getByRole('combobox'), { target: { value: nome } }))
}
const sugestoes = () => screen.queryByRole('listbox', { name: 'Sugestões de menção' })

describe('Mesa VTT: menções', () => {
  it('@nome vira destaque na mensagem; a mensagem fica marcada para quem foi citado', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await escrever('@Rhea cuidado com o imp')
    await tecla('Enter')
    const m = msgs()[0]
    expect(m.querySelector('[data-mencao-nome]')!.textContent).toBe('@Rhea')
    expect(m.textContent).toContain('cuidado com o imp')
    // falando como Grolla, a menção não é para mim
    expect(m.hasAttribute('data-mencao')).toBe(false)
    await falarComo('Rhea Voss')
    expect(msgs()[0].hasAttribute('data-mencao')).toBe(true)
  })

  it('@todos marca a mensagem para qualquer um', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await escrever('@todos rolem iniciativa')
    await tecla('Enter')
    expect(msgs()[0].hasAttribute('data-mencao')).toBe(true)
  })

  it('@ desconhecido fica como texto comum', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await escrever('falem com @Kade depois')
    await tecla('Enter')
    expect(msgs()[0].querySelector('[data-mencao-nome]')).toBeNull()
    expect(msgs()[0].textContent).toContain('@Kade')
  })

  it('sussurro também destaca a menção', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await escrever('/w mestre @Rhea está ferida')
    await tecla('Enter')
    expect(msgs()[0].querySelector('[data-mencao-nome]')!.textContent).toBe('@Rhea')
  })

  it('escrever @ abre sugestões; setas escolhem e Enter completa sem enviar', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await escrever('oi @rh')
    const lista = sugestoes()!
    const opcoes = within(lista).getAllByRole('option')
    expect(opcoes.map((o) => o.textContent)).toEqual(['Rhea Voss'])
    expect(opcoes[0].getAttribute('aria-selected')).toBe('true')
    await tecla('Enter')
    expect(caixa().value).toBe('oi @Rhea ')
    expect(sugestoes()).toBeNull()
    expect(msgs()).toHaveLength(0)
  })

  it('↓ desce na lista e Tab completa; Esc fecha', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await escrever('@')
    const nomes = within(sugestoes()!).getAllByRole('option').map((o) => o.textContent)
    expect(nomes).toContain('Grolla')
    expect(nomes.some((n) => n?.startsWith('@todos'))).toBe(true)
    await tecla('ArrowDown')
    const sel = within(sugestoes()!).getAllByRole('option').find((o) => o.getAttribute('aria-selected') === 'true')!
    expect(sel.textContent).toBe(nomes[1])
    await tecla('Tab')
    expect(caixa().value.startsWith('@')).toBe(true)
    expect(caixa().value.endsWith(' ')).toBe(true)
    await escrever('@gr')
    expect(sugestoes()).toBeTruthy()
    await tecla('Escape')
    expect(sugestoes()).toBeNull()
  })

  it('clicar numa sugestão completa a menção', async () => {
    tela = await abrir('/jogar/fobos-em-chamas')
    await escrever('@me')
    await act(async () => fireEvent.mouseDown(within(sugestoes()!).getByRole('option', { name: 'Mestre (MJ)' })))
    expect(caixa().value).toBe('@Mestre ')
  })
})
