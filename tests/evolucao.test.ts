import { describe, expect, it } from 'vitest'
import { CLASSES } from '@/rules/dados'
import { derivar, novoPersonagem, pacoteEntrada, pendencia, requisitosNivel, selar, subirNivel } from '@/rules/motor'
import { ficha, rhea } from './helpers'

describe('evolução · requisitos de cada nível (cap. 9)', () => {
  it('Fuzileiro: Estilo no 1º, Arquétipo no 3º, IVH no 4º e no 6º', () => {
    const p = rhea()
    expect(requisitosNivel(p, 1)).toMatchObject({ estilo: true, subclasse: false, ivh: false })
    expect(requisitosNivel(p, 3)).toMatchObject({ subclasse: true, ivh: false, cristal: false })
    expect(requisitosNivel(p, 4)).toMatchObject({ ivh: true, cristal: true })
    expect(requisitosNivel(p, 6).ivh).toBe(true)
    expect(requisitosNivel(p, 5)).toMatchObject({ ivh: false, cristal: false, caracteristicas: 'Ataque Extra' })
  })

  it('Cristal Sentinela só nos níveis pares, e pode ser desligado', () => {
    const p = rhea()
    for (let n = 2; n <= 20; n++) expect(requisitosNivel(p, n).cristal, `nível ${n}`).toBe(n % 2 === 0)
    expect(requisitosNivel(p, 4, false).cristal).toBe(false)
  })

  it('Especialização: Infiltrador no 1º e 6º; Guitarrador no 3º e 10º', () => {
    const inf = ficha('maykr', 'infiltrador')
    expect([1, 2, 6].map((n) => requisitosNivel(inf, n).especializacoes)).toEqual([2, 0, 2])
    const gui = ficha('maykr', 'guitarrador')
    expect([1, 3, 10].map((n) => requisitosNivel(gui, n).especializacoes)).toEqual([0, 2, 2])
  })

  it('pacote de entrada pelo nível (R-9.6)', () => {
    expect(pacoteEntrada(1)).toMatchObject({ cristais: 0, armas: 'Inicial' })
    expect(pacoteEntrada(3)).toMatchObject({ cristais: 1, armas: 'Médio', prata: 15 })
    expect(pacoteEntrada(4).cristais).toBe(1)
    expect(pacoteEntrada(8)).toMatchObject({ cristais: 4, armas: 'Alto' })
    expect(pacoteEntrada(20).cristais).toBe(10)
  })
})

describe('evolução · subir de nível (R-9.4)', () => {
  it('não altera a ficha original e registra no histórico', () => {
    const p = selar(rhea())
    const copia = JSON.stringify(p)
    const { p: q, mudancas } = subirNivel(p, {})
    expect(JSON.stringify(p)).toBe(copia)
    expect(q.nivel).toBe(2)
    expect(q.historico[0].texto).toBe('Subiu ao nível 2 na Base Tycho')
    expect(mudancas.find((m) => m.rotulo === 'Nível')).toEqual({ rotulo: 'Nível', antes: '1', depois: '2' })
    expect(mudancas.find((m) => m.rotulo === 'PV')).toEqual({ rotulo: 'PV', antes: '11', depois: '18' })
    expect(mudancas.some((m) => m.rotulo === 'CA')).toBe(false) // o que não muda fica de fora
  })

  it('PV e PEP atuais sobem o mesmo que o máximo; ganha um Dado de Vida', () => {
    const p = selar(rhea())
    p.estado.pv = 5
    p.estado.pep = 1
    p.estado.dv = 0
    const q = subirNivel(p, {}).p
    expect(q.estado.pv).toBe(5 + 7)
    expect(q.estado.pep).toBe(1 + 2)
    expect(q.estado.dv).toBe(1)
  })

  it('IVH em Constituição vale retroativo nos PV e recalcula o PEP', () => {
    let p = selar(ficha('humano', 'fuzileiro', { CON: 13 }))
    for (let i = 0; i < 2; i++) p = subirNivel(p, {}).p // nível 3: 11 + 2 × 7 = 25
    expect(derivar(p).pvMax).toBe(25)
    const q = subirNivel(p, { ivh: { nivel: 4, tipo: 'atributo', valores: { CON: 1 } } }).p // CON 14 → +2
    expect(derivar(q).pvMax).toBe(12 + 3 * 8)
    expect(derivar(q).pepMax).toBe(8 + 2)
  })

  it('grava subclasse, estilo, especializações e cristal escolhidos', () => {
    let p = selar(ficha('maykr', 'infiltrador', { DES: 15 }))
    p = subirNivel(p, {}).p
    const q = subirNivel(p, { subclasse: 'Hacker' }).p
    expect(q.subclasse).toBe('Hacker')
    expect(derivar(q).cca).toBe('2') // terço conjurador a partir do 3º
    const g = subirNivel(selar(ficha('humano', 'guardiao', { FOR: 14 })), { estilo: 'defesa', cristal: 'bandoleira:cartuchos' }).p
    expect(g.estilo).toBe('defesa')
    expect(derivar(g).ca).toBe(19)
    expect(g.cristais).toEqual([{ nivel: 2, escolha: 'bandoleira:cartuchos' }])
    expect(derivar(g).municaoMax.cartuchos).toBe(40)
  })

  it('a lista de mudanças traz as características da classe', () => {
    let p = selar(rhea())
    for (let i = 0; i < 3; i++) p = subirNivel(p, {}).p
    const m = subirNivel(p, {}).mudancas
    expect(m.at(-1)).toEqual({ rotulo: 'Características', antes: '', depois: 'Ataque Extra' })
    expect(m.find((x) => x.rotulo === 'Proficiência')).toEqual({ rotulo: 'Proficiência', antes: '+2', depois: '+3' })
  })

  it.each(CLASSES.map((c) => c.id))('%s sobe do 1º ao 20º com PV sempre crescendo', (id) => {
    let p = selar(ficha('humano', id, { CON: 12 }))
    let pv = derivar(p).pvMax
    for (let n = 2; n <= 20; n++) {
      p = subirNivel(p, {}).p
      const d = derivar(p)
      expect(d.pvMax, `nível ${n}`).toBeGreaterThan(pv)
      pv = d.pvMax
    }
    expect(p.nivel).toBe(20)
    expect(derivar(p).prof).toBe(6)
    expect(p.estado.dv).toBe(20)
  })
})

describe('evolução · selar a criação (Apêndice B)', () => {
  it('recursos cheios, munição inicial, honra da raça e status aguardando', () => {
    const s = ficha('sentinela', 'berserker', { CON: 13 })
    s.racaOpcoes.reliquia = 'crisol'
    const q = selar(s)
    const d = derivar(q)
    expect(q.status).toBe('aguardando')
    expect(q.honra).toBe(1)
    expect(q.estado).toMatchObject({ pv: d.pvMax, pep: d.pepMax, dv: 1, galoes: 1, condicoes: [] })
    expect(q.estado.municao).toEqual({ cartuchos: 15 })
    expect(selar(ficha('demonio', 'herege')).honra).toBe(-1)
    expect(s.status).toBe('rascunho') // original intacto
  })
})

describe('evolução · validação de cada passo do assistente', () => {
  it('raça: exige as escolhas de cada uma', () => {
    const p = novoPersonagem('X')
    expect(pendencia(p, 'raca')).toBe('escolha uma raça')
    p.raca = 'humano'
    expect(pendencia(p, 'raca')).toBeNull()
    p.raca = 'demonio'
    expect(pendencia(p, 'raca')).toBe('escolha a linhagem')
    p.racaOpcoes.linhagem = 'imp'
    expect(pendencia(p, 'raca')).toBeNull()
    p.raca = 'sentinela'
    expect(pendencia(p, 'raca')).toBe('escolha a Relíquia Ancestral')
    p.raca = 'ciborgue'
    expect(pendencia(p, 'raca')).toContain('base e atributo')
    p.racaOpcoes.baseCiborgue = 'humana'
    p.racaOpcoes.atributoCiborgue = 'FOR'
    expect(pendencia(p, 'raca')).toContain('Reservatório')
    p.racaOpcoes.reservatorio = 'balas'
    expect(pendencia(p, 'raca')).toBeNull()
  })

  it('classe: subclasse e estilo de 1º nível', () => {
    const p = novoPersonagem('X')
    expect(pendencia(p, 'classe')).toBe('escolha uma classe')
    p.classe = 'fuzileiro'
    expect(pendencia(p, 'classe')).toBe('escolha o Estilo de Combate')
    p.estilo = 'defesa'
    expect(pendencia(p, 'classe')).toBeNull()
    p.classe = 'herege'
    expect(pendencia(p, 'classe')).toBe('escolha patrono')
    p.subclasse = 'Khan Maykr'
    expect(pendencia(p, 'classe')).toBeNull()
  })

  it('atributos: conta os que faltam e confere os 27 pontos', () => {
    const p = novoPersonagem('X')
    expect(pendencia(p, 'atributos')).toBe('faltam 6 atributos')
    p.atributosBase = { FOR: 15, DES: 14, CON: 13, INT: 12, SAB: 10, CAR: null }
    expect(pendencia(p, 'atributos')).toBe('falta 1 atributo')
    p.atributosBase.CAR = 8
    expect(pendencia(p, 'atributos')).toBeNull()
    p.metodo = 'compra27'
    expect(pendencia(p, 'atributos')).toBeNull()
    p.atributosBase.CAR = 9
    expect(pendencia(p, 'atributos')).toContain('27 pontos (28 usados)')
  })

  it('antecedente e perícias', () => {
    const p = rhea()
    p.antecedente = null
    expect(pendencia(p, 'antecedente')).toBe('escolha um antecedente')
    p.antecedente = 'fuzileiro_bg'
    expect(pendencia(p, 'pericias')).toBeNull()
    p.pericias.trocas = ['sobrevivencia']
    expect(pendencia(p, 'pericias')).toBe('troque 1 perícia(s) repetida(s)')
    p.pericias.classe = ['atletismo']
    expect(pendencia(p, 'pericias')).toContain('escolha 2 perícias')
    p.pericias.raca = []
    expect(pendencia(p, 'pericias')).toBe('escolha a perícia de Habilidoso')
  })

  it('perícias: Infiltrador precisa de 2 Especializações', () => {
    const p = ficha('maykr', 'infiltrador')
    p.pericias.classe = ['furtividade', 'acrobacia', 'percepcao', 'enganacao']
    expect(pendencia(p, 'pericias')).toBe('marque 2 Especializações')
    p.especializacoes = ['furtividade', 'percepcao']
    expect(pendencia(p, 'pericias')).toBeNull()
  })

  it('treino: escolhas de cada nível e Cristais do pacote', () => {
    const p = rhea()
    p.nivel = 4
    expect(pendencia(p, 'treino')).toBe('nível 3: escolha arquétipo marcial')
    p.subclasse = 'Tático'
    expect(pendencia(p, 'treino')).toBe('nível 4: defina o IVH ou talento')
    p.ivh = [{ nivel: 4, tipo: 'talento', talento: 'Mestre da Motosserra' }]
    expect(pendencia(p, 'treino')).toBe('distribua 1 Cristal(is) Sentinela')
    p.cristais = [{ nivel: 1, escolha: 'pv' }]
    expect(pendencia(p, 'treino')).toBeNull()
  })

  it('passos sem validação própria não bloqueiam', () => {
    expect(pendencia(rhea(), 'origem')).toBeNull()
    expect(pendencia(rhea(), 'arsenal')).toBeNull()
  })
})
