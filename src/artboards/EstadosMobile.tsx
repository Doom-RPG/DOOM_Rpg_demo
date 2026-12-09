'use client'

/** Estados obrigatórios do sistema (artboard do design, celular). */
export default function EstadosMobile() {
  return (
    <div className="pa m">
      <div className="atmo" />
      <main className="z" style={{ flex: 1, padding: "20px 16px", display: "flex", flexDirection: "column", gap: 22 }}>
        <h1 className="dsp" style={{ fontSize: 40 }}>Estados · celular</h1>
        <section aria-label="Carregando" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="eb">E-01 · Carregando</span>
          <div className="pn metal slip" style={{ height: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
            <div className="loader" style={{ position: "relative", zIndex: 4 }} />
            <span className="mono" style={{ position: "relative", zIndex: 4, fontSize: 16 }}>Abrindo o slipgate…</span>
          </div>
        </section>
        <section aria-label="Vazio" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="eb">E-02 · Vazio</span>
          <div className="pn metal" style={{ padding: "22px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
            <b className="hc" style={{ fontSize: 22 }}>Nenhum combatente registrado.</b>
            <a href="/recrutamento" className="btn btn-p btn-w">Comece a sua Jornada</a>
          </div>
          <div className="pn poco" style={{ padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A89D92" strokeWidth="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21" /></svg>
            <span className="mut" style={{ fontSize: 15 }}>Nenhum sinal nesta frequência.</span>
          </div>
        </section>
        <section aria-label="Erro" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="eb">E-03 · Erro</span>
          <div role="alert" className="toast err" style={{ fontSize: 15, padding: "10px 14px" }}>
            <span className="ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M12 3 22 21H2Z" />
                <path d="M12 10v5M12 17v1" />
              </svg>
            </span>
            Configuração instável: perícia repetida.
          </div>
          <div className="pn e-sangue" style={{ '--fill': "radial-gradient(80% 70% at 50% 120%, rgba(226,88,34,.25), #120E0D 70%)", padding: "22px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center" }}>
            <span className="dsp glitch" style={{ fontSize: 72, color: "var(--alerta)" }}>404</span>
            <b className="hc" style={{ fontSize: 20 }}>Você se perdeu no Inferno.</b>
            <a href="/" className="btn btn-s btn-w">Volte ao Terminal</a>
          </div>
        </section>
        <section aria-label="Bloqueado" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="eb">E-04 · Bloqueado</span>
          <div className="pn static" style={{ height: 210, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, textAlign: "center", padding: 14 }}>
            <svg width="80" height="74" viewBox="0 0 56 52" aria-hidden="true" style={{ position: "relative", filter: "drop-shadow(0 0 8px rgba(179,32,27,.9))" }}>
              <path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" strokeWidth="1" />
            </svg>
            <b className="hc glitch c-alerta" style={{ position: "relative", fontSize: 20 }}>Arquivo corrompido</b>
            <span style={{ position: "relative", fontSize: 14 }}>O Mestre libera quando a hora chegar.</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
            <div className="pn static" style={{ height: 110, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
              <b className="hc c-alerta" style={{ position: "relative", fontSize: 20 }}>Selado</b>
              <span className="mono mut" style={{ position: "relative", fontSize: 14 }}>LIVRO</span>
            </div>
            <div className="pn static" style={{ height: 110, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
              <b className="hc glitch c-alerta" style={{ position: "relative", fontSize: 20 }}>Sinal perdido</b>
              <span className="mono mut" style={{ position: "relative", fontSize: 14 }}>CRÔNICA</span>
            </div>
          </div>
        </section>
        <section aria-label="Sem conexão" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="eb">E-05 · Sem conexão</span>
          <div className="pn metal" style={{ padding: "18px 16px", display: "flex", gap: 14, alignItems: "center" }}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#A89D92" strokeWidth="1.8" aria-hidden="true">
              <path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01" />
              <path d="M3 3l18 18" stroke="#FF6A5C" />
            </svg>
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <b className="hc" style={{ fontSize: 18 }}>Sinal perdido com a Base.</b>
              <span className="mut" style={{ fontSize: 15 }}>
                {"A ficha segue no aparelho. Nova tentativa em "}
                <span className="mono">5 s</span>
                .
              </span>
            </span>
          </div>
        </section>
        <span style={{ flex: 1 }} />
      </main>
    </div>
  )
}
