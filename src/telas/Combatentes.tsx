'use client'
import { useSnapshot } from 'valtio'
import Retrato from '@/components/Retrato'
import { derivar, rotulo, sinal, type Personagem } from '@/rules/motor'
import { niveisPendentes, store } from '@/store'
import { useTitulo } from '@/lib/titulo'

const retrato = { width: 110, height: 136, flex: 'none' } as const
const cartao = { display: 'flex', gap: 18, padding: 14, alignItems: 'center' } as const
const corpo = { display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0, flex: 1 } as const

export default function Combatentes() {
  const s = useSnapshot(store)
  useTitulo('Meus Combatentes')
  const fichas = (s.combatentes as Personagem[]).map((p) => ({ p, d: derivar(p), pend: niveisPendentes(p) }))
  const rascunho = s.rascunho as Personagem | null

  return (
    <div className="pa pg">
      <div className="atmo"></div>
      <main className="wrap z" style={{ paddingTop: 20, paddingBottom: 48, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <nav className="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span aria-hidden="true">›</span><b aria-current="page">MEUS COMBATENTES</b></nav>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
          <h1 className="dsp dsp-fluid">Meus Combatentes</h1>
          {/* uma brasa por tela: com a lista vazia, a ação principal é o "Comece a sua Jornada" do estado vazio */}
          {!!(fichas.length || rascunho) && <a className="btn btn-p" href="/recrutamento">Novo combatente</a>}
        </div>

        {!fichas.length && !rascunho && (
          <div className="drop" style={{ minHeight: 280, padding: 24 }}>
            <svg width="54" height="64" viewBox="0 0 54 64" aria-hidden="true"><path d="M27 6c6 0 10 5 10 11s-4 12-10 12-10-6-10-12S21 6 27 6Zm-15 30c4-3 9-4 15-4s11 1 15 4c5 4 8 10 8 18v10H4V54c0-8 3-14 8-18Z" fill="#2A2523" /></svg>
            <span className="hc" style={{ fontSize: 22, color: 'var(--osso)' }}>Nenhum combatente registrado.</span>
            <span style={{ fontSize: 16 }}>O Inferno não espera. Registre seu combatente.</span>
            <a className="btn btn-p" href="/recrutamento">Comece a sua Jornada</a>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(380px, 100%), 1fr))', gap: 16 }}>
          {fichas.map((f) => (
            <a key={f.p.id} href={'/combatentes/' + f.p.id} className="pn metal heat" style={cartao}>
              <Retrato p={f.p} style={retrato} />
              <div style={corpo}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}><h2 className="hc" style={{ fontSize: 24 }}>{f.p.nome}</h2><span className={'tag ' + (f.p.status === 'aprovado' ? 'ok' : 'gold')}>{f.p.status === 'aprovado' ? 'Aprovado' : 'Aguardando o Mestre'}</span></div>
                <p className="mut" style={{ fontSize: 16 }}>{f.d.rotulo}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><span className="chip">NÍVEL {f.p.nivel}</span><span className="chip">PV {f.p.estado.pv}/{f.d.pvMax}</span><span className="chip ouro">Honra {sinal(f.p.honra)} · {f.d.honra.faixa}</span></div>
                {!!f.pend && <span className="live" style={{ color: 'var(--ouro-hi)' }}>Interlúdio: +{f.pend}</span>}
              </div>
            </a>
          ))}
          {rascunho && (
            <a href="/recrutamento/jornada" className="pn metal heat" style={cartao}>
              <Retrato p={rascunho} style={retrato} />
              <div style={corpo}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}><h2 className="hc mut" style={{ fontSize: 24 }}>{rascunho.nome || 'Sem nome'}</h2><span className="tag dim">Rascunho</span></div>
                <p className="mut" style={{ fontSize: 16 }}>{rotulo(rascunho) || 'Raça a definir'} · passo {rascunho.passo}</p>
                <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: '.14em', textTransform: 'uppercase' }}>Continuar de onde parou ›</span>
              </div>
            </a>
          )}
        </div>
      </main>
    </div>
  )
}
