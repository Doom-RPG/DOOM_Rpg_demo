/**
 * O sistema pede menos movimento (prefers-reduced-motion)? O CSS já corta as animações;
 * isto é para o que o JS anima por conta própria, como o giro automático do Visor 3D.
 */
export function movimentoReduzido() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}
