'use client'
import type { ReactNode } from 'react'
import { useSnapshot } from 'valtio'
import Restrito from '@/components/Restrito'
import { useTitulo } from '@/lib/titulo'
import { store } from '@/store'

/** Página inteira só para o Mestre (as de /sistema): o jogador vê o aviso de área restrita. */
export default function SoMestre({ titulo, children }: { titulo: string; children: ReactNode }) {
  const s = useSnapshot(store)
  useTitulo(titulo)
  if (s.papel === 'mestre') return <>{children}</>
  return (
    <div className="pa pg">
      <div className="atmo"></div>
      <main className="wrap z" style={{ paddingTop: 40, paddingBottom: 48 }}>
        <Restrito nivel="h1" />
      </main>
    </div>
  )
}
