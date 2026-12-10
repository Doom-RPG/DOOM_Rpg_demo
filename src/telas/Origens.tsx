'use client'
import type { CSSProperties } from 'react'
import Arte from '@/components/Arte'
import { ORIGENS, RACA, type RacaId } from '@/rules/dados'
import { useTitulo } from '@/lib/titulo'

export default function Origens() {
  useTitulo('Origens')
  return (
    <div className="pa pg">
      <div className="atmo"></div>
      <main className="wrap z" style={{ paddingTop: 20, paddingBottom: 48, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <nav className="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span aria-hidden="true">›</span><a href="/recrutamento">RECRUTAMENTO</a><span aria-hidden="true">›</span><b aria-current="page">ORIGENS</b></nav>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h1 className="dsp dsp-fluid">Origens</h1>
          <p className="lore" style={{ fontSize: 20, fontStyle: 'italic' }}>Onde tudo começou. A raça decide; aqui você só lê o mundo.</p>
        </div>
        {ORIGENS.map((o) => (
          <section key={o.id} className="pn" style={{ '--cut': '22px', minHeight: 340, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' } as CSSProperties} aria-label={o.nome}>
            <span style={{ position: 'absolute', inset: 0 }}><Arte src={o.img} alt={o.nome} w={1600} h={900} /></span>
            <div className="fade-l"></div>
            <div style={{ position: 'relative', padding: 'clamp(20px, 4vw, 34px)', display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 720 }}>
              <span className="eb">{o.frase}</span>
              <h2 className="dsp" style={{ fontSize: 'clamp(40px, 6vw, 64px)' }}>{o.nome}</h2>
              {o.texto.map((t) => <p key={t} className="lore" style={{ fontSize: 17, color: 'var(--osso-2)' }}>{t}</p>)}
              <p className="lore" style={{ fontSize: 16, fontStyle: 'italic' }}><b className="eb" style={{ display: 'block' }}>Para a sua história</b>{o.perguntas}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <span className="eb">Quem começa aqui</span>
                {o.racas.map((r) => (
                  <a key={r} className={['chip', RACA[r as RacaId].acento.chip].filter(Boolean).join(' ')} href={'/recrutamento/racas/' + r} style={{ minHeight: 44 }}>{RACA[r as RacaId].nome} ›</a>
                ))}
              </div>
            </div>
          </section>
        ))}
      </main>
    </div>
  )
}
