'use client'
import { useState, type CSSProperties } from 'react'
import Retrato from '@/components/Retrato'
import { ATRS, ORIGEM, RACA } from '@/rules/dados'
import { derivar, sinal, type Personagem } from '@/rules/motor'

const ON = 'var(--brasa)'
const OFF = 'rgba(232,220,200,.14)'

/** HUD do combatente: recalcula a cada escolha; cada número abre o cartão de regra. */
export default function HudCombatente({ p, nota, nivel, className, style }: { p: Personagem; nota?: string; nivel?: number; className?: string; style?: CSSProperties }) {
  const [regra, setRegra] = useState<'pv' | 'pep' | 'ca' | 'ini'>('pv')
  const d = derivar(p, nivel ?? 1)
  const temCon = d.atr.CON != null
  const temDes = d.atr.DES != null
  const R = {
    pv: { t: 'Pontos de Vida', p: temCon && p.classe ? d.pvFormula : 'PV = Dado de Vida da classe + modificador de Constituição.', s: 'Guia do Combatente, cap. 2' },
    pep: { t: 'Pontos de Escudo (PEP)', p: temCon ? d.pepFormula : 'PEP máximo = 2 × nível + mod. de Constituição (mínimo 2).', s: 'Guia do Combatente, cap. 2' },
    ca: { t: 'Classe de Armadura', p: d.caFormula, s: 'Guia do Combatente, cap. 6' },
    ini: { t: 'Iniciativa', p: temDes ? `Iniciativa ${sinal(d.iniciativa)} = modificador de Destreza (${d.atr.DES}).` : 'Iniciativa = modificador de Destreza.', s: 'Guia do Combatente, cap. 2' },
  }
  const cartao = R[regra]
  const partes = [d.rotulo]
  if (p.raca) partes.push(ORIGEM[RACA[p.raca].origem].nome)
  const sub = partes.filter(Boolean).join(' · ') || 'Raça e classe a definir'
  const aviso = d.avisos[0] ?? 'Sem avisos.'
  const borda = (r: typeof regra) => '1px solid ' + (regra === r ? ON : OFF)

  return (
    <aside className={'pn metal e-sangue' + (className ? ' ' + className : '')} style={{ '--cut': '20px', padding: 20, display: 'flex', flexDirection: 'column', gap: 16, ...style } as CSSProperties} aria-label="HUD do combatente">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span className="eb" style={{ color: 'var(--osso)' }}>HUD do combatente</span>
        <span className="mono c-praetor" style={{ fontSize: 14 }}>● RECALCULANDO</span>
      </div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <Retrato p={p} style={{ width: 76, height: 92, flex: 'none' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
          <b className="hc" style={{ fontSize: 26 }}>{p.nome || 'Sem nome'}</b>
          <span className="mut" style={{ fontSize: 16 }}>{sub}</span>
          <span className="mono" style={{ fontSize: 14 }}>{nota ?? 'NÍVEL 1'}</span>
        </div>
      </div>
      <button className="sbar" style={{ background: 'transparent', border: borda('pv'), padding: 8, cursor: 'pointer', textAlign: 'left' }} onClick={() => setRegra('pv')}>
        <span className="k">PV</span><span className="trk lg"><b style={{ width: '100%' }}></b></span><span className="v">{temCon && p.classe ? d.pvMax + ' / ' + d.pvMax : '—'}</span>
      </button>
      <button className="sbar" style={{ background: 'transparent', border: borda('pep'), padding: 8, cursor: 'pointer', textAlign: 'left', marginTop: -10 }} onClick={() => setRegra('pep')}>
        <span className="k">PEP</span><span className="trk pep"><b style={{ width: '100%' }}></b></span><span className="v">{temCon ? d.pepMax + ' / ' + d.pepMax : '—'}</span>
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto repeat(2, minmax(0, 1fr))', gap: 10, alignItems: 'stretch' }}>
        <button aria-label={'Classe de Armadura ' + d.ca} style={{ background: 'transparent', border: borda('ca'), padding: 6, cursor: 'pointer' }} onClick={() => setRegra('ca')}>
          <span className="shield"><b>{d.ca}</b><span>CA</span></span>
        </button>
        <div className="at" style={{ justifyContent: 'center' }}><span className="k">DESL.</span><span className="v">{d.deslTxt}</span></div>
        <button className="at" style={{ justifyContent: 'center', cursor: 'pointer', borderColor: regra === 'ini' ? ON : OFF }} onClick={() => setRegra('ini')}>
          <span className="k">INICIATIVA</span><span className="v">{temDes ? sinal(d.iniciativa) : '—'}</span>
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
        {ATRS.map((a) => (
          <div key={a} className="at">
            <span className="k">{a}</span><span className="v">{d.atr[a] ?? '—'}</span><span className="m">{d.atr[a] == null ? ' ' : sinal(d.mod[a])}</span>
          </div>
        ))}
      </div>
      <div className="rc" style={{ maxWidth: 'none', marginTop: 4 }} role="note">
        <b className="rc-t">{cartao.t}</b>
        <p>{cartao.p}</p>
        <div className="src">{cartao.s}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="eb">Avisos</span>
        <span style={{ fontSize: 15, color: d.avisos.length && !aviso.startsWith('CAR') ? 'var(--alerta)' : 'var(--osso)' }}>{aviso}</span>
      </div>
    </aside>
  )
}
