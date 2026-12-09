'use client'
import dynamic from 'next/dynamic'
import type { ReactNode } from 'react'

/**
 * O Portal vive no navegador (localStorage, IndexedDB, largura da tela): a moldura e as telas
 * só renderizam no cliente, como o SPA em Vue fazia. Assim não há flash de layout nem divergência de hidratação.
 */
const Shell = dynamic(() => import('@/components/Shell'), { ssr: false })

export default function ClientRoot({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>
}
