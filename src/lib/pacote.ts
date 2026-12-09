import { inimigoVazio } from '@/rules/motor'
import type { Inimigo } from '@/rules/bestiario'
import { store, type Aliado, type AtoLivro, type Campanha, type Capitulo, type NotaCena } from '@/store'
import { dataUrlParaMidia, midiaParaDataUrl } from './midia'

/**
 * Sincronização sem servidor: o Mestre exporta um arquivo JSON da campanha e envia aos jogadores, que importam.
 * O pacote dos jogadores leva só o que foi publicado e revelado; fichas de ameaça e notas do Mestre ficam de fora.
 * O backup do Mestre leva tudo (para trocar de aparelho).
 */
export const FORMATO = 'portal-argent/campanha'

export interface EntradaPublica {
  id: string
  nome: string
  faccao: Inimigo['faccao']
  tipo: string
  tamanho: string
  img: string | null
  modelo: string | null
  revelado: Inimigo['revelado']
  lore?: string
  taticas?: string
  pontoFraco?: Inimigo['pontoFraco']
}
export interface PacoteCampanha {
  formato: typeof FORMATO
  versao: 1
  exportadoEm: string
  paraJogadores: boolean
  campanha: Campanha
  livro: { atos: AtoLivro[]; capitulos: Capitulo[]; notas: NotaCena[] }
  codex: EntradaPublica[]
  aliados: Aliado[]
  modelos: Record<string, string>
  /** só no backup do Mestre */
  bestiario?: Inimigo[]
  midia: Record<string, { nome: string; dados: string }>
}

const copia = <T>(x: T): T => JSON.parse(JSON.stringify(x))

export async function exportarCampanha({ paraJogadores }: { paraJogadores: boolean }): Promise<PacoteCampanha> {
  const campanha = copia(store.campanha)
  if (paraJogadores && !campanha.marcos.visivel) campanha.marcos = { registro: [], historico: [], visivel: false }
  const capitulos = copia(store.livro.capitulos.filter((c) => !paraJogadores || c.publicado))
  if (paraJogadores) for (const c of capitulos) c.objetivos = c.objetivos.filter((o) => o.revelado)
  const atos = copia(store.livro.atos.filter((a) => !paraJogadores || capitulos.some((c) => c.atoId === a.id)))
  const codex: EntradaPublica[] = store.bestiario.filter((i) => !paraJogadores || i.revelado.ficha).map((i) => ({
    id: i.id, nome: i.nome, faccao: i.faccao, tipo: i.tipo, tamanho: i.tamanho, img: i.img, modelo: i.modelo, revelado: { ...i.revelado },
    ...(!paraJogadores || i.revelado.lore ? { lore: i.lore } : {}),
    ...(!paraJogadores || i.revelado.taticas ? { taticas: i.taticas } : {}),
    ...(!paraJogadores || i.revelado.pontoFraco ? { pontoFraco: { ...i.pontoFraco } } : {}),
  }))
  const aliados = copia(store.aliados.filter((a) => !paraJogadores || a.revelado))
  const ids = new Set<string>([
    ...capitulos.flatMap((c) => [c.capa, ...[...c.texto.matchAll(/\[\[img:([^|\]]+)/g)].map((m) => m[1])]),
    ...codex.flatMap((e) => [e.img, e.modelo]),
    ...aliados.flatMap((a) => [a.img, a.modelo]),
    ...Object.values(store.modelos),
  ].filter((x): x is string => !!x))
  const midia: PacoteCampanha['midia'] = {}
  for (const id of ids) {
    const m = await midiaParaDataUrl(id).catch(() => null)
    if (m) midia[id] = m
  }
  return {
    formato: FORMATO, versao: 1, exportadoEm: new Date().toISOString(), paraJogadores,
    campanha, livro: { atos, capitulos, notas: paraJogadores ? [] : copia(store.livro.notas) },
    codex, aliados, modelos: copia(store.modelos), midia,
    ...(paraJogadores ? {} : { bestiario: copia(store.bestiario) }),
  }
}

/** Importa um pacote do Mestre. As fichas dos combatentes deste aparelho nunca são tocadas. */
export async function importarCampanha(bruto: unknown) {
  const p = bruto as Partial<PacoteCampanha> | null
  if (!p || p.formato !== FORMATO || !p.campanha || !p.livro) throw new Error('Este arquivo não é um arquivo de campanha do Portal Argent.')
  for (const [id, m] of Object.entries(p.midia ?? {})) await dataUrlParaMidia(id, m.nome, m.dados).catch(() => undefined)
  store.campanha = { ...store.campanha, ...p.campanha }
  store.livro = { atos: p.livro.atos ?? [], capitulos: p.livro.capitulos ?? [], notas: p.livro.notas ?? [], lidos: store.livro.lidos }
  if (p.bestiario) store.bestiario = p.bestiario
  else {
    const vindos = new Map((p.codex ?? []).map((e) => [e.id, e]))
    for (const i of store.bestiario) {
      const e = vindos.get(i.id)
      i.revelado = e ? { ...e.revelado } : { ficha: false, lore: false, taticas: false, pontoFraco: false }
      if (e) Object.assign(i, { img: e.img, modelo: e.modelo, lore: e.lore ?? '', taticas: e.taticas ?? '', ...(e.pontoFraco ? { pontoFraco: e.pontoFraco } : {}) })
      vindos.delete(i.id)
    }
    for (const e of vindos.values()) {
      store.bestiario.push({ ...inimigoVazio(), id: e.id, nome: e.nome, faccao: e.faccao, tipo: e.tipo, tamanho: e.tamanho as Inimigo['tamanho'], img: e.img, modelo: e.modelo, revelado: e.revelado, lore: e.lore ?? '', taticas: e.taticas ?? '', ...(e.pontoFraco ? { pontoFraco: e.pontoFraco } : {}) })
    }
  }
  store.aliados = p.aliados ?? []
  store.modelos = p.modelos ?? {}
  return { capitulos: store.livro.capitulos.length, codex: (p.codex ?? []).length, midia: Object.keys(p.midia ?? {}).length }
}

/** Baixa o pacote como arquivo .json. */
export function baixarJson(nome: string, dados: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(dados)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
