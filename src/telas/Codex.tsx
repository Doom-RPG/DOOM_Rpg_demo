'use client'
import { Fragment } from 'react'
import { cx } from '@/lib/cx'
import { sx } from '@/lib/cx'
import { vf } from '@/lib/cx'
import { useEffect, type ChangeEvent } from 'react'
import Arte from '@/components/Arte'
import ImagemMidia from '@/components/ImagemMidia'
import ImportarCampanha from '@/components/ImportarCampanha'
import Visor3D from '@/components/Visor3D'
import { CATEGORIAS, contagemCodex, entradasCodex, LIMITE_MODELO, type CategoriaCodex } from '@/lib/codex'
import { salvarMidia } from '@/lib/midia'
import { useLocal, useVivo } from '@/lib/vivo'
import { avisar, store } from '@/store'
import { useTitulo } from '@/lib/titulo'

const ABAS = [['lore', 'Lore'], ['taticas', 'Táticas conhecidas'], ['fraco', 'Ponto Fraco']] as const
const primeiro = (cat: CategoriaCodex) => entradasCodex(cat, store.papel).find((e) => !e.bloqueado)?.id ?? null

/**
 * Codex: o que o grupo sabe. Contagens saem dos dados; o jogador só vê o que o Mestre revelou
 * (lore, táticas e Ponto Fraco separados). Fichas de números nunca aparecem aqui.
 */
export default function Codex() {
  useVivo(store)
  useTitulo('Codex')
  const l = useLocal(() => ({
    cat: 'colossos' as CategoriaCodex,
    selId: primeiro('colossos'),
    aba: 'lore' as 'lore' | 'taticas' | 'fraco',
    erroModelo: '',
    aliado: { nome: '', epiteto: '', lore: '' },
  }))
  const mestre = store.papel === 'mestre'
  const contagem = contagemCodex(store.papel)
  const entradas = entradasCodex(l.cat, store.papel)
  const sel = entradas.find((e) => e.id === l.selId && !e.bloqueado) ?? null
  // o watch(cat) do Vue: trocar de categoria abre a primeira entrada liberada
  const catMontada = useLocal(() => ({ v: l.cat }))
  useEffect(() => {
    if (catMontada.v === l.cat) return
    catMontada.v = l.cat
    l.selId = primeiro(l.cat)
  }, [l.cat])
  // o watch(selId) do Vue: outra entrada volta para a aba Lore
  useEffect(() => {
    l.aba = 'lore'
  }, [l.selId])
  const nomeCat = CATEGORIAS.find((c) => c.id === l.cat)!.nome
  const ameaca = sel && ['demonios', 'maykr', 'uac'].includes(l.cat) ? store.bestiario.find((i) => i.id === sel.id) ?? null : null

  // ── Mestre: modelo 3D para qualquer entrada, aliados
  async function enviarModelo(e: ChangeEvent<HTMLInputElement>) {
    const alvo = e.target
    const f = alvo.files?.[0]
    alvo.value = ''
    if (!f || !sel) return
    l.erroModelo = ''
    if (!/\.(stl|3mf)$/i.test(f.name)) return void (l.erroModelo = 'O modelo precisa ser .stl ou .3mf.')
    if (f.size > LIMITE_MODELO) return void (l.erroModelo = `Modelo grande demais (${(f.size / 1048576).toFixed(1)} MB). O limite é ${LIMITE_MODELO / 1048576} MB.`)
    const id = await salvarMidia(f, f.name)
    if (ameaca) ameaca.modelo = id
    else if (l.cat === 'aliados') store.aliados.find((a) => a.id === sel.id)!.modelo = id
    else store.modelos[sel.id] = id
    avisar('Modelo 3D guardado neste aparelho. Exporte a campanha para os jogadores receberem.')
  }
  function novoAliado() {
    const aliado = l.aliado
    if (!aliado.nome.trim()) return
    const id = 'al' + Date.now().toString(36)
    store.aliados.push({ id, nome: aliado.nome.trim(), epiteto: aliado.epiteto.trim(), lore: aliado.lore.trim(), img: null, modelo: null, revelado: false })
    Object.assign(aliado, { nome: '', epiteto: '', lore: '' })
    l.selId = id
  }
  const aliadoSel = l.cat === 'aliados' && sel ? store.aliados.find((a) => a.id === sel.id) ?? null : null

  return (
    <div className="pa pg">
      <div className="atmo" />
      <main className="wrap z" style={{ paddingTop: 20, paddingBottom: 40, display: "flex", flexWrap: "wrap", gap: 20, alignItems: "stretch" }}>
        <aside aria-label="Arquivos do Codex" style={{ flex: "1 1 260px", maxWidth: 320, display: "flex", flexDirection: "column", gap: 16 }}>
          <nav aria-label="Caminho" className="crumbs">
            <a href="/">TERMINAL</a>
            <span aria-hidden="true">›</span>
            <span>CODEX</span>
            <span aria-hidden="true">›</span>
            <b aria-current="page">{(sel?.nome ?? nomeCat).toUpperCase()}</b>
          </nav>
          <h1 className="dsp dsp-fluid">Codex</h1>
          <ul aria-label="Categorias" style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {(CATEGORIAS).map((c) => (
              <li key={c.id}>
                <button type="button" aria-current={l.cat === c.id ? 'true' : undefined} onClick={() => { l.cat = c.id }} style={sx({ width: '100%', display: 'flex', justifyContent: 'space-between', minHeight: '44px', alignItems: 'center', padding: '0 12px', border: 0, cursor: 'pointer', textAlign: 'left', color: l.cat === c.id ? 'var(--osso)' : 'var(--cinza)', background: l.cat === c.id ? 'rgba(179,32,27,.16)' : 'transparent', boxShadow: l.cat === c.id ? 'inset 2px 0 0 var(--uac)' : 'none' })}>
                  <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: ".12em", textTransform: "uppercase" }}>{c.nome}</span>
                  {' '}
                  <span className="mono" style={{ fontSize: 14 }}>
                    {contagem[c.id].revelados}
                    /
                    {contagem[c.id].total}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="hr" />
          <span className="eb">{nomeCat}</span>
          {entradas.length ? <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(130px, 100%), 1fr))", gap: 8, maxHeight: 440, overflow: "auto" }}>
            {(entradas).map((e) => (
              <Fragment key={e.id}>
                {!e.bloqueado ? <button type="button" aria-pressed={l.selId === e.id} onClick={() => { l.selId = e.id }} className="pn" style={sx({ height: 104, border: "0", padding: "0", display: "flex", flexDirection: "column", justifyContent: "flex-end", cursor: "pointer", textAlign: "left" }, { '--edge': l.selId === e.id ? 'var(--uac)' : 'rgba(232,220,200,.14)' })}>
                  <span style={{ position: "absolute", inset: "0" }}>
                    {e.imgMidia ? <ImagemMidia id={e.imgMidia} alt="" /> : e.img ? <Arte src={e.img} alt="" /> : null}
                  </span>
                  <span className="fade-b" />
                  <b className="hc" style={{ position: "relative", fontSize: 15, padding: 8 }}>
                    {e.nome}
                    {!!(mestre && e.revelado && !e.revelado.ficha) && <span className="vh">{" (oculto aos jogadores)"}</span>}
                  </b>
                  {!!(mestre && e.revelado && !e.revelado.ficha) && <span className="tag dim" style={{ position: "absolute", top: 6, right: 6, minHeight: 22 }}>Oculto</span>}
                </button> : <div aria-label="Entrada bloqueada" className="pn static" style={{ height: 104, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
                  <svg width="48" height="44" viewBox="0 0 56 52" aria-hidden="true" style={{ position: "relative", filter: "drop-shadow(0 0 6px rgba(179,32,27,.8))" }}>
                    <path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" strokeWidth="1" />
                  </svg>
                  <span className="corrupt" style={{ position: "relative", fontSize: 14, letterSpacing: ".06em" }}>Arquivo corrompido</span>
                </div>}
              </Fragment>
            ))}
          </div> : (l.cat === 'aliados') ? <p className="mut" style={{ fontSize: 15 }}>Nenhum aliado registrado.</p> : (l.cat === 'grupo') ? <p className="mut" style={{ fontSize: 15 }}>Nenhum combatente registrado.</p> : null}
          {!!(mestre && l.cat === 'aliados') && <form onSubmit={(ev) => { ev.preventDefault(); novoAliado() }} className="pn poco" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            <span className="eb">Novo aliado</span>
            <input value={l.aliado.nome ?? ''} onChange={(ev) => (l.aliado.nome = ev.target.value as never)} aria-label="Nome do aliado" placeholder="Nome" className="inp" />
            <input value={l.aliado.epiteto ?? ''} onChange={(ev) => (l.aliado.epiteto = ev.target.value as never)} aria-label="Epíteto do aliado" placeholder="Epíteto" className="inp" />
            <textarea value={l.aliado.lore ?? ''} onChange={(ev) => (l.aliado.lore = ev.target.value as never)} rows={2} aria-label="Lore do aliado" placeholder="O que o grupo sabe" className="inp" />
            <button type="submit" className="btn btn-s btn-sm on-carvao">Registrar aliado</button>
          </form>}
          <p className="mut" style={{ fontSize: 14 }}>
            {mestre ? 'Você vê tudo. Os jogadores só veem o que for revelado.' : 'ARQUIVO CORROMPIDO · o Mestre libera quando a hora chegar.'}
          </p>
          {!mestre && <ImportarCampanha />}
        </aside>
        <div style={{ flex: "999 1 520px", minWidth: "0" }}>
          {sel ? <Visor3D key={sel.id} id={sel.id} nome={sel.nome} img={sel.img} imgMidia={sel.imgMidia} modelo={sel.modelo} pontos={sel.pontos} /> : <div className="pn static" style={{ height: "clamp(360px, 62vh, 640px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, textAlign: "center", padding: 24 }}>
            <svg width="56" height="52" viewBox="0 0 56 52" aria-hidden="true" style={{ position: "relative", filter: "drop-shadow(0 0 8px rgba(179,32,27,.9))" }}>
              <path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" strokeWidth="1" />
            </svg>
            <b className="hc glitch c-alerta" style={{ position: "relative", fontSize: 24 }}>Nenhum arquivo aberto</b>
            <span style={{ position: "relative", fontSize: 16 }}>
              {entradas.length ? 'Os arquivos desta categoria ainda estão corrompidos.' : 'Nada registrado nesta categoria.'}
            </span>
          </div>}
        </div>
        <aside aria-label="Arquivo" className="pn metal e-sangue" style={{ '--cut': "20px", flex: "1 1 320px", maxWidth: 400, padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
          <span className="eb">
            {"Arquivo · "}
            {nomeCat}
          </span>
          {sel ? <>
            <h2 className="dsp" style={{ fontSize: "clamp(32px, 4vw, 46px)" }}>{sel.nome}</h2>
            {!!sel.epiteto && <p className="lore" style={{ fontSize: 16, fontStyle: "italic", color: "var(--osso-2)" }}>{sel.epiteto}</p>}
            <div role="tablist" className="tabs" style={{ flexWrap: "wrap", overflow: "visible" }}>
              {(ABAS).map(([k, t]) => (
                <button key={k} role="tab" aria-selected={l.aba === k} onClick={() => { l.aba = k }} className={cx("tab", { on: l.aba === k })} style={{ padding: "0 12px" }}>{t}</button>
              ))}
            </div>
            {(l.aba !== 'fraco' && (l.aba === 'lore' ? sel.lore : sel.taticas)?.length) ? <div role="tabpanel" className="lore" style={{ fontSize: 17, display: "flex", flexDirection: "column", gap: 12 }}>
              {vf(l.aba === 'lore' ? sel.lore : sel.taticas, (t, i) => (
                <p key={i}>{t}</p>
              ))}
            </div> : (l.aba === 'fraco' && sel.pontoFraco) ? <div role="tabpanel" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <p style={{ fontSize: 17 }}>
                <b className="eb">{"Alvo "}</b>
                {sel.pontoFraco.alvo}
              </p>
              {!!sel.pontoFraco.armaIdeal && <p style={{ fontSize: 17 }}>
                <b className="eb">{"Arma ideal "}</b>
                {sel.pontoFraco.armaIdeal}
              </p>}
              {!!sel.pontoFraco.efeito && <p style={{ fontSize: 17 }}>{sel.pontoFraco.efeito}</p>}
            </div> : <div role="tabpanel" className="static" style={{ minHeight: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, padding: 20, textAlign: "center", border: "1px solid var(--sangue)" }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" strokeWidth="2" aria-hidden="true" style={{ position: "relative" }}>
                <path d="M6 11h12v10H6Z" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              <b className="hc glitch c-alerta" style={{ position: "relative", fontSize: 22 }}>Arquivo corrompido</b>
              <span style={{ position: "relative", fontSize: 15 }}>
                {mestre ? 'Ainda sem texto para os jogadores: escreva no Bestiário.' : 'Liberado quando alguém descobrir em jogo.'}
              </span>
            </div>}
            {!!mestre && <>
              <div className="hr" />
              {!!ameaca && <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="eb">Revelar aos jogadores</span>
                <button aria-pressed={ameaca.revelado.ficha} onClick={() => { ameaca.revelado.ficha = !ameaca.revelado.ficha }} className={cx("sw", { on: ameaca.revelado.ficha })}>
                  <i />
                  Revelar aos jogadores
                </button>
                {(([['lore', 'Lore'], ['taticas', 'Táticas'], ['pontoFraco', 'Ponto Fraco']] as const)).map(([k, t]) => (
                  <button key={k} aria-pressed={ameaca.revelado[k]} onClick={() => { ameaca.revelado[k] = !ameaca.revelado[k] }} className={cx("sw", { on: ameaca.revelado[k] })}>
                    <i />
                    {t}
                  </button>
                ))}
                <a href="/comando" className="btn btn-g btn-sm" style={{ alignSelf: "flex-start" }}>Editar a ficha no Bestiário</a>
              </div>}
              {!!aliadoSel && <button aria-pressed={aliadoSel.revelado} onClick={() => { aliadoSel.revelado = !aliadoSel.revelado }} className={cx("sw", { on: aliadoSel.revelado })}>
                <i />
                Revelar aos jogadores
              </button>}
              <div className="fld">
                <span className="lbl">Modelo 3D · .stl ou .3mf, até 25 MB</span>
                <label className="btn btn-s btn-sm on-carvao" style={{ cursor: "pointer", alignSelf: "flex-start" }}>
                  {sel.modelo ? 'Trocar modelo 3D' : 'Enviar modelo 3D'}
                  <input id="cx-modelo" type="file" accept=".stl,.3mf" aria-label="Modelo 3D (.stl ou .3mf, até 25 MB)" onChange={enviarModelo} className="vh" />
                </label>
              </div>
              {!!l.erroModelo && <span role="alert" className="c-alerta" style={{ fontSize: 15 }}>{l.erroModelo}</span>}
            </>}
          </> : <p className="mut" style={{ fontSize: 16 }}>Escolha um arquivo à esquerda.</p>}
          <span style={{ flex: 1 }} />
          <span className="mono mut" style={{ fontSize: 14 }}>Sem números de ficha. Estatísticas ficam com o Mestre.</span>
        </aside>
      </main>
    </div>
  )
}
