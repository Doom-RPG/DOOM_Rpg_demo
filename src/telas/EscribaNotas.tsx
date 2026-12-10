'use client'
import { cx } from '@/lib/cx'
import { sx } from '@/lib/cx'
import Restrito from '@/components/Restrito'
import { capituloEmCurso, pacoteDaSessao, registrarNota, removerNota } from '@/lib/livro'
import { useLocal, useVivo } from '@/lib/vivo'
import { avisar, store } from '@/store'
import { useTitulo } from '@/lib/titulo'
import { confirmar } from '@/lib/confirmar'

const vazia = () => ({ local: '', oque: '', fala: '', autor: '', secreta: false })
const hora = (iso: string) => new Date(iso).toTimeString().slice(0, 5)
const ordenados = () => [...store.livro.capitulos].sort((a, b) => a.numero - b.numero)

/** Escriba · notas de cena do Mestre. Notas secretas nunca entram no pacote nem no Livro. */
export default function EscribaNotas() {
  useVivo(store)
  useTitulo('Escriba · notas de cena')
  const mestre = store.papel === 'mestre'
  const caps = ordenados()
  const l = useLocal(() => ({ capId: (capituloEmCurso('mestre')?.id ?? ordenados().at(-1)?.id ?? null) as string | null, nota: vazia(), pacote: '' }))
  const nota = l.nota
  const notas = store.livro.notas.filter((n) => n.capituloId === l.capId).sort((a, b) => a.quando.localeCompare(b.quando))
  const autores = store.combatentes.map((p) => p.nome).filter(Boolean)

  function registrar() {
    if (!nota.oque.trim()) return avisar('Configuração instável: diga o que aconteceu.', true)
    registrarNota(l.capId, { ...nota, oque: nota.oque.trim(), local: nota.local.trim(), fala: nota.fala.trim() })
    Object.assign(nota, vazia())
    avisar('Nota registrada.')
  }
  function gerar() {
    if (!l.capId) return
    l.pacote = pacoteDaSessao(l.capId)
  }
  async function copiar() {
    try {
      await navigator.clipboard.writeText(l.pacote)
      avisar('Pacote copiado. Cole no Projeto da campanha no Claude.')
    } catch {
      avisar('Não foi possível copiar: selecione o texto e copie à mão.', true)
    }
  }

  return (
    <div className="pa pg">
      <div className="atmo" style={{ background: "radial-gradient(70% 40% at 100% 0, rgba(139,15,12,.22), transparent 70%), linear-gradient(rgba(232,220,200,.02) 1px, transparent 1px) 0 0/56px 56px, var(--inferno)" }} />
      <main className="wrap z" style={{ paddingTop: 20, paddingBottom: 44, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <nav aria-label="Caminho" className="crumbs">
            <a href="/comando">COMANDO</a>
            <span aria-hidden="true">›</span>
            <span>ESCRIBA</span>
            <span aria-hidden="true">›</span>
            <b aria-current="page">NOTAS</b>
          </nav>
          <h1 className="dsp dsp-fluid">Escriba · notas de cena</h1>
        </div>
        {!mestre ? <Restrito /> : <>
          <div className="fld" style={{ maxWidth: 420 }}>
            <label htmlFor="n-cap">Capítulo</label>
            <select id="n-cap" value={l.capId ?? ''} onChange={(ev) => (l.capId = (ev.target.value === '' ? null : ev.target.value) as never)} className="inp">
              <option value="">Sem capítulo (notas gerais)</option>
              {(caps).map((c) => (
                <option key={c.id} value={c.id}>
                  {"Capítulo "}
                  {c.numero}
                  {" · "}
                  {c.titulo || 'Sem título'}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "flex-start" }}>
            <form aria-label="Nota de cena" onSubmit={(ev) => { ev.preventDefault(); registrar() }} className="pn metal e-sangue" style={{ '--cut': "20px", flex: "999 1 560px", minWidth: "0", padding: "clamp(16px, 3vw, 26px)", display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <h2 className="hc" style={{ fontSize: 28 }}>
                  {"Nota de cena · "}
                  <span className="mono">{hora(new Date().toISOString())}</span>
                </h2>
                <span className="mut" style={{ fontSize: 15 }}>Campos vazios viram [LACUNA] no texto.</span>
              </div>
              <div className="fld">
                <label htmlFor="n-local">Local</label>
                <input id="n-local" value={nota.local ?? ''} onChange={(ev) => (nota.local = ev.target.value as never)} className="inp" />
              </div>
              <div className="fld">
                <label htmlFor="n-oque">O que aconteceu</label>
                <textarea id="n-oque" value={nota.oque ?? ''} onChange={(ev) => (nota.oque = ev.target.value as never)} rows={3} className="inp" />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr minmax(140px, 200px)", gap: 12, alignItems: "end" }}>
                <div className="fld">
                  <label htmlFor="n-fala">Fala</label>
                  <input id="n-fala" value={nota.fala ?? ''} onChange={(ev) => (nota.fala = ev.target.value as never)} placeholder="“Ninguém fica para trás.”" className="inp" />
                </div>
                <div className="fld">
                  <label htmlFor="n-autor">De quem</label>
                  <input id="n-autor" value={nota.autor ?? ''} onChange={(ev) => (nota.autor = ev.target.value as never)} list="n-autores" className="inp" />
                  <datalist id="n-autores">
                    {(autores).map((a) => (
                      <option key={a} value={a} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div className="fld">
                <span className="lbl">Visibilidade</span>
                <div role="radiogroup" aria-label="Visibilidade da nota" className="seg seg-w" style={{ maxWidth: 340 }}>
                  <button type="button" role="radio" aria-checked={!nota.secreta} onClick={() => { nota.secreta = false }} className="ok">Público</button>
                  <button type="button" role="radio" aria-checked={nota.secreta} onClick={() => { nota.secreta = true }}>Secreto</button>
                </div>
              </div>
              <div className="hr" />
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
                <button type="button" onClick={registrar} className="btn btn-p btn-lg">Registrar nota</button>
                <button type="button" onClick={async () => { if (await confirmar({ titulo: 'Limpar a nota?', texto: 'O que foi digitado e ainda não foi registrado se perde.', acao: 'Limpar' })) Object.assign(nota, vazia()) }} className="btn btn-g">Limpar</button>
              </div>
            </form>
            <aside aria-label="Linha do tempo" className="pn metal" style={{ flex: "1 1 340px", maxWidth: 460, padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 className="hc" style={{ fontSize: 22 }}>Linha do tempo</h2>
                <span className="mono mut" style={{ fontSize: 14 }}>
                  {notas.length}
                  {" NOTA(S)"}
                </span>
              </div>
              <div className="orn"><i /></div>
              <ol style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {(notas).map((n) => (
                  <li key={n.id} style={sx({ display: "grid", gridTemplateColumns: "52px 1fr auto", gap: 10, padding: "10px 8px", alignItems: "start" }, n.secreta ? 'background: rgba(139,15,12,.12)' : '')}>
                    <span className="mono c-ouro" style={{ fontSize: 14 }}>{hora(n.quando)}</span>
                    <span style={{ fontSize: 16 }}>
                      <b>{n.local || 'Nota'}</b>
                      {" · "}
                      {n.oque}
                      {!!n.fala && <>
                        {" · “"}
                        {n.fala.replace(/[“”]/g, '')}
                        ”
                        {n.autor ? `, ${n.autor}` : ''}
                      </>}
                    </span>
                    <span style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                      <span className={cx("tag", n.secreta ? '' : 'ok')} style={{ minHeight: 22, fontSize: 14 }}>{n.secreta ? 'Secreto' : 'Púb.'}</span>
                      <button aria-label={`Apagar nota das ${hora(n.quando)}`} onClick={async () => { if (await confirmar({ titulo: `Apagar a nota das ${hora(n.quando)}?`, texto: 'Não há como desfazer.', acao: 'Apagar', perigo: true })) removerNota(n.id) }} className="btn btn-g btn-sm">Apagar</button>
                    </span>
                  </li>
                ))}
              </ol>
              {!notas.length && <p className="mut" style={{ fontSize: 15 }}>Nenhuma nota neste capítulo.</p>}
              <div className="hr" />
              <button disabled={!l.capId} onClick={gerar} className="btn btn-s on-carvao btn-w">Gerar pacote da sessão</button>
              {!!l.pacote && <>
                <pre className="mono caixa caixa-forte" style={{ margin: "0", padding: "12px 14px", fontSize: 14, lineHeight: 1.55, whiteSpace: "pre-wrap", color: "var(--osso-2)" }}>{l.pacote}</pre>
                <button onClick={copiar} className="btn btn-s btn-sm on-carvao">Copiar pacote</button>
              </>}
              <span className="mut" style={{ fontSize: 14 }}>
                O pacote vai para o Projeto da campanha no Claude. Nada é publicado sem a sua aprovação na Revisão.
              </span>
            </aside>
          </div>
        </>}
      </main>
    </div>
  )
}
