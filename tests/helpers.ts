import type { Atr, ClasseId, RacaId } from '@/rules/dados'
import { novoPersonagem, selar, type Personagem } from '@/rules/motor'

/** Caso C-1 do Manual do Sistema: Rhea Vance, Humana, Fuzileira, nível 1. Só existe nos testes. */
export function rhea(): Personagem {
  const p = novoPersonagem('Rhea Vance', 1, 'padrao')
  p.genero = 'feminino'
  p.raca = 'humano'
  p.classe = 'fuzileiro'
  p.antecedente = 'fuzileiro_bg'
  p.estilo = 'defesa'
  p.atributosBase = { FOR: 14, DES: 15, CON: 13, INT: 10, SAB: 12, CAR: 8 }
  p.pericias = { raca: ['percepcao'], classe: ['atletismo', 'intimidacao'], trocas: ['sobrevivencia', 'intuicao'] }
  return p
}

/** Rhea já selada no 3º nível, aprovada e ferida: a ficha que as telas usam como cenário de teste. */
export function rheaNoNivel3(): Personagem {
  let p = rhea()
  p.id = 'rhea-teste'
  p.nivel = 3
  p.subclasse = 'Veterano'
  p.historia = { onde: 'No hangar 4 da estação de Phobos.', perdeu: 'A irmã, em Phobos.', jurou: 'Ninguém fica para trás.' }
  p = selar(p)
  p.status = 'aprovado'
  p.honra = 2
  p.estado.pv = 18
  p.estado.pep = 3
  p.estado.municao = { cartuchos: 9, balas: 32 }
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
