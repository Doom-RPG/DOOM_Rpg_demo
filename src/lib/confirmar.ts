import { proxy, ref } from 'valtio'

export interface PedidoConfirmacao {
  titulo: string
  texto?: string
  /** rótulo do botão que confirma ("Apagar", "Descartar", "Entrar") */
  acao: string
  /** ação destrutiva: o botão fica em vermelho UAC, não em brasa */
  perigo?: boolean
}

/** Pedido aberto agora (no máximo um). O Shell desenha o diálogo a partir daqui. */
export const confirmacao = proxy<{ pedido: (PedidoConfirmacao & { responder: (ok: boolean) => void }) | null }>({ pedido: null })

/**
 * Pergunta temática no lugar do window.confirm: `if (!(await confirmar({ … }))) return`.
 * Responde true em "acao" e false em Cancelar, Esc ou clique fora. Um pedido novo cancela o anterior.
 */
export function confirmar(pedido: PedidoConfirmacao): Promise<boolean> {
  confirmacao.pedido?.responder(false)
  return new Promise((resolver) => {
    const responder = ref((ok: boolean) => {
      confirmacao.pedido = null
      resolver(ok)
    })
    confirmacao.pedido = { ...pedido, responder }
  })
}
