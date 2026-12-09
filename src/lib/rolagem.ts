/**
 * Rolador de dados da ficha viva: expressões como "2d6+3", "d20", "1d8 + 1d6 - 2" e "1d100".
 * Vantagem e desvantagem valem quando a expressão tem um único d20.
 */
export interface Termo {
  n: number
  f: number
  sinal: 1 | -1
}
export type Modo = 'normal' | 'vantagem' | 'desvantagem'
export interface ResultadoRolagem {
  expr: string
  rotulo: string
  modo: Modo
  grupos: (Termo & { dados: number[]; descartados: number[] })[]
  mod: number
  total: number
  formula: string
  quando: string
}

const MAX_DADOS = 100
const MAX_FACES = 1000

export function interpretarExpressao(expr: string): { termos: Termo[]; mod: number } | null {
  const limpo = expr.replace(/\s+/g, '').toLowerCase()
  if (!limpo || !/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(limpo)) return null
  const termos: Termo[] = []
  let mod = 0
  for (const m of limpo.matchAll(/([+-]?)(\d*d\d+|\d+)/g)) {
    const sinal = m[1] === '-' ? -1 : 1
    const corpo = m[2]
    if (corpo.includes('d')) {
      const [a, b] = corpo.split('d')
      const n = a === '' ? 1 : Number(a)
      const f = Number(b)
      if (n < 1 || n > MAX_DADOS || f < 2 || f > MAX_FACES) return null
      termos.push({ n, f, sinal })
    } else mod += sinal * Number(corpo)
  }
  return { termos, mod }
}

const dado = (f: number) => 1 + Math.floor(Math.random() * f)
const sg = (n: number) => (n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`)

export function rolarExpressao(expr: string, modo: Modo = 'normal', rotulo = ''): ResultadoRolagem | null {
  const e = interpretarExpressao(expr)
  if (!e) return null
  const d20Unico = e.termos.length === 1 && e.termos[0].n === 1 && e.termos[0].f === 20
  const usaModo = modo !== 'normal' && d20Unico ? modo : 'normal'
  const grupos = e.termos.map((t) => {
    if (usaModo !== 'normal') {
      const a = dado(20)
      const b = dado(20)
      const fica = usaModo === 'vantagem' ? Math.max(a, b) : Math.min(a, b)
      return { ...t, dados: [fica], descartados: [fica === a ? b : a] }
    }
    return { ...t, dados: Array.from({ length: t.n }, () => dado(t.f)), descartados: [] as number[] }
  })
  const total = grupos.reduce((s, g) => s + g.sinal * g.dados.reduce((x, v) => x + v, 0), 0) + e.mod
  const normal = expr.replace(/\s+/g, '').toLowerCase()
  let formula = `${normal}${usaModo !== 'normal' ? ` (${usaModo})` : ''}: `
  formula += grupos.map((g, i) => `${i === 0 ? (g.sinal < 0 ? '− ' : '') : g.sinal < 0 ? '− ' : '+ '}[${g.dados.join(', ')}]${g.descartados.length ? ` (descartado ${g.descartados.join(', ')})` : ''}`).join(' ')
  if (e.mod) formula += `${grupos.length ? ' ' : ''}${sg(e.mod)}`
  formula += ` = ${total}`
  return { expr: normal, rotulo, modo: usaModo, grupos, mod: e.mod, total, formula, quando: new Date().toISOString() }
}

/** Monta "NdF±M" a partir de quantidade, faces e modificador. */
export const montarExpressao = (n: number, f: number, mod: number) => `${n}d${f}${mod ? (mod > 0 ? '+' : '-') + Math.abs(mod) : ''}`
