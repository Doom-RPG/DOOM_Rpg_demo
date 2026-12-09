'use client'
import { useEffect, useState } from 'react'
import { urlMidia } from '@/lib/midia'

/** Imagem guardada no IndexedDB (capas e imagens dos capítulos, artes do Codex), com estado de carregando e de erro. */
export default function ImagemMidia({ id, alt = '', fit = 'cover' }: { id: string | null; alt?: string; fit?: 'cover' | 'contain' }) {
  const [url, setUrl] = useState<string | null>(null)
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'erro'>('carregando')
  useEffect(() => {
    let vivo = true
    setEstado('carregando')
    urlMidia(id)
      .catch(() => null)
      .then((u) => {
        if (!vivo) return
        setUrl(u)
        setEstado(u ? 'ok' : 'erro')
      })
    return () => {
      vivo = false
    }
  }, [id])

  if (estado === 'ok') return <img className="img" src={url!} alt={alt} loading="lazy" decoding="async" style={{ objectFit: fit }} onError={() => setEstado('erro')} />
  if (estado === 'carregando') return <span className="sk img" aria-hidden="true"></span>
  return (
    <span className="arte-falha img" role="img" aria-label={alt ? `${alt} (imagem indisponível)` : 'Imagem indisponível'} style={{ background: '#141110' }}>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 5h16v14H4Z" /><path d="m4 16 5-5 4 4 3-3 4 4" /></svg>
    </span>
  )
}
