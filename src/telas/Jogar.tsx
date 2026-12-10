'use client'
import { useSearchParams } from 'next/navigation'
import { useTitulo } from '@/lib/titulo'
import { useLocal } from '@/lib/vivo'
import { CAMPANHAS_EXEMPLO, FILTROS_MESA, STATUS_MESA, contarPorFiltro, filtrarCampanhas, type FiltroMesa } from '@/lib/jogar'

/** Hub da área Jogar: as campanhas em que o usuário é Mestre ou combatente. */
export default function Jogar() {
  useTitulo('Minhas campanhas')
  const busca = useSearchParams()
  const st = useLocal(() => ({ filtro: 'todas' as FiltroMesa, aviso: busca?.get('nova') ? 'nova' : busca?.get('codigo') ? 'codigo' : '' }))
  const contagem = contarPorFiltro(CAMPANHAS_EXEMPLO)
  const lista = filtrarCampanhas(CAMPANHAS_EXEMPLO, st.filtro)

  return (
    <div className="pa pg">
      <div className="atmo"></div>
      <main className="wrap z" style={{ paddingTop: 32, paddingBottom: 56, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20 }}>
          <div>
            <span className="eb">Jogar · Hub</span>
            <h1 className="dsp dsp-fluid" style={{ marginTop: 4 }}>Minhas campanhas</h1>
            <p className="lore" style={{ marginTop: 10, maxWidth: 560, color: 'var(--osso-2)', fontSize: 'var(--t-lg)' }}>Escolha a mesa e desça ao inferno. As campanhas em que você é Mestre ou combatente aparecem aqui.</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-s" onClick={() => (st.aviso = 'codigo')}>Entrar com código</button>
            <button type="button" className="btn btn-p" onClick={() => (st.aviso = 'nova')}>+ Nova campanha</button>
          </div>
        </div>

        {st.aviso && (
          <div className="pn e2 jg-aviso" role="status">
            <span>{st.aviso === 'nova' ? 'Criar campanha chega na próxima fase, junto com o servidor da mesa.' : 'Entrar com código de convite chega na próxima fase, junto com o servidor da mesa.'}</span>
            <button type="button" className="btn btn-g" onClick={() => (st.aviso = '')}>Fechar</button>
          </div>
        )}

        <div role="tablist" aria-label="Filtrar campanhas" className="jg-filtros">
          {FILTROS_MESA.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={st.filtro === f.id} className={st.filtro === f.id ? 'on' : undefined} onClick={() => (st.filtro = f.id)}>
              {f.rotulo} <span className="mono">{contagem[f.id]}</span>
            </button>
          ))}
        </div>

        <div className="jg-grade">
          {lista.map((c) => (
            <article key={c.id} className="jg-camp" data-campanha={c.id}>
              <div className="jg-capa" style={{ background: `linear-gradient(rgba(232,220,200,.05) 1px, transparent 1px) 0 0/22px 22px, linear-gradient(90deg, rgba(232,220,200,.05) 1px, transparent 1px) 0 0/22px 22px, radial-gradient(circle at 70% 30%, ${c.tom}, var(--forja) 75%)` }}>
                <svg width="88" height="88" viewBox="0 0 34 34" aria-hidden="true" style={{ opacity: 0.35 }}><path d="M17 2 31 10v14L17 32 3 24V10Z" fill="none" stroke="#E8DCC8" /><path d="M17 8 25 13v8l-8 5-8-5v-8Z" fill="none" stroke="#E8DCC8" /></svg>
                <span className={'jg-papel' + (c.papel === 'mestre' ? ' mestre' : '')}>{c.papel === 'mestre' ? 'Mestre' : 'Jogador'}</span>
                <span className="jg-status"><i style={{ background: STATUS_MESA[c.status].cor }}></i>{STATUS_MESA[c.status].rotulo}</span>
              </div>
              <div className="jg-corpo">
                <span className="eb">{c.sistema}</span>
                <h2 className="hc" style={{ fontSize: 'var(--t-xl)' }}>{c.nome}</h2>
                <p className="mut" style={{ fontSize: 'var(--t-sm)' }}>{c.resumo}</p>
                <div className="jg-meta">
                  <span>Mestre: <b>{c.mestre}</b></span>
                  <span className="mono">{c.vagas} · {c.sessao}</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <a href={`/jogar/${c.id}`} className="btn btn-p" style={{ flex: 1, padding: '0 12px' }}>{c.status === 'ao_vivo' ? 'Entrar na mesa' : c.status === 'preparando' ? 'Preparar mesa' : 'Abrir mesa'}</a>
                </div>
              </div>
            </article>
          ))}
          <button type="button" className="jg-nova" onClick={() => (st.aviso = 'nova')}>
            <span className="dsp" style={{ fontSize: 48, color: 'var(--brasa)' }}>+</span>
            <b className="hc">Criar campanha</b>
            <span className="mut">Ou cole o código de convite do seu Mestre</span>
          </button>
        </div>
      </main>
    </div>
  )
}
