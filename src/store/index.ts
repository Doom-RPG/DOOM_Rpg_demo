import { proxy, subscribe } from 'valtio'
import { carregar, criarAcoes, gravar, type Aviso, type Estado } from './base'

export * from './base'

/**
 * Estado do Portal: um proxy do Valtio, mutável como antes (`store.campanha.titulo = '…'`).
 * Telas React leem com `useSnapshot(store)` e escrevem direto no `store`.
 * Persistido no localStorage (chave `portal-argent/v1`) a cada mudança.
 */
export const store = proxy<Estado>(carregar())
subscribe(store, () => gravar(store))

export const avisos = proxy<Aviso[]>([])

export const {
  combatente, salvarCombatente, removerCombatente, nivelAlvo, niveisPendentes, resetar, resumoCombatente,
  registrarPM, ajustarPM, removerPM, pmAtual, encerrarCapituloAtual, avisar, fecharAviso, pausarAviso, retomarAviso,
} = criarAcoes(store, avisos)
