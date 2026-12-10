'use client'
import { useParams, useRouter } from 'next/navigation'
import Arte from '@/components/Arte'
import Gaveta from '@/components/Gaveta'
import { cx, sx } from '@/lib/cx'
import { aplicarClasse, rascunhoAtual } from '@/lib/jornada'
import { useLocal, useVivo } from '@/lib/vivo'
import { ARMAS, CLASSE, CLASSES, NOME_ATR, PERICIA, type ClasseId } from '@/rules/dados'
import { store } from '@/store'
import NaoEncontrado from '@/telas/NaoEncontrado'
import { useTitulo } from '@/lib/titulo'

type Classe = (typeof CLASSES)[number]
const pericias = (x: Classe) => (x.pericias.length === 18 ? 'Quaisquer' : x.pericias.map((s) => PERICIA[s].nome).join(', '))

export default function Classe() {
  useVivo(store)
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const l = useLocal(() => ({ gaveta: false, comparar: null as ClasseId | null }))
  const c = CLASSE[params.id as ClasseId]
  useTitulo(c ? `${c.nome} · Classes` : null)
  const i = CLASSES.findIndex((x) => x.id === c?.id)
  const outra = l.comparar ? CLASSE[l.comparar] : null
  const viz = (d: number) => CLASSES[(i + d + CLASSES.length) % CLASSES.length]
  const ir = (id: string) => router.push('/recrutamento/classes/' + id)

  function escolher() {
    aplicarClasse(rascunhoAtual(), c.id)
    router.push('/recrutamento/jornada')
  }

  return (
    <>
    {!c ? <NaoEncontrado /> : <div className="pa pg">
      <div className="atmo" />
      <main className="wrap z" style={{ paddingTop: 20, paddingBottom: 48, display: "flex", flexDirection: "column", gap: 18 }}>
        <nav aria-label="Caminho" className="crumbs">
          <a href="/">TERMINAL</a>
          <span aria-hidden="true">›</span>
          <a href="/recrutamento">RECRUTAMENTO</a>
          <span aria-hidden="true">›</span>
          <a href="/recrutamento/classes/fuzileiro">CLASSES</a>
          <span aria-hidden="true">›</span>
          <b aria-current="page">{c.nome.toUpperCase()}</b>
        </nav>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "flex-start" }}>
          <aside aria-label="Lista de classes" style={{ flex: "0 1 260px", minWidth: 220, display: "flex", flexDirection: "column", gap: 12 }}>
            <span className="eb">
              {"Classes · "}
              {CLASSES.length}
            </span>
            <ul style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {(CLASSES).map((x) => (
                <li key={x.id}>
                  <a href={'/recrutamento/classes/' + x.id} aria-current={x.id === c.id ? 'page' : undefined} style={sx({ display: "flex", alignItems: "center", gap: 12, minHeight: 44, padding: "0 12px" }, x.id === c.id ? 'color: var(--osso); background: linear-gradient(90deg, rgba(179,32,27,.2), transparent); box-shadow: inset 2px 0 0 var(--uac)' : 'color: var(--cinza)')}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={{ flex: "none" }}><path d={x.icone} /></svg>
                    <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: ".08em", textTransform: "uppercase" }}>{x.nome}</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
          <div style={{ flex: "999 1 640px", minWidth: "0", display: "flex", flexDirection: "column", gap: 20 }}>
            <section aria-label="Apresentação" className="pn e-sangue" style={{ '--cut': "24px", minHeight: 300, aspectRatio: "850 / 380", maxHeight: 460, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <span style={{ position: "absolute", inset: "0" }}>
                <Arte key={c.id} src={c.imgArte} alt={`Arte da classe ${c.nome}`} pos="60% 30%" eager />
              </span>
              <div className="fade-l" />
              <div style={{ position: "relative", padding: "clamp(20px, 4vw, 36px) clamp(18px, 4vw, 40px)", display: "flex", flexDirection: "column", gap: 14, maxWidth: 640 }}>
                <span className="eb c-ouro">
                  {c.papel}
                  {" · "}
                  {i + 1}
                  {" / "}
                  {CLASSES.length}
                </span>
                <h1 className="dsp dsp-hero">{c.nome}</h1>
                <p className="lore" style={{ fontSize: 20, color: "var(--osso-2)" }}>{c.frase}</p>
              </div>
              <div style={{ position: "absolute", right: 20, bottom: 20, display: "flex", gap: 8 }}>
                <button aria-label={'Classe anterior: ' + viz(-1).nome} onClick={() => { ir(viz(-1).id) }} className="ib" style={{ background: "rgba(10,9,8,.8)" }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
                </button>
                <button aria-label={'Próxima classe: ' + viz(1).nome} onClick={() => { ir(viz(1).id) }} className="ib" style={{ background: "rgba(10,9,8,.8)" }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
                </button>
              </div>
            </section>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "stretch" }}>
              <section aria-label="Resumo de jogo" className="pn metal" style={{ flex: "2 1 520px", minWidth: "0", padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <h2 className="hc" style={{ fontSize: 24 }}>Resumo de jogo</h2>
                  <span className="mono mut" style={{ fontSize: 14 }}>GUIA DO COMBATENTE · CAP. 4</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <span className="chip ouro">
                    DADO DE VIDA d
                    {c.dv}
                  </span>
                  <span className="chip">
                    {"PRINCIPAL "}
                    {c.principal.join(' / ')}
                  </span>
                  <span className="chip">
                    {"TR "}
                    {c.tr.join(' · ')}
                  </span>
                  <span className="chip">
                    {c.nPericias}
                    {" PERÍCIAS"}
                  </span>
                  {!!c.conj && <span className="chip urdak">
                    {"CONJURA · "}
                    {c.conj.atr}
                  </span>}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
                  <div style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: 10 }}>
                    <span className="eb c-praetor">Primeiros níveis</span>
                    {([1, 2, 3]).map((n) => (
                      <p key={n} style={{ fontSize: 17, display: "flex", gap: 10 }}>
                        <span className="mono c-ouro">
                          {"NV "}
                          {n}
                        </span>
                        <span>{c.niveis[n]}</span>
                      </p>
                    ))}
                  </div>
                  <div style={{ width: 1, background: "var(--linha)" }} />
                  <div style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: 10 }}>
                    <span className="eb c-ouro">Gancho DOOM</span>
                    <p style={{ fontSize: 17 }}>
                      <b>
                        {c.gancho.nome}
                        .
                      </b>
                      {" "}
                      {c.gancho.texto}
                    </p>
                    <span className="eb">Arma inicial</span>
                    <p style={{ fontSize: 17 }}>{c.kit.map((k) => ARMAS[k].nome).join(' · ')}</p>
                  </div>
                </div>
                <div className="hr" />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                  <button onClick={escolher} className="btn btn-p btn-lg">Escolher esta classe</button>
                  <button onClick={() => { l.gaveta = true }} className="btn btn-s on-carvao">Ver dossiê completo</button>
                </div>
              </section>
              <aside className="pn poco" style={{ flex: "1 1 280px", padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="eb">
                  {c.subclasses.rotulo}
                  {" · "}
                  {c.subclasses.nivel}
                  º nível
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(c.subclasses.opcoes).map((s) => (
                    <span key={s} className="chip">{s}</span>
                  ))}
                </div>
                <div className="hr" />
                <span className="eb">Comparar lado a lado</span>
                <select value={l.comparar ?? ''} aria-label="Comparar com outra classe" onChange={(ev) => { l.comparar = ((ev.target as HTMLSelectElement).value || null) as ClasseId | null }} className="inp">
                  <option value="">Nenhuma</option>
                  {(CLASSES.filter((y) => y.id !== c.id)).map((x) => (
                    <option key={x.id} value={x.id}>{x.nome}</option>
                  ))}
                </select>
              </aside>
            </div>
            {!!outra && <section aria-label="Comparação lado a lado" className="pn poco e2" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
              <h2 className="hc" style={{ fontSize: 22 }}>
                {c.nome}
                {" × "}
                {outra.nome}
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(90px, auto) 1fr 1fr", gap: "8px 14px", fontSize: 16 }}>
                <span className="eb">Papel</span>
                <span>{c.papel}</span>
                <span>{outra.papel}</span>
                <span className="eb">Dado de Vida</span>
                <span className={cx("mono", { 'c-ouro': c.dv !== outra.dv })}>
                  d
                  {c.dv}
                </span>
                <span className={cx("mono", { 'c-ouro': c.dv !== outra.dv })}>
                  d
                  {outra.dv}
                </span>
                <span className="eb">Principal</span>
                <span>{c.principal.map((a) => NOME_ATR[a]).join(', ')}</span>
                <span>{outra.principal.map((a) => NOME_ATR[a]).join(', ')}</span>
                <span className="eb">TR</span>
                <span className="mono">{c.tr.join(' · ')}</span>
                <span className="mono">{outra.tr.join(' · ')}</span>
                <span className="eb">Armas</span>
                <span>{c.armasTxt}</span>
                <span>{outra.armasTxt}</span>
                <span className="eb">Conjuração</span>
                <span>{c.conj ? c.conj.atr + ' · ' + c.conj.modo : 'Não conjura'}</span>
                <span>{outra.conj ? outra.conj.atr + ' · ' + outra.conj.modo : 'Não conjura'}</span>
                <span className="eb c-ouro">Gancho</span>
                <span>{c.gancho.nome}</span>
                <span>{outra.gancho.nome}</span>
              </div>
            </section>}
          </div>
        </div>
      </main>
      {!!l.gaveta && <Gaveta rotulo="Dossiê completo" cor="var(--ouro)" onFechar={() => { l.gaveta = false }}>
        <h2 className="dsp" style={{ fontSize: 48 }}>{c.nome}</h2>
        <p className="lore" style={{ fontSize: 17 }}>{c.frase}</p>
        <p style={{ fontSize: 16 }}>
          <b>
            Perícias (
            {c.nPericias}
            ).
          </b>
          {" "}
          {pericias(c)}
        </p>
        <p style={{ fontSize: 16 }}>
          <b>Armas.</b>
          {" "}
          {c.armasTxt}
        </p>
        <p style={{ fontSize: 16 }}>
          <b>Kit inicial.</b>
          {" "}
          {c.kitTxt}
        </p>
        {!!c.conj && <p style={{ fontSize: 16 }}>
          <b>Células Argent.</b>
          {" Atributo "}
          {NOME_ATR[c.conj.atr]}
          {"; "}
          {c.conj.modo}
          {"; desde o "}
          {c.conj.desde}
          º nível.
        </p>}
        <div className="orn"><i /></div>
        <span className="eb c-praetor">Progressão 1–20</span>
        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
          <p key={n} style={{ fontSize: 15, display: "flex", gap: 10 }}>
            <span className="mono c-ouro" style={{ flex: "none", width: 48 }}>
              {"NV "}
              {n}
            </span>
            <span>{c.niveis[n]}</span>
          </p>
        ))}
        <button onClick={escolher} className="btn btn-p btn-lg">Escolher esta classe</button>
      </Gaveta>}
    </div>}
  </>
  )
}
