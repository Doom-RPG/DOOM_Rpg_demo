'use client'
import { useEffect, useState } from 'react'
import { arte } from '@/lib/arte'

interface Props {
  src?: string | null
  alt?: string
  w?: number
  h?: number
  fit?: 'cover' | 'contain'
  pos?: string
  poco?: boolean
  eager?: boolean
}

/**
 * Imagem de public/ carregada direito: endereço com a base do site, largura e altura (sem pular o layout),
 * loading="lazy" e um ícone no lugar se o arquivo falhar.
 * `poco`: arte de arma/item sobre fundo liso #1F2024, com object-fit: contain (nunca estica nem corta).
 */
export default function Arte({ src = null, alt = '', w = 850, h = 380, fit = 'cover', pos = '50% 50%', poco = false, eager = false }: Props) {
  const [falhou, setFalhou] = useState(false)
  useEffect(() => {
    setFalhou(false)
  }, [src])
  const url = arte(src)
  const loading = eager ? 'eager' : 'lazy'

  if (poco)
    return (
      <span className="poco-arma" style={{ width: '100%', height: '100%' }}>
        {url && !falhou ? (
          <img src={url} alt={alt} width={w} height={h} loading={loading} decoding="async" onError={() => setFalhou(true)} />
        ) : (
          <span className="arte-falha" role="img" aria-label={alt || 'Imagem indisponível'}><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 9h13l3-2h2v6h-2l-3-2H9v6H6v-6H3Z" /></svg></span>
        )}
      </span>
    )
  if (url && !falhou)
    return <img className="img" src={url} alt={alt} width={w} height={h} loading={loading} decoding="async" style={{ objectFit: fit, objectPosition: pos }} onError={() => setFalhou(true)} />
  return (
    <span className="arte-falha img" role="img" aria-label={alt || 'Imagem indisponível'} style={{ background: '#141110' }}>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 5h16v14H4Z" /><path d="m4 16 5-5 4 4 3-3 4 4" /><circle cx="15.5" cy="9" r="1.5" /></svg>
    </span>
  )
}
