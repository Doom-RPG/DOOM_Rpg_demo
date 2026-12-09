'use client'

/** Estados obrigatórios do sistema (artboard do design, desktop). */
export default function Estados() {
  return (
    <div className="pa pg">
      <div className="atmo" />
      <main className="wrap z" style={{ paddingTop: 44, paddingBottom: 56, display: "flex", flexDirection: "column", gap: 28 }}>
        <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
          <h1 className="dsp" style={{ fontSize: 64 }}>Estados obrigatórios</h1>
          <p style={{ fontSize: 17, maxWidth: 520, color: "#D9CDB8" }}>
            Toda tela prevê carregando, vazio, erro, bloqueado e sem conexão. Uma linha, no tom do terminal, e sempre um caminho de volta.
          </p>
        </header>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(600px, 100%), 1fr))", gap: 24 }}>
          <section aria-label="Carregando" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>E-01</span>
              <h2 className="hc" style={{ fontSize: 24 }}>Carregando</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div className="pn metal" style={{ height: 360, padding: 24, display: "grid", gridTemplateColumns: "220px 1fr", gap: 24, alignItems: "center" }}>
              <div className="slip" style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "#0A0908" }}>
                <div className="loader" style={{ position: "relative", zIndex: 2 }} />
                <span className="mono" style={{ position: "relative", zIndex: 2, fontSize: 16 }}>Abrindo o slipgate…</span>
              </div>
              <div aria-hidden="true" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <span className="sk" style={{ height: 26, width: "60%" }} />
                <span className="sk" style={{ height: 120 }} />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
                  <span className="sk" style={{ height: 70 }} />
                  <span className="sk" style={{ height: 70 }} />
                  <span className="sk" style={{ height: 70 }} />
                </div>
              </div>
            </div>
          </section>
          <section aria-label="Vazio" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>E-02</span>
              <h2 className="hc" style={{ fontSize: 24 }}>Vazio</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div style={{ height: 360, display: "grid", gridTemplateRows: "1fr auto", gap: 12 }}>
              <div className="pn metal" style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, textAlign: "center" }}>
                <div className="drop" style={{ width: 96, height: 116 }}>
                  <svg width="46" height="56" viewBox="0 0 54 64" aria-hidden="true">
                    <path d="M27 6c6 0 10 5 10 11s-4 12-10 12-10-6-10-12S21 6 27 6Zm-15 30c4-3 9-4 15-4s11 1 15 4c5 4 8 10 8 18v10H4V54c0-8 3-14 8-18Z" fill="#2A2523" />
                  </svg>
                </div>
                <b className="hc" style={{ fontSize: 24 }}>Nenhum combatente registrado.</b>
                <a href="/recrutamento" className="btn btn-p">Comece a sua Jornada</a>
              </div>
              <div className="pn poco" style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A89D92" strokeWidth="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21" /></svg>
                <span className="mono" style={{ fontSize: 15 }}>“cacodemônio”</span>
                <span className="mut" style={{ fontSize: 16, flex: 1 }}>Nenhum sinal nesta frequência.</span>
              </div>
            </div>
          </section>
          <section aria-label="Erro" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>E-03</span>
              <h2 className="hc" style={{ fontSize: 24 }}>Erro</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div style={{ height: 360, display: "grid", gridTemplateRows: "auto 1fr", gap: 12 }}>
              <div role="alert" className="toast err">
                <span className="ic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                    <path d="M12 3 22 21H2Z" />
                    <path d="M12 10v5M12 17v1" />
                  </svg>
                </span>
                Configuração instável: perícia repetida (Percepção). Troque uma.
              </div>
              <div className="pn e-sangue" style={{ '--fill': "radial-gradient(70% 70% at 50% 120%, rgba(226,88,34,.25), #120E0D 70%)", padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, textAlign: "center" }}>
                <span className="dsp glitch" style={{ fontSize: 88, color: "var(--alerta)" }}>404</span>
                <b className="hc" style={{ fontSize: 24 }}>Você se perdeu no Inferno.</b>
                <a href="/" className="btn btn-s">Volte ao Terminal</a>
              </div>
            </div>
          </section>
          <section aria-label="Bloqueado" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>E-04</span>
              <h2 className="hc" style={{ fontSize: 24 }}>Bloqueado</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div style={{ height: 360, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
              <div className="pn static" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, padding: 14, textAlign: "center" }}>
                <svg width="90" height="84" viewBox="0 0 56 52" aria-hidden="true" style={{ position: "relative", filter: "drop-shadow(0 0 8px rgba(179,32,27,.9))" }}>
                  <path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" strokeWidth="1" />
                </svg>
                <b className="hc glitch c-alerta" style={{ position: "relative", fontSize: 18 }}>Arquivo corrompido</b>
                <span style={{ position: "relative", fontSize: 14 }}>O Mestre libera quando a hora chegar.</span>
                <span className="mono mut" style={{ position: "relative", fontSize: 14 }}>CODEX</span>
              </div>
              <div className="pn static" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, padding: 14, textAlign: "center" }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" strokeWidth="2" aria-hidden="true" style={{ position: "relative" }}>
                  <path d="M6 11h12v10H6Z" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                <b className="hc c-alerta" style={{ position: "relative", fontSize: 26 }}>Selado</b>
                <span style={{ position: "relative", fontSize: 14 }}>A guerra continua.</span>
                <span className="mono mut" style={{ position: "relative", fontSize: 14 }}>LIVRO</span>
              </div>
              <div className="pn static" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, padding: 14, textAlign: "center" }}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" strokeWidth="2" aria-hidden="true" style={{ position: "relative" }}>
                  <path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0" />
                  <path d="M3 3l18 18" />
                </svg>
                <b className="hc glitch c-alerta" style={{ position: "relative", fontSize: 22 }}>Sinal perdido</b>
                <span style={{ position: "relative", fontSize: 14 }}>Capítulo futuro.</span>
                <span className="mono mut" style={{ position: "relative", fontSize: 14 }}>CRÔNICA</span>
              </div>
            </div>
          </section>
          <section aria-label="Sem conexão" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>E-05</span>
              <h2 className="hc" style={{ fontSize: 24 }}>Sem conexão</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div className="pn metal" style={{ height: 240, padding: 24, display: "flex", alignItems: "center", gap: 24 }}>
              <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#A89D92" strokeWidth="1.6" aria-hidden="true">
                <path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01" />
                <path d="M3 3l18 18" stroke="#FF6A5C" />
              </svg>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <b className="hc" style={{ fontSize: 24 }}>Sinal perdido com a Base.</b>
                <span style={{ fontSize: 17, color: "#D9CDB8" }}>
                  {"A ficha continua no seu aparelho. Tentando de novo em "}
                  <span className="mono">5 s</span>
                  .
                </span>
                <button className="btn btn-s btn-sm on-carvao" style={{ alignSelf: "flex-start" }}>Tentar agora</button>
              </div>
            </div>
          </section>
          <section aria-label="Restrito" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>E-06</span>
              <h2 className="hc" style={{ fontSize: 24 }}>Restrito ao Comando</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div className="pn metal e-sangue" style={{ height: 240, padding: 24, display: "flex", alignItems: "center", gap: 24 }}>
              <span className="tag" style={{ fontSize: 18, minHeight: 40, padding: "0 18px", letterSpacing: ".28em" }}>Comando</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                <b className="hc" style={{ fontSize: 22 }}>Área do Mestre. Identifique-se.</b>
                <div style={{ display: "flex", gap: 8 }}>
                  <input type="password" defaultValue="••••••••" aria-label="Senha do Comando" className="inp" style={{ maxWidth: 260 }} />
                  <button className="btn btn-p">Entrar</button>
                </div>
                <span className="mut" style={{ fontSize: 14 }}>Estatísticas de inimigos só chegam a quem entrou como Mestre.</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
