'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { alternarPapel } from '@/components/SiteNav'
import { store } from '@/store'

export default function MobileNav() {
  const s = useSnapshot(store)
  const caminho = usePathname()
  const busca = useSearchParams()?.toString() ?? ''
  const [mais, setMais] = useState(false)
  useEffect(() => {
    setMais(false)
  }, [caminho, busca])
  const em = (p: string) => (caminho.startsWith(p) ? 'on' : undefined)

  return (
    <>
      {mais && <div className="gv-veu" onClick={() => setMais(false)}></div>}
      {mais && (
        <div style={{ position: 'fixed', left: 0, right: 0, bottom: 74, zIndex: 41, background: '#0B0A09', borderTop: '1px solid var(--sangue)', padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }} role="dialog" aria-label="Mais portas">
          <Link className="btn btn-s btn-w" href="/">Terminal</Link>
          <Link className="btn btn-s btn-w" href="/combatentes">Meus Combatentes</Link>
          <Link className="btn btn-s btn-w" href="/arquivos">Arquivos</Link>
          {s.papel === 'mestre' && <Link className="btn btn-s btn-w" href="/comando">Comando</Link>}
          <button className="btn btn-g btn-w" onClick={alternarPapel}>Perfil: {s.papel} · trocar</button>
        </div>
      )}
      <nav className="mnav" aria-label="Navegação principal">
        <Link href="/recrutamento" className={em('/recrutamento')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 2v5M12 17v5M2 12h5M17 12h5M12 9v6M9 12h6" /></svg>Recrutar</Link>
        <Link href="/livro" className={em('/livro')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3Z" /><path d="M12 6v13" /></svg>Livro</Link>
        <Link href="/cronica" className={em('/cronica')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 21V3h13l-3 4.5L18 12H5" /></svg>Crônica</Link>
        <Link href="/codex" className={em('/codex')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7Z" /><path d="m3 7 9 5 9-5M12 12v10" /></svg>Codex</Link>
        <a href="#" className={mais ? 'on' : undefined} onClick={(e) => { e.preventDefault(); setMais(!mais) }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>Mais</a>
      </nav>
    </>
  )
}
