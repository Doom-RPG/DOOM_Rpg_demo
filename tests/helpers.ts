import type { Atr, ClasseId, RacaId } from '@/rules/dados'
import { novoPersonagem, type Personagem } from '@/rules/motor'

/** Caso C-1 do Manual do Sistema: Rhea Vance, Humana, Fuzileira, nível 1. */
export function rhea(): Personagem {
  const p = novoPersonagem('Rhea Vance', 1, 'padrao')
  p.tratamento = 1
  p.raca = 'humano'
  p.classe = 'fuzileiro'
  p.antecedente = 'fuzileiro_bg'
  p.estilo = 'defesa'
  p.atributosBase = { FOR: 14, DES: 15, CON: 13, INT: 10, SAB: 12, CAR: 8 }
  p.pericias = { raca: ['percepcao'], classe: ['atletismo', 'intimidacao'], trocas: ['sobrevivencia', 'intuicao'] }
  return p
}

/** Ficha mínima para testar uma combinação de raça e classe. */
export function ficha(raca: RacaId, classe: ClasseId, atr: Partial<Record<Atr, number>> = {}, nivel = 1): Personagem {
  const p = novoPersonagem('Teste', nivel, 'padrao')
  p.raca = raca
  p.classe = classe
  p.atributosBase = { FOR: 10, DES: 10, CON: 10, INT: 10, SAB: 10, CAR: 10, ...atr }
  return p
}
