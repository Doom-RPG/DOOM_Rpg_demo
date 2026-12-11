'use client'
import { useEffect, useRef, type KeyboardEvent, type PointerEvent as PE } from 'react'
import { useParams } from 'next/navigation'
import type { IconType } from 'react-icons'
import {
  LuArrowDown, LuMegaphone, LuSkipForward, LuSwords, LuX, LuBookOpen, LuBrush, LuChevronLeft, LuChevronsLeft, LuChevronsRight, LuCloudFog, LuHand, LuInfo, LuLibrary, LuLocateFixed,
  LuMessageSquare, LuMinus, LuMousePointer2, LuMusic, LuPlus, LuRuler, LuSend, LuSettings, LuShapes, LuSparkles, LuTrash2, LuType, LuUndo2,
} from 'react-icons/lu'
import { montarExpressao, rolarExpressao, type Modo } from '@/lib/rolagem'
import { useTitulo } from '@/lib/titulo'
import { useLocal, useVivo } from '@/lib/vivo'
import { store } from '@/store'
import { derivar, type Personagem } from '@/rules/motor'
import { CLASSE, type Atr } from '@/rules/dados'
import {
  FALANTES, LIMITE_CHAT, agruparCom, campanhaPorId, carregarChat, criticoDe, dadosDaRolagem, estadoDoDado, horaDe, interpretarComando, navegarHistorico, resultadoVisivel,
  salvarChat, siglaDe, carregarIniciativa, entrarNaIniciativa, proximoTurno, salvarIniciativa, type EstadoIniciativa, MENCAO_TODOS, aplicarMencao, mencionaNome, mencionaQuem, separarMencoes, sugestoesMencao,
  type MensagemMesa,
} from '@/lib/jogar'
import { CELULA, caminho, celulaDe, distanciaQuadros, rotuloDistancia, rotuloRaio, telaParaMundo, zoomNoPonto, type Vista } from '@/lib/mesa-vtt'

type Ferr = 'sel' | 'mao' | 'pincel' | 'texto' | 'regua' | 'nevoa' | 'fx'

/** Ferramentas da mesa, com atalho de teclado. Rolagem de dados não tem ferramenta: só pelo chat (/r, /gr). */
const FERRAMENTAS: { id: Ferr; rotulo: string; tecla: string; Icone: IconType; grupo?: string }[] = [
  { id: 'sel', rotulo: 'Selecionar', tecla: 'V', Icone: LuMousePointer2 },
  { id: 'mao', rotulo: 'Mover a visão', tecla: 'H', Icone: LuHand, grupo: 'Ferr.' },
  { id: 'pincel', rotulo: 'Desenhar', tecla: 'B', Icone: LuBrush },
  { id: 'texto', rotulo: 'Texto', tecla: 'T', Icone: LuType },
  { id: 'regua', rotulo: 'Medir distância', tecla: 'R', Icone: LuRuler },
  { id: 'nevoa', rotulo: 'Névoa de guerra', tecla: 'N', Icone: LuCloudFog, grupo: 'FX' },
  { id: 'fx', rotulo: 'Efeitos', tecla: 'E', Icone: LuSparkles },
]

const ABAS: { id: string; rotulo: string; Icone: IconType }[] = [
  { id: 'chat', rotulo: 'Chat', Icone: LuMessageSquare },
  { id: 'diario', rotulo: 'Diário', Icone: LuBookOpen },
  { id: 'codex', rotulo: 'Codex', Icone: LuLibrary },
  { id: 'trilha', rotulo: 'Trilha sonora', Icone: LuMusic },
  { id: 'colecao', rotulo: 'Coleção', Icone: LuShapes },
  { id: 'info', rotulo: 'Sobre a mesa', Icone: LuInfo },
  { id: 'config', rotulo: 'Configurações', Icone: LuSettings },
]

const OUTRAS: Record<string, [string, string]> = {
  codex: ['Codex', 'Busca nas regras do Protocolo Argent sem sair da mesa.'],
  trilha: ['Trilha sonora', 'Playlists da cena: Combate, Exploração, Tensão.'],
  colecao: ['Coleção', 'Atalhos, tabelas de rolagem e baralhos da campanha.'],
  config: ['Configurações', 'Volume, aparência do chat, grade do mapa e permissões dos jogadores.'],
}

/** Paleta dos desenhos, textos e efeitos: cores do projeto (portal.css). */
const CORES = [
  { nome: 'Osso', v: 'var(--osso)' },
  { nome: 'Brasa', v: 'var(--brasa)' },
  { nome: 'Vermelho', v: 'var(--uac)' },
  { nome: 'Ouro', v: 'var(--ouro)' },
  { nome: 'Urdak', v: 'var(--urdak)' },
  { nome: 'Praetor', v: 'var(--praetor)' },
]

const ZOOM_MIN = 10
const ZOOM_MAX = 200
const ZOOM_PASSO = 10
/** Quanto de deltaY (em pixels) vale um degrau de zoom: um "clique" da roda do mouse. */
const ROLAGEM_POR_PASSO = 100
const HISTORICO_MAX = 50
/** Distância do fim do chat (px) a partir da qual se considera que a pessoa está lendo mensagens antigas. */
const FOLGA_FIM = 80

const limitarZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z))

/** "+3" / "−1" para botões e rótulos de rolagem. */
const sinal = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v)}`
const MODOS: { id: Modo; rotulo: string }[] = [
  { id: 'normal', rotulo: 'Normal' },
  { id: 'vantagem', rotulo: 'Vantagem' },
  { id: 'desvantagem', rotulo: 'Desvantagem' },
]
const ATRS: Atr[] = ['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR']

interface Traco { id: string; cor: string; pts: number[] }
interface TextoMesa { id: string; x: number; y: number; texto: string; cor: string }
interface Area { id: string; x: number; y: number; r: number; cor: string }

type Gesto =
  | { tipo: 'pan'; sx: number; sy: number; vx: number; vy: number }
  | { tipo: 'traco'; id: string }
  | { tipo: 'regua' }
  | { tipo: 'nevoa'; cobrir: boolean; x: number; y: number }
  | { tipo: 'area'; id: string }
  | { tipo: 'mover'; id: string; x: number; y: number }

/** Mesa VTT de uma campanha: plano quadriculado, ferramentas flutuantes, zoom e painel com chat. */
export default function Mesa() {
  const { id } = useParams<{ id: string }>()
  useVivo(store)
  const camp = campanhaPorId(id)
  useTitulo(camp ? `Mesa · ${camp.nome}` : 'Campanha não encontrada')
  const st = useLocal(() => ({
    ferr: 'sel' as Ferr,
    ferrAberta: true,
    aba: 'chat',
    zoom: 50,
    vx: 0,
    vy: 0,
    cor: CORES[0].v,
    texto: '',
    como: FALANTES[0].nome,
    erro: '',
    msgs: carregarChat(id) as MensagemMesa[],
    lendoAntigas: false,
    /** Diário: modo da próxima rolagem pela ficha e combatente aberto */
    modoFicha: 'normal' as Modo,
    aberto: null as string | null,
    /** caixa do chat: posição do cursor e lista de sugestões de @menção */
    cursor: 0,
    mencaoIdx: 0,
    semSugestao: false,
    /** régua e efeitos anunciam a medida no chat */
    anunciar: true,
    ini: carregarIniciativa(id) as EstadoIniciativa,
    tracos: [] as Traco[],
    textos: [] as TextoMesa[],
    areas: [] as Area[],
    nevoa: [] as string[],
    sel: null as string | null,
    regua: null as null | { x1: number; y1: number; x2: number; y2: number },
    editando: null as null | { id: string; x: number; y: number; valor: string },
  }))
  const log = useRef<HTMLDivElement>(null)
  const seq = useRef(0)
  const palco = useRef<HTMLElement>(null)
  const quadro = useRef<HTMLDivElement>(null)
  const gesto = useRef<Gesto | null>(null)
  const historico = useRef<string[]>([])
  const enviados = useRef<string[]>([])
  const caixaChat = useRef<HTMLTextAreaElement>(null)
  const cursorPendente = useRef<number | null>(null)
  const idxEnviado = useRef(-1)

  const novaId = () => `${Date.now().toString(36)}-${++seq.current}`
  const vista = (): Vista => ({ x: st.vx, y: st.vy, escala: st.zoom / 50 })
  const pontoTela = (clientX: number, clientY: number) => {
    const r = quadro.current?.getBoundingClientRect()
    return { sx: clientX - (r?.left ?? 0), sy: clientY - (r?.top ?? 0) }
  }

  /** Zoom novo mantendo parado o ponto (sx, sy) do palco; sem ponto, o centro. */
  function aplicarZoom(z: number, sx?: number, sy?: number) {
    const novo = limitarZoom(z)
    if (novo === st.zoom) return
    const r = quadro.current?.getBoundingClientRect()
    const v = zoomNoPonto(vista(), novo / 50, sx ?? (r?.width ?? 0) / 2, sy ?? (r?.height ?? 0) / 2)
    st.zoom = novo
    st.vx = v.x
    st.vy = v.y
  }

  // ---- desfazer: foto dos desenhos antes de cada mudança ----
  const guardar = () => {
    historico.current.push(JSON.stringify({ tracos: st.tracos, textos: st.textos, areas: st.areas, nevoa: st.nevoa }))
    if (historico.current.length > HISTORICO_MAX) historico.current.shift()
  }
  function desfazer() {
    const foto = historico.current.pop()
    if (!foto) return
    const f = JSON.parse(foto)
    st.tracos = f.tracos
    st.textos = f.textos
    st.areas = f.areas
    st.nevoa = f.nevoa
    st.sel = null
  }
  function apagarSelecionado() {
    const alvo = st.sel
    if (!alvo) return
    guardar()
    st.tracos = st.tracos.filter((t) => t.id !== alvo)
    st.textos = st.textos.filter((t) => t.id !== alvo)
    st.areas = st.areas.filter((a) => a.id !== alvo)
    st.sel = null
  }
  function limpar(o: 'tracos' | 'areas' | 'nevoa') {
    if (!st[o].length) return
    guardar()
    st[o] = []
  }

  const irParaFim = () => {
    log.current?.scrollTo?.({ top: log.current.scrollHeight })
    st.lendoAntigas = false
  }

  // Mensagem nova desce o chat, a não ser que a pessoa esteja lendo as antigas.
  useEffect(() => {
    if (!st.lendoAntigas) log.current?.scrollTo?.({ top: log.current.scrollHeight })
  }, [st.msgs.length])

  useEffect(() => {
    if (st.aba === 'chat') irParaFim()
  }, [st.aba])

  // Depois de completar uma menção, põe o cursor logo após ela.
  useEffect(() => {
    const c = cursorPendente.current
    if (c == null || !caixaChat.current) return
    cursorPendente.current = null
    caixaChat.current.focus()
    caixaChat.current.setSelectionRange?.(c, c)
  })

  // Quadro de iniciativa salvo por campanha.
  useEffect(() => {
    if (camp) salvarIniciativa(id, st.ini)
  }, [st.ini.lista, st.ini.vez, st.ini.rodada])

  // Histórico salvo por campanha.
  useEffect(() => {
    if (camp) salvarChat(id, st.msgs)
  }, [st.msgs])

  // Roda do mouse no palco = zoom no cursor. Listener nativo porque o onWheel do React é passivo e não
  // deixa cancelar a rolagem da página. Deltas pequenos (trackpad) se acumulam até valer um degrau.
  useEffect(() => {
    const el = palco.current
    if (!el) return
    let acumulado = 0
    const rolar = (e: WheelEvent) => {
      e.preventDefault()
      const px = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * ROLAGEM_POR_PASSO : e.deltaY
      if (Math.sign(px) !== Math.sign(acumulado)) acumulado = 0
      acumulado += px
      const passos = Math.trunc(acumulado / ROLAGEM_POR_PASSO)
      if (!passos) return
      acumulado -= passos * ROLAGEM_POR_PASSO
      const { sx, sy } = pontoTela(e.clientX, e.clientY)
      aplicarZoom(st.zoom - passos * ZOOM_PASSO, sx, sy)
    }
    el.addEventListener('wheel', rolar, { passive: false })
    return () => el.removeEventListener('wheel', rolar)
  }, [id])

  // Atalhos: letra de cada ferramenta, Ctrl+Z, Delete e Esc. Nunca enquanto se digita.
  useEffect(() => {
    const teclar = (e: globalThis.KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null
      if (alvo && (alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName))) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        desfazer()
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (st.sel) {
          e.preventDefault()
          apagarSelecionado()
        }
        return
      }
      if (e.key === 'Escape') {
        st.sel = null
        st.regua = null
        return
      }
      const f = FERRAMENTAS.find((x) => x.tecla.toLowerCase() === e.key.toLowerCase())
      if (f) st.ferr = f.id
    }
    window.addEventListener('keydown', teclar)
    return () => window.removeEventListener('keydown', teclar)
  }, [id])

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

  // ---- chat ----
  const cor = (quem: string) => FALANTES.find((f) => f.nome === quem)?.cor ?? 'var(--fumaca)'
  const visivel = (m: MensagemMesa) => resultadoVisivel(m, camp.papel)
  const grupo = store.combatentes.filter((p) => p.status !== 'rascunho')
  const mestre = camp.papel === 'mestre'
  /** Quem pode ser mencionado: quem fala no chat e os combatentes do grupo. */
  const nomesMesa = [...new Set([...FALANTES.map((f) => f.nome), ...grupo.map((p) => p.nome)])]
  const sug = st.semSugestao ? null : sugestoesMencao(st.texto, st.cursor, nomesMesa)
  const sugIdx = sug ? Math.min(st.mencaoIdx, sug.nomes.length - 1) : 0

  function escolherMencao(nome: string) {
    if (!sug) return
    const r = aplicarMencao(st.texto, sug.inicio, st.cursor, nome, nomesMesa)
    st.texto = r.texto
    st.cursor = r.cursor
    st.mencaoIdx = 0
    cursorPendente.current = r.cursor
  }

  /** Texto da mensagem com as @menções conhecidas em destaque. */
  const comMencoes = (texto: string) =>
    separarMencoes(texto).map((p, i) =>
      p.tipo === 'mencao' && (p.v.toLowerCase() === MENCAO_TODOS || nomesMesa.some((n) => mencionaNome(p.v, n))) ? (
        <span key={i} className="jg-mencao" data-mencao-nome>@{p.v}</span>
      ) : (
        <span key={i}>{p.tipo === 'mencao' ? `@${p.v}` : p.v}</span>
      ),
    )
  /** Mensagem própria: sempre leva o chat ao fim. */
  const empilhar = (m: Omit<MensagemMesa, 'id' | 'em'>) => {
    st.lendoAntigas = false
    st.msgs = [...st.msgs, { ...m, id: novaId(), em: Date.now() }].slice(-LIMITE_CHAT)
  }

  /** Rola e põe no chat: dados (com os descartados da vantagem), total e crítico do d20. */
  function rolar(expr: string, o: { quem: string; rotulo?: string; modo?: Modo; oculta?: boolean; iniciativa?: boolean }) {
    const rotulo = o.rotulo ?? (o.iniciativa ? 'Iniciativa' : undefined)
    const r = rolarExpressao(expr, o.modo ?? 'normal', rotulo)
    if (!r) return
    if (o.iniciativa) entrarNoCombate(o.quem, r.total, r.mod)
    empilhar({
      quem: o.quem, cor: cor(o.quem), expr: r.expr, dados: dadosDaRolagem(r), mod: r.mod, total: r.total,
      ...(o.oculta ? { oculta: true } : {}),
      ...(rotulo ? { rotulo } : {}),
      ...(r.modo !== 'normal' ? { modo: r.modo } : {}),
      ...(criticoDe(r) ? { critico: criticoDe(r) } : {}),
    })
  }

  /** Clique na ficha (aba Diário): rola em nome do combatente e volta ao chat para mostrar. */
  function rolarDaFicha(p: Personagem, rotulo: string, expr: string, comModo = true, iniciativa = false) {
    rolar(expr, { quem: p.nome, rotulo, modo: comModo ? st.modoFicha : 'normal', iniciativa })
    st.aba = 'chat'
  }

  function rolarIniciativaGrupo() {
    for (const p of grupo) rolar(montarExpressao(1, 20, derivar(p).iniciativa), { quem: p.nome, modo: st.modoFicha, iniciativa: true })
    st.aba = 'chat'
  }

  // ---- iniciativa ----
  /** Linha de evento no chat: medida da régua, área de efeito, turno. */
  function anunciarEvento(evento: 'medida' | 'area' | 'turno', texto: string) {
    const quem = evento === 'turno' ? 'Mesa' : st.como
    empilhar({ quem, cor: cor(quem), texto, evento })
  }

  function entrarNoCombate(nome: string, total: number, mod: number) {
    if (!st.ini.lista.length) {
      st.ini.vez = null
      st.ini.rodada = 1
    }
    st.ini.lista = entrarNaIniciativa(st.ini.lista.map((x) => ({ ...x })), { nome, total, mod, cor: cor(nome) })
  }

  const daVez = () => (st.ini.vez && st.ini.lista.some((l) => l.nome === st.ini.vez) ? st.ini.vez : st.ini.lista[0]?.nome)

  function passarTurno() {
    const lista = st.ini.lista
    if (!lista.length) return
    const atual = Math.max(0, lista.findIndex((l) => l.nome === daVez()))
    const r = proximoTurno(atual, st.ini.rodada, lista.length)
    st.ini.vez = lista[r.turno].nome
    st.ini.rodada = r.rodada
    anunciarEvento('turno', `Vez de ${lista[r.turno].nome} · rodada ${r.rodada}`)
  }

  function sairDoCombate(nome: string) {
    st.ini.lista = st.ini.lista.filter((l) => l.nome !== nome).map((x) => ({ ...x }))
  }

  function encerrarCombate() {
    st.ini.lista = []
    st.ini.vez = null
    st.ini.rodada = 1
    anunciarEvento('turno', 'Combate encerrado')
  }

  function enviar() {
    const bruto = st.texto.trim()
    const c = interpretarComando(st.texto)
    if (!c) return
    if (c.tipo === 'erro') {
      st.erro = c.texto
      return
    }
    st.erro = ''
    const quem = st.como
    if (c.tipo === 'texto') empilhar({ quem, cor: cor(quem), texto: c.texto })
    else if (c.tipo === 'sussurro') empilhar({ quem, cor: cor(quem), texto: c.texto, para: c.para })
    else rolar(c.expr, { quem, modo: c.modo, oculta: c.oculta, iniciativa: c.iniciativa })
    if (enviados.current[enviados.current.length - 1] !== bruto) enviados.current.push(bruto)
    if (enviados.current.length > 50) enviados.current.shift()
    idxEnviado.current = -1
    st.texto = ''
  }

  function teclarChat(e: KeyboardEvent<HTMLTextAreaElement>) {
    // lista de @menção aberta: setas escolhem, Enter/Tab completam, Esc fecha
    if (sug) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const n = sug.nomes.length
        st.mencaoIdx = (sugIdx + (e.key === 'ArrowDown' ? 1 : n - 1)) % n
        return
      }
      if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Tab') {
        e.preventDefault()
        escolherMencao(sug.nomes[sugIdx])
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        st.semSugestao = true
        return
      }
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      enviar()
      return
    }
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    // ↑/↓ só navegam com a caixa vazia ou mostrando um item do histórico: nunca apagam um rascunho
    const h = enviados.current
    const i = idxEnviado.current
    const mostrando = i >= 0 && st.texto === h[h.length - 1 - i]
    if (st.texto !== '' && !mostrando) return
    if (e.key === 'ArrowDown' && i < 0) return
    const nav = navegarHistorico(h, i, e.key === 'ArrowUp' ? 'cima' : 'baixo')
    if (!nav) return
    e.preventDefault()
    idxEnviado.current = nav.idx
    st.texto = nav.texto
  }

  function rolarLog() {
    const el = log.current
    if (!el) return
    const lendo = el.scrollHeight - el.scrollTop - el.clientHeight > FOLGA_FIM
    if (lendo !== st.lendoAntigas) st.lendoAntigas = lendo
  }

  // ---- quadro: gestos das ferramentas ----
  function pintarNevoa(x1: number, y1: number, x2: number, y2: number, cobrir: boolean) {
    // amostra o segmento a cada meia célula para não pular células num arrasto rápido
    const passos = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (CELULA / 2)))
    const set = new Set(st.nevoa)
    for (let i = 0; i <= passos; i++) {
      const { cx, cy } = celulaDe(x1 + ((x2 - x1) * i) / passos, y1 + ((y2 - y1) * i) / passos)
      const k = `${cx},${cy}`
      if (cobrir) set.add(k)
      else set.delete(k)
    }
    if (set.size !== st.nevoa.length) st.nevoa = [...set]
  }

  function confirmarTexto(editId: string) {
    const ed = st.editando
    if (!ed || ed.id !== editId) return
    st.editando = null
    const texto = ed.valor.trim()
    if (!texto) return
    guardar()
    st.textos = [...st.textos, { id: ed.id, x: ed.x, y: ed.y, texto, cor: st.cor }]
  }

  function capturar(e: PE) {
    try {
      quadro.current?.setPointerCapture?.(e.pointerId)
    } catch {
      /* sem captura (ponteiro sintético): segue sem ela */
    }
  }

  function iniciar(e: PE<HTMLDivElement>) {
    if (e.button !== 0 && e.button !== 1) return
    e.preventDefault()
    const { sx, sy } = pontoTela(e.clientX, e.clientY)
    const { x, y } = telaParaMundo(sx, sy, vista())
    capturar(e)
    if (st.editando) confirmarTexto(st.editando.id)
    // botão do meio move a visão em qualquer ferramenta
    if (e.button === 1 || st.ferr === 'mao') {
      gesto.current = { tipo: 'pan', sx, sy, vx: st.vx, vy: st.vy }
      return
    }
    switch (st.ferr) {
      case 'sel':
        st.sel = null
        return
      case 'pincel': {
        guardar()
        const t = { id: novaId(), cor: st.cor, pts: [x, y] }
        st.tracos = [...st.tracos, t]
        gesto.current = { tipo: 'traco', id: t.id }
        return
      }
      case 'texto':
        st.editando = { id: novaId(), x, y, valor: '' }
        return
      case 'regua':
        st.regua = { x1: x, y1: y, x2: x, y2: y }
        gesto.current = { tipo: 'regua' }
        return
      case 'nevoa': {
        guardar()
        const cobrir = !e.shiftKey
        pintarNevoa(x, y, x, y, cobrir)
        gesto.current = { tipo: 'nevoa', cobrir, x, y }
        return
      }
      case 'fx': {
        guardar()
        const a = { id: novaId(), x, y, r: 0, cor: st.cor }
        st.areas = [...st.areas, a]
        gesto.current = { tipo: 'area', id: a.id }
      }
    }
  }

  function mover(e: PE<HTMLDivElement>) {
    const g = gesto.current
    if (!g) return
    const { sx, sy } = pontoTela(e.clientX, e.clientY)
    const { x, y } = telaParaMundo(sx, sy, vista())
    switch (g.tipo) {
      case 'pan':
        st.vx = g.vx + sx - g.sx
        st.vy = g.vy + sy - g.sy
        return
      case 'traco': {
        const t = st.tracos.find((k) => k.id === g.id)
        if (t) t.pts.push(Math.round(x * 10) / 10, Math.round(y * 10) / 10)
        return
      }
      case 'regua':
        if (st.regua) {
          st.regua.x2 = x
          st.regua.y2 = y
        }
        return
      case 'nevoa':
        pintarNevoa(g.x, g.y, x, y, g.cobrir)
        g.x = x
        g.y = y
        return
      case 'area': {
        const a = st.areas.find((k) => k.id === g.id)
        if (a) a.r = Math.hypot(x - a.x, y - a.y)
        return
      }
      case 'mover': {
        const dx = x - g.x
        const dy = y - g.y
        g.x = x
        g.y = y
        const t = st.tracos.find((k) => k.id === g.id)
        if (t) t.pts = t.pts.map((v, i) => v + (i % 2 ? dy : dx))
        const tx = st.textos.find((k) => k.id === g.id) ?? st.areas.find((k) => k.id === g.id)
        if (tx) {
          tx.x += dx
          tx.y += dy
        }
      }
    }
  }

  function terminar() {
    const g = gesto.current
    gesto.current = null
    if (!g) return
    if (g.tipo === 'regua') {
      const r = st.regua
      st.regua = null
      const q = r ? distanciaQuadros(r.x1, r.y1, r.x2, r.y2) : 0
      if (st.anunciar && q >= 1) anunciarEvento('medida', `mediu ${rotuloDistancia(q)}`)
    }
    // área sem arrasto (clique solto) não vale
    if (g.tipo === 'area') {
      const a = st.areas.find((k) => k.id === g.id)
      if (a && a.r < CELULA / 4) {
        st.areas = st.areas.filter((k) => k.id !== g.id)
        historico.current.pop()
      } else if (a && st.anunciar) anunciarEvento('area', `abriu uma área de efeito · ${rotuloRaio(a.r)}`)
    }
  }

  /** Clique num desenho com a ferramenta Selecionar: seleciona e começa a arrastar. */
  function pegar(e: PE, objId: string) {
    if (st.ferr !== 'sel' || e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    capturar(e)
    const { sx, sy } = pontoTela(e.clientX, e.clientY)
    const { x, y } = telaParaMundo(sx, sy, vista())
    guardar()
    st.sel = objId
    gesto.current = { tipo: 'mover', id: objId, x, y }
  }

  // ---- desenho ----
  const v = vista()
  const pos = Math.round((1 - (st.zoom - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 160)
  const outra = OUTRAS[st.aba]
  const cel = CELULA * v.escala
  const bloco = cel * 5
  const selProps = (objId: string) => (st.sel === objId ? { 'data-selecionado': '', className: 'jg-sel' } : {})
  const regua = st.regua
  const opcoesCor = st.ferr === 'pincel' || st.ferr === 'texto' || st.ferr === 'fx'
  const dicaFerr: Partial<Record<Ferr, string>> = {
    regua: 'Arraste para medir · diagonal = 1 quadro',
    nevoa: 'Arraste para cobrir · Shift + arrasto revela',
    texto: 'Clique no mapa e escreva · Enter grava',
    fx: 'Arraste do centro para abrir a área',
  }

  return (
    <div className="jg-mesa">
      <section className="jg-palco" aria-label="Mesa da cena" ref={palco}>
        <div className="jg-plano" data-testid="grade" aria-hidden="true" style={{ backgroundSize: `${bloco}px ${bloco}px, ${bloco}px ${bloco}px, ${cel}px ${cel}px, ${cel}px ${cel}px`, backgroundPosition: `${st.vx}px ${st.vy}px` }}></div>

        <div
          ref={quadro}
          className="jg-quadro"
          data-testid="quadro"
          data-ferr={st.ferr}
          onPointerDown={iniciar}
          onPointerMove={mover}
          onPointerUp={terminar}
          onPointerCancel={terminar}
          onContextMenu={(e) => e.preventDefault()}
        >
          <svg aria-label="Desenhos da mesa" role="img">
            <g transform={`translate(${v.x} ${v.y}) scale(${v.escala})`}>
              {st.areas.map((a) => (
                <g key={a.id}>
                  <circle data-area cx={a.x} cy={a.y} r={a.r} fill={a.cor} fillOpacity={0.16} stroke={a.cor} strokeWidth={2 / v.escala} strokeDasharray={`${6 / v.escala} ${4 / v.escala}`} onPointerDown={(e) => pegar(e, a.id)} {...selProps(a.id)} />
                  {a.r >= CELULA / 4 && (
                    <text data-area-rotulo x={a.x} y={a.y} fill={a.cor} fontSize={13 / v.escala} textAnchor="middle" dominantBaseline="middle" className="jg-rotulo">{rotuloRaio(a.r)}</text>
                  )}
                </g>
              ))}
              {st.tracos.map((t) => (
                <g key={t.id}>
                  <path d={caminho(t.pts)} stroke="transparent" strokeWidth={14 / v.escala} fill="none" onPointerDown={(e) => pegar(e, t.id)} />
                  <path data-traco d={caminho(t.pts)} stroke={t.cor} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" {...selProps(t.id)} />
                </g>
              ))}
              {st.textos.map((t) => (
                <text key={t.id} data-texto x={t.x} y={t.y} fill={t.cor} fontSize={18} dominantBaseline="hanging" className="jg-texto" onPointerDown={(e) => pegar(e, t.id)} {...selProps(t.id)}>{t.texto}</text>
              ))}
              {st.nevoa.map((k) => {
                const [cx, cy] = k.split(',').map(Number)
                return <rect key={k} data-nevoa x={cx * CELULA} y={cy * CELULA} width={CELULA} height={CELULA} className="jg-nevoa" />
              })}
              {regua && <line x1={regua.x1} y1={regua.y1} x2={regua.x2} y2={regua.y2} stroke="var(--brasa)" strokeWidth={2 / v.escala} strokeDasharray={`${8 / v.escala} ${5 / v.escala}`} />}
            </g>
          </svg>
          {regua && (
            <span className="jg-regua-rot mono" data-testid="regua" style={{ left: regua.x2 * v.escala + v.x + 14, top: regua.y2 * v.escala + v.y + 14 }}>
              {rotuloDistancia(distanciaQuadros(regua.x1, regua.y1, regua.x2, regua.y2))}
            </span>
          )}
          {st.editando && (
            <input
              key={st.editando.id}
              className="jg-texto-ed"
              aria-label="Texto na mesa"
              autoFocus
              value={st.editando.valor}
              style={{ left: st.editando.x * v.escala + v.x, top: st.editando.y * v.escala + v.y, color: st.cor, fontSize: 18 * v.escala }}
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) => st.editando && (st.editando.valor = e.target.value)}
              onBlur={() => st.editando && confirmarTexto(st.editando.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirmarTexto(st.editando!.id)
                else if (e.key === 'Escape') st.editando = null
              }}
            />
          )}
        </div>

        <div className="jg-ferr">
          <a href="/jogar" className="jg-ib" aria-label="Voltar ao hub" title="Voltar ao hub">
            <LuChevronLeft aria-hidden="true" />
          </a>
          <button type="button" className="jg-ib" aria-label={st.ferrAberta ? 'Recolher ferramentas' : 'Mostrar ferramentas'} aria-expanded={st.ferrAberta} onClick={() => (st.ferrAberta = !st.ferrAberta)}>
            {st.ferrAberta ? <LuChevronsLeft aria-hidden="true" /> : <LuChevronsRight aria-hidden="true" />}
          </button>
          {st.ferrAberta && (
            <div role="toolbar" aria-label="Ferramentas" aria-orientation="vertical" className="jg-barra">
              {FERRAMENTAS.map((f) => (
                <div key={f.id} className="jg-item">
                  {f.grupo && <span className="jg-grupo">{f.grupo}</span>}
                  <button type="button" className={'jg-ferr-b' + (st.ferr === f.id ? ' on' : '')} aria-label={`${f.rotulo} (${f.tecla})`} title={`${f.rotulo} (${f.tecla})`} aria-pressed={st.ferr === f.id} onClick={() => (st.ferr = f.id)}>
                    <f.Icone aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {st.ferr !== 'sel' && st.ferr !== 'mao' && (
          <div className="jg-opcoes" role="group" aria-label="Opções da ferramenta">
            {opcoesCor &&
              CORES.map((c) => (
                <button key={c.v} type="button" className={'jg-cor' + (st.cor === c.v ? ' on' : '')} style={{ background: c.v }} aria-label={`Cor ${c.nome}`} title={c.nome} aria-pressed={st.cor === c.v} onClick={() => (st.cor = c.v)} />
              ))}
            {dicaFerr[st.ferr] && <span className="jg-dica">{dicaFerr[st.ferr]}</span>}
            {(st.ferr === 'regua' || st.ferr === 'fx') && (
              <button type="button" className={'jg-ib jg-anunciar' + (st.anunciar ? ' on' : '')} aria-label="Anunciar no chat" aria-pressed={st.anunciar} title={st.anunciar ? 'Anunciando no chat' : 'Não anuncia no chat'} onClick={() => (st.anunciar = !st.anunciar)}>
                <LuMegaphone aria-hidden="true" />
              </button>
            )}
            {st.ferr === 'pincel' && (
              <button type="button" className="jg-ib" aria-label="Limpar desenhos" title="Limpar desenhos" onClick={() => limpar('tracos')}>
                <LuTrash2 aria-hidden="true" />
              </button>
            )}
            {st.ferr === 'fx' && (
              <button type="button" className="jg-ib" aria-label="Limpar efeitos" title="Limpar efeitos" onClick={() => limpar('areas')}>
                <LuTrash2 aria-hidden="true" />
              </button>
            )}
            {st.ferr === 'nevoa' && (
              <button type="button" className="jg-ib" aria-label="Remover névoa" title="Remover névoa" onClick={() => limpar('nevoa')}>
                <LuTrash2 aria-hidden="true" />
              </button>
            )}
            <button type="button" className="jg-ib" aria-label="Desfazer" title="Desfazer (Ctrl+Z)" onClick={desfazer}>
              <LuUndo2 aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="jg-zoom" aria-label="Zoom" role="group">
          <span className="mono" data-testid="zoom">{st.zoom}</span>
          <button type="button" className="jg-ib" aria-label="Aproximar" onClick={() => aplicarZoom(st.zoom + ZOOM_PASSO)}>
            <LuPlus aria-hidden="true" />
          </button>
          <span className="jg-trilho" aria-hidden="true">
            <span className="jg-trilho-ch" style={{ height: 170 - pos }}></span>
            <span className="jg-trilho-b" style={{ top: pos }}></span>
          </span>
          <button type="button" className="jg-ib" aria-label="Afastar" onClick={() => aplicarZoom(st.zoom - ZOOM_PASSO)}>
            <LuMinus aria-hidden="true" />
          </button>
          <button
            type="button"
            className="jg-ib"
            aria-label="Centralizar visão"
            onClick={() => {
              st.zoom = 50
              st.vx = 0
              st.vy = 0
            }}
          >
            <LuLocateFixed aria-hidden="true" />
          </button>
        </div>
      </section>

      <aside className="jg-lado" aria-label="Painel lateral">
        <div role="tablist" aria-label="Painéis" className="jg-abas">
          {ABAS.map((a) => (
            <button key={a.id} type="button" role="tab" aria-selected={st.aba === a.id} aria-label={a.rotulo} title={a.rotulo} className={st.aba === a.id ? 'on' : undefined} onClick={() => (st.aba = a.id)}>
              <a.Icone aria-hidden="true" />
            </button>
          ))}
        </div>

        {!!st.ini.lista.length && (
          <section className="jg-ini" aria-label="Iniciativa">
            <div className="jg-ini-h">
              <LuSwords aria-hidden="true" />
              <b>Iniciativa</b>
              <span className="mut">Rodada {st.ini.rodada}</span>
              {mestre && (
                <span className="jg-ini-acoes">
                  <button type="button" className="jg-ib" aria-label="Próximo turno" title="Próximo turno" onClick={passarTurno}>
                    <LuSkipForward aria-hidden="true" />
                  </button>
                  <button type="button" className="jg-ib" aria-label="Encerrar combate" title="Encerrar combate" onClick={encerrarCombate}>
                    <LuX aria-hidden="true" />
                  </button>
                </span>
              )}
            </div>
            <ol>
              {st.ini.lista.map((l) => (
                <li key={l.nome} data-lugar {...(l.nome === daVez() ? { 'data-vez': '' } : {})}>
                  <span className="mono">{l.total}</span>
                  <b>{l.nome}</b>
                  {mestre && (
                    <button type="button" className="jg-ini-tirar" aria-label={`Tirar ${l.nome} da iniciativa`} title="Tirar da iniciativa" onClick={() => sairDoCombate(l.nome)}>
                      <LuX aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {st.aba === 'chat' && (
          <>
            <div className="jg-log-wrap">
              <div className="jg-log" role="log" aria-label="Chat da mesa" ref={log} onScroll={rolarLog}>
                {st.msgs.map((m, i) => {
                  if (m.evento) {
                    return (
                      <div key={m.id} className={'jg-evento ' + m.evento} data-msg data-evento={m.evento}>
                        {m.evento === 'medida' ? <LuRuler aria-hidden="true" /> : m.evento === 'area' ? <LuSparkles aria-hidden="true" /> : <LuSwords aria-hidden="true" />}
                        <span>
                          {m.evento !== 'turno' && <b>{m.quem} </b>}
                          {m.texto}
                        </span>
                        {!!m.em && <time dateTime={new Date(m.em).toISOString()}>{horaDe(m.em)}</time>}
                      </div>
                    )
                  }
                  const cont = !st.msgs[i - 1]?.evento && agruparCom(st.msgs[i - 1], m)
                  return (
                    <div key={m.id} className={'jg-msg' + (cont ? ' cont' : '')} data-msg {...(cont ? { 'data-cont': '' } : {})} {...(m.critico && visivel(m) ? { 'data-critico': m.critico } : {})} {...(mencionaQuem(m.texto, st.como) ? { 'data-mencao': '' } : {})}>
                      {cont ? <span className="jg-av-vazio" aria-hidden="true"></span> : <span className="jg-av" style={{ background: m.cor }} aria-hidden="true">{siglaDe(m.quem)}</span>}
                      <div className="jg-msg-c">
                        {!cont && (
                          <div className="jg-msg-h">
                            <b>{m.quem}{m.para ? ` → ${m.para}` : ''}</b>
                            {!!m.em && <time dateTime={new Date(m.em).toISOString()}>{horaDe(m.em)}</time>}
                            {m.oculta && <span className="tag dim">Só o Mestre</span>}
                          </div>
                        )}
                        {(m.texto || m.dados) && (
                          <div className="jg-msg-l">
                            {m.texto && <span className="jg-tx">{comMencoes(m.texto)}</span>}
                            {m.dados && !visivel(m) && <span className="jg-tx mut">rolou em segredo para o Mestre</span>}
                            {m.dados && visivel(m) && (
                              <span className="jg-bolha">
                                {m.rotulo ? <><b>{m.rotulo}</b> · {m.expr}</> : <>rolando {m.expr}</>}
                              </span>
                            )}
                            {m.modo && visivel(m) && <span className="tag dim">{m.modo}</span>}
                          </div>
                        )}
                        {m.dados && visivel(m) && (
                          <>
                            <div className="jg-bolha jg-dados mono">
                              (
                              {m.dados.map((d, i) => (
                                <span key={i} className="jg-dado-l">
                                  {!d.descartado && (i > 0 || d.sinal < 0) && <span className="mut">{d.sinal < 0 ? '−' : '+'}</span>}
                                  {d.descartado ? (
                                    <span className="jg-dado desc" data-dado data-descartado title="Descartado">{d.v}</span>
                                  ) : (
                                    <span className={'jg-dado ' + estadoDoDado(d.v, d.faces)} data-dado>{d.v}</span>
                                  )}
                                </span>
                              ))}
                              {!!m.mod && <span className="mut">{m.mod > 0 ? `+ ${m.mod}` : `− ${Math.abs(m.mod)}`}</span>})
                            </div>
                            <div className="jg-total-l">
                              <span className="mut">=</span>
                              <b className="jg-bolha jg-total" data-total>{m.total}</b>
                              {m.critico === 'sucesso' && <span className="jg-crit ok">Crítico!</span>}
                              {m.critico === 'falha' && <span className="jg-crit falha">Falha crítica</span>}
                            </div>
                          </>
                        )}
                        {m.depois && <span className="jg-tx">{m.depois}</span>}
                      </div>
                    </div>
                  )
                })}
                {!st.msgs.length && (
                  <div className="jg-dicas">
                    <b>Dicas de chat</b>
                    <p>Escreva estes comandos na caixa abaixo e aperte Enter.</p>
                    <ul>
                      <li>Rolar dados<br /><b>/r</b> 1d20+5 · <b>/gr</b> 2d6 (só o Mestre vê)</li>
                      <li>Sussurrar a alguém<br /><b>/w</b> nome mensagem · <b>/w mestre</b> mensagem</li>
                    </ul>
                  </div>
                )}
              </div>
              {st.lendoAntigas && (
                <button type="button" className="jg-ir-fim" aria-label="Ir para as mensagens recentes" onClick={irParaFim}>
                  <LuArrowDown aria-hidden="true" /> Mensagens recentes
                </button>
              )}
            </div>
            <div className="jg-envio">
              {st.erro && <p className="jg-erro" role="alert">{st.erro}</p>}
              {sug && (
                <div role="listbox" aria-label="Sugestões de menção" className="jg-sugestoes">
                  {sug.nomes.map((n, i) => (
                    <div
                      key={n}
                      role="option"
                      aria-selected={i === sugIdx}
                      className={i === sugIdx ? 'on' : undefined}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        escolherMencao(n)
                      }}
                      onMouseEnter={() => (st.mencaoIdx = i)}
                    >
                      {n === MENCAO_TODOS ? <><b>@todos</b> <span className="mut">toda a mesa</span></> : n}
                    </div>
                  ))}
                </div>
              )}
              <textarea
                ref={caixaChat}
                aria-label="Mensagem"
                rows={2}
                placeholder="Mensagem, @nome ou /r 1d20+5"
                value={st.texto}
                onChange={(e) => {
                  st.texto = e.target.value
                  st.cursor = e.target.selectionStart ?? e.target.value.length
                  st.semSugestao = false
                  st.mencaoIdx = 0
                }}
                onSelect={(e) => (st.cursor = e.currentTarget.selectionStart ?? st.texto.length)}
                onBlur={() => (st.semSugestao = true)}
                onFocus={() => (st.semSugestao = false)}
                onKeyDown={teclarChat}
              />
              <div className="jg-envio-l">
                <label>
                  <span className="mut">Como:</span>
                  <select value={st.como} onChange={(e) => (st.como = e.target.value)}>
                    {FALANTES.map((f) => (
                      <option key={f.nome}>{f.nome}</option>
                    ))}
                  </select>
                </label>
                <button type="button" className="btn btn-p jg-enviar" onClick={enviar}>
                  <LuSend aria-hidden="true" /> Enviar
                </button>
              </div>
            </div>
          </>
        )}

        {st.aba === 'diario' && (
          <div className="jg-painel">
            <span className="eb">Combatentes</span>
            {!grupo.length && <p className="mut">Nenhum combatente pronto. As fichas fechadas no Recrutamento aparecem aqui para rolar direto no chat.</p>}
            {!!grupo.length && (
              <button type="button" className="jg-rolar jg-rolar-grupo" onClick={rolarIniciativaGrupo}>
                <LuSwords aria-hidden="true" /> Rolar iniciativa do grupo
              </button>
            )}
            {!!grupo.length && (
              <div role="radiogroup" aria-label="Modo da próxima rolagem" className="jg-modos">
                {MODOS.map((md) => (
                  <button key={md.id} type="button" role="radio" aria-checked={st.modoFicha === md.id} className={st.modoFicha === md.id ? 'on' : undefined} onClick={() => (st.modoFicha = md.id)}>
                    {md.rotulo}
                  </button>
                ))}
              </div>
            )}
            {grupo.map((p) => {
              const aberto = st.aberto === p.id
              const d = aberto ? derivar(p) : null
              return (
                <div key={p.id} className="jg-ficha">
                  <button type="button" className="jg-ficha-t" aria-expanded={aberto} onClick={() => (st.aberto = aberto ? null : p.id)}>
                    <span className="jg-av" style={{ background: cor(p.nome) }} aria-hidden="true">{siglaDe(p.nome)}</span>
                    <span>
                      <b>{p.nome}</b>
                      <small className="mut">{p.classe ? CLASSE[p.classe].nome : 'Sem classe'} · Nv {p.nivel}</small>
                    </span>
                  </button>
                  {d && (
                    <div className="jg-ficha-c">
                      <div className="jg-rolagens">
                        <button type="button" className="jg-rolar" aria-label={`Rolar Iniciativa (${sinal(d.iniciativa)})`} onClick={() => rolarDaFicha(p, 'Iniciativa', montarExpressao(1, 20, d.iniciativa), true, true)}>
                          Iniciativa <b>{sinal(d.iniciativa)}</b>
                        </button>
                      </div>
                      <span className="jg-sub">Testes de resistência</span>
                      <div className="jg-rolagens">
                        {ATRS.map((a) => (
                          <button key={a} type="button" className={'jg-rolar' + (d.tr[a].prof ? ' prof' : '')} aria-label={`Rolar resistência de ${a} (${sinal(d.tr[a].valor)})`} onClick={() => rolarDaFicha(p, `Resistência de ${a}`, montarExpressao(1, 20, d.tr[a].valor))}>
                            {a} <b>{sinal(d.tr[a].valor)}</b>
                          </button>
                        ))}
                      </div>
                      <span className="jg-sub">Perícias</span>
                      <div className="jg-rolagens">
                        {d.pericias.map((pe) => (
                          <button key={pe.id} type="button" className={'jg-rolar' + (pe.prof ? ' prof' : '')} aria-label={`Rolar ${pe.nome} (${sinal(pe.valor)})`} onClick={() => rolarDaFicha(p, pe.nome, montarExpressao(1, 20, pe.valor))}>
                            {pe.nome} <b>{sinal(pe.valor)}</b>
                          </button>
                        ))}
                      </div>
                      {!!d.ataques.length && <span className="jg-sub">Ataques</span>}
                      {d.ataques.map((at) => {
                        const dano = montarExpressao(at.dados.n, at.dados.f, at.modDano)
                        return (
                          <div key={at.id} className="jg-ataque">
                            <span className="jg-ataque-n">{at.nome}</span>
                            {at.cd != null ? (
                              <span className="mut">CD {at.cd}{at.tr ? ` · TR ${at.tr}` : ''}</span>
                            ) : (
                              <button type="button" className="jg-rolar" aria-label={`Rolar ataque: ${at.nome} (${sinal(at.bonus)})`} onClick={() => rolarDaFicha(p, `${at.nome} · ataque`, montarExpressao(1, 20, at.bonus))}>
                                Acerto <b>{sinal(at.bonus)}</b>
                              </button>
                            )}
                            <button type="button" className="jg-rolar" aria-label={`Rolar dano: ${at.nome} (${dano})`} onClick={() => rolarDaFicha(p, `${at.nome} · dano`, dano, false)}>
                              Dano <b>{dano}</b>
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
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
