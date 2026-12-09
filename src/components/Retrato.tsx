'use client'
import type { CSSProperties } from 'react'
import type { Personagem } from '@/rules/motor'

const SIL: Record<string, string> = {
  demonio: 'M8 4c2 10 8 14 19 14S44 14 46 4c3 9 1 18-6 22 6 3 10 9 10 18v16H4V44c0-9 4-15 10-18C7 22 5 13 8 4Z',
  padrao: 'M27 6c6 0 10 5 10 11s-4 12-10 12-10-6-10-12S21 6 27 6Zm-15 30c4-3 9-4 15-4s11 1 15 4c5 4 8 10 8 18v10H4V54c0-8 3-14 8-18Z',
}

/** Retrato com cantos de mira; sem foto, a silhueta da raça. */
export default function Retrato({ p, ml, style, className }: { p: Pick<Personagem, 'foto' | 'nome' | 'raca'>; ml?: string; style?: CSSProperties; className?: string }) {
  return (
    <div
      className={'mira m-ouro' + (className ? ' ' + className : '')}
      style={{ '--ml': ml ?? '12px', overflow: 'hidden', background: 'var(--poco-2)', display: 'grid', placeItems: 'center', ...style } as CSSProperties}
    >
      {p.foto ? (
        <img className="img" src={p.foto} alt={'Retrato de ' + (p.nome || 'combatente')} style={{ filter: 'sepia(.35) saturate(1.2) contrast(1.05)' }} />
      ) : (
        <svg width="62%" viewBox="0 0 54 64" role="img" aria-label={'Silhueta: ' + (p.raca ?? 'sem raça')}><path d={SIL[p.raca ?? ''] ?? SIL.padrao} fill="#2A2523" /></svg>
      )}
      <div className="scan" style={{ opacity: 0.4 }}></div>
    </div>
  )
}
