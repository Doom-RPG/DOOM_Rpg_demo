'use client'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import FichaImpressa from '@/components/FichaImpressa'
import type { Personagem } from '@/rules/motor'

/**
 * Botão "Imprimir dossiê": monta a Ficha de Combatente (Guia, Apêndice) no <body> e abre a impressão.
 * A folha de estilo de impressão (styles/impressao.css) esconde o resto do site enquanto imprime.
 */
export default function ImprimirDossie({ p, classe }: { p: Personagem; classe?: string }) {
  const [imprimindo, setImprimindo] = useState(false)

  function terminar() {
    document.body.classList.remove('imprimindo-ficha')
    setImprimindo(false)
    window.removeEventListener('afterprint', terminar)
  }
  // a ficha precisa estar no DOM antes de abrir a impressão (o nextTick do Vue)
  useEffect(() => {
    if (!imprimindo) return
    document.body.classList.add('imprimindo-ficha')
    window.addEventListener('afterprint', terminar)
    window.print()
  }, [imprimindo])
  useEffect(() => terminar, [])

  return (
    <>
      <button type="button" className={classe ?? 'btn btn-s'} onClick={() => setImprimindo(true)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9V3h12v6" /><path d="M6 17H3V9h18v8h-3" /><path d="M6 14h12v7H6Z" /></svg>Imprimir dossiê
      </button>
      {imprimindo && createPortal(<div className="ficha-impressa" aria-hidden="true"><FichaImpressa p={p} /></div>, document.body)}
    </>
  )
}
