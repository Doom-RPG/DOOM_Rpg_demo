'use client'
import { useEffect, useRef, type ChangeEvent, type KeyboardEvent } from 'react'
import { useParams } from 'next/navigation'
import { rolarExpressao } from '@/lib/rolagem'
import { useTitulo } from '@/lib/titulo'
import { useLocal } from '@/lib/vivo'
import { FALANTES, MENSAGENS_EXEMPLO, campanhaPorId, dadosDaRolagem, estadoDoDado, interpretarComando, siglaDe, type MensagemMesa } from '@/lib/jogar'

/** Ferramentas da mesa. Rolagem de dados não tem ferramenta: só pelo chat (/r, /gr). */
const FERRAMENTAS: { id: string; rotulo: string; icone: string; grupo?: string }[] = [
  { id: 'sel', rotulo: 'Selecionar', icone: 'M5 3l14 8-6 2-2 6z' },
  { id: 'mao', rotulo: 'Mover a visão', icone: 'M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5a1.5 1.5 0 0 1 3 0v8c0 4-3 7-6 7s-5-2-7-5l-1.5-3a1.5 1.5 0 0 1 2.6-1.5L8 13', grupo: 'Ferr.' },
  { id: 'pincel', rotulo: 'Desenhar', icone: 'M4 20c3 0 4-2 4-4a2 2 0 0 1 4 0c0 2-2 4-8 4zM10 14L20 4' },
  { id: 'texto', rotulo: 'Texto', icone: 'M5 5h14M12 5v14' },
  { id: 'regua', rotulo: 'Medir distância', icone: 'M3 17L17 3l4 4L7 21zM7 13l2 2M11 9l2 2' },
  { id: 'nevoa', rotulo: 'Névoa de guerra', icone: 'M3 10h18M5 14h14M7 18h10M8 6c2-2 6-2 8 0', grupo: 'FX' },
  { id: 'fx', rotulo: 'Efeitos', icone: 'M4 20L16 8M14 3v3M18 7h3M18 3l-1.5 1.5M10 5l1 1' },
]

const ABAS: { id: string; rotulo: string; icone: string }[] = [
  { id: 'chat', rotulo: 'Chat', icone: 'M4 5h16v10H9l-5 4z' },
  { id: 'diario', rotulo: 'Diário', icone: 'M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2zM9 7h6' },
  { id: 'codex', rotulo: 'Codex', icone: 'M4 4h5v16H4zM10 4h4v16h-4zM15 5l4-1 3 15-4 1z' },
  { id: 'trilha', rotulo: 'Trilha sonora', icone: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z' },
  { id: 'colecao', rotulo: 'Coleção', icone: 'M12 3l3 3-3 3-3-3zM6 9l3 3-3 3-3-3zM18 9l3 3-3 3-3-3zM12 15l3 3-3 3-3-3z' },
  { id: 'info', rotulo: 'Sobre a mesa', icone: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zM12 11v6M12 7h.01' },
  { id: 'config', rotulo: 'Configurações', icone: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1' },
]

const OUTRAS: Record<string, [string, string]> = {
  codex: ['Codex', 'Busca nas regras do Protocolo Argent sem sair da mesa.'],
  trilha: ['Trilha sonora', 'Playlists da cena: Combate, Exploração, Tensão.'],
  colecao: ['Coleção', 'Atalhos, tabelas de rolagem e baralhos da campanha.'],
  config: ['Configurações', 'Volume, aparência do chat, grade do mapa e permissões dos jogadores.'],
}

const ZOOM_MIN = 10
const ZOOM_MAX = 200

/** Mesa VTT de uma campanha: cena ao centro, ferramentas flutuantes, zoom e painel com chat. */
export default function Mesa() {
  const { id } = useParams<{ id: string }>()
  const camp = campanhaPorId(id)
  useTitulo(camp ? `Mesa · ${camp.nome}` : 'Campanha não encontrada')
  const st = useLocal(() => ({ ferr: 'sel', ferrAberta: true, aba: 'chat', zoom: 50, texto: '', como: FALANTES[0].nome, erro: '', imagem: '', msgs: [...MENSAGENS_EXEMPLO] as MensagemMesa[] }))
  const log = useRef<HTMLDivElement>(null)
  const seq = useRef(0)

  useEffect(() => {
    log.current?.scrollTo?.({ top: log.current.scrollHeight })
  }, [st.msgs.length, st.aba])

  useEffect(() => {
    return () => {
      if (st.imagem) URL.revokeObjectURL(st.imagem)
    }
  }, [st.imagem])

  if (!camp) {
    return (
      <div className="pa pg jg-mesa-vazia">
        <div className="atmo"></div>
        <main className="z" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
          <h1 className="dsp dsp-fluid">Campanha não encontrada</h1>
          <p className="mut">Essa mesa não existe ou você não está inscrito nela.</p>
          <a href="/jogar" className="btn btn-p">Voltar ao hub</a>
        </main>
      </div>
    )
  }

  const cor = (quem: string) => FALANTES.find((f) => f.nome === quem)?.cor ?? 'var(--fumaca)'
  const novaId = () => `n${++seq.current}`
  const empilhar = (m: MensagemMesa) => (st.msgs = [...st.msgs, m].slice(-60))

  function enviar() {
    const c = interpretarComando(st.texto)
    if (!c) return
    if (c.tipo === 'erro') {
      st.erro = c.texto
      return
    }
    st.erro = ''
    const quem = st.como
    if (c.tipo === 'texto') empilhar({ id: novaId(), quem, cor: cor(quem), texto: c.texto })
    else if (c.tipo === 'sussurro') empilhar({ id: novaId(), quem, cor: cor(quem), texto: c.texto, para: c.para })
    else {
      const r = rolarExpressao(c.expr)!
      empilhar({ id: novaId(), quem, cor: cor(quem), expr: r.expr, dados: dadosDaRolagem(r), mod: r.mod, total: r.total, oculta: c.oculta })
    }
    st.texto = ''
  }

  function teclar(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      enviar()
    }
  }

  function escolherImagem(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) st.imagem = URL.createObjectURL(f)
  }

  const pos = Math.round((1 - (st.zoom - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 160)
  const outra = OUTRAS[st.aba]

  return (
    <div className="jg-mesa">
      <section className="jg-palco" aria-label="Mesa da cena">
        <div className="jg-cena-wrap">
          <div className="jg-cena" style={{ transform: `scale(${st.zoom / 50})` }}>
            {st.imagem ? (
              <img src={st.imagem} alt={`Cena de ${camp.nome}`} />
            ) : (
              <label className="jg-cena-vazia">
                <span>Arte ou mapa da cena</span>
                <span className="btn btn-s">Escolher imagem</span>
                <input type="file" accept="image/*" onChange={escolherImagem} className="sr-only" />
              </label>
            )}
          </div>
        </div>

        <div className="jg-ferr">
          <a href="/jogar" className="jg-ib" aria-label="Voltar ao hub" title="Voltar ao hub">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </a>
          <button type="button" className="jg-ib" aria-label={st.ferrAberta ? 'Recolher ferramentas' : 'Mostrar ferramentas'} aria-expanded={st.ferrAberta} onClick={() => (st.ferrAberta = !st.ferrAberta)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d={st.ferrAberta ? 'M11 6l-6 6 6 6M19 6l-6 6 6 6' : 'M13 6l6 6-6 6M5 6l6 6-6 6'} /></svg>
          </button>
          {st.ferrAberta && (
            <div role="toolbar" aria-label="Ferramentas" aria-orientation="vertical" className="jg-barra">
              {FERRAMENTAS.map((f) => (
                <div key={f.id} className="jg-item">
                  {f.grupo && <span className="jg-grupo">{f.grupo}</span>}
                  <button type="button" className={'jg-ferr-b' + (st.ferr === f.id ? ' on' : '')} aria-label={f.rotulo} title={f.rotulo} aria-pressed={st.ferr === f.id} onClick={() => (st.ferr = f.id)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={f.icone} /></svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="jg-zoom" aria-label="Zoom" role="group">
          <span className="mono" data-testid="zoom">{st.zoom}</span>
          <button type="button" className="jg-ib" aria-label="Aproximar" onClick={() => (st.zoom = Math.min(ZOOM_MAX, st.zoom + 10))}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          </button>
          <span className="jg-trilho" aria-hidden="true">
            <span className="jg-trilho-ch" style={{ height: 170 - pos }}></span>
            <span className="jg-trilho-b" style={{ top: pos }}></span>
          </span>
          <button type="button" className="jg-ib" aria-label="Afastar" onClick={() => (st.zoom = Math.max(ZOOM_MIN, st.zoom - 10))}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14" /></svg>
          </button>
          <button type="button" className="jg-ib" aria-label="Centralizar visão" onClick={() => (st.zoom = 50)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 2v4M12 18v4M2 12h4M18 12h4" /></svg>
          </button>
        </div>

        <div className="jg-voz">
          <div className="jg-voz-video">
            <span className="jg-voz-mic" aria-label="Microfone desligado" role="img">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 5a3 3 0 0 1 6 0v6M5 11a7 7 0 0 0 11 5.7M19 11a7 7 0 0 1-.6 2.8M12 18v3M3 3l18 18" /></svg>
            </span>
            <button type="button" className="jg-voz-entrar">Entrar em voz e vídeo</button>
          </div>
          <b>{st.como}</b>
        </div>
      </section>

      <aside className="jg-lado" aria-label="Painel lateral">
        <div role="tablist" aria-label="Painéis" className="jg-abas">
          {ABAS.map((a) => (
            <button key={a.id} type="button" role="tab" aria-selected={st.aba === a.id} aria-label={a.rotulo} title={a.rotulo} className={st.aba === a.id ? 'on' : undefined} onClick={() => (st.aba = a.id)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={a.icone} /></svg>
            </button>
          ))}
        </div>

        {st.aba === 'chat' && (
          <>
            <div className="jg-log" role="log" aria-label="Chat da mesa" ref={log}>
              {st.msgs.map((m) => (
                <div key={m.id} className="jg-msg" data-msg>
                  <span className="jg-av" style={{ background: m.cor }} aria-hidden="true">{siglaDe(m.quem)}</span>
                  <div className="jg-msg-c">
                    <div className="jg-msg-l">
                      <b>{m.quem}{m.para ? ` → ${m.para}` : ''}:</b>
                      {m.texto && <span className="jg-tx">{m.texto}</span>}
                      {m.dados && <span className="jg-bolha">rolando {m.expr}</span>}
                      {m.oculta && <span className="tag dim">Só o Mestre</span>}
                    </div>
                    {m.dados && (
                      <>
                        <div className="jg-bolha jg-dados mono">
                          (
                          {m.dados.map((d, i) => (
                            <span key={i} className="jg-dado-l">
                              {(i > 0 || d.sinal < 0) && <span className="mut">{d.sinal < 0 ? '−' : '+'}</span>}
                              <span className={'jg-dado ' + estadoDoDado(d.v, d.faces)} data-dado>{d.v}</span>
                            </span>
                          ))}
                          {!!m.mod && <span className="mut">{m.mod > 0 ? `+ ${m.mod}` : `− ${Math.abs(m.mod)}`}</span>})
                        </div>
                        <div className="jg-total-l">
                          <span className="mut">=</span>
                          <b className="jg-bolha jg-total" data-total>{m.total}</b>
                        </div>
                      </>
                    )}
                    {m.depois && <span className="jg-tx">{m.depois}</span>}
                  </div>
                </div>
              ))}
              <div className="jg-dicas">
                <b>Dicas de chat</b>
                <p>Escreva estes comandos na caixa abaixo e aperte Enter.</p>
                <ul>
                  <li>Rolar dados<br /><b>/r</b> 1d20+5 · <b>/gr</b> 2d6 (só o Mestre vê)</li>
                  <li>Sussurrar a alguém<br /><b>/w</b> nome mensagem · <b>/w mestre</b> mensagem</li>
                </ul>
              </div>
            </div>
            <div className="jg-envio">
              {st.erro && <p className="jg-erro" role="alert">{st.erro}</p>}
              <textarea aria-label="Mensagem" rows={2} placeholder="Mensagem ou /r 1d20+5" value={st.texto} onChange={(e) => (st.texto = e.target.value)} onKeyDown={teclar} />
              <div className="jg-envio-l">
                <label>
                  <span className="mut">Como:</span>
                  <select value={st.como} onChange={(e) => (st.como = e.target.value)}>
                    {FALANTES.map((f) => (
                      <option key={f.nome}>{f.nome}</option>
                    ))}
                  </select>
                </label>
                <button type="button" className="btn btn-p jg-enviar" onClick={enviar}>Enviar</button>
              </div>
            </div>
          </>
        )}

        {st.aba === 'diario' && (
          <div className="jg-painel">
            <span className="eb">Combatentes</span>
            <a href="#">Rhea Voss · Fuzileira Nv 7</a>
            <a href="#">Kade · Sentinela Nv 7</a>
            <a href="#">Vex · Engenheira Nv 7</a>
            <span className="eb" style={{ marginTop: 8 }}>Documentos</span>
            <a href="#">Cartão de acesso vermelho</a>
            <a href="#">Planta do Hangar 3</a>
          </div>
        )}

        {st.aba === 'info' && (
          <div className="jg-painel">
            <b className="hc" style={{ fontSize: 'var(--t-xl)' }}>{camp.nome}</b>
            <p className="mut">{camp.sistema} · {camp.sessao} · Mestre: {camp.mestre} · {camp.vagas} vagas</p>
            <p className="mut">{camp.resumo}</p>
          </div>
        )}

        {outra && (
          <div className="jg-painel">
            <b className="hc" style={{ fontSize: 'var(--t-xl)' }}>{outra[0]}</b>
            <p className="mut">{outra[1]}</p>
          </div>
        )}
      </aside>
    </div>
  )
}
