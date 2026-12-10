// @vitest-environment happy-dom
// Fase 5 do checkup de design: confirmação temática, uma brasa por tela, troca de perfil e /sistema restrito.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { abrir as abrirApp, type Tela } from './util/abrir'
import { nav } from './util/navegacao'
import { rheaNoNivel3 } from './helpers'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))
import Shell from '@/components/Shell'
import { confirmar } from '@/lib/confirmar'
import { novoPersonagem } from '@/rules/motor'
import { avisos, resetar, salvarCombatente, store } from '@/store'

let tela: Tela | null = null
async function abrir(caminho: string) {
  tela = await abrirApp(caminho)
  return tela
}
const raiz = join(__dirname, '..', 'src')
const fonte = (f: string) => readFileSync(join(raiz, f), 'utf8')
const dialogo = () => screen.queryByRole('alertdialog')
async function responder(rotulo: string) {
  await act(async () => fireEvent.click(screen.getByRole('button', { name: rotulo })))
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
  vi.restoreAllMocks()
})

describe('fluxo · Confirmar', () => {
  function montar() {
    nav.caminho = '/'
    nav.historico = ['/']
    return render(<Shell><main>tela</main></Shell>)
  }

  it('abre um alertdialog com título, texto e as duas saídas; foco começa em Cancelar', async () => {
    montar()
    let r: Promise<boolean> = Promise.resolve(false)
    await act(async () => { r = confirmar({ titulo: 'Apagar Rhea?', texto: 'Não há como desfazer.', acao: 'Apagar' }) })
    const d = dialogo()!
    expect(d.getAttribute('aria-modal')).toBe('true')
    expect(d.textContent).toContain('Apagar Rhea?')
    expect(d.textContent).toContain('Não há como desfazer.')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancelar' }))
    await responder('Apagar')
    await expect(r).resolves.toBe(true)
    expect(dialogo()).toBeNull()
  })

  it('Cancelar e Esc respondem não', async () => {
    montar()
    let r: Promise<boolean> = Promise.resolve(true)
    await act(async () => { r = confirmar({ titulo: 'Sair?', acao: 'Sair' }) })
    await responder('Cancelar')
    await expect(r).resolves.toBe(false)
    await act(async () => { r = confirmar({ titulo: 'Sair?', acao: 'Sair' }) })
    await act(async () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' }))
    await expect(r).resolves.toBe(false)
    expect(dialogo()).toBeNull()
  })

  it('nenhuma tela usa mais o confirm() nativo', () => {
    for (const f of ['telas/Comando.tsx', 'telas/Ficha.tsx', 'telas/Livro.tsx', 'telas/LivroCapitulo.tsx']) {
      expect(fonte(f)).not.toMatch(/(?<![\w.])confirm\(/)
      expect(fonte(f)).toContain('confirmar(')
    }
  })

  it('apagar a ficha pede confirmação no diálogo', async () => {
    const p = rheaNoNivel3()
    salvarCombatente(p)
    const w = await abrir('/combatentes/' + p.id)
    await w.findAll('button').find((b) => b.text().includes('Apagar combatente'))!.trigger('click')
    expect(dialogo()!.textContent).toContain(p.nome)
    await responder('Cancelar')
    expect(store.combatentes).toHaveLength(1)
    await w.findAll('button').find((b) => b.text().includes('Apagar combatente'))!.trigger('click')
    await responder('Apagar')
    expect(store.combatentes).toHaveLength(0)
  })
})

describe('fluxo · exclusões que apagavam sem perguntar', () => {
  it('descartar o rascunho pede confirmação', async () => {
    store.rascunho = novoPersonagem('Vera', 1)
    const w = await abrir('/recrutamento')
    await w.findAll('button').find((b) => b.text().includes('Descartar rascunho'))!.trigger('click')
    await responder('Cancelar')
    expect(store.rascunho).not.toBeNull()
    await w.findAll('button').find((b) => b.text().includes('Descartar rascunho'))!.trigger('click')
    await responder('Descartar')
    expect(store.rascunho).toBeNull()
  })

  it('apagar nota, limpar nota, apagar objetivo, soltar prisioneiro e limpar atributos passam por confirmar()', () => {
    expect(fonte('telas/EscribaNotas.tsx').match(/confirmar\(/g)?.length).toBeGreaterThanOrEqual(2)
    expect(fonte('telas/LivroCapitulo.tsx').match(/confirmar\(/g)?.length).toBeGreaterThanOrEqual(2)
    expect(fonte('telas/Cronica.tsx')).toContain('confirmar(')
    expect(fonte('telas/Jornada.tsx')).toContain('confirmar(')
  })
})

describe('fluxo · uma brasa por tela', () => {
  it('Combatentes vazio tem um só botão principal', async () => {
    const w = await abrir('/combatentes')
    expect(w.findAll('.btn-p')).toHaveLength(1)
  })

  it('Ficha: "Aprovar" do Mestre não usa brasa', async () => {
    const p = rheaNoNivel3()
    p.status = 'pendente' as never
    salvarCombatente(p)
    store.papel = 'mestre'
    const w = await abrir('/combatentes/' + p.id)
    const aprovar = w.findAll('button').find((b) => b.text() === 'Aprovar')!
    expect(aprovar.classes('btn-p')).toBe(false)
  })

  it('Jornada: "Rolar 4d6 × 6" não usa brasa (a brasa é do "Selar escolha")', () => {
    const linhas = fonte('telas/Jornada.tsx').split('\n').filter((l) => l.includes('Rolar 4d6 × 6'))
    expect(linhas.length).toBeGreaterThan(0)
    for (const l of linhas) expect(l).not.toContain('btn-p')
  })

  it('brasa fora de títulos, comparação, "atual" e aviso', () => {
    expect(fonte('telas/Raca.tsx')).not.toContain('c-brasa')
    expect(fonte('telas/Classe.tsx')).not.toContain('c-brasa')
    expect(fonte('telas/Jornada.tsx')).not.toContain('c-brasa')
    expect(fonte('telas/Jornada.tsx')).not.toMatch(/'color: var\(--brasa\)'/)
    expect(fonte('telas/Jornada.tsx')).not.toContain('pn poco e-brasa')
    expect(fonte('telas/Cronica.tsx')).not.toContain("'e-brasa'")
    expect(fonte('telas/Livro.tsx')).not.toContain("'e-brasa'")
  })
})

describe('fluxo · cor do texto dos botões', () => {
  it('botão (link ou <button>) tem a cor da própria variante, sem herdar a do pai', () => {
    const css = fonte('styles/app.css')
    expect(css).toMatch(/\.pa \.btn-p\s*\{\s*color:\s*#120D0B/)
    expect(css).toMatch(/\.pa \.btn-s\s*\{\s*color:\s*var\(--osso\)/)
    expect(css).toMatch(/\.pa \.btn-g\s*\{\s*color:\s*var\(--cinza\)/)
  })
})

describe('fluxo · troca de perfil', () => {
  function montar() {
    nav.caminho = '/'
    nav.historico = ['/']
    return render(<Shell><main>tela</main></Shell>)
  }

  it('jogador vê "Entrar como Mestre" e confirma; Mestre volta sem perguntar', async () => {
    montar()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Entrar como Mestre' })))
    expect(store.papel).toBe('jogador')
    await responder('Entrar')
    expect(store.papel).toBe('mestre')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Voltar a jogador' })))
    expect(dialogo()).toBeNull()
    expect(store.papel).toBe('jogador')
  })
})

describe('fluxo · /sistema restrito ao Mestre', () => {
  it('jogador vê o aviso de área restrita; Mestre vê a biblioteca', async () => {
    const w = await abrir('/sistema/componentes')
    expect(w.text()).toContain('Área do Mestre')
    expect(w.text()).not.toContain('Biblioteca de componentes')
    tela!.unmount()
    store.papel = 'mestre'
    const m = await abrir('/sistema/componentes')
    expect(m.text()).toContain('Biblioteca de componentes')
  })
})
