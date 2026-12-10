'use client'
import { Fragment, useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useSnapshot } from 'valtio'
import Confirmar from '@/components/Confirmar'
import MobileNav from '@/components/MobileNav'
import SiteNav, { type SiteNavRef } from '@/components/SiteNav'
import { useIsMobile } from '@/lib/viewport'
import { avisos, fecharAviso, pausarAviso, retomarAviso } from '@/store'

/** Rotas que trazem o próprio cabeçalho, sem a nav do site (antigo `meta.bare` do Vue). */
export const ROTAS_BARE = ['/recrutamento/jornada']

/** Rota bare: as de ROTAS_BARE e a mesa VTT (/jogar/[id]), que ocupa a tela inteira. */
export const ehBare = (caminho: string) => ROTAS_BARE.includes(caminho) || /^\/jogar\/[^/]+$/.test(caminho)

/**
 * Moldura do app (antigo App.vue): nav do desktop ou do celular, avisos e a tela da rota.
 * Fica dentro de um componente carregado só no navegador (ClientRoot): estado e largura moram lá.
 */
export default function Shell({ children }: { children: ReactNode }) {
  const caminho = usePathname()
  const router = useRouter()
  const isMobile = useIsMobile()
  const lista = useSnapshot(avisos)
  const nav = useRef<SiteNavRef>(null)
  const bare = ehBare(caminho)
  const conteudo = useRef<HTMLDivElement>(null)
  const primeira = useRef(true)

  /** As telas vindas do design usam <a href>; aqui viram navegação do roteador. */
  function aoClicar(e: MouseEvent<HTMLDivElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return
    const a = (e.target as HTMLElement).closest('a')
    const href = a?.getAttribute('href')
    if (!a || !href || a.target === '_blank' || a.hasAttribute('download')) return
    if (href === '#') return e.preventDefault()
    if (href.startsWith('/') && !href.startsWith('/img') && !href.startsWith('/docs')) {
      e.preventDefault()
      router.push(href)
    }
  }

  /** Atalho da busca global: "/" */
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      const alvo = e.target as HTMLElement
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(alvo.tagName)) {
        e.preventDefault()
        nav.current?.focar()
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [])

  // o Vue rolava para o topo a cada troca de rota
  // com chaves: no Chrome atual window.scrollTo devolve uma Promise, e o React trataria isso como limpeza
  useEffect(() => {
    window.scrollTo?.({ top: 0 })
  }, [caminho])

  // troca de rota: o foco vai para o conteúdo novo (leitor de tela anuncia a página); a primeira carga não mexe no foco
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false
      return
    }
    conteudo.current?.focus({ preventScroll: true })
  }, [caminho])

  function pular(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault()
    conteudo.current?.focus()
  }

  return (
    <div className={'pa app' + (isMobile && !bare ? ' is-m' : '')} onClick={aoClicar}>
      <a className="pular" href="#conteudo" onClick={pular}>Pular para o conteúdo</a>
      {!isMobile && !bare && <SiteNav ref={nav} />}
      <div className="view" id="conteudo" ref={conteudo} tabIndex={-1}>
        <Fragment key={caminho}>{children}</Fragment>
      </div>
      {isMobile && !bare && <MobileNav />}
      <Confirmar />
      {/* cada aviso já é região viva (status/alert); aria-live no contêiner faria o leitor anunciar duas vezes */}
      <div className="toasts">
        {lista.map((a) => (
          <div key={a.id} className={'toast' + (a.erro ? ' err' : '')} role={a.erro ? 'alert' : 'status'} onMouseEnter={() => pausarAviso(a.id)} onMouseLeave={() => retomarAviso(a.id)} onFocus={() => pausarAviso(a.id)} onBlur={() => retomarAviso(a.id)}>
            <span className="ic">
              {!a.erro ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M12 3 22 21H2Z" /><path d="M12 10v5M12 17v1" /></svg>
              )}
            </span>
            <span className="toast-tx">{a.texto}</span>
            <button type="button" className="toast-x" aria-label="Fechar aviso" onClick={() => fecharAviso(a.id)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
