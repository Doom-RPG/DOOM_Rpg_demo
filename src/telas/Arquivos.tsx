'use client'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Arte from '@/components/Arte'
import { ANTECEDENTES, ARMAS, CLASSES, FAIXAS_HONRA, ITENS, MUNICAO, ORIGENS, PERICIA, RACAS, REGRAS } from '@/rules/dados'
import { NOME_LISTA, PROTOCOLOS } from '@/rules/protocolos'
import { useTitulo } from '@/lib/titulo'

/** Arquivos: glossário com cartões de regra e a busca global ("Vasculhar os arquivos…"). */
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

interface Item { grupo: string; titulo: string; texto: string; href?: string; img?: string }
const TUDO: Item[] = [
  ...ITENS.map((i) => ({ grupo: 'Equipamentos e itens', titulo: i.nome, texto: i.texto, img: i.img })),
  ...PROTOCOLOS.map((x) => ({ grupo: 'Protocolos', titulo: x.nome, texto: `${x.nivel ? x.nivel + 'º nível' : 'Truque'} · ${x.tipo} · ${x.ativacao} · ${x.alcance}. ${x.efeito} (${x.classes.map((c) => NOME_LISTA[c]).join(', ')})` })),
  ...Object.values(REGRAS).map((r) => ({ grupo: 'Regras', titulo: r.titulo, texto: r.texto + ' · ' + r.fonte })),
  ...RACAS.map((r) => ({ grupo: 'Raças', titulo: r.nome, texto: r.frase, href: '/recrutamento/racas/' + r.id })),
  ...RACAS.flatMap((r) => [...r.fortes, ...r.fracos].map((t) => ({ grupo: 'Traços de raça', titulo: `${t.nome} (${r.curto})`, texto: t.texto, href: '/recrutamento/racas/' + r.id }))),
  ...ORIGENS.map((o) => ({ grupo: 'Origens', titulo: o.nome, texto: o.frase, href: '/recrutamento/origens' })),
  ...CLASSES.map((c) => ({ grupo: 'Classes', titulo: c.nome, texto: `${c.frase} Gancho DOOM: ${c.gancho.nome}. ${c.gancho.texto}`, href: '/recrutamento/classes/' + c.id })),
  ...Object.values(ARMAS).map((a) => ({ grupo: 'Armas', titulo: a.nome, texto: `${a.nivel} · ${a.dano} de ${a.tipoDano} · ${a.alcance}${a.mun ? ` · ${MUNICAO[a.mun.tipo].nome.toLowerCase()} ${a.mun.gasto}` : ''} · ${a.nota ?? ''}`, img: a.img })),
  ...ANTECEDENTES.map((a) => ({ grupo: 'Antecedentes', titulo: a.nome, texto: a.pericias.map((s) => PERICIA[s].nome).join(' e ') })),
  ...FAIXAS_HONRA.map((f) => ({ grupo: 'Honra', titulo: `${f.nome} (${f.min} a ${f.max})`, texto: f.efeito })),
  ...Object.values(MUNICAO).map((m) => ({ grupo: 'Munição', titulo: m.nome, texto: `Reserva ${m.reserva[0]} · Bandoleira I ${m.reserva[1]} · Bandoleira II ${m.reserva[2]}` })),
]

export default function Arquivos() {
  useTitulo('Arquivos')
  const busca = useSearchParams()
  // como no Vue, a busca da URL só vale na chegada: depois quem manda é o campo
  const [q, setQ] = useState(() => busca?.get('q') ?? '')
  const termo = norm(q.trim())
  const achados = termo ? TUDO.filter((i) => norm(i.titulo + ' ' + i.texto).includes(termo)) : TUDO.filter((i) => ['Regras', 'Honra', 'Munição'].includes(i.grupo))
  const grupos: Record<string, Item[]> = {}
  for (const i of achados) (grupos[i.grupo] ??= []).push(i)
  const total = achados.length

  return (
    <div className="pa pg">
      <div className="atmo"></div>
      <main className="wrap z" style={{ maxWidth: 1100, paddingTop: 20, paddingBottom: 48, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <nav className="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span aria-hidden="true">›</span><b aria-current="page">ARQUIVOS</b></nav>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h1 className="dsp dsp-fluid">Arquivos</h1>
          <p className="lore" style={{ fontSize: 20, fontStyle: 'italic' }}>Conhecimento é munição.</p>
        </div>
        <label className="srch" style={{ width: '100%', margin: 0, height: 52 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Vasculhar os arquivos…" aria-label="Buscar nos arquivos" />
        </label>
        <span className="mono mut" style={{ fontSize: 14 }}>{q.trim() ? `${total} RESULTADO(S)` : 'GLOSSÁRIO · REGRAS DO PROTOCOLO ARGENT'}</span>

        {!total && <div className="drop" style={{ minHeight: 220, padding: 24 }}><span className="hc" style={{ fontSize: 22, color: 'var(--osso)' }}>Nenhum sinal nesta frequência.</span><span style={{ fontSize: 16 }}>Tente outro termo: uma raça, uma arma, uma regra.</span></div>}

        {Object.entries(grupos).map(([g, itens]) => (
          <section key={g} style={{ display: 'flex', flexDirection: 'column', gap: 12 }} aria-label={g}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><h2 className="hc" style={{ fontSize: 22 }}>{g}</h2><div className="orn" style={{ flex: 1 }}><i></i></div><span className="mono mut" style={{ fontSize: 14 }}>{itens.length}</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: 12 }}>
              {itens.map((i) => {
                const Tag = i.href ? 'a' : 'div'
                return (
                  <Tag key={i.grupo + i.titulo} href={i.href} className={'rc' + (i.href ? ' heat' : '')} style={{ maxWidth: 'none', boxShadow: 'none', display: 'block' }}>
                    {i.img && <span style={{ display: 'block', height: 96, margin: '-2px 0 10px' }}><Arte src={i.img} alt={i.titulo} w={850} h={280} poco /></span>}
                    <h3>{i.titulo}</h3>
                    <p>{i.texto}</p>
                  </Tag>
                )
              })}
            </div>
          </section>
        ))}

        <section className="pn poco" style={{ padding: 20, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }} aria-label="Biblioteca">
          <span className="eb" style={{ flex: '1 1 220px', color: 'var(--osso)' }}>Biblioteca</span>
          <a className="btn btn-s" href="/sistema/componentes">Biblioteca de componentes</a>
          <a className="btn btn-s" href="/sistema/estados">Estados do sistema</a>
        </section>
      </main>
    </div>
  )
}
