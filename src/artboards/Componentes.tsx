'use client'
import { Fragment } from 'react'
import { sx } from '@/lib/cx'
import { vf } from '@/lib/cx'
import { useArtboard } from '@/lib/dc'
import Logica from './componentes.logica.js'

/** C-xx · biblioteca de componentes do design (artboard com lógica DCLogic). */
export default function Componentes() {
  const v = useArtboard(Logica, {})

  return (
    <div className="pa pg">
      <div className="atmo" />
      <main className="wrap z" style={{ paddingTop: 48, paddingBottom: 64, display: "flex", flexDirection: "column", gap: 40 }}>
        <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <span className="eb c-ouro">Protocolo Argent · Portal 1.0</span>
            <h1 className="dsp" style={{ fontSize: 80 }}>Biblioteca de componentes</h1>
          </div>
          <p style={{ fontSize: 18, maxWidth: 460, color: "#D9CDB8" }}>
            Metal pesado industrial com fogo. A brasa aparece só na ação principal de cada tela: se tudo brilha, nada brilha.
          </p>
        </header>
        <section aria-label="Paleta" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span className="mono c-ouro" style={{ fontSize: 15 }}>T-01</span>
            <h2 className="hc" style={{ fontSize: 26 }}>Paleta</h2>
            <div className="orn" style={{ flex: 1 }}><i /></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(124px, 100%), 1fr))", gap: 10 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#0E0C0B", border: "1px solid var(--linha2)" }} />
              <b style={{ fontSize: 15 }}>Preto Inferno</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#0E0C0B · fundo</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#1E1B1A", border: "1px solid var(--linha2)" }} />
              <b style={{ fontSize: 15 }}>Carvão</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#1E1B1A · cartões</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#8B0F0C" }} />
              <b style={{ fontSize: 15 }}>Sangue</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#8B0F0C · bordas</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#B3201B" }} />
              <b style={{ fontSize: 15 }}>Vermelho UAC</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#B3201B · seleção</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#E25822" }} />
              <b style={{ fontSize: 15 }}>Brasa</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#E25822 · ação</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#E8DCC8" }} />
              <b style={{ fontSize: 15 }}>Osso</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#E8DCC8 · texto</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#A89D92" }} />
              <b style={{ fontSize: 15 }}>Cinza osso</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#A89D92 · texto 2º</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#6B625C" }} />
              <b style={{ fontSize: 15 }}>Fumaça</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#6B625C · desativado</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#C9962A" }} />
              <b style={{ fontSize: 15 }}>Ouro Sentinela</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#C9962A · Argent</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#7FD6FF" }} />
              <b style={{ fontSize: 15 }}>Azul Urdak</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#7FD6FF · Maykr</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#6FCF4A" }} />
              <b style={{ fontSize: 15 }}>Verde Praetor</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#6FCF4A · PEP</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ height: 72, background: "#FF6A5C" }} />
              <b style={{ fontSize: 15 }}>Alerta</b>
              <span className="mono mut" style={{ fontSize: 14 }}>#FF6A5C · erro em texto</span>
            </div>
          </div>
          <p className="mut" style={{ fontSize: 15 }}>
            Cinza osso e Alerta foram acrescentados para texto pequeno: Fumaça e Vermelho UAC não passam AA sobre o fundo escuro.
          </p>
        </section>
        <section aria-label="Tipografia" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span className="mono c-ouro" style={{ fontSize: 15 }}>T-02</span>
            <h2 className="hc" style={{ fontSize: 26 }}>Tipografia</h2>
            <div className="orn" style={{ flex: 1 }}><i /></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 14 }}>
            <div className="pn metal" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 6 }}>
              <span className="eb">Títulos · Anton</span>
              <span className="dsp" style={{ fontSize: 56 }}>Fornalha</span>
            </div>
            <div className="pn metal" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 6 }}>
              <span className="eb">Interface · Barlow Condensed</span>
              <span className="hc" style={{ fontSize: 30 }}>Selar escolha</span>
              <span style={{ fontSize: 17 }}>Rótulos, navegação e textos curtos.</span>
            </div>
            <div className="pn metal" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 6 }}>
              <span className="eb">Lore · Lora</span>
              <span className="lore" style={{ fontSize: 20, fontStyle: "italic" }}>O calor chegou antes do som.</span>
            </div>
            <div className="pn metal" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 6 }}>
              <span className="eb">Números · JetBrains Mono</span>
              <span className="mono" style={{ fontSize: 34, fontWeight: 700 }}>PV 25 · CA 17</span>
            </div>
          </div>
        </section>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(620px, 100%), 1fr))", gap: 40 }}>
          <section aria-label="Botões" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>C-01</span>
              <h2 className="hc" style={{ fontSize: 26 }}>Botões</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div className="pn poco" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 18 }}>
              <span className="eb">Principal · brasa, texto preto</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button className="btn btn-p">Selar escolha</button>
                  <span className="mono mut" style={{ fontSize: 14 }}>normal</span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button className="btn btn-p is-hover">Selar escolha</button>
                  <span className="mono mut" style={{ fontSize: 14 }}>hover · brilho</span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button className="btn btn-p is-press">Selar escolha</button>
                  <span className="mono mut" style={{ fontSize: 14 }}>pressionado</span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button disabled className="btn btn-p">Selar escolha</button>
                  <span className="mono mut" style={{ fontSize: 14 }}>desativado</span>
                </span>
              </div>
              <span className="eb">Secundário · contorno osso</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button className="btn btn-s">Ver dossiê completo</button>
                  <span className="mono mut" style={{ fontSize: 14 }}>normal</span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button className="btn btn-s is-hover">Recuar</button>
                  <span className="mono mut" style={{ fontSize: 14 }}>hover</span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button disabled className="btn btn-s">Recuar</button>
                  <span className="mono mut" style={{ fontSize: 14 }}>desativado</span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button className="btn btn-g">Comparar</button>
                  <span className="mono mut" style={{ fontSize: 14 }}>fantasma</span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button aria-label="Fechar" className="ib">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                  </button>
                  <span className="mono mut" style={{ fontSize: 14 }}>ícone</span>
                </span>
              </div>
              <span className="eb">Tamanhos</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                <button className="btn btn-p btn-sm">40 px</button>
                <button className="btn btn-p">48 px</button>
                <button className="btn btn-p btn-lg">Comece a sua Jornada</button>
              </div>
            </div>
          </section>
          <section aria-label="Cartões de escolha" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>C-02</span>
              <h2 className="hc" style={{ fontSize: 26 }}>Cartões de escolha</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 18, padding: 8 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button className="pn heat" style={{ height: 330, border: "0", padding: "0", display: "flex", flexDirection: "column", textAlign: "left", cursor: "pointer" }}>
                  <span style={{ position: "relative", height: 170, overflow: "hidden" }}><img src="/img/ciborgue.jpg" alt="" className="img" /></span>
                  <span style={{ padding: 14, display: "flex", flexDirection: "column", gap: 6 }}>
                    <b className="hc" style={{ fontSize: 22 }}>Ciborgue</b>
                    <span className="mut" style={{ fontSize: 15 }}>Unidade biomecânica UAC</span>
                    <span style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                      <span className="chip">CON +2</span>
                      <span className="chip">+1 CA</span>
                    </span>
                  </span>
                </button>
                <span className="mono mut" style={{ fontSize: 14 }}>normal</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="mira m-brasa m-out">
                  <button aria-pressed="true" className="pn e-brasa w2" style={{ height: 330, border: "0", padding: "0", display: "flex", flexDirection: "column", textAlign: "left", cursor: "pointer", width: "100%" }}>
                    <span style={{ position: "relative", height: 170, overflow: "hidden" }}>
                      <img src="/img/maykr.jpg" alt="" className="img" style={{ objectPosition: "50% 25%" }} />
                    </span>
                    <span style={{ padding: 14, display: "flex", flexDirection: "column", gap: 6 }}>
                      <b className="hc glitch" style={{ fontSize: 22 }}>Maykr</b>
                      <span className="mut" style={{ fontSize: 15 }}>Anjos de tecnologia dourada</span>
                      <span style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        <span className="chip urdak">INT +2</span>
                        <span className="chip urdak">CAR +1</span>
                      </span>
                    </span>
                  </button>
                </div>
                <span className="mono mut" style={{ fontSize: 14 }}>selecionado · brasa + mira + glitch 150 ms</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div aria-label="Opção bloqueada" className="pn static" style={{ height: 330, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" strokeWidth="2" aria-hidden="true" style={{ position: "relative" }}>
                    <path d="M6 11h12v10H6Z" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                  <b className="hc c-alerta" style={{ position: "relative", fontSize: 20 }}>Bloqueado</b>
                  <span style={{ position: "relative", fontSize: 15, textAlign: "center", padding: "0 12px" }}>O Mestre libera quando a hora chegar.</span>
                </div>
                <span className="mono mut" style={{ fontSize: 14 }}>bloqueado · estática + cadeado</span>
              </div>
            </div>
          </section>
          <section aria-label="Barra de progresso" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>C-03</span>
              <h2 className="hc" style={{ fontSize: 26 }}>Barra de progresso</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div className="pn poco" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="ammo" style={{ '--n': "6" }}>
                <div className="sg ok">
                  <div className="sh" />
                  <span className="lb">
                    <b>1</b>
                    Raça
                  </span>
                </div>
                <div className="sg ok">
                  <div className="sh" />
                  <span className="lb">
                    <b>2</b>
                    Origem
                  </span>
                </div>
                <div className="sg cur">
                  <div className="sh" />
                  <span className="lb">
                    <b>3</b>
                    Classe
                  </span>
                </div>
                <div className="sg">
                  <div className="sh" />
                  <span className="lb">
                    <b>4</b>
                    Atributos
                  </span>
                </div>
                <div className="sg off">
                  <div className="sh" />
                  <span className="lb">
                    <b>–</b>
                    Treino
                  </span>
                </div>
                <div className="sg">
                  <div className="sh" />
                  <span className="lb">
                    <b>5</b>
                    Juramento
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 18, fontSize: 15 }}>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <i style={{ width: 22, height: 10, background: "linear-gradient(180deg, #E8B954, #9A6A1C)" }} />
                  concluído, aceso
                </span>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <i style={{ width: 22, height: 10, background: "var(--brasa)" }} />
                  atual, pisca
                </span>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <i style={{ width: 22, height: 10, background: "#2A2523" }} />
                  a fazer
                </span>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <i style={{ width: 22, height: 10, background: "repeating-linear-gradient(135deg, #1A1716 0 4px, #24201E 4px 8px)" }} />
                  não se aplica, some da barra
                </span>
              </div>
            </div>
          </section>
          <section aria-label="Cartão de regra" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>C-04</span>
              <h2 className="hc" style={{ fontSize: 26 }}>Cartão de regra</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 26, alignItems: "flex-start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <span style={{ fontSize: 18 }}>
                  {"O inimigo está "}
                  <span className="term">Vacilante</span>
                  .
                </span>
                <div className="rc">
                  <b className="rc-t">Vacilante</b>
                  <p>
                    Com 15% ou menos dos PV, uma criatura de grau Capitão ou inferior para, cambaleando. Hora de executar.
                  </p>
                  <div className="src">Guia do Combatente, cap. 2</div>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <span style={{ fontSize: 18 }}>
                  {"Sua "}
                  <span className="term">CA</span>
                  {" é 17."}
                </span>
                <div className="rc">
                  <b className="rc-t">Classe de Armadura</b>
                  <p>CA 17 = Armadura de Combate 16 + Estilo Defesa 1.</p>
                  <div className="src">Guia do Combatente, cap. 6</div>
                </div>
              </div>
            </div>
          </section>
          <section aria-label="HUD do combatente" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>C-05</span>
              <h2 className="hc" style={{ fontSize: 26 }}>HUD do combatente</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "flex-start" }}>
              <div className="pn metal e-sangue" style={{ flex: "1 1 340px", maxWidth: 400, padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div className="mira m-ouro" style={{ '--ml': "10px", width: 64, height: 78, flex: "none", overflow: "hidden" }}>
                    <img src="/img/humanos.jpg" alt="Retrato" className="img" style={{ transform: "scale(2.6)", transformOrigin: "22% 54%" }} />
                  </div>
                  <span>
                    <b className="hc" style={{ fontSize: 22, display: "block" }}>Rhea Vance</b>
                    <span className="mut" style={{ fontSize: 15 }}>Humana · Fuzileira · nv 3</span>
                  </span>
                </div>
                <div className="sbar">
                  <span className="k">PV</span>
                  <span className="trk lg"><b style={{ width: "72%" }} /></span>
                  <span className="v">18/25</span>
                </div>
                <div className="sbar">
                  <span className="k">PEP</span>
                  <span className="trk pep"><b style={{ width: "43%" }} /></span>
                  <span className="v">3/7</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "auto repeat(3, minmax(0, 1fr))", gap: 6, alignItems: "stretch" }}>
                  <span className="shield">
                    <b>17</b>
                    <span>CA</span>
                  </span>
                  <div className="at" style={{ justifyContent: "center" }}>
                    <span className="k">FOR</span>
                    <span className="v" style={{ fontSize: 20 }}>13</span>
                  </div>
                  <div className="at" style={{ justifyContent: "center" }}>
                    <span className="k">DES</span>
                    <span className="v" style={{ fontSize: 20 }}>15</span>
                  </div>
                  <div className="at" style={{ justifyContent: "center" }}>
                    <span className="k">CON</span>
                    <span className="v" style={{ fontSize: 20 }}>13</span>
                  </div>
                </div>
                <span className="c-alerta" style={{ fontSize: 15 }}>Aviso: PEP abaixo da metade.</span>
              </div>
              <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="eb">Versão celular · barra recolhível</span>
                <div style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 60, padding: "0 14px", background: "#110F0E", borderTop: "1px solid var(--sangue)" }}>
                  <b className="eb" style={{ color: "var(--osso)" }}>HUD</b>
                  <span style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
                    <span className="trk" style={{ height: 9 }}><b style={{ width: "72%" }} /></span>
                    <span className="trk pep" style={{ height: 9 }}><b style={{ width: "43%" }} /></span>
                  </span>
                  <span className="shield" style={{ width: 42, height: 48 }}><b style={{ fontSize: 16 }}>17</b></span>
                </div>
              </div>
            </div>
          </section>
          <section aria-label="Rolador de dados" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>C-06</span>
              <h2 className="hc" style={{ fontSize: 26 }}>Rolador de dados</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div className="pn metal e-sangue" style={{ padding: 22, display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center" }}>
              <div style={{ width: 150, height: 150, flex: "none", display: "grid", placeItems: "center", position: "relative" }}>
                <svg width="150" height="150" viewBox="0 0 100 100" aria-hidden="true" style={{ position: "absolute", inset: "0" }}>
                  <path d={v.forma} fill="#1E1B1A" stroke="#E8DCC8" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d={v.facetas} fill="none" stroke="rgba(232,220,200,.3)" strokeWidth="1" />
                </svg>
                <span className="mono" style={sx(`position: relative; font-size: 38px; font-weight: 700; color: ${v.corRes}`)}>{v.face}</span>
              </div>
              <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 12 }}>
                <div role="radiogroup" aria-label="Tipo de dado" style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {vf(v.dados, (d, d_i) => (
                    <Fragment key={d_i}>
                      <button role="radio" aria-checked={d.sel} onClick={d.click} style={sx(`min-width: 52px; min-height: 44px; border: 1px solid ${d.borda}; background: ${d.bg}; color: var(--osso); font-family: var(--f-mono); font-size: 16px; font-weight: 700; cursor: pointer`)}>
                        d
                        {d.f}
                      </button>
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span className="eb">Modificador</span>
                  <span className="ctr">
                    <button onClick={v.modMenos} aria-label="Diminuir modificador">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                    </button>
                    <span className="n">{v.modTxt}</span>
                    <button onClick={v.modMais} aria-label="Aumentar modificador">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                    </button>
                  </span>
                  <button onClick={v.rolar} className="btn btn-p">Rolar</button>
                </div>
                <span role="status" aria-live="polite" className="mono" style={{ fontSize: 20, fontWeight: 700 }}>{v.linha}</span>
              </div>
              <div style={{ flex: "1 1 200px", display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="eb">Registro da rolagem</span>
                {vf(v.log, (l, l_i) => (
                  <Fragment key={l_i}>
                    <span className="mono mut" style={{ fontSize: 14 }}>{l}</span>
                  </Fragment>
                ))}
              </div>
            </div>
          </section>
          <section aria-label="Campos e controles" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>C-07</span>
              <h2 className="hc" style={{ fontSize: 26 }}>Campos, abas e contadores</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div className="pn poco" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
                <div className="fld">
                  <label htmlFor="c1">Normal</label>
                  <input id="c1" placeholder="Nome do combatente" className="inp" />
                </div>
                <div className="fld">
                  <label htmlFor="c2">Foco</label>
                  <input id="c2" defaultValue="Rhea Vance" className="inp" style={{ borderColor: "var(--brasa)" }} />
                </div>
                <div className="fld">
                  <label htmlFor="c3">Erro</label>
                  <input id="c3" className="inp" style={{ borderColor: "var(--alerta)" }} />
                  <span className="c-alerta" style={{ fontSize: 14 }}>Até os condenados têm nome.</span>
                </div>
              </div>
              <div className="tabs">
                <button className="tab on">Combate</button>
                <button className="tab">Perícias</button>
                <button className="tab">Arsenal</button>
                <button className="tab">História</button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
                <span className="ctr">
                  <button aria-label="Menos">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                  </button>
                  <span className="n">9/15</span>
                  <button aria-label="Mais">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  </button>
                </span>
                <button aria-pressed="true" className="sw on">
                  <i />
                  Modo sessão
                </button>
                <span className="chip">CHIP</span>
                <span className="chip ouro">OURO</span>
                <span className="chip urdak">URDAK</span>
                <span className="chip neg">FOR −1</span>
                <span className="tag">Comando</span>
                <span className="tag ok">Aprovado</span>
                <span className="tag dim">Rascunho</span>
                <span className="live">Ao vivo</span>
              </div>
              <nav aria-label="Exemplo de migalhas" className="crumbs">
                <span>TERMINAL</span>
                <span aria-hidden="true">›</span>
                <span>RECRUTAMENTO</span>
                <span aria-hidden="true">›</span>
                <span>RAÇAS</span>
                <span aria-hidden="true">›</span>
                <b aria-current="page">MAYKR</b>
              </nav>
            </div>
          </section>
          <section aria-label="Avisos e transições" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>C-08</span>
              <h2 className="hc" style={{ fontSize: 26 }}>Avisos e transição slipgate</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div role="status" className="toast">
              <span className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg>
              </span>
              Combatente registrado. O Inferno foi avisado.
            </div>
            <div role="alert" className="toast err">
              <span className="ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <path d="M12 3 22 21H2Z" />
                  <path d="M12 10v5M12 17v1" />
                </svg>
              </span>
              Configuração instável: um atributo passou de 17.
            </div>
            <div className="slip pn poco" style={{ height: 180, display: "grid", placeItems: "center" }}>
              <span className="eb" style={{ position: "relative", zIndex: 4, color: "var(--osso)" }}>Entrada de página · abertura de slipgate · até 350 ms</span>
            </div>
          </section>
          <section aria-label="Gaveta, foto e linha do tempo" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="mono c-ouro" style={{ fontSize: 15 }}>C-09</span>
              <h2 className="hc" style={{ fontSize: 26 }}>Gaveta, envio de foto, linha do tempo</h2>
              <div className="orn" style={{ flex: 1 }}><i /></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>
              <div style={{ position: "relative", height: 220, background: "#141110", border: "1px solid var(--linha)", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: "0", background: "rgba(5,4,4,.55)" }} />
                <div style={{ position: "absolute", top: "0", right: "0", bottom: "0", width: "40%", background: "#0B0A09", borderLeft: "1px solid var(--sangue)", padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
                  <span className="eb c-urdak">Dossiê completo</span>
                  <span className="hc" style={{ fontSize: 20 }}>Maykr</span>
                  <span className="sk" style={{ height: 10 }} />
                  <span className="sk" style={{ height: 10, width: "80%" }} />
                </div>
                <span className="mono mut" style={{ position: "absolute", left: 12, bottom: 10, fontSize: 14 }}>GAVETA · 40% · ESC FECHA</span>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <div className="drop" style={{ flex: 1, height: 220 }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M12 16V4M7 9l5-5 5 5" />
                    <path d="M4 16v4h16v-4" />
                  </svg>
                  <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--osso)" }}>Arraste a foto</span>
                </div>
                <div className="mira m-ouro" style={{ '--ml': "14px", width: 150, height: 220, overflow: "hidden" }}>
                  <img src="/img/humanos.jpg" alt="Recorte com filtro cor de HUD" className="img" style={{ transform: "scale(2.6)", transformOrigin: "22% 54%", filter: "sepia(1) hue-rotate(-20deg) saturate(2.4) brightness(.9)" }} />
                  <div className="scan" style={{ opacity: 0.5 }} />
                </div>
              </div>
            </div>
            <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", padding: "10px 0" }}>
              <div style={{ position: "absolute", left: "10%", right: "10%", top: 21, height: 2, background: "linear-gradient(90deg, #C9962A 50%, #3A3431 50%)" }} />
              <span style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <i style={{ width: 24, height: 24, transform: "rotate(45deg)", background: "#3A2A0C", border: "2px solid var(--ouro)" }} />
                <span className="mono" style={{ fontSize: 14 }}>NV 1</span>
              </span>
              <span style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <i style={{ width: 24, height: 24, transform: "rotate(45deg)", background: "#3A2A0C", border: "2px solid var(--ouro)" }} />
                <span className="mono" style={{ fontSize: 14 }}>NV 2</span>
              </span>
              <span style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <i style={{ width: 24, height: 24, transform: "rotate(45deg)", background: "var(--uac)", border: "2px solid var(--osso)" }} />
                <span className="mono" style={{ fontSize: 14 }}>NV 3</span>
              </span>
              <span style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <i style={{ width: 24, height: 24, transform: "rotate(45deg)", background: "#141110", border: "2px dashed var(--fumaca)" }} />
                <span className="mono mut" style={{ fontSize: 14 }}>NV 4 · PV 25 → 32</span>
              </span>
              <span style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <i style={{ width: 24, height: 24, transform: "rotate(45deg)", background: "#141110", border: "2px dashed var(--fumaca)" }} />
                <span className="mono mut" style={{ fontSize: 14 }}>NV 5</span>
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
