'use client'
import type { ComponentType } from 'react'
import { useIsMobile } from '@/lib/viewport'

/** Escolhe a versão do artboard pela largura (até 767 px é celular). */
export default function Dual({ desktop: Desktop, mobile: Mobile }: { desktop: ComponentType; mobile: ComponentType }) {
  return useIsMobile() ? <Mobile /> : <Desktop />
}
