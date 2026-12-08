// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FichaImpressa from '@/components/FichaImpressa.vue'
import { selar } from '@/rules/motor'
import { rheaNoNivel3 } from './helpers'

/** "Imprimir dossiê": a Ficha de Combatente do Guia (Apêndice, pp. 104–105), frente e verso. */
describe('ficha impressa · Guia, Apêndice', () => {
  const montar = () => mount(FichaImpressa, { props: { p: rheaNoNivel3() } })
  const txt = (w: ReturnType<typeof montar>) => w.text().replace(/\s+/g, ' ')

  it('duas folhas A4: frente e verso', () => {
    const w = montar()
    const folhas = w.findAll('.folha')
    expect(folhas).toHaveLength(2)
    expect(folhas[0].text()).toContain('Frente')
    expect(folhas[1].text()).toContain('Verso')
  })

  it('frente: identidade, Atributos, Sobrevivência, Recursos do Slayer, munição, TR e Perícias', () => {
    const f = montar().findAll('.folha')[0]
    const titulos = f.findAll('.barra').map((b) => b.text())
    expect(titulos).toEqual(['Atributos', 'Sobrevivência', 'Recursos do Slayer', 'Munição', 'Testes de resistência e Perícias'])
    const t = f.text().replace(/\s+/g, ' ')
    for (const rot of ['Nome do personagem', 'Jogador', 'Raça / Linhagem', 'Classe (nome DOOM) e nível', 'Antecedente', 'Subclasse', 'Idiomas', 'Origem', 'Retrato']) expect(t, rot).toContain(rot)
    expect(t).toContain('Rhea Vance')
    expect(t).toContain('Humana')
    expect(t).toContain('Fuzileira UAC · 3')
    expect(t).toContain('Veterano')
    for (const rot of ['PV máximos', 'PV atuais', 'PV temporários', 'PEP máximo', 'PEP atual', 'Classe de Armadura', 'Iniciativa', 'Deslocamento', 'Bônus de proficiência', 'Dados de Vida', 'Testes contra a morte']) expect(t, rot).toContain(rot)
    for (const rot of ['Combustível', 'Ombro · Ciclo', 'Soco de Sangue', 'Execuções', 'Honra (−8 a +8)']) expect(t, rot).toContain(rot)
    for (const m of ['Cartuchos', 'Balas', 'Células', 'Foguetes', 'Estacas', 'Núcleos', 'Argent']) expect(t, m).toContain(m)
    expect(f.findAll('.pericia')).toHaveLength(18)
    expect(f.findAll('.tr')).toHaveLength(6)
  })

  it('frente: valores vêm do motor', () => {
    const t = txt(montar())
    expect(t).toMatch(/PV máximos 25/)
    expect(t).toMatch(/PEP máximo 7/)
    expect(t).toMatch(/Classe de Armadura 17/)
    expect(t).toMatch(/Execuções 1d6\+3/)
    expect(t).toContain('Escopeta de Combate')
  })

  it('verso: Arsenal, Relíquia/Mods/Células, Características, Protocolos, Equipamento e História', () => {
    const v = montar().findAll('.folha')[1]
    expect(v.findAll('.barra').map((b) => b.text())).toEqual([
      'Arsenal', 'Relíquia, mods e células', 'Características de raça e classe', 'Protocolos, faixas, injetores ou estigmas',
      'Equipamento, coletáveis e melhorias', 'História e anotações',
    ])
    const t = v.text().replace(/\s+/g, ' ')
    for (const col of ['Arma', 'Acerto / CD', 'Dano', 'Alcance', 'Munição']) expect(t, col).toContain(col)
    expect(t).toContain('Logística de Guerra')
    expect(t).toContain('Ninguém fica para trás.')
  })

  it('sem retrato, mostra a moldura vazia; com foto, a imagem', () => {
    const p = selar(rheaNoNivel3())
    expect(mount(FichaImpressa, { props: { p } }).find('.retrato img').exists()).toBe(false)
    p.foto = 'data:image/jpeg;base64,AAAA'
    expect(mount(FichaImpressa, { props: { p } }).find('.retrato img').attributes('src')).toBe(p.foto)
  })
})
