import { describe, expect, it } from 'vitest'
import {
  ANTECEDENTES, ARMADURAS, ARMAS, ATRS, CCA, CLASSES, CONJUNTO_PADRAO, CUSTO_COMPRA, ESTILOS, FAIXAS_HONRA, ITENS, MUNICAO,
  ORIGEM, ORIGENS, PACOTE_ENTRADA, PERICIA, PERICIAS, RACAS, REGRAS, RELIQUIAS,
} from '@/rules/dados'
import { LISTAS_PROTOCOLOS, PROTOCOLO, PROTOCOLOS, TIPOS_PROTOCOLO } from '@/rules/protocolos'
import { derivar, limitesProtocolos, novoPersonagem, pendencia, protocolosDisponiveis } from '@/rules/motor'
import { ficha } from './helpers'

/** Integridade do banco de dados: toda referência cruzada aponta para algo que existe. */
describe('dados · contagens do Guia', () => {
  it('5 raças, 4 origens, 12 classes, 13 antecedentes, 18 perícias', () => {
    expect(RACAS).toHaveLength(5)
    expect(ORIGENS).toHaveLength(4)
    expect(CLASSES).toHaveLength(12)
    expect(ANTECEDENTES).toHaveLength(13)
    expect(PERICIAS).toHaveLength(18)
  })

  it('ids únicos em cada tabela', () => {
    for (const lista of [RACAS, ORIGENS, CLASSES, ANTECEDENTES, PERICIAS]) {
      const ids = lista.map((x) => x.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('conjunto padrão soma +5 em modificadores e a compra de 15 custa 9', () => {
    expect(CONJUNTO_PADRAO.reduce((s, v) => s + Math.floor((v - 10) / 2), 0)).toBe(5)
    expect(CUSTO_COMPRA).toEqual({ 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 })
  })
})

describe('dados · raças e origens', () => {
  it.each(RACAS.map((r) => [r.id, r] as const))('%s tem origem, perícias e imagem válidas', (_id, r) => {
    expect(ORIGEM[r.origem]).toBeDefined()
    expect(ORIGEM[r.origem].racas).toContain(r.id)
    for (const s of r.pericias) expect(PERICIA[s], s).toBeDefined()
    for (const a of Object.keys(r.ajustes)) expect(ATRS).toContain(a)
    expect(r.img).toMatch(/^\/img\/.+\.(jpg|png)$/)
    expect(r.fortes.length).toBeGreaterThanOrEqual(3)
    expect(r.fracos.length).toBeGreaterThanOrEqual(3)
    expect(r.honra).toBeGreaterThanOrEqual(-1)
    expect(r.honra).toBeLessThanOrEqual(1)
  })

  it('honra inicial: Sentinela +1, Demônio −1, demais 0', () => {
    expect(Object.fromEntries(RACAS.map((r) => [r.id, r.honra]))).toEqual({ humano: 0, sentinela: 1, maykr: 0, demonio: -1, ciborgue: 0 })
  })

  it('toda origem lista só raças que existem', () => {
    const ids = RACAS.map((r) => r.id as string)
    for (const o of ORIGENS) for (const r of o.racas) expect(ids).toContain(r)
  })
})

describe('dados · classes', () => {
  it.each(CLASSES.map((c) => [c.id, c] as const))('%s referencia perícias, armas e armadura que existem', (_id, c) => {
    expect([6, 8, 10, 12]).toContain(c.dv)
    expect(c.tr).toHaveLength(2)
    for (const a of [...c.tr, ...c.principal, ...c.sugestao]) expect(ATRS).toContain(a)
    expect(new Set(c.sugestao).size).toBe(6)
    for (const s of c.pericias) expect(PERICIA[s], s).toBeDefined()
    expect(c.pericias.length).toBeGreaterThanOrEqual(c.nPericias)
    for (const k of [...c.kit, ...c.profExtras]) expect(ARMAS[k], k).toBeDefined()
    if (c.armadura) expect(ARMADURAS[c.armadura]).toBeDefined()
  })

  it.each(CLASSES.map((c) => [c.id, c] as const))('%s tem progressão do 1º ao 20º e IVH nos níveis certos', (_id, c) => {
    for (let n = 1; n <= 20; n++) expect(c.niveis[n], `nível ${n}`).toBeTruthy()
    for (const n of c.ivh) expect(c.niveis[n]).toContain('IVH')
    for (const n of [4, 8, 12, 16, 19]) expect(c.ivh).toContain(n)
    expect(c.subclasses.opcoes.length).toBeGreaterThanOrEqual(2)
    expect(c.subclasses.nivel).toBeGreaterThanOrEqual(1)
    expect(c.subclasses.nivel).toBeLessThanOrEqual(3)
  })

  it('IVH extra: Fuzileiro no 6º e 14º, Infiltrador no 10º', () => {
    const ivh = Object.fromEntries(CLASSES.map((c) => [c.id, c.ivh.length]))
    expect(ivh.fuzileiro).toBe(7)
    expect(ivh.infiltrador).toBe(6)
    expect(Object.values(ivh).filter((n) => n === 5)).toHaveLength(10)
  })

  it('tabelas de conjuração têm 20 níveis', () => {
    for (const t of Object.values(CCA)) expect(t).toHaveLength(20)
    for (const c of CLASSES) {
      if (c.conj?.truques) expect(c.conj.truques).toHaveLength(20)
      if (c.conj?.conhecidas) expect(c.conj.conhecidas).toHaveLength(20)
    }
  })

  it('conjuradores completos começam com 2 células de 1º nível', () => {
    expect(CCA.completo[0]).toBe('2')
    expect(CCA.completo[19]).toBe('4·3·3·3·3·2·2·1·1')
    expect(CCA.meio[0]).toBe('')
    expect(CCA.meio[1]).toBe('2')
    expect(CCA.terco[2]).toBe('2')
    expect(CCA.pacto[10]).toBe('3 × 5º')
  })
})

describe('dados · arsenal, antecedentes e honra', () => {
  it('toda arma tem dano no formato XdY e munição de tipo conhecido', () => {
    for (const a of Object.values(ARMAS)) {
      expect(a.dano, a.id).toMatch(/^\d+d\d+$/)
      if (a.mun) {
        expect(MUNICAO[a.mun.tipo], a.id).toBeDefined()
        expect(a.mun.gasto).toBeGreaterThan(0)
      }
    }
  })

  it('relíquias e imagens de armas existem', () => {
    for (const r of RELIQUIAS) expect(ARMAS[r].cat).toBe('reliquia')
    expect(ARMAS.pistola_uac.mun).toBeUndefined()
  })

  it('reserva de munição cresce com a Bandoleira (R-7.1)', () => {
    expect(MUNICAO.cartuchos.reserva).toEqual([30, 40, 50])
    expect(MUNICAO.balas.reserva).toEqual([90, 135, 180])
    for (const m of Object.values(MUNICAO)) expect(m.reserva[1]).toBeGreaterThanOrEqual(m.reserva[0])
  })

  it('antecedentes dão duas perícias diferentes que existem', () => {
    for (const a of ANTECEDENTES) {
      expect(a.pericias[0]).not.toBe(a.pericias[1])
      for (const s of a.pericias) expect(PERICIA[s], a.id).toBeDefined()
    }
  })

  it('faixas de honra cobrem −8 a +8 sem buraco nem sobreposição', () => {
    for (let h = -8; h <= 8; h++) expect(FAIXAS_HONRA.filter((f) => h >= f.min && h <= f.max), `honra ${h}`).toHaveLength(1)
  })

  it('pacote de entrada cresce com o nível', () => {
    for (let i = 1; i < PACOTE_ENTRADA.length; i++) {
      expect(PACOTE_ENTRADA[i].nivel).toBeGreaterThan(PACOTE_ENTRADA[i - 1].nivel)
      expect(PACOTE_ENTRADA[i].cristais).toBeGreaterThanOrEqual(PACOTE_ENTRADA[i - 1].cristais)
    }
  })

  it('armas do Guia (cap. 5) que tinham arte e faltavam no arsenal', () => {
    const esperadas: Record<string, [string, string, string | null, number | null]> = {
      canhao_gauss: ['Canhão Gauss', '3d10', 'celulas', 6],
      balista: ['Balista', '3d8', 'celulas', 3],
      acelerador: ['Acelerador', '1d6', 'celulas', 1],
      ciclador: ['Ciclador', '2d6', 'celulas', 2],
      pulverizador: ['Pulverizador', '3d6', 'estacas', 3],
      devastador: ['Devastador', '1d8', 'estacas', 2],
      chainshot: ['Chainshot', '2d10', 'nucleos', 1],
      lancador_granadas_cerco: ['Lançador de Granadas de Cerco', '3d8', 'foguetes', 1],
      maca_pavor: ['Maça do Pavor', '2d8', null, null],
      bfg: ['BFG 9000', '10d10', 'argent', 1],
      unmaykr: ['Unmaykr', '2d8', 'argent', 1],
      bfc: ['BFC', '8d10', 'argent', 1],
    }
    for (const [id, [nome, dano, mun, gasto]] of Object.entries(esperadas)) {
      const a = ARMAS[id]
      expect(a, id).toBeDefined()
      expect(a.nome).toBe(nome)
      expect(a.dano).toBe(dano)
      expect(a.mun?.tipo ?? null, id).toBe(mun)
      expect(a.mun?.gasto ?? null, id).toBe(gasto)
      expect(a.img, id).toMatch(/^\/img\/pacote\/a\d\d-/)
    }
    expect(['bfg', 'unmaykr', 'bfc'].map((id) => ARMAS[id].cat)).toEqual(['suprema', 'suprema', 'suprema'])
    expect(ARMAS.pulverizador.tr).toBe('DES')
    expect(ARMAS.bfc.tr).toBe('DES')
  })

  it('as 28 armas do pacote de artes (A01–A28) têm ficha, cada uma com a sua arte', () => {
    const imgs = Object.values(ARMAS).map((a) => a.img).filter((i): i is string => !!i && /\/a\d\d-/.test(i))
    const codigos = new Set(imgs.map((i) => i.match(/\/(a\d\d)-/)![1]))
    for (let n = 1; n <= 28; n++) expect(codigos.has('a' + String(n).padStart(2, '0')), 'A' + n).toBe(true)
  })

  it('Crisol: arte épica na ficha e V01 só como miniatura', () => {
    expect(ARMAS.crisol.img).toBe('/img/pacote/a23-crisol.jpg')
    expect(ARMAS.crisol.imgMini).toBe('/img/pacote/v01-crisol-isolado.jpg')
  })

  it('itens: equipamento, coletáveis, power-ups e melhorias do pacote, sem cenário', () => {
    const grupos = Object.fromEntries(['equipamento', 'coletavel', 'powerup', 'melhoria'].map((g) => [g, ITENS.filter((i) => i.grupo === g).length]))
    expect(grupos).toEqual({ equipamento: 5, coletavel: 11, powerup: 3, melhoria: 5 })
    for (const i of ITENS) {
      expect(i.img, i.id).toMatch(/^\/img\/pacote\/[ecpm]\d\d-/)
      expect(i.texto.length, i.id).toBeGreaterThan(10)
    }
    expect(ITENS.some((i) => /s0[12]-/.test(i.img))).toBe(false)
    expect(new Set(ITENS.map((i) => i.id)).size).toBe(ITENS.length)
  })

  it('cartões de regra e estilos têm texto', () => {
    for (const r of Object.values(REGRAS)) {
      expect(r.titulo).toBeTruthy()
      expect(r.texto.length).toBeGreaterThan(20)
      expect(r.fonte).toContain('Guia do Combatente')
    }
    expect(Object.keys(ESTILOS)).toContain('defesa')
  })
})

describe('dados · protocolos (Guia, cap. 8)', () => {
  it('catálogo 8.7: 186 cartões, ids únicos, contagem por nível do Guia', () => {
    expect(PROTOCOLOS).toHaveLength(186)
    expect(new Set(PROTOCOLOS.map((p) => p.id)).size).toBe(PROTOCOLOS.length)
    const porNivel: Record<number, number> = {}
    for (const p of PROTOCOLOS) porNivel[p.nivel] = (porNivel[p.nivel] ?? 0) + 1
    expect(porNivel).toEqual({ 0: 21, 1: 41, 2: 28, 3: 27, 4: 17, 5: 17, 6: 12, 7: 8, 8: 6, 9: 9 })
  })

  it('todo cartão tem ativação, alcance, duração, magia-base, efeito, tipo e classes', () => {
    for (const p of PROTOCOLOS) {
      for (const campo of ['nome', 'ativacao', 'alcance', 'duracao', 'base', 'efeito'] as const) expect(p[campo].length, `${p.id}.${campo}`).toBeGreaterThan(0)
      expect(TIPOS_PROTOCOLO, p.id).toContain(p.tipo)
      expect(p.classes.length, p.id).toBeGreaterThan(0)
      expect(p.nivel).toBeGreaterThanOrEqual(0)
      expect(p.nivel).toBeLessThanOrEqual(9)
    }
    expect(PROTOCOLO.mina_de_proximidade).toMatchObject({ nivel: 1, tipo: 'Tecnologia', novo: true, base: 'Glifo de Vigilância' })
    expect(PROTOCOLO.varredura_de_energia.procedimento).toBe(true)
    expect(PROTOCOLO.chama_argent).toMatchObject({ nivel: 0, ativacao: '1 ação', alcance: '18 m', base: 'Chama Sagrada' })
  })

  it('listas 8.8: toda entrada existe no catálogo, no nível certo, e o cartão cita a classe', () => {
    const classes = Object.keys(LISTAS_PROTOCOLOS)
    expect(classes.sort()).toEqual(['biomante', 'bravio', 'condutor', 'engenheiro', 'guardiao', 'guitarrador', 'hacker', 'herege', 'medico', 'soldado_tecnologico'])
    for (const [k, niveis] of Object.entries(LISTAS_PROTOCOLOS)) {
      for (const [n, ids] of Object.entries(niveis)) {
        expect(new Set(ids).size, `${k}/${n} sem repetidos`).toBe(ids.length)
        // Soldado Tecnológico e Hacker escolhem truques na lista do Engenheiro
        const dono = (k === 'soldado_tecnologico' || k === 'hacker') && n === '0' ? 'engenheiro' : k
        for (const id of ids) {
          expect(PROTOCOLO[id], `${k}/${n}: ${id}`).toBeDefined()
          expect(PROTOCOLO[id].nivel, `${k}/${n}: ${id}`).toBe(Number(n))
          expect(PROTOCOLO[id].classes, `${k}/${n}: ${id}`).toContain(dono)
        }
      }
    }
  })

  it('tamanho das listas por nível igual ao Guia', () => {
    const tam = (k: string) => Object.fromEntries(Object.entries(LISTAS_PROTOCOLOS[k]).map(([n, ids]) => [n, ids.length]))
    expect(tam('guitarrador')).toEqual({ 0: 7, 1: 12, 2: 10, 3: 6, 4: 5, 5: 5, 6: 2, 7: 4, 8: 2, 9: 2 })
    expect(tam('condutor')).toEqual({ 0: 12, 1: 16, 2: 13, 3: 13, 4: 9, 5: 6, 6: 8, 7: 5, 8: 5, 9: 5 })
    expect(tam('guardiao')).toEqual({ 1: 10, 2: 4, 3: 4, 4: 2, 5: 4 })
    expect(tam('bravio')).toEqual({ 1: 10, 2: 7, 3: 4, 4: 3, 5: 2 })
    expect(tam('soldado_tecnologico')).toEqual({ 0: 12, 1: 8, 2: 3, 3: 7, 4: 7 }) // truques: toda a lista do Engenheiro
    expect(tam('hacker')).toEqual({ 0: 12, 1: 4, 2: 4, 3: 3, 4: 2 })
  })
})

describe('motor · seletor de protocolos', () => {
  it('Condutor no 1º: 4 truques e 2 conhecidos, só até o 1º nível', () => {
    const p = ficha('maykr', 'condutor', { CAR: 15 })
    expect(limitesProtocolos(p)).toEqual({ truques: 4, protocolos: 2, nivelMax: 1, modo: 'conhecidos' })
    const disp = protocolosDisponiveis(p)
    expect(disp.every((id) => PROTOCOLO[id].nivel <= 1)).toBe(true)
    expect(disp.filter((id) => PROTOCOLO[id].nivel === 0)).toHaveLength(12)
    expect(disp).toContain('barreira_cinetica')
    expect(disp).not.toContain('granada_sonica')
  })

  it('preparados: mod do atributo + nível (mínimo 1)', () => {
    const m = ficha('humano', 'medico', { SAB: 16 })
    expect(limitesProtocolos(m)).toEqual({ truques: 3, protocolos: 4, nivelMax: 1, modo: 'preparados' })
    const e = ficha('humano', 'engenheiro', { INT: 8 })
    expect(limitesProtocolos(e).protocolos).toBe(1)
  })

  it('Herege (pacto): células de pacto definem o nível máximo', () => {
    const h = ficha('demonio', 'herege', { CAR: 14 })
    h.nivel = 5
    expect(limitesProtocolos(h)).toMatchObject({ truques: 3, protocolos: 6, nivelMax: 3 })
  })

  it('C-22 · Soldado Tecnológico de 3º nível: 2 truques, 3 conhecidos, CCA de 1º; Hacker: 3 truques', () => {
    const f = ficha('humano', 'fuzileiro', { INT: 14 })
    f.nivel = 3
    f.subclasse = 'Soldado Tecnológico'
    expect(limitesProtocolos(f)).toEqual({ truques: 2, protocolos: 3, nivelMax: 1, modo: 'conhecidos' })
    const h = ficha('humano', 'infiltrador', { INT: 14 })
    h.nivel = 10
    h.subclasse = 'Hacker'
    expect(limitesProtocolos(h)).toEqual({ truques: 4, protocolos: 7, nivelMax: 2, modo: 'conhecidos' })
    const g = ficha('humano', 'guardiao', { CAR: 16 })
    g.nivel = 5
    expect(limitesProtocolos(g)).toEqual({ truques: 0, protocolos: 5, nivelMax: 2, modo: 'preparados' })
  })

  it('Soldado Tecnológico escolhe truques na lista do Engenheiro', () => {
    const f = ficha('humano', 'fuzileiro', { INT: 14 })
    f.nivel = 3
    f.subclasse = 'Soldado Tecnológico'
    const disp = protocolosDisponiveis(f)
    expect(disp).toContain('disparo_termico')
    expect(disp).toContain('mina_de_proximidade')
    expect(disp).not.toContain('holograma')
  })

  it('o passo Protocolos cobra as quantidades e recusa o que não pode', () => {
    const p = ficha('maykr', 'condutor', { CAR: 15 })
    expect(pendencia(p, 'protocolos')).toBe('escolha 4 truques (0 marcados)')
    p.protocolos = ['canal_seguro', 'disparo_termico', 'jato_acido', 'raio_criogenico']
    expect(pendencia(p, 'protocolos')).toBe('escolha 2 protocolos (0 marcados)')
    p.protocolos.push('barreira_cinetica', 'holograma')
    expect(pendencia(p, 'protocolos')).toBeNull()
    p.protocolos.push('granada_sonica')
    expect(pendencia(p, 'protocolos')).toContain('Granada Sônica')
  })

  it('quem não conjura não tem limites', () => {
    expect(limitesProtocolos(novoPersonagem('X'))).toBeNull()
    expect(derivar(ficha('humano', 'berserker')).conj).toBeNull()
  })
})
