// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import App from '@/App.vue'
import HudCombatente from '@/components/HudCombatente.vue'
import Retrato from '@/components/Retrato.vue'
import Termo from '@/components/Termo.vue'
import { DCLogic, artboard } from '@/lib/dc'
import { router } from '@/router'
import { derivar, novoPersonagem } from '@/rules/motor'
import { avisos, combatente, resetar, store } from '@/store'
import { rhea } from './helpers'

let tela: VueWrapper | null = null
let erros: ReturnType<typeof vi.spyOn>

async function abrir(caminho: string) {
  await router.push(caminho)
  await router.isReady()
  tela = mount(App, { global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  await vi.dynamicImportSettled()
  await flushPromises()
  return tela
}
const botao = (w: VueWrapper, texto: string) => w.findAll('button').find((b) => b.text().includes(texto))!
const texto = (w: VueWrapper) => w.text().replace(/\s+/g, ' ')

beforeEach(() => {
  resetar()
  avisos.splice(0)
  erros = vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  tela?.unmount()
  tela = null
  vi.restoreAllMocks()
})

describe('telas · toda rota abre sem erro', () => {
  const ROTAS: [string, string][] = [
    ['/', 'Meus Combatentes'],
    ['/recrutamento', 'Dossiê'],
    ['/recrutamento/racas/maykr', 'Resumo de jogo'],
    ['/recrutamento/racas/demonio', 'Linhagem: Imp'],
    ['/recrutamento/origens', "Argent D'Nur"],
    ['/recrutamento/classes/berserker', 'Sangue Pede Sangue'],
    ['/combatentes', 'Rhea Vance'],
    ['/combatentes/rhea-vance', 'Status em jogo'],
    ['/combatentes/rhea-vance/interludio', 'Subir ao nível 4'],
    ['/cronica', 'Crônica'],
    ['/livro', 'Livro'],
    ['/livro/ato-2/capitulo-5', 'Kadingir'],
    ['/arquivos', 'Conhecimento é munição.'],
    ['/codex', 'ARC Mech'],
    ['/comando', 'Comando'],
    ['/comando/notas', 'Nota de cena'],
    ['/comando/revisao', 'LACUNA'],
    ['/sistema/componentes', 'Biblioteca de componentes'],
    ['/sistema/estados', 'Abrindo o slipgate'],
    ['/rota/que/nao/existe', 'Você se perdeu no Inferno'],
    ['/recrutamento/racas/elfo', 'Você se perdeu no Inferno'],
    ['/combatentes/ninguem', 'Você se perdeu no Inferno'],
  ]

  it.each(ROTAS)('%s mostra "%s"', async (caminho, esperado) => {
    const w = await abrir(caminho)
    expect(texto(w).toLowerCase()).toContain(esperado.toLowerCase())
    expect(erros).not.toHaveBeenCalled()
  })

  it('Jornada sem rascunho volta ao Recrutamento', async () => {
    await abrir('/recrutamento/jornada')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/recrutamento')
  })

  it('Jornada com rascunho abre no passo 1, sem a navegação do site', async () => {
    store.rascunho = novoPersonagem('Kael', 3)
    const w = await abrir('/recrutamento/jornada')
    expect(texto(w)).toContain('Passo 1 de 9 · Raça') // nível 3: o Treino entra na barra
    expect(w.find('nav.navl').exists()).toBe(false)
    expect(botao(w, 'Selar escolha').attributes('disabled')).toBeDefined()
  })
})

describe('telas · Terminal e navegação', () => {
  it('mostra a campanha do store e o Interlúdio pendente', async () => {
    store.campanha.titulo = 'Portões de Tycho'
    const w = await abrir('/')
    expect(texto(w)).toContain('Portões de Tycho')
    expect(texto(w)).toContain('Interlúdio · +2 níveis')
    expect(texto(w)).toContain('Honra +2 · Respeitado')
  })

  it('sem fichas: "Nenhum combatente registrado."', async () => {
    store.combatentes = []
    expect(texto(await abrir('/'))).toContain('Nenhum combatente registrado.')
  })

  it('link interno comum navega pelo roteador', async () => {
    const w = await abrir('/')
    await w.find('a[href="/cronica"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/cronica')
  })

  it('Comando só aparece na navegação para o Mestre', async () => {
    const w = await abrir('/')
    expect(w.find('nav.navl a[href="/comando"]').exists()).toBe(false)
    await w.find('button[aria-label="Perfil: jogador"]').trigger('click')
    expect(store.papel).toBe('mestre')
    expect(w.find('nav.navl a[href="/comando"]').exists()).toBe(true)
  })
})

describe('telas · Recrutamento', () => {
  it('o botão só acende com nome, e cria o rascunho no nível do grupo', async () => {
    const w = await abrir('/recrutamento')
    expect(texto(w)).toContain('Até os condenados têm nome.')
    expect(botao(w, 'Comece a sua Jornada').attributes('disabled')).toBeDefined()
    await w.find('#nome-combatente').setValue('Kael')
    expect(texto(w)).not.toContain('Até os condenados têm nome.')
    await botao(w, 'Comece a sua Jornada').trigger('click')
    await flushPromises()
    expect(store.rascunho).toMatchObject({ nome: 'Kael', nivel: 3, metodo: 'padrao' })
    expect(router.currentRoute.value.path).toBe('/recrutamento/jornada')
  })
})

describe('telas · ficha viva', () => {
  it('mostra os valores do motor', async () => {
    const w = await abrir('/combatentes/rhea-vance')
    const t = texto(w)
    expect(t).toContain('Humana · Fuzileira UAC (Veterano)')
    expect(t).toContain('18 / 25')
    expect(t).toContain('3 / 7')
    expect(t).toContain('1d6+3')
    expect(w.find('.shield b').text()).toBe('17')
    expect(t).toContain('Interlúdio disponível: +2 níveis')
  })

  it('atacar em modo sessão gasta munição e registra a rolagem', async () => {
    const w = await abrir('/combatentes/rhea-vance')
    await botao(w, 'Escopeta de Combate').trigger('click')
    expect(combatente('rhea-vance')!.estado.municao.cartuchos).toBe(8)
    expect(texto(w)).toMatch(/Última rolagem · Escopeta de Combate\s?Ataque \d+ \+ 4 = \d+/)
    await botao(w, 'Rifle Pesado').trigger('click')
    expect(combatente('rhea-vance')!.estado.municao.balas).toBe(29) // rajada: 3 balas
  })

  it('sem munição o ataque não sai e o site avisa', async () => {
    combatente('rhea-vance')!.estado.municao.cartuchos = 0
    const w = await abrir('/combatentes/rhea-vance')
    await botao(w, 'Escopeta de Combate').trigger('click')
    expect(combatente('rhea-vance')!.estado.municao.cartuchos).toBe(0)
    expect(avisos.at(-1)).toMatchObject({ erro: true })
    expect(texto(w)).toContain('Clique num ataque.')
  })

  it('contadores de PV respeitam 0 e o máximo', async () => {
    const p = combatente('rhea-vance')!
    p.estado.pv = 25
    const w = await abrir('/combatentes/rhea-vance')
    await w.find('button[aria-label="Mais 1 PV"]').trigger('click')
    expect(p.estado.pv).toBe(25)
    await w.find('button[aria-label="Menos 1 PV"]').trigger('click')
    expect(p.estado.pv).toBe(24)
  })

  it('descanso longo restaura PV e PEP', async () => {
    const w = await abrir('/combatentes/rhea-vance')
    await botao(w, 'Descanso longo').trigger('click')
    expect(combatente('rhea-vance')!.estado).toMatchObject({ pv: 25, pep: 7 })
  })

  it('aba Perícias lista as 18 e marca as proficientes', async () => {
    const w = await abrir('/combatentes/rhea-vance')
    await w.findAll('button.tab').find((b) => b.text() === 'Perícias')!.trigger('click')
    expect(texto(w)).toContain('Percepção passiva 13')
    expect(w.findAll('section button.at')).toHaveLength(18)
  })
})

describe('telas · Interlúdio', () => {
  it('sobe a Rhea do 3º ao 5º e bate com o caso C-2', async () => {
    const w = await abrir('/combatentes/rhea-vance/interludio')
    expect(botao(w, 'Selar nível 4').attributes('disabled')).toBeDefined()
    await w.find('#iivh').setValue('mais2')
    await w.find('#ia1').setValue('DES')
    await w.find('#icri').setValue('pep')
    await botao(w, 'Selar nível 4').trigger('click')
    expect(texto(w)).toMatch(/PV\s?25\s?→\s?32/)
    await botao(w, 'Selar nível 5').trigger('click')
    const p = combatente('rhea-vance')!
    const d = derivar(p)
    expect(p.nivel).toBe(5)
    expect(d).toMatchObject({ pvMax: 39, pepMax: 16, ca: 17, cdArma: 14 })
    expect(d.ataques[0].bonus).toBe(6)
    expect(texto(w)).toContain('Interlúdio concluído. A guerra continua.')
  })
})

describe('telas · painel do Mestre', () => {
  it('bloqueado para jogador; o Mestre libera e conclui o Interlúdio', async () => {
    const w = await abrir('/comando')
    expect(texto(w)).toContain('Arquivo corrompido')
    await botao(w, 'Entrar como Mestre').trigger('click')
    await botao(w, 'Liberar +1 nível').trigger('click')
    expect(store.campanha.interludio).toBe(1)
    await botao(w, 'Concluir Interlúdio').trigger('click')
    expect(store.campanha).toMatchObject({ nivelGrupo: 4, interludio: 0 })
  })
})

describe('telas · Arquivos', () => {
  it('busca por termo e avisa quando não acha nada', async () => {
    const w = await abrir('/arquivos')
    const campo = w.find('main input[type="search"]')
    await campo.setValue('vacilante')
    expect(texto(w)).toContain('Lâmina Oculta')
    await campo.setValue('zzzzqqq')
    expect(texto(w)).toContain('Nenhum sinal nesta frequência.')
  })
})

describe('componentes', () => {
  it('Termo abre o cartão de regra ao clicar e fecha com Esc', async () => {
    const w = mount(Termo, { props: { id: 'vacilante' }, slots: { default: 'Vacilante' } })
    expect(w.find('.rc').exists()).toBe(false)
    await w.find('.term').trigger('click')
    expect(w.find('.rc h5').text()).toBe('Vacilante')
    expect(w.find('.rc').text()).toContain('15% ou menos dos PV')
    await w.find('.term').trigger('keydown', { key: 'Escape' })
    expect(w.find('.rc').exists()).toBe(false)
  })

  it('Retrato mostra a foto ou a silhueta da raça', () => {
    const sem = mount(Retrato, { props: { p: { foto: null, nome: 'Kael', raca: 'demonio' } } })
    expect(sem.find('img').exists()).toBe(false)
    expect(sem.find('svg').attributes('aria-label')).toBe('Silhueta: demonio')
    const com = mount(Retrato, { props: { p: { foto: 'data:image/jpeg;base64,AAAA', nome: 'Kael', raca: 'humano' } } })
    expect(com.find('img').attributes('alt')).toBe('Retrato de Kael')
  })

  it('HUD do combatente mostra PV 11, PEP 3 e CA 17 para a Rhea e explica cada número', async () => {
    const w = mount(HudCombatente, { props: { p: rhea() } })
    expect(w.findAll('.sbar .v').map((v) => v.text())).toEqual(['11 / 11', '3 / 3'])
    expect(w.find('.shield b').text()).toBe('17')
    expect(w.find('.rc h5').text()).toBe('Pontos de Vida')
    await w.find('button[aria-label="Classe de Armadura 17"]').trigger('click')
    expect(w.find('.rc p').text()).toContain('Armadura de Combate UAC 16 + Estilo Defesa 1')
  })

  it('HUD sem atributos mostra traços em vez de números inventados', () => {
    const w = mount(HudCombatente, { props: { p: novoPersonagem('Kael') } })
    expect(w.findAll('.sbar .v').map((v) => v.text())).toEqual(['—', '—'])
    expect(w.text()).toContain('Raça e classe a definir')
  })

  it('ponte dos artboards: setState atualiza o que a tela lê', async () => {
    class Contador extends DCLogic {
      constructor(props: Record<string, any>) {
        super(props)
        this.state = { n: props.inicio }
      }
      renderVals() {
        return { n: this.state.n, mais: () => this.setState({ n: this.state.n + 1 }) }
      }
    }
    const Comp = artboard(Contador, { inicio: 4 })
    const w = mount({ ...Comp, template: '<button @click="mais">{{ n }}</button>' })
    expect(w.text()).toBe('4')
    await w.find('button').trigger('click')
    expect(w.text()).toBe('5')
  })
})
