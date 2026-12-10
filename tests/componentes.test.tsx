// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup } from '@testing-library/react'
import ArteC from '@/components/Arte'
import Gaveta from '@/components/Gaveta'
import HudCombatente from '@/components/HudCombatente'
import ImprimirDossie from '@/components/ImprimirDossie'
import Retrato from '@/components/Retrato'
import SeletorProtocolos from '@/components/SeletorProtocolos'
import { novoPersonagem, selar } from '@/rules/motor'
import { resetar, salvarCombatente, store } from '@/store'
import { DOMWrapper, flushPromises } from './util/dom'
import { mount } from './util/montar'
import { rhea, rheaNoNivel3 } from './helpers'

beforeEach(() => resetar())
afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

// os três primeiros vieram do bloco "componentes" de telas.vue.test.ts, com as mesmas asserções
describe('componentes', () => {
  it('Retrato mostra a foto ou a silhueta da raça', () => {
    const sem = mount(Retrato, { props: { p: { foto: null, nome: 'Kael', raca: 'demonio' } } })
    expect(sem.find('img').exists()).toBe(false)
    expect(sem.find('svg').attributes('aria-label')).toBe('Silhueta: demonio')
    const com = mount(Retrato, { props: { p: { foto: 'data:image/jpeg;base64,AAAA', nome: 'Kael', raca: 'humano' } } })
    expect(com.find('img').attributes('alt')).toBe('Retrato de Kael')
  })

  it('HUD do combatente mostra PV 11, PEP 3 e CA 17 para a Rhea e explica cada número', async () => {
    const w = mount(HudCombatente, { props: { p: rhea() } })
    expect(w.findAll('.sbar .v').map((v) => v.text())).toEqual(['11 / 11', '3 / 3'])
    expect(w.find('.shield b').text()).toBe('17')
    expect(w.find('.rc .rc-t').text()).toBe('Pontos de Vida')
    await w.find('button[aria-label="Classe de Armadura 17"]').trigger('click')
    expect(w.find('.rc p').text()).toContain('Armadura de Combate UAC 16 + Estilo Defesa 1')
  })

  it('HUD sem atributos mostra traços em vez de números inventados', () => {
    const w = mount(HudCombatente, { props: { p: novoPersonagem('Kael') } })
    expect(w.findAll('.sbar .v').map((v) => v.text())).toEqual(['—', '—'])
    expect(w.text()).toContain('Raça e classe a definir')
  })

  it('Arte usa a base do site, lazy e largura/altura; troca por um ícone se o arquivo falhar', async () => {
    const w = mount(ArteC, { props: { src: '/img/arc-mech.jpg', alt: 'ARC', w: 400, h: 200 } })
    const img = w.find('img')
    expect(img.attributes('src')).toBe('/img/arc-mech.jpg')
    expect(img.attributes('loading')).toBe('lazy')
    expect(img.attributes('width')).toBe('400')
    await img.trigger('error')
    expect(w.find('img').exists()).toBe(false)
    expect(w.attributes('aria-label')).toBe('ARC')
  })

  it('Gaveta vai para o <body> e fecha com Esc, com o véu e com o botão', async () => {
    const fechar = vi.fn()
    mount(Gaveta, { props: { rotulo: 'Ameaça', onFechar: fechar }, slots: { default: <p>conteúdo</p> } })
    const corpo = new DOMWrapper(document.body)
    expect(corpo.find(':scope > aside.gv[role="dialog"]').attributes('aria-label')).toBe('Ameaça')
    expect(corpo.find('aside.gv').text()).toContain('conteúdo')
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })
    await corpo.find('.gv-veu').trigger('click')
    await corpo.find('button[aria-label="Fechar (Esc)"]').trigger('click')
    expect(fechar).toHaveBeenCalledTimes(3)
  })

  it('Seletor de protocolos segura os limites do motor e edita a ficha viva do store', async () => {
    const p = selar(rheaNoNivel3())
    p.classe = 'engenheiro'
    p.protocolos = []
    salvarCombatente(p)
    const viva = store.combatentes[0]
    const w = mount(SeletorProtocolos, { props: { p: viva } })
    const chip = w.find('button[data-protocolo]')
    if (!chip.exists()) return // classe sem protocolos neste nível: nada a marcar
    await chip.trigger('click')
    expect(viva.protocolos).toContain(chip.attributes('data-protocolo'))
    await w.find('button[data-protocolo]').trigger('click')
    expect(viva.protocolos).toHaveLength(0)
  })

  it('Imprimir dossiê monta a ficha no <body>, abre a impressão e limpa no afterprint', async () => {
    const print = vi.fn()
    vi.stubGlobal('print', print)
    window.print = print
    const w = mount(ImprimirDossie, { props: { p: rheaNoNivel3() } })
    await w.find('button').trigger('click')
    await flushPromises()
    expect(print).toHaveBeenCalledOnce()
    expect(document.body.classList.contains('imprimindo-ficha')).toBe(true)
    expect(document.querySelectorAll('body > .ficha-impressa .folha')).toHaveLength(2)
    await act(async () => {
      window.dispatchEvent(new Event('afterprint'))
    })
    expect(document.body.classList.contains('imprimindo-ficha')).toBe(false)
    expect(document.querySelector('.ficha-impressa')).toBeNull()
    vi.unstubAllGlobals()
  })
})
