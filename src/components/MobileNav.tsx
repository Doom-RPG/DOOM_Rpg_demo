'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { alternarPapel, rotuloPapel } from '@/components/SiteNav'
import { useFocoPreso } from '@/lib/foco'
import { store } from '@/store'

export default function MobileNav() {
  const s = useSnapshot(store)
  const router = useRouter()
  const caminho = usePathname()
  const params = useSearchParams()?.toString() ?? ''
  const [mais, setMais] = useState(false)
  const [busca, setBusca] = useState('')
  const painel = useRef<HTMLDivElement>(null)
  useFocoPreso(painel, mais, () => setMais(false))
  useEffect(() => {
    setMais(false)
  }, [caminho, params])
  const em = (p: string) => (caminho.startsWith(p) ? 'on' : undefined)

  function buscar() {
    const q = busca.trim()
    router.push(q ? `/arquivos?q=${encodeURIComponent(q)}` : '/arquivos')
  }

  return (
    <>
      {mais && <div className="gv-veu" onClick={() => setMais(false)}></div>}
      {mais && (
        <div ref={painel} id="mais-portas" className="mnav-mais" role="dialog" aria-modal="true" aria-label="Mais portas">
          <label className="srch">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21" /></svg>
            <input value={busca} onChange={(e) => setBusca(e.target.value)} type="search" placeholder="Vasculhar os arquivos…" aria-label="Busca global" onKeyDown={(e) => e.key === 'Enter' && buscar()} />
          </label>
          <Link className="btn btn-p btn-w" href="/jogar">Jogar</Link>
          <Link className="btn btn-s btn-w" href="/">Terminal</Link>
          <Link className="btn btn-s btn-w" href="/combatentes">Meus Combatentes</Link>
          <Link className="btn btn-s btn-w" href="/arquivos">Arquivos</Link>
          {s.papel === 'mestre' && <Link className="btn btn-s btn-w" href="/comando">Comando</Link>}
          {/* fecha o painel antes: o diálogo de confirmação tem o próprio foco preso */}
          <button className="btn btn-g btn-w" onClick={() => { setMais(false); alternarPapel() }}>{rotuloPapel(s.papel)}</button>
        </div>
      )}
      <nav className="mnav" aria-label="Navegação principal">
        <Link href="/recrutamento" className={em('/recrutamento')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 2v5M12 17v5M2 12h5M17 12h5M12 9v6M9 12h6" /></svg>Recrutar</Link>
        <Link href="/livro" className={em('/livro')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3Z" /><path d="M12 6v13" /></svg>Livro</Link>
        <Link href="/cronica" className={em('/cronica')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 21V3h13l-3 4.5L18 12H5" /></svg>Crônica</Link>
        <Link href="/codex" className={em('/codex')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7Z" /><path d="m3 7 9 5 9-5M12 12v10" /></svg>Codex</Link>
        <button type="button" className={mais ? 'on' : undefined} aria-expanded={mais} aria-controls="mais-portas" onClick={() => setMais(!mais)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>Mais</button>
      </nav>
    </>
  )
}
