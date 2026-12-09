import { COLOSSOS, RACA } from '@/rules/dados'
import { rotulo } from '@/rules/motor'
import type { Inimigo } from '@/rules/bestiario'
import { store } from '@/store'

/**
 * Codex: o que o jogador sabe do mundo. As contagens saem dos dados (revelados / total).
 * Fichas de números nunca entram aqui: o Codex só carrega nome, imagem, modelo e o texto que o Mestre revelou.
 */
export type CategoriaCodex = 'demonios' | 'maykr' | 'uac' | 'colossos' | 'aliados' | 'grupo'
export const CATEGORIAS: { id: CategoriaCodex; nome: string }[] = [
  { id: 'demonios', nome: 'Demônios' },
  { id: 'maykr', nome: 'Maykr' },
  { id: 'uac', nome: 'UAC' },
  { id: 'colossos', nome: 'Colossos' },
  { id: 'aliados', nome: 'Aliados' },
  { id: 'grupo', nome: 'Combatentes do grupo' },
]
/** Modelos 3D enviados pelo Mestre: até 25 MB cada. */
export const LIMITE_MODELO = 25 * 1024 * 1024

export interface EntradaCodex {
  id: string
  categoria: CategoriaCodex
  nome: string
  epiteto: string
  /** caminho em public/ (img) ou id de mídia no IndexedDB (imgMidia) */
  img: string | null
  imgMidia: string | null
  modelo: string | null
  /** o jogador ainda não pode abrir este arquivo */
  bloqueado: boolean
  lore: string[] | null
  taticas: string[] | null
  pontoFraco: { alvo: string; armaIdeal: string; efeito: string } | null
  pontos: { nome: string; x: string; y: string; cor: string; texto: string }[]
  /** só para o Mestre: o que já foi revelado (ameaças) */
  revelado?: Inimigo['revelado']
}

const FACCAO: Partial<Record<CategoriaCodex, Inimigo['faccao']>> = { demonios: 'Infernal', maykr: 'Maykr', uac: 'UAC' }
const paragrafos = (t: string) => t.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)

function deAmeaca(i: Inimigo, cat: CategoriaCodex, papel: 'jogador' | 'mestre'): EntradaCodex {
  const ve = papel === 'mestre' || i.revelado.ficha
  return {
    id: i.id, categoria: cat, nome: ve ? i.nome : 'Arquivo corrompido', epiteto: ve ? `${i.tipo} · ${i.tamanho}` : '',
    img: null, imgMidia: ve ? i.img : null, modelo: ve ? i.modelo : null, bloqueado: !ve,
    lore: ve && (papel === 'mestre' || i.revelado.lore) ? paragrafos(i.lore) : null,
    taticas: ve && (papel === 'mestre' || i.revelado.taticas) ? paragrafos(i.taticas) : null,
    pontoFraco: ve && (papel === 'mestre' || i.revelado.pontoFraco) && i.pontoFraco.alvo ? { ...i.pontoFraco } : null,
    pontos: [],
    ...(papel === 'mestre' ? { revelado: i.revelado } : {}),
  }
}

export function entradasCodex(cat: CategoriaCodex, papel: 'jogador' | 'mestre'): EntradaCodex[] {
  if (FACCAO[cat]) return store.bestiario.filter((i) => i.faccao === FACCAO[cat]).map((i) => deAmeaca(i, cat, papel))
  if (cat === 'colossos') {
    return COLOSSOS.map((c) => ({
      id: c.id, categoria: cat, nome: c.nome, epiteto: c.epiteto, img: c.img, imgMidia: null, modelo: store.modelos[c.id] ?? null,
      bloqueado: false, lore: [...c.lore], taticas: [...c.taticas], pontoFraco: null, pontos: c.pontos,
    }))
  }
  if (cat === 'aliados') {
    return store.aliados.filter((a) => papel === 'mestre' || a.revelado).map((a) => ({
      id: a.id, categoria: cat, nome: a.nome, epiteto: a.epiteto, img: null, imgMidia: a.img, modelo: a.modelo, bloqueado: false,
      lore: paragrafos(a.lore), taticas: null, pontoFraco: null, pontos: [],
    }))
  }
  return store.combatentes.filter((p) => p.raca).map((p) => ({
    id: p.id, categoria: cat, nome: p.nome || 'Sem nome', epiteto: rotulo(p), img: p.foto ?? RACA[p.raca!].imgArte, imgMidia: null,
    modelo: store.modelos[p.id] ?? null, bloqueado: false,
    lore: [p.historia.onde, p.historia.perdeu, p.historia.jurou].filter(Boolean), taticas: null, pontoFraco: null, pontos: [],
  }))
}

export function contagemCodex(papel: 'jogador' | 'mestre'): Record<CategoriaCodex, { revelados: number; total: number }> {
  const out = {} as Record<CategoriaCodex, { revelados: number; total: number }>
  for (const { id } of CATEGORIAS) {
    if (FACCAO[id]) {
      const lista = store.bestiario.filter((i) => i.faccao === FACCAO[id])
      out[id] = { revelados: lista.filter((i) => i.revelado.ficha).length, total: lista.length }
    } else if (id === 'aliados') out[id] = { revelados: store.aliados.filter((a) => a.revelado).length, total: store.aliados.length }
    else {
      const n = entradasCodex(id, papel).length
      out[id] = { revelados: n, total: n }
    }
  }
  return out
}
