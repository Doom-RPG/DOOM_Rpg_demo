'use client'
import { useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useFocoPreso } from '@/lib/foco'

/**
 * Gaveta de detalhe: abre pela direita, 40% da tela (100% no celular), fecha com Esc.
 * Vai para o <body> (portal): a página tem o próprio contexto de empilhamento e a barra do site ficaria por cima.
 * O foco fica preso dentro dela enquanto aberta e volta a quem abriu ao fechar.
 */
export default function Gaveta({ rotulo, cor, onFechar, children }: { rotulo: string; cor?: string; onFechar: () => void; children?: ReactNode }) {
  const caixa = useRef<HTMLElement>(null)
  useFocoPreso(caixa, true, onFechar)

  return createPortal(
    <>
      <div className="gv-veu" onClick={onFechar}></div>
      <aside ref={caixa} className="gv pa" role="dialog" aria-modal="true" aria-label={rotulo} tabIndex={-1}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span className="eb" style={{ color: cor ?? 'var(--cinza)' }}>{rotulo}</span>
          <button className="ib" aria-label="Fechar (Esc)" onClick={onFechar}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
        </div>
        {children}
      </aside>
    </>,
    document.body,
  )
}
