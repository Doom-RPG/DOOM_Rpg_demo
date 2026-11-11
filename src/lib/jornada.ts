import { CLASSE, RACA, type ClasseId, type RacaId } from '@/rules/dados'
import { conjuraNoNivel, novoPersonagem, type Personagem } from '@/rules/motor'
import { store, avisar } from '@/store'

/** Garante um rascunho (explorar pode começar a Jornada sem passar pelo Dossiê). */
export function rascunhoAtual(): Personagem {
  if (!store.rascunho) store.rascunho = novoPersonagem('', store.campanha.nivelGrupo, store.campanha.metodo)
  return store.rascunho
}

/** Voltar é sempre seguro: trocar a raça refaz o que depende dela e avisa o que foi desfeito. */
export function aplicarRaca(p: Personagem, id: RacaId) {
  if (p.raca === id) return
  const desfeito: string[] = []
  if (p.raca) {
    if (p.pericias.raca.length || p.pericias.trocas.length) desfeito.push('perícias da raça e trocas')
    if (p.racaOpcoes.linhagem || p.racaOpcoes.baseCiborgue || p.racaOpcoes.reliquia || p.racaOpcoes.versatil) desfeito.push('escolhas da raça')
  }
  p.raca = id
  p.racaOpcoes = { versatil: null, talento: '', linhagem: null, baseCiborgue: null, atributoCiborgue: null, reliquia: null, reservatorio: null }
  p.pericias.raca = []
  p.pericias.trocas = []
  p.honra = RACA[id].honra
  if (desfeito.length) avisar(`Raça trocada. Desfeito: ${desfeito.join(', ')}.`)
}

export function aplicarClasse(p: Personagem, id: ClasseId) {
  if (p.classe === id) return
  const tinha = !!p.classe
  p.classe = id
  p.subclasse = null
  p.estilo = null
  p.pericias.classe = []
  p.pericias.trocas = []
  p.especializacoes = []
  p.armasExtras = []
  p.ivh = []
  p.protocolos = ''
  if (tinha) avisar('Classe trocada. Desfeito: perícias, treino e arsenal da classe anterior.')
}

export interface Passo {
  id: 'raca' | 'origem' | 'classe' | 'atributos' | 'antecedente' | 'pericias' | 'treino' | 'arsenal' | 'protocolos' | 'juramento'
  nome: string
  curto: string
}
const TODOS: Passo[] = [
  { id: 'raca', nome: 'Raça', curto: 'Raça' },
  { id: 'origem', nome: 'Origem', curto: 'Origem' },
  { id: 'classe', nome: 'Classe', curto: 'Classe' },
  { id: 'atributos', nome: 'Atributos', curto: 'Atrib.' },
  { id: 'antecedente', nome: 'Antecedente', curto: 'Anteced.' },
  { id: 'pericias', nome: 'Perícias', curto: 'Perícias' },
  { id: 'treino', nome: 'Treino', curto: 'Treino' },
  { id: 'arsenal', nome: 'Arsenal', curto: 'Arsenal' },
  { id: 'protocolos', nome: 'Protocolos', curto: 'Protoc.' },
  { id: 'juramento', nome: 'Juramento', curto: 'Juram.' },
]

/** Ordem fixa e adaptável: Treino e Protocolos somem quando não se aplicam. */
export function passosDe(p: Personagem): { passos: Passo[]; nota: string } {
  const treino = p.nivel > 1
  const conjura = !!p.classe && conjuraNoNivel(p)
  const passos = TODOS.filter((s) => (s.id === 'treino' ? treino : s.id === 'protocolos' ? conjura : true))
  const notas: string[] = []
  if (p.classe && !conjura) notas.push(`Protocolos saiu da barra: ${CLASSE[p.classe].nome} não conjura${CLASSE[p.classe].conj ? ' neste nível ou arquétipo' : ''}.`)
  notas.push(treino ? `Treino entra porque o nível de entrada é ${p.nivel}.` : 'Treino saiu da barra: o nível de entrada é 1.')
  return { passos, nota: notas.join(' ') }
}
