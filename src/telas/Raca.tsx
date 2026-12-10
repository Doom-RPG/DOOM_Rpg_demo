'use client'
import { vf } from '@/lib/cx'
import { Fragment, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Arte from '@/components/Arte'
import Gaveta from '@/components/Gaveta'
import Termo from '@/components/Termo'
import { cx, sx } from '@/lib/cx'
import { aplicarRaca, rascunhoAtual } from '@/lib/jornada'
import { useLocal, useVivo } from '@/lib/vivo'
import { ATRS, ORIGEM, PERICIA, RACA, RACAS, type Atr, type RacaId } from '@/rules/dados'
import { store } from '@/store'
import NaoEncontrado from '@/telas/NaoEncontrado'
import { useTitulo } from '@/lib/titulo'

const RODA = [[78, 2], [150, 55], [123, 139], [33, 139], [6, 55]]
type Raca = (typeof RACAS)[number]
const chipsAtr = (x: Raca) =>
  ATRS.filter((a) => x.ajustes[a]).map((a) => ({ txt: `${a} ${x.ajustes[a]! > 0 ? '+' : '−'}${Math.abs(x.ajustes[a]!)}`, neg: x.ajustes[a]! < 0 }))
const desl = (x: Raca) => `DESL. ${String(x.desl).replace('.', ',')} M`

export default function Raca() {
  useVivo(store)
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const l = useLocal(() => ({ gaveta: false, comparar: null as RacaId | null }))
  const r = RACA[params.id as RacaId]
  useTitulo(r ? `${r.nome} · Raças` : null)
  const i = RACAS.findIndex((x) => x.id === r?.id)
  const outra = l.comparar ? RACA[l.comparar] : null
  const origem = r ? ORIGEM[r.origem] : (null as never)
  const viz = (d: number) => RACAS[(i + d + RACAS.length) % RACAS.length]
  const ir = (id: string) => router.push('/recrutamento/racas/' + id)
  const dif = (a: Atr) => (outra ? (r.ajustes[a] ?? 0) !== (outra.ajustes[a] ?? 0) : false)

  function escolher() {
    aplicarRaca(rascunhoAtual(), r.id)
    store.vindoDaJornada = false
    router.push('/recrutamento/jornada')
  }
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return
      if (e.key === 'q' || e.key === 'Q' || e.key === 'ArrowRight') ir(viz(1).id)
      if (e.key === 'ArrowLeft') ir(viz(-1).id)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })

  return (
    <>
    {!r ? <NaoEncontrado /> : <div className="pa pg">
      <div className="atmo" style={sx(`background: radial-gradient(70% 45% at 70% 10%, rgba(${r.acento.rgb},.10), transparent 70%), radial-gradient(90% 50% at 50% 106%, rgba(226,88,34,.14), transparent 62%), var(--inferno)`)} />
      <main className="wrap z" style={{ paddingTop: 20, paddingBottom: 48, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <nav aria-label="Caminho" className="crumbs">
            <a href="/">TERMINAL</a>
            <span aria-hidden="true">›</span>
            <a href="/recrutamento">RECRUTAMENTO</a>
            <span aria-hidden="true">›</span>
            <a href="/recrutamento/racas/humano">RAÇAS</a>
            <span aria-hidden="true">›</span>
            <b aria-current="page">{r.curto.toUpperCase()}</b>
          </nav>
          {!!store.vindoDaJornada && <span className="tag ice">Vindo da Jornada · passo 1</span>}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "flex-start" }}>
          <aside aria-label="Lista de raças" style={{ flex: "0 1 236px", display: "flex", flexDirection: "column", gap: 18, minWidth: 200 }}>
            <span className="eb">
              {"Raças · "}
              {RACAS.length}
            </span>
            <ul style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {(RACAS).map((x) => (
                <li key={x.id}>
                  <a href={'/recrutamento/racas/' + x.id} aria-current={x.id === r.id ? 'page' : undefined} style={sx({ display: "flex", alignItems: "center", gap: 12, minHeight: 48, padding: "0 12px" }, x.id === r.id ? `color: var(--osso); background: linear-gradient(90deg, rgba(${x.acento.rgb},.14), transparent); box-shadow: inset 2px 0 0 ${x.acento.cor}` : 'color: var(--cinza)')}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={x.id === r.id ? `rgb(${x.acento.rgb})` : 'currentColor'} strokeWidth="2" aria-hidden="true"><path d={x.icone} /></svg>
                    <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: ".1em", textTransform: "uppercase" }}>{x.nome}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="hr" />
            <span className="eb">Roda de seleção</span>
            <div role="group" aria-label="Roda de seleção de raças" style={{ position: "relative", width: 200, height: 200, margin: "0 auto" }}>
              <div style={{ position: "absolute", inset: 6, borderRadius: "50%", border: "1px dashed var(--linha2)" }} />
              <div style={sx({ position: "absolute", inset: 38, borderRadius: "50%", border: "1px solid var(--linha)", display: "grid", placeItems: "center", textAlign: "center" }, `background: radial-gradient(circle, rgba(${r.acento.rgb},.14), transparent 70%)`)}>
                <span>
                  <span className="mono mut" style={{ fontSize: 14, display: "block" }}>
                    {i + 1}
                    {" / "}
                    {RACAS.length}
                  </span>
                  <b className="hc" style={sx({ fontSize: 22 }, { color: r.acento.cor })}>{r.curto}</b>
                </span>
              </div>
              {vf(RACAS, (x, k) => (
                <button key={x.id} aria-label={x.nome + (x.id === r.id ? ', selecionado' : '')} aria-pressed={x.id === r.id} onClick={() => { ir(x.id) }} className="ib" style={sx({ position: "absolute", background: "var(--inferno)" }, `left: ${RODA[k][0]}px; top: ${RODA[k][1]}px;` + (x.id === r.id ? `border-color: rgb(${x.acento.rgb}); box-shadow: 0 0 16px rgba(${x.acento.rgb},.45)` : ''))}>
                  <svg viewBox="0 0 24 24" fill="none" stroke={x.id === r.id ? `rgb(${x.acento.rgb})` : 'currentColor'} strokeWidth="2" aria-hidden="true"><path d={x.icone} /></svg>
                </button>
              ))}
            </div>
            <p className="mut" style={{ fontSize: 15, textAlign: "center" }}>Tecle Q para girar a roda</p>
          </aside>
          <div style={{ flex: "999 1 640px", minWidth: "0", display: "flex", flexDirection: "column", gap: 20 }}>
            <section aria-label="Apresentação" className={cx("pn", r.acento.borda)} style={{ '--cut': "24px", minHeight: "clamp(380px, 52vh, 500px)", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <span style={{ position: "absolute", inset: "0" }}><Arte key={r.id} src={r.imgArte} alt={r.nome} pos={r.imgPos} eager /></span>
              <div className="fade-l" />
              <div className="scan" style={{ opacity: 0.35 }} />
              <div style={{ position: "relative", padding: "clamp(20px, 4vw, 36px) clamp(18px, 4vw, 40px)", display: "flex", flexDirection: "column", gap: 14, maxWidth: 600 }}>
                <span className="eb" style={sx({ color: r.acento.cor })}>{r.epiteto}</span>
                <h1 className="dsp" style={sx({ lineHeight: 0.86 }, { fontSize: r.nome.length > 8 ? 'clamp(44px, 7vw, 84px)' : 'clamp(64px, 11vw, 120px)' })}>{r.nome}</h1>
                <p className="lore" style={{ fontSize: 18, color: "var(--osso-2)" }}>{r.intro}</p>
              </div>
              <div style={{ position: "absolute", right: 20, bottom: 20, display: "flex", gap: 8 }}>
                <button aria-label={'Raça anterior: ' + viz(-1).nome} onClick={() => { ir(viz(-1).id) }} className="ib" style={{ background: "rgba(10,9,8,.8)" }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
                </button>
                <button aria-label={'Próxima raça: ' + viz(1).nome} onClick={() => { ir(viz(1).id) }} className="ib" style={{ background: "rgba(10,9,8,.8)" }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
                </button>
              </div>
            </section>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "stretch" }}>
              <section aria-label="Resumo de jogo" className="pn metal" style={{ flex: "2 1 520px", padding: 26, display: "flex", flexDirection: "column", gap: 18, minWidth: "0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <h2 className="hc" style={{ fontSize: 24 }}>Resumo de jogo</h2>
                  <span className="mono mut" style={{ fontSize: 14 }}>GUIA DO COMBATENTE · CAP. 3</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {(chipsAtr(r)).map((c) => (
                    <span key={c.txt} className={cx("chip", c.neg ? 'neg' : r.acento.chip)}>{c.txt}</span>
                  ))}
                  {!!r.ajusteNota && <span className={cx("chip", r.acento.chip)}>{r.ajusteNota.toUpperCase()}</span>}
                  <span className="chip">{desl(r)}</span>
                  {!!r.deslNota && <span className="chip">{r.deslNota.toUpperCase()}</span>}
                  {(r.pericias).map((s) => (
                    <span key={s} className="chip">{PERICIA[s].nome}</span>
                  ))}
                  <span className="chip ouro">
                    {"HONRA INICIAL "}
                    {r.honra > 0 ? '+' : ''}
                    {r.honra}
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
                  <div style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: 10 }}>
                    <span className="eb c-praetor">Forças</span>
                    {(r.fortes).map((t) => (
                      <p key={t.nome} style={{ fontSize: 17 }}>
                        <b>
                          <Termo titulo={t.nome} texto={t.texto} fonte="Guia do Combatente, cap. 3">{t.nome}</Termo>
                          .
                        </b>
                        {" "}
                        {t.resumo}
                      </p>
                    ))}
                  </div>
                  <div style={{ width: 1, background: "var(--linha)" }} />
                  <div style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: 10 }}>
                    <span className="eb c-alerta">Fraquezas</span>
                    {(r.fracos).map((t) => (
                      <p key={t.nome} style={{ fontSize: 17 }}>
                        <b>
                          <Termo titulo={t.nome} texto={t.texto} fonte="Guia do Combatente, cap. 3">{t.nome}</Termo>
                          .
                        </b>
                        {" "}
                        {t.resumo}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="hr" />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                  <button onClick={escolher} className="btn btn-p btn-lg">Escolher esta raça</button>
                  <button onClick={() => { l.gaveta = true }} className="btn btn-s on-carvao">Ver dossiê completo</button>
                  <button onClick={() => { l.comparar = l.comparar ? null : viz(1).id }} className="btn btn-g">{l.comparar ? 'Fechar comparação' : 'Comparar'}</button>
                </div>
              </section>
              <aside style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: 16 }}>
                <a href="/recrutamento/origens" className="pn heat" style={{ display: "flex", flexDirection: "column", minHeight: 220, justifyContent: "flex-end" }}>
                  <span style={{ position: "absolute", inset: "0" }}><Arte src={origem.img} alt={origem.nome} w={1600} h={900} /></span>
                  <div className="fade-b" />
                  <div style={{ position: "relative", padding: 18, display: "flex", flexDirection: "column", gap: 4 }}>
                    <span className="eb">Origem automática</span>
                    <h3 className="hc" style={{ fontSize: 26 }}>{origem.nome}</h3>
                    <p className="lore" style={{ fontSize: 15, fontStyle: "italic" }}>{r.pergunta}</p>
                  </div>
                </a>
                <div className="pn poco" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                  <span className="eb">Combina com</span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {(r.combina).map((c) => (
                      <span key={c} className="chip">{c}</span>
                    ))}
                  </div>
                  <div className="hr" />
                  <span className="eb">Comparar lado a lado</span>
                  <div className="seg" role="group" aria-label="Comparar com">
                    {(RACAS.filter((y) => y.id !== r.id)).map((x) => (
                      <button key={x.id} type="button" aria-pressed={l.comparar === x.id} onClick={() => { l.comparar = l.comparar === x.id ? null : x.id }}>
                        {"× "}
                        {x.curto}
                      </button>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
            {!!outra && <section aria-label="Comparação lado a lado" className="pn poco e2" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <h2 className="hc" style={{ fontSize: 22 }}>
                  {r.curto}
                  {" × "}
                  {outra.curto}
                </h2>
                <span className="mut" style={{ fontSize: 15 }}>diferenças em brasa</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(90px, auto) 1fr 1fr", gap: "6px 14px", alignItems: "center", fontSize: 16 }}>
                <span />
                <b className="hc" style={sx({ color: r.acento.cor })}>{r.curto}</b>
                <b className="hc" style={sx({ color: outra.acento.cor })}>{outra.curto}</b>
                {(ATRS).map((a) => (
                  <Fragment key={a}>
                    <span className="eb">{a}</span>
                    <span className={cx("mono", { 'c-ouro': dif(a) })}>
                      {r.ajustes[a] ? (r.ajustes[a]! > 0 ? '+' : '−') + Math.abs(r.ajustes[a]!) : '—'}
                    </span>
                    <span className={cx("mono", { 'c-ouro': dif(a) })}>
                      {outra.ajustes[a] ? (outra.ajustes[a]! > 0 ? '+' : '−') + Math.abs(outra.ajustes[a]!) : '—'}
                    </span>
                  </Fragment>
                ))}
                <span className="eb">Desl.</span>
                <span className={cx("mono", { 'c-ouro': r.desl !== outra.desl })}>
                  {String(r.desl).replace('.', ',')}
                  {" m"}
                </span>
                <span className={cx("mono", { 'c-ouro': r.desl !== outra.desl })}>
                  {String(outra.desl).replace('.', ',')}
                  {" m"}
                </span>
                <span className="eb">Origem</span>
                <span>{ORIGEM[r.origem].nome}</span>
                <span>{ORIGEM[outra.origem].nome}</span>
                <span className="eb">Honra</span>
                <span className={cx("mono", { 'c-ouro': r.honra !== outra.honra })}>{r.honra}</span>
                <span className={cx("mono", { 'c-ouro': r.honra !== outra.honra })}>{outra.honra}</span>
                <span className="eb">Perícias</span>
                <span>{r.pericias.map((s) => PERICIA[s].nome).join(', ')}</span>
                <span>{outra.pericias.map((s) => PERICIA[s].nome).join(', ')}</span>
                <span className="eb c-praetor">Forças</span>
                <span>{r.fortes.map((t) => t.nome).join(' · ')}</span>
                <span>{outra.fortes.map((t) => t.nome).join(' · ')}</span>
                <span className="eb c-alerta">Fraquezas</span>
                <span>{r.fracos.map((t) => t.nome).join(' · ')}</span>
                <span>{outra.fracos.map((t) => t.nome).join(' · ')}</span>
              </div>
            </section>}
          </div>
        </div>
      </main>
      {!!l.gaveta && <Gaveta rotulo={'Dossiê completo'} cor={r.acento.cor} onFechar={() => { l.gaveta = false }}>
        <h2 className="dsp" style={{ fontSize: 56 }}>{r.nome}</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <span className="chip">{r.tipo}</span>
          <span className="chip">{r.tamanho}</span>
          <span className="chip">{r.idiomas}</span>
        </div>
        {(r.lore).map((l) => (
          <p key={l} className="lore" style={{ fontSize: 17 }}>{l}</p>
        ))}
        <div className="orn"><i /></div>
        <span className="eb c-praetor">Todos os traços</span>
        {(r.fortes).map((t) => (
          <p key={t.nome} style={{ fontSize: 16 }}>
            <b>
              {t.nome}
              .
            </b>
            {" "}
            {t.texto}
          </p>
        ))}
        <span className="eb c-alerta">Pontos fracos</span>
        {(r.fracos).map((t) => (
          <p key={t.nome} style={{ fontSize: 16 }}>
            <b>
              {t.nome}
              .
            </b>
            {" "}
            {t.texto}
          </p>
        ))}
        <span className="eb c-alerta">Como se joga</span>
        <p style={{ fontSize: 16 }}>{r.comoJoga}</p>
        <button onClick={escolher} className="btn btn-p btn-lg">Escolher esta raça</button>
      </Gaveta>}
    </div>}
  </>
  )
}
