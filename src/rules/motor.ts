/**
 * Motor de regras único do Portal Argent (Manual do Sistema 2.0, Apêndice B).
 * Assistente, ficha viva e Interlúdio usam só estas funções; nada derivado é gravado.
 */
import {
  ARMADURAS, ARMAS, ATRS, CCA, CLASSE, CONJUNTO_PADRAO, CUSTO_COMPRA, ESTILOS, FAIXAS_HONRA, FONTES_PM, MUNICAO, NOME_ATR,
  PACOTE_ENTRADA, PERICIA, PERICIAS, PM_DOIS_NIVEIS, RACA, ANTECEDENTE, TETO_ATO, TIPOS_MUN,
  type Arma, type Ato, type Atr, type ClasseId, type FontePM, type RacaId, type TipoMun,
} from './dados'
import { LISTAS_PROTOCOLOS, PROTOCOLO, type ListaProtocolo } from './protocolos'
import { GRAUS, TABELA_ND, type Grau, type Inimigo } from './bestiario'

/** Métodos de atributos: os três do jogador e a rolagem balanceada (R-2.3), que o Mestre pode travar. */
export type Metodo = 'padrao' | 'compra27' | 'rolagem' | 'rolagem_balanceada'
export const METODOS: Record<Metodo, string> = { padrao: 'Conjunto padrão', compra27: 'Compra de 27 pontos', rolagem: 'Rolar dados', rolagem_balanceada: 'Rolagem balanceada' }
export type Genero = 'masculino' | 'feminino' | 'outros'
export const GENEROS: Record<Genero, string> = { masculino: 'Masculino', feminino: 'Feminino', outros: 'Outros' }
export type EscolhaCristal = 'pv' | 'pep' | `bandoleira:${TipoMun}`
export interface Ivh {
  nivel: number
  tipo: 'atributo' | 'talento'
  valores?: Partial<Record<Atr, number>>
  talento?: string
}
export interface Rolagem {
  expr: string
  dados: number[]
  total: number
}
/** Auditoria das rolagens da ficha (atributos e Dado de Vida), para o Mestre. */
export interface RegistroRolagem {
  quando: string
  tipo: 'atributos' | 'pv'
  /** nível a que a rolagem de PV se refere */
  nivel?: number
  /** dados de cada rolagem (4 por atributo; 1 para o Dado de Vida) */
  dados: number[][]
  valores: number[]
}
export interface Personagem {
  id: string
  nome: string
  /** só muda os rótulos de raça e classe */
  genero: Genero
  foto: string | null
  raca: RacaId | null
  racaOpcoes: {
    versatil: [Atr, Atr] | null
    talento: string
    linhagem: 'imp' | 'cavaleiro' | null
    baseCiborgue: 'humana' | 'sentinela' | null
    atributoCiborgue: 'FOR' | 'INT' | null
    reliquia: string | null
    reservatorio: TipoMun | null
  }
  antecedente: string | null
  classe: ClasseId | null
  subclasse: string | null
  nivel: number
  metodo: Metodo
  rolagens: Rolagem[]
  valoresRolados: number[] | null
  /** todas as rolagens e rerolagens (atributos e PV), na ordem */
  rolagensLog: RegistroRolagem[]
  atributosBase: Record<Atr, number | null>
  /** PV pela média fixa ou pelo Dado de Vida rolado (D&D 5e) */
  pvMetodo: 'media' | 'rolar'
  /** rolagem do Dado de Vida de cada nível a partir do 2º (índice 0 = 2º nível) */
  pvRolagens: number[]
  ivh: Ivh[]
  /** raça: escolha de Habilidoso; classe: escolhas da classe; trocas: perícia no lugar de uma repetida (raça + antecedente) */
  pericias: { raca: string[]; classe: string[]; trocas: string[] }
  especializacoes: string[]
  estilo: string | null
  armasExtras: string[]
  cristais: { nivel: number; escolha: EscolhaCristal }[]
  /** Cristais do teto do ato (R-9.2) que ainda esperam a escolha no Interlúdio */
  cristaisPendentes: number
  honra: number
  historia: { onde: string; perdeu: string; jurou: string }
  anotacoes: string
  /** ids do catálogo de protocolos (truques e protocolos) */
  protocolos: string[]
  status: 'rascunho' | 'aguardando' | 'aprovado'
  passo: number
  estado: {
    pv: number
    pvTemp: number
    pep: number
    dv: number
    municao: Partial<Record<TipoMun, number>>
    galoes: number
    condicoes: string[]
    /** coletáveis e power-ups guardados (id do item → quantidade) */
    inventario?: Record<string, number>
  }
  historico: { quando: string; texto: string }[]
  criadoEm: string
  atualizadoEm: string
}

// ───────────────────────────── utilidades
export const mod = (v: number) => Math.floor((v - 10) / 2)
export const prof = (n: number) => 2 + Math.floor((n - 1) / 4)
export const sinal = (n: number) => (n >= 0 ? '+' + n : '−' + Math.abs(n))
const mediaDV = (dv: number) => dv / 2 + 1
const limitar = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export function novoPersonagem(nome = '', nivel = 1, metodo: Metodo = 'padrao'): Personagem {
  const agora = new Date().toISOString()
  return {
    id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    nome, genero: 'masculino', foto: null,
    raca: null,
    racaOpcoes: { versatil: null, talento: '', linhagem: null, baseCiborgue: null, atributoCiborgue: null, reliquia: null, reservatorio: null },
    antecedente: null, classe: null, subclasse: null, nivel, metodo,
    rolagens: [], valoresRolados: null, rolagensLog: [],
    atributosBase: { FOR: null, DES: null, CON: null, INT: null, SAB: null, CAR: null },
    pvMetodo: 'media', pvRolagens: [],
    ivh: [], pericias: { raca: [], classe: [], trocas: [] }, especializacoes: [], estilo: null,
    armasExtras: [], cristais: [], cristaisPendentes: 0, honra: 0,
    historia: { onde: '', perdeu: '', jurou: '' }, anotacoes: '', protocolos: [],
    status: 'rascunho', passo: 1,
    estado: { pv: 0, pvTemp: 0, pep: 0, dv: nivel, municao: {}, galoes: 1, condicoes: [] },
    historico: [], criadoEm: agora, atualizadoEm: agora,
  }
}

// ───────────────────────────── atributos (cap. 2)
export function ajustesRaciais(p: Personagem): Partial<Record<Atr, number>> {
  if (!p.raca) return {}
  const adj: Partial<Record<Atr, number>> = { ...RACA[p.raca].ajustes }
  const o = p.racaOpcoes
  if (p.raca === 'humano' && o.versatil) {
    delete adj.INT
    delete adj.SAB
    for (const a of o.versatil) adj[a] = (adj[a] ?? 0) + 1
  }
  if (p.raca === 'demonio' && o.linhagem) {
    const a: Atr = o.linhagem === 'imp' ? 'DES' : 'FOR'
    adj[a] = (adj[a] ?? 0) + 2
  }
  if (p.raca === 'ciborgue' && o.atributoCiborgue) adj[o.atributoCiborgue] = (adj[o.atributoCiborgue] ?? 0) + 1
  return adj
}

/** Valor na criação: base + raça, limitado a 6–17 (R-2.5). */
export function atributoCriacao(p: Personagem, a: Atr): number | null {
  const base = p.atributosBase[a]
  if (base == null) return null
  return limitar(base + (ajustesRaciais(p)[a] ?? 0), 6, 17)
}

export function somaIvh(p: Personagem, a: Atr, ateNivel = p.nivel): number {
  return p.ivh.filter((i) => i.tipo === 'atributo' && i.nivel <= ateNivel).reduce((s, i) => s + (i.valores?.[a] ?? 0), 0)
}

export function atributoFinal(p: Personagem, a: Atr, ateNivel = p.nivel): number | null {
  const c = atributoCriacao(p, a)
  if (c == null) return null
  return Math.min(20, c + somaIvh(p, a, ateNivel))
}

/** Compra de 27 pontos (R-2.2): pontos gastos. */
export function custoCompra(base: Record<Atr, number | null>): number {
  return ATRS.reduce((s, a) => s + (CUSTO_COMPRA[base[a] ?? 8] ?? 99), 0)
}

export const d = (faces: number) => 1 + Math.floor(Math.random() * faces)
export function rolar(n: number, faces: number): number[] {
  return Array.from({ length: n }, () => d(faces))
}

export function conjuntoValido(valores: number[]): { soma: number; valido: boolean } {
  const soma = valores.reduce((s, v) => s + mod(v), 0)
  return { soma, valido: soma >= 3 && soma <= 8 && valores.some((v) => v >= 13) }
}

/** Rolagem balanceada (R-2.3): até três conjuntos; depois, conjunto padrão. */
export function rolagemBalanceada() {
  const conjuntos: { valores: number[]; rolagens: Rolagem[]; soma: number; valido: boolean }[] = []
  for (let t = 0; t < 3; t++) {
    const rolagens: Rolagem[] = []
    for (let i = 0; i < 6; i++) {
      const dados = rolar(4, 6)
      const total = dados.reduce((s, v) => s + v, 0) - Math.min(...dados)
      rolagens.push({ expr: '4d6kh3', dados, total })
    }
    const valores = rolagens.map((r) => r.total).sort((a, b) => b - a)
    const v = conjuntoValido(valores)
    conjuntos.push({ valores, rolagens, ...v })
    if (v.valido) return { conjuntos, valores, usouPadrao: false }
  }
  return { conjuntos, valores: [...CONJUNTO_PADRAO], usouPadrao: true }
}

/** "Rolar dados" (D&D): 4d6 e descarta o menor. `descartado` é o índice do dado riscado. */
export function rolar4d6(): { dados: number[]; descartado: number; total: number } {
  const dados = rolar(4, 6)
  const descartado = dados.indexOf(Math.min(...dados))
  return { dados, descartado, total: dados.reduce((s, v) => s + v, 0) - dados[descartado] }
}

/** Seis rolagens de 4d6, na ordem: o jogador distribui como no conjunto padrão. Sem validar o conjunto. */
export function rolagemLivre() {
  const rolagens = Array.from({ length: 6 }, () => rolar4d6())
  return { rolagens, valores: rolagens.map((r) => r.total) }
}

/** A primeira rolagem é livre; as seguintes são rerolagens e contam no limite do Mestre (null = sem limite). */
export function podeRolar(p: Personagem, tipo: 'atributos' | 'pv', limite: number | null, nivel?: number): boolean {
  if (limite == null) return true
  const feitas = (p.rolagensLog ?? []).filter((r) => r.tipo === tipo && (tipo === 'atributos' || r.nivel === nivel)).length
  return feitas === 0 || feitas - 1 < limite
}

/** Rola os atributos na ficha (método "Rolar dados"): grava no registro e limpa a distribuição. */
export function rolarAtributos(p: Personagem, limite: number | null): boolean {
  if (!podeRolar(p, 'atributos', limite)) return false
  const r = rolagemLivre()
  p.rolagensLog = [...(p.rolagensLog ?? []), { quando: new Date().toISOString(), tipo: 'atributos', dados: r.rolagens.map((x) => x.dados), valores: r.valores }]
  p.rolagens = r.rolagens.map((x) => ({ expr: '4d6kh3', dados: x.dados, total: x.total }))
  p.valoresRolados = r.valores
  for (const a of ATRS) p.atributosBase[a] = null
  return true
}

/** Rola o Dado de Vida da classe para o nível `nivel` (2º em diante) e registra; null se passou do limite. */
export function rolarDadoDeVida(p: Personagem, nivel: number, limite: number | null): number | null {
  if (!podeRolar(p, 'pv', limite, nivel)) return null
  const v = d(p.classe ? CLASSE[p.classe].dv : 8)
  p.rolagensLog = [...(p.rolagensLog ?? []), { quando: new Date().toISOString(), tipo: 'pv', nivel, dados: [[v]], valores: [v] }]
  return v
}

// ───────────────────────────── perícias (cap. 4)
export function periciasFixasRaca(p: Personagem): string[] {
  if (!p.raca) return []
  const fixas = [...RACA[p.raca].pericias]
  if (p.raca === 'demonio' && p.racaOpcoes.linhagem) fixas.push(p.racaOpcoes.linhagem === 'imp' ? 'acrobacia' : 'atletismo')
  return fixas
}

export function resumoPericias(p: Personagem) {
  const raca = [...periciasFixasRaca(p), ...(p.raca === 'humano' ? p.pericias.raca.slice(0, 1) : [])]
  const antecedente = p.antecedente ? [...ANTECEDENTE[p.antecedente].pericias] : []
  const classe = p.pericias.classe
  const fontes = [...raca, ...classe, ...antecedente]
  const unicas = new Set(fontes)
  const repetidas = fontes.length - unicas.size // R-4.3
  const trocas = p.pericias.trocas.filter((t) => !unicas.has(t)).slice(0, repetidas)
  const todas = new Set([...unicas, ...trocas])
  return { raca, antecedente, classe, repetidas, trocas, todas, faltamTrocas: repetidas - trocas.length }
}

/** Perícias do antecedente que a raça já dá (o jogador não evita escolhendo): cada uma pede uma troca. */
export function sobreposicaoRacaAntecedente(p: Personagem): string[] {
  if (!p.antecedente) return []
  const raca = new Set(periciasFixasRaca(p))
  return ANTECEDENTE[p.antecedente].pericias.filter((s) => raca.has(s))
}
/** Trocas válidas: perícias novas (fora da raça e do antecedente), sem repetir, até o número de sobreposições. */
function trocasValidas(p: Personagem): string[] {
  const usadas = new Set([...periciasFixasRaca(p), ...(p.antecedente ? ANTECEDENTE[p.antecedente].pericias : [])])
  return [...new Set(p.pericias.trocas)].filter((t) => PERICIA[t] && !usadas.has(t)).slice(0, sobreposicaoRacaAntecedente(p).length)
}

/** O que o personagem já tem antes das escolhas de classe: raça (com a linhagem), Habilidoso, antecedente e trocas. */
export function periciasJaTem(p: Personagem): Set<string> {
  return new Set([
    ...periciasFixasRaca(p),
    ...(p.raca === 'humano' ? p.pericias.raca.slice(0, 1) : []),
    ...(p.antecedente ? ANTECEDENTE[p.antecedente].pericias : []),
    ...trocasValidas(p),
  ])
}

/**
 * Opções de cada seletor de perícia com o que vem desabilitado ("Já tem").
 * classe: lista da classe; o que já tem não conta. habilidoso: as 18; o que já tem e o que foi marcado na classe ficam fora.
 * troca: as 18; o que já tem fica fora.
 */
export function opcoesPericias(p: Personagem, seletor: 'classe' | 'habilidoso' | 'troca'): { id: string; nome: string; jaTem: boolean }[] {
  const ja = periciasJaTem(p)
  if (seletor === 'classe') {
    const lista = p.classe ? CLASSE[p.classe].pericias : []
    return lista.map((id) => ({ id, nome: PERICIA[id].nome, jaTem: ja.has(id) }))
  }
  const fora = new Set(ja)
  if (seletor === 'habilidoso') {
    for (const s of p.pericias.raca) fora.delete(s) // a própria escolha continua clicável
    for (const s of p.pericias.classe) fora.add(s)
  } else {
    for (const s of p.pericias.trocas) fora.delete(s)
  }
  return PERICIAS.map((s) => ({ id: s.id, nome: s.nome, jaTem: fora.has(s.id) }))
}

// ───────────────────────────── arsenal (caps. 6 e 7)
export function armasDe(p: Personagem): string[] {
  const ids: string[] = []
  if (p.classe) ids.push(...CLASSE[p.classe].kit)
  ids.push(...p.armasExtras)
  ids.push('pistola_uac')
  if (p.raca === 'sentinela') {
    ids.push('lamina_oculta')
    if (p.racaOpcoes.reliquia) ids.push(p.racaOpcoes.reliquia)
  }
  if (p.raca === 'demonio') {
    ids.push('garras')
    if (p.racaOpcoes.linhagem === 'imp') ids.push('bola_fogo')
  }
  return [...new Set(ids)]
}

/** R-6.1 · proficiência por categoria; Desdém pela Pólvora tem prioridade. */
export function proficiente(p: Personagem, arma: Arma): boolean {
  const uac = arma.cat.startsWith('uac')
  if (p.raca === 'sentinela' && uac) return false
  if (arma.cat === 'racial') return true
  if (arma.cat === 'suprema') return true // supremas exigem sintonização, não proficiência
  if (arma.id === 'pistola_uac') return true
  const c = p.classe ? CLASSE[p.classe] : null
  if (c && (c.profArmas.includes(arma.cat) || c.profExtras.includes(arma.id))) return true
  if (p.raca === 'humano' && uac) return true
  if (p.raca === 'sentinela' && (arma.cat === 'simples' || arma.cat === 'marcial' || arma.cat === 'reliquia' || arma.cat === 'cerco')) return true
  if (p.raca === 'ciborgue') {
    if (p.racaOpcoes.baseCiborgue === 'humana' && arma.cat === 'uac_tatica') return true
    if (p.racaOpcoes.baseCiborgue === 'sentinela' && arma.cat === 'reliquia') return true
  }
  return false
}

export function nivelBandoleira(p: Personagem, tipo: TipoMun): number {
  if (tipo === 'argent') return 0
  let n = 0
  if (p.raca === 'ciborgue' && p.racaOpcoes.reservatorio === tipo) n++
  if (p.classe === 'fuzileiro' && p.nivel >= 7) n++
  n += p.cristais.filter((c) => c.nivel <= p.nivel && c.escolha === `bandoleira:${tipo}`).length
  return Math.min(2, n)
}
export const municaoMax = (p: Personagem, tipo: TipoMun) => MUNICAO[tipo].reserva[nivelBandoleira(p, tipo)]
export function tiposMunicao(p: Personagem): TipoMun[] {
  const usados = new Set(armasDe(p).map((id) => ARMAS[id]?.mun?.tipo).filter(Boolean) as TipoMun[])
  return TIPOS_MUN.filter((t) => usados.has(t))
}
/** Munição inicial = metade da reserva de cada tipo usado (para baixo). */
export function municaoInicial(p: Personagem): Partial<Record<TipoMun, number>> {
  return Object.fromEntries(tiposMunicao(p).map((t) => [t, Math.floor(municaoMax(p, t) / 2)]))
}

const escala = (n: number, degraus: [number, number][]) => [...degraus].reverse().find((g) => n >= g[0])?.[1] ?? 1

// ───────────────────────────── derivados
export interface Ataque {
  id: string
  nome: string
  bonus: number
  dados: { n: number; f: number }
  modDano: number
  dano: string
  nota: string
  img?: string
  proficiente: boolean
  formula: string
  mun?: TipoMun
  /** arma de área: CD do teste de resistência no lugar da jogada de ataque */
  cd?: number
  tr?: Atr
}
export interface Derivados {
  completo: boolean
  atr: Record<Atr, number | null>
  mod: Record<Atr, number>
  prof: number
  pvMax: number
  pvFormula: string
  pepMax: number
  pepFormula: string
  ca: number
  caFormula: string
  iniciativa: number
  desl: number
  deslTxt: string
  tr: Record<Atr, { valor: number; prof: boolean }>
  pericias: { id: string; nome: string; atr: Atr; valor: number; prof: boolean; esp: boolean }[]
  percepcaoPassiva: number
  ataques: Ataque[]
  cdArma: number
  cdProtocolo: number | null
  ataqueProtocolo: number | null
  cca: string | null
  conj: { atr: Atr; modo: string; truques: number | null; conhecidas: number | null } | null
  execucao: string
  dv: string
  honra: { valor: number; faixa: string; efeito: string; pct: number }
  municaoMax: Partial<Record<TipoMun, number>>
  galoesMax: number
  rotulo: string
  avisos: string[]
}

export function conjuraNoNivel(p: Personagem, n = p.nivel) {
  const c = p.classe ? CLASSE[p.classe] : null
  if (!c?.conj) return false
  if (c.conj.subclasse && p.subclasse !== c.conj.subclasse) return false
  return n >= c.conj.desde
}

export function faixaHonra(valor: number) {
  return FAIXAS_HONRA.find((f) => valor >= f.min && valor <= f.max) ?? FAIXAS_HONRA[2]
}

/** Masculino usa a primeira forma; Feminino, a segunda; Outros, o nome como está no Guia. */
export function rotulo(p: Personagem): string {
  const forma = (g: [string, string], nome: string) => (p.genero === 'feminino' ? g[1] : p.genero === 'outros' ? nome : g[0])
  const partes: string[] = []
  if (p.raca) partes.push(forma(RACA[p.raca].genero, RACA[p.raca].nome))
  if (p.classe) partes.push(forma(CLASSE[p.classe].genero, CLASSE[p.classe].nome) + (p.subclasse ? ` (${p.subclasse})` : ''))
  return partes.join(' · ')
}

export function derivar(p: Personagem, ateNivel = p.nivel): Derivados {
  const N = ateNivel
  const classe = p.classe ? CLASSE[p.classe] : null
  const raca = p.raca ? RACA[p.raca] : null
  const atr = {} as Record<Atr, number | null>
  const m = {} as Record<Atr, number>
  for (const a of ATRS) {
    atr[a] = atributoFinal(p, a, N)
    m[a] = atr[a] == null ? 0 : mod(atr[a]!)
  }
  const completo = ATRS.every((a) => atr[a] != null)
  const pr = prof(N)
  const avisos: string[] = []
  const cristais = p.cristais.filter((c) => c.nivel <= N)

  // PV (R-5.1): no 1º, o máximo do dado + CON; depois, média fixa ou o Dado de Vida rolado (mínimo 1 por nível)
  const dv = classe?.dv ?? 8
  const porNivel = Math.max(1, mediaDV(dv) + m.CON)
  const cristaisPv = cristais.filter((c) => c.escolha === 'pv').length
  const rolado = p.pvMetodo === 'rolar'
  const ganhos = Array.from({ length: Math.max(0, N - 1) }, (_, i) => {
    const r = rolado ? p.pvRolagens?.[i] : undefined
    return r == null ? porNivel : Math.max(1, r + m.CON)
  })
  const pvMax = dv + m.CON + ganhos.reduce((s, v) => s + v, 0) + 5 * cristaisPv
  let pvFormula = `PV ${pvMax} = Dado de Vida ${dv} + CON ${sinal(m.CON)}`
  if (N > 1 && !rolado) pvFormula += ` + ${N - 1} × (${mediaDV(dv)} ${sinal(m.CON)})`
  if (N > 1 && rolado) pvFormula += ` + ${ganhos.join(' + ')} (rolado: d${dv} ${sinal(m.CON)} por nível, mínimo 1)`
  if (cristaisPv) pvFormula += ` + ${5 * cristaisPv} de Cristais`
  pvFormula += rolado ? '. A cada nível: Dado de Vida rolado + CON.' : '. A cada nível: média do dado + CON.'

  // PEP (R-5.2)
  const cristaisPep = cristais.filter((c) => c.escolha === 'pep').length
  const pepBase = Math.max(2, 2 * N + m.CON)
  const pepMax = pepBase + (p.classe === 'guardiao' ? N : 0) + 5 * cristaisPep
  let pepFormula = `PEP ${pepMax} = 2 × nível ${N} + CON ${sinal(m.CON)} (mínimo 2)`
  if (p.classe === 'guardiao') pepFormula += ` + ${N} do Projetor de Escudo`
  if (cristaisPep) pepFormula += ` + ${5 * cristaisPep} de Cristais`
  pepFormula += '. O dano tira primeiro o PEP, depois os PV.'

  // CA (5.3): maior fórmula-base + escudo + bônus
  const bases: { v: number; txt: string }[] = [{ v: 10 + m.DES, txt: `sem armadura 10 + DES ${sinal(m.DES)}` }]
  let armadura = classe?.armadura ? ARMADURAS[classe.armadura] : null
  if (armadura?.tipo === 'pesada' && p.raca === 'maykr') {
    armadura = ARMADURAS.peitoral
    avisos.push('Estrutura Etérea: Maykr não usa armadura pesada. Trocada por Peitoral de Assalto.')
  }
  if (armadura) {
    const des = armadura.desMax === 0 ? 0 : armadura.desMax == null ? m.DES : Math.min(m.DES, armadura.desMax)
    bases.push({ v: armadura.base + des, txt: armadura.desMax === 0 ? `${armadura.nome} ${armadura.base}` : `${armadura.nome} ${armadura.base} + DES ${sinal(des)}` })
    if (armadura.forMin && atr.FOR != null && atr.FOR < armadura.forMin) avisos.push(`${armadura.nome} pede Força ${armadura.forMin}: deslocamento −3 m.`)
  }
  if (classe?.defesaEspecial === 'calejada') bases.push({ v: 10 + m.DES + m.CON, txt: `Pele Calejada 10 + DES ${sinal(m.DES)} + CON ${sinal(m.CON)}` })
  const usaEscudo = !!classe?.escudo
  if (classe?.defesaEspecial === 'sem_armadura_sab' && !usaEscudo) bases.push({ v: 10 + m.DES + m.SAB, txt: `Defesa sem Armadura 10 + DES ${sinal(m.DES)} + SAB ${sinal(m.SAB)}` })
  if (p.raca === 'demonio' && p.racaOpcoes.linhagem === 'cavaleiro') bases.push({ v: 13 + m.DES, txt: `Pele Couraçada 13 + DES ${sinal(m.DES)}` })
  const melhor = bases.reduce((a, b) => (b.v > a.v ? b : a))
  let ca = melhor.v
  let caFormula = melhor.txt
  if (usaEscudo) { ca += 2; caFormula += ' + escudo 2' }
  if (p.estilo === 'defesa' && armadura && melhor.txt.startsWith(armadura.nome)) { ca += 1; caFormula += ' + Estilo Defesa 1' }
  if (p.raca === 'ciborgue') { ca += 1; caFormula += ' + Chassi Operacional 1' }
  caFormula = `CA ${ca} = ${caFormula}.` + (armadura?.desMax === 0 && melhor.txt.startsWith(armadura.nome) ? ' Armadura pesada: a Destreza não entra.' : '')

  // deslocamento (5.4)
  let desl = raca?.desl ?? 9
  if (p.classe === 'berserker' && N >= 5) desl += 3
  if (p.classe === 'punho' && N >= 2) desl += escala(N, [[2, 3], [6, 4.5], [10, 6], [14, 7.5], [18, 9]])
  if (armadura?.forMin && atr.FOR != null && atr.FOR < armadura.forMin && melhor.txt.startsWith(armadura.nome)) desl -= 3
  const deslTxt = String(desl).replace('.', ',') + ' m'

  // testes de resistência e perícias
  const tr = {} as Derivados['tr']
  for (const a of ATRS) {
    const tem = !!classe?.tr.includes(a)
    tr[a] = { valor: m[a] + (tem ? pr : 0), prof: tem }
  }
  const rp = resumoPericias(p)
  const pericias = PERICIAS.map((s) => {
    const tem = rp.todas.has(s.id)
    const esp = tem && p.especializacoes.includes(s.id)
    return { id: s.id, nome: s.nome, atr: s.atr, prof: tem, esp, valor: m[s.atr] + (tem ? pr * (esp ? 2 : 1) : 0) }
  })
  const percepcaoPassiva = 10 + pericias.find((s) => s.id === 'percepcao')!.valor

  // ataques (cap. 6)
  const ataques: Ataque[] = armasDe(p).map((id) => {
    const a = ARMAS[id]
    const at: Atr = a.uso === 'distancia' ? 'DES' : a.uso === 'corpo' ? 'FOR' : m.DES > m.FOR ? 'DES' : 'FOR'
    const tem = proficiente(p, a)
    const arquearia = p.estilo === 'arquearia' && a.uso === 'distancia' && a.cat !== 'racial'
    const bonus = m[at] + (tem ? pr : 0) + (arquearia ? 2 : 0)
    let [n, f] = /^\d+d\d+$/.test(a.dano) ? a.dano.split('d').map(Number) : [0, 0]
    if (id === 'bola_fogo') n = escala(N, [[1, 1], [5, 2], [11, 3], [17, 4]])
    const duelismo = p.estilo === 'duelismo' && a.uso !== 'distancia' && !/pesada|2 mãos/.test(a.nota ?? '')
    const modDano = (a.semMod ? 0 : m[at]) + (duelismo ? 2 : 0)
    let formula = `${a.nome} ${sinal(bonus)} = ${at} ${sinal(m[at])}`
    formula += tem ? ` + proficiência ${pr}` : ' (sem proficiência)'
    if (arquearia) formula += ' + Arquearia 2'
    if (!tem && p.raca === 'sentinela' && a.cat.startsWith('uac')) formula += ' · Desdém pela Pólvora'
    const cd = a.tr ? 8 + pr + m.DES : undefined
    if (cd != null) formula = `${a.nome}: TR de ${NOME_ATR[a.tr!]} contra CD ${cd} = 8 + proficiência ${pr} + DES ${sinal(m.DES)}`
    return {
      id, nome: a.nome, bonus, dados: { n, f }, modDano,
      dano: `${n}d${f}` + (modDano ? ` ${modDano > 0 ? '+' : '−'} ${Math.abs(modDano)}` : ''),
      nota: a.nota ?? '', img: a.img, proficiente: tem, formula, mun: a.mun?.tipo, cd, tr: a.tr,
    }
  })
  const cdArma = 8 + pr + m.DES

  // conjuração (R-6.2, R-7.5)
  let cdProtocolo: number | null = null
  let ataqueProtocolo: number | null = null
  let cca: string | null = null
  let conj: Derivados['conj'] = null
  if (classe?.conj && conjuraNoNivel(p, N)) {
    const ca2 = classe.conj
    cdProtocolo = 8 + pr + m[ca2.atr]
    ataqueProtocolo = pr + m[ca2.atr]
    cca = CCA[ca2.tipo][N - 1] || null
    conj = { atr: ca2.atr, modo: ca2.modo, truques: ca2.truques?.[N - 1] ?? null, conhecidas: ca2.conhecidas?.[N - 1] ?? null }
  }

  const fx = faixaHonra(p.honra)
  const munMax = Object.fromEntries(tiposMunicao(p).map((t) => [t, municaoMax(p, t)]))

  // validações (R-B.1)
  if (completo && N === 1) for (const a of ATRS) if ((p.atributosBase[a] ?? 0) + (ajustesRaciais(p)[a] ?? 0) > 17) avisos.push(`${NOME_ATR[a]} passaria de 17: o excedente é perdido.`)
  if (rp.faltamTrocas > 0) avisos.push(`${rp.faltamTrocas} perícia(s) repetida(s) aguardando troca.`)
  if (atr.CAR != null && atr.CAR < 10 && !avisos.length) avisos.push(`CAR ${atr.CAR}: ${sinal(m.CAR)} nos testes de Carisma.`)

  return {
    completo, atr, mod: m, prof: pr, pvMax, pvFormula, pepMax, pepFormula, ca, caFormula,
    iniciativa: m.DES, desl, deslTxt, tr, pericias, percepcaoPassiva, ataques, cdArma,
    cdProtocolo, ataqueProtocolo, cca, conj,
    execucao: `1d6+${N}`, dv: `d${dv}`,
    honra: { valor: p.honra, faixa: fx.nome, efeito: fx.efeito, pct: ((p.honra + 8) / 16) * 100 },
    municaoMax: munMax, galoesMax: 3, rotulo: rotulo(p), avisos,
  }
}

// ───────────────────────────── evolução (cap. 9)
export interface RequisitosNivel {
  nivel: number
  caracteristicas: string
  ivh: boolean
  subclasse: boolean
  estilo: boolean
  cristal: boolean
  especializacoes: number
}
export function requisitosNivel(p: Personagem, n: number, comCristal = true): RequisitosNivel {
  const c = CLASSE[p.classe!]
  return {
    nivel: n,
    caracteristicas: c.niveis[n] ?? '—',
    ivh: c.ivh.includes(n),
    subclasse: c.subclasses.nivel === n,
    estilo: c.estilo === n,
    cristal: comCristal && n % 2 === 0, // 9.5: um Cristal Sentinela a cada nível par
    especializacoes: c.especializacao?.includes(n) ? 2 : 0,
  }
}

export function pacoteEntrada(nivel: number) {
  return [...PACOTE_ENTRADA].reverse().find((x) => nivel >= x.nivel) ?? PACOTE_ENTRADA[0]
}

export interface EscolhasNivel {
  ivh?: Ivh
  cristal?: EscolhaCristal
  subclasse?: string
  estilo?: string
  especializacoes?: string[]
  /** resultado do Dado de Vida rolado para este nível (fichas com PV rolado) */
  pvRolagem?: number
}
export interface Mudanca {
  rotulo: string
  antes: string
  depois: string
}

/** R-9.4 · sobe um nível e devolve a ficha nova com a lista "antes → depois". */
export function subirNivel(p: Personagem, e: EscolhasNivel): { p: Personagem; mudancas: Mudanca[] } {
  const antes = derivar(p)
  const n = p.nivel + 1
  const q: Personagem = JSON.parse(JSON.stringify(p))
  q.nivel = n
  if (e.ivh) q.ivh.push({ ...e.ivh, nivel: n })
  if (e.cristal) q.cristais.push({ nivel: n, escolha: e.cristal })
  if (e.subclasse) q.subclasse = e.subclasse
  if (e.estilo) q.estilo = e.estilo
  if (e.especializacoes) q.especializacoes.push(...e.especializacoes)
  if (e.pvRolagem != null) {
    q.pvRolagens = [...(q.pvRolagens ?? [])]
    q.pvRolagens[n - 2] = e.pvRolagem
  }
  const depois = derivar(q)
  q.estado.pv = Math.min(depois.pvMax, p.estado.pv + (depois.pvMax - antes.pvMax))
  q.estado.pep = Math.min(depois.pepMax, p.estado.pep + (depois.pepMax - antes.pepMax))
  q.estado.dv = Math.min(n, p.estado.dv + 1)
  q.historico.unshift({ quando: new Date().toISOString(), texto: `Subiu ao nível ${n} na Base Tycho` })
  q.atualizadoEm = new Date().toISOString()

  const mud: Mudanca[] = []
  const cmp = (rot: string, a: string | number, b: string | number) => { if (String(a) !== String(b)) mud.push({ rotulo: rot, antes: String(a), depois: String(b) }) }
  cmp('Nível', p.nivel, n)
  cmp('Proficiência', sinal(antes.prof), sinal(depois.prof))
  cmp('PV', antes.pvMax, depois.pvMax)
  cmp('PEP', antes.pepMax, depois.pepMax)
  cmp('CA', antes.ca, depois.ca)
  for (const a of ATRS) cmp(a, antes.atr[a] ?? '—', depois.atr[a] ?? '—')
  depois.ataques.forEach((at, i) => { const o = antes.ataques.find((x) => x.id === at.id) ?? antes.ataques[i]; if (o) cmp(at.nome, `${sinal(o.bonus)} · ${o.dano}`, `${sinal(at.bonus)} · ${at.dano}`) })
  cmp('CD da granada', antes.cdArma, depois.cdArma)
  if (depois.cdProtocolo != null) cmp('CD de protocolo', antes.cdProtocolo ?? '—', depois.cdProtocolo)
  if (depois.cca) cmp('Células Argent', antes.cca ?? '—', depois.cca)
  cmp('Percepção passiva', antes.percepcaoPassiva, depois.percepcaoPassiva)
  cmp('Execução', antes.execucao, depois.execucao)
  const feats = CLASSE[q.classe!].niveis[n]
  if (feats && feats !== '—') mud.push({ rotulo: 'Características', antes: '', depois: feats })
  return { p: q, mudancas: mud }
}

/** Fecha a criação: recursos cheios e munição inicial (Apêndice B, passos 5–8). */
export function selar(p: Personagem): Personagem {
  const q: Personagem = JSON.parse(JSON.stringify(p))
  const dd = derivar(q)
  q.honra = q.raca ? RACA[q.raca].honra : 0
  q.estado = { pv: dd.pvMax, pvTemp: 0, pep: dd.pepMax, dv: q.nivel, municao: municaoInicial(q), galoes: 1, condicoes: [] }
  q.status = 'aguardando'
  q.historico.unshift({ quando: new Date().toISOString(), texto: `Registrado no nível ${q.nivel} · kit ${q.classe ? CLASSE[q.classe].nome : ''}` })
  q.atualizadoEm = new Date().toISOString()
  return q
}

/** Validação do assistente: o que falta em cada passo (id do passo → mensagem). */
export function pendencia(p: Personagem, passo: string): string | null {
  const c = p.classe ? CLASSE[p.classe] : null
  switch (passo) {
    case 'raca':
      if (!p.raca) return 'escolha uma raça'
      if (p.raca === 'demonio' && !p.racaOpcoes.linhagem) return 'escolha a linhagem'
      if (p.raca === 'ciborgue' && (!p.racaOpcoes.baseCiborgue || !p.racaOpcoes.atributoCiborgue)) return 'defina base e atributo do Ciborgue'
      if (p.raca === 'ciborgue' && !p.racaOpcoes.reservatorio) return 'escolha a munição do Reservatório Interno'
      if (p.raca === 'sentinela' && !p.racaOpcoes.reliquia) return 'escolha a Relíquia Ancestral'
      return null
    case 'origem':
      return null
    case 'classe':
      if (!c) return 'escolha uma classe'
      if (c.subclasses.nivel === 1 && !p.subclasse) return `escolha ${c.subclasses.rotulo.toLowerCase()}`
      if (c.estilo === 1 && !p.estilo) return 'escolha o Estilo de Combate'
      return null
    case 'atributos': {
      const faltam = ATRS.filter((a) => p.atributosBase[a] == null).length
      if (faltam) return faltam === 1 ? 'falta 1 atributo' : `faltam ${faltam} atributos`
      if (p.metodo === 'compra27' && custoCompra(p.atributosBase) !== 27) return `gaste exatamente 27 pontos (${custoCompra(p.atributosBase)} usados)`
      return null
    }
    case 'antecedente': {
      if (!p.antecedente) return 'escolha um antecedente'
      const repetidas = sobreposicaoRacaAntecedente(p)
      const faltam = repetidas.length - trocasValidas(p).length
      if (faltam > 0) return `escolha ${faltam} perícia${faltam > 1 ? 's' : ''} no lugar de ${repetidas.map((s) => PERICIA[s].nome).join(' e ')}`
      return null
    }
    case 'pericias': {
      if (!c) return 'escolha a classe antes'
      if (p.raca === 'humano' && p.pericias.raca.length < 1) return 'escolha a perícia de Habilidoso'
      const fora = new Set([...periciasFixasRaca(p), ...(p.antecedente ? ANTECEDENTE[p.antecedente].pericias : []), ...trocasValidas(p)])
      const repetida = [...p.pericias.raca.filter((s) => fora.has(s)), ...p.pericias.classe.filter((s) => fora.has(s) || p.pericias.raca.includes(s))]
      if (repetida.length) return `${PERICIA[repetida[0]].nome} já vem de outra fonte: escolha outra`
      if (p.pericias.classe.length !== c.nPericias) return `escolha ${c.nPericias} perícias da classe (${p.pericias.classe.length} marcadas)`
      if (c.especializacao?.includes(1) && p.especializacoes.length < 2) return 'marque 2 Especializações'
      return null
    }
    case 'protocolos': {
      const lim = limitesProtocolos(p)
      if (!lim) return null
      const disp = new Set(protocolosDisponiveis(p))
      const invalido = p.protocolos.find((id) => !disp.has(id))
      if (invalido) return `${PROTOCOLO[invalido]?.nome ?? invalido} não está na lista da classe ou passa do nível`
      const truques = p.protocolos.filter((id) => PROTOCOLO[id].nivel === 0).length
      const outros = p.protocolos.length - truques
      if (truques !== lim.truques) return `escolha ${lim.truques} truques (${truques} marcados)`
      if (outros !== lim.protocolos) return `escolha ${lim.protocolos} protocolos (${outros} marcados)`
      return null
    }
    default:
      return null
  }
}

// ───────────────────────────── protocolos (Guia cap. 8; Manual R-8.2 e R-8.3)
/** Lista da classe (ou do arquétipo de terço) que vale para a ficha. */
export function listaProtocolos(p: Personagem): ListaProtocolo | null {
  if (!p.classe || !CLASSE[p.classe].conj) return null
  if (p.classe === 'fuzileiro') return p.subclasse === 'Soldado Tecnológico' ? 'soldado_tecnologico' : null
  if (p.classe === 'infiltrador') return p.subclasse === 'Hacker' ? 'hacker' : null
  return p.classe as ListaProtocolo
}

/** Quantos truques e protocolos a ficha escolhe no nível atual, e o nível máximo de protocolo (R-8.3). */
export function limitesProtocolos(p: Personagem): { truques: number; protocolos: number; nivelMax: number; modo: 'conhecidos' | 'preparados' } | null {
  if (!listaProtocolos(p) || !conjuraNoNivel(p)) return null
  const d = derivar(p)
  if (!d.conj || !d.cca) return null
  const conj = CLASSE[p.classe!].conj!
  const nivelMax = conj.tipo === 'pacto' ? Number(d.cca.match(/(\d)º/)?.[1] ?? 1) : d.cca.split('·').length
  const truques = d.conj.truques ?? 0
  if (d.conj.conhecidas != null) return { truques, protocolos: d.conj.conhecidas, nivelMax, modo: 'conhecidos' }
  const metade = p.classe === 'guardiao'
  return { truques, protocolos: Math.max(1, d.mod[conj.atr] + (metade ? Math.floor(p.nivel / 2) : p.nivel)), nivelMax, modo: 'preparados' }
}

/** Ids que o seletor oferece: truques e protocolos da lista até o nível máximo acessível. */
export function protocolosDisponiveis(p: Personagem): string[] {
  const lista = listaProtocolos(p)
  const lim = limitesProtocolos(p)
  if (!lista || !lim) return []
  const niveis = LISTAS_PROTOCOLOS[lista]
  const ids: string[] = []
  for (let n = 0; n <= lim.nivelMax; n++) if (n > 0 || lim.truques > 0) ids.push(...(niveis[n] ?? []))
  return [...new Set(ids)]
}

// ───────────────────────────── marcos de capítulo (Manual R-9.1 e R-9.2)
export interface RegistroPM {
  id: string
  fonte: FontePM | 'ajuste'
  pm: number
  quando: string
  nota?: string
}
/** Soma o capítulo: secundários contam até 3, segredos maiores até 2; o total nunca fica negativo. */
export function somaPM(registro: RegistroPM[]): number {
  const usados: Partial<Record<FontePM, number>> = {}
  let total = 0
  for (const r of registro) {
    if (r.fonte === 'ajuste') { total += r.pm; continue }
    const max = FONTES_PM[r.fonte].max
    usados[r.fonte] = (usados[r.fonte] ?? 0) + 1
    if (max == null || usados[r.fonte]! <= max) total += FONTES_PM[r.fonte].pm
  }
  return Math.max(0, total)
}
/** 1 nível (2 com 25 PM ou mais); o que passaria do teto do ato ou do 20º vira 1 Cristal Sentinela por personagem. */
export function encerrarCapitulo({ nivelGrupo, ato, pm }: { nivelGrupo: number; ato: Ato; pm: number }) {
  const ganho = pm >= PM_DOIS_NIVEIS ? 2 : 1
  const teto = Math.min(TETO_ATO[ato] ?? 20, 20)
  const niveis = Math.max(0, Math.min(ganho, teto - nivelGrupo))
  return { niveis, cristais: ganho - niveis, nivelFinal: nivelGrupo + niveis }
}

// ───────────────────────────── ameaças (Manual R-10.2, R-10.5, R-11.2 e R-11.3)
const linhaND = (nd: string) => TABELA_ND.find((l) => l.nd === String(nd).trim()) ?? null
export const grauDoND = (nd: string): Grau | null => linhaND(nd)?.grau ?? null
export const xpDoND = (nd: string): number | null => linhaND(nd)?.xp ?? null
export const profDoND = (nd: string): number | null => linhaND(nd)?.prof ?? null
/** Vacilante com 15% dos PV (arredondado para cima), só até o grau Capitão. */
export function limiarVacilante(pv: number, grau: Grau): number | null {
  return GRAUS.indexOf(grau) <= GRAUS.indexOf('Capitão') ? Math.ceil(pv * 0.15) : null
}
/** Galões da motosserra pelo grau (Escala de Ameaça); Capitão ou superior é imune. */
export function custoMotosserra(grau: Grau): string {
  const i = GRAUS.indexOf(grau)
  return i <= 1 ? '1 galão' : i <= 3 ? '2 galões' : i === 4 ? '3 galões' : 'Imune'
}
/** Tudo o que sai do ND (e dos PV) de uma ameaça. */
export function derivarInimigo(i: Pick<Inimigo, 'nd' | 'pv'>) {
  const grau = grauDoND(i.nd)
  return {
    grau, xp: xpDoND(i.nd), prof: profDoND(i.nd),
    vacilante: grau ? limiarVacilante(i.pv, grau) : null,
    motosserra: grau ? custoMotosserra(grau) : '—',
  }
}
/** Validação da ficha de ameaça: erros impedem salvar; avisos só lembram o Manual. */
export function validarInimigo(i: Inimigo): { erros: string[]; avisos: string[] } {
  const erros: string[] = []
  const avisos: string[] = []
  const d = derivarInimigo(i)
  if (!i.nome.trim()) erros.push('Dê um nome à ameaça.')
  if (!d.grau) erros.push(`ND ${i.nd} não existe na tabela (0 a 30).`)
  else if (i.grau !== d.grau) erros.push(`Grau ${i.grau} não corresponde ao ND ${i.nd} (${d.grau}).`)
  if (!(i.pv > 0)) erros.push('PV precisa ser maior que 0.')
  if (!(i.ca > 0)) erros.push('CA precisa ser maior que 0.')
  for (const a of ATRS) {
    const v = i.atributos[a]
    if (!(v >= 1 && v <= 30)) erros.push(`${a} ${v} fora de 1–30.`)
  }
  if (d.grau && GRAUS.indexOf(d.grau) >= GRAUS.indexOf('Médio') && !i.pontoFraco.alvo && !/Bruto/.test(i.papel)) avisos.push('Do grau Médio para cima, o Manual pede um Ponto Fraco (exceto Brutos simples).')
  const linha = linhaND(i.nd)
  if (linha && (i.pv < linha.pv[0] * 0.5 || i.pv > linha.pv[1] * 1.5)) avisos.push(`PV ${i.pv} longe da faixa do ND ${i.nd} (${linha.pv[0]}–${linha.pv[1]}).`)
  return { erros, avisos }
}
/** Ficha nova de ameaça (ND 1/4), com os derivados já certos. */
export function inimigoVazio(): Inimigo {
  return {
    id: 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: '', original: '', faccao: 'Infernal', tipo: 'Corruptor (demônio)',
    tamanho: 'Médio', papel: 'Forragem', grau: 'Extra-baixo', nd: '1/4', xp: 50, prof: 2, ca: 13, caFonte: '', pv: 0, pvDados: '',
    deslocamento: '9 m', vacilante: '', motosserra: '1 galão', sentidos: '', atributos: { FOR: 10, DES: 10, CON: 10, INT: 10, SAB: 10, CAR: 10 },
    tr: '', pericias: '', resistencias: '', imunidades: '', vulnerabilidades: '', imuneCondicoes: '', idiomas: '',
    tracos: [], acoes: [], reacoes: [], acoesChefe: [], fases: [], pontoFraco: { alvo: '', armaIdeal: '', efeito: '' },
    espolio: '', nota: '', lore: '', taticas: '', img: null, modelo: null, revelado: { ficha: false, lore: false, taticas: false, pontoFraco: false },
  }
}

export { ESTILOS }
