// @vitest-environment happy-dom
// Fase 3 do checkup de design: acessibilidade de interação (foco, teclado, títulos, avisos).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { abrir as abrirApp, type Tela } from './util/abrir'
import { nav } from './util/navegacao'
import { rheaNoNivel3 } from './helpers'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))
import Gaveta from '@/components/Gaveta'
import Shell from '@/components/Shell'
import { novoPersonagem } from '@/rules/motor'
import { avisar, avisos, resetar, salvarCombatente, store } from '@/store'

let tela: Tela | null = null
async function abrir(caminho: string) {
  tela = await abrirApp(caminho)
  return tela
}
function montar(caminho = '/', conteudo = <main>tela</main>) {
  nav.caminho = caminho
  nav.historico = [caminho]
  return render(<Shell>{conteudo}</Shell>)
}
function celular() {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener() {}, removeEventListener() {} })))
}

beforeEach(() => {
  resetar()
  avisos.splice(0)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  tela?.unmount()
  tela = null
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('a11y · foco preso na Gaveta', () => {
  function Abridor() {
    const [aberta, setAberta] = useState(false)
    return (
      <>
        <button onClick={() => setAberta(true)}>Abrir dossiê</button>
        {aberta && <Gaveta rotulo="Dossiê" onFechar={() => setAberta(false)}><button>Escolher</button></Gaveta>}
      </>
    )
  }

  it('foco entra, Tab circula dentro, Esc fecha e o foco volta ao gatilho', async () => {
    render(<Abridor />)
    const gatilho = screen.getByRole('button', { name: 'Abrir dossiê' })
    gatilho.focus()
    await act(async () => fireEvent.click(gatilho))
    const dialogo = screen.getByRole('dialog', { name: 'Dossiê' })
    expect(dialogo.contains(document.activeElement)).toBe(true)
    // Tab no último volta ao primeiro; Shift+Tab no primeiro vai ao último
    const ultimo = screen.getByRole('button', { name: 'Escolher' })
    ultimo.focus()
    fireEvent.keyDown(ultimo, { key: 'Tab' })
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fechar (Esc)' }))
    fireEvent.keyDown(document.activeElement!, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(ultimo)
    await act(async () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(gatilho)
  })
})

describe('a11y · menu Mais no celular', () => {
  it('é um botão com aria-expanded; Esc fecha e devolve o foco; tem a busca', async () => {
    celular()
    montar('/livro')
    const mais = screen.getByRole('button', { name: 'Mais' })
    expect(mais.getAttribute('aria-expanded')).toBe('false')
    mais.focus()
    await act(async () => fireEvent.click(mais))
    expect(mais.getAttribute('aria-expanded')).toBe('true')
    const dialogo = screen.getByRole('dialog', { name: 'Mais portas' })
    expect(dialogo.contains(document.activeElement)).toBe(true)
    const busca = screen.getByRole('searchbox', { name: 'Busca global' })
    await act(async () => {
      fireEvent.change(busca, { target: { value: 'escopeta' } })
      fireEvent.keyDown(busca, { key: 'Enter' })
    })
    expect(nav.caminho).toBe('/arquivos')
    expect(nav.busca).toBe('q=escopeta')
    nav.caminho = '/livro'
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Mais' })))
    await act(async () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Mais' }))
  })
})

describe('a11y · pular e foco na troca de rota', () => {
  it('link "Pular para o conteúdo" leva ao #conteudo focável', () => {
    const { container } = montar('/')
    const pular = screen.getByRole('link', { name: 'Pular para o conteúdo' })
    expect(pular.getAttribute('href')).toBe('#conteudo')
    const alvo = container.querySelector('#conteudo') as HTMLElement
    expect(alvo.getAttribute('tabindex')).toBe('-1')
    fireEvent.click(pular)
    expect(document.activeElement).toBe(alvo)
  })

  it('troca de rota move o foco ao conteúdo (a primeira carga não)', async () => {
    const { container } = montar('/')
    expect(document.activeElement).toBe(document.body)
    await act(async () => {
      nav.caminho = '/livro'
    })
    expect(document.activeElement).toBe(container.querySelector('#conteudo'))
  })
})

describe('a11y · Jornada', () => {
  it('passos anteriores são botões no teclado, com "Passo N de M"', async () => {
    const p = novoPersonagem('Teste', 1)
    p.raca = 'humano' as never
    p.classe = 'fuzileiro' as never
    p.estilo = 'defesa' as never
    p.passo = 3
    store.rascunho = p
    const w = await abrir('/recrutamento/jornada')
    const botoes = w.findAll('.ammo button')
    expect(botoes).toHaveLength(2)
    expect(botoes[0].attributes('aria-label')).toMatch(/^Voltar ao passo 1 de \d+: /)
    await botoes[0].trigger('click')
    expect(store.rascunho!.passo).toBe(1)
  })

  it('nome vazio no Juramento: aria-invalid e a mensagem ligada por aria-describedby', async () => {
    const p = novoPersonagem('', 1)
    p.raca = 'humano' as never
    p.classe = 'fuzileiro' as never
    p.estilo = 'defesa' as never
    p.passo = 8
    store.rascunho = p
    const w = await abrir('/recrutamento/jornada')
    const campo = w.find('#jn')
    expect(campo.attributes('aria-invalid')).toBe('true')
    const id = campo.attributes('aria-describedby')!
    expect(document.getElementById(id)!.textContent).toContain('Até os condenados têm nome.')
    await campo.setValue('Vera')
    expect(w.find('#jn').attributes('aria-invalid')).toBeUndefined()
  })
})

describe('a11y · títulos e headings', () => {
  it('cada rota tem o próprio título de página', async () => {
    await abrir('/codex')
    expect(document.title).toBe('Codex · Portal Argent')
    tela!.unmount()
    const p = rheaNoNivel3()
    salvarCombatente(p)
    await abrir('/combatentes/' + p.id)
    expect(document.title).toBe(`${p.nome} · Ficha · Portal Argent`)
  })

  it('seções da Ficha são h2; Arquivos não pula de h2 para h5', async () => {
    const p = rheaNoNivel3()
    salvarCombatente(p)
    const w = await abrir('/combatentes/' + p.id)
    const h2 = w.findAll('h2').map((h) => h.text())
    for (const s of ['Histórico', 'Ataques', 'Registro', 'Status em jogo', 'Munição']) expect(h2.some((t) => t.includes(s))).toBe(true)
    tela!.unmount()
    const a = await abrir('/arquivos')
    expect(a.findAll('h5')).toHaveLength(0)
    expect(a.findAll('h3').length).toBeGreaterThan(0)
  })
})

describe('a11y · avisos', () => {
  it('sem aria-live duplicado; botão de fechar; texto longo fica mais tempo; hover pausa', async () => {
    vi.useFakeTimers()
    const { container } = montar()
    expect(container.querySelector('.toasts')!.hasAttribute('aria-live')).toBe(false)
    await act(async () => avisar('Ficha salva.'))
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Fechar aviso' })))
    expect(screen.queryByRole('status')).toBeNull()

    const longo = 'Troca de raça: perícias, idiomas e linhagem que dependiam da escolha anterior foram desfeitas.'
    await act(async () => avisar(longo))
    await act(async () => vi.advanceTimersByTime(4200))
    expect(screen.getByRole('status').textContent).toContain('Troca de raça')
    await act(async () => fireEvent.mouseEnter(screen.getByRole('status')))
    await act(async () => vi.advanceTimersByTime(20000))
    expect(screen.getByRole('status')).toBeTruthy()
    await act(async () => fireEvent.mouseLeave(screen.getByRole('status')))
    await act(async () => vi.advanceTimersByTime(longo.length * 60))
    expect(screen.queryByRole('status')).toBeNull()
  })
})
