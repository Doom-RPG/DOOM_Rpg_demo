// @vitest-environment happy-dom
// Fase 1 do checkup de design: estados obrigatórios (carregando, erro, não encontrado, selado).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { abrir as abrirApp, type Tela } from './util/abrir'
import type { DOMWrapper } from './util/dom'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))
import { resetar } from '@/store'
import { criarAto, criarCapitulo, editarCapitulo, rotaCapitulo } from '@/lib/livro'
import Carregando from '@/components/Carregando'
import ErroApp from '@/app/error'

let tela: Tela | null = null
async function abrir(caminho: string) {
  tela = await abrirApp(caminho)
  return tela
}
const texto = (w: DOMWrapper) => w.text().replace(/\s+/g, ' ')

beforeEach(() => {
  resetar()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  tela?.unmount()
  tela = null
  vi.restoreAllMocks()
})

describe('estados · carregando', () => {
  it('mostra "Abrindo o slipgate…" com role status enquanto o app não monta', () => {
    render(<Carregando />)
    const st = screen.getByRole('status')
    expect(st.textContent).toContain('Abrindo o slipgate…')
    expect(st.querySelector('.loader')).toBeTruthy()
  })
})

describe('estados · erro', () => {
  it('mostra o erro na voz do terminal e tenta de novo', () => {
    const reset = vi.fn()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<ErroApp error={new Error('falhou')} reset={reset} />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Configuração instável')
    fireEvent.click(screen.getByRole('button', { name: /tentar de novo/i }))
    expect(reset).toHaveBeenCalledOnce()
    expect(screen.getByRole('link', { name: /terminal/i }).getAttribute('href')).toBe('/')
  })
})

describe('estados · capítulo do Livro', () => {
  it('capítulo que não existe cai no 404, não em "Selado"', async () => {
    const w = await abrir('/livro/ix/99')
    expect(texto(w)).toContain('Você se perdeu no Inferno')
    expect(texto(w)).not.toContain('Selado')
  })

  it('capítulo selado tem h1 "Selado"', async () => {
    const c = criarCapitulo(criarAto().id)
    editarCapitulo(c.id, { titulo: 'Segredo', texto: 'Não leia.' })
    const w = await abrir(rotaCapitulo(c))
    expect(w.find('h1').text()).toContain('Selado')
  })
})
