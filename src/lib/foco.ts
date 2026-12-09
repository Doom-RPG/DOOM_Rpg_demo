'use client'
import { useEffect, useRef, type RefObject } from 'react'

const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Foco preso num diálogo (Gaveta, menu "Mais"): ao abrir o foco entra no primeiro controle,
 * Tab e Shift+Tab circulam só dentro dele, Esc fecha e, ao fechar, o foco volta a quem abriu.
 */
export function useFocoPreso(ref: RefObject<HTMLElement | null>, aberto: boolean, aoFechar: () => void) {
  const fechar = useRef(aoFechar)
  fechar.current = aoFechar

  useEffect(() => {
    if (!aberto) return
    const gatilho = document.activeElement as HTMLElement | null
    const caixa = ref.current
    const controles = () => [...(caixa?.querySelectorAll<HTMLElement>(FOCAVEIS) ?? [])]
    ;(controles()[0] ?? caixa)?.focus()

    function tecla(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        fechar.current()
        return
      }
      if (e.key !== 'Tab' || !caixa) return
      const lista = controles()
      if (!lista.length) return
      const primeiro = lista[0]
      const ultimo = lista[lista.length - 1]
      const atual = document.activeElement
      if (e.shiftKey && (atual === primeiro || !caixa.contains(atual))) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && (atual === ultimo || !caixa.contains(atual))) {
        e.preventDefault()
        primeiro.focus()
      }
    }
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('keydown', tecla)
      if (gatilho?.isConnected) gatilho.focus()
    }
  }, [aberto, ref])
}
