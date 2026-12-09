import { store, type AtoLivro, type Capitulo, type NotaCena } from '@/store'

/**
 * Livro da campanha: o Mestre cria atos e capítulos, publica para os jogadores e usa o Escriba
 * (notas de cena → pacote → texto colado → revisão das marcas) para preencher o texto.
 */
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const novoId = (pre: string) => pre + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function criarAto(dados: Partial<AtoLivro> = {}): AtoLivro {
  const usados = new Set(store.livro.atos.map((a) => a.numero))
  const a: AtoLivro = { id: novoId('a'), numero: dados.numero ?? ROMANOS.find((r) => !usados.has(r)) ?? String(store.livro.atos.length + 1), titulo: dados.titulo ?? '' }
  store.livro.atos.push(a)
  return store.livro.atos.at(-1)!
}
export function editarAto(id: string, patch: Partial<AtoLivro>) {
  const a = store.livro.atos.find((x) => x.id === id)
  if (a) Object.assign(a, patch)
}
/** Apaga o ato e os capítulos dele. */
export function removerAto(id: string) {
  const caps = new Set(store.livro.capitulos.filter((c) => c.atoId === id).map((c) => c.id))
  store.livro.atos = store.livro.atos.filter((a) => a.id !== id)
  store.livro.capitulos = store.livro.capitulos.filter((c) => c.atoId !== id)
  store.livro.notas = store.livro.notas.filter((n) => !n.capituloId || !caps.has(n.capituloId))
}
export function moverAto(id: string, delta: number) {
  const i = store.livro.atos.findIndex((a) => a.id === id)
  const j = i + delta
  if (i < 0 || j < 0 || j >= store.livro.atos.length) return
  const lista = [...store.livro.atos]
  ;[lista[i], lista[j]] = [lista[j], lista[i]]
  store.livro.atos = lista
}

/** Capítulo novo: número seguinte na campanha inteira (o design numera os capítulos de ponta a ponta). */
export function criarCapitulo(atoId: string): Capitulo {
  const numero = Math.max(0, ...store.livro.capitulos.map((c) => c.numero)) + 1
  const ordem = Math.max(0, ...store.livro.capitulos.filter((c) => c.atoId === atoId).map((c) => c.ordem)) + 1
  const c: Capitulo = {
    id: novoId('c'), atoId, numero, ordem, titulo: '', resumo: '', local: '', status: 'selado', publicado: false, capa: null,
    texto: '', objetivos: [], atualizadoEm: new Date().toISOString(),
  }
  store.livro.capitulos.push(c)
  return store.livro.capitulos.at(-1)!
}
export function editarCapitulo(id: string, patch: Partial<Capitulo>) {
  const c = store.livro.capitulos.find((x) => x.id === id)
  if (c) Object.assign(c, patch, { atualizadoEm: new Date().toISOString() })
}
export function removerCapitulo(id: string) {
  store.livro.capitulos = store.livro.capitulos.filter((c) => c.id !== id)
  store.livro.notas = store.livro.notas.filter((n) => n.capituloId !== id)
}
/** Sobe ou desce o capítulo dentro do ato. */
export function moverCapitulo(id: string, delta: number) {
  const c = store.livro.capitulos.find((x) => x.id === id)
  if (!c) return
  const irmaos = capitulosDoAto(c.atoId, 'mestre')
  const i = irmaos.findIndex((x) => x.id === id)
  const outro = irmaos[i + delta]
  if (!outro) return
  ;[c.ordem, outro.ordem] = [outro.ordem, c.ordem]
}
/** Jogador só vê o que foi publicado. */
export function capitulosDoAto(atoId: string, papel: 'jogador' | 'mestre'): Capitulo[] {
  return store.livro.capitulos.filter((c) => c.atoId === atoId && (papel === 'mestre' || c.publicado)).sort((a, b) => a.ordem - b.ordem)
}
export const atoDe = (c: Capitulo) => store.livro.atos.find((a) => a.id === c.atoId) ?? null
export function rotaCapitulo(c: Capitulo): string {
  const a = atoDe(c)
  return `/livro/ato-${slug(a?.numero ?? '0')}/capitulo-${c.numero}`
}
export function acharCapitulo(atoParam: string, capParam: string): Capitulo | null {
  const numero = Number(capParam.replace(/^capitulo-/, ''))
  return store.livro.capitulos.find((c) => c.numero === numero && `ato-${slug(atoDe(c)?.numero ?? '0')}` === atoParam) ?? null
}
/** Capítulo em curso (o último marcado assim), para a Crônica. */
export function capituloEmCurso(papel: 'jogador' | 'mestre'): Capitulo | null {
  const vis = store.livro.capitulos.filter((c) => papel === 'mestre' || c.publicado)
  return [...vis].reverse().find((c) => c.status === 'em_curso') ?? null
}

// ───────────────────────────── Escriba
export function registrarNota(capituloId: string | null, nota: Omit<NotaCena, 'id' | 'quando' | 'capituloId'>): NotaCena {
  const n: NotaCena = { id: novoId('n'), capituloId, quando: new Date().toISOString(), ...nota }
  store.livro.notas.push(n)
  return n
}
export function removerNota(id: string) {
  store.livro.notas = store.livro.notas.filter((n) => n.id !== id)
}
const hora = (iso: string) => new Date(iso).toTimeString().slice(0, 5)

/** Pacote para o Escriba: instrução, continuidade, cenas públicas. Segredos só entram como contagem. */
export function pacoteDaSessao(capituloId: string): string {
  const c = store.livro.capitulos.find((x) => x.id === capituloId)
  if (!c) return ''
  const notas = store.livro.notas.filter((n) => n.capituloId === capituloId)
  const publicas = notas.filter((n) => !n.secreta)
  const anteriores = store.livro.capitulos.filter((x) => x.publicado && x.numero < c.numero).map((x) => x.numero)
  const linhas = [
    `[INSTRUÇÃO] Escreva o Capítulo ${c.numero}${c.titulo ? ` · ${c.titulo}` : ''} a partir das cenas abaixo. Não invente fatos: o que faltar vira [LACUNA: pergunta].`,
    `[CONTINUIDADE] ${anteriores.length ? `capítulos ${anteriores.join(', ')}` : 'primeiro capítulo'}`,
    `[CENAS] ${publicas.length}`,
    ...publicas.map((n) => `- ${hora(n.quando)} · ${n.local ? n.local + ' · ' : ''}${n.oque}${n.fala ? ` · FALA: ${n.fala}${n.autor ? ` (${n.autor})` : ''}` : ''}`),
    `[SEGREDOS] ${notas.length - publicas.length} (nunca usar)`,
  ]
  return linhas.join('\n')
}

/** Conta as marcas do texto colado: [FATO: …], [FALA: “…”, Nome] e [LACUNA: pergunta]. */
export function analisarRevisao(texto: string) {
  return {
    fatos: (texto.match(/\[FATO:[^\]]*\]/g) ?? []).length,
    falas: (texto.match(/\[FALA:[^\]]*\]/g) ?? []).length,
    lacunas: [...texto.matchAll(/\[LACUNA:\s*([^\]]*)\]/g)].map((m) => m[1].trim()),
  }
}
/** As marcas somem ao publicar: fatos saem, falas ficam só com a citação, lacunas viram a resposta do Mestre. */
export function limparMarcas(texto: string, respostas: string[]): string {
  let i = 0
  return texto
    .replace(/\s?\[FATO:[^\]]*\]/g, '')
    .replace(/\[FALA:\s*(.+?),\s*[^,\]]+\]/g, '$1')
    .replace(/\[LACUNA:[^\]]*\]/g, () => respostas[i++]?.trim() ?? '')
}
/**
 * Aprova a revisão: precisa de todas as lacunas respondidas; grava o texto limpo e publica.
 * O texto novo substitui o anterior, mas as imagens que o Mestre já tinha inserido no texto continuam, no fim.
 */
export function publicarRevisao(capituloId: string, texto: string, respostas: string[]) {
  const { lacunas } = analisarRevisao(texto)
  if (lacunas.some((_, k) => !respostas[k]?.trim())) throw new Error('Preencha cada lacuna antes de publicar.')
  const limpo = limparMarcas(texto, respostas)
  const antes = store.livro.capitulos.find((c) => c.id === capituloId)?.texto ?? ''
  const imagens = (antes.match(/\[\[img:[^\]]+\]\]/g) ?? []).filter((m) => !limpo.includes(m))
  editarCapitulo(capituloId, { texto: imagens.length ? `${limpo.trimEnd()}\n\n${imagens.join('\n\n')}\n` : limpo, publicado: true })
}

/** Blocos de leitura: parágrafos e imagens [[img:id|legenda]]. */
export function blocosDoTexto(texto: string): ({ tipo: 'p'; texto: string } | { tipo: 'img'; id: string; legenda: string })[] {
  return texto.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => {
    const m = b.match(/^\[\[img:([^|\]]+)(?:\|([^\]]*))?\]\]$/)
    return m ? { tipo: 'img' as const, id: m[1], legenda: m[2] ?? '' } : { tipo: 'p' as const, texto: b }
  })
}
