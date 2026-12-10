// @vitest-environment happy-dom
// Migrado de jornada.vue.test.ts: os mesmos casos e asserções, agora contra as telas React/Next.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { abrir as abrirApp, router, type Tela } from './util/abrir'
import { DOMWrapper, flushPromises } from './util/dom'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))
import { derivar, novoPersonagem } from '@/rules/motor'
import { avisos, resetar, store } from '@/store'

let tela: Tela

async function abrirJornada() {
  tela = await abrirApp('/recrutamento/jornada')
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
/** Rascunho já no passo pedido, com raça e classe definidas. */
function rascunho(passo: number, raca = 'humano', classe = 'fuzileiro') {
  const p = novoPersonagem('Teste', 1)
  p.raca = raca as never
  p.classe = classe as never
  if (classe === 'fuzileiro') p.estilo = 'defesa'
  p.passo = passo
  store.rascunho = p
  return p
}

beforeEach(() => {
  resetar()
  avisos.splice(0)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  // o happy-dom simula 1024 px (faixa tablet, HUD em gaveta); estes casos leem o HUD lateral do desktop
  vi.stubGlobal('matchMedia', vi.fn((q: string) => ({ matches: 1440 <= Number(q.match(/max-width:\s*(\d+)px/)?.[1] ?? Infinity), addEventListener() {}, removeEventListener() {} })))
})
afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  tela?.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Jornada · criação completa pelo assistente', () => {
  it('cria uma Fuzileira humana do passo 1 ao Juramento', async () => {
    store.rascunho = novoPersonagem('Vera Kade', 1, 'padrao')
    await abrirJornada()

    // 1 · raça (com a arte do pacote)
    expect(texto()).toContain('Passo 1 de 8 · Raça')
    expect(tela.find('button.sel-card img[src*="r03-maykr"]').exists()).toBe(true)
    expect(falta()).toBe('Configuração instável: escolha uma raça.')
    await clicar('button.sel-card', 'Humano')
    await selar()

    // 2 · origem
    expect(texto()).toContain('Origem automática · Humano')
    await tela.find('#h3').setValue('Ninguém fica para trás.')
    await selar()

    // 3 · classe (cards com a arte K01–K12)
    expect(tela.find('button.sel-card img[src*="k07-fuzileiro-uac"]').exists()).toBe(true)
    await clicar('button.sel-card', 'Fuzileiro UAC')
    expect(falta()).toContain('escolha o Estilo de Combate')
    await tela.find('#est1').setValue('defesa')
    await selar()

    // 4 · atributos: conjunto padrão, escolhido pelo jogador
    expect(tela.find('[role="radiogroup"][aria-label="Método de atributos"]').exists()).toBe(true)
    expect(falta()).toContain('faltam 6 atributos')
    await atribuir(14, 'Força')
    await atribuir(15, 'Destreza')
    await atribuir(13, 'Constituição')
    await atribuir(10, 'Inteligência')
    await atribuir(12, 'Sabedoria')
    await atribuir(8, 'Carisma')
    expect(tela.find('button.slot[aria-label="Força"]').text()).toContain('13 = 14 − 1 (raça)')
    expect(tela.findAll('aside .sbar .v').map((v) => v.text())).toEqual(['11 / 11', '3 / 3'])
    await selar()

    // 5 · antecedente: Fuzileiro da UAC
    await clicar('button.sel-card', 'Fuzileiro da UAC')
    expect(texto()).not.toContain('vira uma troca livre')
    await selar()

    // 6 · perícias: o que já tem aparece desabilitado com "Já tem"
    expect(texto()).not.toContain('Trocas por repetição')
    await bloco('Habilidoso').findAll('button.chip').find((b) => b.text().startsWith('Percepção'))!.trigger('click')
    const daClasse = bloco('Perícias de Fuzileiro UAC')
    const atletismo = daClasse.findAll('button.chip').find((b) => b.text().startsWith('Atletismo'))!
    expect(atletismo.text()).toContain('Já tem')
    expect(atletismo.attributes('aria-disabled')).toBe('true')
    expect(atletismo.attributes('disabled')).toBeDefined()
    expect(daClasse.findAll('button.chip').find((b) => b.text().startsWith('Percepção'))!.text()).toContain('Já tem')
    await daClasse.findAll('button.chip').find((b) => b.text().startsWith('Sobrevivência'))!.trigger('click')
    await daClasse.findAll('button.chip').find((b) => b.text().startsWith('Intuição'))!.trigger('click')
    await selar()

    // 7 · arsenal: cada arma com a arte
    expect(texto()).toContain('Passo 7 de 8 · Arsenal')
    expect(tela.find('img[src*="a02-escopeta-de-combate"]').exists()).toBe(true)
    expect(tela.find('img[src*="a04-rifle-pesado"]').exists()).toBe(true)
    expect(texto()).toMatch(/Cartuchos\s?15\/30/)
    await selar()

    // 8 · juramento: Gênero
    expect(tela.find('label[for="jt"]').text()).toBe('Gênero')
    expect(tela.findAll('#jt option').map((o) => o.text())).toEqual(['Masculino', 'Feminino', 'Outros'])
    await tela.find('#jt').setValue('feminino')
    expect(texto()).toContain('Humana · Fuzileira UAC')
    await tela.find('#jt').setValue('outros')
    expect(texto()).toContain('Humano · Fuzileiro UAC')
    await tela.find('#jt').setValue('feminino')
    expect(texto()).toContain('Escopeta de Combate +4, 2d6 + 2')
    vi.useFakeTimers()
    await clicar('button', 'Apresentar-se ao comando')
    expect(tela.find('.carimbo').text()).toBe('Registrado')
    await vi.advanceTimersByTimeAsync(2000)
    vi.useRealTimers()
    await vi.dynamicImportSettled()
    await flushPromises()

    const p = store.combatentes.find((c) => c.nome === 'Vera Kade')!
    const d = derivar(p)
    expect(p).toMatchObject({ status: 'aguardando', nivel: 1, honra: 0, genero: 'feminino', antecedente: 'fuzileiro_bg' })
    expect(d).toMatchObject({ pvMax: 11, pepMax: 3, ca: 17, cdArma: 12, percepcaoPassiva: 13 })
    expect(d.pericias.filter((s) => s.prof).map((s) => s.id).sort()).toEqual(['atletismo', 'intimidacao', 'intuicao', 'percepcao', 'sobrevivencia', 'tecnologia'])
    expect(store.rascunho).toBeNull()
  })

  it('Recuar volta um passo e o rascunho guarda onde parou', async () => {
    store.rascunho = novoPersonagem('Kael', 1)
    await abrirJornada()
    await clicar('button.sel-card', 'Maykr')
    await selar()
    expect(store.rascunho!.passo).toBe(2)
    await clicar('button', 'Recuar')
    expect(texto()).toContain('Passo 1 de 8 · Raça')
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
})

describe('Jornada · atributos', () => {
  it('compra de 27 pontos travada pelo Mestre: o cadeado aparece e o contador não estoura', async () => {
    store.campanha.metodo = 'compra27'
    store.campanha.metodoTravado = true
    const p = rascunho(4, 'maykr', 'condutor')
    p.metodo = 'compra27'
    p.subclasse = 'Surto Argent'
    await abrirJornada()
    expect(texto()).toContain('COMPRA DE 27 PONTOS')
    expect(tela.find('[role="radiogroup"][aria-label="Método de atributos"]').exists()).toBe(false)
    const mais = tela.find('button[aria-label="Mais Carisma"]')
    for (let i = 0; i < 10; i++) await mais.trigger('click')
    expect(store.rascunho!.atributosBase.CAR).toBe(15)
    expect(falta()).toContain('gaste exatamente 27 pontos (9 usados)')
  })

  it('o jogador escolhe "Rolar dados": 4d6 com o menor riscado, depois distribui', async () => {
    rascunho(4)
    await abrirJornada()
    await clicar('[aria-label="Método de atributos"] button', 'Rolar dados')
    expect(store.rascunho!.metodo).toBe('rolagem')
    await clicar('button', 'Rolar 4d6 × 6')
    const linhas = tela.findAll('[aria-label="Rolagens de atributos"] li')
    expect(linhas).toHaveLength(6)
    for (const l of linhas) {
      expect(l.findAll('.dado')).toHaveLength(4)
      expect(l.findAll('.dado s, .dado.descartado')).toHaveLength(1)
    }
    expect(tela.findAll('button.val')).toHaveLength(6)
    expect(store.rascunho!.rolagensLog).toHaveLength(1)
    await clicar('button', 'Rolar novamente')
    expect(store.rascunho!.rolagensLog).toHaveLength(2)
  })

  it('limite de rerolagens do Mestre desliga o botão', async () => {
    store.campanha.limiteRerolagens = 0
    rascunho(4)
    await abrirJornada()
    await clicar('[aria-label="Método de atributos"] button', 'Rolar dados')
    await clicar('button', 'Rolar 4d6 × 6')
    const rerolar = tela.findAll('button').find((b) => b.text().includes('Rolar novamente'))!
    expect(rerolar.attributes('disabled')).toBeDefined()
    expect(texto()).toContain('0 rerolagens restantes')
  })

  it('PV: média fixa ou Dado de Vida rolado, escolhido no mesmo passo', async () => {
    rascunho(4)
    await abrirJornada()
    const grupo = tela.find('[role="radiogroup"][aria-label="Pontos de Vida"]')
    expect(grupo.findAll('button').map((b) => b.text())).toEqual(['Média fixa', 'Rolar Dado de Vida'])
    await grupo.findAll('button')[1].trigger('click')
    expect(store.rascunho!.pvMetodo).toBe('rolar')
    expect(texto()).toContain('No 1º nível, o máximo do dado')
  })
})

describe('Jornada · antecedente que repete perícia da raça', () => {
  it('pede a troca ali mesmo, só com perícias que ainda não tem', async () => {
    rascunho(5, 'sentinela', 'berserker')
    await abrirJornada()
    await clicar('button.sel-card', 'Acólito da Ordem Sentinela')
    expect(falta()).toContain('escolha 1 perícia no lugar de Ocultismo')
    const troca = bloco('Perícia repetida')
    expect(troca.findAll('button.chip').some((b) => b.text().startsWith('Atletismo'))).toBe(false)
    await troca.findAll('button.chip').find((b) => b.text().startsWith('História'))!.trigger('click')
    expect(texto()).toContain('Configuração estável.')
    expect(store.rascunho!.pericias.trocas).toEqual(['historia'])
  })
})

describe('Jornada · protocolos', () => {
  it('seletor com limites e painel de detalhe do protocolo', async () => {
    const p = rascunho(8, 'maykr', 'condutor')
    p.subclasse = 'Surto Argent'
    p.atributosBase = { FOR: 8, DES: 14, CON: 13, INT: 10, SAB: 12, CAR: 15 }
    p.antecedente = 'golpista'
    p.pericias.classe = ['intimidacao', 'persuasao']
    await abrirJornada()
    expect(texto()).toContain('Carregue os protocolos')
    expect(tela.find('textarea#prot').exists()).toBe(false)
    expect(texto()).toContain('Truques · 0/4')
    expect(texto()).toContain('1º nível · 0/2')
    await clicar('button', 'Ver Disparo Térmico')
    const det = tela.find('[aria-label="Detalhe do protocolo"]')
    expect(det.text()).toContain('Raio de Fogo')
    expect(det.text()).toContain('36 m')
    expect(det.text()).toContain('Condutor')
    expect(det.text()).toMatch(/Em nível superior/i)
    const marcar = (id: string) => tela.find(`button[data-protocolo="${id}"]`).trigger('click')
    for (const id of ['canal_seguro', 'disparo_termico', 'jato_acido', 'raio_criogenico']) await marcar(id)
    expect(texto()).toContain('Truques · 4/4')
    expect(tela.find('button[data-protocolo="holograma_menor"]').attributes('disabled')).toBeDefined()
    expect(tela.find('button[data-protocolo="granada_sonica"]').exists()).toBe(false) // 2º nível: ainda não
    await marcar('barreira_cinetica')
    await marcar('holograma')
    expect(texto()).toContain('Configuração estável.')
    expect(store.rascunho!.protocolos).toHaveLength(6)
  })
})

describe('Jornada · Juramento e impressão', () => {
  it('Imprimir dossiê monta a Ficha de Combatente de duas páginas', async () => {
    const p = rascunho(8)
    p.nome = 'Vera'
    p.atributosBase = { FOR: 14, DES: 15, CON: 13, INT: 10, SAB: 12, CAR: 8 }
    p.antecedente = 'piloto'
    p.pericias = { raca: ['furtividade'], classe: ['sobrevivencia', 'intuicao'], trocas: [] }
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    await abrirJornada()
    await clicar('button', 'Imprimir dossiê')
    expect(print).toHaveBeenCalled()
    expect(document.querySelectorAll('.ficha-impressa .folha')).toHaveLength(2)
  })
})
