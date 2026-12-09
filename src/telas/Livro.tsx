'use client'
import { Fragment } from 'react'
import { vf } from '@/lib/cx'
import { nativo } from '@/lib/cx'
import { useRouter } from 'next/navigation'
import Arte from '@/components/Arte'
import ImagemMidia from '@/components/ImagemMidia'
import ImportarCampanha from '@/components/ImportarCampanha'
import { cx, sx } from '@/lib/cx'
import { capitulosDoAto, criarAto, criarCapitulo, editarAto, moverAto, removerAto, rotaCapitulo } from '@/lib/livro'
import { useVivo } from '@/lib/vivo'
import { store } from '@/store'

const STATUS = { selado: 'Selado', em_curso: 'Em curso', concluido: 'Concluído' }

/** Livro: estante por atos. O jogador vê só o que foi publicado; o Mestre cria, ordena e apaga atos e capítulos. */
export default function Livro() {
  useVivo(store)
  const router = useRouter()
  const mestre = store.papel === 'mestre'
  const papel = store.papel
  const atos = store.livro.atos.map((a) => ({ a, caps: capitulosDoAto(a.id, papel) })).filter((x) => mestre || x.caps.length)
  const publicados = store.livro.capitulos.filter((c) => c.publicado).sort((a, b) => a.numero - b.numero)
  const lidos = new Set(store.livro.lidos)
  const continuar = publicados.find((c) => !lidos.has(c.id)) ?? publicados.at(-1) ?? null
  function novoCapitulo(atoId: string) {
    const c = criarCapitulo(atoId)
    router.push(rotaCapitulo(c))
  }
  function apagarAto(id: string) {
    if (confirm('Apagar este ato e todos os capítulos dele? Não há como desfazer.')) removerAto(id)
  }

  return (
    <div className="pa pg">
      <div className="atmo" />
      {!!store.campanha.aoVivo && <div className="z" style={{ background: "linear-gradient(90deg, #2A0A08, #160E0C 60%)", borderBottom: "1px solid var(--uac)" }}>
        <div className="wrap" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px 24px", minHeight: 64, paddingTop: 10, paddingBottom: 10 }}>
          <span className="live">Ao vivo · Transmissão ativa</span>
          <span className="mono" style={{ fontSize: 15, flex: 1, minWidth: 240 }}>
            {store.campanha.feed.length ? <>
              {vf(store.campanha.feed.slice(0, 2), (f, i) => (
                <Fragment key={f.id}>
                  <span className="mut">
                    {i ? ' · ' : ''}
                    {new Date(f.quando).toTimeString().slice(0, 5)}
                  </span>
                  {" "}
                  {f.texto}
                </Fragment>
              ))}
            </> : <span className="mut">Nenhuma cena transmitida ainda.</span>}
          </span>
          <a href="/cronica" className="btn btn-s btn-sm">Acompanhar</a>
        </div>
      </div>}
      <main className="wrap z" style={{ paddingTop: 24, paddingBottom: 44, display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
        <section aria-label="O Livro da campanha" style={{ flex: "1 1 320px", maxWidth: 380, display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="mira m-ouro" style={{ '--ml': "24px", position: "relative", aspectRatio: "3 / 4", overflow: "hidden", background: "#0C0A09" }}>
            <Arte src="/img/argent-dnur.jpg" alt="Capa: fortaleza de Argent D'Nur" pos="35% 50%" w={1600} h={900} eager />
            <div className="fade-b" style={{ background: "linear-gradient(180deg, rgba(14,12,11,.55), rgba(14,12,11,.1) 30%, rgba(14,12,11,.95) 85%)" }} />
            <div style={{ position: "absolute", left: 24, right: 24, top: 26, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
              <span className="eb" style={{ color: "var(--ouro)" }}>DOOM: O Jogo de RPG</span>
              <div className="orn" style={{ width: "100%" }}><i /></div>
            </div>
            <div style={{ position: "absolute", left: 24, right: 24, bottom: 26, textAlign: "center", display: "flex", flexDirection: "column", gap: 8 }}>
              <h1 className="dsp" style={{ fontSize: "clamp(36px, 5vw, 50px)" }}>O Livro da Campanha</h1>
              <p className="lore" style={{ fontSize: 16, fontStyle: "italic" }}>A guerra, contada por quem sobreviveu a ela.</p>
            </div>
          </div>
          {!!continuar && <a href={rotaCapitulo(continuar)} className="btn btn-p btn-lg btn-w">{store.livro.lidos.length ? 'Continue de onde parou' : 'Comece a ler'}</a>}
          {!!publicados.length && <span className="mut" style={{ fontSize: 15 }}>
            {publicados.length}
            {" capítulo(s) publicado(s) · "}
            {store.livro.lidos.length}
            {" lido(s)"}
          </span>}
          {!mestre && <ImportarCampanha />}
        </section>
        <section aria-label="Estante por atos" style={{ flex: "999 1 640px", minWidth: "0", display: "flex", flexDirection: "column", gap: 26 }}>
          {!!mestre && <div className="pn poco" style={{ padding: "14px 18px", display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            <span className="tag">Comando</span>
            <span style={{ fontSize: 16, flex: "1 1 260px" }}>
              Crie atos e capítulos, publique quando o texto estiver pronto. Jogadores só veem o que foi publicado.
            </span>
            <button onClick={() => { criarAto() }} className="btn btn-s btn-sm">Novo ato</button>
          </div>}
          {!atos.length && <div className="pn static" style={{ minHeight: 260, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center" }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" strokeWidth="2" aria-hidden="true" style={{ position: "relative" }}>
              <path d="M6 11h12v10H6Z" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            <b className="hc c-alerta" style={{ position: "relative", fontSize: 26 }}>O Livro ainda está em branco</b>
            <span style={{ position: "relative", fontSize: 16 }}>
              {mestre ? 'Comece pelo primeiro ato.' : 'O Mestre publica cada capítulo depois da sessão. Se ele enviou o arquivo da campanha, importe-o aqui.'}
            </span>
          </div>}
          {(atos).map(({ a, caps }) => (
            <div key={a.id} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
                <h2 className="hc" style={{ fontSize: 24 }}>
                  {"Ato "}
                  {a.numero}
                  {!!a.titulo && <>
                    {" · "}
                    {a.titulo}
                  </>}
                </h2>
                <span className="tag dim">
                  {caps.length}
                  {" capítulo(s)"}
                </span>
                <div className="orn" style={{ flex: 1, minWidth: 60 }}><i /></div>
              </div>
              {!!mestre && <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "flex-end" }}>
                <div className="fld" style={{ flex: "0 1 100px" }}>
                  <label htmlFor={'an-' + a.id}>Número</label>
                  <input key={String(a.numero)} id={'an-' + a.id} defaultValue={a.numero} ref={nativo('change', (ev) => { editarAto(a.id, { numero: (ev.target as HTMLInputElement).value.trim() || a.numero }) })} className="inp" />
                </div>
                <div className="fld" style={{ flex: "1 1 220px" }}>
                  <label htmlFor={'at-' + a.id}>Título do ato</label>
                  <input id={'at-' + a.id} value={a.titulo ?? ''} onChange={(ev) => (a.titulo = ev.target.value as never)} className="inp" />
                </div>
                <button aria-label={`Subir o Ato ${a.numero}`} onClick={() => { moverAto(a.id, -1) }} className="btn btn-g btn-sm">Subir</button>
                <button aria-label={`Descer o Ato ${a.numero}`} onClick={() => { moverAto(a.id, 1) }} className="btn btn-g btn-sm">Descer</button>
                <button aria-label={`Apagar o Ato ${a.numero}`} onClick={() => { apagarAto(a.id) }} className="btn btn-g btn-sm" style={{ color: "var(--alerta)" }}>Apagar ato</button>
                <button onClick={() => { novoCapitulo(a.id) }} className="btn btn-s btn-sm">Novo capítulo</button>
              </div>}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(190px, 100%), 1fr))", gap: 14 }}>
                {(caps).map((c) => (
                  <a key={c.id} href={rotaCapitulo(c)} className={cx("pn metal heat", { 'e-brasa': c.status === 'em_curso' })} style={{ height: 200, display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden" }}>
                    {!!c.capa && <span style={{ position: "absolute", inset: "0" }}><ImagemMidia id={c.capa} alt="" /></span>}
                    {!!c.capa && <span className="fade-b" />}
                    <span style={{ position: "relative", padding: "16px 16px 0", display: "flex", justifyContent: "space-between", gap: 6 }}>
                      <span className="mono c-ouro" style={{ fontSize: 34, fontWeight: 700 }}>{String(c.numero).padStart(2, '0')}</span>
                      {!!mestre && <span className={cx("tag", c.publicado ? 'ok' : 'dim')}>{c.publicado ? 'Publicado' : 'Rascunho'}</span>}
                    </span>
                    <span style={{ position: "relative", padding: "0 16px 16px" }}>
                      <b className="hc" style={{ fontSize: 20, display: "block" }}>{c.titulo || 'Sem título'}</b>
                      <span className="mono mut" style={{ fontSize: 14 }}>
                        {STATUS[c.status].toUpperCase()}
                        {store.livro.lidos.includes(c.id) ? ' · LIDO' : ''}
                      </span>
                    </span>
                  </a>
                ))}
                {!!(mestre && !caps.length) && <div className="drop" style={{ height: 200 }}><span style={{ fontSize: 16 }}>Ato sem capítulos.</span></div>}
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}
