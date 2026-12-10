'use client'
import { cx } from '@/lib/cx'
import { sx } from '@/lib/cx'
import { vf } from '@/lib/cx'
import { useParams } from 'next/navigation'
import Termo from '@/components/Termo'
import { useLocal, useVivo } from '@/lib/vivo'
import { ATRS, CLASSE, ESTILOS, MUNICAO, NOME_ATR, PERICIA, TIPOS_MUN, type Atr } from '@/rules/dados'
import { derivar, podeRolar, requisitosNivel, resumoPericias, rolarDadoDeVida, sinal, subirNivel, type EscolhaCristal, type Mudanca } from '@/rules/motor'
import { avisar, combatente, niveisPendentes, salvarCombatente, store } from '@/store'
import NaoEncontrado from '@/telas/NaoEncontrado'
import { useTitulo } from '@/lib/titulo'

const OPC = [
  { v: 'pv', t: '+5 PV máximos' },
  { v: 'pep', t: '+5 PEP máximo' },
  ...TIPOS_MUN.filter((t) => t !== 'argent').map((t) => ({ v: `bandoleira:${t}`, t: `Bandoleira · ${MUNICAO[t].nome}` })),
]

/** Interlúdio (R-9.4): subida guiada, um nível por vez, com "antes → depois". */
export default function Interludio() {
  useVivo(store)
  const params = useParams<{ id: string }>()
  const l = useLocal(() => ({
    feito: [] as { nivel: number; mudancas: Mudanca[] }[],
    e: { modo: '', a1: 'DES' as Atr, a2: 'CON' as Atr, talento: '', cristal: '' as EscolhaCristal | '', subclasse: '', estilo: '', esp: [] as string[] },
    cristalPendente: '' as EscolhaCristal | '',
  }))
  const e = l.e
  const p = combatente(params.id)
  useTitulo(p ? `Interlúdio · ${p.nome}` : null)
  const pend = p ? niveisPendentes(p) : 0
  // no Vue os computed só rodavam dentro do v-else; aqui a ficha ausente sai antes deles
  if (!p) return <NaoEncontrado />
  const classe = CLASSE[p.classe!]
  const prox = p.nivel + 1
  const req = requisitosNivel(p, prox)
  const d = derivar(p)
  const proficientes = [...resumoPericias(p).todas].filter((s) => !p.especializacoes.includes(s))
  // PV rolado (D&D 5e): Dado de Vida + CON a cada nível, com rerolagem até o limite do Mestre
  const rolaPv = p.pvMetodo === 'rolar'
  const rolagemPv = [...p.rolagensLog].reverse().find((r) => r.tipo === 'pv' && r.nivel === prox)?.valores[0] ?? null
  const podeRolarPv = podeRolar(p, 'pv', store.campanha.limiteRerolagens, prox)
  function rolarPv() {
    if (rolarDadoDeVida(p!, prox, store.campanha.limiteRerolagens) == null) avisar('Limite de rerolagens do Mestre alcançado.', true)
  }
  const ganhoPv = rolaPv && rolagemPv != null ? Math.max(1, rolagemPv + d.mod.CON) : Math.max(1, classe.dv / 2 + 1 + d.mod.CON)
  // Cristais do teto do ato (R-9.2)
  function receberCristal() {
    if (!l.cristalPendente || !p!.cristaisPendentes) return
    p!.cristais.push({ nivel: p!.nivel, escolha: l.cristalPendente })
    p!.cristaisPendentes--
    l.cristalPendente = ''
    avisar('Cristal Sentinela instalado.')
  }
  const falta = (() => {
    const r = req
    if (rolaPv && rolagemPv == null) return `role o Dado de Vida (d${classe.dv})`
    if (r.subclasse && !e.subclasse) return `escolha ${classe.subclasses.rotulo.toLowerCase()}`
    if (r.estilo && !e.estilo) return 'escolha o Estilo de Combate'
    if (r.ivh && !e.modo) return 'defina o IVH ou talento'
    if (r.ivh && e.modo === 'mais1' && e.a1 === e.a2) return 'escolha dois atributos diferentes'
    if (r.ivh && e.modo === 'talento' && !e.talento.trim()) return 'dê o nome do talento'
    if (r.cristal && !e.cristal) return 'escolha o efeito do Cristal Sentinela'
    if (r.especializacoes && e.esp.length < 2) return 'marque 2 Especializações'
    return null
  })()
  function alternarEsp(s: string) {
    const i = e.esp.indexOf(s)
    if (i >= 0) e.esp.splice(i, 1)
    else if (e.esp.length < 2) e.esp.push(s)
  }
  function subir() {
    if (falta) return
    const r = req
    const res = subirNivel(p!, {
      ivh: !r.ivh ? undefined : e.modo === 'talento' ? { nivel: prox, tipo: 'talento', talento: e.talento.trim() } : { nivel: prox, tipo: 'atributo', valores: e.modo === 'mais2' ? { [e.a1]: 2 } : { [e.a1]: 1, [e.a2]: 1 } },
      cristal: r.cristal ? (e.cristal as EscolhaCristal) : undefined,
      subclasse: r.subclasse ? e.subclasse : undefined,
      estilo: r.estilo ? e.estilo : undefined,
      especializacoes: r.especializacoes ? [...e.esp] : undefined,
      pvRolagem: rolaPv ? rolagemPv ?? undefined : undefined,
    })
    salvarCombatente(res.p)
    l.feito.push({ nivel: res.p.nivel, mudancas: res.mudancas })
    Object.assign(e, { modo: '', talento: '', cristal: '', subclasse: '', estilo: '', esp: [] })
    avisar(`Nível ${res.p.nivel} alcançado. Voltou da Base Tycho mais forte.`)
    window.scrollTo({ top: 0 })
  }

  return (
    <>
    {(!p || !p.classe) ? <NaoEncontrado /> : <div className="pa pg">
      <div className="atmo" />
      <main className="wrap z" style={{ maxWidth: 980, paddingTop: 20, paddingBottom: 48, display: "flex", flexDirection: "column", gap: 20 }}>
        <nav aria-label="Caminho" className="crumbs">
          <a href="/">TERMINAL</a>
          <span aria-hidden="true">›</span>
          <a href="/combatentes">MEUS COMBATENTES</a>
          <span aria-hidden="true">›</span>
          <a href={'/combatentes/' + p.id}>{p.nome.toUpperCase()}</a>
          <span aria-hidden="true">›</span>
          <b aria-current="page">INTERLÚDIO</b>
        </nav>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="eb c-ouro">
            {"Comando Lunar Tycho · "}
            <Termo id="interludio">Interlúdio</Termo>
          </span>
          <h1 className="dsp dsp-fluid">Treinamento</h1>
          <p className="lore" style={{ fontSize: 18, fontStyle: "italic" }}>
            {p.nome}
            {", nível "}
            {p.nivel}
            {". "}
            {pend ? `Faltam ${pend} nível(is) para alcançar o grupo.` : 'Nada pendente: você está no nível do grupo.'}
          </p>
        </div>
        <div style={sx({ position: "relative", display: "grid", padding: "10px 0" }, { gridTemplateColumns: `repeat(${l.feito.length + pend + 1}, minmax(0, 1fr))` })}>
          {vf(l.feito.length + pend + 1, (k) => (
            <span key={k} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <i style={sx({ width: 24, height: 24, transform: "rotate(45deg)" }, p.nivel - l.feito.length + k - 1 < p.nivel ? 'background: #3A2A0C; border: 2px solid var(--ouro)' : p.nivel - l.feito.length + k - 1 === p.nivel ? 'background: var(--uac); border: 2px solid var(--osso)' : 'background: #141110; border: 2px dashed var(--cinza)')} />
              <span className="mono" style={{ fontSize: 14 }}>
                {"NV "}
                {p.nivel - l.feito.length + k - 1}
              </span>
            </span>
          ))}
        </div>
        {(l.feito).map((f) => (
          <section key={f.nivel} aria-label={'Nível ' + f.nivel} className="pn poco e-ouro" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 8 }}>
            <b className="hc c-ouro" style={{ fontSize: 20 }}>
              {"Nível "}
              {f.nivel}
              {" · registrado"}
            </b>
            {(f.mudancas).map((m) => (
              <p key={m.rotulo} style={{ fontSize: 16, display: "flex", flexWrap: "wrap", gap: 8 }}>
                <span className="eb" style={{ minWidth: 150 }}>{m.rotulo}</span>
                {!!m.antes && <span className="mono mut">{m.antes}</span>}
                {!!m.antes && <span className="c-ouro">→</span>}
                <span className="mono">{m.depois}</span>
              </p>
            ))}
          </section>
        ))}
        {!!p.cristaisPendentes && <section aria-label="Cristais pendentes" className="pn poco e-ouro" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
          <b className="hc c-ouro" style={{ fontSize: 20 }}>
            {"Teto do ato · "}
            {p.cristaisPendentes}
            {" Cristal(is) Sentinela a receber"}
          </b>
          <p style={{ fontSize: 16 }}>
            O capítulo passou do teto de nível do ato: o nível que sobrou virou um Cristal Sentinela.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-end" }}>
            <div className="fld" style={{ flex: "1 1 240px" }}>
              <label htmlFor="icp"><Termo id="cristal">Cristal Sentinela</Termo></label>
              <select id="icp" value={l.cristalPendente ?? ''} onChange={(ev) => (l.cristalPendente = ev.target.value as never)} className="inp">
                <option value="" disabled>Escolha</option>
                {(OPC).map((o) => (
                  <option key={o.v} value={o.v}>{o.t}</option>
                ))}
              </select>
            </div>
            <button disabled={!l.cristalPendente} onClick={receberCristal} className="btn btn-s">Receber Cristal</button>
          </div>
        </section>}
        {pend ? <section aria-label="Próximo nível" className="pn metal e-sangue" style={{ '--cut': "20px", padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
            <h2 className="hc" style={{ fontSize: 28 }}>
              {"Subir ao nível "}
              {prox}
            </h2>
            <span className="mono mut" style={{ fontSize: 14 }}>
              {"PV "}
              {d.pvMax}
              {" → "}
              {d.pvMax + ganhoPv}
              {" · PEP "}
              {d.pepMax}
              {" → "}
              {d.pepMax + 2 + (p.classe === 'guardiao' ? 1 : 0)}
            </span>
          </div>
          <p style={{ fontSize: 17 }}>
            <b className="eb">{"Características "}</b>
            {req.caracteristicas}
          </p>
          {!!rolaPv && <div className="pn poco" style={{ padding: "14px 16px", display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            <span className="eb">Dado de Vida</span>
            <button disabled={!podeRolarPv} onClick={rolarPv} className="btn btn-s btn-sm">{rolagemPv == null ? `Rolar d${classe.dv}` : 'Rolar novamente'}</button>
            {!!(rolagemPv != null) && <span className="mono" style={{ fontSize: 18, fontWeight: 700 }}>
              {rolagemPv}
              {" "}
              {sinal(d.mod.CON)}
              {" = +"}
              {ganhoPv}
              {" PV"}
            </span>}
            <span className="mut" style={{ fontSize: 14 }}>
              {store.campanha.limiteRerolagens == null ? 'Rerolagens sem limite.' : `Até ${store.campanha.limiteRerolagens} rerolagem(ns) por nível.`}
              {" Mínimo de 1 PV."}
            </span>
          </div>}
          {!!req.subclasse && <div className="fld">
            <label htmlFor="isub">{classe.subclasses.rotulo}</label>
            <select id="isub" value={e.subclasse ?? ''} onChange={(ev) => (e.subclasse = ev.target.value as never)} className="inp">
              <option value="" disabled>Escolha</option>
              {(classe.subclasses.opcoes).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>}
          {!!req.estilo && <div className="fld">
            <label htmlFor="iest">Estilo de Combate</label>
            <select id="iest" value={e.estilo ?? ''} onChange={(ev) => (e.estilo = ev.target.value as never)} className="inp">
              <option value="" disabled>Escolha</option>
              {vf(ESTILOS, (s, k) => (
                <option key={k} value={k}>
                  {s.nome}
                  {" · "}
                  {s.texto}
                </option>
              ))}
            </select>
          </div>}
          {!!req.ivh && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: 12 }}>
            <div className="fld">
              <label htmlFor="iivh"><Termo id="ivh">IVH ou talento</Termo></label>
              <select id="iivh" value={e.modo ?? ''} onChange={(ev) => (e.modo = ev.target.value as never)} className="inp">
                <option value="" disabled>Escolha</option>
                <option value="mais2">+2 num atributo</option>
                <option value="mais1">+1 em dois atributos</option>
                <option value="talento">Talento</option>
              </select>
            </div>
            {!!(e.modo === 'mais2' || e.modo === 'mais1') && <div className="fld">
              <label htmlFor="ia1">Atributo</label>
              <select id="ia1" value={e.a1 ?? ''} onChange={(ev) => (e.a1 = ev.target.value as never)} className="inp">
                {(ATRS).map((a) => (
                  <option key={a} value={a}>
                    {NOME_ATR[a]}
                    {" ("}
                    {d.atr[a]}
                    )
                  </option>
                ))}
              </select>
            </div>}
            {!!(e.modo === 'mais1') && <div className="fld">
              <label htmlFor="ia2">Segundo atributo</label>
              <select id="ia2" value={e.a2 ?? ''} onChange={(ev) => (e.a2 = ev.target.value as never)} className="inp">
                {(ATRS).map((a) => (
                  <option key={a} value={a}>
                    {NOME_ATR[a]}
                    {" ("}
                    {d.atr[a]}
                    )
                  </option>
                ))}
              </select>
            </div>}
            {!!(e.modo === 'talento') && <div className="fld">
              <label htmlFor="ital">Talento</label>
              <input id="ital" value={e.talento ?? ''} onChange={(ev) => (e.talento = ev.target.value as never)} placeholder="Nome do talento" className="inp" />
            </div>}
          </div>}
          {!!req.cristal && <div className="fld">
            <label htmlFor="icri"><Termo id="cristal">Cristal Sentinela</Termo></label>
            <select id="icri" value={e.cristal ?? ''} onChange={(ev) => (e.cristal = ev.target.value as never)} className="inp">
              <option value="" disabled>Escolha</option>
              {(OPC).map((o) => (
                <option key={o.v} value={o.v}>{o.t}</option>
              ))}
            </select>
          </div>}
          {!!req.especializacoes && <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span className="eb">
              {"Especialização · "}
              {e.esp.length}
              /2
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {(proficientes).map((s) => (
                <button key={s} aria-pressed={e.esp.includes(s)} onClick={() => { alternarEsp(s) }} className={cx("chip", e.esp.includes(s) ? 'ouro' : '')} style={{ minHeight: 40, cursor: "pointer" }}>{PERICIA[s].nome}</button>
              ))}
            </div>
          </div>}
          <div className="hr" />
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
            <a href={'/combatentes/' + p.id} className="btn btn-s on-carvao">Voltar à ficha</a>
            <span style={{ flex: 1 }} />
            {!!falta && <span className="c-alerta" style={{ fontSize: 16 }}>
              {"Configuração instável: "}
              {falta}
              .
            </span>}
            <button disabled={!!falta} onClick={subir} className="btn btn-p btn-lg">
              {"Selar nível "}
              {prox}
            </button>
          </div>
        </section> : <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <div role="status" className="toast" style={{ flex: "1 1 320px" }}>
            <span className="ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg>
            </span>
            Interlúdio concluído. A guerra continua.
          </div>
          <a href={'/combatentes/' + p.id} className="btn btn-p">Voltar à ficha</a>
        </div>}
      </main>
    </div>}
  </>
  )
}
