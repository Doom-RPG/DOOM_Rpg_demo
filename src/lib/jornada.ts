import { ANTECEDENTE, CLASSE, PERICIA, RACA, type ClasseId, type RacaId } from '@/rules/dados'
import { conjuraNoNivel, novoPersonagem, periciasFixasRaca, type Personagem } from '@/rules/motor'
import { store, avisar } from '@/store'

/**
 * Garante um rascunho. Todo combatente novo começa no 1º nível; quem entra com o grupo mais alto
 * alcança o grupo pelo Interlúdio (mesmos Cristais do pacote de entrada, R-9.6).
 */
export function rascunhoAtual(): Personagem {
  if (!store.rascunho) store.rascunho = novoPersonagem('', 1, store.campanha.metodo)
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
  // perícias de classe que a nova raça já dá saem da lista (ficariam repetidas)
  const daRaca = new Set(periciasFixasRaca(p))
  const repetidas = p.pericias.classe.filter((s) => daRaca.has(s))
  if (repetidas.length) {
    p.pericias.classe = p.pericias.classe.filter((s) => !daRaca.has(s))
    desfeito.push(`perícia de classe repetida (${repetidas.map((s) => PERICIA[s].nome).join(', ')})`)
  }
  p.honra = RACA[id].honra
  if (desfeito.length) avisar(`Raça trocada. Desfeito: ${desfeito.join(', ')}.`)
}

/** Troca o antecedente: limpa a troca anterior e tira das escolhas o que ficou repetido. */
export function aplicarAntecedente(p: Personagem, id: string) {
  if (p.antecedente === id) return
  p.antecedente = id
  p.pericias.trocas = []
  const novas = new Set(ANTECEDENTE[id].pericias)
  const tirar = [...p.pericias.classe.filter((s) => novas.has(s)), ...p.pericias.raca.filter((s) => novas.has(s))]
  if (tirar.length) {
    p.pericias.classe = p.pericias.classe.filter((s) => !novas.has(s))
    p.pericias.raca = p.pericias.raca.filter((s) => !novas.has(s))
    avisar(`O antecedente já dá ${tirar.map((s) => PERICIA[s].nome).join(' e ')}: escolha outra no passo Perícias.`)
  }
}

export function aplicarClasse(p: Personagem, id: ClasseId) {
  if (p.classe === id) return
  const tinha = !!p.classe
  p.classe = id
  p.subclasse = null
  p.estilo = null
  p.pericias.classe = []
  p.especializacoes = []
  p.armasExtras = []
  p.ivh = []
  p.protocolos = []
  if (tinha) avisar('Classe trocada. Desfeito: perícias, protocolos e arsenal da classe anterior.')
}

export interface Passo {
  id: 'raca' | 'origem' | 'classe' | 'atributos' | 'antecedente' | 'pericias' | 'arsenal' | 'protocolos' | 'juramento'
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
  { id: 'arsenal', nome: 'Arsenal', curto: 'Arsenal' },
  { id: 'protocolos', nome: 'Protocolos', curto: 'Protoc.' },
  { id: 'juramento', nome: 'Juramento', curto: 'Juram.' },
]

/** Ordem fixa: Protocolos some quando a classe não conjura no 1º nível. Não há Treino: todos começam no 1º. */
export function passosDe(p: Personagem): { passos: Passo[]; nota: string } {
  const conjura = !!p.classe && conjuraNoNivel(p)
  const passos = TODOS.filter((s) => (s.id === 'protocolos' ? conjura : true))
  const nota = p.classe && !conjura ? `Protocolos saiu da barra: ${CLASSE[p.classe].nome} não conjura${CLASSE[p.classe].conj ? ' neste nível ou arquétipo' : ''}.` : ''
  return { passos, nota }
}
