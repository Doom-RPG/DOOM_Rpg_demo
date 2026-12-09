import { useState, useSyncExternalStore } from 'react'
import { proxy, snapshot, subscribe } from 'valtio'

/**
 * Liga o componente a um objeto reativo (o store ou um estado local), do jeito que o Vue fazia:
 * qualquer mudança redesenha a tela, e a tela lê e escreve direto no objeto (`store.campanha.titulo = …`).
 * A notificação é síncrona, então campos controlados não perdem o cursor.
 */
export function useVivo<T extends object>(p: T): T {
  useSyncExternalStore(
    (avisar) => subscribe(p, avisar, true),
    () => snapshot(p),
    () => snapshot(p),
  )
  return p
}

/** Estado local reativo (os `ref`/`reactive` de uma tela Vue), criado uma vez e ligado ao componente. */
export function useLocal<T extends object>(inicial: () => T): T {
  const [p] = useState(() => proxy(inicial()))
  return useVivo(p)
}
