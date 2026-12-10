// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup } from '@testing-library/react'
import { mount } from './util/montar'
import { flushPromises as nextTick } from './util/dom'
import { posicionarCartao } from '@/lib/posicionar'
import Termo from '@/components/Termo'

/** Cartões de regra: nunca saem da área visível (bug do passo Arsenal). */
const gatilho = (left: number, top: number, w = 90, h = 24) => ({ left, top, right: left + w, bottom: top + h, width: w, height: h })
const tela = { largura: 1280, altura: 800 }
const cartao = { largura: 300, altura: 180 }
const dentro = (r: { top: number; left: number; maxAltura: number }, largura = cartao.largura, altura = Math.min(cartao.altura, r.maxAltura)) => {
  expect(r.left).toBeGreaterThanOrEqual(12)
  expect(r.left + largura).toBeLessThanOrEqual(tela.largura - 12)
  expect(r.top).toBeGreaterThanOrEqual(12)
  expect(r.top + altura).toBeLessThanOrEqual(tela.altura - 12)
}

describe('posicionar · cartão flutuante', () => {
  it('com espaço, abre logo abaixo do termo', () => {
    const r = posicionarCartao(gatilho(100, 100), cartao, tela)
    expect(r).toMatchObject({ acima: false, top: 134, left: 100 })
    dentro(r)
  })

  it('perto do rodapé, vira para cima do termo', () => {
    const r = posicionarCartao(gatilho(100, 740), cartao, tela)
    expect(r.acima).toBe(true)
    expect(r.top + cartao.altura).toBeLessThanOrEqual(740 - 10)
    dentro(r)
  })

  it('perto da borda direita, encosta na margem de 12 px', () => {
    const r = posicionarCartao(gatilho(1230, 300, 40), cartao, tela)
    expect(r.left).toBe(1280 - 12 - 300)
    dentro(r)
  })

  it('no canto inferior direito, as duas correções juntas', () => {
    dentro(posicionarCartao(gatilho(1250, 780, 20, 16), cartao, tela))
  })

  it('perto da borda esquerda, não passa dos 12 px', () => {
    expect(posicionarCartao(gatilho(-30, 300), cartao, tela).left).toBe(12)
  })

  it('cartão mais largo que a tela encolhe para caber', () => {
    const r = posicionarCartao(gatilho(10, 100), { largura: 500, altura: 120 }, { largura: 360, altura: 640 })
    expect(r.largura).toBe(360 - 24)
    expect(r.left).toBe(12)
  })

  it('sem espaço em cima nem embaixo, usa o lado maior e limita a altura com rolagem', () => {
    const r = posicionarCartao(gatilho(100, 250), { largura: 300, altura: 900 }, tela)
    expect(r.acima).toBe(false)
    expect(r.maxAltura).toBe(800 - 12 - (274 + 10))
    dentro(r, 300, r.maxAltura)
  })
})

describe('Termo · cartão no body, com Esc e clique fora', () => {
  afterEach(() => { cleanup(); document.body.innerHTML = '' })

  it('abre num portal para o body, em posição fixa', async () => {
    const w = mount(Termo, { props: { id: 'motosserra' }, slots: { default: 'motosserra' }, attachTo: document.body })
    expect(document.querySelector('.rc')).toBeNull()
    await w.find('.term').trigger('click')
    await nextTick()
    const rc = document.body.querySelector(':scope > .rc') as HTMLElement
    expect(rc).not.toBeNull()
    expect(rc.style.position).toBe('fixed')
    expect(rc.querySelector('.rc-t')!.textContent).toBe('Motosserra')
    expect(w.find('.term').attributes('aria-expanded')).toBe('true')
    w.unmount()
  })

  it('fecha com Esc e com clique fora', async () => {
    const w = mount(Termo, { props: { id: 'vacilante' }, slots: { default: 'Vacilante' }, attachTo: document.body })
    await w.find('.term').trigger('click')
    expect(document.querySelector('.rc')).not.toBeNull()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(document.querySelector('.rc')).toBeNull()
    await w.find('.term').trigger('click')
    expect(document.querySelector('.rc')).not.toBeNull()
    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(document.querySelector('.rc')).toBeNull()
    w.unmount()
  })

  it('no celular, abre como folha no rodapé', async () => {
    Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true })
    window.dispatchEvent(new Event('resize'))
    const w = mount(Termo, { props: { id: 'calor' }, slots: { default: 'Calor' }, attachTo: document.body })
    await w.find('.term').trigger('click')
    await nextTick()
    const rc = document.querySelector('.rc') as HTMLElement
    expect(rc.classList.contains('folha')).toBe(true)
    expect(rc.getAttribute('role')).toBe('dialog')
    w.unmount()
    Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true })
    window.dispatchEvent(new Event('resize'))
  })
})
