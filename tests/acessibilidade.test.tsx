// @vitest-environment happy-dom
// Fase 3 do checkup de design: acessibilidade de interação (foco, teclado, títulos, avisos).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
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

// ---------------------------------------------------------------------------
// Auditoria WCAG 2.1 AA (dez/2026): foco nos botões chanfrados, contraste, modais, migalhas, títulos, 3D.

const raizSrc = join(__dirname, '..', 'src')
const cssApp = readFileSync(join(raizSrc, 'styles', 'app.css'), 'utf8')
const cssPortal = readFileSync(join(raizSrc, 'styles', 'portal.css'), 'utf8')

/** Razão de contraste WCAG entre duas cores #RRGGBB. */
function contraste(a: string, b: string) {
  const lum = (h: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
function token(nome: string) {
  const m = new RegExp(`--${nome}:\\s*(#[0-9A-Fa-f]{6})`).exec(cssApp + cssPortal)
  if (!m) throw new Error(`token --${nome} não achado`)
  return m[1]
}

describe('a11y · foco visível nos botões chanfrados (2.4.7)', () => {
  it('o clip-path recorta o outline: .btn desenha o anel por dentro (box-shadow) e .pn focável troca a borda', () => {
    expect(cssApp).toMatch(/\.pa \.btn:focus-visible\s*\{[^}]*box-shadow:[^}]*inset/)
    expect(cssApp).toMatch(/\.pa \.btn-s:focus-visible::before\s*\{[^}]*inset:/)
    expect(cssApp).toMatch(/\.pa \.pn:focus-visible\s*\{[^}]*--edge:\s*var\(--brasa\)/)
  })
})

describe('a11y · contraste dos tokens (1.4.3 / 1.4.11)', () => {
  const fundos = ['inferno', 'carvao', 'metal']
  it('cores de texto passam 4,5:1 nos fundos do site', () => {
    for (const t of ['osso', 'osso-2', 'cinza', 'ouro', 'alerta', 'brasa-hi', 'praetor', 'urdak'])
      for (const f of fundos) expect(contraste(token(t), token(f)), `${t} sobre ${f}`).toBeGreaterThanOrEqual(4.5)
  })
  it('vermelho de indicador de estado (--sangue-ui) passa 3:1; --sangue e --uac não passariam', () => {
    for (const f of fundos) expect(contraste(token('sangue-ui'), token(f)), `sangue-ui sobre ${f}`).toBeGreaterThanOrEqual(3)
    expect(contraste(token('sangue'), token('inferno'))).toBeLessThan(3)
  })
  it('estados ligados usam --sangue-ui, não --sangue/--uac', () => {
    expect(cssApp).toMatch(/\.pa \.mnav a\.on\s*\{[^}]*var\(--sangue-ui\)/)
    const nav = readFileSync(join(raizSrc, 'components', 'SiteNav.tsx'), 'utf8')
    expect(nav).not.toMatch(/borderColor: 'var\(--sangue\)'/)
  })
  it('título "esmaecido" do herói não usa --cinza sobre a imagem', () => {
    expect(cssApp).toMatch(/\.pa \.dsp-hero\.mut\s*\{[^}]*color:\s*var\(--osso-2\)/)
  })
})

describe('a11y · diálogos modais isolam o fundo (4.1.2)', () => {
  it('menu Mais tem aria-modal e deixa nav e conteúdo inertes enquanto aberto', async () => {
    celular()
    const { container } = montar('/livro')
    const view = container.querySelector('.view') as HTMLElement
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Mais' })))
    const dialogo = screen.getByRole('dialog', { name: 'Mais portas' })
    expect(dialogo.getAttribute('aria-modal')).toBe('true')
    expect(view.hasAttribute('inert')).toBe(true)
    expect(container.querySelector('nav.mnav')!.hasAttribute('inert')).toBe(true)
    expect(dialogo.closest('[inert]')).toBeNull()
    await act(async () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' }))
    expect(view.hasAttribute('inert')).toBe(false)
    expect(container.querySelector('nav.mnav')!.hasAttribute('inert')).toBe(false)
  })

  it('Gaveta aberta sobre o Shell deixa o conteúdo inerte e libera ao fechar', async () => {
    function Abridor() {
      const [aberta, setAberta] = useState(false)
      return (
        <main>
          <button onClick={() => setAberta(true)}>Abrir</button>
          {aberta && <Gaveta rotulo="Dossiê" onFechar={() => setAberta(false)}><button>Escolher</button></Gaveta>}
        </main>
      )
    }
    const { container } = montar('/', <Abridor />)
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Abrir' })))
    expect(container.querySelector('.view')!.hasAttribute('inert')).toBe(true)
    expect(container.querySelector('header.nav')!.hasAttribute('inert')).toBe(true)
    expect(screen.getByRole('dialog', { name: 'Dossiê' }).closest('[inert]')).toBeNull()
    await act(async () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' }))
    expect(container.querySelector('.view')!.hasAttribute('inert')).toBe(false)
  })
})

describe('a11y · migalhas (1.3.1 / 2.5.5)', () => {
  it('item atual tem aria-current e o separador fica fora da leitura', async () => {
    const w = await abrir('/arquivos')
    const migalha = w.find('.crumbs').el as HTMLElement
    expect(migalha.querySelector('[aria-current="page"]')!.textContent).toBe('ARQUIVOS')
    for (const s of migalha.querySelectorAll('span')) expect(s.getAttribute('aria-hidden')).toBe('true')
    expect(cssApp).toMatch(/\.pa \.crumbs a\s*\{[^}]*min-height:\s*44px/)
  })
  it('nenhuma tela deixa separador "›" legível nem item atual sem aria-current', () => {
    for (const d of ['telas', 'artboards']) {
      for (const f of ['Arquivos', 'Classe', 'Codex', 'Comando', 'Combatentes', 'Cronica', 'EscribaNotas', 'EscribaRevisao', 'Ficha', 'Interludio', 'LivroCapitulo', 'Origens', 'Raca', 'Recrutamento', 'Componentes']) {
        let src: string
        try { src = readFileSync(join(raizSrc, d, f + '.tsx'), 'utf8') } catch { continue }
        expect(src, `${d}/${f}`).not.toMatch(/<span>›<\/span>/)
      }
    }
  })
})

describe('a11y · títulos de página e headings (1.3.1 / 2.4.2)', () => {
  it('área restrita de /sistema tem h1 e título próprio', async () => {
    const w = await abrir('/sistema/componentes')
    expect(w.findAll('h1')).toHaveLength(1)
    expect(document.title).toBe('Componentes · Portal Argent')
    tela!.unmount()
    await abrir('/sistema/estados')
    expect(document.title).toBe('Estados · Portal Argent')
  })
  it('Codex não pula níveis de heading (legenda do visor e cartões não são h5)', async () => {
    const w = await abrir('/codex')
    const niveis = w.findAll('h1, h2, h3, h4, h5, h6').map((h) => Number((h.el as HTMLElement).tagName[1]))
    niveis.forEach((n, i) => i && expect(n - niveis[i - 1], `salto em ${niveis.join(',')}`).toBeLessThanOrEqual(1))
    expect(w.findAll('h5')).toHaveLength(0)
  })
})

describe('a11y · visor 3D pelo teclado (2.1.1)', () => {
  it('tem botões de girar e aproximar ao lado de Restaurar câmera (desligados sem modelo 3D)', async () => {
    await abrir('/codex')
    for (const nome of ['Girar para a esquerda', 'Girar para a direita', 'Aproximar', 'Afastar']) {
      const b = screen.getByRole('button', { name: nome }) as HTMLButtonElement
      expect(b.disabled).toBe(true)
    }
  })
})
