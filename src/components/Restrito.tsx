'use client'
import { store } from '@/store'

/** Estado E-06 (Restrito ao Comando): área do Mestre, com o caminho para entrar. */
export default function Restrito() {
  return (
    <div className="pn metal e-sangue" style={{ padding: 24, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 24 }}>
      <span className="tag" style={{ fontSize: 18, minHeight: 40, padding: '0 18px', letterSpacing: '.28em' }}>Comando</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: '1 1 260px' }}>
        <b className="hc" style={{ fontSize: 22 }}>Área do Mestre. Identifique-se.</b>
        <span className="mut" style={{ fontSize: 15 }}>O Escriba e as estatísticas de inimigos só chegam a quem entrou como Mestre.</span>
        <button className="btn btn-s" style={{ alignSelf: 'flex-start' }} onClick={() => (store.papel = 'mestre')}>Entrar como Mestre</button>
      </div>
    </div>
  )
}
