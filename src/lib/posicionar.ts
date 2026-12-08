/**
 * Posição de um cartão flutuante (regra, descrição de arma) em `position: fixed`:
 * abre abaixo do termo; vira para cima sem espaço; encosta nas margens de 12 px; limita a altura com rolagem.
 */
export interface Caixa {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}
export interface Posicao {
  top: number
  left: number
  largura: number
  maxAltura: number
  acima: boolean
}

export function posicionarCartao(
  gatilho: Caixa,
  cartao: { largura: number; altura: number },
  tela: { largura: number; altura: number },
  margem = 12,
  gap = 10,
): Posicao {
  const largura = Math.min(cartao.largura, tela.largura - 2 * margem)
  const left = Math.max(margem, Math.min(gatilho.left, tela.largura - margem - largura))
  const abaixo = tela.altura - margem - (gatilho.bottom + gap)
  const acimaEspaco = gatilho.top - gap - margem
  let acima: boolean
  if (cartao.altura <= abaixo) acima = false
  else if (cartao.altura <= acimaEspaco) acima = true
  else acima = acimaEspaco > abaixo
  const maxAltura = Math.max(80, acima ? acimaEspaco : abaixo)
  const altura = Math.min(cartao.altura, maxAltura)
  const top = acima ? gatilho.top - gap - altura : gatilho.bottom + gap
  return { top: Math.max(margem, top), left, largura, maxAltura, acima }
}
