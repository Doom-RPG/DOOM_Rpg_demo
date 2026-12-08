import { describe, expect, it } from 'vitest'
import { GENEROS, rotulo } from '@/rules/motor'
import { ficha } from './helpers'

/** Juramento: "Tratamento" virou "Gênero" (Masculino, Feminino, Outros). */
describe('gênero · rótulos de raça e classe', () => {
  it('três opções com os nomes da tela', () => {
    expect(GENEROS).toEqual({ masculino: 'Masculino', feminino: 'Feminino', outros: 'Outros' })
  })

  it('Masculino usa a primeira forma; Feminino, a segunda', () => {
    const p = ficha('humano', 'fuzileiro')
    p.genero = 'masculino'
    expect(rotulo(p)).toBe('Humano · Fuzileiro UAC')
    p.genero = 'feminino'
    expect(rotulo(p)).toBe('Humana · Fuzileira UAC')
    p.subclasse = 'Veterano'
    expect(rotulo(p)).toBe('Humana · Fuzileira UAC (Veterano)')
  })

  it('Outros usa os nomes do Guia, sem inventar formas neutras', () => {
    const p = ficha('sentinela', 'guardiao')
    p.genero = 'outros'
    expect(rotulo(p)).toBe('Sentinela da Noite · Guardião Praetor')
    const q = ficha('humano', 'medico')
    q.genero = 'outros'
    expect(rotulo(q)).toBe('Humano · Médico de Campo Bio-Tech')
  })

  it('ficha nova começa em Masculino', () => {
    expect(ficha('maykr', 'condutor').genero).toBe('masculino')
  })
})
