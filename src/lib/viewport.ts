import { useSyncExternalStore } from 'react'

const CONSULTA = '(max-width: 767px)'
const consulta = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA) : null)

function assinar(avisar: () => void) {
  const q = consulta()
  q?.addEventListener('change', avisar)
  return () => q?.removeEventListener('change', avisar)
}

/** Celular (até 767 px), como no briefing: uma coluna e menu inferior. */
export function useIsMobile() {
  return useSyncExternalStore(assinar, () => consulta()?.matches ?? false, () => false)
}
