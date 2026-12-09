'use client'
import { useState, type FormEvent } from 'react'
import { montarExpressao, rolarExpressao, type Modo, type ResultadoRolagem } from '@/lib/rolagem'
import { useIsMobile } from '@/lib/viewport'
import { ATRS, NOME_ATR } from '@/rules/dados'
import { derivar, type Personagem } from '@/rules/motor'

const FACES = [4, 6, 8, 10, 12, 20, 100]
const FORMAS: Record<number, [string, string]> = {
  4: ['M50 8 92 86H8Z', 'M50 8v78'],
  6: ['M14 14h72v72H14Z', 'M14 14l14 14h44l14-14M28 28v44h44V28'],
  8: ['M50 6 90 50 50 94 10 50Z', 'M10 50h80M50 6v88'],
  10: ['M50 6 88 44 50 94 12 44Z', 'M12 44l38 12 38-12M50 56v38'],
  12: ['M50 6 92 36 76 88H24L8 36Z', 'M50 22 70 38 62 64H38L30 38ZM50 6v16M92 36 70 38M76 88 62 64M24 88l14-24M8 36l22 2'],
  20: ['M50 4 90 27v46L50 96 10 73V27Z', 'M50 4 30 40h40ZM30 40 10 27M70 40l20-13M30 40 16 73M70 40l14 33M30 40l20 34 20-34M50 74v22'],
  100: ['M50 6 88 44 50 94 12 44Z', 'M12 44l38 12 38-12M50 56v38'],
}
const MODOS: [Modo, string][] = [['normal', 'Normal'], ['vantagem', 'Vantagem'], ['desvantagem', 'Desvantagem']]
const sg = (n: number) => (n >= 0 ? '+' : '−') + Math.abs(n)
const hora = (iso: string) => new Date(iso).toTimeString().slice(0, 5)
const d20 = (bonus: number) => montarExpressao(1, 20, bonus)
const menos = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
const mais = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>

/**
 * Rolador de dados da ficha viva (modo sessão): d4–d100, quantidade, modificador, expressão livre,
 * vantagem e desvantagem, e um clique para testes, resistências, perícias, iniciativa, morte e Dado de Vida.
 * Visual do dado: o mesmo do quadro Componentes (C-06).
 */
export default function RoladorDados({ p, className }: { p: Personagem; className?: string }) {
  const d = derivar(p)
  /** no celular, a lista de rolagens rápidas (33 botões) começa fechada */
  const isMobile = useIsMobile()
  const [faces, setFaces] = useState(20)
  const [qtd, setQtd] = useState(1)
  const [mod, setMod] = useState(0)
  const [modo, setModo] = useState<Modo>('normal')
  const [expr, setExpr] = useState('')
  const [erro, setErro] = useState('')
  const [historico, setHistorico] = useState<ResultadoRolagem[]>([])
  const ult = historico[0] ?? null
  const face = ult ? String(ult.total) : '—'
  const g = ult?.grupos[0]
  const cor = !g || g.f !== 20 || g.n !== 1 ? '#E8DCC8' : g.dados[0] === 20 ? '#E8B954' : g.dados[0] === 1 ? '#FF6A5C' : '#E8DCC8'

  function registrar(e: string, rotulo: string, m: Modo = modo) {
    const r = rolarExpressao(e, m, rotulo)
    if (!r) {
      setErro('Expressão inválida. Use algo como 2d6+3 ou d20.')
      return
    }
    setErro('')
    setHistorico((h) => [r, ...h].slice(0, 30))
  }
  const rolar = () => registrar(montarExpressao(qtd, faces, mod), '')
  function rolarLivre(e: FormEvent) {
    e.preventDefault()
    if (!expr.trim()) return
    registrar(expr, 'Expressão')
  }
  const rapidos = [
    ...ATRS.map((a) => ({ rot: `Teste de ${NOME_ATR[a]}`, e: d20(d.mod[a]) })),
    ...ATRS.map((a) => ({ rot: `Resistência de ${NOME_ATR[a]}`, e: d20(d.tr[a].valor) })),
    ...d.pericias.map((s) => ({ rot: s.nome, e: d20(s.valor) })),
    { rot: 'Iniciativa', e: d20(d.iniciativa) },
    { rot: 'Teste contra a morte', e: '1d20' },
    { rot: 'Dado de Vida', e: montarExpressao(1, Number(d.dv.slice(1)), d.mod.CON) },
  ]
  const escolha = (sel: boolean) => ({ border: `1px solid ${sel ? '#B3201B' : 'rgba(232,220,200,.26)'}`, background: sel ? 'rgba(179,32,27,.3)' : 'transparent', color: 'var(--osso)', cursor: 'pointer' })

  return (
    <section className={'pn metal e-sangue' + (className ? ' ' + className : '')} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }} aria-label="Rolador de dados">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
        <div style={{ width: 120, height: 120, flex: 'none', display: 'grid', placeItems: 'center', position: 'relative' }} aria-hidden="true">
          <svg width="120" height="120" viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0 }}><path d={FORMAS[faces][0]} fill="#1E1B1A" stroke="#E8DCC8" strokeWidth="1.6" strokeLinejoin="round" /><path d={FORMAS[faces][1]} fill="none" stroke="rgba(232,220,200,.3)" strokeWidth="1" /></svg>
          <span className="mono" style={{ position: 'relative', fontSize: 30, fontWeight: 700, color: cor }}>{face}</span>
        </div>
        <div style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }} role="radiogroup" aria-label="Tipo de dado">
            {FACES.map((f) => (
              <button key={f} type="button" role="radio" aria-checked={faces === f} style={{ minWidth: 52, minHeight: 44, ...escolha(faces === f), fontFamily: 'var(--f-mono)', fontSize: 16, fontWeight: 700 }} onClick={() => setFaces(f)}>d{f}</button>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <span className="eb">Quantidade</span>
            <span className="ctr"><button type="button" aria-label="Diminuir quantidade" onClick={() => setQtd(Math.max(1, qtd - 1))}>{menos}</button><span className="n">{qtd}</span><button type="button" aria-label="Aumentar quantidade" onClick={() => setQtd(Math.min(20, qtd + 1))}>{mais}</button></span>
            <span className="eb">Modificador</span>
            <span className="ctr"><button type="button" aria-label="Diminuir modificador" onClick={() => setMod(mod - 1)}>{menos}</button><span className="n">{sg(mod)}</span><button type="button" aria-label="Aumentar modificador" onClick={() => setMod(mod + 1)}>{mais}</button></span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div role="group" aria-label="Vantagem" style={{ display: 'flex', gap: 4 }}>
              {MODOS.map(([m, t]) => (
                <button key={m} type="button" aria-pressed={modo === m} style={{ minHeight: 44, padding: '0 12px', ...escolha(modo === m), fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase' }} onClick={() => setModo(m)}>{t}</button>
              ))}
            </div>
            <button type="button" className="btn btn-s" onClick={rolar}>Rolar</button>
          </div>
          <form style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} onSubmit={rolarLivre}>
            <input value={expr} onChange={(e) => setExpr(e.target.value)} className="inp" style={{ flex: '1 1 160px', maxWidth: 240 }} aria-label="Expressão de dados" placeholder="2d6+3" />
            <button type="submit" className="btn btn-s btn-sm on-carvao">Rolar expressão</button>
          </form>
          {erro && <span className="c-alerta" role="alert" style={{ fontSize: 15 }}>{erro}</span>}
          <span className="mono" style={{ fontSize: 18, fontWeight: 700 }} role="status" aria-live="polite">{ult ? ult.formula : 'Escolha um dado e role.'}</span>
        </div>
      </div>

      <details style={{ display: 'flex', flexDirection: 'column', gap: 8 }} open={!isMobile}>
        <summary className="eb" style={{ cursor: 'pointer', minHeight: 32 }}>Rolagens rápidas</summary>
        <div aria-label="Rolagens rápidas" role="group" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {rapidos.map((r) => (
            <button key={r.rot} type="button" className="chip" style={{ minHeight: 44, cursor: 'pointer' }} onClick={() => registrar(r.e, r.rot, r.rot === 'Teste contra a morte' || r.rot === 'Dado de Vida' ? 'normal' : modo)}>{r.rot} <span className="mut">{r.e}</span></button>
          ))}
        </div>
      </details>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="eb">Histórico</span>
        <ol aria-label="Histórico de rolagens" style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 220, overflow: 'auto' }}>
          {historico.map((h, i) => (
            <li key={i} className="mono" style={{ fontSize: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}><span className="c-ouro">{hora(h.quando)}</span>{h.rotulo && <span style={{ color: 'var(--osso)' }}>{h.rotulo}</span>}<span className="mut">{h.formula}</span></li>
          ))}
          {!historico.length && <li className="mono mut" style={{ fontSize: 14 }}>Sem rolagens nesta sessão.</li>}
        </ol>
      </div>
    </section>
  )
}
