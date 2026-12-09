/**
 * Endereço de um arquivo de public/ montado com a base do site (NEXT_PUBLIC_BASE_PATH, a mesma do basePath
 * do next.config.ts), para as imagens funcionarem mesmo publicadas num subcaminho. Data URLs e blobs passam direto.
 */
const BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, '') + '/'

export function arte(caminho: string | null | undefined): string {
  if (!caminho) return ''
  if (/^(data:|blob:|https?:)/.test(caminho)) return caminho
  return BASE + caminho.replace(/^\//, '')
}
