'use client'
import { NOME_LISTA, type Protocolo } from '@/rules/protocolos'

const caixa = { alignItems: 'flex-start', padding: 10 } as const
const valor = { margin: 0, fontSize: 15, color: 'var(--osso)' } as const

/** Cartão completo de um protocolo (Guia, cap. 8.7): o que faz, custo, ativação, alcance, duração, magia-base, nível superior e classes. */
export default function DetalheProtocolo({ x, onFechar }: { x: Protocolo; onFechar: () => void }) {
  return (
    <article className="pn poco e-ouro" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 10 }} aria-label="Detalhe do protocolo">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' }}>
        <h3 className="hc" style={{ fontSize: 22 }}>{x.nome}</h3>
        <button type="button" className="btn btn-g btn-sm" aria-label="Fechar detalhe do protocolo" onClick={onFechar}>Fechar</button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <span className="chip ouro">{x.nivel ? `${x.nivel}º nível` : 'Truque'}</span>
        <span className="chip">{x.tipo}</span>
        {x.novo && <span className="chip urdak">Novo</span>}
        {x.procedimento && <span className="chip">Procedimento</span>}
      </div>
      <p style={{ fontSize: 15 }}><b className="eb">Custo </b>{x.nivel ? `uma CCA de ${x.nivel}º nível ou maior` : 'nenhum: truque (módulo integrado)'}{x.procedimento ? '; como procedimento, sem CCA e +10 minutos' : ''}</p>
      <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(160px, 100%), 1fr))', gap: 8, margin: 0 }}>
        <div className="at" style={caixa}><dt className="k">Ativação</dt><dd className="m" style={valor}>{x.ativacao}</dd></div>
        <div className="at" style={caixa}><dt className="k">Alcance</dt><dd className="m" style={valor}>{x.alcance}</dd></div>
        <div className="at" style={caixa}><dt className="k">Duração</dt><dd className="m" style={valor}>{x.duracao}</dd></div>
        <div className="at" style={caixa}><dt className="k">Magia-base</dt><dd className="m" style={valor}>{x.base}</dd></div>
      </dl>
      <p style={{ fontSize: 16, lineHeight: 1.5 }}>{x.efeito}</p>
      <p style={{ fontSize: 15 }}><b className="eb">Em nível superior </b>{x.nivelSuperior || '—'}</p>
      <p style={{ fontSize: 15 }}><b className="eb">Classes </b>{x.classes.map((c) => NOME_LISTA[c]).join(' · ')}</p>
      <span className="mut" style={{ fontSize: 14 }}>Guia do Combatente, cap. 8.7. Quando o texto não disser algo, vale a magia-base do Livro do Jogador.</span>
    </article>
  )
}
