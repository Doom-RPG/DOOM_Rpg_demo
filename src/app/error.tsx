'use client'
import { useEffect } from 'react'

/** Estado de erro do briefing: uma tela que quebra mostra a falha na voz do terminal, com saída. */
export default function ErroApp({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="pa pg">
      <div className="atmo"></div>
      <main className="wrap z" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', paddingTop: 40, paddingBottom: 40 }}>
        <div className="pn static" style={{ padding: '48px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center', maxWidth: 560 }}>
          <span className="corrupt" style={{ position: 'relative' }}>FALHA NO TERMINAL</span>
          <h1 className="dsp" style={{ position: 'relative', fontSize: 'clamp(36px, 7vw, 60px)' }}>Configuração instável</h1>
          <p style={{ position: 'relative', fontSize: 18 }}>Algo quebrou nesta tela. Seus combatentes continuam salvos.</p>
          <div style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-p" onClick={() => reset()}>Tentar de novo</button>
            <a className="btn btn-s" href="/">Volte ao Terminal</a>
          </div>
        </div>
      </main>
    </div>
  )
}
