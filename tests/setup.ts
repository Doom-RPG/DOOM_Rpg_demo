/**
 * Node 25+ traz um `localStorage` global próprio, indefinido sem --localstorage-file, que esconde o do happy-dom.
 * Quando isso acontece, os testes ganham um armazenamento em memória com a mesma interface.
 */
function armazenamentoEmMemoria(): Storage {
  const dados = new Map<string, string>()
  return {
    get length() { return dados.size },
    clear: () => dados.clear(),
    getItem: (k: string) => (dados.has(k) ? dados.get(k)! : null),
    key: (i: number) => [...dados.keys()][i] ?? null,
    removeItem: (k: string) => { dados.delete(k) },
    setItem: (k: string, v: string) => { dados.set(k, String(v)) },
  }
}

let atual: Storage | undefined
try {
  atual = globalThis.localStorage
} catch {
  atual = undefined
}
if (!atual) Object.defineProperty(globalThis, 'localStorage', { value: armazenamentoEmMemoria(), configurable: true, writable: true })
