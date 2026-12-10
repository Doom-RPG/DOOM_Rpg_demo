import { FONTES_PM, type Ato, type FontePM } from '@/rules/dados'
import { BESTIARIO_BASE, type Inimigo } from '@/rules/bestiario'
import { derivar, encerrarCapitulo, somaPM, type Genero, type Metodo, type Personagem, type RegistroPM } from '@/rules/motor'

/**
 * Estado do Portal (fase 1 do briefing: tudo guardado no próprio navegador).
 * Só dados-base são gravados; os derivados saem do motor de regras.
 * Imagens e modelos 3D ficam no IndexedDB (src/lib/midia.ts); aqui só os ids.
 */
export interface Campanha {
  ato: Ato
  capitulo: number
  titulo: string
  resumo: string
  nivelGrupo: number
  /** níveis liberados no Interlúdio em aberto */
  interludio: number
  /** método de atributos para fichas novas; travado = o jogador não escolhe */
  metodo: Metodo
  metodoTravado: boolean
  /** rerolagens permitidas (atributos e Dado de Vida); null = sem limite */
  limiteRerolagens: number | null
  proximaSessao: string
  proximaSessaoLonga: string
  desdeAUltima: string
  aviso: string
  aoVivo: boolean
  /** Pontos de Marco do capítulo atual (R-9.1) e dos capítulos encerrados */
  marcos: {
    registro: RegistroPM[]
    historico: { ato: Ato; capitulo: number; pm: number; niveis: number; cristais: number; quando: string }[]
    visivel: boolean
  }
  /** linhas da transmissão ao vivo (Crônica) */
  feed: { id: string; quando: string; texto: string }[]
  rancho: string
  prisao: { id: string; nome: string; infracao: string; pena: string }[]
}
export interface AtoLivro {
  id: string
  numero: string
  titulo: string
}
export interface Objetivo {
  id: string
  texto: string
  cumprido: boolean
  revelado: boolean
}
export interface Capitulo {
  id: string
  atoId: string
  numero: number
  ordem: number
  titulo: string
  resumo: string
  local: string
  status: 'selado' | 'em_curso' | 'concluido'
  publicado: boolean
  /** id da capa no IndexedDB */
  capa: string | null
  /** parágrafos separados por linha em branco; imagem no texto: [[img:id|legenda]] */
  texto: string
  objetivos: Objetivo[]
  atualizadoEm: string
}
export interface NotaCena {
  id: string
  capituloId: string | null
  quando: string
  local: string
  oque: string
  fala: string
  autor: string
  secreta: boolean
}
export interface Aliado {
  id: string
  nome: string
  epiteto: string
  lore: string
  img: string | null
  modelo: string | null
  revelado: boolean
}
export interface Estado {
  v: number
  papel: 'jogador' | 'mestre'
  som: boolean
  campanha: Campanha
  combatentes: Personagem[]
  rascunho: Personagem | null
  /** raça aberta a partir do passo 1 da Jornada */
  vindoDaJornada: boolean
  livro: { atos: AtoLivro[]; capitulos: Capitulo[]; notas: NotaCena[]; lidos: string[] }
  /** fichas de ameaça do Mestre (semeadas com as 31 do Manual) */
  bestiario: Inimigo[]
  aliados: Aliado[]
  /** modelos 3D enviados pelo Mestre para entradas sem ficha própria (colossos, combatentes): id da entrada → id da mídia */
  modelos: Record<string, string>
}

export const CHAVE = 'portal-argent/v1'
export const VERSAO = 2

export function campanhaVazia(): Campanha {
  return {
    ato: 'I', capitulo: 1, titulo: '', resumo: '', nivelGrupo: 1, interludio: 0,
    metodo: 'padrao', metodoTravado: false, limiteRerolagens: null,
    proximaSessao: '', proximaSessaoLonga: '', desdeAUltima: '', aviso: '', aoVivo: false,
    marcos: { registro: [], historico: [], visivel: false },
    feed: [], rancho: '', prisao: [],
  }
}

export function inicial(): Estado {
  return {
    v: VERSAO,
    papel: 'jogador',
    som: false,
    campanha: campanhaVazia(),
    combatentes: [],
    rascunho: null,
    vindoDaJornada: false,
    livro: { atos: [], capitulos: [], notas: [], lidos: [] },
    bestiario: JSON.parse(JSON.stringify(BESTIARIO_BASE)),
    aliados: [],
    modelos: {},
  }
}

// ───────────────────────────── migração
/** A campanha de exemplo da versão 1 (Ato II, Cap. 5, "A Fornalha de Kadingir"). */
const EXEMPLO_V1 = {
  ato: 'II', capitulo: 5, titulo: 'A Fornalha de Kadingir',
  resumo: 'O portal se abriu sobre a refinaria. Do outro lado, o calor tem voz.',
  desdeAUltima: 'O grupo cruzou o portal de Kadingir. A honra de Rhea subiu para Respeitada.',
  aviso: 'Tragam a ficha atualizada. Quem chegar sem munição, volta para o Rancho.',
}
const ehExemploV1 = (c: Record<string, unknown> | undefined) => !!c && Object.entries(EXEMPLO_V1).every(([k, v]) => c[k] === v)

/** Ficha de qualquer versão → ficha atual (gênero, PV rolado, protocolos do catálogo). */
export function migrarFicha(bruto: Record<string, any>): Personagem {
  const c = { ...bruto }
  if (!c.genero) c.genero = (c.tratamento === 1 ? 'feminino' : 'masculino') as Genero
  delete c.tratamento
  if (!Array.isArray(c.protocolos)) {
    const texto = typeof c.protocolos === 'string' ? c.protocolos.trim() : ''
    c.anotacoes = [c.anotacoes, texto ? `Protocolos anotados antes do catálogo:\n${texto}` : ''].filter(Boolean).join('\n\n')
    c.protocolos = []
  }
  c.anotacoes ??= ''
  c.pvMetodo ??= 'media'
  c.pvRolagens ??= []
  c.rolagensLog ??= []
  c.cristaisPendentes ??= 0
  return c as Personagem
}

/** Estado salvo (v1 ou v2) → estado atual. v1: tira a Rhea semeada e zera a campanha se ainda for a de exemplo. */
export function migrar(salvo: any): Estado {
  const base = inicial()
  if (!salvo || typeof salvo !== 'object' || (salvo.v !== 1 && salvo.v !== VERSAO)) return base
  const v1 = salvo.v === 1
  const campanha: Campanha = v1 && ehExemploV1(salvo.campanha)
    ? base.campanha
    : { ...base.campanha, ...salvo.campanha, marcos: { ...base.campanha.marcos, ...salvo.campanha?.marcos } }
  const combatentes = ((salvo.combatentes ?? []) as Record<string, any>[]).filter((c) => !(v1 && c.id === 'rhea-vance')).map(migrarFicha)
  return {
    ...base,
    ...(v1 ? {} : salvo),
    v: VERSAO,
    papel: salvo.papel === 'mestre' ? 'mestre' : 'jogador',
    som: !!salvo.som,
    campanha,
    combatentes,
    rascunho: salvo.rascunho ? migrarFicha(salvo.rascunho) : null,
    livro: { ...base.livro, ...(v1 ? {} : salvo.livro) },
    bestiario: !v1 && Array.isArray(salvo.bestiario) ? salvo.bestiario : base.bestiario,
    aliados: !v1 && Array.isArray(salvo.aliados) ? salvo.aliados : [],
    modelos: !v1 && salvo.modelos ? salvo.modelos : {},
  }
}

export function carregar(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (bruto) return migrar(JSON.parse(bruto))
  } catch {
    /* armazenamento indisponível: segue em memória */
  }
  return inicial()
}

// ───────────────────────────── ações
export interface Aviso {
  id: number
  texto: string
  erro: boolean
}

/**
 * As ações mutam o proxy do Valtio recebido (o `store` de index.ts).
 * Ficam separadas do proxy para os testes e a migração de dados usarem as mesmas funções puras.
 */
export function criarAcoes(store: Estado, avisos: Aviso[]) {
  const combatente = (id: string) => store.combatentes.find((c) => c.id === id) ?? null

  function salvarCombatente(p: Personagem) {
    p.atualizadoEm = new Date().toISOString()
    const i = store.combatentes.findIndex((c) => c.id === p.id)
    if (i >= 0) store.combatentes[i] = p
    else store.combatentes.push(p)
  }

  function removerCombatente(id: string) {
    store.combatentes = store.combatentes.filter((c) => c.id !== id)
  }

  /** Nível que o Interlúdio em aberto permite alcançar. */
  const nivelAlvo = () => Math.min(20, store.campanha.nivelGrupo + store.campanha.interludio)
  /** Quem está abaixo do nível do grupo (ou do alvo do Interlúdio) sobe pelo Interlúdio, um nível por vez. */
  const niveisPendentes = (p: Personagem) => (p.status === 'rascunho' ? 0 : Math.max(0, nivelAlvo() - p.nivel))

  function resetar() {
    Object.assign(store, inicial())
  }

  const resumoCombatente = (p: Personagem) => derivar(p)

  // ── Pontos de Marco (R-9.1 e R-9.2)
  const novoId = (pre: string) => pre + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

  function registrarPM(fonte: FontePM) {
    store.campanha.marcos.registro.push({ id: novoId('pm'), fonte, pm: FONTES_PM[fonte].pm, quando: new Date().toISOString() })
  }
  function ajustarPM(pm: number, nota = '') {
    if (!pm) return
    store.campanha.marcos.registro.push({ id: novoId('pm'), fonte: 'ajuste', pm, quando: new Date().toISOString(), nota: nota.trim() })
  }
  function removerPM(id: string) {
    store.campanha.marcos.registro = store.campanha.marcos.registro.filter((r) => r.id !== id)
  }
  const pmAtual = () => somaPM(store.campanha.marcos.registro)

  /** Encerra o capítulo: abre o Interlúdio com os níveis ganhos, distribui os Cristais do teto e avança o capítulo. */
  function encerrarCapituloAtual() {
    const c = store.campanha
    const pm = pmAtual()
    const r = encerrarCapitulo({ nivelGrupo: nivelAlvo(), ato: c.ato, pm })
    c.marcos.historico.unshift({ ato: c.ato, capitulo: c.capitulo, pm, niveis: r.niveis, cristais: r.cristais, quando: new Date().toISOString() })
    c.interludio += r.niveis
    if (r.cristais) for (const p of store.combatentes) if (p.status !== 'rascunho') p.cristaisPendentes = (p.cristaisPendentes ?? 0) + r.cristais
    for (const cap of store.livro.capitulos) if (cap.numero === c.capitulo && cap.status === 'em_curso') cap.status = 'concluido'
    c.capitulo += 1
    c.marcos.registro = []
    avisar(r.niveis ? `Capítulo encerrado: ${pm} PM, +${r.niveis} ${r.niveis > 1 ? 'níveis' : 'nível'} no Interlúdio.` : `Capítulo encerrado: ${pm} PM.`)
    if (r.cristais) avisar(`Teto do Ato ${c.ato}: ${r.cristais} Cristal(is) Sentinela para cada combatente.`)
    return r
  }

  // ── avisos (toasts)
  // Duração cresce com o texto (60 ms por letra, mínimo 4,2 s); hover/foco pausa; há botão de fechar (WCAG 2.2.1).
  let seq = 0
  const timers = new Map<number, ReturnType<typeof setTimeout>>()
  const duracao = (texto: string) => Math.max(4200, texto.length * 60)
  function fecharAviso(id: number) {
    clearTimeout(timers.get(id))
    timers.delete(id)
    const i = avisos.findIndex((a) => a.id === id)
    if (i >= 0) avisos.splice(i, 1)
  }
  function agendar(id: number, ms: number) {
    clearTimeout(timers.get(id))
    timers.set(id, setTimeout(() => fecharAviso(id), ms))
  }
  function avisar(texto: string, erro = false) {
    const id = ++seq
    avisos.push({ id, texto, erro })
    agendar(id, duracao(texto))
  }
  /** Mouse em cima ou foco no aviso: ele não some enquanto o jogador lê. */
  function pausarAviso(id: number) {
    clearTimeout(timers.get(id))
    timers.delete(id)
  }
  /** Ao sair, recomeça a contagem cheia (o jogador estava lendo). */
  function retomarAviso(id: number) {
    const a = avisos.find((x) => x.id === id)
    if (a) agendar(id, duracao(a.texto))
  }

  return {
    combatente, salvarCombatente, removerCombatente, nivelAlvo, niveisPendentes, resetar, resumoCombatente,
    registrarPM, ajustarPM, removerPM, pmAtual, encerrarCapituloAtual, avisar, fecharAviso, pausarAviso, retomarAviso,
  }
}

/** Grava o estado no localStorage; cota cheia ou armazenamento indisponível: mantém em memória. */
export function gravar(s: Estado) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(s))
  } catch {
    /* imagens vão para o IndexedDB, não para cá */
  }
}
