// @vitest-environment happy-dom
// Migrado de livro.vue.test.ts: os mesmos casos e asserções, agora contra as telas React/Next.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { abrir as abrirApp, router, type Tela } from './util/abrir'
import { DOMWrapper, flushPromises } from './util/dom'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))
import { resetar, store } from '@/store'
import {
  acharCapitulo, analisarRevisao, capitulosDoAto, criarAto, criarCapitulo, editarCapitulo, limparMarcas, moverCapitulo,
  pacoteDaSessao, publicarRevisao, registrarNota, removerAto, removerCapitulo, rotaCapitulo,
} from '@/lib/livro'
import { apagarMidia, lerMidia, salvarMidia } from '@/lib/midia'
import { exportarCampanha, importarCampanha } from '@/lib/pacote'

let tela: Tela | null = null
async function abrir(caminho: string) {
  tela = await abrirApp(caminho)
  return tela
}
const texto = (w: DOMWrapper) => w.text().replace(/\s+/g, ' ')
const botao = (w: DOMWrapper, t: string) => w.findAll('button').find((b) => b.text().includes(t))!

beforeEach(() => {
  resetar()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  tela?.unmount()
  tela = null
  vi.restoreAllMocks()
})

describe('livro · atos e capítulos', () => {
  it('cria atos com numeração romana e capítulos numerados na campanha inteira', () => {
    const a1 = criarAto({ titulo: 'Ecos' })
    const a2 = criarAto()
    expect([a1.numero, a2.numero]).toEqual(['I', 'II'])
    const c1 = criarCapitulo(a1.id)
    const c2 = criarCapitulo(a1.id)
    const c3 = criarCapitulo(a2.id)
    expect([c1.numero, c2.numero, c3.numero]).toEqual([1, 2, 3])
    expect(c1).toMatchObject({ titulo: '', status: 'selado', publicado: false, texto: '', capa: null })
    expect(rotaCapitulo(c3)).toBe('/livro/ato-ii/capitulo-3')
    expect(acharCapitulo('ato-ii', 'capitulo-3')!.id).toBe(c3.id)
  })

  it('reordena, edita e apaga', () => {
    const a = criarAto()
    const c1 = criarCapitulo(a.id)
    const c2 = criarCapitulo(a.id)
    moverCapitulo(c2.id, -1)
    expect(capitulosDoAto(a.id, 'mestre').map((c) => c.id)).toEqual([c2.id, c1.id])
    editarCapitulo(c1.id, { titulo: 'O Silo Calado', status: 'concluido' })
    expect(store.livro.capitulos.find((c) => c.id === c1.id)).toMatchObject({ titulo: 'O Silo Calado', status: 'concluido' })
    removerCapitulo(c2.id)
    expect(capitulosDoAto(a.id, 'mestre')).toHaveLength(1)
    removerAto(a.id)
    expect(store.livro).toMatchObject({ atos: [], capitulos: [] })
  })

  it('jogador só vê capítulos publicados', () => {
    const a = criarAto()
    const c1 = criarCapitulo(a.id)
    criarCapitulo(a.id)
    editarCapitulo(c1.id, { publicado: true })
    expect(capitulosDoAto(a.id, 'jogador').map((c) => c.id)).toEqual([c1.id])
    expect(capitulosDoAto(a.id, 'mestre')).toHaveLength(2)
  })
})

describe('livro · Escriba (notas, pacote, revisão)', () => {
  it('pacote da sessão leva as notas públicas e nunca as secretas', () => {
    const c = criarCapitulo(criarAto().id)
    editarCapitulo(c.id, { titulo: 'O Silo Calado' })
    registrarNota(c.id, { local: 'Silo 4', oque: 'O grupo desceu ao silo.', fala: '', autor: '', secreta: false })
    registrarNota(c.id, { local: 'Silo 4', oque: 'Algo observa do fosso.', fala: '', autor: '', secreta: true })
    const pac = pacoteDaSessao(c.id)
    expect(pac).toContain('Capítulo 1')
    expect(pac).toContain('O grupo desceu ao silo.')
    expect(pac).not.toContain('Algo observa')
    expect(pac).toContain('[SEGREDOS] 1 (nunca usar)')
  })

  it('revisão acha fatos, falas e lacunas; publicar limpa as marcas e preenche as lacunas', () => {
    const colado = 'O pátio ardia. [FATO: Execução, 21:14] O Cavaleiro caiu.\n\nEla gritou [FALA: “Ninguém fica para trás.”, Vera].\n\n[LACUNA: como saíram da sala?] Do outro lado, o ar pesava.'
    const r = analisarRevisao(colado)
    expect(r).toEqual({ fatos: 1, falas: 1, lacunas: ['como saíram da sala?'] })
    expect(limparMarcas(colado, ['Arrombaram a porta.'])).toBe('O pátio ardia. O Cavaleiro caiu.\n\nEla gritou “Ninguém fica para trás.”.\n\nArrombaram a porta. Do outro lado, o ar pesava.')
    const c = criarCapitulo(criarAto().id)
    expect(() => publicarRevisao(c.id, colado, [])).toThrow('lacuna')
    publicarRevisao(c.id, colado, ['Arrombaram a porta.'])
    expect(store.livro.capitulos[0]).toMatchObject({ publicado: true })
    expect(store.livro.capitulos[0].texto).not.toContain('[')
  })

  it('publicar a revisão mantém as imagens que o Mestre já tinha posto no texto', () => {
    const c = criarCapitulo(criarAto().id)
    editarCapitulo(c.id, { texto: 'Rascunho antigo.\n\n[[img:m1|mapa do silo]]\n\nMais texto.' })
    publicarRevisao(c.id, 'Texto novo do Escriba.', [])
    expect(store.livro.capitulos[0].texto).toBe('Texto novo do Escriba.\n\n[[img:m1|mapa do silo]]\n')
  })
})

describe('livro · imagens no IndexedDB', () => {
  it('guarda, lê e apaga uma imagem pelo id', async () => {
    const blob = new Blob(['abc'], { type: 'image/jpeg' })
    const id = await salvarMidia(blob, 'capa.jpg')
    expect(id).toMatch(/^m/)
    const lido = await lerMidia(id)
    expect(lido?.nome).toBe('capa.jpg')
    await apagarMidia(id)
    expect(await lerMidia(id)).toBeNull()
  })
})

describe('livro · exportar e importar a campanha (JSON)', () => {
  it('pacote dos jogadores leva só o que foi publicado e revelado, sem fichas de ameaça', async () => {
    const a = criarAto({ titulo: 'Ecos' })
    const pub = criarCapitulo(a.id)
    criarCapitulo(a.id)
    editarCapitulo(pub.id, { titulo: 'O Silo', publicado: true, texto: 'Era uma vez.' })
    registrarNota(pub.id, { local: '', oque: 'nota do Mestre', fala: '', autor: '', secreta: false })
    store.bestiario.find((i) => i.id === 'imp')!.revelado = { ficha: true, lore: true, taticas: false, pontoFraco: false }
    store.bestiario.find((i) => i.id === 'imp')!.lore = 'Pequenos e rápidos.'
    const pac = await exportarCampanha({ paraJogadores: true })
    expect(pac.formato).toBe('portal-argent/campanha')
    expect(pac.livro.capitulos.map((c) => c.titulo)).toEqual(['O Silo'])
    expect(JSON.stringify(pac)).not.toContain('nota do Mestre')
    expect(pac.codex.map((e) => e.id)).toEqual(['imp'])
    const imp = pac.codex[0] as unknown as Record<string, unknown>
    expect(imp.lore).toBe('Pequenos e rápidos.')
    for (const proibido of ['pv', 'ca', 'atributos', 'acoes', 'nota', 'taticas', 'pontoFraco']) expect(imp, proibido).not.toHaveProperty(proibido)
  })

  it('importar no aparelho do jogador traz livro e Codex e mantém as fichas locais', async () => {
    const a = criarAto({ titulo: 'Ecos' })
    const c = criarCapitulo(a.id)
    editarCapitulo(c.id, { titulo: 'O Silo', publicado: true })
    store.campanha.titulo = 'Portões'
    const pac = JSON.parse(JSON.stringify(await exportarCampanha({ paraJogadores: true })))
    resetar()
    const r = await importarCampanha(pac)
    expect(r.capitulos).toBe(1)
    expect(store.campanha.titulo).toBe('Portões')
    expect(store.livro.capitulos[0].titulo).toBe('O Silo')
    expect(store.combatentes).toEqual([])
  })

  it('recusa arquivo que não é do Portal', async () => {
    await expect(importarCampanha({ formato: 'outra-coisa' })).rejects.toThrow('não é um arquivo de campanha')
  })
})

describe('livro · telas', () => {
  it('jogador sem capítulos vê o estado vazio e pode importar o arquivo do Mestre', async () => {
    const w = await abrir('/livro')
    expect(texto(w)).toContain('O Livro ainda está em branco')
    expect(w.find('input[type="file"][aria-label="Importar campanha"]').exists()).toBe(true)
    expect(botao(w, 'Novo ato')).toBeUndefined()
  })

  it('o Mestre cria ato e capítulo, edita e publica; o jogador passa a ver', async () => {
    store.papel = 'mestre'
    const w = await abrir('/livro')
    await botao(w, 'Novo ato').trigger('click')
    expect(store.livro.atos).toHaveLength(1)
    await botao(w, 'Novo capítulo').trigger('click')
    expect(store.livro.capitulos).toHaveLength(1)
    await flushPromises()
    await vi.dynamicImportSettled() // a página do capítulo é carregada sob demanda
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/livro/ato-i/capitulo-1')
    await w.find('#cap-titulo').setValue('O Silo Calado')
    await w.find('#cap-texto').setValue('Primeiro parágrafo.\n\nSegundo parágrafo.')
    await w.find('#cap-status').setValue('em_curso')
    await botao(w, 'Publicar para os jogadores').trigger('click')
    expect(store.livro.capitulos[0]).toMatchObject({ titulo: 'O Silo Calado', status: 'em_curso', publicado: true })
    store.papel = 'jogador'
    await flushPromises()
    expect(texto(w)).toContain('Segundo parágrafo.')
    expect(w.find('#cap-titulo').exists()).toBe(false)
  })

  it('capítulo não publicado fica selado para o jogador', async () => {
    const c = criarCapitulo(criarAto().id)
    editarCapitulo(c.id, { titulo: 'Segredo', texto: 'Não leia.' })
    const w = await abrir(rotaCapitulo(c))
    expect(texto(w)).toContain('Selado')
    expect(texto(w)).not.toContain('Não leia.')
  })

  it('Crônica mostra o capítulo em curso, os objetivos revelados e o PM só se o Mestre liberar', async () => {
    const c = criarCapitulo(criarAto({ titulo: 'Ecos' }).id)
    editarCapitulo(c.id, { titulo: 'O Silo', status: 'em_curso', publicado: true, resumo: 'Descida ao silo.', local: 'Silo 4',
      objetivos: [{ id: 'o1', texto: 'Achar o sinal', cumprido: true, revelado: true }, { id: 'o2', texto: 'Segredo', cumprido: false, revelado: false }] })
    const w = await abrir('/cronica')
    const t = texto(w)
    expect(t).toContain('O Silo')
    expect(t).toContain('Achar o sinal')
    expect(t).not.toContain('Segredo')
    expect(t).not.toContain('Pontos de Marco')
    store.campanha.marcos.visivel = true
    await flushPromises()
    expect(texto(w)).toContain('Pontos de Marco')
  })

  it('Escriba: notas e revisão viram páginas reais para o Mestre', async () => {
    store.papel = 'mestre'
    criarCapitulo(criarAto().id)
    const w = await abrir('/comando/notas')
    await w.find('#n-oque').setValue('O grupo desceu ao silo.')
    await botao(w, 'Registrar nota').trigger('click')
    expect(store.livro.notas).toHaveLength(1)
    expect(texto(w)).toContain('O grupo desceu ao silo.')
  })
})
