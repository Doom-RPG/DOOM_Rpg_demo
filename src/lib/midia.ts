/**
 * Imagens e modelos 3D da campanha no IndexedDB (o localStorage só aguenta uns 5 MB).
 * O estado guarda apenas o id. Sem IndexedDB (testes, navegação privada antiga), cai num mapa em memória.
 */
export interface Midia {
  id: string
  nome: string
  tipo: string
  blob: Blob
  criadoEm: string
}

const BANCO = 'portal-argent-midia'
const LOJA = 'arquivos'
const memoria = new Map<string, Midia>()
const urls = new Map<string, string>()

function abrir(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((ok) => {
    try {
      const req = indexedDB.open(BANCO, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(LOJA, { keyPath: 'id' })
      req.onsuccess = () => ok(req.result)
      req.onerror = () => ok(null)
    } catch {
      ok(null)
    }
  })
}
async function operar<T>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  const db = await abrir()
  if (!db) return undefined
  return new Promise((ok, erro) => {
    const tx = db.transaction(LOJA, modo)
    const req = fn(tx.objectStore(LOJA))
    req.onsuccess = () => ok(req.result)
    req.onerror = () => erro(req.error)
  })
}

export async function salvarMidia(blob: Blob, nome: string, id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)): Promise<string> {
  const m: Midia = { id, nome, tipo: blob.type, blob, criadoEm: new Date().toISOString() }
  const db = await abrir()
  if (db) await operar('readwrite', (s) => s.put(m))
  else memoria.set(id, m)
  return id
}

export async function lerMidia(id: string): Promise<Midia | null> {
  if (memoria.has(id)) return memoria.get(id)!
  return ((await operar<Midia>('readonly', (s) => s.get(id))) as Midia | undefined) ?? null
}

export async function apagarMidia(id: string) {
  memoria.delete(id)
  if (urls.has(id)) {
    URL.revokeObjectURL?.(urls.get(id)!)
    urls.delete(id)
  }
  await operar('readwrite', (s) => s.delete(id))
}

/** URL temporária (blob:) para mostrar a mídia; fica em cache enquanto a página está aberta. */
export async function urlMidia(id: string | null | undefined): Promise<string | null> {
  if (!id) return null
  if (urls.has(id)) return urls.get(id)!
  const m = await lerMidia(id)
  if (!m) return null
  const u = URL.createObjectURL(m.blob)
  urls.set(id, u)
  return u
}

/** Data URL (base64) para levar a mídia no arquivo da campanha. */
export async function midiaParaDataUrl(id: string): Promise<{ nome: string; dados: string } | null> {
  const m = await lerMidia(id)
  if (!m) return null
  const dados = await new Promise<string>((ok, erro) => {
    const r = new FileReader()
    r.onload = () => ok(r.result as string)
    r.onerror = () => erro(r.error)
    r.readAsDataURL(m.blob)
  })
  return { nome: m.nome, dados }
}

export async function dataUrlParaMidia(id: string, nome: string, dados: string) {
  const [cab, b64] = dados.split(',')
  const tipo = cab.match(/data:([^;]+)/)?.[1] ?? 'application/octet-stream'
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  await salvarMidia(new Blob([bytes], { type: tipo }), nome, id)
}

/** Reduz uma imagem enviada (lado maior até `lado` px, JPEG), como em foto.ts, sem cortar. Sem canvas, devolve o original. */
export function comprimirImagem(arquivo: File, lado = 1600, qualidade = 0.82): Promise<Blob> {
  return new Promise((ok, erro) => {
    if (!arquivo.type.startsWith('image/')) return erro(new Error('não é imagem'))
    const url = URL.createObjectURL(arquivo)
    const img = new Image()
    img.onerror = () => erro(new Error('imagem inválida'))
    img.onload = () => {
      const escala = Math.min(1, lado / Math.max(img.width, img.height))
      const tela = document.createElement('canvas')
      tela.width = Math.round(img.width * escala)
      tela.height = Math.round(img.height * escala)
      const ctx = tela.getContext?.('2d')
      if (!ctx) return ok(arquivo)
      ctx.drawImage(img, 0, 0, tela.width, tela.height)
      tela.toBlob((b) => (URL.revokeObjectURL(url), ok(b ?? arquivo)), 'image/jpeg', qualidade)
    }
    img.src = url
  })
}
