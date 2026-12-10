import type { ReactNode } from 'react'

/**
 * Faixa "Ao vivo · Transmissão ativa" do topo do Livro e da Crônica durante a sessão.
 * Antes cada tela tinha uma cópia inline; o conteúdo (feed) e a ação à direita variam por tela.
 */
export default function BannerAoVivo({ children, acao }: { children?: ReactNode; acao?: ReactNode }) {
  return (
    <div className="z banner-vivo">
      <div className="wrap banner-vivo-in">
        <span className="live">Ao vivo · Transmissão ativa</span>
        {children}
        {acao}
      </div>
    </div>
  )
}
