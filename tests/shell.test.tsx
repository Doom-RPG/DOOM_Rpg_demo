// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import Shell from '@/components/Shell'
import { avisar, avisos, resetar, store } from '@/store'
import { nav } from './util/navegacao'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))

function montar(caminho = '/', conteudo = <main>tela</main>) {
  nav.caminho = caminho
  nav.historico = [caminho]
  return render(<Shell>{conteudo}</Shell>)
}

beforeEach(() => {
  resetar()
  avisos.splice(0)
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('shell · moldura do app', () => {
  it('raiz .pa.app com a nav do desktop, o conteúdo em .view e as portas do site', () => {
    const { container } = montar()
    const raiz = container.querySelector('.pa.app')!
    expect(raiz).toBeTruthy()
    expect(raiz.querySelector('header.nav')).toBeTruthy()
    expect(raiz.querySelector('.view')!.textContent).toBe('tela')
    const portas = [...raiz.querySelectorAll('.navl a')].map((a) => a.textContent)
    expect(portas).toEqual(['Recrutamento', 'Livro', 'Crônica', 'Arquivos', 'Codex', 'Meus Combatentes'])
  })

  it('Comando só aparece para o mestre; trocar o perfil avisa', async () => {
    montar()
    expect(screen.queryByText('Comando')).toBeNull()
    await act(async () => fireEvent.click(screen.getByLabelText('Entrar como Mestre')))
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Entrar' })))
    expect(store.papel).toBe('mestre')
    expect(screen.getByText('Comando')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('Acesso de comando liberado.')
  })

  it('a porta da rota atual fica marcada como ativa', () => {
    const { container } = montar('/codex')
    const ativa = [...container.querySelectorAll('.navl a.router-link-active')].map((a) => a.textContent)
    expect(ativa).toEqual(['Codex'])
  })

  it('a Jornada (rota bare) não tem nav', () => {
    const { container } = montar('/recrutamento/jornada')
    expect(container.querySelector('header.nav')).toBeNull()
    expect(container.querySelector('.mnav')).toBeNull()
  })

  it('busca global: Enter vai para /arquivos?q=…, e "/" foca o campo', async () => {
    montar()
    const campo = screen.getByLabelText('Busca global') as HTMLInputElement
    fireEvent.keyDown(window, { key: '/' })
    expect(document.activeElement).toBe(campo)
    fireEvent.change(campo, { target: { value: ' imp ' } })
    fireEvent.keyDown(campo, { key: 'Enter' })
    expect(nav.caminho).toBe('/arquivos')
    expect(nav.busca).toBe('q=imp')
  })

  it('links <a href> internos navegam pelo roteador; /img, _blank, download e "#" não', () => {
    montar(
      '/',
      <main>
        <a href="/livro">interno</a>
        <a href="/img/x.jpg">imagem</a>
        <a href="/cronica" target="_blank">nova aba</a>
        <a href="/x.json" download>baixar</a>
        <a href="#">nada</a>
      </main>,
    )
    fireEvent.click(screen.getByText('imagem'))
    fireEvent.click(screen.getByText('nova aba'))
    fireEvent.click(screen.getByText('baixar'))
    fireEvent.click(screen.getByText('nada'))
    expect(nav.caminho).toBe('/')
    fireEvent.click(screen.getByText('interno'))
    expect(nav.caminho).toBe('/livro')
  })

  it('avisos: status para sucesso, alert para erro, somem em 4,2 s', async () => {
    vi.useFakeTimers()
    montar()
    await act(async () => {
      avisar('Ficha salva.')
      avisar('Falhou.', true)
    })
    expect(screen.getByRole('status').textContent).toContain('Ficha salva.')
    expect(screen.getByRole('alert').textContent).toContain('Falhou.')
    await act(async () => vi.advanceTimersByTime(4200))
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('volta ao topo a cada rota, mesmo com window.scrollTo devolvendo Promise (Chrome atual)', async () => {
    // regressão: um efeito que devolvia o retorno de scrollTo quebrava o React na troca de rota
    const rolar = vi.fn(() => Promise.resolve())
    vi.stubGlobal('scrollTo', rolar)
    window.scrollTo = rolar as unknown as typeof window.scrollTo
    const tela = montar('/')
    await act(async () => {
      nav.caminho = '/livro'
    })
    expect(rolar).toHaveBeenCalledTimes(2)
    expect(() => tela.unmount()).not.toThrow()
    vi.unstubAllGlobals()
  })
})

describe('shell · celular', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener() {}, removeEventListener() {} })))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('menu inferior com Recrutar, Livro, Crônica, Codex e Mais; is-m na raiz', async () => {
    const { container } = montar('/livro')
    expect(container.querySelector('.pa.app.is-m')).toBeTruthy()
    expect(container.querySelector('header.nav')).toBeNull()
    const itens = [...container.querySelectorAll('.mnav a, .mnav button')].map((a) => a.textContent)
    expect(itens).toEqual(['Recrutar', 'Livro', 'Crônica', 'Codex', 'Mais'])
    expect(container.querySelector('.mnav a.on')!.textContent).toBe('Livro')
    await act(async () => fireEvent.click(screen.getByText('Mais')))
    expect(screen.getByRole('dialog', { name: 'Mais portas' })).toBeTruthy()
    await act(async () => fireEvent.click(screen.getByText('Meus Combatentes')))
    expect(nav.caminho).toBe('/combatentes')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
