// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import App from '@/App.vue'
import { router } from '@/router'
import { derivar, novoPersonagem } from '@/rules/motor'
import { avisos, resetar, store } from '@/store'

let tela: VueWrapper

async function abrirJornada() {
  await router.push('/recrutamento/jornada')
  await router.isReady()
  tela = mount(App, { global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  await vi.dynamicImportSettled()
  await flushPromises()
}
const texto = () => tela.text().replace(/\s+/g, ' ')
const clicar = (seletor: string, rotulo: string) => tela.findAll(seletor).find((b) => b.text().includes(rotulo))!.trigger('click')
const selar = () => clicar('button', 'Selar escolha')
const falta = () => tela.find('.c-alerta[role="status"]').text()
const bloco = (titulo: string) => tela.findAll('div.pn').find((d) => d.text().includes(titulo))!
async function atribuir(valor: number, atributo: string) {
  await tela.findAll('button.val').find((b) => b.text() === String(valor) && !b.classes('used'))!.trigger('click')
  await tela.find(`button.slot[aria-label="${atributo}"]`).trigger('click')
}

beforeEach(() => {
  resetar()
  avisos.splice(0)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  tela?.unmount()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Jornada · criação completa pelo assistente', () => {
  it('cria a Rhea Vance (caso C-1) do passo 1 ao Juramento', async () => {
    store.campanha.nivelGrupo = 1
    store.campanha.interludio = 0
    store.rascunho = novoPersonagem('Rhea Vance', 1, 'padrao')
    await abrirJornada()

    // 1 · raça
    expect(texto()).toContain('Passo 1 de 8 · Raça')
    expect(falta()).toBe('Configuração instável: escolha uma raça.')
    await clicar('button.sel-card', 'Humano')
    expect(texto()).toContain('Configuração estável.')
    await selar()

    // 2 · origem (preenchida sozinha)
    expect(texto()).toContain('Origem automática · Humano')
    await tela.find('#h3').setValue('Ninguém fica para trás.')
    await selar()

    // 3 · classe
    await clicar('button.sel-card', 'Fuzileiro UAC')
    expect(falta()).toContain('escolha o Estilo de Combate')
    await tela.find('#est1').setValue('defesa')
    await selar()

    // 4 · atributos: o HUD recalcula a cada valor
    expect(falta()).toContain('faltam 6 atributos')
    await atribuir(14, 'Força')
    await atribuir(15, 'Destreza')
    await atribuir(13, 'Constituição')
    expect(falta()).toContain('faltam 3 atributos')
    await atribuir(10, 'Inteligência')
    await atribuir(12, 'Sabedoria')
    await atribuir(8, 'Carisma')
    expect(tela.find('button.slot[aria-label="Força"]').text()).toContain('13 = 14 − 1 (raça)')
    expect(tela.find('button.slot[aria-label="Inteligência"]').text()).toContain('12 = 10 + 2 (raça)')
    expect(tela.findAll('aside .sbar .v').map((v) => v.text())).toEqual(['11 / 11', '3 / 3'])
    expect(tela.find('aside .shield b').text()).toBe('17')
    await selar()

    // 5 · antecedente
    await clicar('button.sel-card', 'Fuzileiro da UAC')
    await selar()

    // 6 · perícias: as repetidas viram trocas
    expect(falta()).toContain('Habilidoso')
    await bloco('Habilidoso').findAll('button.chip').find((b) => b.text() === 'Percepção')!.trigger('click')
    const daClasse = bloco('Perícias de Fuzileiro UAC')
    await daClasse.findAll('button.chip').find((b) => b.text().startsWith('Atletismo'))!.trigger('click')
    await daClasse.findAll('button.chip').find((b) => b.text().startsWith('Intimidação'))!.trigger('click')
    expect(falta()).toContain('troque 2 perícia(s) repetida(s)')
    const trocas = bloco('Trocas por repetição')
    await trocas.findAll('button.chip').find((b) => b.text() === 'Sobrevivência')!.trigger('click')
    await trocas.findAll('button.chip').find((b) => b.text() === 'Intuição')!.trigger('click')
    await selar()

    // 7 · arsenal
    expect(texto()).toContain('Passo 7 de 8 · Arsenal')
    expect(texto()).toMatch(/Cartuchos\s?15\/30/)
    expect(texto()).toMatch(/Balas\s?45\/90/)
    await selar()

    // 8 · juramento
    expect(texto()).toContain('Escopeta de Combate +4, 2d6 + 2')
    vi.useFakeTimers()
    await clicar('button', 'Apresentar-se ao comando')
    expect(tela.find('.carimbo').text()).toBe('Registrado')
    expect(avisos.at(-1)!.texto).toBe('Combatente registrado. O Inferno foi avisado.')
    await vi.advanceTimersByTimeAsync(2000)
    vi.useRealTimers()
    await vi.dynamicImportSettled() // a ficha é carregada sob demanda
    await flushPromises()

    const p = store.combatentes.find((c) => c.nome === 'Rhea Vance' && c.id !== 'rhea-vance')!
    const d = derivar(p)
    expect(p).toMatchObject({ status: 'aguardando', nivel: 1, honra: 0, estilo: 'defesa', antecedente: 'fuzileiro_bg' })
    expect(d).toMatchObject({ pvMax: 11, pepMax: 3, ca: 17, cdArma: 12, percepcaoPassiva: 13 })
    expect(p.estado).toMatchObject({ pv: 11, pep: 3, galoes: 1, municao: { cartuchos: 15, balas: 45 } })
    expect(p.historia.jurou).toBe('Ninguém fica para trás.')
    expect(store.rascunho).toBeNull()
    expect(router.currentRoute.value.path).toBe('/combatentes/' + p.id)
  })

  it('Recuar volta um passo e o rascunho guarda onde parou', async () => {
    store.rascunho = novoPersonagem('Kael', 3)
    await abrirJornada()
    await clicar('button.sel-card', 'Maykr')
    await selar()
    expect(store.rascunho!.passo).toBe(2)
    await clicar('button', 'Recuar')
    expect(texto()).toContain('Passo 1 de 9 · Raça')
    expect(store.rascunho!.raca).toBe('maykr')
  })

  it('Demônio pede a linhagem antes de selar a raça', async () => {
    store.rascunho = novoPersonagem('Vex', 1)
    await abrirJornada()
    await clicar('button.sel-card', 'Demônio')
    expect(falta()).toContain('escolha a linhagem')
    await clicar('button', 'Imp · DES +2')
    expect(store.rascunho!.racaOpcoes.linhagem).toBe('imp')
    expect(texto()).toContain('Configuração estável.')
  })

  it('compra de 27 pontos: todos começam em 8 e o contador não deixa estourar', async () => {
    store.campanha.metodo = 'compra27'
    const p = novoPersonagem('Ilya', 1, 'compra27')
    p.raca = 'maykr'
    p.classe = 'condutor'
    p.subclasse = 'Surto Argent'
    p.passo = 4
    store.rascunho = p
    await abrirJornada()
    expect(texto()).toContain('COMPRA DE 27 PONTOS')
    expect(texto()).toMatch(/27\/27/)
    const mais = tela.find('button[aria-label="Mais Carisma"]')
    for (let i = 0; i < 10; i++) await mais.trigger('click')
    expect(store.rascunho!.atributosBase.CAR).toBe(15) // teto antes da raça
    expect(texto()).toMatch(/18\/27/)
    expect(falta()).toContain('gaste exatamente 27 pontos (9 usados)')
  })
})
