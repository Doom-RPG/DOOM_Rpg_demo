import { computed, defineComponent, ref, type ComputedRef } from 'vue'

/**
 * Ponte para as telas geradas a partir dos artboards do design (src/artboards).
 * Cada artboard traz uma classe com `state`, `setState` e `renderVals()`;
 * `artboard()` a transforma num componente Vue reativo.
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

export function artboard(Logic: new (props: Record<string, any>) => DCLogic, defaults: Record<string, any> = {}) {
  return defineComponent({
    setup() {
      const inst = new Logic({ ...defaults })
      const tick = ref(0)
      inst.__bump = () => {
        tick.value++
      }
      const vals = computed(() => {
        void tick.value
        return inst.renderVals()
      })
      const out: Record<string, ComputedRef<any>> = {}
      for (const key of Object.keys(vals.value)) out[key] = computed(() => vals.value[key])
      return out
    },
  })
}
