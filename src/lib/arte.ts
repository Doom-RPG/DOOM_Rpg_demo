/**
 * Endereço de um arquivo de public/ montado com a base do site (import.meta.env.BASE_URL),
 * para as imagens funcionarem mesmo publicadas num subcaminho. Data URLs e blobs passam direto.
 */
export function arte(caminho: string | null | undefined): string {
  if (!caminho) return ''
  if (/^(data:|blob:|https?:)/.test(caminho)) return caminho
  return import.meta.env.BASE_URL + caminho.replace(/^\//, '')
}
