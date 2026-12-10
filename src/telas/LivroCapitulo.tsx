'use client'
import { vf } from '@/lib/cx'
import { nativo } from '@/lib/cx'
import { Fragment, useEffect, type ChangeEvent } from 'react'
import { useParams, useRouter } from 'next/navigation'
import ImagemMidia from '@/components/ImagemMidia'
import { cx, sx } from '@/lib/cx'
import { acharCapitulo, atoDe, blocosDoTexto, capitulosDoAto, editarCapitulo, moverCapitulo, removerCapitulo, rotaCapitulo } from '@/lib/livro'
import { apagarMidia, comprimirImagem, salvarMidia } from '@/lib/midia'
import { useIsMobile } from '@/lib/viewport'
import { useLocal, useVivo } from '@/lib/vivo'
import { avisar, store } from '@/store'
import NaoEncontrado from '@/telas/NaoEncontrado'
import { useTitulo } from '@/lib/titulo'
import { confirmar } from '@/lib/confirmar'

const STATUS = { selado: 'Selado', em_curso: 'Em curso', concluido: 'Concluído' }

/** Leitura do capítulo (Pergaminho ou Terminal) e, para o Mestre, a edição: texto, capa, imagens no texto, objetivos e publicação. */
export default function LivroCapitulo() {
  useVivo(store)
  const params = useParams<{ ato: string; capitulo: string }>()
  const router = useRouter()
  const isMobile = useIsMobile()
  const c = acharCapitulo(String(params.ato), String(params.capitulo))
  useTitulo(c ? (c.publicado || store.papel === 'mestre' ? c.titulo || `Capítulo ${c.numero}` : 'Selado') + ' · Livro' : null)
  const mestre = store.papel === 'mestre'
  const visivel = !!c && (mestre || c.publicado)
  const ato = c ? atoDe(c) : null
  const blocos = blocosDoTexto(c?.texto ?? '')
  const sumario = store.livro.atos.map((a) => ({ a, caps: capitulosDoAto(a.id, store.papel) })).filter((x) => x.caps.length)

  // leitura
  const l = useLocal(() => ({ modo: 'Pergaminho' as 'Pergaminho' | 'Terminal', fs: 19, enviando: false, novoObjetivo: '' }))
  const perg = l.modo === 'Pergaminho'
  const cores = {
    bg: perg ? 'linear-gradient(180deg, #ECE2CC, #E2D5BA)' : '#141110',
    fg: perg ? '#2A211C' : '#E8DCC8',
    mut: perg ? '#6A5546' : '#A89D92',
    borda: perg ? '#8B0F0C' : 'rgba(232,220,200,.14)',
    cap: perg ? '#8B0F0C' : '#C9962A',
  }
  // ao abrir e ao trocar de capítulo
  useEffect(() => {
    if (c && c.publicado && !store.livro.lidos.includes(c.id)) store.livro.lidos.push(c.id)
  }, [c?.id])

  // edição (Mestre)
  async function enviarImagem(e: ChangeEvent<HTMLInputElement>, destino: 'capa' | 'texto') {
    const alvo = e.target
    const f = alvo.files?.[0]
    if (!f || !c) return
    l.enviando = true
    try {
      const id = await salvarMidia(await comprimirImagem(f), f.name)
      if (destino === 'capa') {
        if (c.capa) await apagarMidia(c.capa)
        editarCapitulo(c.id, { capa: id })
      } else {
        const legenda = f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
        editarCapitulo(c.id, { texto: `${c.texto.trimEnd()}\n\n[[img:${id}|${legenda}]]\n\n` })
      }
      avisar('Imagem guardada neste aparelho. Exporte a campanha para os jogadores receberem.')
    } catch {
      avisar('Configuração instável: a imagem não pôde ser lida.', true)
    } finally {
      l.enviando = false
      alvo.value = ''
    }
  }
  async function tirarCapa() {
    if (!c?.capa) return
    await apagarMidia(c.capa)
    editarCapitulo(c.id, { capa: null })
  }
  function addObjetivo() {
    if (!c || !l.novoObjetivo.trim()) return
    c.objetivos.push({ id: 'o' + Date.now().toString(36), texto: l.novoObjetivo.trim(), cumprido: false, revelado: false })
    l.novoObjetivo = ''
  }
  function publicar(v: boolean) {
    if (!c) return
    editarCapitulo(c.id, { publicado: v })
    avisar(v ? 'Capítulo publicado para os jogadores.' : 'Capítulo recolhido: só o Mestre vê.')
  }
  async function apagar() {
    if (!c) return
    const id = c.id
    if (!(await confirmar({ titulo: 'Apagar este capítulo?', texto: 'Não há como desfazer.', acao: 'Apagar capítulo', perigo: true }))) return
    removerCapitulo(id)
    router.push('/livro')
  }
  function mudarNumero(v: string) {
    const n = Math.max(1, Math.floor(Number(v)) || 1)
    if (!c || n === c.numero) return
    if (store.livro.capitulos.some((x) => x.numero === n)) return avisar(`Já existe um Capítulo ${n}.`, true)
    editarCapitulo(c.id, { numero: n })
    router.replace(rotaCapitulo(c))
  }

  // capítulo que não existe é 404; "Selado" fica só para o que existe e ainda não foi publicado
  if (!c) return <NaoEncontrado />

  return (
    <div className="pa pg">
      <div className="atmo" />
      {!visivel ?<main className="wrap z" style={{ paddingTop: 40, paddingBottom: 48, display: "flex", justifyContent: "center" }}>
        <div className="pn static" style={{ maxWidth: 560, width: "100%", minHeight: 280, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center" }}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" strokeWidth="2" aria-hidden="true" style={{ position: "relative" }}>
            <path d="M6 11h12v10H6Z" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          <h1 className="hc c-alerta" style={{ position: "relative", fontSize: 28 }}>Selado</h1>
          <span style={{ position: "relative", fontSize: 16 }}>A guerra continua. Este capítulo ainda não foi publicado.</span>
          <a href="/livro" className="btn btn-s" style={{ position: "relative" }}>Voltar ao Livro</a>
        </div>
      </main> : c ? <>
        <main className="wrap z" style={{ paddingTop: 24, paddingBottom: 56, display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
          <aside aria-label="Sumário" style={sx({ flex: "1 1 220px", maxWidth: 280, display: "flex", flexDirection: "column", gap: 18 }, isMobile ? 'max-width: none' : '')}>
            <nav aria-label="Caminho" className="crumbs">
              <a href="/">TERMINAL</a>
              <span aria-hidden="true">›</span>
              <a href="/livro">LIVRO</a>
              <span aria-hidden="true">›</span>
              <b aria-current="page">
                {"CAP. "}
                {c.numero}
              </b>
            </nav>
            <details open={!isMobile}>
              <summary className="eb" style={{ cursor: "pointer", minHeight: 32 }}>Sumário</summary>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8 }}>
                {(sumario).map(({ a, caps }) => (
                  <Fragment key={a.id}>
                    <span className="hc mut" style={{ fontSize: 16, padding: "6px 0 2px" }}>
                      {"Ato "}
                      {a.numero}
                      {a.titulo ? ' · ' + a.titulo : ''}
                    </span>
                    {(caps).map((x) => (
                      <a key={x.id} href={rotaCapitulo(x)} aria-current={x.id === c.id ? 'page' : undefined} className={cx(x.id === c.id ? '' : 'mut')} style={sx({ fontSize: 16, padding: "6px 10px", minHeight: 36 }, x.id === c.id ? 'background: rgba(179,32,27,.16); box-shadow: inset 0 -2px 0 var(--uac)' : '')}>
                        {String(x.numero).padStart(2, '0')}
                        {" · "}
                        {x.titulo || 'Sem título'}
                      </a>
                    ))}
                  </Fragment>
                ))}
              </div>
            </details>
            <div className="hr" />
            <span className="eb">Leitura</span>
            <div role="group" aria-label="Modo de leitura" className="seg seg-w">
              {((['Pergaminho', 'Terminal'] as const)).map((m) => (
                <button key={m} type="button" aria-pressed={l.modo === m} onClick={() => { l.modo = m }}>{m}</button>
              ))}
            </div>
            <div role="group" aria-label="Tamanho do texto" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button aria-label="Diminuir texto" onClick={() => { l.fs = Math.max(16, l.fs - 1) }} className="ib"><span style={{ fontFamily: "var(--f-lore)", fontSize: 15 }}>A−</span></button>
              <span className="mono" style={{ flex: 1, textAlign: "center", fontSize: 15 }}>
                {l.fs}
                {" px"}
              </span>
              <button aria-label="Aumentar texto" onClick={() => { l.fs = Math.min(24, l.fs + 1) }} className="ib"><span style={{ fontFamily: "var(--f-lore)", fontSize: 20 }}>A+</span></button>
            </div>
          </aside>
          <div style={{ flex: "999 1 600px", minWidth: "0", display: "flex", flexDirection: "column", gap: 18 }}>
            {!!mestre && <section aria-label="Edição do capítulo" className="pn metal e-sangue" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                <span className="tag">Comando</span>
                <span className={cx("tag", c.publicado ? 'ok' : 'dim')}>{c.publicado ? 'Publicado' : 'Só o Mestre vê'}</span>
                <span style={{ flex: 1 }} />
                <button onClick={() => { moverCapitulo(c.id, -1) }} className="btn btn-g btn-sm">Subir no ato</button>
                <button onClick={() => { moverCapitulo(c.id, 1) }} className="btn btn-g btn-sm">Descer no ato</button>
                <button onClick={apagar} className="btn btn-g btn-sm" style={{ color: "var(--alerta)" }}>Apagar capítulo</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: 10 }}>
                <div className="fld">
                  <label htmlFor="cap-numero">Número</label>
                  <input key={String(c.numero)} id="cap-numero" defaultValue={c.numero} type="number" min="1" ref={nativo('change', (ev) => { mudarNumero((ev.target as HTMLInputElement).value) })} className="inp" />
                </div>
                <div className="fld" style={{ gridColumn: "span 2" }}>
                  <label htmlFor="cap-titulo">Título</label>
                  <input id="cap-titulo" value={c.titulo ?? ''} onChange={(ev) => (c.titulo = ev.target.value as never)} className="inp" />
                </div>
                <div className="fld">
                  <label htmlFor="cap-status">Situação</label>
                  <select id="cap-status" value={c.status ?? ''} onChange={(ev) => (c.status = ev.target.value as never)} className="inp">
                    {vf(STATUS, (t, k) => (
                      <option key={k} value={k}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="fld" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="cap-local">Local</label>
                  <input id="cap-local" value={c.local ?? ''} onChange={(ev) => (c.local = ev.target.value as never)} className="inp" />
                </div>
              </div>
              <div className="fld">
                <label htmlFor="cap-resumo">Resumo (Crônica)</label>
                <textarea id="cap-resumo" value={c.resumo ?? ''} onChange={(ev) => (c.resumo = ev.target.value as never)} rows={2} className="inp" />
              </div>
              <div className="fld">
                <label htmlFor="cap-texto">Texto do capítulo · parágrafos separados por linha em branco</label>
                <textarea id="cap-texto" value={c.texto ?? ''} onChange={(ev) => (c.texto = ev.target.value as never)} rows={10} className="inp lore" />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                <label className="btn btn-s btn-sm on-carvao" style={{ cursor: "pointer" }}>
                  {c.capa ? 'Trocar capa' : 'Enviar capa'}
                  <input type="file" accept="image/*" aria-label="Imagem de capa" disabled={l.enviando} onChange={(ev) => { enviarImagem(ev, 'capa') }} className="vh" />
                </label>
                {!!c.capa && <button onClick={tirarCapa} className="btn btn-g btn-sm">Tirar capa</button>}
                <label className="btn btn-s btn-sm on-carvao" style={{ cursor: "pointer" }}>
                  Inserir imagem no texto
                  <input type="file" accept="image/*" aria-label="Imagem no texto" disabled={l.enviando} onChange={(ev) => { enviarImagem(ev, 'texto') }} className="vh" />
                </label>
                <a href="/comando/notas" className="btn btn-g btn-sm">Notas de cena</a>
                <a href="/comando/revisao" className="btn btn-g btn-sm">Revisão (Escriba)</a>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="eb">Objetivos (aparecem na Crônica só quando revelados)</span>
                {(c.objetivos).map((o) => (
                  <div key={o.id} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                    <span style={{ flex: "1 1 200px", fontSize: 16 }}>{o.texto}</span>
                    <button aria-pressed={o.revelado} onClick={() => { o.revelado = !o.revelado }} className={cx("sw", { on: o.revelado })}>
                      <i />
                      Revelado
                    </button>
                    <button aria-pressed={o.cumprido} onClick={() => { o.cumprido = !o.cumprido }} className={cx("sw", { on: o.cumprido })}>
                      <i />
                      Cumprido
                    </button>
                    <button aria-label={`Apagar objetivo ${o.texto}`} onClick={async () => { if (await confirmar({ titulo: 'Apagar este objetivo?', texto: o.texto, acao: 'Apagar', perigo: true })) c.objetivos = c.objetivos.filter((x) => x.id !== o.id) }} className="btn btn-g btn-sm">Apagar</button>
                  </div>
                ))}
                <form onSubmit={(ev) => { ev.preventDefault(); addObjetivo() }} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input value={l.novoObjetivo ?? ''} onChange={(ev) => (l.novoObjetivo = ev.target.value as never)} aria-label="Novo objetivo" placeholder="Novo objetivo" className="inp" style={{ flex: "1 1 220px" }} />
                  <button type="submit" className="btn btn-s btn-sm on-carvao">Adicionar</button>
                </form>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {!c.publicado ? <button onClick={() => { publicar(true) }} className="btn btn-p">Publicar para os jogadores</button> : <button onClick={() => { publicar(false) }} className="btn btn-s">Recolher publicação</button>}
              </div>
            </section>}
            <article style={sx({ display: 'flex', flexDirection: 'column', gap: '22px', padding: isMobile ? '22px 18px 32px' : '36px 44px 48px', background: cores.bg, color: cores.fg, '--ouro': cores.cap, border: `1px solid ${cores.borda}` })}>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 700, margin: "0 auto", width: "100%" }}>
                <span className="eb" style={sx({ color: cores.mut })}>
                  {"Ato "}
                  {ato?.numero}
                  {" · Capítulo "}
                  {c.numero}
                  {" · "}
                  {STATUS[c.status].toLowerCase()}
                </span>
                <h1 className="dsp dsp-hero">{c.titulo || 'Sem título'}</h1>
                {!!c.local && <span className="mono" style={sx({ fontSize: '14px', color: cores.mut })}>{c.local.toUpperCase()}</span>}
              </div>
              {!!c.capa && <figure style={{ margin: "0", position: "relative", height: "clamp(200px, 32vw, 320px)", overflow: "hidden" }}><ImagemMidia id={c.capa} alt={`Capa do capítulo ${c.numero}`} /></figure>}
              <div className="lore" style={sx({ maxWidth: '700px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '18px', fontSize: l.fs + 'px', lineHeight: 1.75 })}>
                {!blocos.length && <p style={sx({ fontStyle: 'italic', textAlign: 'center', color: cores.mut })}>O Escriba ainda está registrando este capítulo.</p>}
                {vf(blocos, (b, k) => (
                  <Fragment key={k}>
                    {(b.tipo === 'p') ? <p className={cx({ dropcap: k === 0 })} style={{ whiteSpace: "pre-line" }}>{b.texto}</p> : <figure style={{ margin: "6px 0", display: "flex", flexDirection: "column", gap: 8 }}>
                      <div style={{ position: "relative", height: "clamp(180px, 28vw, 260px)", overflow: "hidden" }}><ImagemMidia id={b.id} alt={b.legenda} /></div>
                      {!!b.legenda && <figcaption className="mono" style={sx({ fontSize: '14px', color: cores.mut })}>{b.legenda}</figcaption>}
                    </figure>}
                  </Fragment>
                ))}
                <div className="orn"><i /></div>
              </div>
            </article>
          </div>
        </main>
      </> : null}
    </div>
  )
}
