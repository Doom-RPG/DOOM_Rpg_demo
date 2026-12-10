'use client'
import { useEffect } from 'react'

/**
 * Título da aba por rota ("Codex · Portal Argent"): sem ele toda página se chamava só "Portal Argent".
 * Sem título (ficha ou capítulo inexistente) não mexe: quem desenha o 404 dentro da tela define o dele.
 */
export function useTitulo(titulo?: string | null) {
  useEffect(() => {
    if (titulo) document.title = `${titulo} · Portal Argent`
  }, [titulo])
}
