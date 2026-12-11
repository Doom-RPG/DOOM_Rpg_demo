// Geometria da mesa VTT. Mundo = coordenadas do mapa (1 célula = CELULA px com zoom 50);
// tela = pixels dentro do palco. tela = vista.xy + mundo * vista.escala.

/** Lado de uma célula da grade em unidades do mundo. */
export const CELULA = 48
/** Metros por quadro (Protocolo Argent / 5e: 1 quadro = 1,5 m). */
export const METROS_POR_QUADRO = 1.5

export interface Vista {
  x: number
  y: number
  escala: number
}

export const telaParaMundo = (sx: number, sy: number, v: Vista) => ({ x: (sx - v.x) / v.escala, y: (sy - v.y) / v.escala })

/** Troca a escala mantendo parado o ponto do mundo que está sob (sx, sy). */
export function zoomNoPonto(v: Vista, escala: number, sx: number, sy: number): Vista {
  const k = escala / v.escala
  return { x: sx - (sx - v.x) * k, y: sy - (sy - v.y) * k, escala }
}

export const celulaDe = (x: number, y: number) => ({ cx: Math.floor(x / CELULA), cy: Math.floor(y / CELULA) })

/** Distância em quadros entre dois pontos do mundo; diagonal vale um quadro (regra padrão do 5e). */
export function distanciaQuadros(x1: number, y1: number, x2: number, y2: number): number {
  return Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) / CELULA)
}

const metros = (q: number) => (q * METROS_POR_QUADRO).toLocaleString('pt-BR', { maximumFractionDigits: 1 })

export const rotuloDistancia = (q: number) => `${q} ${q === 1 ? 'quadro' : 'quadros'} · ${metros(q)} m`

/** Raio de uma área em metros, arredondado ao quadro. */
export const rotuloRaio = (r: number) => `raio ${metros(Math.round(r / CELULA))} m`

/** Caminho SVG de um traço a partir da lista plana [x0, y0, x1, y1, …]. */
export function caminho(pts: number[]): string {
  if (pts.length < 2) return ''
  let d = `M${pts[0]} ${pts[1]}`
  for (let i = 2; i < pts.length; i += 2) d += ` L${pts[i]} ${pts[i + 1]}`
  if (pts.length === 2) d += ` L${pts[0] + 0.01} ${pts[1]}`
  return d
}
