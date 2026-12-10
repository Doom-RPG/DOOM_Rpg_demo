// @vitest-environment happy-dom
// Migrado de telas.vue.test.ts: as mesmas rotas, fluxos e asserções, agora contra as telas React/Next.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import HudCombatente from '@/components/HudCombatente'
import Retrato from '@/components/Retrato'
import { derivar, novoPersonagem } from '@/rules/motor'
import { avisos, combatente, resetar, salvarCombatente, store } from '@/store'
import { rhea, rheaNoNivel3 } from './helpers'
import { abrir as abrirApp, router, type Tela } from './util/abrir'
import { DOMWrapper, flushPromises } from './util/dom'
import { mount } from './util/montar'

vi.mock('next/navigation', () => import('./util/navegacao'))
vi.mock('next/link', () => import('./util/navegacao').then((m) => ({ default: m.Link })))

let tela: Tela | null = null
let erros: ReturnType<typeof vi.spyOn>

async function abrir(caminho: string) {
  tela = await abrirApp(caminho)
  return tela
}
const botao = (w: DOMWrapper, texto: string) => w.findAll('button').find((b) => b.text().includes(texto))!
const texto = (w: DOMWrapper) => w.text().replace(/\s+/g, ' ')
/** A ficha de teste (Rhea no 3º nível) entra no grupo, que está no 3º com +2 de Interlúdio. */
function comFicha() {
  const p = rheaNoNivel3()
  salvarCombatente(p)
  store.campanha.nivelGrupo = 3
  store.campanha.interludio = 2
  return p.id
}

beforeEach(() => {
  resetar()
  avisos.splice(0)
  erros = vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  tela?.unmount()
  tela = null
  cleanup()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('telas · toda rota abre sem erro, sem dados de exemplo', () => {
  const ROTAS: [string, string][] = [
    ['/', 'Nenhum combatente registrado.'],
    ['/recrutamento', 'Dossiê'],
    ['/recrutamento/racas/maykr', 'Resumo de jogo'],
    ['/recrutamento/racas/demonio', 'Linhagem: Imp'],
    ['/recrutamento/origens', "Argent D'Nur"],
    ['/recrutamento/classes/berserker', 'Sangue Pede Sangue'],
    ['/combatentes', 'Nenhum combatente registrado.'],
    ['/cronica', 'Nenhum capítulo em curso'],
    ['/livro', 'O Livro ainda está em branco'],
    ['/livro/ato-i/capitulo-1', 'Você se perdeu no Inferno'],
    ['/arquivos', 'Conhecimento é munição.'],
    ['/codex', 'Codex'],
    ['/comando', 'Comando'],
    ['/comando/notas', 'Área do Mestre'],
    ['/comando/revisao', 'Área do Mestre'],
    ['/sistema/componentes', 'Área do Mestre'],
    ['/sistema/estados', 'Área do Mestre'],
    ['/rota/que/nao/existe', 'Você se perdeu no Inferno'],
    ['/recrutamento/racas/elfo', 'Você se perdeu no Inferno'],
    ['/combatentes/ninguem', 'Você se perdeu no Inferno'],
  ]

  it.each(ROTAS)('%s mostra "%s"', async (caminho, esperado) => {
    const w = await abrir(caminho)
    expect(texto(w).toLowerCase()).toContain(esperado.toLowerCase())
    expect(erros).not.toHaveBeenCalled()
  })

  it.each(['/', '/combatentes', '/cronica', '/livro', '/codex', '/recrutamento'])('%s não mostra nada da campanha de exemplo', async (caminho) => {
    const t = texto(await abrir(caminho))
    for (const exemplo of ['Rhea', 'Kael', 'Ilya', 'Kadingir', 'Fornalha', 'Ecos de Phobos', 'Cela 2', 'Ensopado']) expect(t, exemplo).not.toContain(exemplo)
  })

  it('a ficha de teste abre sem erro', async () => {
    const id = comFicha()
    for (const [c, e] of [[`/combatentes/${id}`, 'Status em jogo'], [`/combatentes/${id}/interludio`, 'Subir ao nível 4']]) {
      const w = await abrir(c)
      expect(texto(w)).toContain(e)
      tela!.unmount()
      tela = null
    }
    expect(erros).not.toHaveBeenCalled()
  })

  it('Jornada sem rascunho volta ao Recrutamento', async () => {
    await abrir('/recrutamento/jornada')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/recrutamento')
  })

  it('Jornada com rascunho abre no passo 1, sem Treino nem navegação do site', async () => {
    store.rascunho = novoPersonagem('Kael', 1)
    const w = await abrir('/recrutamento/jornada')
    expect(texto(w)).toContain('Passo 1 de 8 · Raça')
    expect(w.find('nav.navl').exists()).toBe(false)
    expect(botao(w, 'Selar escolha').attributes('disabled')).toBeDefined()
  })
})

describe('telas · Terminal e navegação', () => {
  it('campanha vazia: Ato I, Capítulo 1, sem sessão marcada', async () => {
    const t = texto(await abrir('/'))
    expect(t).toContain('Ato I · Capítulo 1')
    expect(t).toContain('Nenhuma sessão marcada')
  })

  it('mostra a campanha do store e o Interlúdio pendente', async () => {
    comFicha()
    store.campanha.titulo = 'Portões de Tycho'
    const w = await abrir('/')
    expect(texto(w)).toContain('Portões de Tycho')
    expect(texto(w)).toContain('Interlúdio · +2 níveis')
    expect(texto(w)).toContain('Honra +2 · Respeitado')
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
    await w.find('button[aria-label="Entrar como Mestre"]').trigger('click')
    const entrar = [...document.querySelectorAll('[role="alertdialog"] button')].find((x) => x.textContent === 'Entrar') as HTMLButtonElement
    await new DOMWrapper(entrar).trigger('click')
    await flushPromises()
    expect(store.papel).toBe('mestre')
    expect(w.find('nav.navl a[href="/comando"]').exists()).toBe(true)
  })
})

describe('telas · Recrutamento', () => {
  it('o botão só acende com nome, e o rascunho nasce no 1º nível', async () => {
    store.campanha.nivelGrupo = 3
    const w = await abrir('/recrutamento')
    expect(texto(w)).toContain('Até os condenados têm nome.')
    expect(texto(w)).toContain('Todo combatente começa no 1º nível')
    expect(botao(w, 'Comece a sua Jornada').attributes('disabled')).toBeDefined()
    await w.find('#nome-combatente').setValue('Kael')
    await botao(w, 'Comece a sua Jornada').trigger('click')
    await flushPromises()
    expect(store.rascunho).toMatchObject({ nome: 'Kael', nivel: 1, metodo: 'padrao' })
    expect(router.currentRoute.value.path).toBe('/recrutamento/jornada')
  })

  it('portas de Raças e Classes usam as artes do pacote', async () => {
    const w = await abrir('/recrutamento')
    const srcs = w.findAll('img').map((i) => i.attributes('src'))
    expect(srcs.some((s) => /pacote\/sem-faixa\/k\d\d-/.test(s!))).toBe(true)
    expect(srcs.some((s) => /pacote\/sem-faixa\/r0\d-/.test(s!))).toBe(true)
    for (const img of w.findAll('img')) {
      expect(img.attributes('loading')).toBe('lazy')
      expect(img.attributes('width') ?? img.attributes('style')).toBeTruthy()
    }
  })
})

describe('telas · ficha viva', () => {
  it('mostra os valores do motor', async () => {
    const id = comFicha()
    const w = await abrir(`/combatentes/${id}`)
    const t = texto(w)
    expect(t).toContain('Humana · Fuzileira UAC (Veterano)')
    expect(t).toContain('18 / 25')
    expect(t).toContain('3 / 7')
    expect(t).toContain('1d6+3')
    expect(w.find('.shield b').text()).toBe('17')
    expect(t).toContain('Interlúdio disponível: +2 níveis')
  })

  it('atacar em modo sessão gasta munição e registra a rolagem', async () => {
    const id = comFicha()
    const w = await abrir(`/combatentes/${id}`)
    await botao(w, 'Escopeta de Combate').trigger('click')
    expect(combatente(id)!.estado.municao.cartuchos).toBe(8)
    expect(texto(w)).toMatch(/Última rolagem · Escopeta de Combate\s?Ataque \d+ \+ 4 = \d+/)
    await botao(w, 'Rifle Pesado').trigger('click')
    expect(combatente(id)!.estado.municao.balas).toBe(29)
  })

  it('ataques mostram a arte da arma num fundo #1F2024', async () => {
    const id = comFicha()
    const w = await abrir(`/combatentes/${id}`)
    const img = w.find('img[src*="a02-escopeta-de-combate"]')
    expect(img.exists()).toBe(true)
    expect(img.attributes('loading')).toBe('lazy')
    expect(img.element.closest('.poco-arma')).not.toBeNull()
  })

  it('sem munição o ataque não sai e o site avisa', async () => {
    const id = comFicha()
    combatente(id)!.estado.municao.cartuchos = 0
    const w = await abrir(`/combatentes/${id}`)
    await botao(w, 'Escopeta de Combate').trigger('click')
    expect(combatente(id)!.estado.municao.cartuchos).toBe(0)
    expect(avisos.at(-1)).toMatchObject({ erro: true })
  })

  it('contadores de PV respeitam 0 e o máximo', async () => {
    const id = comFicha()
    const p = combatente(id)!
    p.estado.pv = 25
    const w = await abrir(`/combatentes/${id}`)
    await w.find('button[aria-label="Mais 1 PV"]').trigger('click')
    expect(p.estado.pv).toBe(25)
    await w.find('button[aria-label="Menos 1 PV"]').trigger('click')
    expect(p.estado.pv).toBe(24)
  })

  it('descanso longo restaura PV e PEP', async () => {
    const id = comFicha()
    const w = await abrir(`/combatentes/${id}`)
    await botao(w, 'Descanso longo').trigger('click')
    expect(combatente(id)!.estado).toMatchObject({ pv: 25, pep: 7 })
  })

  it('aba Perícias lista as 18 e marca as proficientes', async () => {
    const id = comFicha()
    const w = await abrir(`/combatentes/${id}`)
    await w.findAll('button.tab').find((b) => b.text() === 'Perícias')!.trigger('click')
    expect(texto(w)).toContain('Percepção passiva 13')
    expect(w.findAll('section button.at')).toHaveLength(18)
  })
})

describe('telas · rolador de dados da ficha viva', () => {
  async function rolador() {
    const id = comFicha()
    const w = await abrir(`/combatentes/${id}`)
    return w.find('section[aria-label="Rolador de dados"]')
  }

  it('só aparece em ficha completa, no modo sessão', async () => {
    const r = await rolador()
    expect(r.exists()).toBe(true)
    const tipos = r.findAll('[role="radiogroup"][aria-label="Tipo de dado"] button').map((b) => b.text())
    expect(tipos).toEqual(['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'])
    await botao(tela!, 'Modo sessão').trigger('click')
    expect(tela!.find('section[aria-label="Rolador de dados"]').exists()).toBe(false)
  })

  it('não aparece em ficha que ainda é rascunho', async () => {
    const p = rhea()
    salvarCombatente(p)
    const w = await abrir(`/combatentes/${p.id}`)
    expect(w.find('section[aria-label="Rolador de dados"]').exists()).toBe(false)
  })

  it('expressão livre rola e entra no histórico com a fórmula e a hora', async () => {
    const r = await rolador()
    await r.find('input[aria-label="Expressão de dados"]').setValue('2d6+3')
    await r.find('form').trigger('submit')
    const hist = tela!.find('[aria-label="Histórico de rolagens"]')
    expect(hist.text()).toMatch(/\d\d:\d\d/)
    expect(hist.text()).toMatch(/2d6\+3: \[\d, \d\] \+ 3 = \d+/)
  })

  it('expressão inválida avisa e não rola', async () => {
    const r = await rolador()
    await r.find('input[aria-label="Expressão de dados"]').setValue('2x6')
    await r.find('form').trigger('submit')
    expect(texto(tela!)).toContain('Expressão inválida')
    expect(tela!.find('[aria-label="Histórico de rolagens"]').text()).toContain('Sem rolagens')
  })

  it('quantidade, dado, modificador e vantagem', async () => {
    const r = await rolador()
    await r.findAll('[aria-label="Tipo de dado"] button').find((b) => b.text() === 'd20')!.trigger('click')
    await r.find('button[aria-label="Aumentar modificador"]').trigger('click')
    await r.find('button[aria-label="Aumentar modificador"]').trigger('click')
    await r.findAll('[aria-label="Vantagem"] button').find((b) => b.text() === 'Vantagem')!.trigger('click')
    await r.findAll('button').find((b) => b.text() === 'Rolar')!.trigger('click')
    expect(tela!.find('[aria-label="Histórico de rolagens"]').text()).toMatch(/1d20\+2 \(vantagem\)/)
  })

  it('um clique para teste de atributo, resistência, perícia, iniciativa, morte e Dado de Vida', async () => {
    const r = await rolador()
    const rapidos = r.find('[aria-label="Rolagens rápidas"]')
    for (const rot of ['Teste de Força', 'Resistência de Constituição', 'Percepção', 'Iniciativa', 'Teste contra a morte', 'Dado de Vida']) {
      expect(rapidos.findAll('button').some((b) => b.text().includes(rot)), rot).toBe(true)
    }
    await rapidos.findAll('button').find((b) => b.text().includes('Iniciativa'))!.trigger('click')
    expect(tela!.find('[aria-label="Histórico de rolagens"]').text()).toContain('Iniciativa')
    await rapidos.findAll('button').find((b) => b.text().includes('Dado de Vida'))!.trigger('click')
    expect(tela!.find('[aria-label="Histórico de rolagens"]').text()).toMatch(/Dado de Vida.*1d10\+1/)
  })
})

describe('telas · Interlúdio', () => {
  it('sobe a ficha de teste do 3º ao 5º e bate com o caso C-2', async () => {
    const id = comFicha()
    const w = await abrir(`/combatentes/${id}/interludio`)
    expect(botao(w, 'Selar nível 4').attributes('disabled')).toBeDefined()
    await w.find('#iivh').setValue('mais2')
    await w.find('#ia1').setValue('DES')
    await w.find('#icri').setValue('pep')
    await botao(w, 'Selar nível 4').trigger('click')
    expect(texto(w)).toMatch(/PV\s?25\s?→\s?32/)
    await botao(w, 'Selar nível 5').trigger('click')
    const p = combatente(id)!
    expect(p.nivel).toBe(5)
    expect(derivar(p)).toMatchObject({ pvMax: 39, pepMax: 16, ca: 17, cdArma: 14 })
    expect(texto(w)).toContain('Interlúdio concluído. A guerra continua.')
  })

  it('com PV rolado, pede o Dado de Vida antes de selar', async () => {
    const id = comFicha()
    combatente(id)!.pvMetodo = 'rolar'
    const w = await abrir(`/combatentes/${id}/interludio`)
    await w.find('#iivh').setValue('mais2')
    await w.find('#icri').setValue('pep')
    expect(texto(w)).toContain('role o Dado de Vida')
    await botao(w, 'Rolar d10').trigger('click')
    expect(combatente(id)!.rolagensLog.at(-1)).toMatchObject({ tipo: 'pv', nivel: 4 })
    await botao(w, 'Selar nível 4').trigger('click')
    // índice 0 = 2º nível: os níveis 2 e 3 ficaram na média; o 4º guarda o dado rolado
    const r = combatente(id)!.pvRolagens
    expect(r[2]).toBe(combatente(id)!.rolagensLog.at(-1)!.valores[0])
    expect(r.filter((x) => x != null)).toHaveLength(1)
  })

  it('Cristal pendente do teto do ato pede uma escolha', async () => {
    const id = comFicha()
    combatente(id)!.cristaisPendentes = 1
    const w = await abrir(`/combatentes/${id}/interludio`)
    await w.find('#icp').setValue('pv')
    await botao(w, 'Receber Cristal').trigger('click')
    expect(combatente(id)!.cristaisPendentes).toBe(0)
    expect(combatente(id)!.cristais.at(-1)!.escolha).toBe('pv')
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
    expect(store.campanha).toMatchObject({ nivelGrupo: 2, interludio: 0 })
  })

  it('Pontos de Marco: botões das fontes, ajuste, registro e encerrar capítulo', async () => {
    store.papel = 'mestre'
    const w = await abrir('/comando')
    const pm = w.find('section[aria-label="Pontos de Marco"]')
    for (const rot of ['Arena Fácil +1', 'Arena Média +2', 'Arena Difícil +3', 'Arena Mortal +4', 'Chefe derrotado +3', 'Fase colossal +3', 'Objetivo principal +3', 'Objetivo secundário +1', 'Segredo maior +1']) {
      expect(pm.findAll('button').some((b) => b.text().includes(rot)), rot).toBe(true)
    }
    for (let i = 0; i < 6; i++) await pm.findAll('button').find((b) => b.text().includes('Arena Mortal'))!.trigger('click')
    await pm.findAll('button').find((b) => b.text().includes('Chefe derrotado'))!.trigger('click')
    expect(pm.text()).toContain('27 PM')
    expect(pm.text()).toContain('2 níveis ao encerrar')
    await pm.find('#pm-ajuste').setValue('-3')
    await pm.find('#pm-nota').setValue('fugiram da arena')
    await pm.findAll('button').find((b) => b.text() === 'Ajustar')!.trigger('click')
    expect(pm.text()).toContain('24 PM')
    expect(pm.text()).toContain('fugiram da arena')
    await pm.findAll('button').find((b) => b.text().includes('Encerrar capítulo'))!.trigger('click')
    expect(store.campanha).toMatchObject({ capitulo: 2, interludio: 1 })
  })

  it('o Mestre trava o método, limita rerolagens e decide se o PM aparece para os jogadores', async () => {
    store.papel = 'mestre'
    const w = await abrir('/comando')
    await w.find('#cmet').setValue('rolagem')
    await botao(w, 'Travar método para a mesa').trigger('click')
    await w.find('#crer').setValue('2')
    await botao(w, 'PM visível aos jogadores').trigger('click')
    expect(store.campanha).toMatchObject({ metodo: 'rolagem', metodoTravado: true, limiteRerolagens: 2 })
    expect(store.campanha.marcos.visivel).toBe(true)
  })

  it('bestiário: busca, filtro por facção, criar, duplicar e apagar', async () => {
    store.papel = 'mestre'
    const w = await abrir('/comando')
    const b = w.find('section[aria-label="Bestiário"]')
    expect(b.text()).toContain('31 ameaças')
    await b.find('input[type="search"]').setValue('imp')
    expect(b.findAll('[data-inimigo]').map((x) => x.attributes('data-inimigo'))).toEqual(['imp'])
    await b.find('input[type="search"]').setValue('')
    await b.find('#bfac').setValue('Maykr')
    expect(b.findAll('[data-inimigo]')).toHaveLength(2)
    await b.find('#bfac').setValue('')
    await b.find('#bgrau').setValue('General')
    expect(b.findAll('[data-inimigo]')).toHaveLength(3)
    await b.find('#bgrau').setValue('')
    await botao(w, 'Nova ameaça').trigger('click')
    // a gaveta vai para o <body> (Teleport)
    const corpo = new DOMWrapper(document.body)
    await corpo.find('#inome').setValue('Imp Ancestral')
    await corpo.find('#ind').setValue('2')
    expect(document.body.textContent).toContain('Médio · 450 XP · prof. +2')
    await corpo.find('#ipv').setValue('40')
    expect(document.body.textContent).toContain('Vacilante com 6 PV')
    await corpo.findAll('button').find((b) => b.text().includes('Salvar ameaça'))!.trigger('click')
    expect(store.bestiario).toHaveLength(32)
    await b.find('input[type="search"]').setValue('ancestral')
    await b.find('[data-inimigo] button[aria-label="Duplicar Imp Ancestral"]').trigger('click')
    expect(store.bestiario).toHaveLength(33)
    await b.find('[data-inimigo] button[aria-label="Apagar Imp Ancestral"]').trigger('click')
    expect(store.bestiario).toHaveLength(33)
    // confirmação no diálogo do Portal (antes window.confirm)
    const sim = [...document.querySelectorAll('[role="alertdialog"] button')].find((x) => x.textContent === 'Apagar') as HTMLButtonElement
    await new DOMWrapper(sim).trigger('click')
    await flushPromises()
    expect(store.bestiario).toHaveLength(32)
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

  it('cartões de arma mostram a arte do pacote, inclusive das armas novas', async () => {
    const w = await abrir('/arquivos')
    await w.find('main input[type="search"]').setValue('gauss')
    expect(w.find('img[src*="a08-canhao-gauss"]').exists()).toBe(true)
  })
})

describe('componentes', () => {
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
    expect(w.find('.rc .rc-t').text()).toBe('Pontos de Vida')
    await w.find('button[aria-label="Classe de Armadura 17"]').trigger('click')
    expect(w.find('.rc p').text()).toContain('Armadura de Combate UAC 16 + Estilo Defesa 1')
  })

  it('HUD sem atributos mostra traços em vez de números inventados', () => {
    const w = mount(HudCombatente, { props: { p: novoPersonagem('Kael') } })
    expect(w.findAll('.sbar .v').map((v) => v.text())).toEqual(['—', '—'])
    expect(w.text()).toContain('Raça e classe a definir')
  })

})
