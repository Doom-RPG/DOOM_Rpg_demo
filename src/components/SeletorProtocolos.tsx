'use client'
import { useMemo, useState } from 'react'
import { useSnapshot } from 'valtio'
import DetalheProtocolo from '@/components/DetalheProtocolo'
import { limitesProtocolos, listaProtocolos, protocolosDisponiveis, type Personagem } from '@/rules/motor'
import { PROTOCOLO, PROTOCOLOS, TIPOS_PROTOCOLO, type Protocolo } from '@/rules/protocolos'

/**
 * Seletor de protocolos (Guia, cap. 8.8): só mostra o que a classe aprende no nível dela
 * e segura as quantidades que o motor calcula. "Ver" abre o cartão completo de qualquer protocolo.
 * `p` é a ficha viva no store (proxy): a lista de protocolos é editada direto nela.
 */
export default function SeletorProtocolos({ p }: { p: Personagem }) {
  const sp = useSnapshot(p) as Personagem
  const lim = limitesProtocolos(sp)
  const disp = useMemo(() => protocolosDisponiveis(sp).map((id) => PROTOCOLO[id]), [sp])
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState('')
  const [todo, setTodo] = useState(false)
  const [foco, setFoco] = useState<Protocolo | null>(null)
  const marcados = new Set(sp.protocolos)
  const truques = sp.protocolos.filter((id) => PROTOCOLO[id]?.nivel === 0).length
  const outros = sp.protocolos.filter((id) => (PROTOCOLO[id]?.nivel ?? 0) > 0).length
  const filtro = (x: Protocolo) => (!tipo || x.tipo === tipo) && (!busca.trim() || x.nome.toLowerCase().includes(busca.trim().toLowerCase()))
  const base = todo ? PROTOCOLOS : disp
  const porNivel = new Map<number, Protocolo[]>()
  for (const x of base.filter(filtro)) porNivel.set(x.nivel, [...(porNivel.get(x.nivel) ?? []), x])
  const grupos = [...porNivel.entries()].sort((a, b) => a[0] - b[0]).map(([n, lista]) => ({ n, lista: lista.sort((a, b) => a.nome.localeCompare(b.nome)) }))
  const podeMarcar = (x: Protocolo) => {
    if (!lim || !disp.includes(x)) return false
    if (marcados.has(x.id)) return true
    return x.nivel === 0 ? truques < lim.truques : outros < lim.protocolos
  }
  function alternar(x: Protocolo) {
    const lista = p.protocolos
    const i = lista.indexOf(x.id)
    if (i >= 0) lista.splice(i, 1)
    else if (podeMarcar(x)) lista.push(x.id)
  }
  const l = listaProtocolos(sp)
  const nomeLista = l === 'soldado_tecnologico' ? 'Soldado Tecnológico (truques do Engenheiro)' : l === 'hacker' ? 'Hacker (truques do Engenheiro)' : ''

  if (!lim) return null
  const rotuloProtocolos = lim.nivelMax === 1 ? '1º nível' : `1º ao ${lim.nivelMax}º nível`
  const nomeChip = { flex: 1, minHeight: 44, justifyContent: 'space-between' } as const

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        {!!lim.truques && <span className={'chip' + (truques === lim.truques ? ' praetor' : '')} style={{ minHeight: 36 }}>Truques · {truques}/{lim.truques}</span>}
        <span className={'chip' + (outros === lim.protocolos ? ' praetor' : '')} style={{ minHeight: 36 }}>{rotuloProtocolos} · {outros}/{lim.protocolos}</span>
        <span className="mut" style={{ fontSize: 15 }}>{lim.modo === 'conhecidos' ? 'Protocolos conhecidos' : 'Protocolos preparados (troca após descanso longo)'}{nomeLista ? ' · lista ' + nomeLista : ''}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: 10, alignItems: 'end' }}>
        <div className="fld"><label htmlFor="pbusca">Buscar protocolo</label><input id="pbusca" value={busca} onChange={(e) => setBusca(e.target.value)} type="search" className="inp" placeholder="Nome do protocolo" /></div>
        <div className="fld"><label htmlFor="ptipo">Tipo</label><select id="ptipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className="inp"><option value="">Todos</option>{TIPOS_PROTOCOLO.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
        <button type="button" className={'sw' + (todo ? ' on' : '')} aria-pressed={todo} onClick={() => setTodo(!todo)}><i></i>Catálogo inteiro (só leitura)</button>
      </div>

      {foco && <DetalheProtocolo x={foco} onFechar={() => setFoco(null)} />}

      {grupos.map((g) => (
        <section key={g.n} style={{ display: 'flex', flexDirection: 'column', gap: 8 }} aria-label={g.n ? `${g.n}º nível` : 'Truques'}>
          <span className="eb">{g.n ? `${g.n}º nível` : 'Truques'}</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 6 }}>
            {g.lista.map((x) => (
              <div key={x.id} style={{ display: 'flex', gap: 4, alignItems: 'stretch' }}>
                {!todo || disp.includes(x) ? (
                  <button type="button" className={'chip' + (marcados.has(x.id) ? ' ouro' : '')} data-protocolo={x.id} aria-pressed={marcados.has(x.id)} disabled={!podeMarcar(x)} aria-disabled={!podeMarcar(x)} style={{ ...nomeChip, cursor: 'pointer', textAlign: 'left' }} onClick={() => alternar(x)}>
                    <span>{x.nome}</span><span className="mut" style={{ fontSize: 13 }}>{x.tipo}</span>
                  </button>
                ) : (
                  <span className="chip" style={nomeChip}><span>{x.nome}</span><span className="mut" style={{ fontSize: 13 }}>{x.tipo}</span></span>
                )}
                <button type="button" className="btn btn-g btn-sm" style={{ minHeight: 44 }} onClick={() => setFoco(x)}>Ver<span className="vh">{' ' + x.nome}</span></button>
              </div>
            ))}
          </div>
        </section>
      ))}
      {!grupos.length && <p className="mut" style={{ fontSize: 16 }}>Nenhum protocolo nesta frequência.</p>}
    </div>
  )
}
