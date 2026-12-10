'use client'
import { useEffect, useRef, type RefObject } from 'react'

/** O que fica por trás de um diálogo aberto: nav do site/celular, link de pular e a tela da rota. */
const FUNDO = '.pa.app > .view, .pa.app > header.nav, .pa.app > nav.mnav, .pa.app > .pular'
let abertos = 0

/**
 * Fundo inerte enquanto houver diálogo aberto: leitor de tela e Tab não alcançam o que está por trás (aria-modal sozinho
 * não basta em todos os leitores). Contador porque um diálogo pode abrir sobre outro (Confirmar sobre a Gaveta).
 */
function fundoInerte(liga: boolean) {
  abertos = Math.max(0, abertos + (liga ? 1 : -1))
  const inerte = abertos > 0
  document.querySelectorAll<HTMLElement>(FUNDO).forEach((el) => el.toggleAttribute('inert', inerte))
}

const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Foco preso num diálogo (Gaveta, menu "Mais"): ao abrir o foco entra no primeiro controle,
 * Tab e Shift+Tab circulam só dentro dele, o fundo fica inerte, Esc fecha e, ao fechar, o foco volta a quem abriu.
 */
export function useFocoPreso(ref: RefObject<HTMLElement | null>, aberto: boolean, aoFechar: () => void) {
  const fechar = useRef(aoFechar)
  fechar.current = aoFechar

  useEffect(() => {
    if (!aberto) return
    const gatilho = document.activeElement as HTMLElement | null
    const caixa = ref.current
    fundoInerte(true)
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
      fundoInerte(false)
      if (gatilho?.isConnected) gatilho.focus()
    }
  }, [aberto, ref])
}
