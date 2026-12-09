/**
 * Monta o app como o Next monta: Shell + a página de src/app que casa com o caminho.
 * A tabela de rotas sai do próprio sistema de arquivos (import.meta.glob), e os redirects do next.config.ts.
 * Precisa do dublê de navegação (./navegacao) ativo via vi.mock no arquivo de teste.
 */
import type { ComponentType } from 'react'
import { act, render } from '@testing-library/react'
import { useSnapshot } from 'valtio'
import Shell from '@/components/Shell'
import config from '../../next.config'
import { DOMWrapper, flushPromises } from './dom'
import { nav, roteador } from './navegacao'

const paginas = import.meta.glob<{ default: ComponentType }>('../../src/app/**/page.tsx', { eager: true })
const NaoEncontrada = Object.values(import.meta.glob<{ default: ComponentType }>('../../src/app/not-found.tsx', { eager: true }))[0]?.default

interface Rota {
  partes: string[]
  Pagina: ComponentType
}
const ROTAS: Rota[] = Object.entries(paginas)
  .map(([arquivo, mod]) => {
    const rel = arquivo.replace(/^.*\/src\/app/, '').replace(/\/page\.tsx$/, '')
    const partes = rel.split('/').filter((p) => p && !/^\(.*\)$/.test(p))
    return { partes, Pagina: mod.default }
  })
  // rotas estáticas antes das dinâmicas
  .sort((a, b) => a.partes.filter((p) => p.startsWith('[')).length - b.partes.filter((p) => p.startsWith('[')).length)

export function casar(caminho: string): { Pagina: ComponentType; params: Record<string, string> } | null {
  const pedacos = caminho.split('/').filter(Boolean).map(decodeURIComponent)
  for (const r of ROTAS) {
    if (r.partes.length !== pedacos.length) continue
    const params: Record<string, string> = {}
    const ok = r.partes.every((p, i) => {
      const m = /^\[(.+)\]$/.exec(p)
      if (m) return (params[m[1]] = pedacos[i]), true
      return p === pedacos[i]
    })
    if (ok) return { Pagina: r.Pagina, params }
  }
  return null
}

let redirects: { source: string; destination: string }[] = []

function Rota() {
  const { caminho } = useSnapshot(nav)
  const achou = casar(caminho)
  const Pagina = achou?.Pagina ?? NaoEncontrada ?? (() => null)
  return <Pagina />
}

/** Resolve redirects e params do caminho atual (o Next faz isso antes de renderizar). */
function resolver() {
  const r = redirects.find((x) => x.source === nav.caminho)
  if (r) {
    nav.caminho = r.destination
    nav.historico[nav.historico.length - 1] = r.destination
  }
  nav.params = casar(nav.caminho)?.params ?? {}
}

let parar: (() => void) | null = null

/** A tela montada: DOMWrapper na raiz do app, mais unmount (como o VueWrapper). */
export class Tela extends DOMWrapper<HTMLElement> {
  constructor(contêiner: HTMLElement, readonly unmount: () => void) {
    super(() => contêiner.firstElementChild as HTMLElement | null)
  }
}

/** Compatível com o `router` do vue-router usado nos testes antigos: push e currentRoute.value.path. */
export const router = {
  push: async (destino: string) => {
    await act(async () => roteador.push(destino))
    await flushPromises()
  },
  currentRoute: {
    get value() {
      return { path: nav.caminho, fullPath: nav.caminho + (nav.busca ? '?' + nav.busca : '') }
    },
  },
}

export async function abrir(caminho: string): Promise<Tela> {
  redirects = (await config.redirects?.()) ?? []
  const [c, b = ''] = caminho.split('?')
  nav.caminho = c
  nav.busca = b
  nav.historico = [caminho]
  resolver()
  const { subscribe } = await import('valtio')
  parar?.()
  parar = subscribe(
    nav,
    () => {
      const r = redirects.find((x) => x.source === nav.caminho)
      const params = casar(nav.caminho)?.params ?? {}
      if (r || JSON.stringify(params) !== JSON.stringify(nav.params)) resolver()
    },
    true,
  )
  let montado!: ReturnType<typeof render>
  await act(async () => {
    montado = render(
      <Shell>
        <Rota />
      </Shell>,
    )
  })
  await flushPromises()
  return new Tela(montado.container, () => montado.unmount())
}
