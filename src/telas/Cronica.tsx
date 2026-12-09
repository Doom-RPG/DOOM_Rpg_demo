'use client'
import { Fragment } from 'react'
import Arte from '@/components/Arte'
import ImagemMidia from '@/components/ImagemMidia'
import ImportarCampanha from '@/components/ImportarCampanha'
import { cx, sx } from '@/lib/cx'
import { atoDe, capituloEmCurso, capitulosDoAto, rotaCapitulo } from '@/lib/livro'
import { useLocal, useVivo } from '@/lib/vivo'
import { PM_DOIS_NIVEIS, TETO_ATO } from '@/rules/dados'
import { derivar, sinal } from '@/rules/motor'
import { pmAtual, store } from '@/store'

const hora = (iso: string) => new Date(iso).toTimeString().slice(0, 5)
const STATUS = { selado: 'selado', em_curso: 'atual', concluido: 'concluído' }

/** Crônica: onde a guerra está. Atos, capítulo em curso, objetivos revelados e o quadro da Base Tycho. */
export default function Cronica() {
  useVivo(store)
  const mestre = store.papel === 'mestre'
  const c = store.campanha
  const atual = capituloEmCurso(store.papel)
  const atoAtual = atual ? atoDe(atual) : null
  const caps = atoAtual ? capitulosDoAto(atoAtual.id, store.papel) : []
  const atos = (Object.keys(TETO_ATO) as (keyof typeof TETO_ATO)[]).map((n) => {
    const a = store.livro.atos.find((x) => x.numero === n)
    const lista = a ? capitulosDoAto(a.id, store.papel) : []
    return { n, a, lista, faixa: lista.length ? `Cap. ${lista[0].numero}–${lista.at(-1)!.numero}` : '' }
  })
  const ultimoPublicado = [...store.livro.capitulos].filter((x) => x.publicado).sort((a, b) => b.numero - a.numero)[0] ?? null
  const fichas = store.combatentes.filter((p) => p.status !== 'rascunho').map((p) => ({ p, d: derivar(p) }))
  const pm = pmAtual()

  // prisão (o Mestre registra; a pena é texto livre)
  const l = useLocal(() => ({ preso: { nome: '', infracao: '', pena: '' } }))
  function prender() {
    if (!l.preso.nome.trim()) return
    store.campanha.prisao.push({ id: 'p' + Date.now().toString(36), ...l.preso })
    l.preso = { nome: '', infracao: '', pena: '' }
  }

  return (
    <div className="pa pg">
      <div className="atmo" />
      {!!c.aoVivo && <div className="z" style={{ background: "linear-gradient(90deg, #2A0A08, #160E0C 60%)", borderBottom: "1px solid var(--uac)" }}>
        <div className="wrap" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px 24px", minHeight: 64, paddingTop: 10, paddingBottom: 10 }}>
          <span className="live">Ao vivo · Transmissão ativa</span>
          <ol aria-label="Transmissão" style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", flex: 1, minWidth: 240 }}>
            {(c.feed.slice(0, 4)).map((f) => (
              <li key={f.id} className="mono" style={{ fontSize: 15 }}>
                <span className="mut">{hora(f.quando)}</span>
                {" "}
                {f.texto}
              </li>
            ))}
            {!c.feed.length && <li className="mono mut" style={{ fontSize: 15 }}>Nenhuma cena transmitida ainda.</li>}
          </ol>
          <span className="mut" style={{ fontSize: 15 }}>Atraso de uma cena</span>
        </div>
      </div>}
      <main className="wrap z" style={{ paddingTop: 20, paddingBottom: 44, display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <nav aria-label="Caminho" className="crumbs">
              <a href="/">TERMINAL</a>
              <span>›</span>
              <b>CRÔNICA</b>
            </nav>
            <h1 className="dsp dsp-fluid">Crônica da campanha</h1>
          </div>
          <p className="lore" style={{ fontSize: 18, fontStyle: "italic" }}>Onde a guerra está. Nada do que vem depois.</p>
        </div>
        <section aria-label="Atos" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: 14 }}>
          {(atos).map((x) => (
            <Fragment key={x.n}>
              {x.lista.length ? <a href={rotaCapitulo(x.lista[0])} aria-current={atoAtual?.id === x.a?.id ? 'true' : undefined} className={cx("pn", { 'e-brasa': atoAtual?.id === x.a?.id })} style={{ height: 150, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                {(x.lista[0].capa) ? <span style={{ position: "absolute", inset: "0" }}><ImagemMidia id={x.lista[0].capa} alt="" /></span> : <span style={{ position: "absolute", inset: "0" }}><Arte src="/img/inferno.jpg" alt="" w={1600} h={900} /></span>}
                <div className="fade-b" />
                <div style={{ position: "relative", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 8 }}>
                  <span>
                    <span className="eb" style={{ color: "var(--osso)" }}>
                      {"Ato "}
                      {x.n}
                    </span>
                    <b className="hc" style={{ display: "block", fontSize: 22 }}>{x.a?.titulo || 'Sem título'}</b>
                  </span>
                  <span className="tag dim">{x.faixa}</span>
                </div>
              </a> : <div aria-label={`Ato ${x.n}, sinal perdido`} className="pn static" style={{ height: 150, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 6 }}>
                <span className="eb" style={{ position: "relative" }}>
                  {"Ato "}
                  {x.n}
                </span>
                <b className="hc glitch c-alerta" style={{ position: "relative", fontSize: 24 }}>Sinal perdido</b>
              </div>}
            </Fragment>
          ))}
        </section>
        {!!caps.length && <section aria-label={`Capítulos do Ato ${atoAtual?.numero}`} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span className="eb">
            {"Ato "}
            {atoAtual?.numero}
            {" · capítulos"}
          </span>
          <ol style={sx({ position: "relative", display: "grid", gap: "0" }, { gridTemplateColumns: `repeat(${caps.length}, minmax(0, 1fr))` })}>
            {(caps).map((x) => (
              <li key={x.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, position: "relative", textAlign: "center" }}>
                <span style={sx({ width: 28, height: 28, transform: "rotate(45deg)" }, x.status === 'concluido' ? 'background: #3A2A0C; border: 2px solid var(--ouro)' : x.status === 'em_curso' ? 'background: var(--uac); border: 2px solid var(--osso); box-shadow: 0 0 16px rgba(226,88,34,.7)' : 'background: #141110; border: 2px dashed var(--fumaca)')} />
                <b className={cx({ mut: x.status === 'selado' })} style={{ fontSize: 15, letterSpacing: ".1em", textTransform: "uppercase" }}>
                  {"Cap. "}
                  {x.numero}
                  {" · "}
                  {STATUS[x.status]}
                </b>
              </li>
            ))}
          </ol>
        </section>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>
          {atual ? <section aria-label="Capítulo atual" className="pn metal e-sangue" style={{ '--cut': "22px", flex: "999 1 620px", minWidth: "0", display: "flex", flexDirection: "column" }}>
            <div style={{ position: "relative", height: "clamp(180px, 26vw, 260px)", overflow: "hidden" }}>
              {atual.capa ? <ImagemMidia id={atual.capa} alt={`Capa do capítulo ${atual.numero}`} /> : <Arte src="/img/inferno.jpg" alt="" w={1600} h={900} />}
              <div className="fade-b" />
              <div style={{ position: "absolute", left: "clamp(16px, 3vw, 28px)", bottom: 20, right: 20, display: "flex", flexDirection: "column", gap: 8 }}>
                <span className="eb" style={{ color: "var(--osso)" }}>
                  {"Capítulo "}
                  {atual.numero}
                  {" · em curso"}
                </span>
                <h2 className="dsp" style={{ fontSize: "clamp(34px, 5vw, 56px)" }}>{atual.titulo || 'Sem título'}</h2>
              </div>
            </div>
            <div style={{ padding: "24px clamp(16px, 3vw, 28px) 28px", display: "flex", flexWrap: "wrap", gap: 28 }}>
              <div style={{ flex: "3 1 300px", display: "flex", flexDirection: "column", gap: 14 }}>
                <p className={cx("lore", { mut: !atual.resumo })} style={{ fontSize: 18 }}>{atual.resumo || 'O Mestre ainda não escreveu o resumo deste capítulo.'}</p>
                {!!atual.local && <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A89D92" strokeWidth="2" aria-hidden="true">
                    <path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  <span style={{ fontSize: 17 }}>{atual.local}</span>
                </div>}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <span className="eb">Objetivos conhecidos</span>
                  {(atual.objetivos.filter((x) => mestre || x.revelado)).map((o) => (
                    <p key={o.id} className={cx({ mut: !o.cumprido })} style={{ fontSize: 17, display: "flex", gap: 10 }}>
                      <span aria-hidden="true" className={cx(o.cumprido ? 'c-praetor' : '')}>{o.cumprido ? '■' : '□'}</span>
                      {o.texto}
                      <span className="vh">{o.cumprido ? ' (cumprido)' : ' (em aberto)'}</span>
                    </p>
                  ))}
                  <p className="mut" style={{ fontSize: 17, display: "flex", gap: 10 }}>
                    <span aria-hidden="true">□</span>
                    O Mestre revela o próximo objetivo
                  </p>
                </div>
              </div>
              <div style={{ flex: "2 1 220px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="at" style={{ alignItems: "flex-start", padding: 14 }}>
                  <span className="k">Nível do grupo</span>
                  <span className="v" style={{ fontSize: 34 }}>{String(c.nivelGrupo).padStart(2, '0')}</span>
                </div>
                {!!c.marcos.visivel && <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span className="eb">Pontos de Marco</span>
                    <span className="mono" style={{ fontSize: 15 }}>
                      {pm}
                      {" / "}
                      {PM_DOIS_NIVEIS}
                    </span>
                  </div>
                  <div className="trk honra lg"><b style={sx({ width: Math.min(100, (pm / PM_DOIS_NIVEIS) * 100) + '%' })} /></div>
                  <span className="mut" style={{ fontSize: 14 }}>Visível porque o Mestre liberou</span>
                </div>}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <span className="eb">Quem estava lá</span>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {(fichas).map((f) => (
                      <span key={f.p.id} className="chip">{f.p.nome}</span>
                    ))}
                    {!fichas.length && <span className="mut" style={{ fontSize: 15 }}>Nenhum combatente registrado.</span>}
                  </div>
                </div>
              </div>
            </div>
          </section> : <section aria-label="Capítulo atual" className="pn metal" style={{ flex: "999 1 620px", minWidth: "0", minHeight: 260, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center" }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#A89D92" strokeWidth="1.8" aria-hidden="true">
              <path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01" />
            </svg>
            <b className="hc" style={{ fontSize: 24 }}>Nenhum capítulo em curso.</b>
            <span style={{ fontSize: 16, color: "#D9CDB8" }}>
              {mestre ? 'Marque um capítulo como “Em curso” no Livro para ele aparecer aqui.' : 'Quando o Mestre abrir o capítulo, ele aparece aqui.'}
            </span>
            {mestre ? <a href="/livro" className="btn btn-s">Abrir o Livro</a> : <ImportarCampanha />}
          </section>}
          <aside style={{ flex: "1 1 320px", maxWidth: 420, display: "flex", flexDirection: "column", gap: 16 }}>
            {!!ultimoPublicado && <a href={rotaCapitulo(ultimoPublicado)} className="pn heat" style={{ display: "flex", flexDirection: "column", minHeight: 200, justifyContent: "flex-end" }}>
              <span style={{ position: "absolute", inset: "0" }}>
                {ultimoPublicado.capa ? <ImagemMidia id={ultimoPublicado.capa} alt="" /> : <Arte src="/img/argent-dnur.jpg" alt="" w={1600} h={900} />}
              </span>
              <div className="fade-b" />
              <div style={{ position: "relative", padding: 18, display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="eb" style={{ color: "var(--osso)" }}>Do Livro</span>
                <b className="hc" style={{ fontSize: 24 }}>
                  {"Cap. "}
                  {ultimoPublicado.numero}
                  {" · "}
                  {ultimoPublicado.titulo || 'publicado'}
                </b>
                <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: ".14em", textTransform: "uppercase" }}>Ler o capítulo ›</span>
              </div>
            </a>}
            <section aria-label="Quadro da Base Tycho" className="pn metal" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <h2 className="hc" style={{ fontSize: 22 }}>Quadro da Base Tycho</h2>
              <div className="orn"><i /></div>
              <span className="eb">Honra</span>
              {fichas.length ? <div style={{ display: "grid", gridTemplateColumns: "minmax(56px, auto) 1fr 110px", gap: 8, alignItems: "center", fontSize: 16 }}>
                {(fichas).map((f) => (
                  <Fragment key={f.p.id}>
                    <b>{f.p.nome.split(' ')[0]}</b>
                    <div role="img" aria-label={`Honra ${sinal(f.p.honra)}`} className="trk honra"><b style={sx({ width: f.d.honra.pct + '%' })} /></div>
                    <span className="mono c-ouro" style={{ fontSize: 14 }}>
                      {sinal(f.p.honra)}
                      {" "}
                      {f.d.honra.faixa.toUpperCase()}
                    </span>
                  </Fragment>
                ))}
              </div> : <p className="mut" style={{ fontSize: 15 }}>Nenhum combatente registrado.</p>}
              <div className="hr" />
              <span className="eb">Prisão</span>
              {(c.prisao).map((x) => (
                <div key={x.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "10px 12px", background: "#0C0A09", border: "1px solid var(--sangue)" }}>
                  <span>
                    <b style={{ fontSize: 17 }}>{x.nome}</b>
                    <span className="mut" style={{ display: "block", fontSize: 14 }}>{x.infracao}</span>
                  </span>
                  <span className="mono c-alerta" style={{ fontSize: 16, fontWeight: 700 }}>{x.pena}</span>
                  {!!mestre && <button aria-label={`Soltar ${x.nome}`} onClick={() => { c.prisao = c.prisao.filter((y) => y.id !== x.id) }} className="btn btn-g btn-sm">Soltar</button>}
                </div>
              ))}
              {!c.prisao.length && <p className="mut" style={{ fontSize: 15 }}>Celas vazias.</p>}
              {!!mestre && <form onSubmit={(ev) => { ev.preventDefault(); prender() }} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                <input value={l.preso.nome ?? ''} onChange={(ev) => (l.preso.nome = ev.target.value as never)} aria-label="Nome do preso" placeholder="Quem" className="inp" />
                <input value={l.preso.pena ?? ''} onChange={(ev) => (l.preso.pena = ev.target.value as never)} aria-label="Pena" placeholder="Pena" className="inp" />
                <input value={l.preso.infracao ?? ''} onChange={(ev) => (l.preso.infracao = ev.target.value as never)} aria-label="Infração" placeholder="Infração" className="inp" style={{ gridColumn: "1 / -1" }} />
                <button type="submit" className="btn btn-s btn-sm on-carvao" style={{ gridColumn: "1 / -1" }}>Registrar prisão</button>
              </form>}
              <div className="hr" />
              <span className="eb">Rancho da Tropa · hoje</span>
              <p className={cx({ mut: !c.rancho })} style={{ fontSize: 16 }}>{c.rancho || 'O cardápio do dia ainda não saiu.'}</p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}
