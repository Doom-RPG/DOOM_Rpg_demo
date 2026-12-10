// @vitest-environment happy-dom
// Fase 6 do checkup de design: responsividade (grades fluidas, dvh, altura das barras, faixa tablet).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { abrir as abrirApp, type Tela } from './util/abrir'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))
import { useIsCompacto } from '@/lib/viewport'
import { novoPersonagem } from '@/rules/motor'
import { avisos, resetar, store } from '@/store'

let tela: Tela | null = null
const raiz = join(__dirname, '..', 'src')
const fonte = (f: string) => readFileSync(join(raiz, f), 'utf8')
const css = fonte('styles/app.css').replace(/\/\*[\s\S]*?\*\//g, '')
const regra = (seletor: string) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].split(',').some((s) => s.trim() === seletor)).map((m) => m[2]).join(';')

/** largura simulada: responde a cada media query pela largura pedida */
function largura(px: number) {
  vi.stubGlobal('matchMedia', vi.fn((q: string) => {
    const max = Number(q.match(/max-width:\s*(\d+)px/)?.[1] ?? Infinity)
    return { matches: px <= max, addEventListener() {}, removeEventListener() {} }
  }))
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
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('responsivo · grades fluidas', () => {
  it('Codex, Crônica e Comando sem colunas fixas que estouram no celular', () => {
    expect(fonte('telas/Codex.tsx')).not.toContain('repeat(2, minmax(0, 1fr))')
    expect(fonte('telas/Cronica.tsx')).not.toContain('1fr 110px')
    expect(fonte('telas/Comando.tsx')).not.toContain('52px 1fr auto auto')
  })

  it('Ficha mantém os atributos em 3 × 2 (briefing: HUD com atributos em grade 3 × 2)', () => {
    expect(fonte('telas/Ficha.tsx')).toContain('repeat(3, minmax(0, 1fr))')
  })
})

describe('responsivo · altura da janela', () => {
  it('todo 100vh tem o par 100dvh (barra do navegador no celular)', () => {
    const blocos = [...css.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]).filter((b) => b.includes('100vh'))
    expect(blocos.length).toBeGreaterThan(0)
    for (const b of blocos) expect(b).toContain('100dvh')
  })

  it('altura das barras numa variável: 68px no desktop, 74px no celular', () => {
    expect(regra('.pa.app')).toMatch(/--barra:\s*68px/)
    expect(regra('.pa.app.is-m')).toMatch(/--barra:\s*74px/)
    expect(regra('.pa.app.is-m')).toMatch(/padding-bottom:\s*var\(--barra\)/)
    expect(regra('.pa.pg')).toMatch(/calc\(100dvh - var\(--barra/)
    expect(regra('.pa .mnav-mais')).toMatch(/bottom:\s*var\(--barra\)/)
    expect(css).not.toMatch(/calc\(100vh - (68|74)px\)/)
  })
})

describe('responsivo · faixa tablet (768–1279 px)', () => {
  function Sonda() {
    return <span>{useIsCompacto() ? 'compacto' : 'largo'}</span>
  }

  it('useIsCompacto segue (max-width: 1279px)', () => {
    largura(1024)
    render(<Sonda />)
    expect(screen.getByText('compacto')).toBeTruthy()
    cleanup()
    largura(1440)
    render(<Sonda />)
    expect(screen.getByText('largo')).toBeTruthy()
  })

  async function jornadaEm(px: number) {
    largura(px)
    const p = novoPersonagem('Vera', 1)
    p.raca = 'humano' as never
    p.passo = 2
    store.rascunho = p
    await act(async () => {
      tela = await abrirApp('/recrutamento/jornada')
    })
    return tela!
  }

  it('no tablet o HUD da Jornada vira a barra inferior (gaveta), não a coluna lateral', async () => {
    const w = await jornadaEm(1024)
    expect(w.find('button[aria-label="HUD do combatente"]').exists()).toBe(true)
  })

  it('no desktop largo o HUD continua na coluna lateral', async () => {
    const w = await jornadaEm(1440)
    expect(w.find('button[aria-label="HUD do combatente"]').exists()).toBe(false)
  })
})
