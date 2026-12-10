'use client'
import { cx } from '@/lib/cx'
import { sx } from '@/lib/cx'
import { vf } from '@/lib/cx'
import { Fragment, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { snapshot } from 'valtio'
import Arte from '@/components/Arte'
import HudCombatente from '@/components/HudCombatente'
import ImprimirDossie from '@/components/ImprimirDossie'
import SeletorProtocolos from '@/components/SeletorProtocolos'
import Termo from '@/components/Termo'
import { aplicarAntecedente, aplicarClasse, aplicarRaca, passosDe } from '@/lib/jornada'
import { useIsCompacto, useIsMobile } from '@/lib/viewport'
import { useLocal, useVivo } from '@/lib/vivo'
import {
  ANTECEDENTES, ARMAS, ATRS, CLASSE, CLASSES, CONJUNTO_PADRAO, CUSTO_COMPRA, ESTILOS, MUNICAO, NOME_ATR, ORIGEM,
  PERICIA, RACA, RACAS, RELIQUIAS, TIPOS_MUN, type Atr, type TipoMun,
} from '@/rules/dados'
import {
  ajustesRaciais, atributoCriacao, custoCompra, derivar, GENEROS, METODOS, mod, municaoInicial, opcoesPericias, pacoteEntrada,
  pendencia, podeRolar, proficiente, resumoPericias, rolagemBalanceada, rolarAtributos, selar, sinal, sobreposicaoRacaAntecedente,
  type Metodo,
} from '@/rules/motor'
import { avisar, salvarCombatente, store } from '@/store'
import { useTitulo } from '@/lib/titulo'
import { confirmar } from '@/lib/confirmar'

const TITULOS: Record<string, [string, string]> = {
  raca: ['Escolha sua raça', 'Ela decide sua origem e a honra inicial.'],
  origem: ['De onde você vem', 'A origem vem da raça. Responda três perguntas: elas vão para a História da ficha.'],
  classe: ['Escolha sua classe', 'O que você faz na linha de frente.'],
  atributos: ['Distribua seus atributos', 'Toque num valor e depois no atributo. Toque num atributo preenchido para devolver o valor.'],
  antecedente: ['Escolha um antecedente', 'Quem você era antes da guerra. Cada um dá duas perícias.'],
  pericias: ['Marque suas perícias', 'O que você já tem pela raça e pelo antecedente aparece desligado, com “Já tem”.'],
  arsenal: ['Confira o arsenal', 'Kit da classe, armadura, munição e as armas iniciais liberadas.'],
  protocolos: ['Carregue os protocolos', 'Só o que a classe aprende no 1º nível, nas quantidades da tabela. “Ver” abre o cartão completo.'],
  juramento: ['Juramento', 'Revise a ficha inteira e sele o combatente.'],
}
const METODOS_JOGADOR: Metodo[] = ['padrao', 'compra27', 'rolagem']
const NIVEL_ARMA = ['Inicial', 'Médio', 'Alto']
const chipsRaca = (r: (typeof RACAS)[number]) => ATRS.filter((a) => r.ajustes[a]).map((a) => `${a} ${r.ajustes[a]! > 0 ? '+' : '−'}${Math.abs(r.ajustes[a]!)}`)
const descArma = (id: string) => {
  const a = ARMAS[id]
  return `${a.dano} de ${a.tipoDano} · alcance ${a.alcance}${a.mun ? ` · ${MUNICAO[a.mun.tipo].nome.toLowerCase()} (${a.mun.gasto} por disparo)` : ''}. ${a.nota ?? ''}`
}
const agora = () => new Date().toTimeString().slice(0, 5)

export default function Jornada() {
  useVivo(store)
  const router = useRouter()
  const isMobile = useIsMobile()
  // tablet e celular: o HUD sai da coluna lateral e vira barra inferior com gaveta (briefing, seção 14)
  const compacto = useIsCompacto()
  const rasc = store.rascunho
  const passos = rasc ? passosDe(rasc).passos : []
  const l = useLocal(() => ({
    idx: Math.min(Math.max(0, (store.rascunho?.passo ?? 1) - 1), Math.max(0, (store.rascunho ? passosDe(store.rascunho).passos.length : 1) - 1)),
    hudAberto: false,
    registrado: false,
    salvoEm: agora(),
    picked: null as number | null,
    logRolagem: [] as string[],
  }))
  const atualId = passos[Math.min(l.idx, passos.length - 1)]?.id
  useTitulo('Jornada · ' + (passos.find((x) => x.id === atualId)?.nome ?? ''))

  // sem rascunho não há Jornada: volta ao Dossiê (o beforeEnter da rota no Vue)
  useEffect(() => {
    if (!store.rascunho && !l.registrado) router.replace('/recrutamento')
  }, [rasc, router])
  // o rascunho só sai depois da troca de tela: a Jornada ainda o lê enquanto está montada
  const registradoRef = useRef(false)
  registradoRef.current = l.registrado
  useEffect(() => () => {
    if (registradoRef.current) store.rascunho = null
  }, [])
  // watch(p, deep): qualquer mudança no rascunho atualiza o "salvo às"
  const versao = rasc ? snapshot(store).rascunho : null
  const primeiraVersao = useRef(true)
  useEffect(() => {
    if (primeiraVersao.current) return void (primeiraVersao.current = false)
    if (store.rascunho) l.salvoEm = agora()
  }, [versao])
  // watch(idx): guarda o passo e volta ao topo
  const primeiroIdx = useRef(true)
  useEffect(() => {
    if (primeiroIdx.current) return void (primeiroIdx.current = false)
    if (store.rascunho) store.rascunho.passo = l.idx + 1
    window.scrollTo({ top: 0 })
  }, [l.idx])
  // watch(atual.id, immediate): o passo de atributos respeita o método travado pelo Mestre
  useEffect(() => {
    const q = store.rascunho
    if (!q) return
    if (atualId === 'atributos' && store.campanha.metodoTravado && q.metodo !== store.campanha.metodo) {
      q.metodo = store.campanha.metodo
      q.valoresRolados = null
    }
    if (atualId === 'atributos' && q.metodo === 'compra27' && ATRS.some((a) => q.atributosBase[a] == null)) limpar()
  }, [atualId])

  if (!rasc) return null
  const p = rasc
  const fluxo = passosDe(p)
  const atual = passos[Math.min(l.idx, passos.length - 1)]
  const d = derivar(p)

  const falta = (() => {
    const id = atual.id
    if (id === 'juramento') return p.nome.trim() ? null : 'até os condenados têm nome'
    if (id === 'arsenal') return null
    return pendencia(p, id)
  })()

  function avancar() {
    if (falta) return
    if (l.idx < passos.length - 1) l.idx++
  }
  function recuar() {
    if (l.idx === 0) return router.push('/recrutamento')
    l.idx--
  }
  function irPara(i: number) {
    if (i <= l.idx) l.idx = i
  }
  function verRaca(id: string) {
    store.vindoDaJornada = true
    router.push('/recrutamento/racas/' + id)
  }

  // ── passo 1 · raça
  const raca = p.raca ? RACA[p.raca] : null
  function alternarVersatil() {
    const o = p.racaOpcoes
    o.versatil = o.versatil ? null : ['DES', 'CON']
  }
  function setVersatil(i: 0 | 1, a: Atr) {
    const v = [...p.racaOpcoes.versatil!] as [Atr, Atr]
    v[i] = a
    if (v[0] !== v[1]) p.racaOpcoes.versatil = v
  }

  // ── passo 4 · atributos
  const travado = store.campanha.metodoTravado
  const rolado = p.metodo === 'rolagem' || p.metodo === 'rolagem_balanceada'
  const valores = rolado ? p.valoresRolados ?? [] : CONJUNTO_PADRAO
  const usados = (() => {
    const cont: Record<number, number> = {}
    for (const a of ATRS) {
      const v = p.atributosBase[a]
      if (v != null) cont[v] = (cont[v] ?? 0) + 1
    }
    return valores.map((v) => (cont[v] > 0 ? (cont[v]--, true) : false))
  })()
  function pegar(i: number) {
    if (!usados[i]) l.picked = l.picked === i ? null : i
  }
  function atribuir(a: Atr) {
    const base = p.atributosBase
    if (l.picked != null) {
      base[a] = valores[l.picked]
      l.picked = null
    } else if (base[a] != null) {
      const v = base[a]
      base[a] = null
      l.picked = valores.findIndex((x, i) => x === v && !usados[i])
    }
  }
  const adj = ajustesRaciais(p)
  function calc(a: Atr) {
    const b = p.atributosBase[a]
    const j = adj[a] ?? 0
    if (b == null) return l.picked != null ? `colocar ${valores[l.picked]} aqui` : 'vazio'
    const f = atributoCriacao(p, a)!
    if (j === 0) return `${b} · sem ajuste`
    return `${f} = ${b} ${j > 0 ? '+' : '−'} ${Math.abs(j)} (raça)` + (b + j > 17 ? ' · limite 17' : '')
  }
  const corCalc = (a: Atr) => (p.atributosBase[a] == null ? 'var(--cinza)' : (adj[a] ?? 0) > 0 ? '#7FD6FF' : (adj[a] ?? 0) < 0 ? 'var(--alerta)' : 'var(--cinza)')
  function sugerir() {
    const ord = [...valores].sort((x, y) => y - x)
    const s = CLASSE[p.classe!]?.sugestao ?? ATRS
    s.forEach((a, i) => (p.atributosBase[a] = ord[i] ?? null))
    l.picked = null
  }
  /** botão "Limpar": pergunta antes, porque desfaz a distribuição do jogador */
  async function pedirLimpar() {
    if (await confirmar({ titulo: 'Limpar os atributos?', texto: 'A distribuição feita até aqui volta ao começo.', acao: 'Limpar' })) limpar()
  }
  /** volta os atributos ao começo do método (também usado ao abrir a compra de 27 e ao trocar de método) */
  function limpar() {
    const q = store.rascunho!
    for (const a of ATRS) q.atributosBase[a] = q.metodo === 'compra27' ? 8 : null
    l.picked = null
  }
  function escolherMetodo(m: Metodo) {
    if (travado || p.metodo === m) return
    p.metodo = m
    p.valoresRolados = m === 'rolagem' ? p.valoresRolados : null
    limpar()
  }
  // rolar dados (4d6, descarta o menor) e rerolagens com o limite do Mestre
  const limite = store.campanha.limiteRerolagens
  const rolagensAtr = p.rolagensLog.filter((r) => r.tipo === 'atributos')
  const restantes = limite == null ? null : Math.max(0, limite - Math.max(0, rolagensAtr.length - 1))
  const ultimaRolagem = rolagensAtr.at(-1) ?? null
  function rolarLivre() {
    if (!rolarAtributos(p, limite)) return avisar('Limite de rerolagens do Mestre alcançado.', true)
    l.picked = null
  }
  // rolagem balanceada (R-2.3), só quando o Mestre trava a mesa nela
  function rolarBalanceada() {
    const r = rolagemBalanceada()
    p.rolagens = r.conjuntos.flatMap((c) => c.rolagens)
    p.valoresRolados = r.valores
    p.rolagensLog = [...p.rolagensLog, { quando: new Date().toISOString(), tipo: 'atributos', dados: r.conjuntos.flatMap((c) => c.rolagens.map((x) => x.dados)), valores: r.valores }]
    for (const a of ATRS) p.atributosBase[a] = null
    l.logRolagem = r.conjuntos.map((c, i) => `Conjunto ${i + 1}: ${c.valores.join(', ')} · mods ${sinal(c.soma)} · ${c.valido ? 'válido' : 'inválido'}`)
    if (r.usouPadrao) l.logRolagem.push('Três conjuntos inválidos: vale o conjunto padrão.')
  }
  const pontos = 27 - custoCompra(p.atributosBase)
  function compra(a: Atr, delta: number) {
    const v = (p.atributosBase[a] ?? 8) + delta
    if (v < 8 || v > 15) return
    const novo = { ...p.atributosBase, [a]: v }
    if (custoCompra(novo) <= 27) p.atributosBase[a] = v
  }
  const METODO_MAI = METODOS[p.metodo].toUpperCase()

  // ── passo 5 · antecedente
  const rp = resumoPericias(p)
  const classe = p.classe ? CLASSE[p.classe] : null
  const repetidas = sobreposicaoRacaAntecedente(p)
  function alternar(lista: string[], id: string, max: number) {
    const i = lista.indexOf(id)
    if (i >= 0) lista.splice(i, 1)
    else if (lista.length < max) lista.push(id)
    else if (max === 1) lista.splice(0, 1, id)
  }

  // ── passo 6 · perícias
  const opClasse = opcoesPericias(p, 'classe')
  const opHabil = opcoesPericias(p, 'habilidoso')
  const opTroca = opcoesPericias(p, 'troca')
  function clicarPericia(lista: string[], o: { id: string; jaTem: boolean }, max: number) {
    if (o.jaTem) return
    alternar(lista, o.id, max)
  }

  // ── passo 7 · arsenal (todo combatente começa no 1º nível: armas Iniciais)
  const pacote = pacoteEntrada(1)
  const teto = NIVEL_ARMA.indexOf(pacote.armas)
  const kit = new Set([...(classe?.kit ?? []), 'pistola_uac'])
  const extrasPossiveis = Object.values(ARMAS).filter((a) => !['racial', 'reliquia', 'suprema'].includes(a.cat) && !kit.has(a.id) && NIVEL_ARMA.indexOf(a.nivel) <= teto && NIVEL_ARMA.indexOf(a.nivel) >= 0)
  const mun = municaoInicial(p)

  // ── passo 9 · juramento
  function gravar() {
    if (falta) return
    const pronto = selar(p)
    pronto.nome = pronto.nome.trim()
    pronto.passo = passos.length
    salvarCombatente(pronto)
    l.registrado = true
    avisar('Combatente registrado. O Inferno foi avisado.')
    setTimeout(() => router.push('/combatentes/' + pronto.id), 1700)
  }

  return (
    <>
    {!!store.rascunho && <div className="pa pg" style={{ minHeight: "100dvh" }}>
      <div className="atmo" />
      <header className="nav no-print" style={{ height: 64, position: "sticky", top: "0", zIndex: 30 }}>
        <a href="/" aria-label="Portal Argent, voltar ao Terminal" className="brand">
          <svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true">
            <path d="M17 2 31 10v14L17 32 3 24V10Z" fill="none" stroke="#8B0F0C" strokeWidth="2" />
            <path d="M17 8 25 13v8l-8 5-8-5v-8Z" fill="none" stroke="#E8DCC8" strokeWidth="1.6" />
            <path d="M17 11v12M13 15l4 4 4-4" fill="none" stroke="#C9962A" strokeWidth="2" />
          </svg>
        </a>
        <span className="hc" style={sx({ letterSpacing: ".12em" }, { fontSize: isMobile ? '16px' : '20px' })}>Comece a sua Jornada</span>
        {!isMobile && <span className="crumbs" style={{ marginLeft: 8 }}>
          {"RECRUTAMENTO › JORNADA › "}
          <b>
            {l.idx + 1}
            -
            {atual.nome.toUpperCase()}
          </b>
        </span>}
        <span style={{ flex: 1 }} />
        {!isMobile && <span className="mono mut" style={{ fontSize: 14 }}>
          {"RASCUNHO SALVO · "}
          {l.salvoEm}
        </span>}
        <a href="/recrutamento" className="btn btn-g btn-sm">Sair</a>
      </header>
      <main className="wrap z" style={sx({ paddingTop: 22, display: "flex", flexDirection: "column", gap: 22 }, { paddingBottom: compacto ? '96px' : '36px' })}>
        <div className="no-print" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div role="list" aria-label="Progresso da Jornada" className="ammo" style={sx({ '--n': passos.length })}>
            {vf(passos, (s, i) => (
              <div key={s.id} role="listitem" aria-current={i === l.idx ? 'step' : undefined} aria-label={i < l.idx ? undefined : `Passo ${i + 1} de ${passos.length}: ${s.nome}`} className={cx("sg", { ok: i < l.idx, cur: i === l.idx })}>
                {i < l.idx ? <button type="button" className="sg-ir" aria-label={`Voltar ao passo ${i + 1} de ${passos.length}: ${s.nome}`} onClick={() => { irPara(i) }}>
                  <div className="sh" />
                  <span className="lb">
                    <b>{i + 1}</b>
                    {!isMobile && s.nome}
                  </span>
                </button> : <>
                  <div className="sh" />
                  <span className="lb">
                    <b>{i + 1}</b>
                    {!!(!isMobile || i === l.idx) && <>
                      {isMobile ? s.curto : s.nome}
                    </>}
                  </span>
                </>}
              </div>
            ))}
          </div>
          {!!fluxo.nota && <span className="mut" style={{ fontSize: 14 }}>{fluxo.nota}</span>}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 26, alignItems: "flex-start" }}>
          <section aria-label="Decisão do passo" style={{ flex: "999 1 620px", minWidth: "0", display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="eb">
                {"Passo "}
                {l.idx + 1}
                {" de "}
                {passos.length}
                {" · "}
                {atual.nome}
              </span>
              <h1 className="hc" style={{ fontSize: "clamp(30px, 5vw, 46px)" }}>{TITULOS[atual.id][0]}</h1>
              <p style={{ fontSize: 18, color: "var(--osso-2)" }}>{TITULOS[atual.id][1]}</p>
            </div>
            {(atual.id === 'raca') ? <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(190px, 100%), 1fr))", gap: 18, padding: 8 }}>
                {(RACAS).map((r) => (
                  <div key={r.id} className={cx(p.raca === r.id ? 'mira m-brasa m-out' : '')}>
                    <button aria-pressed={p.raca === r.id} onClick={() => { aplicarRaca(p, r.id) }} className={cx("pn sel-card", p.raca === r.id ? 'e-brasa w2' : 'heat')} style={{ height: 330, display: "flex", flexDirection: "column" }}>
                      <span style={{ position: "relative", height: 170, overflow: "hidden", display: "block", flex: "none" }}><Arte src={r.imgArte} pos={r.imgPos} alt="" /></span>
                      <span style={{ padding: 14, display: "flex", flexDirection: "column", gap: 6 }}>
                        <b className={cx("hc", { glitch: p.raca === r.id })} style={{ fontSize: 22 }}>{r.curto}</b>
                        <span className="mut" style={{ fontSize: 15 }}>{r.epiteto.split(' · ').slice(1).join(' · ')}</span>
                        <span style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                          {(chipsRaca(r)).map((c) => (
                            <span key={c} className={cx("chip", c.includes('−') ? 'neg' : r.acento.chip)}>{c}</span>
                          ))}
                        </span>
                      </span>
                    </button>
                  </div>
                ))}
              </div>
              {!!raca && <div className="pn poco" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 17 }}>
                    <b>
                      {raca.nome}
                      .
                    </b>
                    {" "}
                    {raca.frase}
                    {" Origem: "}
                    <b>{ORIGEM[raca.origem].nome}</b>
                    {" · honra inicial "}
                    {sinal(raca.honra)}
                    .
                  </span>
                  <button onClick={() => { verRaca(raca.id) }} className="btn btn-s btn-sm">Ver dossiê completo</button>
                </div>
                {!!(p.raca === 'humano') && <>
                  <div className="hr" />
                  <button aria-pressed={!!p.racaOpcoes.versatil} onClick={alternarVersatil} className={cx("sw", { on: p.racaOpcoes.versatil })}>
                    <i />
                    Variante Versátil
                  </button>
                  {!!p.racaOpcoes.versatil && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(180px, 100%), 1fr))", gap: 12 }}>
                    {([0, 1] as const).map((k) => (
                      <div key={k} className="fld">
                        <label htmlFor={'vs' + k}>+1 em</label>
                        <select id={'vs' + k} value={p.racaOpcoes.versatil![k]} onChange={(ev) => { setVersatil(k, (ev.target as HTMLSelectElement).value as Atr) }} className="inp">
                          {(ATRS).map((a) => (
                            <option key={a} value={a}>{NOME_ATR[a]}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                    <div className="fld">
                      <label htmlFor="vst">Talento</label>
                      <input id="vst" value={p.racaOpcoes.talento ?? ''} onChange={(ev) => (p.racaOpcoes.talento = ev.target.value as never)} placeholder="Nome do talento" className="inp" />
                    </div>
                  </div>}
                  <span className="mut" style={{ fontSize: 15 }}>Sem a variante: INT +2 e SAB +1. O FOR −1 permanece nos dois casos.</span>
                </>}
                {!!(p.raca === 'demonio') && <>
                  <div className="hr" />
                  <span className="eb">Linhagem</span>
                  <div role="radiogroup" aria-label="Linhagem" className="seg">
                    <button type="button" role="radio" aria-checked={p.racaOpcoes.linhagem === 'imp'} onClick={() => { p.racaOpcoes.linhagem = 'imp' }}>Imp · DES +2</button>
                    <button type="button" role="radio" aria-checked={p.racaOpcoes.linhagem === 'cavaleiro'} onClick={() => { p.racaOpcoes.linhagem = 'cavaleiro' }}>Cavaleiro Infernal · FOR +2</button>
                  </div>
                  <span className="mut" style={{ fontSize: 15 }}>
                    Imp: Bola de Fogo Infernal, escalada e Acrobacia. Cavaleiro: Salto Esmagador, Pele Couraçada e Atletismo.
                  </span>
                </>}
                {!!(p.raca === 'ciborgue') && <>
                  <div className="hr" />
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: 12 }}>
                    <div className="fld">
                      <label htmlFor="cb1">Base orgânica</label>
                      <select id="cb1" value={p.racaOpcoes.baseCiborgue ?? ''} onChange={(ev) => (p.racaOpcoes.baseCiborgue = (ev.target.value === '' ? null : ev.target.value) as never)} className="inp">
                        <option value="" disabled>Escolha</option>
                        <option value="humana">Humana · Armas UAC Táticas</option>
                        <option value="sentinela">Sentinela · Relíquias Argent</option>
                      </select>
                    </div>
                    <div className="fld">
                      <label htmlFor="cb2">+1 em</label>
                      <select id="cb2" value={p.racaOpcoes.atributoCiborgue ?? ''} onChange={(ev) => (p.racaOpcoes.atributoCiborgue = (ev.target.value === '' ? null : ev.target.value) as never)} className="inp">
                        <option value="" disabled>Escolha</option>
                        <option value="FOR">Força</option>
                        <option value="INT">Inteligência</option>
                      </select>
                    </div>
                    <div className="fld">
                      <label htmlFor="cb3">Reservatório Interno</label>
                      <select id="cb3" value={p.racaOpcoes.reservatorio ?? ''} onChange={(ev) => (p.racaOpcoes.reservatorio = (ev.target.value === '' ? null : ev.target.value) as never)} className="inp">
                        <option value="" disabled>Escolha</option>
                        {(TIPOS_MUN.filter((x) => x !== 'argent')).map((t) => (
                          <option key={t} value={t}>{MUNICAO[t].nome}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>}
                {!!(p.raca === 'sentinela') && <>
                  <div className="hr" />
                  <span className="eb c-ouro">Relíquia Ancestral · Despertar I</span>
                  <div role="radiogroup" aria-label="Relíquia" className="seg">
                    {(RELIQUIAS).map((id) => (
                      <button key={id} type="button" role="radio" aria-checked={p.racaOpcoes.reliquia === id} onClick={() => { p.racaOpcoes.reliquia = id }}>
                        {ARMAS[id].nome}
                        {" · "}
                        {ARMAS[id].dano}
                      </button>
                    ))}
                  </div>
                </>}
              </div>}
            </> : (atual.id === 'origem' && raca) ? <>
              <div className="pn" style={{ '--cut': "20px", minHeight: 260, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                <span style={{ position: "absolute", inset: "0" }}>
                  <Arte src={ORIGEM[raca.origem].img} alt={ORIGEM[raca.origem].nome} w={1600} h={900} />
                </span>
                <div className="fade-l" />
                <div style={{ position: "relative", padding: 24, display: "flex", flexDirection: "column", gap: 8, maxWidth: 620 }}>
                  <span className="eb">
                    {"Origem automática · "}
                    {raca.nome}
                  </span>
                  <h2 className="dsp" style={{ fontSize: "clamp(36px, 6vw, 56px)" }}>{ORIGEM[raca.origem].nome}</h2>
                  <p className="lore" style={{ fontSize: 16, color: "var(--osso-2)" }}>{ORIGEM[raca.origem].texto[0]}</p>
                </div>
              </div>
              <p className="lore" style={{ fontSize: 16, fontStyle: "italic", color: "var(--osso-2)" }}>{ORIGEM[raca.origem].perguntas}</p>
              <div className="fld">
                <label htmlFor="h1">Onde estava quando o Inferno chegou</label>
                <textarea id="h1" value={p.historia.onde ?? ''} onChange={(ev) => (p.historia.onde = ev.target.value as never)} maxLength={240} className="inp" />
              </div>
              <div className="fld">
                <label htmlFor="h2">Quem perdeu</label>
                <textarea id="h2" value={p.historia.perdeu ?? ''} onChange={(ev) => (p.historia.perdeu = ev.target.value as never)} maxLength={240} className="inp" />
              </div>
              <div className="fld">
                <label htmlFor="h3">O que jurou</label>
                <textarea id="h3" value={p.historia.jurou ?? ''} onChange={(ev) => (p.historia.jurou = ev.target.value as never)} maxLength={240} className="inp" />
              </div>
              <span className="mut" style={{ fontSize: 15 }}>Sem efeito mecânico. Pode deixar em branco e voltar depois.</span>
            </> : (atual.id === 'classe') ? <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(250px, 100%), 1fr))", gap: 12 }}>
                {(CLASSES).map((c) => (
                  <button key={c.id} aria-pressed={p.classe === c.id} onClick={() => { aplicarClasse(p, c.id) }} className={cx("pn metal sel-card", p.classe === c.id ? 'e-brasa w2' : 'heat')} style={{ display: "flex", flexDirection: "column", minHeight: 132 }}>
                    <span style={{ position: "relative", display: "block", aspectRatio: "850 / 380", overflow: "hidden", flex: "none" }}><Arte src={c.imgArte} alt="" /></span>
                    <span style={{ padding: "12px 16px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" strokeWidth="2" aria-hidden="true" style={{ flex: "none", stroke: p.classe === c.id ? 'var(--brasa)' : 'currentColor' }}><path d={c.icone} /></svg>
                        <b className="hc" style={{ fontSize: 19 }}>{c.nome}</b>
                      </span>
                      <span className="mut" style={{ fontSize: 15 }}>{c.frase}</span>
                      <span style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        <span className="chip">
                          d
                          {c.dv}
                        </span>
                        <span className="chip">{c.principal.join('/')}</span>
                        {!!(c.conj && !c.conj.subclasse) && <span className="chip urdak">conjura</span>}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              {!!classe && <div className="pn poco" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <b className="hc" style={{ fontSize: 20 }}>{classe.nome}</b>
                  <a href={'/recrutamento/classes/' + classe.id} className="btn btn-s btn-sm">Ver dossiê completo</a>
                </div>
                <p style={{ fontSize: 16 }}>
                  <b className="c-ouro">
                    {"Gancho DOOM · "}
                    {classe.gancho.nome}
                    .
                  </b>
                  {" "}
                  {classe.gancho.texto}
                </p>
                {([1, 2, 3]).map((n) => (
                  <p key={n} style={{ fontSize: 16, display: "flex", gap: 10 }}>
                    <span className="mono c-ouro" style={{ flex: "none" }}>
                      {"NV "}
                      {n}
                    </span>
                    {classe.niveis[n]}
                  </p>
                ))}
                {!!(classe.subclasses.nivel === 1) && <>
                  <div className="fld">
                    <label htmlFor="sub1">{classe.subclasses.rotulo}</label>
                    <select id="sub1" value={p.subclasse ?? ''} onChange={(ev) => (p.subclasse = (ev.target.value === '' ? null : ev.target.value) as never)} className="inp">
                      <option value="" disabled>Escolha</option>
                      {(classe.subclasses.opcoes).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </>}
                {!!(classe.estilo === 1) && <>
                  <div className="fld">
                    <label htmlFor="est1">Estilo de Combate</label>
                    <select id="est1" value={p.estilo ?? ''} onChange={(ev) => (p.estilo = (ev.target.value === '' ? null : ev.target.value) as never)} className="inp">
                      <option value="" disabled>Escolha</option>
                      {vf(ESTILOS, (e, k) => (
                        <option key={k} value={k}>
                          {e.nome}
                          {" · "}
                          {e.texto}
                        </option>
                      ))}
                    </select>
                  </div>
                </>}
              </div>}
            </> : (atual.id === 'atributos') ? <>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                {travado ? <>
                  <span className="chip ouro">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                      <path d="M6 11h12v10H6Z" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                    {"MÉTODO DA MESA · "}
                    {METODO_MAI}
                  </span>
                  <span className="mut" style={{ fontSize: 15 }}>travado pelo Mestre</span>
                </> : <div role="radiogroup" aria-label="Método de atributos" className="seg">
                  {(METODOS_JOGADOR).map((m) => (
                    <button key={m} type="button" role="radio" aria-checked={p.metodo === m} onClick={() => { escolherMetodo(m) }}>{METODOS[m]}</button>
                  ))}
                </div>}
                <span style={{ flex: 1 }} />
                {!!(p.metodo !== 'compra27' && valores.length && classe) && <button onClick={sugerir} className="btn btn-g btn-sm">Sugestão da classe</button>}
                <button onClick={pedirLimpar} className="btn btn-g btn-sm">Limpar</button>
              </div>
              {(p.metodo === 'compra27') ? <>
                <div className="pn poco" style={{ padding: "18px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18 }}>
                  <span className="eb">Pontos restantes</span>
                  <span className={cx("mono", pontos === 0 ? 'c-praetor' : '')} style={{ fontSize: 34, fontWeight: 700 }}>
                    {pontos}
                    /27
                  </span>
                  <span className="mut" style={{ fontSize: 15 }}>Todos começam em 8. 14 custa 7 e 15 custa 9.</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: 12 }}>
                  {(ATRS).map((a) => (
                    <div key={a} className="slot fill" style={{ cursor: "default" }}>
                      <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                        <b className="hc" style={{ fontSize: 20, letterSpacing: ".14em" }}>{a}</b>
                        <span className="mut" style={{ fontSize: 15 }}>{NOME_ATR[a]}</span>
                      </span>
                      <span className="ctr">
                        <button aria-label={'Menos ' + NOME_ATR[a]} onClick={() => { compra(a, -1) }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12h14" /></svg>
                        </button>
                        <span className="n" style={{ fontSize: 26 }}>{atributoCriacao(p, a) ?? '—'}</span>
                        <button aria-label={'Mais ' + NOME_ATR[a]} onClick={() => { compra(a, 1) }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                        </button>
                      </span>
                      <span className="mono" style={sx({ fontSize: 15 }, { color: corCalc(a) })}>
                        {calc(a)}
                        {" · custo "}
                        {CUSTO_COMPRA[p.atributosBase[a] ?? 8]}
                      </span>
                      <span className="mono mut" style={{ fontSize: 15 }}>
                        {"mod "}
                        {sinal(mod(atributoCriacao(p, a) ?? 10))}
                      </span>
                    </div>
                  ))}
                </div>
              </> : <>
                {!!(p.metodo === 'rolagem') && <div className="pn metal e-sangue" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
                    {!p.valoresRolados ? <button onClick={rolarLivre} className="btn btn-s">Rolar 4d6 × 6</button> : <button disabled={!podeRolar(p, 'atributos', limite)} onClick={rolarLivre} className="btn btn-s">Rolar novamente</button>}
                    <span className="lore" style={{ fontSize: 16, fontStyle: "italic", color: "var(--osso-2)" }}>4d6 por atributo; o menor dado sai.</span>
                    <span className="mono mut" style={{ fontSize: 14 }}>
                      {restantes == null ? 'rerolagens sem limite' : `${restantes} rerolagens restantes`}
                    </span>
                  </div>
                  {!!ultimaRolagem && <ol aria-label="Rolagens de atributos" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {vf(ultimaRolagem.dados, (dados, i) => (
                      <li key={i} style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                        <span className="mono mut" style={{ fontSize: 14, minWidth: 24 }}>
                          {i + 1}
                          .
                        </span>
                        {vf(dados, (v, k) => (
                          <Fragment key={k}>
                            {(k === dados.indexOf(Math.min(...dados))) ? <s aria-label={`${v} descartado`} className="dado descartado">{v}</s> : <span className="dado">{v}</span>}
                          </Fragment>
                        ))}
                        <span className="mono" style={{ fontSize: 18, fontWeight: 700 }}>
                          {"= "}
                          {ultimaRolagem.valores[i]}
                        </span>
                      </li>
                    ))}
                  </ol>}
                  {!!(rolagensAtr.length > 1) && <span className="mono mut" style={{ fontSize: 14 }}>
                    {rolagensAtr.length}
                    {" rolagens registradas para o Mestre."}
                  </span>}
                </div>}
                {!!(p.metodo === 'rolagem_balanceada') && <div className="pn metal e-sangue" style={{ padding: "18px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
                  <button disabled={!!p.valoresRolados} onClick={rolarBalanceada} className="btn btn-s">Rolar 4d6 × 6</button>
                  <span className="lore" style={{ fontSize: 16, fontStyle: "italic", color: "var(--osso-2)" }}>Rolagem balanceada: até três conjuntos.</span>
                  <div style={{ flex: "1 1 100%", display: "flex", flexDirection: "column", gap: 4 }}>
                    {(l.logRolagem).map((l) => (
                      <span key={l} className="mono mut" style={{ fontSize: 14 }}>{l}</span>
                    ))}
                    {!!(p.valoresRolados && !l.logRolagem.length) && <span className="mono mut" style={{ fontSize: 14 }}>
                      {"Conjunto registrado: "}
                      {p.valoresRolados.join(', ')}
                      . A rolagem fica guardada para auditoria.
                    </span>}
                  </div>
                </div>}
                {!!valores.length && <div className="pn poco" style={{ padding: "18px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18 }}>
                  <span className="eb" style={{ width: "100%" }}>Valores disponíveis</span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {vf(valores, (v, i) => (
                      <button key={i} aria-pressed={l.picked === i} aria-label={'Valor ' + v} onClick={() => { pegar(i) }} className={cx("val", usados[i] ? 'used' : l.picked === i ? 'pick' : '')}>{v}</button>
                    ))}
                  </div>
                  {!!(p.metodo === 'padrao') && <p className="lore" style={{ fontSize: 16, fontStyle: "italic", color: "var(--osso-2)" }}>Seis valores. Seis chances de sobreviver.</p>}
                </div>}
                {!!valores.length && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: 12 }}>
                  {(ATRS).map((a) => (
                    <button key={a} aria-label={NOME_ATR[a]} onClick={() => { atribuir(a) }} className={cx("slot", p.atributosBase[a] != null ? 'fill' : l.picked != null ? 'armed' : '')}>
                      <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                        <b className="hc" style={{ fontSize: 20, letterSpacing: ".14em" }}>{a}</b>
                        <span className="mut" style={{ fontSize: 15 }}>{NOME_ATR[a]}</span>
                      </span>
                      <span className="mono" style={{ fontSize: 46, fontWeight: 700, lineHeight: 1 }}>{atributoCriacao(p, a) ?? '—'}</span>
                      <span className="mono" style={sx({ fontSize: 15 }, { color: corCalc(a) })}>{calc(a)}</span>
                      <span className="mono mut" style={{ fontSize: 15 }}>
                        {atributoCriacao(p, a) == null ? ' ' : 'mod ' + sinal(mod(atributoCriacao(p, a)!))}
                      </span>
                    </button>
                  ))}
                </div>}
              </>}
              {!!raca && <p className="mut" style={{ fontSize: 15 }}>
                {"Ajustes da raça "}
                {raca.curto}
                {" ("}
                {ATRS.filter((a) => adj[a]).map((a) => `${a} ${adj[a]! > 0 ? '+' : '−'}${Math.abs(adj[a]!)}`).join(' · ')}
                ) entram na hora. Nenhum valor final passa de 17.
              </p>}
              <div className="pn poco" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="eb">Pontos de Vida</span>
                <div role="radiogroup" aria-label="Pontos de Vida" className="seg">
                  {(([['media', 'Média fixa'], ['rolar', 'Rolar Dado de Vida']] as const)).map(([m, t]) => (
                    <button key={m} type="button" role="radio" aria-checked={p.pvMetodo === m} onClick={() => { p.pvMetodo = m }}>{t}</button>
                  ))}
                </div>
                <span style={{ fontSize: 15 }}>
                  No 1º nível, o máximo do dado
                  {classe ? ` (d${classe.dv})` : ''}
                  {" + CON, nos dois métodos. "}
                  {p.pvMetodo === 'rolar' ? 'A cada nível ganho no Interlúdio, role o Dado de Vida + CON (mínimo 1), com rerolagem pelo limite do Mestre.' : 'A cada nível ganho no Interlúdio: média do dado + CON.'}
                </span>
              </div>
            </> : (atual.id === 'antecedente') ? <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(250px, 100%), 1fr))", gap: 10 }}>
                {(ANTECEDENTES).map((a) => (
                  <button key={a.id} aria-pressed={p.antecedente === a.id} onClick={() => { aplicarAntecedente(p, a.id) }} className={cx("pn metal sel-card", p.antecedente === a.id ? 'e-brasa w2' : 'heat')} style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
                    <b className="hc" style={{ fontSize: 18 }}>{a.nome}</b>
                    <span style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {(a.pericias).map((s) => (
                        <span key={s} className={cx("chip", rp.raca.includes(s) ? 'neg' : '')}>
                          {PERICIA[s].nome}
                          {rp.raca.includes(s) ? ' · repetida' : ''}
                        </span>
                      ))}
                    </span>
                  </button>
                ))}
              </div>
              {!!repetidas.length && <div className="pn poco e-uac" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="eb c-alerta">
                  {"Perícia repetida · "}
                  {repetidas.map((s) => PERICIA[s].nome).join(' e ')}
                  {" · escolha outra no lugar ("}
                  {p.pericias.trocas.length}
                  /
                  {repetidas.length}
                  )
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(opTroca).map((o) => (
                    <Fragment key={o.id}>
                      {!o.jaTem && <button aria-pressed={p.pericias.trocas.includes(o.id)} onClick={() => { clicarPericia(p.pericias.trocas, o, repetidas.length) }} className={cx("chip", p.pericias.trocas.includes(o.id) ? 'ouro' : '')} style={{ minHeight: 44, cursor: "pointer" }}>{o.nome}</button>}
                    </Fragment>
                  ))}
                </div>
              </div>}
              <span className="mut" style={{ fontSize: 15 }}>
                Perícia que a raça já dá não soma em dobro: escolha qualquer outra no lugar, aqui mesmo.
              </span>
            </> : (atual.id === 'pericias' && classe) ? <>
              {!!(p.raca === 'humano') && <div className="pn poco" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="eb">
                  {"Habilidoso (Humano) · "}
                  {p.pericias.raca.length}
                  /1
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(opHabil).map((o) => (
                    <button key={o.id} aria-pressed={p.pericias.raca.includes(o.id)} disabled={o.jaTem} aria-disabled={o.jaTem} onClick={() => { clicarPericia(p.pericias.raca, o, 1) }} className={cx("chip", p.pericias.raca.includes(o.id) ? 'ouro' : '')} style={{ minHeight: 44, cursor: "pointer" }}>
                      {o.nome}
                      {!!o.jaTem && <>
                        {" · Já tem"}
                      </>}
                    </button>
                  ))}
                </div>
              </div>}
              <div className="pn poco" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="eb">
                  {"Perícias de "}
                  {classe.nome}
                  {" · "}
                  {p.pericias.classe.length}
                  /
                  {classe.nPericias}
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(opClasse).map((o) => (
                    <button key={o.id} aria-pressed={p.pericias.classe.includes(o.id)} disabled={o.jaTem} aria-disabled={o.jaTem} onClick={() => { clicarPericia(p.pericias.classe, o, classe.nPericias) }} className={cx("chip", p.pericias.classe.includes(o.id) ? 'ouro' : '')} style={{ minHeight: 44, cursor: "pointer" }}>
                      {o.nome}
                      {!!o.jaTem && <>
                        {" · Já tem"}
                      </>}
                    </button>
                  ))}
                </div>
              </div>
              {!!(classe.especializacao?.includes(1)) && <div className="pn poco" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="eb">
                  {"Especialização · "}
                  {p.especializacoes.length}
                  /2 · dobra a proficiência
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {([...rp.todas]).map((s) => (
                    <button key={s} aria-pressed={p.especializacoes.includes(s)} onClick={() => { alternar(p.especializacoes, s, 2) }} className={cx("chip", p.especializacoes.includes(s) ? 'ouro' : '')} style={{ minHeight: 44, cursor: "pointer" }}>{PERICIA[s].nome}</button>
                  ))}
                </div>
              </div>}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", gap: 8 }}>
                {(d.pericias.filter((x) => x.prof)).map((s) => (
                  <div key={s.id} className="at" style={{ flexDirection: "row", justifyContent: "space-between", padding: "12px 14px" }}>
                    <span style={{ fontSize: 17 }}>
                      {s.nome}
                      <span className="mut" style={{ fontSize: 14 }}>
                        {" · "}
                        {s.atr}
                        {s.esp ? ' · esp.' : ''}
                      </span>
                    </span>
                    <span className="mono c-ouro" style={{ fontSize: 18 }}>{sinal(s.valor)}</span>
                  </div>
                ))}
              </div>
            </> : (atual.id === 'arsenal' && classe) ? <>
              <p style={{ fontSize: 16 }}>
                {classe.kitTxt}
                {" Equipamento padrão: Pistola UAC, "}
                <Termo id="motosserra">motosserra</Termo>
                {" (1 galão), Granada de Fragmentação e Lança-Chamas."}
              </p>
              {(d.ataques).map((a) => (
                <div key={a.id} className="pn metal" style={{ display: "grid", gridTemplateColumns: "minmax(80px, 140px) 1fr auto", alignItems: "center", gap: 14, padding: "10px 16px 10px 10px" }}>
                  <span style={{ display: "block", aspectRatio: "850 / 280", minHeight: 48 }}><Arte src={a.img} alt={a.nome} w={850} h={280} poco /></span>
                  <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: "0" }}>
                    <b className="hc" style={{ fontSize: 19 }}>
                      <Termo titulo={a.nome} texto={descArma(a.id)} fonte="Guia do Combatente, cap. 5">{a.nome}</Termo>
                    </b>
                    <span className="mut" style={{ fontSize: 15 }}>
                      {a.nota}
                      {a.proficiente ? '' : ' · sem proficiência'}
                    </span>
                  </span>
                  <span className="mono" style={{ fontSize: 17, textAlign: "right" }}>
                    <b style={{ fontSize: 22 }}>{a.cd != null ? `CD ${a.cd}` : sinal(a.bonus)}</b>
                    <br />
                    {a.dano}
                  </span>
                </div>
              ))}
              <div className="pn poco" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="eb">
                  {"Armas liberadas no 1º nível (até "}
                  {pacote.armas}
                  {") · "}
                  {p.armasExtras.length}
                  /2
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(240px, 100%), 1fr))", gap: 8 }}>
                  {(extrasPossiveis).map((a) => (
                    <button key={a.id} aria-pressed={p.armasExtras.includes(a.id)} onClick={() => { alternar(p.armasExtras, a.id, 2) }} className={cx("pn sel-card", p.armasExtras.includes(a.id) ? 'e-brasa w2' : 'heat')} style={{ display: "grid", gridTemplateColumns: "96px 1fr", gap: 10, alignItems: "center", padding: "8px 12px 8px 8px", minHeight: 64 }}>
                      <span style={{ display: "block", height: 48 }}><Arte src={a.img} alt={a.nome} w={850} h={280} poco /></span>
                      <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <b style={{ fontSize: 16 }}>
                          {a.nome}
                          {" · "}
                          {a.dano}
                        </b>
                        <span className="mut" style={{ fontSize: 14 }}>{proficiente(p, a) ? a.nota : 'sem proficiência'}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(170px, 100%), 1fr))", gap: 10 }}>
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k"><Termo id="ca">CA</Termo></span>
                  <span className="v">{d.ca}</span>
                  <span className="m">{d.caFormula}</span>
                </div>
                {vf(mun, (q, t) => (
                  <div key={t} className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                    <span className="k">{MUNICAO[t as TipoMun].nome}</span>
                    <span className="v">
                      {q}
                      /
                      {d.municaoMax[t as TipoMun]}
                    </span>
                    <span className="m">metade da reserva</span>
                  </div>
                ))}
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k">Galões</span>
                  <span className="v">1/3</span>
                  <span className="m"><Termo id="motosserra">motosserra</Termo></span>
                </div>
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k">CD Granada</span>
                  <span className="v">{d.cdArma}</span>
                  <span className="m">8 + prof + DES</span>
                </div>
              </div>
            </> : (atual.id === 'protocolos' && d.conj) ? <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(170px, 100%), 1fr))", gap: 10 }}>
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k">Atributo</span>
                  <span className="v">{d.conj.atr}</span>
                  <span className="m">{d.conj.modo}</span>
                </div>
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k">CD de protocolo</span>
                  <span className="v">{d.cdProtocolo}</span>
                  <span className="m">
                    {"8 + prof + "}
                    {d.conj.atr}
                  </span>
                </div>
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k">Ataque</span>
                  <span className="v">{sinal(d.ataqueProtocolo!)}</span>
                  <span className="m">
                    {"prof + "}
                    {d.conj.atr}
                  </span>
                </div>
                <div className="at" style={{ alignItems: "flex-start", padding: 12 }}>
                  <span className="k">Células Argent</span>
                  <span className="v" style={{ fontSize: 20 }}>{d.cca}</span>
                  <span className="m">por nível de célula</span>
                </div>
              </div>
              <SeletorProtocolos p={p} />
            </> : (atual.id === 'juramento' && classe && raca) ? <>
              <div className="no-print" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: 12 }}>
                <div className="fld">
                  <label htmlFor="jn">Nome do combatente</label>
                  <input id="jn" value={p.nome ?? ''} onChange={(ev) => (p.nome = ev.target.value as never)} maxLength={40} placeholder="Como o Inferno vai chamar você" className="inp" style={sx(p.nome.trim() ? '' : 'border-color: var(--alerta)')} aria-invalid={p.nome.trim() ? undefined : true} aria-describedby={p.nome.trim() ? undefined : 'jn-erro'} />
                  {!p.nome.trim() && <span id="jn-erro" className="c-alerta" style={{ fontSize: 14 }}>Até os condenados têm nome.</span>}
                </div>
                <div className="fld">
                  <label htmlFor="jt">Gênero</label>
                  <select id="jt" value={p.genero ?? ''} onChange={(ev) => (p.genero = ev.target.value as never)} className="inp">
                    {vf(GENEROS, (t, g) => (
                      <option key={g} value={g}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="pn metal e-ouro" style={{ '--cut': "20px", padding: 22, display: "flex", flexDirection: "column", gap: 14, position: "relative" }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                  <div>
                    <h2 className="dsp" style={{ fontSize: "clamp(32px, 5vw, 48px)" }}>{p.nome || 'Sem nome'}</h2>
                    <p style={{ fontSize: 17 }}>
                      {d.rotulo}
                      {" · "}
                      {ORIGEM[raca.origem].nome}
                      {" · "}
                      {p.antecedente ? ANTECEDENTES.find((a) => a.id === p.antecedente)!.nome : ''}
                    </p>
                  </div>
                  {!!l.registrado && <span className="carimbo">Registrado</span>}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <span className="chip">
                    {"NÍVEL "}
                    {p.nivel}
                  </span>
                  <span className="chip">
                    {"PROF "}
                    {sinal(d.prof)}
                  </span>
                  <span className="chip ouro">
                    {"PV "}
                    {d.pvMax}
                  </span>
                  <span className="chip praetor">
                    {"PEP "}
                    {d.pepMax}
                  </span>
                  <span className="chip">
                    {"CA "}
                    {d.ca}
                  </span>
                  <span className="chip">
                    {"INIC. "}
                    {sinal(d.iniciativa)}
                  </span>
                  <span className="chip">
                    {"DESL. "}
                    {d.deslTxt}
                  </span>
                  <span className="chip ouro">
                    {"HONRA "}
                    {sinal(raca.honra)}
                  </span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(84px, 1fr))", gap: 6 }}>
                  {(ATRS).map((a) => (
                    <div key={a} className="at">
                      <span className="k">{a}</span>
                      <span className="v">{d.atr[a]}</span>
                      <span className="m">{sinal(d.mod[a])}</span>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: 16 }}>
                  <b className="eb">{"Testes de resistência "}</b>
                  {ATRS.filter((a) => d.tr[a].prof).map((a) => `${a} ${sinal(d.tr[a].valor)}`).join(' · ')}
                </p>
                <p style={{ fontSize: 16 }}>
                  <b className="eb">{"Perícias "}</b>
                  {d.pericias.filter((s) => s.prof).map((s) => `${s.nome} ${sinal(s.valor)}`).join(' · ')}
                  {" · Percepção passiva "}
                  {d.percepcaoPassiva}
                </p>
                <p style={{ fontSize: 16 }}>
                  <b className="eb">{"Ataques "}</b>
                  {d.ataques.map((a) => `${a.nome} ${a.cd != null ? 'CD ' + a.cd : sinal(a.bonus)}, ${a.dano}`).join(' · ')}
                </p>
                <p style={{ fontSize: 16 }}>
                  <b className="eb">{"Recursos "}</b>
                  {"CD de granada e Lança-Chamas "}
                  {d.cdArma}
                  {" · Execução "}
                  {d.execucao}
                  {" · "}
                  {Object.entries(mun).map(([t, q]) => `${MUNICAO[t as TipoMun].nome.toLowerCase()} ${q}`).join(', ')}
                  {" · 1 galão"}
                  {!!d.cca && <>
                    {" · Células "}
                    {d.cca}
                    {" · CD "}
                    {d.cdProtocolo}
                  </>}
                </p>
                <p style={{ fontSize: 16 }}>
                  <b className="eb">{"Pontos de Vida "}</b>
                  {p.pvMetodo === 'rolar' ? 'Dado de Vida rolado a cada nível' : 'média fixa a cada nível'}
                </p>
                {!!p.historia.jurou && <p className="lore" style={{ fontSize: 16, fontStyle: "italic" }}>
                  “
                  {p.historia.jurou}
                  ”
                </p>}
              </div>
              {!!d.avisos.length && <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="eb">Avisos</span>
                {(d.avisos).map((a) => (
                  <span key={a} style={{ fontSize: 15 }}>{a}</span>
                ))}
              </div>}
              <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}><ImprimirDossie p={p} /></div>
            </> : null}
            <div className="hr no-print" />
            <div className="no-print" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
              <button onClick={recuar} className="btn btn-s">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
                Recuar
              </button>
              <span style={{ flex: 1 }} />
              {falta ? <span role="status" className="c-alerta" style={{ fontSize: 16 }}>
                {"Configuração instável: "}
                {falta}
                .
              </span> : <span className="c-praetor" style={{ fontSize: 16 }}>Configuração estável.</span>}
              {(atual.id !== 'juramento') ? <button disabled={!!falta} onClick={avancar} className="btn btn-p btn-lg">Selar escolha</button> : <button disabled={!!falta || l.registrado} onClick={gravar} className="btn btn-p btn-lg">Apresentar-se ao comando</button>}
            </div>
          </section>
          {!compacto && <HudCombatente p={p} nivel={p.nivel} nota={`NÍVEL ${p.nivel}`} className="no-print" style={{ flex: "1 1 340px", maxWidth: 420, position: "sticky", top: 84 }} />}
        </div>
      </main>
      {!!compacto && <>
        {!!l.hudAberto && <div onClick={() => { l.hudAberto = false }} className="gv-veu" />}
        {!!l.hudAberto && <div style={{ position: "fixed", left: "0", right: "0", bottom: 60, zIndex: 41, maxHeight: "80dvh", overflow: "auto" }}><HudCombatente p={p} nivel={p.nivel} nota={`NÍVEL ${p.nivel}`} /></div>}
        <button aria-expanded={l.hudAberto} aria-label="HUD do combatente" onClick={() => { l.hudAberto = !l.hudAberto }} className="no-print" style={{ position: "fixed", left: "0", right: "0", bottom: "0", zIndex: 42, display: "flex", alignItems: "center", gap: 12, minHeight: 60, padding: "0 14px", background: "#110F0E", border: "0", borderTop: "1px solid var(--sangue)", color: "var(--osso)", cursor: "pointer", width: "100%" }}>
          <b className="eb" style={{ color: "var(--osso)" }}>HUD</b>
          <span style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
            <span className="trk" style={{ height: 9 }}><b style={{ width: "100%" }} /></span>
            <span className="trk pep" style={{ height: 9 }}><b style={{ width: "100%" }} /></span>
          </span>
          <span className="mono" style={{ fontSize: 14 }}>
            {"PV "}
            {p.classe && d.atr.CON != null ? d.pvMax : '—'}
            {" · PEP "}
            {d.atr.CON != null ? d.pepMax : '—'}
          </span>
          <span className="shield" style={{ width: 42, height: 48 }}><b style={{ fontSize: 16 }}>{d.ca}</b></span>
        </button>
      </>}
    </div>}
  </>
  )
}
