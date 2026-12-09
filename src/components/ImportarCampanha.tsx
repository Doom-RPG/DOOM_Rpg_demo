'use client'
import { useState, type ChangeEvent } from 'react'
import { importarCampanha } from '@/lib/pacote'
import { avisar } from '@/store'

/** Botão para o jogador carregar o arquivo da campanha que o Mestre exportou (capítulos, imagens e Codex). */
export default function ImportarCampanha({ rotulo = 'Importar arquivo do Mestre', classe = 'btn btn-s btn-sm on-carvao' }: { rotulo?: string; classe?: string }) {
  const [ocupado, setOcupado] = useState(false)
  async function importar(e: ChangeEvent<HTMLInputElement>) {
    const alvo = e.target
    const f = alvo.files?.[0]
    if (!f) return
    setOcupado(true)
    try {
      const r = await importarCampanha(JSON.parse(await f.text()))
      avisar(`Campanha atualizada: ${r.capitulos} capítulo(s), ${r.codex} arquivo(s) do Codex.`)
    } catch (err) {
      avisar(err instanceof Error ? err.message : 'Arquivo inválido.', true)
    } finally {
      setOcupado(false)
      alvo.value = ''
    }
  }
  return (
    <label className={classe} style={{ cursor: 'pointer' }} aria-busy={ocupado}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 4v12M7 11l5 5 5-5" /><path d="M4 20h16" /></svg>{ocupado ? 'Importando…' : rotulo}
      <input type="file" accept="application/json,.json" className="vh" aria-label="Importar campanha" disabled={ocupado} onChange={importar} />
    </label>
  )
}
