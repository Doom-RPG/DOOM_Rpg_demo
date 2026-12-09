import { useReducer, useRef } from 'react'

/**
 * Ponte para as telas geradas a partir dos artboards do design (src/artboards).
 * Cada artboard traz uma classe com `state`, `setState` e `renderVals()`;
 * `useArtboard()` a liga a um componente React (cada setState redesenha a tela).
 */
export class DCLogic {
  props: Record<string, any>
  state: Record<string, any> = {}
  __bump?: () => void

  constructor(props?: Record<string, any>) {
    this.props = props ?? {}
  }

  setState(patch: Record<string, any>) {
    this.state = { ...this.state, ...patch }
    this.__bump?.()
  }

  renderVals(): Record<string, any> {
    return {}
  }
}

export function useArtboard<T extends DCLogic>(Logic: new (props: Record<string, any>) => T, defaults: Record<string, any> = {}) {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  const inst = useRef<T | null>(null)
  if (!inst.current) inst.current = new Logic({ ...defaults })
  inst.current.__bump = bump
  return inst.current.renderVals()
}
