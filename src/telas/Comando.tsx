'use client'
import { cx } from '@/lib/cx'
import { sx } from '@/lib/cx'
import { vf } from '@/lib/cx'
import { numero } from '@/lib/form'
import type { ChangeEvent } from 'react'
import EditorAmeaca from '@/components/EditorAmeaca'
import Gaveta from '@/components/Gaveta'
import { baixarJson, exportarCampanha, importarCampanha } from '@/lib/pacote'
import { useLocal, useVivo } from '@/lib/vivo'
import { FACCOES, GRAUS, type Inimigo } from '@/rules/bestiario'
import { FONTES_PM, PM_DOIS_NIVEIS, TETO_ATO, type FontePM } from '@/rules/dados'
import { derivar, encerrarCapitulo, inimigoVazio, METODOS, sinal } from '@/rules/motor'
import { ajustarPM, avisar, encerrarCapituloAtual, nivelAlvo, pmAtual, registrarPM, removerPM, resetar, store } from '@/store'
import { useTitulo } from '@/lib/titulo'
import { confirmar } from '@/lib/confirmar'

const rotuloFonte = (f: FontePM | 'ajuste') => (f === 'ajuste' ? 'Ajuste manual' : FONTES_PM[f].nome)
const hora = (iso: string) => new Date(iso).toTimeString().slice(0, 5)

/** Painel do Mestre: o que aqui muda aparece para os jogadores na hora (neste aparelho) ou pelo arquivo da campanha. */
export default function Comando() {
  useVivo(store)
  useTitulo('Comando')
  /** a campanha pode ser trocada inteira (importar, zerar): sempre ler do store */
  const c = store.campanha
  const l = useLocal(() => ({ ajuste: '', nota: '', linhaFeed: '', importando: false, busca: '', faccao: '', grau: '', editando: null as Inimigo | null }))
  function liberar(n: number) {
    store.campanha.interludio = n
    avisar(n ? `Interlúdio liberado: +${n} ${n > 1 ? 'níveis' : 'nível'}.` : 'Interlúdio fechado.')
  }
  function concluir() {
    store.campanha.nivelGrupo = nivelAlvo()
    store.campanha.interludio = 0
    avisar(`Nível do grupo: ${store.campanha.nivelGrupo}.`)
  }
  async function zerar() {
    if (await confirmar({ titulo: 'Começar do zero?', texto: 'Apaga campanha, fichas, Livro e Bestiário deste aparelho. Não há como desfazer.', acao: 'Apagar tudo', perigo: true })) resetar()
  }

  // ── método de atributos e rerolagens (o computed com get/set do Vue)
  const lim = {
    get v() {
      return store.campanha.limiteRerolagens == null ? '' : String(store.campanha.limiteRerolagens)
    },
    set v(v: string | number) {
      store.campanha.limiteRerolagens = String(v).trim() === '' ? null : Math.max(0, Math.floor(Number(v)) || 0)
    },
  }

  // ── Pontos de Marco (R-9.1 e R-9.2)
  const pm = pmAtual()
  const previsao = encerrarCapitulo({ nivelGrupo: nivelAlvo(), ato: store.campanha.ato, pm })
  function ajustar() {
    const v = Math.trunc(Number(l.ajuste))
    if (!v) return
    ajustarPM(v, l.nota)
    l.ajuste = ''
    l.nota = ''
  }
  const contagem = (f: FontePM) => store.campanha.marcos.registro.filter((r) => r.fonte === f).length

  // ── transmissão ao vivo (Crônica)
  function postarFeed() {
    if (!l.linhaFeed.trim()) return
    store.campanha.feed.unshift({ id: 'f' + Date.now().toString(36), quando: new Date().toISOString(), texto: l.linhaFeed.trim() })
    l.linhaFeed = ''
  }

  // ── arquivo da campanha (sincronização sem servidor)
  async function exportar(paraJogadores: boolean) {
    const pac = await exportarCampanha({ paraJogadores })
    const data = new Date().toISOString().slice(0, 10)
    baixarJson(paraJogadores ? `campanha-jogadores-${data}.json` : `campanha-backup-mestre-${data}.json`, pac)
    avisar(paraJogadores ? 'Arquivo dos jogadores pronto: envie para o grupo.' : 'Backup completo salvo.')
  }
  async function importar(e: ChangeEvent<HTMLInputElement>) {
    const alvo = e.target
    const f = alvo.files?.[0]
    if (!f) return
    l.importando = true
    try {
      const r = await importarCampanha(JSON.parse(await f.text()))
      avisar(`Campanha importada: ${r.capitulos} capítulo(s), ${r.codex} arquivo(s) do Codex.`)
    } catch (err) {
      avisar(err instanceof Error ? err.message : 'Arquivo inválido.', true)
    } finally {
      l.importando = false
      alvo.value = ''
    }
  }

  // ── bestiário
  const t = l.busca.trim().toLowerCase()
  const lista = store.bestiario.filter((i) => (!t || i.nome.toLowerCase().includes(t)) && (!l.faccao || i.faccao === l.faccao) && (!l.grau || i.grau === l.grau))
  const novo = () => (l.editando = inimigoVazio())
  function salvarAmeaca(i: Inimigo) {
    const k = store.bestiario.findIndex((x) => x.id === i.id)
    if (k >= 0) store.bestiario[k] = i
    else store.bestiario.push(i)
    l.editando = null
    avisar(`${i.nome} salvo no Bestiário.`)
  }
  function duplicar(i: Inimigo) {
    const copia: Inimigo = { ...JSON.parse(JSON.stringify(i)), id: inimigoVazio().id, nome: `${i.nome} (cópia)`, revelado: { ficha: false, lore: false, taticas: false, pontoFraco: false } }
    store.bestiario.splice(store.bestiario.indexOf(i) + 1, 0, copia)
  }
  async function apagar(i: Inimigo) {
    if (!(await confirmar({ titulo: `Apagar ${i.nome} do Bestiário?`, acao: 'Apagar', perigo: true }))) return
    store.bestiario = store.bestiario.filter((x) => x.id !== i.id)
  }

  return (
    <div className="pa pg">
      <div className="atmo" />
      <main className="wrap z" style={{ maxWidth: 1100, paddingTop: 20, paddingBottom: 48, display: "flex", flexDirection: "column", gap: 20 }}>
        <nav aria-label="Caminho" className="crumbs">
          <a href="/">TERMINAL</a>
          <span aria-hidden="true">›</span>
          <b aria-current="page">COMANDO</b>
        </nav>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
          <h1 className="dsp dsp-fluid">Comando</h1>
          <span className="tag">Comando · restrito</span>
        </div>
        {(store.papel !== 'mestre') ? <div className="pn static" style={{ padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" strokeWidth="2" aria-hidden="true" style={{ position: "relative" }}>
            <path d="M6 11h12v10H6Z" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          <span className="corrupt" style={{ position: "relative" }}>Arquivo corrompido</span>
          <p style={{ position: "relative", fontSize: 17 }}>O Mestre libera quando a hora chegar.</p>
          <button onClick={() => { store.papel = 'mestre' }} className="btn btn-s" style={{ position: "relative" }}>Entrar como Mestre</button>
        </div> : <>
          <section aria-label="Campanha" className="pn metal e-sangue" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 className="hc" style={{ fontSize: 22 }}>Campanha</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: 12 }}>
              <div className="fld">
                <label htmlFor="cato">Ato</label>
                <select id="cato" value={c.ato ?? ''} onChange={(ev) => (c.ato = ev.target.value as never)} className="inp">
                  {vf(TETO_ATO, (t, a) => (
                    <option key={a} value={a}>
                      {"Ato "}
                      {a}
                      {" · até o "}
                      {t}
                      º nível
                    </option>
                  ))}
                </select>
              </div>
              <div className="fld">
                <label htmlFor="ccap">Capítulo</label>
                <input id="ccap" value={c.capitulo ?? ''} onChange={(ev) => (c.capitulo = numero(ev.target.value) as never)} type="number" min="1" className="inp" />
              </div>
              <div className="fld" style={{ gridColumn: "span 2" }}>
                <label htmlFor="ctit">Título do capítulo</label>
                <input id="ctit" value={c.titulo ?? ''} onChange={(ev) => (c.titulo = ev.target.value as never)} className="inp" />
              </div>
            </div>
            <div className="fld">
              <label htmlFor="cres">Resumo público</label>
              <textarea id="cres" value={c.resumo ?? ''} onChange={(ev) => (c.resumo = ev.target.value as never)} className="inp" />
            </div>
            <button aria-pressed={c.aoVivo} onClick={() => { c.aoVivo = !c.aoVivo }} className={cx("sw", { on: c.aoVivo })}>
              <i />
              Sessão ao vivo
            </button>
            {!!c.aoVivo && <form onSubmit={(ev) => { ev.preventDefault(); postarFeed() }} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "flex-end" }}>
              <div className="fld" style={{ flex: "1 1 280px" }}>
                <label htmlFor="cfeed">Linha da transmissão (aparece na Crônica)</label>
                <input id="cfeed" value={l.linhaFeed ?? ''} onChange={(ev) => (l.linhaFeed = ev.target.value as never)} placeholder="O grupo cruzou o portal." className="inp" />
              </div>
              <button type="submit" className="btn btn-s btn-sm on-carvao">Transmitir</button>
            </form>}
            {!!c.feed.length && <ul style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {(c.feed.slice(0, 6)).map((f) => (
                <li key={f.id} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 15 }}>
                  <span className="mono c-ouro">{hora(f.quando)}</span>
                  <span style={{ flex: 1 }}>{f.texto}</span>
                  <button aria-label={`Apagar linha ${f.texto}`} onClick={() => { c.feed = c.feed.filter((x) => x.id !== f.id) }} className="btn btn-g btn-sm">Apagar</button>
                </li>
              ))}
            </ul>}
          </section>
          <section aria-label="Ordens do dia" className="pn metal" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 className="hc" style={{ fontSize: 22 }}>Ordens do dia</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 12 }}>
              <div className="fld">
                <label htmlFor="cps">Próxima sessão (curta)</label>
                <input id="cps" value={c.proximaSessao ?? ''} onChange={(ev) => (c.proximaSessao = ev.target.value as never)} placeholder="SÁB 21/11 · 19:30" className="inp" />
              </div>
              <div className="fld">
                <label htmlFor="cpl">Próxima sessão (por extenso)</label>
                <input id="cpl" value={c.proximaSessaoLonga ?? ''} onChange={(ev) => (c.proximaSessaoLonga = ev.target.value as never)} className="inp" />
              </div>
            </div>
            <div className="fld">
              <label htmlFor="cdu">Desde a última</label>
              <textarea id="cdu" value={c.desdeAUltima ?? ''} onChange={(ev) => (c.desdeAUltima = ev.target.value as never)} className="inp" />
            </div>
            <div className="fld">
              <label htmlFor="cav">Aviso do Mestre</label>
              <textarea id="cav" value={c.aviso ?? ''} onChange={(ev) => (c.aviso = ev.target.value as never)} className="inp" />
            </div>
            <div className="fld">
              <label htmlFor="cran">Rancho da Tropa · hoje</label>
              <input id="cran" value={c.rancho ?? ''} onChange={(ev) => (c.rancho = ev.target.value as never)} className="inp" />
            </div>
          </section>
          <section aria-label="Grupo" className="pn metal e-ouro" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 className="hc" style={{ fontSize: 22 }}>Grupo</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "flex-end" }}>
              <div className="fld">
                <span className="lbl">Nível do grupo</span>
                <span className="ctr">
                  <button aria-label="Diminuir nível do grupo" onClick={() => { c.nivelGrupo = Math.max(1, c.nivelGrupo - 1) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                  </button>
                  <span className="n">{c.nivelGrupo}</span>
                  <button aria-label="Aumentar nível do grupo" onClick={() => { c.nivelGrupo = Math.min(20, c.nivelGrupo + 1) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  </button>
                </span>
              </div>
              <div className="fld" style={{ flex: "1 1 220px" }}>
                <label htmlFor="cmet">Método de atributos</label>
                <select id="cmet" value={c.metodo ?? ''} onChange={(ev) => (c.metodo = ev.target.value as never)} className="inp">
                  {vf(METODOS, (t, m) => (
                    <option key={m} value={m}>{t}</option>
                  ))}
                </select>
              </div>
              <button aria-pressed={c.metodoTravado} onClick={() => { c.metodoTravado = !c.metodoTravado }} className={cx("sw", { on: c.metodoTravado })}>
                <i />
                Travar método para a mesa
              </button>
              <div className="fld" style={{ flex: "0 1 200px" }}>
                <label htmlFor="crer">Rerolagens permitidas</label>
                <input id="crer" value={lim.v ?? ''} onChange={(ev) => (lim.v = ev.target.value as never)} type="number" min="0" placeholder="sem limite" className="inp" />
              </div>
            </div>
            <span className="mut" style={{ fontSize: 15 }}>
              Destravado, cada jogador escolhe entre Conjunto padrão, Compra de 27 pontos e Rolar dados. Vazio = rerolagens sem limite (atributos e Dado de Vida).
            </span>
            <span className="eb">
              {"Interlúdio · "}
              {c.interludio ? `+${c.interludio} liberado (alvo: nível ${nivelAlvo()})` : 'fechado'}
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button onClick={() => { liberar(1) }} className="btn btn-s on-carvao">Liberar +1 nível</button>
              <button onClick={() => { liberar(2) }} className="btn btn-s on-carvao">Liberar +2 níveis</button>
              <button onClick={() => { liberar(0) }} className="btn btn-g">Fechar</button>
              <button disabled={!c.interludio} onClick={concluir} className="btn btn-s">Concluir Interlúdio</button>
            </div>
            <span className="mut" style={{ fontSize: 15 }}>
              Todo combatente novo começa no 1º nível; quem entra com o grupo mais alto sobe pelo Interlúdio até o nível do grupo, com os mesmos Cristais do pacote de entrada.
            </span>
          </section>
          <section aria-label="Pontos de Marco" className="pn metal e-sangue" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
              <h2 className="hc" style={{ fontSize: 22 }}>
                {"Pontos de Marco · Ato "}
                {c.ato}
                {", Capítulo "}
                {c.capitulo}
              </h2>
              <span className="mono" style={{ fontSize: 26, fontWeight: 700 }}>
                {pm}
                {" PM"}
              </span>
            </div>
            <div role="img" aria-label={`${pm} de ${PM_DOIS_NIVEIS} PM para dois níveis`} className="trk honra lg"><b style={sx({ width: Math.min(100, (pm / PM_DOIS_NIVEIS) * 100) + '%' })} /></div>
            <p role="status" style={{ fontSize: 16 }}>
              {previsao.niveis}
              {" "}
              {previsao.niveis === 1 ? 'nível' : 'níveis'}
              {" ao encerrar"}
              {!!previsao.cristais && <>
                {" · "}
                {previsao.cristais}
                {" Cristal(is) Sentinela pelo teto do ato (nível "}
                {TETO_ATO[c.ato]}
                )
              </>}
              {". Com "}
              {PM_DOIS_NIVEIS}
              {" PM ou mais, o grupo sobe dois."}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {vf(FONTES_PM, (f, k) => (
                <button key={k} aria-label={`${f.nome} +${f.pm}${f.max ? ` (máximo ${f.max} por capítulo)` : ''}`} onClick={() => { registrarPM(k) }} className="chip" style={{ minHeight: 44, cursor: "pointer" }}>
                  {f.nome}
                  {" +"}
                  {f.pm}
                  {!!f.max && <>
                    {" · "}
                    {contagem(k)}
                    /
                    {f.max}
                  </>}
                </button>
              ))}
            </div>
            <form onSubmit={(ev) => { ev.preventDefault(); ajustar() }} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "flex-end" }}>
              <div className="fld" style={{ flex: "0 1 140px" }}>
                <label htmlFor="pm-ajuste">Ajuste manual</label>
                <input id="pm-ajuste" value={l.ajuste ?? ''} onChange={(ev) => (l.ajuste = ev.target.value as never)} type="number" placeholder="+2 ou −1" className="inp" />
              </div>
              <div className="fld" style={{ flex: "1 1 220px" }}>
                <label htmlFor="pm-nota">Motivo</label>
                <input id="pm-nota" value={l.nota ?? ''} onChange={(ev) => (l.nota = ev.target.value as never)} className="inp" />
              </div>
              <button type="button" onClick={ajustar} className="btn btn-s btn-sm on-carvao">Ajustar</button>
            </form>
            {c.marcos.registro.length ? <ol aria-label="Registro de PM do capítulo" style={{ display: "flex", flexDirection: "column", gap: 2, maxHeight: 240, overflow: "auto" }}>
              {([...c.marcos.registro].reverse()).map((r) => (
                <li key={r.id} style={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr) auto auto", gap: 10, alignItems: "center", padding: "4px 6px", fontSize: 15 }}>
                  <span className="mono c-ouro">{hora(r.quando)}</span>
                  <span>
                    {rotuloFonte(r.fonte)}
                    {r.nota ? ` · ${r.nota}` : ''}
                  </span>
                  <span className="mono">{sinal(r.pm)}</span>
                  <button aria-label={`Desfazer ${rotuloFonte(r.fonte)}`} onClick={() => { removerPM(r.id) }} className="btn btn-g btn-sm">Desfazer</button>
                </li>
              ))}
            </ol> : <p className="mut" style={{ fontSize: 15 }}>Nenhum ponto registrado neste capítulo.</p>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
              <button aria-pressed={c.marcos.visivel} onClick={() => { c.marcos.visivel = !c.marcos.visivel }} className={cx("sw", { on: c.marcos.visivel })}>
                <i />
                PM visível aos jogadores
              </button>
              <span style={{ flex: 1 }} />
              <button onClick={encerrarCapituloAtual} className="btn btn-p">Encerrar capítulo</button>
            </div>
            {!!c.marcos.historico.length && <details>
              <summary className="eb" style={{ cursor: "pointer", minHeight: 32 }}>Capítulos encerrados</summary>
              {(c.marcos.historico).map((h) => (
                <p key={h.quando} className="mono mut" style={{ fontSize: 14 }}>
                  {"Ato "}
                  {h.ato}
                  {" · Cap. "}
                  {h.capitulo}
                  {" · "}
                  {h.pm}
                  {" PM · +"}
                  {h.niveis}
                  {" nível(is)"}
                  {h.cristais ? ` · ${h.cristais} Cristal(is)` : ''}
                </p>
              ))}
            </details>}
          </section>
          <section aria-label="Fichas" className="pn metal" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 className="hc" style={{ fontSize: 22 }}>Fichas do grupo</h2>
            {!store.combatentes.length && <p className="mut" style={{ fontSize: 16 }}>Nenhum combatente registrado.</p>}
            {(store.combatentes).map((p) => (
              <div className="caixa" key={p.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, padding: "12px 14px" }}>
                <a href={'/combatentes/' + p.id} style={{ flex: "1 1 240px", display: "flex", flexDirection: "column" }}>
                  <b style={{ fontSize: 18 }}>{p.nome}</b>
                  <span className="mono mut" style={{ fontSize: 14 }}>
                    {derivar(p).rotulo}
                    {" · NV "}
                    {p.nivel}
                    {" · HONRA "}
                    {sinal(p.honra)}
                    {p.rolagensLog?.length ? ` · ${p.rolagensLog.length} rolagem(ns)` : ''}
                  </span>
                </a>
                <span className={cx("tag", p.status === 'aprovado' ? 'ok' : 'gold')}>{p.status === 'aprovado' ? 'Aprovado' : 'Aguardando'}</span>
                {(p.status !== 'aprovado') ? <button onClick={() => { p.status = 'aprovado' }} className="btn btn-s btn-sm">Aprovar</button> : <button onClick={() => { p.status = 'aguardando' }} className="btn btn-g btn-sm">Devolver</button>}
              </div>
            ))}
          </section>
          <section aria-label="Bestiário" className="pn metal e-sangue" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
              <h2 className="hc" style={{ fontSize: 22 }}>
                {"Bestiário · "}
                {store.bestiario.length}
                {" ameaças"}
              </h2>
              <button onClick={novo} className="btn btn-s btn-sm on-carvao">Nova ameaça</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: 10 }}>
              <div className="fld">
                <label htmlFor="bbusca">Buscar</label>
                <input id="bbusca" value={l.busca ?? ''} onChange={(ev) => (l.busca = ev.target.value as never)} type="search" placeholder="Nome da ameaça" className="inp" />
              </div>
              <div className="fld">
                <label htmlFor="bfac">Facção</label>
                <select id="bfac" value={l.faccao ?? ''} onChange={(ev) => (l.faccao = ev.target.value as never)} className="inp">
                  <option value="">Todas</option>
                  {(FACCOES).map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div className="fld">
                <label htmlFor="bgrau">Grau</label>
                <select id="bgrau" value={l.grau ?? ''} onChange={(ev) => (l.grau = ev.target.value as never)} className="inp">
                  <option value="">Todos</option>
                  {(GRAUS).map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>
            <ul style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {(lista).map((i) => (
                <li className="caixa" key={i.id} data-inimigo={i.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, padding: "8px 12px" }}>
                  <span style={{ flex: "1 1 220px", display: "flex", flexDirection: "column" }}>
                    <b style={{ fontSize: 17 }}>{i.nome}</b>
                    <span className="mono mut" style={{ fontSize: 14 }}>
                      {i.faccao}
                      {" · "}
                      {i.grau}
                      {" · ND "}
                      {i.nd}
                      {" · "}
                      {i.papel}
                      {" · CA "}
                      {i.ca}
                      {" · PV "}
                      {i.pv}
                    </span>
                  </span>
                  <span className={cx("tag", i.revelado.ficha ? 'ok' : 'dim')}>{i.revelado.ficha ? 'Revelado' : 'Oculto'}</span>
                  <button aria-label={`Editar ${i.nome}`} onClick={() => { l.editando = i }} className="btn btn-g btn-sm">Editar</button>
                  <button aria-label={`Duplicar ${i.nome}`} onClick={() => { duplicar(i) }} className="btn btn-g btn-sm">Duplicar</button>
                  <button aria-label={`Apagar ${i.nome}`} onClick={() => { apagar(i) }} className="btn btn-g btn-sm" style={{ color: "var(--alerta)" }}>Apagar</button>
                </li>
              ))}
            </ul>
            {!lista.length && <p className="mut" style={{ fontSize: 16 }}>Nenhum sinal nesta frequência.</p>}
          </section>
          <section aria-label="Livro e arquivo da campanha" className="pn poco" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 className="hc" style={{ fontSize: 22 }}>Livro, Escriba e arquivo da campanha</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <a href="/livro" className="btn btn-s btn-sm on-carvao">Atos e capítulos</a>
              <a href="/comando/notas" className="btn btn-s btn-sm on-carvao">Notas de cena</a>
              <a href="/comando/revisao" className="btn btn-s btn-sm on-carvao">Revisão do capítulo</a>
            </div>
            <p style={{ fontSize: 16 }}>
              O site guarda tudo neste aparelho. Para os jogadores receberem capítulos, imagens e o Codex, exporte o arquivo e envie ao grupo; cada um importa no próprio Portal.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <button onClick={() => { exportar(true) }} className="btn btn-s btn-sm">Exportar para os jogadores</button>
              <button onClick={() => { exportar(false) }} className="btn btn-g btn-sm">Backup completo do Mestre</button>
              <label className="btn btn-g btn-sm" style={{ cursor: "pointer" }}>
                Importar arquivo
                <input type="file" accept="application/json,.json" aria-label="Importar campanha" disabled={l.importando} onChange={importar} className="vh" />
              </label>
            </div>
            <div className="hr" />
            <button onClick={zerar} className="btn btn-g" style={{ alignSelf: "flex-start", color: "var(--alerta)" }}>Apagar tudo e começar do zero</button>
          </section>
        </>}
      </main>
      {!!l.editando && <Gaveta rotulo={l.editando.nome ? `Ameaça · ${l.editando.nome}` : 'Nova ameaça'} cor="var(--alerta)" onFechar={() => { l.editando = null }}>
        <EditorAmeaca inimigo={l.editando} onSalvar={salvarAmeaca} onCancelar={() => { l.editando = null }} />
      </Gaveta>}
    </div>
  )
}
