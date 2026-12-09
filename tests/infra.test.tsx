// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { useSnapshot } from 'valtio'
import { DCLogic, useArtboard } from '@/lib/dc'
import { useIsMobile } from '@/lib/viewport'
import { avisar, avisos, resetar, store } from '@/store'

afterEach(() => cleanup())

/** matchMedia controlável: o happy-dom não muda a largura sozinho. */
function simularLargura(celular: boolean) {
  const ouvintes = new Set<(e: { matches: boolean }) => void>()
  const mql = {
    matches: celular,
    addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => ouvintes.add(fn),
    removeEventListener: (_: string, fn: (e: { matches: boolean }) => void) => ouvintes.delete(fn),
  }
  vi.stubGlobal('matchMedia', vi.fn(() => mql))
  return (novo: boolean) => {
    mql.matches = novo
    ouvintes.forEach((fn) => fn({ matches: novo }))
  }
}

describe('infra React · useIsMobile', () => {
  function Sonda() {
    return <span>{useIsMobile() ? 'celular' : 'desktop'}</span>
  }

  it('segue o (max-width: 767px) e reage à troca de largura', () => {
    const mudar = simularLargura(false)
    render(<Sonda />)
    expect(screen.getByText('desktop')).toBeTruthy()
    act(() => mudar(true))
    expect(screen.getByText('celular')).toBeTruthy()
    vi.unstubAllGlobals()
  })
})

describe('infra React · ponte dos artboards (useArtboard)', () => {
  class Contador extends DCLogic {
    constructor(props: Record<string, any>) {
      super(props)
      this.state = { n: props.inicio ?? 0 }
    }
    renderVals() {
      return { n: this.state.n, mais: () => this.setState({ n: this.state.n + 1 }) }
    }
  }
  function Tela() {
    const v = useArtboard(Contador, { inicio: 2 })
    return <button onClick={v.mais}>valor {v.n}</button>
  }

  it('setState atualiza o que a tela lê, com os defaults como props', () => {
    render(<Tela />)
    const b = screen.getByRole('button')
    expect(b.textContent).toBe('valor 2')
    act(() => b.click())
    act(() => b.click())
    expect(b.textContent).toBe('valor 4')
  })
})

describe('infra React · store Valtio', () => {
  function Titulo() {
    const s = useSnapshot(store)
    return <h1>{s.campanha.titulo || 'sem título'}</h1>
  }

  it('a tela relê quando alguém muta o store direto', async () => {
    resetar()
    render(<Titulo />)
    expect(screen.getByRole('heading').textContent).toBe('sem título')
    await act(async () => {
      store.campanha.titulo = 'Portões de Tycho'
    })
    expect(screen.getByRole('heading').textContent).toBe('Portões de Tycho')
  })

  it('avisos somem sozinhos em 4,2 s', () => {
    vi.useFakeTimers()
    avisos.splice(0)
    avisar('Ficha salva.')
    expect(avisos.map((a) => a.texto)).toEqual(['Ficha salva.'])
    vi.advanceTimersByTime(4200)
    expect(avisos).toHaveLength(0)
    vi.useRealTimers()
  })
})
