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
  | { tipo: 'rolagem'; expr: string; oculta: boolean; modo?: 'vantagem' | 'desvantagem'; iniciativa?: true }
  | { tipo: 'sussurro'; para: string; texto: string }
  | { tipo: 'erro'; texto: string }

const VANTAGEM = new Set(['adv', 'vant', 'vantagem'])
const DESVANTAGEM = new Set(['dis', 'desv', 'desvantagem'])

/** Lê o que foi digitado no chat: texto comum, /r /roll, /gr /gmroll (só o Mestre vê) e /w nome mensagem.
 *  Rolagem aceita adv/vant ou dis/desv antes ou depois da expressão; sem dado, vale 1d20 ("/r adv +3"). */
export function interpretarComando(entrada: string): Comando | null {
  const t = entrada.trim()
  if (!t) return null
  if (!t.startsWith('/')) return { tipo: 'texto', texto: t }
  const [, cmd = '', resto = ''] = /^\/(\S+)\s*([\s\S]*)$/.exec(t) ?? []
  const c = cmd.toLowerCase()
  const ini = c === 'init' || c === 'iniciativa'
  if (['r', 'roll', 'gr', 'gmroll'].includes(c) || ini) {
    const palavras = resto.trim().split(/\s+/).filter(Boolean)
    const modos = palavras.map((w) => w.toLowerCase()).filter((w) => VANTAGEM.has(w) || DESVANTAGEM.has(w))
    if (modos.length > 1) return { tipo: 'erro', texto: 'Use só uma: adv (vantagem) ou dis (desvantagem).' }
    const modo = modos[0] ? (VANTAGEM.has(modos[0]) ? 'vantagem' : 'desvantagem') : undefined
    let expr = palavras.filter((w) => !VANTAGEM.has(w.toLowerCase()) && !DESVANTAGEM.has(w.toLowerCase())).join('').toLowerCase()
    if ((modo || ini) && (!expr || /^[+-]/.test(expr))) expr = `1d20${expr}`
    const e = expr ? interpretarExpressao(expr) : null
    if (!e) return { tipo: 'erro', texto: `Não entendi a rolagem "${resto.trim()}". Exemplo: /r 1d20+5` }
    if (modo && !(e.termos.length === 1 && e.termos[0].n === 1 && e.termos[0].f === 20)) {
      return { tipo: 'erro', texto: 'Vantagem e desvantagem só valem para um único d20. Exemplo: /r adv 1d20+5' }
    }
    const oculta = c === 'gr' || c === 'gmroll'
    return { tipo: 'rolagem', expr, oculta, ...(ini ? { iniciativa: true as const } : {}), ...(modo ? { modo } : {}) }
  }
  if (c === 'w') {
    const m = /^(\S+)\s+([\s\S]+)$/.exec(resto.trim())
    if (!m) return { tipo: 'erro', texto: 'Não entendi o sussurro. Exemplo: /w mestre mensagem' }
    return { tipo: 'sussurro', para: m[1], texto: m[2].trim() }
  }
  return { tipo: 'erro', texto: `Não entendi o comando /${cmd}. Use /r, /gr, /w ou /init.` }
}

export interface DadoRolado {
  v: number
  faces: number
  sinal: 1 | -1
  /** dado jogado fora pela vantagem/desvantagem */
  descartado?: boolean
}

/** Achata os grupos de uma rolagem (2d6-1d4…) na lista de dados que o chat desenha. */
export const dadosDaRolagem = (r: ResultadoRolagem): DadoRolado[] =>
  r.grupos.flatMap((g) => [...g.dados.map((v) => ({ v, faces: g.f, sinal: g.sinal })), ...g.descartados.map((v) => ({ v, faces: g.f, sinal: g.sinal, descartado: true as const }))])

/** Crítico (20 natural) ou falha crítica (1 natural): só quando a rolagem é um único d20 (com ou sem vantagem). */
export function criticoDe(r: ResultadoRolagem): 'sucesso' | 'falha' | undefined {
  const d20 = r.grupos.filter((g) => g.f === 20)
  if (d20.length !== 1 || d20[0].n !== 1 || d20[0].dados.length !== 1) return undefined
  const v = d20[0].dados[0]
  return v === 20 ? 'sucesso' : v === 1 ? 'falha' : undefined
}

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
  /** quando foi enviada (ms desde 1970) */
  em?: number
  /** o que se rolou ("Atletismo", "Pistola UAC · dano"), quando veio da ficha */
  rotulo?: string
  modo?: 'vantagem' | 'desvantagem'
  critico?: 'sucesso' | 'falha'
  /** linha de evento da mesa (régua, área, turno) em vez de mensagem comum */
  evento?: 'medida' | 'area' | 'turno'
}

/** Resultado da rolagem aparece para quem vê a mesa com esse papel? /gr (oculta): só o Mestre. */
export const resultadoVisivel = (m: MensagemMesa, papel: PapelMesa) => !m.oculta || papel === 'mestre'

/** Horário da mensagem em hh:mm; mensagem sem horário: vazio. */
export const horaDe = (em?: number) => (em ? new Date(em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '')

/** Janela em que mensagens seguidas da mesma pessoa viram um bloco só. */
export const JANELA_GRUPO = 5 * 60_000

/** A mensagem continua o bloco da anterior? Mesma pessoa, mesmo destino (aberta, sussurro, só o Mestre) e até 5 min. */
export function agruparCom(ant: MensagemMesa | undefined, m: MensagemMesa): boolean {
  if (!ant || !ant.em || !m.em) return false
  return ant.quem === m.quem && (ant.para ?? '') === (m.para ?? '') && !!ant.oculta === !!m.oculta && m.em - ant.em <= JANELA_GRUPO
}

/** ↑/↓ no chat: idx -1 = caixa vazia, 0 = último enviado, 1 = penúltimo… Sem histórico: null. */
export function navegarHistorico(hist: string[], idx: number, dir: 'cima' | 'baixo'): { idx: number; texto: string } | null {
  if (!hist.length) return null
  const novo = dir === 'cima' ? Math.min(idx + 1, hist.length - 1) : Math.max(idx - 1, -1)
  return { idx: novo, texto: novo < 0 ? '' : hist[hist.length - 1 - novo] }
}

/** Mensagens guardadas por campanha (o chat sobrevive a recarregar a página). */
export const LIMITE_CHAT = 200
const chaveChat = (campanha: string) => `portal-argent/mesa/${campanha}/chat`

export function carregarChat(campanha: string): MensagemMesa[] {
  try {
    const bruto = typeof localStorage === 'undefined' ? null : localStorage.getItem(chaveChat(campanha))
    const lista = bruto ? JSON.parse(bruto) : []
    return Array.isArray(lista) ? lista.slice(-LIMITE_CHAT) : []
  } catch {
    return []
  }
}

export function salvarChat(campanha: string, msgs: MensagemMesa[]) {
  try {
    localStorage.setItem(chaveChat(campanha), JSON.stringify(msgs.slice(-LIMITE_CHAT)))
  } catch {
    /* cota cheia ou armazenamento indisponível: o chat segue só em memória */
  }
}

/** Quem pode falar no chat ("Como:") e a cor do avatar de cada um. */
export const FALANTES: { nome: string; cor: string }[] = [
  { nome: 'Grolla', cor: '#6B625C' },
  { nome: 'Rhea Voss', cor: '#2E5A7A' },
  { nome: 'Mestre (MJ)', cor: '#8B0F0C' },
]

/* ---------- menções (@nome) ---------- */

export type TrechoMencao = { tipo: 'texto' | 'mencao'; v: string }

/** Menção que vale para todo mundo na mesa. */
export const MENCAO_TODOS = 'todos'
const TODOS = new Set([MENCAO_TODOS, 'all', 'everyone'])

/** minúsculas, sem acento, só letras e números */
const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
const palavras = (nome: string) => nome.split(/[^\p{L}\p{N}]+/u).map(norm).filter(Boolean)
const MENCAO = /(^|[^\p{L}\p{N}_@])@([\p{L}\p{N}_-]+)/gu

/** Quebra o texto em trechos comuns e menções (o @ de um e-mail não conta). */
export function separarMencoes(texto: string): TrechoMencao[] {
  const out: TrechoMencao[] = []
  let ult = 0
  for (const m of texto.matchAll(MENCAO)) {
    const ini = m.index! + m[1].length
    if (ini > ult) out.push({ tipo: 'texto', v: texto.slice(ult, ini) })
    out.push({ tipo: 'mencao', v: m[2] })
    ult = ini + 1 + m[2].length
  }
  if (ult < texto.length) out.push({ tipo: 'texto', v: texto.slice(ult) })
  return out
}

/** @termo casa com o nome? Vale uma palavra do nome ou o nome inteiro junto ("RheaVoss"), sem acento nem caixa. */
export function mencionaNome(termo: string, nome: string): boolean {
  const t = norm(termo)
  if (!t) return false
  return norm(nome) === t || palavras(nome).includes(t)
}

/** O texto menciona essa pessoa (pelo nome ou com @todos)? */
export function mencionaQuem(texto: string | undefined, nome: string): boolean {
  if (!texto) return false
  return separarMencoes(texto).some((p) => p.tipo === 'mencao' && (TODOS.has(norm(p.v)) || mencionaNome(p.v, nome)))
}

/** O que se escreve depois do @: primeiro nome quando só uma pessoa tem esse primeiro nome, senão o nome inteiro junto. */
export function apelidoMencao(nome: string, nomes: string[]): string {
  if (nome === MENCAO_TODOS) return MENCAO_TODOS
  const partes = nome.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const primeiro = partes[0] ?? nome
  const repetido = nomes.some((n) => n !== nome && palavras(n)[0] === norm(primeiro))
  return repetido ? partes.join('') : primeiro
}

/** Enquanto se escreve "@algo" logo antes do cursor: onde começa o @ e os nomes que servem. */
export function sugestoesMencao(texto: string, cursor: number, nomes: string[]): { inicio: number; nomes: string[] } | null {
  const m = /(^|[^\p{L}\p{N}_@])@([\p{L}\p{N}_-]*)$/u.exec(texto.slice(0, cursor))
  if (!m) return null
  const t = norm(m[2])
  const servem = [...nomes, MENCAO_TODOS].filter((n) => !t || norm(n).startsWith(t) || palavras(n).some((w) => w.startsWith(t)))
  return servem.length ? { inicio: m.index + m[1].length, nomes: servem } : null
}

/** Troca "@ter" (de inicio até o cursor) pela menção escolhida, com um espaço depois (sem duplicar). */
export function aplicarMencao(texto: string, inicio: number, cursor: number, nome: string, nomes: string[]): { texto: string; cursor: number } {
  const resto = texto.slice(cursor)
  const ins = `@${apelidoMencao(nome, nomes)}`
  const espaco = resto.startsWith(' ') ? '' : ' '
  const novo = texto.slice(0, inicio) + ins + espaco + resto
  return { texto: novo, cursor: inicio + ins.length + 1 }
}

/* ---------- iniciativa ---------- */

export interface LugarIniciativa {
  nome: string
  total: number
  /** modificador da rolagem: desempata */
  mod: number
  cor: string
}

/** Maior total primeiro; empate: maior modificador; depois o nome. */
export const ordenarIniciativa = (l: LugarIniciativa[]) =>
  [...l].sort((a, b) => b.total - a.total || b.mod - a.mod || a.nome.localeCompare(b.nome, 'pt-BR'))

/** Põe (ou recoloca, se já rolou) alguém na ordem. */
export const entrarNaIniciativa = (l: LugarIniciativa[], novo: LugarIniciativa) => ordenarIniciativa([...l.filter((x) => x.nome !== novo.nome), novo])

/** Passa a vez: o último devolve ao primeiro e abre a rodada seguinte. */
export function proximoTurno(turno: number, rodada: number, n: number): { turno: number; rodada: number } {
  const t = turno + 1
  return t >= n ? { turno: 0, rodada: rodada + 1 } : { turno: t, rodada }
}

export interface EstadoIniciativa {
  lista: LugarIniciativa[]
  /** de quem é a vez (null: o primeiro da ordem, combate ainda não andou) */
  vez: string | null
  rodada: number
}
const chaveIni = (campanha: string) => `portal-argent/mesa/${campanha}/iniciativa`

export function carregarIniciativa(campanha: string): EstadoIniciativa {
  try {
    const bruto = typeof localStorage === 'undefined' ? null : localStorage.getItem(chaveIni(campanha))
    const e = bruto ? JSON.parse(bruto) : null
    if (e && Array.isArray(e.lista)) return { lista: e.lista, vez: e.vez ?? null, rodada: e.rodada || 1 }
  } catch {
    /* estado corrompido: começa sem combate */
  }
  return { lista: [], vez: null, rodada: 1 }
}

export function salvarIniciativa(campanha: string, e: EstadoIniciativa) {
  try {
    if (!e.lista.length) localStorage.removeItem(chaveIni(campanha))
    else localStorage.setItem(chaveIni(campanha), JSON.stringify(e))
  } catch {
    /* sem armazenamento: segue em memória */
  }
}
