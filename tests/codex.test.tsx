// @vitest-environment happy-dom
// Migrado de codex.vue.test.ts: os mesmos casos e asserções, agora contra as telas React/Next.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { abrir as abrirApp, router, type Tela } from './util/abrir'
import { DOMWrapper, flushPromises } from './util/dom'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))
import { resetar, salvarCombatente, store } from '@/store'
import { contagemCodex, entradasCodex, LIMITE_MODELO } from '@/lib/codex'
import { rheaNoNivel3 } from './helpers'

let tela: Tela | null = null
async function abrir(caminho = '/codex') {
  tela = await abrirApp(caminho)
  return tela
}
const texto = (w: DOMWrapper) => w.text().replace(/\s+/g, ' ')
const categoria = (w: DOMWrapper, nome: string) => w.findAll('[aria-label="Categorias"] button').find((b) => b.text().includes(nome))!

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

describe('codex · contagens vêm dos dados', () => {
  it('revelados / total por categoria', () => {
    salvarCombatente(rheaNoNivel3())
    expect(contagemCodex('jogador')).toEqual({
      demonios: { revelados: 0, total: 28 },
      maykr: { revelados: 0, total: 2 },
      uac: { revelados: 0, total: 1 },
      colossos: { revelados: 2, total: 2 },
      aliados: { revelados: 0, total: 0 },
      grupo: { revelados: 1, total: 1 },
    })
  })

  it('revelar uma ameaça sobe a contagem; aliados vêm do Mestre', () => {
    store.bestiario.find((i) => i.id === 'imp')!.revelado.ficha = true
    store.aliados.push({ id: 'hayden', nome: 'Samuel Hayden', epiteto: 'Aliado da UAC', lore: 'O doutor.', img: null, modelo: null, revelado: true })
    store.aliados.push({ id: 'vega', nome: 'VEGA', epiteto: '', lore: '', img: null, modelo: null, revelado: false })
    const c = contagemCodex('jogador')
    expect(c.demonios).toEqual({ revelados: 1, total: 28 })
    expect(c.aliados).toEqual({ revelados: 1, total: 2 })
  })

  it('o jogador nunca recebe a ficha de números', () => {
    const e = entradasCodex('demonios', 'jogador')
    expect(e).toHaveLength(28)
    for (const x of e) for (const proibido of ['pv', 'ca', 'atributos', 'acoes']) expect(x, proibido).not.toHaveProperty(proibido)
    expect(e.every((x) => x.bloqueado)).toBe(true)
  })

  it('modelos 3D enviados pelo Mestre têm limite de tamanho', () => {
    expect(LIMITE_MODELO).toBe(25 * 1024 * 1024)
  })
})

describe('codex · tela', () => {
  it('toda categoria da esquerda é um botão e funciona', async () => {
    salvarCombatente(rheaNoNivel3())
    const w = await abrir()
    const nomes = w.findAll('[aria-label="Categorias"] button').map((b) => b.text().replace(/\s+/g, ' '))
    expect(nomes).toEqual(['Demônios 0/28', 'Maykr 0/2', 'UAC 0/1', 'Colossos 2/2', 'Aliados 0/0', 'Combatentes do grupo 1/1'])
    await categoria(w, 'Demônios').trigger('click')
    expect(categoria(w, 'Demônios').attributes('aria-current')).toBe('true')
    expect(texto(w)).toContain('Arquivo corrompido')
    await categoria(w, 'Combatentes do grupo').trigger('click')
    expect(texto(w)).toContain('Rhea Vance')
    await categoria(w, 'Aliados').trigger('click')
    expect(texto(w)).toContain('Nenhum aliado registrado')
  })

  it('Colossos: Serrat e ARC Mech com prévia 2D quando não há modelo', async () => {
    const w = await abrir()
    await categoria(w, 'Colossos').trigger('click')
    expect(texto(w)).toContain('ARC Mech')
    expect(texto(w)).toContain('Prévia 2D')
    expect(w.find('img[src*="g02-arc-mech"]').exists()).toBe(true)
    for (const luz of ['Inferno', 'Marte', 'Urdak']) expect(w.findAll('[aria-label="Predefinição de luz"] button').some((b) => b.text() === luz)).toBe(true)
  })

  it('lore, táticas e ponto fraco são revelados separadamente', async () => {
    const imp = store.bestiario.find((i) => i.id === 'imp')!
    imp.revelado = { ficha: true, lore: true, taticas: false, pontoFraco: false }
    imp.lore = 'Pequenos, rápidos e incendiários.'
    const w = await abrir()
    await categoria(w, 'Demônios').trigger('click')
    await w.findAll('button').find((b) => b.text().includes('Imp'))!.trigger('click')
    expect(texto(w)).toContain('Pequenos, rápidos e incendiários.')
    await w.findAll('[role="tab"]').find((b) => b.text().includes('Táticas'))!.trigger('click')
    expect(texto(w)).toContain('Arquivo corrompido')
    expect(texto(w)).not.toMatch(/PV 12|CA 13/)
  })

  it('o Mestre revela pelo próprio Codex', async () => {
    store.papel = 'mestre'
    const w = await abrir()
    await categoria(w, 'Demônios').trigger('click')
    await w.findAll('button').find((b) => b.text().includes('Zumbi Possuído'))!.trigger('click')
    await w.findAll('button.sw').find((b) => b.text().includes('Revelar aos jogadores'))!.trigger('click')
    expect(store.bestiario.find((i) => i.id === 'zumbi')!.revelado.ficha).toBe(true)
    await w.findAll('button.sw').find((b) => b.text().includes('Ponto Fraco'))!.trigger('click')
    expect(store.bestiario.find((i) => i.id === 'zumbi')!.revelado.pontoFraco).toBe(true)
  })

  it('controles do visor: girar sozinho e restaurar câmera', async () => {
    const w = await abrir()
    expect(w.find('button[aria-label="Restaurar câmera"]').exists()).toBe(true)
    const auto = w.findAll('button.sw').find((b) => b.text().includes('Girar sozinho'))!
    expect(auto.attributes('aria-pressed')).toBe('true')
    await auto.trigger('click')
    expect(auto.attributes('aria-pressed')).toBe('false')
  })
})
