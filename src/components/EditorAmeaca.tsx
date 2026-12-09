'use client'
import { useState, type ChangeEvent, type CSSProperties, type FormEvent } from 'react'
import { proxy, useSnapshot } from 'valtio'
import ImagemMidia from '@/components/ImagemMidia'
import { LIMITE_MODELO } from '@/lib/codex'
import { numero } from '@/lib/form'
import { comprimirImagem, salvarMidia } from '@/lib/midia'
import { FACCOES, TABELA_ND, TAMANHOS, type Entrada, type Inimigo } from '@/rules/bestiario'
import { ATRS, NOME_ATR } from '@/rules/dados'
import { derivarInimigo, mod, sinal, validarInimigo } from '@/rules/motor'

// listas de entradas editadas como texto: uma por linha, "Nome. texto"
const paraTexto = (l: Entrada[]) => l.map((e) => (e.nome ? `${e.nome}. ${e.texto}` : e.texto)).join('\n')
const deTexto = (t: string): Entrada[] =>
  t.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => {
    const m = x.match(/^(.{1,80}?)\. (.*)$/)
    return m ? { nome: m[1], texto: m[2] } : { nome: '', texto: x }
  })
const REVELAR = [['ficha', 'Revelado no Codex'], ['lore', 'Lore'], ['taticas', 'Táticas'], ['pontoFraco', 'Ponto Fraco']] as const
const largo = { gridColumn: '1 / -1' } as const

/**
 * Ficha de ameaça do Mestre (Manual R-11.3). Grau, XP, proficiência, limiar de Vacilante e custo da motosserra
 * saem do ND (R-10.2 e R-10.5); a validação aponta o que não bate antes de salvar.
 * Edita uma cópia local (proxy próprio); o original só muda quando o Mestre salva.
 */
export default function EditorAmeaca({ inimigo, onSalvar, onCancelar }: { inimigo: Inimigo; onSalvar: (i: Inimigo) => void; onCancelar: () => void }) {
  const [i] = useState(() => proxy<Inimigo>(JSON.parse(JSON.stringify(inimigo))))
  const [listas] = useState(() => proxy({ tracos: paraTexto(i.tracos), acoes: paraTexto(i.acoes), reacoes: paraTexto(i.reacoes), acoesChefe: paraTexto(i.acoesChefe), fases: paraTexto(i.fases) }))
  const si = useSnapshot(i, { sync: true }) as Inimigo
  const sl = useSnapshot(listas, { sync: true })
  const [erroArquivo, setErroArquivo] = useState('')
  const der = derivarInimigo(si)
  const validacao = validarInimigo({ ...si, grau: der.grau ?? si.grau } as Inimigo)

  function salvar(e?: FormEvent) {
    e?.preventDefault()
    if (validacao.erros.length) return
    const final: Inimigo = {
      ...JSON.parse(JSON.stringify(i)),
      grau: der.grau!, xp: der.xp!, prof: der.prof!, motosserra: der.motosserra,
      vacilante: der.vacilante == null ? 'Nunca' : `Sim, com ${der.vacilante} PV ou menos (15%)`,
      tracos: deTexto(listas.tracos), acoes: deTexto(listas.acoes), reacoes: deTexto(listas.reacoes), acoesChefe: deTexto(listas.acoesChefe), fases: deTexto(listas.fases),
    }
    onSalvar(final)
  }
  async function enviarImagem(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setErroArquivo('')
    try {
      i.img = await salvarMidia(await comprimirImagem(f), f.name)
    } catch {
      setErroArquivo('Não foi possível ler a imagem.')
    }
  }
  async function enviarModelo(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setErroArquivo('')
    if (!/\.(stl|3mf)$/i.test(f.name)) return setErroArquivo('O modelo precisa ser .stl ou .3mf.')
    if (f.size > LIMITE_MODELO) return setErroArquivo(`Modelo grande demais: ${(f.size / 1048576).toFixed(1)} MB. O limite é ${LIMITE_MODELO / 1048576} MB.`)
    i.modelo = await salvarMidia(f, f.name)
  }

  /** campo de texto ligado a uma chave da ameaça */
  const campo = (id: string, chave: keyof Inimigo, rotulo: string, extra: { placeholder?: string; required?: boolean; estilo?: CSSProperties } = {}) => (
    <div className="fld" style={extra.estilo}>
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} value={(si[chave] as string) ?? ''} onChange={(e) => ((i as any)[chave] = e.target.value)} className="inp" placeholder={extra.placeholder} required={extra.required} />
    </div>
  )
  const numerico = (id: string, chave: 'ca' | 'pv', rotulo: string) => (
    <div className="fld"><label htmlFor={id}>{rotulo}</label><input id={id} value={si[chave] ?? ''} onChange={(e) => (i[chave] = numero(e.target.value))} type="number" min="1" className="inp" /></div>
  )
  const lista = (id: string, chave: keyof typeof listas, rotulo: string, linhas: number) => (
    <div className="fld"><label htmlFor={id}>{rotulo}</label><textarea id={id} value={sl[chave]} onChange={(e) => (listas[chave] = e.target.value)} className="inp" rows={linhas}></textarea></div>
  )
  const texto = (id: string, chave: 'nota' | 'lore' | 'taticas', rotulo: string, linhas: number) => (
    <div className="fld"><label htmlFor={id}>{rotulo}</label><textarea id={id} value={si[chave] ?? ''} onChange={(e) => (i[chave] = e.target.value)} className="inp" rows={linhas}></textarea></div>
  )
  const fraco = (id: string, chave: 'alvo' | 'armaIdeal' | 'efeito', rotulo: string, estilo?: CSSProperties) => (
    <div className="fld" style={estilo}><label htmlFor={id}>{rotulo}</label><input id={id} value={si.pontoFraco[chave] ?? ''} onChange={(e) => (i.pontoFraco[chave] = e.target.value)} className="inp" /></div>
  )

  return (
    <form style={{ display: 'flex', flexDirection: 'column', gap: 14 }} aria-label="Ficha de ameaça" onSubmit={salvar}>
      <div className="pn poco" style={{ padding: '12px 14px', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }} role="status">
        <b className="hc" style={{ fontSize: 18 }}>{der.grau ?? 'ND inválido'} · {der.xp?.toLocaleString('pt-BR') ?? '—'} XP · prof. {der.prof != null ? sinal(der.prof) : '—'}</b>
        <span className="mono" style={{ fontSize: 15 }}>{der.vacilante == null ? 'Nunca fica Vacilante' : `Vacilante com ${der.vacilante} PV`} · motosserra {der.motosserra}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: 10 }}>
        {campo('inome', 'nome', 'Nome', { required: true, estilo: largo })}
        <div className="fld"><label htmlFor="ifac">Facção</label><select id="ifac" value={si.faccao} onChange={(e) => (i.faccao = e.target.value as Inimigo['faccao'])} className="inp">{FACCOES.map((f) => <option key={f}>{f}</option>)}</select></div>
        {campo('itipo', 'tipo', 'Tipo')}
        <div className="fld"><label htmlFor="itam">Tamanho</label><select id="itam" value={si.tamanho} onChange={(e) => (i.tamanho = e.target.value as Inimigo['tamanho'])} className="inp">{TAMANHOS.map((t) => <option key={t}>{t}</option>)}</select></div>
        {campo('ipapel', 'papel', 'Papel')}
        <div className="fld"><label htmlFor="ind">ND</label><select id="ind" value={si.nd} onChange={(e) => (i.nd = e.target.value as Inimigo['nd'])} className="inp">{TABELA_ND.map((l) => <option key={l.nd} value={l.nd}>{l.nd}</option>)}</select></div>
        {numerico('ica', 'ca', 'CA')}
        {campo('icaf', 'caFonte', 'Fonte da CA')}
        {numerico('ipv', 'pv', 'PV')}
        {campo('ipvd', 'pvDados', 'PV em dados', { placeholder: '3d8 + 3' })}
        {campo('ides', 'deslocamento', 'Deslocamentos', { estilo: largo })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(96px, 1fr))', gap: 8 }}>
        {ATRS.map((a) => (
          <div key={a} className="fld"><label htmlFor={'ia-' + a}>{NOME_ATR[a]} ({sinal(mod(si.atributos[a] || 10))})</label><input id={'ia-' + a} value={si.atributos[a] ?? ''} onChange={(e) => (i.atributos[a] = numero(e.target.value))} type="number" min="1" max="30" className="inp" /></div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 10 }}>
        {campo('itr', 'tr', 'Testes de resistência')}
        {campo('iper', 'pericias', 'Perícias')}
        {campo('ires', 'resistencias', 'Resistências')}
        {campo('iimu', 'imunidades', 'Imunidades')}
        {campo('ivul', 'vulnerabilidades', 'Vulnerabilidades')}
        {campo('iimc', 'imuneCondicoes', 'Imune a condições')}
        {campo('isen', 'sentidos', 'Sentidos')}
        {campo('iidi', 'idiomas', 'Idiomas')}
      </div>
      <p className="mut" style={{ fontSize: 14 }}>Traços, ações e afins: uma entrada por linha, no formato “Nome. texto”.</p>
      {lista('itra', 'tracos', 'Traços', 3)}
      {lista('iaco', 'acoes', 'Ações', 3)}
      {lista('irea', 'reacoes', 'Reações', 2)}
      {lista('iach', 'acoesChefe', 'Ações de Chefe', 2)}
      {lista('ifas', 'fases', 'Fases', 2)}
      <fieldset className="pn poco" style={{ padding: '12px 14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: 10, border: 0 }}>
        <legend className="eb" style={{ padding: 0 }}>Ponto Fraco</legend>
        {fraco('ipfa', 'alvo', 'Alvo')}
        {fraco('ipfi', 'armaIdeal', 'Arma ideal')}
        {fraco('ipfe', 'efeito', 'Efeito', largo)}
      </fieldset>
      {campo('iesp', 'espolio', 'Espólio')}
      {texto('inot', 'nota', 'Nota tática (só o Mestre vê)', 2)}
      {texto('ilor', 'lore', 'Lore para os jogadores (Codex)', 3)}
      {texto('itat', 'taticas', 'Táticas conhecidas para os jogadores (Codex)', 2)}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
        {si.img && <span style={{ position: 'relative', display: 'block', width: 96, height: 64, overflow: 'hidden' }}><ImagemMidia id={si.img} alt={si.nome} /></span>}
        <div className="fld"><label htmlFor="iimg">Imagem</label><input id="iimg" type="file" accept="image/*" className="inp" onChange={enviarImagem} /></div>
        <div className="fld"><label htmlFor="imod">Modelo 3D (.stl ou .3mf, até 25 MB)</label><input id="imod" type="file" accept=".stl,.3mf" className="inp" onChange={enviarModelo} /></div>
        {si.modelo && <span className="chip praetor">modelo 3D carregado</span>}
      </div>
      {erroArquivo && <span className="c-alerta" role="alert" style={{ fontSize: 15 }}>{erroArquivo}</span>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {REVELAR.map(([k, t]) => (
          <button key={k} type="button" className={'sw' + (si.revelado[k] ? ' on' : '')} aria-pressed={si.revelado[k]} onClick={() => (i.revelado[k] = !i.revelado[k])}><i></i>{t}</button>
        ))}
      </div>
      {(validacao.erros.length > 0 || validacao.avisos.length > 0) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {validacao.erros.map((e) => <span key={e} className="c-alerta" style={{ fontSize: 15 }}>Configuração instável: {e}</span>)}
          {validacao.avisos.map((a) => <span key={a} className="mut" style={{ fontSize: 15 }}>Aviso: {a}</span>)}
        </div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button type="button" className="btn btn-s" disabled={!!validacao.erros.length} onClick={() => salvar()}>Salvar ameaça</button>
        <button type="button" className="btn btn-g" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  )
}
