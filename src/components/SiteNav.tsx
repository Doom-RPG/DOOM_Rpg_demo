'use client'
import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSnapshot } from 'valtio'
import MenuJogar from '@/components/MenuJogar'
import NavLink from '@/components/NavLink'
import { confirmar } from '@/lib/confirmar'
import { avisar, store } from '@/store'

export interface SiteNavRef {
  focar: () => void
}

/** Rótulo do botão de perfil: diz o que o clique faz, não só o estado atual. */
export const rotuloPapel = (papel: string) => (papel === 'mestre' ? 'Voltar a jogador' : 'Entrar como Mestre')

/** Virar Mestre pede confirmação (abre segredos da mesa); voltar a jogador é direto. */
export async function alternarPapel() {
  if (store.papel !== 'mestre') {
    const ok = await confirmar({ titulo: 'Entrar como Mestre?', texto: 'Abre o painel de Comando, as estatísticas dos inimigos e o Escriba. É para quem conduz a mesa.', acao: 'Entrar' })
    if (!ok) return
  }
  store.papel = store.papel === 'mestre' ? 'jogador' : 'mestre'
  avisar(store.papel === 'mestre' ? 'Acesso de comando liberado.' : 'Sessão de jogador.')
}

const SiteNav = forwardRef<SiteNavRef>(function SiteNav(_, ref) {
  const s = useSnapshot(store)
  const router = useRouter()
  const [busca, setBusca] = useState('')
  const campo = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => ({ focar: () => campo.current?.focus() }))

  function buscar() {
    const q = busca.trim()
    router.push(q ? `/arquivos?q=${encodeURIComponent(q)}` : '/arquivos')
  }

  return (
    <header className="nav">
      <NavLink className="brand home" href="/" aria-label="Portal Argent, voltar ao Terminal">
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 2 31 10v14L17 32 3 24V10Z" fill="none" stroke="#8B0F0C" strokeWidth="2" /><path d="M17 8 25 13v8l-8 5-8-5v-8Z" fill="none" stroke="#E8DCC8" strokeWidth="1.6" /><path d="M17 11v12M13 15l4 4 4-4" fill="none" stroke="#C9962A" strokeWidth="2" /></svg>
        <b>Portal Argent</b>
      </NavLink>
      <MenuJogar />
      <nav className="navl" aria-label="Portas do site">
        <NavLink href="/recrutamento">Recrutamento</NavLink>
        <NavLink href="/livro">{s.campanha.aoVivo && <span className="dot" aria-hidden="true"></span>}Livro</NavLink>
        <NavLink href="/cronica">Crônica</NavLink>
        <NavLink href="/arquivos">Arquivos</NavLink>
        <NavLink href="/codex">Codex</NavLink>
        <NavLink href="/combatentes">Meus Combatentes</NavLink>
        {s.papel === 'mestre' && <NavLink href="/comando" className="c-alerta">Comando</NavLink>}
      </nav>
      <label className="srch">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21" /></svg>
        <input ref={campo} value={busca} onChange={(e) => setBusca(e.target.value)} type="search" placeholder="Vasculhar os arquivos…" aria-label="Busca global" onKeyDown={(e) => e.key === 'Enter' && buscar()} />
        <span className="kbd">/</span>
      </label>
      <button className="ib" aria-label={s.som ? 'Som ligado' : 'Som desligado'} aria-pressed={s.som} onClick={() => (store.som = !store.som)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4Z" />{!s.som ? <path d="m16 9 5 6M21 9l-5 6" /> : <path d="M16 9c1.5 1.5 1.5 4.5 0 6M19 6c3 3 3 9 0 12" />}</svg>
      </button>
      <button className="ib" aria-label={rotuloPapel(s.papel)} title={rotuloPapel(s.papel)} style={s.papel === 'mestre' ? { borderColor: 'var(--sangue-ui)', color: 'var(--alerta)' } : undefined} onClick={alternarPapel}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M8 9V6l4-3 4 3v3l-4 3Z" /><path d="M5 21v-3l4-3h6l4 3v3" /></svg>
      </button>
    </header>
  )
})

export default SiteNav
