import { interpretarExpressao, type ResultadoRolagem } from '@/lib/rolagem'

/**
 * Área Jogar (fase de frontend): hub das campanhas do usuário e chat da mesa VTT.
 * Sem backend ainda: as campanhas são de exemplo e o chat vive só na tela aberta.
 */

export type PapelMesa = 'mestre' | 'jogador'
export type StatusMesa = 'ao_vivo' | 'agendada' | 'pausada' | 'preparando'

export interface CampanhaMesa {
  id: string
  nome: string
  sistema: string
  resumo: string
  papel: PapelMesa
  mestre: string
  vagas: string
  sessao: string
  status: StatusMesa
  /** tom da capa (cor do brilho) */
  tom: string
}

export const STATUS_MESA: Record<StatusMesa, { rotulo: string; cor: string }> = {
  ao_vivo: { rotulo: 'Ao vivo', cor: 'var(--alerta)' },
  agendada: { rotulo: 'Próxima sessão', cor: 'var(--ouro)' },
  pausada: { rotulo: 'Pausada', cor: 'var(--fumaca)' },
  preparando: { rotulo: 'Preparando', cor: 'var(--urdak)' },
}

export const CAMPANHAS_EXEMPLO: CampanhaMesa[] = [
  { id: 'fobos-em-chamas', nome: 'Fobos em Chamas', sistema: 'Protocolo Argent · Nv 7', resumo: 'O esquadrão segura a base UAC enquanto o portal pulsa.', papel: 'mestre', mestre: 'Você', vagas: '4/5', sessao: 'Sessão 12', status: 'ao_vivo', tom: '#3A0E0B' },
  { id: 'marte-setor-9', nome: 'Marte, Setor 9', sistema: 'Protocolo Argent · Nv 4', resumo: 'Investigação nos laboratórios Lázaro, com poucos cartuchos.', papel: 'jogador', mestre: 'Rafa', vagas: '5/6', sessao: 'Sex 20h', status: 'agendada', tom: '#3A1F0A' },
  { id: 'portoes-de-urdak', nome: 'Os Portões de Urdak', sistema: 'Protocolo Argent · Nv 10', resumo: 'Expedição ao reino dos Maykr atrás do sentinela perdido.', papel: 'jogador', mestre: 'Bia', vagas: '3/4', sessao: 'Sessão 27', status: 'pausada', tom: '#0E2430' },
  { id: 'kadingir', nome: 'One-shot: Kadingir', sistema: 'Protocolo Argent · Nv 1', resumo: 'Aventura curta para recrutas novos testarem a ficha.', papel: 'mestre', mestre: 'Você', vagas: '0/4', sessao: 'Rascunho', status: 'preparando', tom: '#1B2318' },
]

export type FiltroMesa = 'todas' | 'jogador' | 'mestre'
export const FILTROS_MESA: { id: FiltroMesa; rotulo: string }[] = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'jogador', rotulo: 'Como combatente' },
  { id: 'mestre', rotulo: 'Como Mestre' },
]

export const filtrarCampanhas = (lista: CampanhaMesa[], filtro: FiltroMesa) => (filtro === 'todas' ? lista : lista.filter((c) => c.papel === filtro))

export function contarPorFiltro(lista: CampanhaMesa[]): Record<FiltroMesa, number> {
  const mestre = lista.filter((c) => c.papel === 'mestre').length
  return { todas: lista.length, mestre, jogador: lista.length - mestre }
}

export const campanhaPorId = (id: string) => CAMPANHAS_EXEMPLO.find((c) => c.id === id)

/* ---------- chat da mesa ---------- */

export type Comando =
  | { tipo: 'texto'; texto: string }
  | { tipo: 'rolagem'; expr: string; oculta: boolean }
  | { tipo: 'sussurro'; para: string; texto: string }
  | { tipo: 'erro'; texto: string }

/** Lê o que foi digitado no chat: texto comum, /r /roll, /gr /gmroll (só o Mestre vê) e /w nome mensagem. */
export function interpretarComando(entrada: string): Comando | null {
  const t = entrada.trim()
  if (!t) return null
  if (!t.startsWith('/')) return { tipo: 'texto', texto: t }
  const [, cmd = '', resto = ''] = /^\/(\S+)\s*([\s\S]*)$/.exec(t) ?? []
  const c = cmd.toLowerCase()
  if (['r', 'roll', 'gr', 'gmroll'].includes(c)) {
    const expr = resto.replace(/\s+/g, '').toLowerCase()
    if (!expr || !interpretarExpressao(expr)) return { tipo: 'erro', texto: `Não entendi a rolagem "${resto.trim()}". Exemplo: /r 1d20+5` }
    return { tipo: 'rolagem', expr, oculta: c === 'gr' || c === 'gmroll' }
  }
  if (c === 'w') {
    const m = /^(\S+)\s+([\s\S]+)$/.exec(resto.trim())
    if (!m) return { tipo: 'erro', texto: 'Não entendi o sussurro. Exemplo: /w mestre mensagem' }
    return { tipo: 'sussurro', para: m[1], texto: m[2].trim() }
  }
  return { tipo: 'erro', texto: `Não entendi o comando /${cmd}. Use /r, /gr ou /w.` }
}

export interface DadoRolado {
  v: number
  faces: number
  sinal: 1 | -1
}

/** Achata os grupos de uma rolagem (2d6-1d4…) na lista de dados que o chat desenha. */
export const dadosDaRolagem = (r: ResultadoRolagem): DadoRolado[] => r.grupos.flatMap((g) => g.dados.map((v) => ({ v, faces: g.f, sinal: g.sinal })))

/** 'max' para o valor máximo do dado, 'min' para o 1 natural. */
export const estadoDoDado = (v: number, faces: number): '' | 'max' | 'min' => (v === faces ? 'max' : v === 1 ? 'min' : '')

/** Iniciais para o avatar do chat (só letras): "Rhea Voss" → "RV". */
export function siglaDe(nome: string): string {
  const s = nome
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}]/gu, ''))
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return s || '?'
}

export interface MensagemMesa {
  id: string
  quem: string
  cor: string
  texto?: string
  /** rolagem: expressão, dados e total */
  expr?: string
  dados?: DadoRolado[]
  mod?: number
  total?: number
  depois?: string
  /** /gr: só o Mestre vê */
  oculta?: boolean
  /** /w: para quem */
  para?: string
}

const d = (v: number[], faces: number): DadoRolado[] => v.map((x) => ({ v: x, faces, sinal: 1 }))
const soma = (v: number[]) => v.reduce((a, b) => a + b, 0)
const VINTE_D6 = [4, 6, 2, 2, 4, 2, 4, 6, 5, 3, 1, 5, 6, 5, 2, 5, 4, 5, 5, 1]

export const MENSAGENS_EXEMPLO: MensagemMesa[] = [
  { id: 'm1', quem: 'Vex', cor: '#7A5A1E', texto: '2 cicatrizes feias, mancando, sangramento interno' },
  { id: 'm2', quem: 'Kade', cor: '#4A6B2A', texto: 'só -1 no olho, o médico me remendou', expr: '1d2', dados: d([2], 2), mod: 0, total: 2, depois: 'perdi meu implante ocular :(' },
  { id: 'm3', quem: 'Rhea Voss', cor: '#2E5A7A', expr: '4d10', dados: d([10, 4, 2, 3], 10), mod: 0, total: 19 },
  { id: 'm4', quem: 'Mestre (MJ)', cor: '#8B0F0C', expr: '20d6', dados: d(VINTE_D6, 6), mod: 0, total: soma(VINTE_D6) },
]

/** Quem pode falar no chat ("Como:") e a cor do avatar de cada um. */
export const FALANTES: { nome: string; cor: string }[] = [
  { nome: 'Grolla', cor: '#6B625C' },
  { nome: 'Rhea Voss', cor: '#2E5A7A' },
  { nome: 'Mestre (MJ)', cor: '#8B0F0C' },
]
