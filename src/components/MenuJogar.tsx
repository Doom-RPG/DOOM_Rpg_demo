'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CAMPANHAS_EXEMPLO } from '@/lib/jogar'

/**
 * Porta "Jogar" do header: abre um painel com o hub de campanhas, criar campanha e mais ferramentas.
 * Fecha com Esc, clique fora ou troca de rota.
 */
export default function MenuJogar() {
  const [aberto, setAberto] = useState(false)
  const caminho = usePathname()
  const caixa = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setAberto(false)
  }, [caminho])

  useEffect(() => {
    if (!aberto) return
    function tecla(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAberto(false)
        botao.current?.focus()
      }
    }
    function fora(e: MouseEvent) {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('keydown', tecla)
    document.addEventListener('mousedown', fora)
    return () => {
      document.removeEventListener('keydown', tecla)
      document.removeEventListener('mousedown', fora)
    }
  }, [aberto])

  const ativo = caminho.startsWith('/jogar')

  return (
    <div className="jg-porta" ref={caixa}>
      <button ref={botao} type="button" className={'jg-botao' + (ativo ? ' on' : '')} aria-expanded={aberto} aria-controls="menu-jogar" onClick={() => setAberto(!aberto)}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="jg-play"><path d="M7 4l13 8-13 8z" /></svg>
        Jogar
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" className="jg-seta"><path d={aberto ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} /></svg>
      </button>
      {aberto && (
        <div id="menu-jogar" className="jg-menu" role="region" aria-label="Jogar">
          <div className="jg-menu-in">
            <div className="jg-cards">
              <Link href="/jogar" className="jg-card jg-card-camp" onClick={() => setAberto(false)}>
                <b className="dsp">Minhas campanhas</b>
                <span className="mut">{CAMPANHAS_EXEMPLO.length} mesas onde você está inscrito</span>
              </Link>
              <Link href="/jogar?nova=1" className="jg-card jg-card-nova" onClick={() => setAberto(false)}>
                <span className="jg-selo">Novo</span>
                <b className="dsp">Criar campanha</b>
                <span className="mut">Abra uma mesa e convide o esquadrão</span>
              </Link>
            </div>
            <div className="jg-mais">
              <span className="eb">Mais ferramentas</span>
              <Link href="/jogar?codigo=1" onClick={() => setAberto(false)}>Entrar com código de convite</Link>
              <Link href="/codex" onClick={() => setAberto(false)}>Codex de regras</Link>
              <Link href="/combatentes" onClick={() => setAberto(false)}>Meus Combatentes</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
