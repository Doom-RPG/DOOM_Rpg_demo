/** `mount` no estilo do @vue/test-utils para componentes React: props, um filho (o slot default) e unmount. */
import { createElement, type ComponentType, type ReactNode } from 'react'
import { act, render } from '@testing-library/react'
import { DOMWrapper } from './dom'

export class Montado extends DOMWrapper<HTMLElement> {
  constructor(contêiner: HTMLElement, readonly unmount: () => void) {
    super(() => contêiner.firstElementChild as HTMLElement | null, () => contêiner)
  }
}

export function mount<P extends object>(C: ComponentType<P>, opcoes: { props?: P; slots?: { default?: ReactNode }; /** aceito por compatibilidade: o RTL já monta no document.body */ attachTo?: unknown } = {}) {
  let r!: ReturnType<typeof render>
  act(() => {
    r = render(createElement(C as ComponentType<any>, opcoes.props ?? {}, opcoes.slots?.default))
  })
  return new Montado(r.container, () => r.unmount())
}
