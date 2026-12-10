'use client'
import { useRef } from 'react'
import { useSnapshot } from 'valtio'
import { confirmacao } from '@/lib/confirmar'
import { useFocoPreso } from '@/lib/foco'

/**
 * Diálogo de confirmação no visual do Portal (substitui o window.confirm do navegador).
 * Foco começa em Cancelar (a saída segura), fica preso no diálogo, Esc e clique fora cancelam.
 */
export default function Confirmar() {
  const { pedido } = useSnapshot(confirmacao)
  const caixa = useRef<HTMLDivElement>(null)
  const responder = (ok: boolean) => confirmacao.pedido?.responder(ok)
  useFocoPreso(caixa, !!pedido, () => responder(false))
  if (!pedido) return null

  return (
    <>
      <div className="gv-veu" onClick={() => responder(false)}></div>
      <div ref={caixa} className="pn metal e-sangue confirmar" role="alertdialog" aria-modal="true" aria-labelledby="confirmar-t" aria-describedby={pedido.texto ? 'confirmar-x' : undefined}>
        <h2 id="confirmar-t" className="hc" style={{ fontSize: 24, position: 'relative' }}>{pedido.titulo}</h2>
        {!!pedido.texto && <p id="confirmar-x" style={{ fontSize: 16, position: 'relative' }}>{pedido.texto}</p>}
        <div className="confirmar-acoes">
          <button type="button" className="btn btn-s" onClick={() => responder(false)}>Cancelar</button>
          <button type="button" className={'btn ' + (pedido.perigo ? 'btn-perigo' : 'btn-p')} onClick={() => responder(true)}>{pedido.acao}</button>
        </div>
      </div>
    </>
  )
}
