// @vitest-environment happy-dom
// Fase 2 do checkup de design: tokens, classes base e fim dos valores soltos nas telas.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import BannerAoVivo from '@/components/BannerAoVivo'

afterEach(() => cleanup())

const raiz = join(__dirname, '..', 'src')
const css = readFileSync(join(raiz, 'styles', 'app.css'), 'utf8')
/** telas e componentes React (fora os artboards, que são cópia fixa do design) */
const fontes = ['telas', 'components'].flatMap((d) =>
  readdirSync(join(raiz, d)).filter((f) => f.endsWith('.tsx')).map((f) => ({ nome: `${d}/${f}`, linhas: readFileSync(join(raiz, d, f), 'utf8').split('\n') })),
)
const linhasCom = (re: RegExp, ignorar?: (l: string) => boolean) =>
  fontes.flatMap((f) => f.linhas.map((l, i) => ({ onde: `${f.nome}:${i + 1}`, l })).filter((x) => re.test(x.l) && !ignorar?.(x.l))).map((x) => x.onde)

describe('design system · tokens', () => {
  it('tokens de cor novos e color-scheme dark no :root', () => {
    for (const t of ['--osso-2:', '--poco-2:', '--ouro-hi:']) expect(css).toContain(t)
    expect(css).toMatch(/:root\s*{[^}]*color-scheme:\s*dark/)
  })

  it('escala de espaçamento --s-1..--s-8 e de texto --t-xs..--t-3xl', () => {
    for (let i = 1; i <= 8; i++) expect(css).toContain(`--s-${i}:`)
    for (const t of ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl']) expect(css).toContain(`--t-${t}:`)
    expect(css).toMatch(/--t-xs:\s*14px/)
  })
})

describe('design system · texto mínimo de 14px', () => {
  it('nenhuma tela usa fontSize menor que 14', () => {
    expect(linhasCom(/fontSize:\s*['"]?(?:[0-9]|1[0-3])(?:px)?['"]?\s*[,}]/)).toEqual([])
  })

  it('.mk não fica abaixo de 14px', () => {
    expect(css).toMatch(/\.mk\s*{[^}]*font-size:\s*max\(\s*\.8em,\s*14px\)/)
  })
})

describe('design system · classes base', () => {
  it('.seg, .caixa e a escala de títulos existem', () => {
    for (const c of ['.seg', '.caixa', '.dsp-hero', '.dsp-sub', '.banner-vivo']) expect(css).toContain(c)
  })

  it('seletores segmentados usam .seg, sem estilo próprio', () => {
    expect(linhasCom(/rgba\(179,\s*32,\s*27,\s*\.3\)/)).toEqual([])
    expect(linhasCom(/className="seg/).length).toBeGreaterThanOrEqual(7)
  })

  it('h1 de exibição usa uma das classes da escala (Raça é a exceção pelo tamanho do nome)', () => {
    const soltos = linhasCom(/<h1 className=[^>]*["']dsp[\s"']/, (l) => /dsp-(fluid|hero|sub)/.test(l) || /r\.nome/.test(l))
    expect(soltos).toEqual([])
  })
})

describe('design system · cores pelas variáveis', () => {
  const HEX = /#(E8DCC8|E25822|B3201B|A89D92|C9962A|2A2523|0E0C0B|FF6A5C|8B0F0C|D9CDB8|E6DAC6|E2D6C2|0C0A09|EBC25E)\b/i
  it('estilos não repetem o hex de um token (atributos de SVG e o tema Pergaminho ficam de fora)', () => {
    const ignorar = (l: string) => {
      const semAtributos = l.replace(/\b(stroke|fill)="#[0-9a-f]{6}"/gi, '')
      return !HEX.test(semAtributos) || /perg \?/.test(l)
    }
    expect(linhasCom(HEX, ignorar)).toEqual([])
  })
})

describe('design system · BannerAoVivo', () => {
  it('mostra o selo "Ao vivo", o conteúdo e a ação', () => {
    render(<BannerAoVivo acao={<a href="/cronica">Acompanhar</a>}><span>Rhea abriu a porta</span></BannerAoVivo>)
    expect(screen.getByText('Ao vivo · Transmissão ativa').className).toContain('live')
    expect(screen.getByText('Rhea abriu a porta')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Acompanhar' })).toBeTruthy()
  })
})
