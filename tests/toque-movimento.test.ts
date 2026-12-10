// Fase 4 do checkup de design: alvos de toque, contraste e movimento reduzido.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { movimentoReduzido } from '@/lib/movimento'

const raiz = join(__dirname, '..', 'src')
const css = readFileSync(join(raiz, 'styles', 'app.css'), 'utf8')
/** corpo da última regra cujo seletor contém o texto pedido */
function regra(seletor: string) {
  const blocos = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].split(',').some((s) => s.trim().endsWith(seletor)))
  expect(blocos.length, `regra para ${seletor}`).toBeGreaterThan(0)
  return blocos.at(-1)![2]
}
const prop = (corpo: string, nome: string) => corpo.match(new RegExp(`(?:^|;|\\s)${nome}\\s*:\\s*([^;]+)`))?.[1].trim()

/** contraste WCAG entre duas cores #RRGGBB */
function contraste(a: string, b: string) {
  const lum = (h: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
const TOKENS: Record<string, string> = { 'var(--cinza)': '#A89D92', 'var(--osso)': '#E8DCC8', 'var(--aco)': '#3A3431' }
const cor = (v?: string) => (v && TOKENS[v]) ?? v ?? ''

afterEach(() => vi.unstubAllGlobals())

describe('toque · 44px', () => {
  it('.btn-sm tem 44px de altura mínima', () => {
    expect(prop(regra('.btn-sm'), 'min-height')).toBe('44px')
  })
  it('chip clicável (button.chip) tem 44px de altura mínima', () => {
    expect(prop(regra('button.chip'), 'min-height')).toBe('44px')
  })
  it('hotspot do 3D (.hs) tem área de toque de 44px', () => {
    const r = regra('.hs')
    expect(prop(r, 'width')).toBe('44px')
    expect(prop(r, 'height')).toBe('44px')
  })
})

describe('contraste · texto ≥ 4,5:1', () => {
  it('dado descartado (sobre #141110)', () => {
    expect(contraste(cor(prop(regra('.dado.descartado'), 'color')), '#141110')).toBeGreaterThanOrEqual(4.5)
  })
  it('botão desativado (sobre --aco)', () => {
    const r = regra('.btn:disabled')
    expect(contraste(cor(prop(r, 'color')), cor(prop(r, 'background')))).toBeGreaterThanOrEqual(4.5)
  })
  it('valor já usado (.val.used, sobre #141110)', () => {
    expect(contraste(cor(prop(regra('.val.used'), 'color')), '#141110')).toBeGreaterThanOrEqual(4.5)
  })
})

describe('movimento reduzido', () => {
  it('movimentoReduzido() segue o prefers-reduced-motion', () => {
    vi.stubGlobal('matchMedia', vi.fn((q: string) => ({ matches: q.includes('reduce') })))
    expect(movimentoReduzido()).toBe(true)
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })))
    expect(movimentoReduzido()).toBe(false)
  })

  it('Visor3D começa sem giro automático quando o sistema pede menos movimento', () => {
    const visor = readFileSync(join(raiz, 'components', 'Visor3D.tsx'), 'utf8')
    expect(visor).toMatch(/useState\(\(\) => !movimentoReduzido\(\)\)/)
  })

  it('carimbo, avisos e cartão flutuante (fora do .pa) param de animar', () => {
    const bloco = css.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/)?.[1] ?? ''
    for (const s of ['.carimbo', '.toast', '.rc.flutuante']) expect(bloco).toContain(s)
    expect(bloco).toMatch(/animation:\s*none/)
  })

  it('passo atual da Jornada pisca 3 vezes, não para sempre', () => {
    expect(prop(regra('.ammo .cur .sh'), 'animation-iteration-count')).toBe('3')
  })
})
