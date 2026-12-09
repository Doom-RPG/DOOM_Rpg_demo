'use client'
import dynamic from 'next/dynamic'
import type { ReactNode } from 'react'
import Carregando from '@/components/Carregando'

/**
 * O Portal vive no navegador (localStorage, IndexedDB, largura da tela): a moldura e as telas
 * só renderizam no cliente, como o SPA em Vue fazia. Assim não há flash de layout nem divergência de hidratação.
 * Até a moldura montar, o servidor já manda o estado "Abrindo o slipgate…" em vez de uma tela vazia.
 */
const Shell = dynamic(() => import('@/components/Shell'), { ssr: false, loading: () => <Carregando /> })

export default function ClientRoot({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>
}
