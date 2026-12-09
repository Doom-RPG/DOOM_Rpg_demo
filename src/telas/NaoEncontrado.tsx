export default function NaoEncontrado() {
  return (
    <div className="pa pg">
      <div className="atmo"></div>
      <main className="wrap z" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', paddingTop: 40, paddingBottom: 40 }}>
        <div className="pn static" style={{ padding: '48px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center', maxWidth: 560 }}>
          <span className="corrupt" style={{ position: 'relative' }}>ERRO 404 · SINAL PERDIDO</span>
          <h1 className="dsp" style={{ position: 'relative', fontSize: 'clamp(36px, 7vw, 60px)' }}>Você se perdeu no Inferno</h1>
          <p style={{ position: 'relative', fontSize: 18 }}>Nenhum sinal nesta frequência.</p>
          <a className="btn btn-p" href="/" style={{ position: 'relative' }}>Volte ao Terminal</a>
        </div>
      </main>
    </div>
  )
}
