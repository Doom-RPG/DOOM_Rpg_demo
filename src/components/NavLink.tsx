'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps } from 'react'

/**
 * Link interno com as mesmas classes do router-link do Vue (`router-link-active` e `router-link-exact-active`),
 * para o CSS do design continuar valendo. As rotas são planas, então ativo = mesmo caminho.
 */
export default function NavLink({ href, className, ...resto }: ComponentProps<typeof Link> & { href: string }) {
  const caminho = usePathname()
  const ativo = caminho === href
  const cls = [className, ativo && 'router-link-active router-link-exact-active'].filter(Boolean).join(' ')
  return <Link href={href} className={cls || undefined} aria-current={ativo ? 'page' : undefined} {...resto} />
}
