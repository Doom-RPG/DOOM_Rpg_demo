import type { CSSProperties } from 'react'

type Classe = string | false | null | undefined | Record<string, unknown> | Classe[]

/** `:class` do Vue: texto, lista ou objeto { classe: condição } viram uma string de classes. */
export function cx(...partes: Classe[]): string | undefined {
  const out: string[] = []
  const add = (c: Classe) => {
    if (!c) return
    if (typeof c === 'string') out.push(c)
    else if (Array.isArray(c)) c.forEach(add)
    else for (const [k, v] of Object.entries(c)) if (v) out.push(k)
  }
  partes.forEach(add)
  return out.join(' ').trim() || undefined
}

type Estilo = string | null | undefined | false | Record<string, unknown> | Estilo[]

const camel = (k: string) => (k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, l: string) => l.toUpperCase()))

/** `:style` do Vue: objeto (chaves kebab ou camel), texto "a: b; c: d" ou lista viram um objeto de estilo do React. */
export function sx(...partes: Estilo[]): CSSProperties {
  const out: Record<string, unknown> = {}
  const add = (s: Estilo) => {
    if (!s) return
    if (Array.isArray(s)) return s.forEach(add)
    if (typeof s === 'string') {
      for (const decl of s.split(';')) {
        const i = decl.indexOf(':')
        if (i > 0) out[camel(decl.slice(0, i).trim())] = decl.slice(i + 1).trim()
      }
      return
    }
    for (const [k, v] of Object.entries(s)) if (v != null && v !== '') out[camel(k)] = v
  }
  partes.forEach(add)
  return out as CSSProperties
}

/** `v-for` do Vue sobre objeto (valor, chave, índice), lista (item, índice) ou número (1..n). */
export function vf<R>(fonte: unknown, fn: (v: any, k: any, i: number) => R): R[] {
  if (typeof fonte === 'number') return Array.from({ length: fonte }, (_, i) => fn(i + 1, i, i))
  if (Array.isArray(fonte)) return fonte.map((v, i) => fn(v, i, i))
  if (fonte && typeof fonte === 'object') return Object.entries(fonte).map(([k, v], i) => fn(v, k, i))
  return []
}

/**
 * Evento DOM nativo por ref. O `@change` do Vue num campo de texto só dispara ao confirmar (blur ou Enter),
 * diferente do `onChange` do React, que dispara a cada tecla.
 */
export function nativo<E extends HTMLElement = HTMLInputElement>(evento: string, fn: (ev: Event & { target: E; currentTarget: E }) => void) {
  return (el: E | null) => {
    if (!el) return
    const h = (e: Event) => fn(e as Event & { target: E; currentTarget: E })
    el.addEventListener(evento, h)
    return () => el.removeEventListener(evento, h)
  }
}
