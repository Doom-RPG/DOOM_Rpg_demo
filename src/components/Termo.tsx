'use client'
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { posicionarCartao, type Posicao } from '@/lib/posicionar'
import { REGRAS } from '@/rules/dados'

/**
 * Termo de jogo com cartão de regra: abre ao passar o mouse, focar ou tocar.
 * O cartão vai para o <body> (portal) em position: fixed, então nunca fica preso no corte da página;
 * vira para cima sem espaço, encosta nas margens de 12 px, rola se for alto e, no celular, abre como folha no rodapé.
 */
export default function Termo({ id, titulo, texto, fonte, children }: { id?: string; titulo?: string; texto?: string; fonte?: string; children?: ReactNode }) {
  const r = id ? REGRAS[id] : null
  const [aberto, setAberto] = useState(false)
  const [celular, setCelular] = useState(false)
  const [pos, setPos] = useState<Posicao | null>(null)
  const fixo = useRef(false)
  const gatilho = useRef<HTMLSpanElement>(null)
  const cartao = useRef<HTMLSpanElement>(null)
  const uid = 'rc-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  // estado lido pelos ouvintes globais sem recriá-los
  const vivo = useRef({ aberto, celular })
  vivo.current = { aberto, celular }

  const posicionar = useCallback(() => {
    if (!vivo.current.aberto || vivo.current.celular || !gatilho.current) return
    const g = gatilho.current.getBoundingClientRect()
    const c = cartao.current?.getBoundingClientRect()
    setPos(posicionarCartao(g, { largura: 300, altura: Math.max(c?.height ?? 0, 120) }, { largura: window.innerWidth, altura: window.innerHeight }))
  }, [])

  const fechar = useCallback(() => {
    if (!vivo.current.aberto) return
    vivo.current.aberto = false
    fixo.current = false
    setAberto(false)
  }, [])

  function abrir(porClique = false) {
    if (porClique) fixo.current = true
    if (vivo.current.aberto) return
    const cel = window.innerWidth <= 767
    vivo.current = { aberto: true, celular: cel }
    setCelular(cel)
    setAberto(true)
  }
  const alternar = () => (vivo.current.aberto && fixo.current ? fechar() : abrir(true))
  const sair = () => {
    if (!fixo.current && !vivo.current.celular) fechar()
  }

  // com o cartão no DOM, mede e posiciona (o nextTick do Vue)
  useLayoutEffect(() => {
    if (aberto) posicionar()
  }, [aberto, posicionar])

  useEffect(() => {
    if (!aberto) return
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && fechar()
    const aoTocarFora = (e: Event) => {
      const alvo = e.target as Node | null
      if (alvo && (gatilho.current?.contains(alvo) || cartao.current?.contains(alvo))) return
      fechar()
    }
    window.addEventListener('scroll', posicionar, true)
    window.addEventListener('resize', posicionar)
    document.addEventListener('keydown', aoTeclar)
    document.addEventListener('pointerdown', aoTocarFora)
    return () => {
      window.removeEventListener('scroll', posicionar, true)
      window.removeEventListener('resize', posicionar)
      document.removeEventListener('keydown', aoTeclar)
      document.removeEventListener('pointerdown', aoTocarFora)
    }
  }, [aberto, fechar, posicionar])

  const estilo: CSSProperties = celular
    ? { position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 70 }
    : { position: 'fixed', zIndex: 70, top: (pos?.top ?? -9999) + 'px', left: (pos?.left ?? 0) + 'px', width: (pos?.largura ?? 300) + 'px', maxHeight: (pos?.maxAltura ?? 400) + 'px', overflowY: 'auto' }

  return (
    <span className="term-w" onMouseEnter={() => abrir()} onMouseLeave={sair}>
      <span
        ref={gatilho}
        className="term"
        tabIndex={0}
        role="button"
        aria-expanded={aberto}
        aria-controls={aberto ? uid : undefined}
        onClick={(e) => {
          e.stopPropagation()
          alternar()
        }}
        onFocus={() => abrir()}
        onBlur={sair}
        onKeyDown={(e) => e.key === 'Escape' && fechar()}
      >
        {children}
      </span>
      {aberto &&
        createPortal(
          <span
            id={uid}
            ref={cartao}
            className={'rc pa flutuante' + (celular ? ' folha' : '') + (!celular && pos?.acima ? ' acima' : '')}
            role={celular ? 'dialog' : 'tooltip'}
            aria-label={celular ? (titulo ?? r?.titulo) : undefined}
            style={estilo}
          >
            <b className="rc-t">{titulo ?? r?.titulo}</b>
            <p>{texto ?? r?.texto}</p>
            <span className="src" style={{ display: 'block' }}>{fonte ?? r?.fonte}</span>
            {celular && <button type="button" className="btn btn-s btn-sm btn-w" style={{ marginTop: 12 }} onClick={fechar}>Fechar</button>}
          </span>,
          document.body,
        )}
    </span>
  )
}
