import { reactive, watch } from 'vue'
import { derivar, novoPersonagem, selar, type Metodo, type Personagem } from '@/rules/motor'

/**
 * Estado do Portal (fase 1 do briefing: tudo guardado no próprio navegador).
 * Só dados-base são gravados; os derivados saem do motor de regras.
 */
export interface Campanha {
  ato: string
  capitulo: number
  titulo: string
  resumo: string
  nivelGrupo: number
  /** níveis liberados no Interlúdio em aberto (0, 1 ou 2) */
  interludio: number
  metodo: Metodo
  proximaSessao: string
  proximaSessaoLonga: string
  desdeAUltima: string
  aviso: string
  aoVivo: boolean
}
interface Estado {
  v: number
  papel: 'jogador' | 'mestre'
  som: boolean
  campanha: Campanha
  combatentes: Personagem[]
  rascunho: Personagem | null
  /** raça aberta a partir do passo 1 da Jornada */
  vindoDaJornada: boolean
}

const CHAVE = 'portal-argent/v1'

function rheaVance(): Personagem {
  // Caso de teste C-1 do Manual, já no nível do grupo (3º)
  let p = novoPersonagem('Rhea Vance', 3, 'padrao')
  p.id = 'rhea-vance'
  p.tratamento = 1
  p.raca = 'humano'
  p.classe = 'fuzileiro'
  p.subclasse = 'Veterano'
  p.antecedente = 'fuzileiro_bg'
  p.estilo = 'defesa'
  p.atributosBase = { FOR: 14, DES: 15, CON: 13, INT: 10, SAB: 12, CAR: 8 }
  p.pericias = { raca: ['percepcao'], classe: ['atletismo', 'intimidacao'], trocas: ['sobrevivencia', 'intuicao'] }
  p.historia = { onde: 'No hangar 4 da estação de Phobos, de serviço.', perdeu: 'Perdi minha irmã em Phobos.', jurou: 'Ninguém fica para trás.' }
  p = selar(p)
  p.status = 'aprovado'
  p.honra = 2
  p.estado.pv = 18
  p.estado.pep = 3
  p.estado.municao = { cartuchos: 9, balas: 32 }
  p.historico = [
    { quando: 'S12', texto: 'Honra +2 · Respeitada' },
    { quando: 'S09', texto: 'Subiu ao nível 3 na Base Tycho' },
    { quando: 'S01', texto: 'Registrada · kit do Fuzileiro' },
  ]
  return p
}

function inicial(): Estado {
  return {
    v: 1,
    papel: 'jogador',
    som: false,
    campanha: {
      ato: 'II',
      capitulo: 5,
      titulo: 'A Fornalha de Kadingir',
      resumo: 'O portal se abriu sobre a refinaria. Do outro lado, o calor tem voz.',
      nivelGrupo: 3,
      interludio: 2,
      metodo: 'padrao',
      proximaSessao: 'SÁB 14/11 · 19:30',
      proximaSessaoLonga: 'Sessão 13 · sábado, 14 de novembro, 19:30',
      desdeAUltima: 'O grupo cruzou o portal de Kadingir. A honra de Rhea subiu para Respeitada.',
      aviso: 'Tragam a ficha atualizada. Quem chegar sem munição, volta para o Rancho.',
      aoVivo: true,
    },
    combatentes: [rheaVance()],
    rascunho: null,
    vindoDaJornada: false,
  }
}

function carregar(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (bruto) {
      const salvo = JSON.parse(bruto) as Estado
      if (salvo?.v === 1) return { ...inicial(), ...salvo, campanha: { ...inicial().campanha, ...salvo.campanha } }
    }
  } catch {
    /* armazenamento indisponível: segue em memória */
  }
  return inicial()
}

export const store = reactive<Estado>(carregar())

watch(
  store,
  (s) => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(s))
    } catch {
      /* cota cheia (fotos grandes): mantém em memória */
    }
  },
  { deep: true },
)

export const combatente = (id: string) => store.combatentes.find((c) => c.id === id) ?? null

export function salvarCombatente(p: Personagem) {
  p.atualizadoEm = new Date().toISOString()
  const i = store.combatentes.findIndex((c) => c.id === p.id)
  if (i >= 0) store.combatentes[i] = p
  else store.combatentes.push(p)
}

export function removerCombatente(id: string) {
  store.combatentes = store.combatentes.filter((c) => c.id !== id)
}

/** Nível que o Interlúdio em aberto permite alcançar. */
export const nivelAlvo = () => Math.min(20, store.campanha.nivelGrupo + store.campanha.interludio)
export const niveisPendentes = (p: Personagem) => (p.status === 'rascunho' ? 0 : Math.max(0, nivelAlvo() - p.nivel))

export function resetar() {
  Object.assign(store, inicial())
}

export const resumoCombatente = (p: Personagem) => derivar(p)

// ───────────────────────────── avisos (toasts)
export const avisos = reactive<{ id: number; texto: string; erro: boolean }[]>([])
let seq = 0
export function avisar(texto: string, erro = false) {
  const id = ++seq
  avisos.push({ id, texto, erro })
  setTimeout(() => {
    const i = avisos.findIndex((a) => a.id === id)
    if (i >= 0) avisos.splice(i, 1)
  }, 4200)
}
