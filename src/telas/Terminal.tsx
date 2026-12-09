'use client'
import Arte from '@/components/Arte'
import ImportarCampanha from '@/components/ImportarCampanha'
import Retrato from '@/components/Retrato'
import { contagemCodex } from '@/lib/codex'
import { cx } from '@/lib/cx'
import { useVivo } from '@/lib/vivo'
import { ORIGEM, RACA } from '@/rules/dados'
import { derivar, rotulo, sinal } from '@/rules/motor'
import { niveisPendentes, pmAtual, store } from '@/store'
import { useTitulo } from '@/lib/titulo'

export default function Terminal() {
  useVivo(store)
  useTitulo('Terminal')
  const c = store.campanha
  const hoje = new Date().toLocaleDateString('pt-BR').split('/').join('.')
  const fichas = store.combatentes.map((p) => ({ p, d: derivar(p), origem: p.raca ? ORIGEM[RACA[p.raca].origem].nome : '', pend: niveisPendentes(p) }))
  const k = contagemCodex(store.papel)
  const revelados = k.demonios.revelados + k.maykr.revelados + k.uac.revelados + k.aliados.revelados

  return (
    <div className="pa pg">
      <div className="atmo" />
      <div aria-hidden="true" className="embers">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <main className="wrap z" style={{ paddingTop: 26, paddingBottom: 48, display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
          <p className="lore" style={{ fontSize: 20, fontStyle: "italic", color: "var(--osso)" }}>O Inferno não espera. Registre seu combatente.</p>
          <p className="mono mut" style={{ fontSize: 14 }}>
            {"TERMINAL UAC-ARG/01 · SINAL ESTÁVEL · "}
            {hoje}
          </p>
        </div>
        <section aria-label="Campanha em curso" style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
          <div className="pn e-sangue" style={{ '--cut': "22px", flex: "3 1 640px", minHeight: 430, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
            <span style={{ position: "absolute", inset: "0", zIndex: 0 }}>
              <Arte src="/img/inferno.jpg" alt="Fornalhas do Inferno sob céu de brasa" w={1600} h={900} eager />
            </span>
            <div className="fade-l" style={{ zIndex: 0 }} />
            <div className="scan" style={{ zIndex: 0, opacity: 0.5 }} />
            <div style={{ position: "relative", padding: "clamp(20px, 4vw, 36px) clamp(18px, 4vw, 40px)", display: "flex", flexDirection: "column", gap: 16, maxWidth: 640 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span className="tag">Campanha em curso</span>
                <span className="eb" style={{ color: "var(--osso)" }}>
                  {"Ato "}
                  {c.ato}
                  {" · Capítulo "}
                  {c.capitulo}
                </span>
              </div>
              <h1 className={cx("dsp dsp-hero", { mut: !c.titulo })} style={{ maxWidth: "8em" }}>{c.titulo || 'A guerra ainda não começou'}</h1>
              <p className="lore" style={{ fontSize: 18, maxWidth: 520, color: "var(--osso-2)" }}>{c.resumo || 'O Mestre abre o primeiro capítulo quando a mesa estiver pronta.'}</p>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 24, marginTop: 6 }}>
                <div>
                  <div className="eb">Nível do grupo</div>
                  <div className="mono" style={{ fontSize: 30, fontWeight: 700 }}>{String(c.nivelGrupo).padStart(2, '0')}</div>
                </div>
                <div style={{ width: 1, height: 44, background: "var(--linha2)" }} />
                <div>
                  <div className="eb">Próxima sessão</div>
                  <div className="mono" style={{ fontSize: 18, fontWeight: 700 }}>{c.proximaSessao || '—'}</div>
                </div>
                <a href="/cronica" className="btn btn-s" style={{ marginLeft: 8 }}>
                  Ver Crônica
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
                </a>
              </div>
            </div>
          </div>
          <aside aria-label="Ordens do dia" className="pn metal" style={{ flex: "1 1 300px", padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <h2 className="hc" style={{ fontSize: 22 }}>Ordens do dia</h2>
              <span className="mono mut" style={{ fontSize: 14 }}>MESTRE</span>
            </div>
            <div className="orn"><i /></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div className="eb">Próxima sessão</div>
              <p style={{ fontSize: 18, fontWeight: 600 }}>{c.proximaSessaoLonga || c.proximaSessao || 'Nenhuma sessão marcada.'}</p>
            </div>
            <div className="hr" />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div className="eb">Desde a última</div>
              <p className={cx({ mut: !c.desdeAUltima })} style={{ fontSize: 17 }}>{c.desdeAUltima || 'Nada registrado ainda.'}</p>
            </div>
            <div className="hr" />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div className="eb">Liberado</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {!!c.interludio && <span className="chip ouro">
                  Interlúdio · +
                  {c.interludio}
                  {" "}
                  {c.interludio > 1 ? 'níveis' : 'nível'}
                </span>}
                {!!revelados && <span className="chip">
                  {"Codex · "}
                  {revelados}
                  {" "}
                  {revelados > 1 ? 'arquivos revelados' : 'arquivo revelado'}
                </span>}
                {!!c.marcos.visivel && <span className="chip">
                  {"Pontos de Marco · "}
                  {pmAtual()}
                  {" PM"}
                </span>}
                {!!(!c.interludio && !revelados && !c.marcos.visivel) && <span className="mut" style={{ fontSize: 15 }}>Nada liberado ainda.</span>}
              </div>
            </div>
            {!!c.aviso && <>
              <div className="hr" />
              <p className="lore" style={{ fontSize: 16, fontStyle: "italic", color: "var(--osso-2)" }}>
                “
                {c.aviso}
                ”
              </p>
            </>}
            {!!(store.papel !== 'mestre') && <>
              <div className="hr" />
              <ImportarCampanha />
            </>}
          </aside>
        </section>
        <section aria-label="Portas do site" style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
          <a href="/recrutamento" className="heat" style={{ flex: "2 1 440px", minWidth: "0", display: "block" }}>
            <div className="pn e-brasa mira m-brasa" style={{ '--cut': "20px", '--mi': "14px", height: 300, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <span style={{ position: "absolute", inset: "0" }}>
                <Arte src="/img/humanos.jpg" alt="Combatentes humanos da UAC" pos="50% 30%" w={1600} h={900} />
              </span>
              <div className="fade-b" />
              <div style={{ position: "relative", padding: "clamp(18px, 4vw, 26px) clamp(16px, 4vw, 28px)", display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <span className="mono c-brasa" style={{ fontSize: 14 }}>P-01</span>
                  <h3 className="dsp" style={{ fontSize: 44 }}>Recrutamento</h3>
                  <p style={{ fontSize: 18, color: "var(--osso-2)" }}>Forje um novo combatente.</p>
                </div>
                <span className="btn btn-p">
                  Entrar
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
                </span>
              </div>
            </div>
          </a>
          <a href="/livro" className="heat" style={{ flex: "1 1 210px", display: "block" }}>
            <div className="pn" style={{ height: 300, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <span style={{ position: "absolute", inset: "0" }}>
                <Arte src="/img/argent-dnur.jpg" alt="Fortaleza de Argent D'Nur sob tempestade" pos="30% 50%" w={1600} h={900} />
              </span>
              <div className="fade-b" />
              {!!c.aoVivo && <>
                <span className="live" style={{ position: "absolute", top: 18, left: 18, padding: "6px 10px", background: "rgba(10,9,8,.85)" }}>Ao vivo</span>
              </>}
              <div style={{ position: "relative", padding: 22, display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="mono mut" style={{ fontSize: 14 }}>P-02</span>
                <h3 className="hc" style={{ fontSize: 32 }}>Livro</h3>
                <p style={{ fontSize: 17, color: "var(--osso-2)" }}>A guerra, contada.</p>
              </div>
            </div>
          </a>
          <a href="/codex" className="heat" style={{ flex: "1 1 210px", display: "block" }}>
            <div className="pn" style={{ height: 300, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <span style={{ position: "absolute", inset: "0" }}>
                <Arte src="/img/pacote/sem-faixa/r04-demonio-insurgente.jpg" alt="Demônios do Inferno" pos="50% 25%" />
              </span>
              <div className="fade-b" />
              <div style={{ position: "relative", padding: 22, display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="mono mut" style={{ fontSize: 14 }}>P-03</span>
                <h3 className="hc" style={{ fontSize: 32 }}>Codex</h3>
                <p style={{ fontSize: 17, color: "var(--osso-2)" }}>Conheça o que você vai matar.</p>
              </div>
            </div>
          </a>
          <a href="/cronica" className="heat" style={{ flex: "1 1 210px", display: "block" }}>
            <div className="pn" style={{ height: 300, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <span style={{ position: "absolute", inset: "0" }}>
                <Arte src="/img/terra.jpg" alt="A Terra vista do espaço, marcada por focos de fogo" pos="70% 50%" w={1600} h={900} />
              </span>
              <div className="fade-b" />
              <div style={{ position: "relative", padding: 22, display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="mono mut" style={{ fontSize: 14 }}>P-04</span>
                <h3 className="hc" style={{ fontSize: 32 }}>Crônica</h3>
                <p style={{ fontSize: 17, color: "var(--osso-2)" }}>Onde a guerra está agora.</p>
              </div>
            </div>
          </a>
          <a href="/arquivos" className="heat" style={{ flex: "1 1 210px", display: "block" }}>
            <div className="pn metal" style={{ height: 300, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <span aria-hidden="true" style={{ position: "absolute", left: "6%", right: "6%", top: "18%", height: "34%", transform: "rotate(-6deg)", opacity: 0.9 }}>
                <Arte src="/img/pacote/a02-escopeta-de-combate.jpg" alt="" w={850} h={280} poco />
              </span>
              <div className="fade-b" />
              <div style={{ position: "relative", padding: 22, display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="mono mut" style={{ fontSize: 14 }}>P-05</span>
                <h3 className="hc" style={{ fontSize: 32 }}>Arquivos</h3>
                <p style={{ fontSize: 17, color: "var(--osso-2)" }}>Conhecimento é munição.</p>
              </div>
            </div>
          </a>
        </section>
        <section aria-label="Meus Combatentes" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <h2 className="hc" style={{ fontSize: 24 }}>Meus Combatentes</h2>
            <div className="orn" style={{ flex: 1 }}><i /></div>
            {!!fichas.length && <a href="/combatentes" className="btn btn-g btn-sm">Ver todos</a>}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            {!!(!fichas.length && !store.rascunho) && <p className="mut" style={{ flex: "1 1 380px", fontSize: 18, alignSelf: "center" }}>Nenhum combatente registrado.</p>}
            {(fichas).map((f) => (
              <a key={f.p.id} href={'/combatentes/' + f.p.id} className="pn metal heat" style={{ flex: "1 1 380px", display: "flex", gap: 18, padding: 14, alignItems: "center" }}>
                <Retrato p={f.p} style={{ width: 96, height: 116, flex: "none" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: "0", flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <h3 className="hc" style={{ fontSize: 24 }}>{f.p.nome}</h3>
                    <span className={cx("tag", f.p.status === 'aprovado' ? 'ok' : 'gold')}>{f.p.status === 'aprovado' ? 'Aprovado' : 'Aguardando o Mestre'}</span>
                  </div>
                  <p className="mut" style={{ fontSize: 16 }}>
                    {f.d.rotulo}
                    {" · "}
                    {f.origem}
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <span className="chip">
                      {"NÍVEL "}
                      {f.p.nivel}
                    </span>
                    <span className="chip ouro">
                      {"Honra "}
                      {sinal(f.p.honra)}
                      {" · "}
                      {f.d.honra.faixa}
                    </span>
                    {!!f.pend && <span className="chip praetor">
                      Interlúdio +
                      {f.pend}
                    </span>}
                  </div>
                </div>
              </a>
            ))}
            {!!store.rascunho && <a href="/recrutamento/jornada" className="pn metal heat" style={{ flex: "1 1 380px", display: "flex", gap: 18, padding: 14, alignItems: "center" }}>
              <Retrato p={store.rascunho} style={{ width: 96, height: 116, flex: "none", border: "1px dashed var(--linha2)" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: "0", flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <h3 className={cx("hc", { mut: !store.rascunho.nome })} style={{ fontSize: 24 }}>{store.rascunho.nome || 'Sem nome'}</h3>
                  <span className="tag dim">Rascunho</span>
                </div>
                <p className="mut" style={{ fontSize: 16 }}>
                  {rotulo(store.rascunho) || 'Raça a definir'}
                  {" · passo "}
                  {store.rascunho.passo}
                </p>
                <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: ".14em", textTransform: "uppercase" }}>Continuar de onde parou ›</span>
              </div>
            </a>}
            <a href="/recrutamento" className="drop heat" style={{ flex: "1 1 260px", minHeight: 144 }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: ".16em", textTransform: "uppercase" }}>Novo combatente</span>
            </a>
          </div>
        </section>
        <footer className="mono mut" style={{ fontSize: 14, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", paddingTop: 6 }}>
          <span>PROTOCOLO ARGENT · PORTAL 1.0</span>
          <span>PROJETO DE FÃ · SEM FINS COMERCIAIS</span>
        </footer>
      </main>
    </div>
  )
}
