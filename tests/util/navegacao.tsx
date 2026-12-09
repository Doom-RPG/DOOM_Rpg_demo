/**
 * Dublê de `next/navigation` e `next/link` para os testes de tela.
 * O caminho atual mora num proxy do Valtio, então quem usa `usePathname()` redesenha ao navegar.
 * Uso no topo do teste:
 *   vi.mock('next/navigation', () => import('./util/navegacao'))
 *   vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))
 */
import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { proxy, useSnapshot } from 'valtio'

export const nav = proxy({ caminho: '/', busca: '', params: {} as Record<string, string | string[]>, historico: [] as string[] })

function ir(destino: string, trocar = false) {
  const [caminho, busca = ''] = destino.split('?')
  if (trocar) nav.historico[nav.historico.length - 1] = destino
  else nav.historico.push(destino)
  nav.caminho = caminho || '/'
  nav.busca = busca
}

export const roteador = {
  push: (d: string) => ir(d),
  replace: (d: string) => ir(d, true),
  back: () => {
    nav.historico.pop()
    const anterior = nav.historico[nav.historico.length - 1] ?? '/'
    const [c, b = ''] = anterior.split('?')
    nav.caminho = c
    nav.busca = b
  },
  forward: () => {},
  refresh: () => {},
  prefetch: () => {},
}

export const useRouter = () => roteador
export const usePathname = () => useSnapshot(nav).caminho
export const useSearchParams = () => new URLSearchParams(useSnapshot(nav).busca)
export const useParams = () => useSnapshot(nav).params as Record<string, string>
export function redirect(destino: string): never {
  ir(destino, true)
  throw new Error('NEXT_REDIRECT ' + destino)
}
export const notFound = () => {
  throw new Error('NEXT_NOT_FOUND')
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean; replace?: boolean; scroll?: boolean }
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ href, prefetch: _p, replace, scroll: _s, onClick, ...resto }, ref) {
  return (
    <a
      ref={ref}
      href={href}
      {...resto}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return
        e.preventDefault()
        ir(href, replace)
      }}
    />
  )
})
export default Link
