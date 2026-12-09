/**
 * Adaptador com a mesma API do DOMWrapper do @vue/test-utils (find, findAll, trigger, setValue, text, attributes…),
 * por cima do DOM que o React desenhou. Assim os testes de tela migrados do Vue mantêm as mesmas asserções,
 * o que é a prova de que as telas continuam iguais.
 */
import { act, fireEvent } from '@testing-library/react'

// guardado no carregamento, como faz o @vue/test-utils: continua real mesmo com vi.useFakeTimers()
const timerReal = typeof setImmediate === 'function' ? setImmediate : (fn: () => void) => setTimeout(fn, 0)

/** Espera os efeitos, promessas e imports pendentes (o `flushPromises` do Vue). */
export async function flushPromises() {
  await act(async () => {
    await new Promise<void>((ok) => timerReal(ok))
  })
}

export class DOMWrapper<E extends Element = Element> {
  /** `alvo` pode ser uma função: a raiz é resolvida a cada uso (o React troca elementos ao redesenhar). */
  constructor(private alvo: E | null | (() => E | null), private escopo?: () => Element | null) {}

  get el(): E | null {
    return typeof this.alvo === 'function' ? this.alvo() : this.alvo
  }
  /** onde find/findAll procuram: o próprio elemento, ou o contêiner quando a raiz é um fragmento */
  private get base(): Element | null {
    return this.escopo?.() ?? this.el
  }

  get element(): E {
    if (!this.el) throw new Error('elemento não encontrado')
    return this.el
  }
  exists() {
    return !!this.el
  }
  find<T extends Element = HTMLElement>(sel: string): DOMWrapper<T> {
    return new DOMWrapper<T>((this.base?.querySelector(sel) as T | null) ?? null)
  }
  findAll<T extends Element = HTMLElement>(sel: string): DOMWrapper<T>[] {
    return [...(this.base?.querySelectorAll(sel) ?? [])].map((e) => new DOMWrapper(e as unknown as T))
  }
  text() {
    return (this.el?.textContent ?? '').trim()
  }
  html() {
    return this.el?.outerHTML ?? ''
  }
  attributes(): Record<string, string>
  attributes(nome: string): string | undefined
  attributes(nome?: string) {
    const el = this.element
    if (nome) return el.getAttribute(nome) ?? undefined
    return Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]))
  }
  classes(): string[]
  classes(nome: string): boolean
  classes(nome?: string) {
    const lista = [...this.element.classList]
    return nome ? lista.includes(nome) : lista
  }
  isVisible() {
    return !!this.el && (this.el as unknown as HTMLElement).style?.display !== 'none'
  }

  /** Dispara o evento como o Vue Test Utils: elementos desabilitados não recebem nada. */
  async trigger(evento: string, init: Record<string, unknown> = {}) {
    const el = this.element as unknown as HTMLElement
    if ((el as HTMLButtonElement).disabled) return
    await act(async () => {
      if (evento === 'click') fireEvent.click(el, init)
      else if (evento === 'submit') fireEvent.submit(el, init)
      else if (evento === 'keydown') fireEvent.keyDown(el, init)
      else if (evento === 'input') fireEvent.input(el, init)
      else if (evento === 'change') fireEvent.change(el, init)
      else if (evento === 'focus') fireEvent.focus(el, init)
      else if (evento === 'blur') fireEvent.blur(el, init)
      else if (evento === 'mouseenter') fireEvent.mouseEnter(el, init)
      else if (evento === 'mouseleave') fireEvent.mouseLeave(el, init)
      else el.dispatchEvent(new Event(evento, { bubbles: true, ...init }))
    })
    await flushPromises()
  }

  /** Muda o valor de um campo e avisa o React (input, textarea, select, checkbox, radio, file). */
  async setValue(valor: unknown) {
    const el = this.element as unknown as HTMLInputElement
    await act(async () => {
      if (el.type === 'checkbox' || el.type === 'radio') {
        if (el.checked !== !!valor) fireEvent.click(el)
      } else if (el.type === 'file') {
        Object.defineProperty(el, 'files', { value: valor, configurable: true })
        fireEvent.change(el)
      } else {
        fireEvent.change(el, { target: { value: String(valor ?? '') } })
      }
    })
    await flushPromises()
  }
}
