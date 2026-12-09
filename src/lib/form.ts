/** `v-model.number` do Vue: vira número quando dá para ler como número; senão fica o texto digitado. */
export function numero(v: string): number {
  const n = parseFloat(v)
  return (Number.isNaN(n) ? v : n) as number
}
