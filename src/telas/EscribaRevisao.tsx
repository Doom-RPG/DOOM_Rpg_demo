'use client'
import { Fragment } from 'react'
import { cx } from '@/lib/cx'
import { vf } from '@/lib/cx'
import { useEffect } from 'react'
import Restrito from '@/components/Restrito'
import { analisarRevisao, capituloEmCurso, publicarRevisao, rotaCapitulo } from '@/lib/livro'
import { useLocal, useVivo } from '@/lib/vivo'
import { avisar, store } from '@/store'
import { useTitulo } from '@/lib/titulo'

const ordenados = () => [...store.livro.capitulos].sort((a, b) => a.numero - b.numero)

/** Escriba · revisão do capítulo colado: [FATO], [FALA] e [LACUNA]. Só publica com todas as lacunas respondidas. */
export default function EscribaRevisao() {
  useVivo(store)
  useTitulo('Revisão do capítulo')
  const mestre = store.papel === 'mestre'
  const caps = ordenados()
  const l = useLocal(() => ({ capId: (capituloEmCurso('mestre')?.id ?? ordenados().at(-1)?.id ?? null) as string | null, texto: '', respostas: [] as string[], aprovado: false }))
  const cap = store.livro.capitulos.find((c) => c.id === l.capId) ?? null
  const analise = analisarRevisao(l.texto)
  // o watch do Vue: uma resposta por lacuna, guardando as já escritas
  useEffect(() => {
    l.respostas = Array.from({ length: analise.lacunas.length }, (_, i) => l.respostas[i] ?? '')
  }, [analise.lacunas.length])
  const faltam = analise.lacunas.filter((_, i) => !l.respostas[i]?.trim()).length
  const palavras = l.texto.trim() ? l.texto.trim().split(/\s+/).length : 0

  /** Pedaços do texto com as marcas destacadas (as lacunas preenchidas já aparecem com a resposta). */
  const pedacos: { tipo: 't' | 'fato' | 'fala' | 'lac' | 'ok'; texto: string }[] = []
  {
    let k = 0
    let ultimo = 0
    for (const m of l.texto.matchAll(/\[(FATO|FALA|LACUNA):[^\]]*\]/g)) {
      if (m.index! > ultimo) pedacos.push({ tipo: 't', texto: l.texto.slice(ultimo, m.index) })
      if (m[1] === 'LACUNA') {
        const r = l.respostas[k++]?.trim()
        pedacos.push(r ? { tipo: 'ok', texto: r } : { tipo: 'lac', texto: m[0] })
      } else pedacos.push({ tipo: m[1] === 'FATO' ? 'fato' : 'fala', texto: m[0] })
      ultimo = m.index! + m[0].length
    }
    if (ultimo < l.texto.length) pedacos.push({ tipo: 't', texto: l.texto.slice(ultimo) })
  }
  function aprovar() {
    if (!cap) return
    try {
      publicarRevisao(cap.id, l.texto, l.respostas)
      l.aprovado = true
      avisar('Capítulo publicado para o grupo.')
    } catch (e) {
      avisar(e instanceof Error ? e.message : 'Não foi possível publicar.', true)
    }
  }

  return (
    <div className="pa pg">
      <div className="atmo" style={{ background: "radial-gradient(70% 40% at 100% 0, rgba(139,15,12,.22), transparent 70%), linear-gradient(rgba(232,220,200,.02) 1px, transparent 1px) 0 0/56px 56px, var(--inferno)" }} />
      {!!(l.aprovado && cap) && <div className="wrap z" style={{ paddingTop: 16 }}>
        <div role="status" className="toast">
          <span className="ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg>
          </span>
          Capítulo publicado. A guerra continua.
          <span style={{ flex: 1 }} />
          <a href={rotaCapitulo(cap)} className="btn btn-s btn-sm">Ler no Livro</a>
        </div>
      </div>}
      <main className="wrap z" style={{ paddingTop: 20, paddingBottom: 44, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <nav aria-label="Caminho" className="crumbs">
              <a href="/comando">COMANDO</a>
              <span aria-hidden="true">›</span>
              <span>ESCRIBA</span>
              <span aria-hidden="true">›</span>
              <b aria-current="page">REVISÃO</b>
            </nav>
            <h1 className="dsp dsp-fluid">Revisão do capítulo</h1>
          </div>
          {!!mestre && <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <span className="mk mk-fato" style={{ fontSize: 14 }}>
              {analise.fatos}
              {" FATO(S)"}
            </span>
            <span className="mk mk-fala" style={{ fontSize: 14 }}>
              {analise.falas}
              {" FALA(S)"}
            </span>
            <span className={cx("mk", faltam ? 'mk-lac' : 'mk-fato')} style={{ fontSize: 14 }}>
              {faltam}
              {" LACUNA(S)"}
            </span>
          </div>}
        </div>
        {!mestre ? <Restrito /> : !caps.length ? <div className="drop" style={{ minHeight: 220, padding: 24 }}>
          <span className="hc" style={{ fontSize: 22, color: "var(--osso)" }}>Nenhum capítulo no Livro.</span>
          <span style={{ fontSize: 16 }}>Crie o capítulo no Livro antes de revisar o texto.</span>
          <a href="/livro" className="btn btn-s">Abrir o Livro</a>
        </div> : <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "flex-start" }}>
          <section aria-label="Capítulo colado para revisão" className="pn metal" style={{ '--cut': "20px", flex: "999 1 560px", minWidth: "0", padding: "clamp(16px, 3vw, 26px)", display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
              <div className="fld" style={{ flex: "1 1 260px" }}>
                <label htmlFor="rev-cap">Capítulo</label>
                <select id="rev-cap" value={l.capId ?? ''} onChange={(ev) => (l.capId = ev.target.value as never)} className="inp">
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
              <span className="mono mut" style={{ fontSize: 14 }}>
                {palavras}
                {" PALAVRAS"}
              </span>
            </div>
            <div className="fld">
              <label htmlFor="rev-texto">Colar capítulo</label>
              <textarea id="rev-texto" value={l.texto ?? ''} onChange={(ev) => (l.texto = ev.target.value as never)} rows={10} placeholder="Cole aqui o texto que o Escriba devolveu." className="inp lore" />
            </div>
            {!!l.texto && <div aria-label="Prévia com as marcas" className="lore" style={{ fontSize: 18, lineHeight: 1.85, maxWidth: 760, whiteSpace: "pre-line" }}>
              {vf(pedacos, (p, i) => (
                <Fragment key={i}>
                  {(p.tipo === 't') ? <span>{p.texto}</span> : <span className={cx("mk", { 'mk-fato': p.tipo === 'fato' || p.tipo === 'ok', 'mk-fala': p.tipo === 'fala', 'mk-lac': p.tipo === 'lac' })}>{p.texto}</span>}
                </Fragment>
              ))}
            </div>}
            <div className="hr" />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center" }}>
              <span className="eb">Legenda</span>
              <span className="mk mk-fato" style={{ fontSize: 14 }}>[FATO] tirado das notas</span>
              <span className="mk mk-fala" style={{ fontSize: 14 }}>[FALA] citação autorizada</span>
              <span className="mk mk-lac" style={{ fontSize: 14 }}>[LACUNA] o Escriba não inventa</span>
              <span className="mut" style={{ fontSize: 15 }}>As marcas somem ao publicar.</span>
            </div>
          </section>
          <aside aria-label="Revisão" className="pn metal e-sangue" style={{ '--cut': "20px", flex: "1 1 340px", maxWidth: 440, padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 className="hc" style={{ fontSize: 24 }}>Revisão</h2>
            {vf(analise.lacunas, (l, i) => (
              <div key={i} className="fld" style={{ padding: 14, background: "rgba(179,32,27,.12)", border: "1px dashed var(--alerta)" }}>
                <label htmlFor={'lac-' + i} style={{ color: "#FF9488" }}>
                  {"Lacuna "}
                  {i + 1}
                  {" · "}
                  {l}
                </label>
                <input id={'lac-' + i} value={l.respostas[i] ?? ''} onChange={(ev) => (l.respostas[i] = ev.target.value as never)} placeholder="Responda em uma linha" className="inp" />
              </div>
            ))}
            {!analise.lacunas.length && <p className="mut" style={{ fontSize: 15 }}>
              {l.texto ? 'Nenhuma lacuna: o texto pode ser publicado.' : 'Cole o capítulo para começar.'}
            </p>}
            <div className="hr" />
            {!!(cap?.texto.trim() && !l.aprovado) && <p role="note" className="mut" style={{ fontSize: 14 }}>
              Este capítulo já tem texto: publicar substitui o texto atual. As imagens que você inseriu no texto continuam, no fim do capítulo.
            </p>}
            <button disabled={!l.texto.trim() || !!faltam || l.aprovado} onClick={aprovar} className="btn btn-p btn-lg btn-w">Aprovar e publicar</button>
            {!!faltam && <span className="c-alerta" style={{ fontSize: 15 }}>
              {"Configuração instável: preencha "}
              {faltam > 1 ? 'as lacunas' : 'a lacuna'}
              {" para aprovar."}
            </span>}
            <span className="mut" style={{ fontSize: 14 }}>
              Qualquer jogador pode pedir que uma fala ou trecho sobre o seu personagem seja retirado.
            </span>
          </aside>
        </div>}
      </main>
    </div>
  )
}
