'use client'
import { cx } from '@/lib/cx'
import { sx } from '@/lib/cx'
import { vf } from '@/lib/cx'
import { useParams, useRouter } from 'next/navigation'
import Arte from '@/components/Arte'
import DetalheProtocolo from '@/components/DetalheProtocolo'
import ImprimirDossie from '@/components/ImprimirDossie'
import Retrato from '@/components/Retrato'
import RoladorDados from '@/components/RoladorDados'
import SeletorProtocolos from '@/components/SeletorProtocolos'
import Termo from '@/components/Termo'
import { useLocal, useVivo } from '@/lib/vivo'
import { ANTECEDENTE, ARMAS, ARMADURAS, ATRS, CLASSE, ESTILOS, ITENS, MUNICAO, ORIGEM, RACA, type TipoMun } from '@/rules/dados'
import { d as dado, derivar, nivelBandoleira, pendencia, rolar, sinal, type Ataque } from '@/rules/motor'
import { PROTOCOLO, type Protocolo } from '@/rules/protocolos'
import { avisar, combatente, niveisPendentes, removerCombatente, store } from '@/store'
import NaoEncontrado from '@/telas/NaoEncontrado'
import { useTitulo } from '@/lib/titulo'
import { confirmar } from '@/lib/confirmar'

const ABAS = [['combate', 'Combate'], ['pericias', 'Perícias'], ['arsenal', 'Arsenal'], ['protocolos', 'Protocolos'], ['equip', 'Equipamento'], ['honra', 'Honra e Base'], ['historia', 'História']]
const hora = () => new Date().toTimeString().slice(0, 5)
const limitar = (v: number, max: number) => Math.max(0, Math.min(max, v))
const pips = (v: number, max: number) => Array.from({ length: 10 }, (_, i) => (i < Math.round((v / max) * 10) ? 'var(--ouro)' : 'var(--metal)'))
const quando = (q: string) => (/^\d{4}-/.test(q) ? new Date(q).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : q)

export default function Ficha() {
  useVivo(store)
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const l = useLocal(() => ({
    sessao: true,
    aba: 'combate',
    ult: null as { nome: string; d20: number; ataque: string; dano: string } | null,
    log: [] as string[],
    novaCond: '',
    foco: null as Protocolo | null,
    editandoProt: false,
  }))
  const p = combatente(params.id)
  useTitulo(p ? `${p.nome} · Ficha` : null)
  // no Vue os computed só rodavam dentro do v-else; aqui a ficha ausente sai antes deles
  if (!p) return <NaoEncontrado />
  const d = derivar(p)
  const raca = RACA[p.raca!]
  const classe = CLASSE[p.classe!]
  const pend = niveisPendentes(p)
  const mestre = store.papel === 'mestre'

  function atacar(a: Ataque) {
    const e = p!.estado
    const gasto = ARMAS[a.id].mun
    if (l.sessao && gasto) {
      const tem = e.municao[gasto.tipo] ?? 0
      if (tem < gasto.gasto) return avisar(`Configuração instável: sem ${MUNICAO[gasto.tipo].nome.toLowerCase()} para ${a.nome}.`, true)
      e.municao[gasto.tipo] = tem - gasto.gasto
    }
    const d20 = dado(20)
    const crit = d20 === 20
    const dados = rolar(a.dados.n * (crit ? 2 : 1), a.dados.f)
    const total = dados.reduce((s, v) => s + v, 0) + a.modDano
    l.ult = {
      nome: a.nome, d20,
      ataque: `${d20} ${a.bonus >= 0 ? '+' : '−'} ${Math.abs(a.bonus)} = ${d20 + a.bonus}` + (crit ? ' · CRÍTICO' : d20 === 1 ? ' · FALHA CRÍTICA' : ''),
      dano: dados.join(' + ') + (a.modDano ? ` ${a.modDano > 0 ? '+' : '−'} ${Math.abs(a.modDano)}` : '') + ` = ${total}`,
    }
    l.log = [`${hora()} · ${a.nome.split(' ')[0]} ${d20 + a.bonus} · ${total} de dano`, ...l.log].slice(0, 6)
  }
  function testar(nome: string, bonus: number) {
    const d20 = dado(20)
    l.ult = { nome, d20, ataque: `${d20} ${bonus >= 0 ? '+' : '−'} ${Math.abs(bonus)} = ${d20 + bonus}`, dano: '—' }
    l.log = [`${hora()} · ${nome} ${d20 + bonus}`, ...l.log].slice(0, 6)
  }
  const municao = (Object.keys(d.municaoMax) as TipoMun[]).map((t) => ({ t, nome: MUNICAO[t].nome, v: p.estado.municao[t] ?? 0, max: d.municaoMax[t]! }))
  function mun(t: TipoMun, delta: number, max: number) {
    p!.estado.municao[t] = limitar((p!.estado.municao[t] ?? 0) + delta, max)
  }
  function descansoLongo() {
    const e = p!.estado
    e.pv = p!.raca === 'sentinela' ? Math.max(e.pv, Math.floor(d.pvMax / 2)) : d.pvMax
    e.pep = d.pepMax
    e.dv = Math.min(p!.nivel, e.dv + Math.max(1, Math.floor(p!.nivel / 2)))
    e.condicoes = []
    avisar(p!.raca === 'sentinela' ? 'Vigília Eterna: metade dos PV e todo o PEP de volta.' : 'Descanso longo: PV e PEP restaurados.')
  }
  function addCond() {
    const c = l.novaCond.trim()
    if (c && !p!.estado.condicoes.includes(c)) p!.estado.condicoes.push(c)
    l.novaCond = ''
  }
  function honra(delta: number) {
    const q = p!
    q.honra = Math.max(-8, Math.min(8, q.honra + delta))
    q.historico.unshift({ quando: new Date().toISOString(), texto: `Honra ${sinal(q.honra)} · ${derivar(q).honra.faixa}` })
  }
  function aprovar() {
    p!.status = 'aprovado'
    avisar('Ficha aprovada pelo comando.')
  }
  async function excluir() {
    const { id, nome } = p!
    if (!(await confirmar({ titulo: `Apagar ${nome} para sempre?`, texto: 'A ficha some deste aparelho. Não há como desfazer.', acao: 'Apagar', perigo: true }))) return
    removerCombatente(id)
    router.push('/combatentes')
  }
  /** a ficha está completa (selada ou aprovada): o rolador entra no acompanhamento ao vivo */
  const completa = p.status !== 'rascunho' && d.completo

  // protocolos escolhidos, com o cartão completo
  const meus = p.protocolos.map((id) => PROTOCOLO[id]).filter(Boolean).sort((a, b) => a.nivel - b.nivel || a.nome.localeCompare(b.nome))
  const faltaProt = pendencia(p, 'protocolos')

  // inventário: coletáveis e power-ups contados; melhorias e equipamento pela ficha
  const inv = (id: string) => p!.estado.inventario?.[id] ?? 0
  function mudarInv(id: string, delta: number) {
    const e = p!.estado
    e.inventario = { ...(e.inventario ?? {}), [id]: Math.max(0, inv(id) + delta) }
  }
  const band = (Object.keys(MUNICAO) as TipoMun[]).map((t) => nivelBandoleira(p, t))
  const melhorias = {
    cristal_sentinela: p.cristais.length,
    bandoleira_1: band.filter((n) => n >= 1).length,
    bandoleira_2: band.filter((n) => n >= 2).length,
    ficha_praetor: [4, 8, 12, 16, 20].filter((n) => p.nivel >= n).length,
    drone_campo: [3, 6, 9, 12, 15, 18].filter((n) => p.nivel >= n).length,
  } as Record<string, number>

  return (
    <>
    {(!p || !p.raca || !p.classe) ? <NaoEncontrado /> : <div className="pa pg">
      <div className="atmo" />
      <main className="wrap z" style={{ paddingTop: 20, paddingBottom: 40, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <nav aria-label="Caminho" className="crumbs">
            <a href="/">TERMINAL</a>
            <span aria-hidden="true">›</span>
            <a href="/combatentes">MEUS COMBATENTES</a>
            <span aria-hidden="true">›</span>
            <b aria-current="page">{p.nome.toUpperCase()}</b>
          </nav>
          <div className="no-print" style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span className={cx("tag", p.status === 'aprovado' ? 'ok' : 'gold')}>{p.status === 'aprovado' ? 'Aprovado pelo Mestre' : 'Aguardando o Mestre'}</span>
            {!!(mestre && p.status !== 'aprovado') && <button onClick={aprovar} className="btn btn-s btn-sm c-ouro">Aprovar</button>}
            <button aria-pressed={l.sessao} onClick={() => { l.sessao = !l.sessao }} className={cx("sw", { on: l.sessao })}>
              <i />
              Modo sessão
            </button>
            <ImprimirDossie p={p} classe="btn btn-s btn-sm" />
          </div>
        </div>
        {!!pend && <div role="status" className="pn e-ouro no-print" style={{ '--fill': "linear-gradient(90deg, #2A1F0B, #171312 60%)", padding: "14px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
          <span className="live" style={{ color: "var(--ouro-hi)" }}>
            Interlúdio disponível: +
            {pend}
            {" "}
            {pend > 1 ? 'níveis' : 'nível'}
          </span>
          <span style={{ fontSize: 17, flex: 1, minWidth: 260 }}>A Base Tycho chama para o treinamento. Subida guiada, um nível por vez.</span>
          <a href={`/combatentes/${p.id}/interludio`} className="btn btn-p">Começar Interlúdio</a>
        </div>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "flex-start" }}>
          <aside aria-label="Retrato e identidade" style={{ flex: "1 1 260px", maxWidth: 300, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ position: "relative" }}>
              <Retrato p={p} ml="26px" style={{ aspectRatio: "3 / 4" }} />
              <span className="mono" style={{ position: "absolute", left: 12, bottom: 10, fontSize: 14, color: "var(--ouro)", zIndex: 4 }}>
                {"UAC · "}
                {p.id.slice(-4).toUpperCase()}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <h1 className="dsp dsp-sub">{p.nome}</h1>
              <p style={{ fontSize: 17 }}>{d.rotulo}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span className="chip">
                  {"NÍVEL "}
                  {p.nivel}
                </span>
                <span className="chip">{ORIGEM[raca.origem].nome.toUpperCase()}</span>
                <span className="chip">
                  {"PROF "}
                  {sinal(d.prof)}
                </span>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <h2 className="eb"><Termo id="honra">Honra</Termo></h2>
                <span className="mono c-ouro" style={{ fontSize: 15 }}>
                  {sinal(p.honra)}
                  {" · "}
                  {d.honra.faixa.toUpperCase()}
                </span>
              </div>
              <div role="img" aria-label={`Barra de Honra de −8 a +8, valor ${sinal(p.honra)}`} style={{ position: "relative", height: 18, background: "linear-gradient(90deg, #5A0C0A 0%, var(--metal) 40%, var(--metal) 60%, #6E5216 100%)", border: "1px solid var(--linha2)" }}>
                <span style={sx({ position: "absolute", top: -5, bottom: -5, width: 4, marginLeft: -2, background: "var(--osso)", boxShadow: "0 0 8px var(--ouro)" }, { left: d.honra.pct + '%' })} />
                <span style={{ position: "absolute", left: "50%", top: "0", bottom: "0", width: 1, background: "rgba(232,220,200,.4)" }} />
              </div>
              <div className="mono mut" style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span>−8 INFAME</span>
                <span>0</span>
                <span>LENDÁRIO +8</span>
              </div>
              {!!mestre && <div className="no-print" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="tag">Comando</span>
                <span className="ctr">
                  <button aria-label="Menos 1 de Honra" onClick={() => { honra(-1) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                  </button>
                  <span className="n">{sinal(p.honra)}</span>
                  <button aria-label="Mais 1 de Honra" onClick={() => { honra(1) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  </button>
                </span>
              </div>}
            </div>
            <div className="hr" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h2 className="eb">Histórico</h2>
              {vf(p.historico.slice(0, 8), (h, i) => (
                <p key={i} style={{ fontSize: 15, display: "flex", gap: 10 }}>
                  <span className="mono c-ouro" style={{ flex: "none" }}>{quando(h.quando)}</span>
                  {h.texto}
                </p>
              ))}
            </div>
            <button onClick={excluir} className="btn btn-g btn-sm no-print" style={{ alignSelf: "flex-start", color: "var(--alerta)" }}>Apagar combatente</button>
          </aside>
          <section aria-label="Regras do combatente" style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: 16 }}>
            <div role="tablist" className="tabs no-print">
              {(ABAS).map((t) => (
                <button key={t[0]} role="tab" aria-selected={l.aba === t[0]} onClick={() => { l.aba = t[0] }} className={cx("tab", { on: l.aba === t[0] })}>{t[1]}</button>
              ))}
            </div>
            {(l.aba === 'combate') ? <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                <h2 className="eb">Ataques · clique para rolar</h2>
                <span className="mono mut" style={{ fontSize: 14 }}>
                  {"TR "}
                  {ATRS.filter((a) => d.tr[a].prof).map((a) => `${a} ${sinal(d.tr[a].valor)}`).join(' · ')}
                </span>
              </div>
              {(d.ataques).map((a) => (
                <button key={a.id} title={a.formula} onClick={() => { atacar(a) }} className="pn metal heat" style={{ display: "grid", gridTemplateColumns: "minmax(72px, 140px) 1fr auto auto", alignItems: "center", gap: "clamp(8px, 2vw, 18px)", padding: "10px 18px 10px 10px", width: "100%", border: "0", cursor: "pointer", textAlign: "left", color: "inherit" }}>
                  <span style={{ display: "block", height: 56 }}><Arte src={a.img} alt={a.nome} w={850} h={280} poco /></span>
                  <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: "0" }}>
                    <b className="hc" style={{ fontSize: 20 }}>{a.nome}</b>
                    <span className="mut" style={{ fontSize: 15 }}>
                      {a.nota}
                      {a.proficiente ? '' : ' · sem proficiência'}
                    </span>
                  </span>
                  <span className="mono" style={{ fontSize: 22, fontWeight: 700 }}>{a.cd != null ? `CD ${a.cd}` : sinal(a.bonus)}</span>
                  <span className="mono" style={{ fontSize: 17, minWidth: 84, textAlign: "right" }}>{a.dano}</span>
                </button>
              ))}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
                <div role="status" aria-live="polite" className="pn poco e-sangue" style={{ flex: "2 1 320px", padding: "16px 18px", display: "flex", gap: 18, alignItems: "center" }}>
                  <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style={{ flex: "none" }}>
                    <path d="M32 3 57 17v30L32 61 7 47V17Z" fill="#1E1B1A" stroke="#E8DCC8" strokeWidth="2" />
                    <path d="M32 3 20 26h24ZM20 26 7 17M44 26l13-9M20 26l-9 21M44 26l9 21M20 26l12 22 12-22M32 48v13" fill="none" stroke="rgba(232,220,200,.35)" strokeWidth="1.5" />
                    <text x="32" y="40" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="17" fontWeight="700" style={{ fill: l.ult?.d20 === 20 ? '#E8B954' : l.ult?.d20 === 1 ? 'var(--alerta)' : 'var(--osso)' }}>{l.ult?.d20 ?? '—'}</text>
                  </svg>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span className="eb">
                      {"Última rolagem · "}
                      {l.ult?.nome ?? 'nenhuma'}
                    </span>
                    <span className="mono" style={{ fontSize: 20, fontWeight: 700 }}>
                      {l.ult ? (l.ult.dano === '—' ? 'Teste ' : 'Ataque ') + l.ult.ataque : 'Clique num ataque.'}
                    </span>
                    {!!(l.ult && l.ult.dano !== '—') && <span className="mono" style={{ fontSize: 16 }}>
                      {"Dano "}
                      {l.ult.dano}
                    </span>}
                  </div>
                </div>
                <div className="pn poco" style={{ flex: "1 1 200px", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
                  <h2 className="eb">Registro</h2>
                  {vf(l.log, (l, i) => (
                    <span key={i} className="mono mut" style={{ fontSize: 14 }}>{l}</span>
                  ))}
                  {!l.log.length && <span className="mono mut" style={{ fontSize: 14 }}>Sem rolagens nesta sessão.</span>}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(170px, 100%), 1fr))", gap: 10 }}>
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k">CD Granada</span>
                  <span className="v">{d.cdArma}</span>
                  <span className="m">
                    {"Fragmentação · ombro · "}
                    <Termo id="ciclo">Ciclo 5–6</Termo>
                  </span>
                </div>
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k">CD Lança-Chamas</span>
                  <span className="v">{d.cdArma}</span>
                  <span className="m">ombro</span>
                </div>
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k"><Termo id="execucao">Execução</Termo></span>
                  <span className="v">{d.execucao}</span>
                  <span className="m">
                    {"cura ao executar "}
                    <Termo id="vacilante">Vacilante</Termo>
                  </span>
                </div>
                {!!d.cdProtocolo && <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k">CD Protocolo</span>
                  <span className="v">{d.cdProtocolo}</span>
                  <span className="m">
                    {"ataque "}
                    {sinal(d.ataqueProtocolo!)}
                  </span>
                </div>}
                <div className="at" style={{ alignItems: "flex-start", padding: 12, gap: 6 }}>
                  <span className="k">Condições</span>
                  {!p.estado.condicoes.length && <span className="v" style={{ fontSize: 18 }}>nenhuma</span>}
                  <span style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {(p.estado.condicoes).map((c) => (
                      <button key={c} aria-label={'Remover ' + c} onClick={() => { p.estado.condicoes = p.estado.condicoes.filter((x) => x !== c) }} className="chip neg">
                        {c}
                        {" ×"}
                      </button>
                    ))}
                  </span>
                  {!!l.sessao && <select value={l.novaCond ?? ''} aria-label="Adicionar condição" onChange={(ev) => { ((ev) => (l.novaCond = ev.target.value as never))(ev); addCond() }} className="inp no-print" style={{ minHeight: 44, fontSize: 15 }}>
                    <option value="">+ adicionar</option>
                    {(['Exposto', 'Em chamas', 'Congelado', 'Sobrecarga', 'Caído', 'Amedrontado', 'Envenenado', 'Atordoado', 'Agarrado', 'Impedido']).map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>}
                </div>
              </div>
              {!!(l.sessao && completa) && <RoladorDados p={p} className="no-print" />}
            </div> : (l.aba === 'pericias') ? <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: 8 }}>
                {(d.pericias).map((s) => (
                  <button key={s.id} onClick={() => { testar(s.nome, s.valor) }} className="at" style={sx({ flexDirection: "row", justifyContent: "space-between", padding: "12px 14px", cursor: "pointer", color: "inherit" }, s.prof ? 'border-color: rgba(201,150,42,.45)' : '')}>
                    <span style={{ fontSize: 17 }}>
                      {s.nome}
                      <span className="mut" style={{ fontSize: 14 }}>
                        {" · "}
                        {s.atr}
                        {s.esp ? ' · esp.' : ''}
                      </span>
                    </span>
                    <span className={cx("mono", s.prof ? 'c-ouro' : 'mut')} style={{ fontSize: 18 }}>{sinal(s.valor)}</span>
                  </button>
                ))}
              </div>
              <p className="mut" style={{ fontSize: 15 }}>
                {"Percepção passiva "}
                {d.percepcaoPassiva}
                {". Em ouro, as perícias com proficiência; clique para rolar. Honra "}
                {d.honra.faixa}
                {": "}
                {d.honra.efeito}
              </p>
              {!!(l.ult && l.ult.dano === '—') && <p role="status" className="mono" style={{ fontSize: 18 }}>
                {l.ult.nome}
                {": "}
                {l.ult.ataque}
              </p>}
            </> : (l.aba === 'arsenal') ? <>
              <p style={{ fontSize: 17 }}>
                {d.ataques.map((a) => a.nome).join(', ')}
                {" e Motosserra. Equipamento de ombro: Granada de Fragmentação e Lança-Chamas."}
              </p>
              {(d.ataques).map((a) => (
                <div key={a.id} className="at" style={{ alignItems: "flex-start", padding: "12px 14px" }}>
                  <span style={{ fontSize: 17 }}>
                    <b>{a.nome}</b>
                    {" · "}
                    {ARMAS[a.id].alcance}
                    {" · "}
                    {ARMAS[a.id].tipoDano}
                  </span>
                  <span className="mono mut" style={{ fontSize: 14 }}>{a.formula}</span>
                </div>
              ))}
            </> : (l.aba === 'protocolos') ? <>
              {!d.conj ? <div className="drop" style={{ minHeight: 180, padding: 20 }}>
                <span className="hc" style={{ fontSize: 20, color: "var(--osso)" }}>Nenhum protocolo</span>
                <span style={{ fontSize: 16 }}>
                  {classe.nome}
                  {" não conjura"}
                  {classe.conj ? ' neste nível ou arquétipo' : ''}
                  . Esta aba aparece para conjuradores.
                </span>
              </div> : <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(170px, 100%), 1fr))", gap: 10 }}>
                  <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                    <span className="k">CD</span>
                    <span className="v">{d.cdProtocolo}</span>
                    <span className="m">
                      {"8 + prof + "}
                      {d.conj.atr}
                    </span>
                  </div>
                  <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                    <span className="k">Ataque</span>
                    <span className="v">{sinal(d.ataqueProtocolo!)}</span>
                    <span className="m">{d.conj.modo}</span>
                  </div>
                  <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                    <span className="k">Células Argent</span>
                    <span className="v" style={{ fontSize: 20 }}>{d.cca}</span>
                    <span className="m">por nível de célula</span>
                  </div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                  <h2 className="eb">
                    {"Protocolos escolhidos · "}
                    {meus.length}
                  </h2>
                  <span style={{ flex: 1 }} />
                  <button aria-pressed={l.editandoProt} onClick={() => { l.editandoProt = !l.editandoProt }} className="btn btn-s btn-sm on-carvao no-print">{l.editandoProt ? 'Concluir edição' : 'Editar protocolos'}</button>
                </div>
                {!!faltaProt && <span role="status" className="c-alerta" style={{ fontSize: 15 }}>
                  {"Configuração instável: "}
                  {faltaProt}
                  .
                </span>}
                {l.editandoProt ? <SeletorProtocolos p={p} /> : <>
                  {!meus.length && <p className="mut" style={{ fontSize: 16 }}>Nenhum protocolo escolhido ainda. Use “Editar protocolos”.</p>}
                  {!!l.foco && <DetalheProtocolo x={l.foco} onFechar={() => { l.foco = null }} />}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(260px, 100%), 1fr))", gap: 6 }}>
                    {(meus).map((x) => (
                      <button key={x.id} type="button" aria-pressed={l.foco?.id === x.id} onClick={() => { l.foco = x }} className="at" style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", cursor: "pointer", color: "inherit", minHeight: 44 }}>
                        <span style={{ fontSize: 16, textAlign: "left" }}>
                          {x.nome}
                          <span className="mut" style={{ fontSize: 14 }}>
                            {" · "}
                            {x.tipo}
                          </span>
                        </span>
                        <span className="mono c-ouro" style={{ fontSize: 14 }}>{x.nivel ? x.nivel + 'º' : 'truque'}</span>
                      </button>
                    ))}
                  </div>
                </>}
                {!!p.anotacoes && <div className="pn poco" style={{ padding: "12px 14px" }}>
                  <h2 className="eb">Anotações</h2>
                  <p style={{ fontSize: 15, whiteSpace: "pre-line" }}>{p.anotacoes}</p>
                </div>}
              </>}
            </> : (l.aba === 'equip') ? <>
              <p style={{ fontSize: 17 }}>{d.caFormula}</p>
              <p style={{ fontSize: 17 }}>{classe.kitTxt}</p>
              {!!p.estilo && <p style={{ fontSize: 17 }}>
                <b>
                  {"Estilo de Combate: "}
                  {ESTILOS[p.estilo].nome}
                  .
                </b>
                {" "}
                {ESTILOS[p.estilo].texto}
              </p>}
              {!!classe.armadura && <p style={{ fontSize: 17 }}>
                <b>Armadura:</b>
                {" "}
                {ARMADURAS[classe.armadura].nome}
                {classe.escudo ? ' e escudo' : ''}
                .
              </p>}
              <p style={{ fontSize: 17 }}>
                <b>
                  {classe.gancho.nome}
                  .
                </b>
                {" "}
                {classe.gancho.texto}
              </p>
              <h2 className="eb">Equipamento</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(220px, 100%), 1fr))", gap: 8 }}>
                {(ITENS.filter((x) => x.grupo === 'equipamento')).map((i) => (
                  <div key={i.id} className="pn metal" style={{ display: "grid", gridTemplateColumns: "72px 1fr", gap: 10, alignItems: "center", padding: "8px 10px 8px 8px" }}>
                    <span style={{ display: "block", height: 60 }}><Arte src={i.img} alt={i.nome} w={680} h={570} poco /></span>
                    <span>
                      <b style={{ fontSize: 16 }}>{i.nome}</b>
                      <span className="mut" style={{ display: "block", fontSize: 14 }}>{i.texto}</span>
                    </span>
                  </div>
                ))}
              </div>
              <h2 className="eb">Melhorias</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(220px, 100%), 1fr))", gap: 8 }}>
                {(ITENS.filter((x) => x.grupo === 'melhoria')).map((i) => (
                  <div key={i.id} className="pn metal" style={{ display: "grid", gridTemplateColumns: "72px 1fr auto", gap: 10, alignItems: "center", padding: "8px 12px 8px 8px" }}>
                    <span style={{ display: "block", height: 60 }}><Arte src={i.img} alt={i.nome} w={680} h={570} poco /></span>
                    <span>
                      <b style={{ fontSize: 16 }}>{i.nome}</b>
                      <span className="mut" style={{ display: "block", fontSize: 14 }}>{i.texto}</span>
                    </span>
                    <span aria-label={`${melhorias[i.id]} ${i.nome}`} className="mono c-ouro" style={{ fontSize: 18 }}>
                      ×
                      {melhorias[i.id]}
                    </span>
                  </div>
                ))}
              </div>
              {!!p.cristais.length && <p style={{ fontSize: 16 }}>
                <b>Cristais Sentinela:</b>
                {" "}
                {p.cristais.map((c) => (c.escolha === 'pv' ? '+5 PV' : c.escolha === 'pep' ? '+5 PEP' : 'Bandoleira')).join(' · ')}
                .
              </p>}
              <h2 className="eb">Inventário · coletáveis e power-ups</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(250px, 100%), 1fr))", gap: 8 }}>
                {(ITENS.filter((x) => x.grupo === 'coletavel' || x.grupo === 'powerup')).map((i) => (
                  <div key={i.id} className="pn metal" style={{ display: "grid", gridTemplateColumns: "64px 1fr", gap: 10, alignItems: "center", padding: "8px 10px 8px 8px" }}>
                    <span style={{ display: "block", height: 56 }}><Arte src={i.img} alt={i.nome} w={680} h={570} poco /></span>
                    <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <b style={{ fontSize: 16 }}>
                        {i.nome}
                        {!!(i.grupo === 'powerup') && <span className="chip urdak" style={{ marginLeft: 6, minHeight: 22 }}>power-up</span>}
                      </b>
                      <span className="mut" style={{ fontSize: 14 }}>{i.texto}</span>
                      <span className="ctr no-print" style={{ alignSelf: "flex-start" }}>
                        <button aria-label={'Usar ' + i.nome} onClick={() => { mudarInv(i.id, -1) }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                        </button>
                        <span className="n" style={{ minWidth: 48, fontSize: 16 }}>{inv(i.id)}</span>
                        <button aria-label={'Guardar ' + i.nome} onClick={() => { mudarInv(i.id, 1) }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                        </button>
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </> : (l.aba === 'honra') ? <>
              <p style={{ fontSize: 17 }}>
                {"Honra "}
                {sinal(p.honra)}
                {", faixa "}
                {d.honra.faixa}
                {": "}
                {d.honra.efeito}
                {" Nenhuma pena em aberto."}
              </p>
              <p className="mut" style={{ fontSize: 15 }}>A Honra varia no máximo 3 por sessão. Só o Mestre ajusta.</p>
            </> : (l.aba === 'historia') ? <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <p style={{ fontSize: 16 }}>
                <b className="eb">{"Antecedente "}</b>
                {p.antecedente ? ANTECEDENTE[p.antecedente].nome : '—'}
              </p>
              <div className="fld">
                <label htmlFor="fh1">Onde estava quando o Inferno chegou</label>
                <textarea id="fh1" value={p.historia.onde ?? ''} onChange={(ev) => (p.historia.onde = ev.target.value as never)} className="inp lore" />
              </div>
              <div className="fld">
                <label htmlFor="fh2">Quem perdeu</label>
                <textarea id="fh2" value={p.historia.perdeu ?? ''} onChange={(ev) => (p.historia.perdeu = ev.target.value as never)} className="inp lore" />
              </div>
              <div className="fld">
                <label htmlFor="fh3">O que jurou</label>
                <textarea id="fh3" value={p.historia.jurou ?? ''} onChange={(ev) => (p.historia.jurou = ev.target.value as never)} className="inp lore" />
              </div>
            </div> : null}
          </section>
          <aside aria-label="Barras de status" className="pn metal e-sangue" style={{ '--cut': "20px", flex: "1 1 320px", maxWidth: 360, padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 className="eb" style={{ color: "var(--osso)" }}>Status em jogo</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <b className="hc" style={{ fontSize: 18 }}>PV</b>
                <span className="mono" style={{ fontSize: 22, fontWeight: 700 }}>
                  {p.estado.pv}
                  {" "}
                  <span className="mut" style={{ fontSize: 16 }}>
                    {"/ "}
                    {d.pvMax}
                  </span>
                </span>
              </div>
              <div className="trk lg"><b style={sx({ width: Math.round((p.estado.pv / d.pvMax) * 100) + '%' })} /></div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="mono mut" style={{ fontSize: 14 }}>
                  {"DADOS DE VIDA "}
                  {p.estado.dv}
                  /
                  {p.nivel}
                  {" · "}
                  {d.dv}
                </span>
                {!!l.sessao && <span className="ctr no-print">
                  <button aria-label="Menos 1 PV" onClick={() => { p.estado.pv = limitar(p.estado.pv - 1, d.pvMax) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                  </button>
                  <button aria-label="Mais 1 PV" onClick={() => { p.estado.pv = limitar(p.estado.pv + 1, d.pvMax) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  </button>
                </span>}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <b className="hc" style={{ fontSize: 18 }}><Termo id="pep">PEP</Termo></b>
                <span className="mono" style={{ fontSize: 22, fontWeight: 700 }}>
                  {p.estado.pep}
                  {" "}
                  <span className="mut" style={{ fontSize: 16 }}>
                    {"/ "}
                    {d.pepMax}
                  </span>
                </span>
              </div>
              <div className="trk pep lg"><b style={sx({ width: Math.round((p.estado.pep / d.pepMax) * 100) + '%' })} /></div>
              {!!l.sessao && <div className="no-print" style={{ display: "flex", justifyContent: "flex-end" }}>
                <span className="ctr">
                  <button aria-label="Menos 1 PEP" onClick={() => { p.estado.pep = limitar(p.estado.pep - 1, d.pepMax) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                  </button>
                  <button aria-label="Mais 1 PEP" onClick={() => { p.estado.pep = limitar(p.estado.pep + 1, d.pepMax) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  </button>
                </span>
              </div>}
            </div>
            {!!(p.estado.pep * 2 < d.pepMax) && <span className="c-alerta" style={{ fontSize: 15 }}>Aviso: PEP abaixo da metade.</span>}
            <div style={{ display: "grid", gridTemplateColumns: "auto repeat(2, minmax(0, 1fr))", gap: 8 }}>
              <span title={d.caFormula} className="shield">
                <b>{d.ca}</b>
                <span>CA</span>
              </span>
              <div className="at" style={{ justifyContent: "center" }}>
                <span className="k">INIC.</span>
                <span className="v">{sinal(d.iniciativa)}</span>
              </div>
              <div className="at" style={{ justifyContent: "center" }}>
                <span className="k">DESL.</span>
                <span className="v">{d.deslTxt}</span>
              </div>
            </div>
            <div className="hr" />
            <h2 className="eb">Munição</h2>
            {(municao).map((m) => (
              <div key={m.t} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "6px 10px", alignItems: "center" }}>
                <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <b style={{ fontSize: 16, letterSpacing: ".1em", textTransform: "uppercase" }}>{m.nome}</b>
                  <span style={{ display: "flex", gap: 2, height: 10 }}>
                    {vf(pips(m.v, m.max), (c, i) => (
                      <i key={i} style={sx({ flex: 1 }, { background: c })} />
                    ))}
                  </span>
                </span>
                <span className="ctr">
                  {!!l.sessao && <button aria-label={'Gastar ' + m.nome} onClick={() => { mun(m.t, -1, m.max) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                  </button>}
                  <span className="n" style={{ minWidth: 64, fontSize: 16 }}>
                    {m.v}
                    /
                    {m.max}
                  </span>
                  {!!l.sessao && <button aria-label={'Recarregar ' + m.nome} onClick={() => { mun(m.t, 1, m.max) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  </button>}
                </span>
              </div>
            ))}
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "6px 10px", alignItems: "center" }}>
              <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <b style={{ fontSize: 16, letterSpacing: ".1em", textTransform: "uppercase" }}><Termo id="motosserra">Galões</Termo></b>
                <span style={{ display: "flex", gap: 2, height: 10 }}>
                  {vf(d.galoesMax, (i) => (
                    <i key={i} style={sx({ flex: 1 }, { background: i <= p.estado.galoes ? 'var(--ouro)' : 'var(--metal)' })} />
                  ))}
                </span>
              </span>
              <span className="ctr">
                {!!l.sessao && <button aria-label="Gastar galão" onClick={() => { p.estado.galoes = limitar(p.estado.galoes - 1, d.galoesMax) }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                </button>}
                <span className="n" style={{ minWidth: 64, fontSize: 16 }}>
                  {p.estado.galoes}
                  /
                  {d.galoesMax}
                </span>
                {!!l.sessao && <button aria-label="Recarregar galão" onClick={() => { p.estado.galoes = limitar(p.estado.galoes + 1, d.galoesMax) }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                </button>}
              </span>
            </div>
            {!!l.sessao && <button onClick={descansoLongo} className="btn btn-s btn-sm on-carvao no-print">Descanso longo</button>}
            <div className="hr" />
            {/* atributos em grade 3 × 2 de propósito (briefing, HUD do combatente); cabe em 375 px */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6 }}>
              {(ATRS).map((a) => (
                <div key={a} className="at">
                  <span className="k">{a}</span>
                  <span className="v">{d.atr[a]}</span>
                  <span className="m">{sinal(d.mod[a])}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </main>
    </div>}
  </>
  )
}
