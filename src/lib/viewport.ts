import { useSyncExternalStore } from 'react'

const consulta = (q: string) => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(q) : null)

/** Hook de media query: reage à troca de largura; no servidor responde false. */
function useConsulta(q: string) {
  return useSyncExternalStore(
    (avisar) => {
      const m = consulta(q)
      m?.addEventListener('change', avisar)
      return () => m?.removeEventListener('change', avisar)
    },
    () => consulta(q)?.matches ?? false,
    () => false,
  )
}

/** Celular (até 767 px), como no briefing: uma coluna e menu inferior. */
export function useIsMobile() {
  return useConsulta('(max-width: 767px)')
}

/** Celular ou tablet (até 1279 px): pelo briefing, o HUD lateral vira gaveta inferior a partir daqui. */
export function useIsCompacto() {
  return useConsulta('(max-width: 1279px)')
}
