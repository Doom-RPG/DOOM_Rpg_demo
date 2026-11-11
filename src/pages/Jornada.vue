<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  ANTECEDENTES, ARMAS, ATRS, CLASSE, CLASSES, CONJUNTO_PADRAO, CUSTO_COMPRA, ESTILOS, MUNICAO, NOME_ATR, ORIGEM,
  PERICIA, PERICIAS, RACA, RACAS, RELIQUIAS, TIPOS_MUN, type Atr, type TipoMun,
} from '@/rules/dados'
import {
  ajustesRaciais, atributoCriacao, custoCompra, derivar, mod, municaoInicial, pacoteEntrada, pendencia, proficiente,
  requisitosNivel, resumoPericias, rolagemBalanceada, selar, sinal, type EscolhaCristal, type Ivh,
} from '@/rules/motor'
import { store, avisar, salvarCombatente } from '@/store'
import { aplicarClasse, aplicarRaca, passosDe } from '@/lib/jornada'
import { useIsMobile } from '@/lib/viewport'
import HudCombatente from '@/components/HudCombatente.vue'
import Termo from '@/components/Termo.vue'

const router = useRouter()
const isMobile = useIsMobile()
if (!store.rascunho) router.replace('/recrutamento')
const p = computed(() => store.rascunho!)
const fluxo = computed(() => passosDe(p.value))
const passos = computed(() => fluxo.value.passos)
const idx = ref(Math.min(Math.max(0, (store.rascunho?.passo ?? 1) - 1), passos.value.length - 1))
const atual = computed(() => passos.value[Math.min(idx.value, passos.value.length - 1)])
const d = computed(() => derivar(p.value))
const hudAberto = ref(false)
const registrado = ref(false)
const salvoEm = ref(new Date().toTimeString().slice(0, 5))

watch(p, () => {
  if (!store.rascunho) return
  salvoEm.value = new Date().toTimeString().slice(0, 5)
}, { deep: true })
watch(idx, (v) => {
  if (store.rascunho) store.rascunho.passo = v + 1
  window.scrollTo({ top: 0 })
})

const depoisDoTreino = computed(() => passos.value.findIndex((s) => s.id === 'treino') <= idx.value || p.value.nivel === 1)
const nivelHud = computed(() => (depoisDoTreino.value ? p.value.nivel : 1))
const notaHud = computed(() => (p.value.nivel > 1 && !depoisDoTreino.value ? `NÍVEL 1 · SOBE A ${p.value.nivel} NO TREINO` : `NÍVEL ${nivelHud.value}`))

const falta = computed(() => {
  const id = atual.value.id
  if (id === 'juramento') return p.value.nome.trim() ? null : 'até os condenados têm nome'
  if (id === 'arsenal' || id === 'protocolos') return null
  return pendencia(p.value, id)
})
const TITULOS: Record<string, [string, string]> = {
  raca: ['Escolha sua raça', 'Ela decide sua origem e a honra inicial.'],
  origem: ['De onde você vem', 'A origem vem da raça. Responda três perguntas: elas vão para a História da ficha.'],
  classe: ['Escolha sua classe', 'O que você faz na linha de frente.'],
  atributos: ['Distribua seus atributos', 'Toque num valor e depois no atributo. Toque num atributo preenchido para devolver o valor.'],
  antecedente: ['Escolha um antecedente', 'Quem você era antes da guerra. Cada um dá duas perícias.'],
  pericias: ['Marque suas perícias', 'Nenhuma perícia em dobro: as repetidas viram trocas livres.'],
  treino: ['Treino na Base Tycho', 'Um nível por vez, do 2º ao nível do grupo.'],
  arsenal: ['Confira o arsenal', 'Kit da classe, armadura, munição e as armas liberadas pelo seu nível.'],
  protocolos: ['Carregue os protocolos', 'Quantidades da tabela da classe. Anote os nomes escolhidos.'],
  juramento: ['Juramento', 'Revise a ficha inteira e sele o combatente.'],
}

function avancar() {
  if (falta.value) return
  if (idx.value < passos.value.length - 1) idx.value++
}
function recuar() {
  if (idx.value === 0) return router.push('/recrutamento')
  idx.value--
}
function irPara(i: number) {
  if (i <= idx.value) idx.value = i
}
function verRaca(id: string) {
  store.vindoDaJornada = true
  router.push('/recrutamento/racas/' + id)
}

// ── passo 1 · raça
const raca = computed(() => (p.value.raca ? RACA[p.value.raca] : null))
const chipsRaca = (r: (typeof RACAS)[number]) => ATRS.filter((a) => r.ajustes[a]).map((a) => `${a} ${r.ajustes[a]! > 0 ? '+' : '−'}${Math.abs(r.ajustes[a]!)}`)
function alternarVersatil() {
  const o = p.value.racaOpcoes
  o.versatil = o.versatil ? null : ['DES', 'CON']
}
function setVersatil(i: 0 | 1, a: Atr) {
  const v = [...p.value.racaOpcoes.versatil!] as [Atr, Atr]
  v[i] = a
  if (v[0] !== v[1]) p.value.racaOpcoes.versatil = v
}

// ── passo 4 · atributos
const picked = ref<number | null>(null)
const valores = computed(() => (p.value.metodo === 'rolagem_balanceada' ? p.value.valoresRolados ?? [] : CONJUNTO_PADRAO))
const usados = computed(() => {
  const cont: Record<number, number> = {}
  for (const a of ATRS) {
    const v = p.value.atributosBase[a]
    if (v != null) cont[v] = (cont[v] ?? 0) + 1
  }
  return valores.value.map((v) => (cont[v] > 0 ? (cont[v]--, true) : false))
})
function pegar(i: number) {
  if (!usados.value[i]) picked.value = picked.value === i ? null : i
}
function atribuir(a: Atr) {
  const base = p.value.atributosBase
  if (picked.value != null) {
    base[a] = valores.value[picked.value]
    picked.value = null
  } else if (base[a] != null) {
    const v = base[a]
    base[a] = null
    picked.value = valores.value.findIndex((x, i) => x === v && !usados.value[i])
  }
}
const adj = computed(() => ajustesRaciais(p.value))
function calc(a: Atr) {
  const b = p.value.atributosBase[a]
  const j = adj.value[a] ?? 0
  if (b == null) return picked.value != null ? `colocar ${valores.value[picked.value]} aqui` : 'vazio'
  const f = atributoCriacao(p.value, a)!
  if (j === 0) return `${b} · sem ajuste`
  return `${f} = ${b} ${j > 0 ? '+' : '−'} ${Math.abs(j)} (raça)` + (b + j > 17 ? ' · limite 17' : '')
}
const corCalc = (a: Atr) => (p.value.atributosBase[a] == null ? '#A89D92' : (adj.value[a] ?? 0) > 0 ? '#7FD6FF' : (adj.value[a] ?? 0) < 0 ? '#FF6A5C' : '#A89D92')
function sugerir() {
  const ord = [...valores.value].sort((x, y) => y - x)
  const s = CLASSE[p.value.classe!]?.sugestao ?? ATRS
  s.forEach((a, i) => (p.value.atributosBase[a] = ord[i] ?? null))
  picked.value = null
}
function limpar() {
  for (const a of ATRS) p.value.atributosBase[a] = p.value.metodo === 'compra27' ? 8 : null
  picked.value = null
}
function rolarAtributos() {
  const r = rolagemBalanceada()
  p.value.rolagens = r.conjuntos.flatMap((c) => c.rolagens)
  p.value.valoresRolados = r.valores
  for (const a of ATRS) p.value.atributosBase[a] = null
  logRolagem.value = r.conjuntos.map((c, i) => `Conjunto ${i + 1}: ${c.valores.join(', ')} · mods ${sinal(c.soma)} · ${c.valido ? 'válido' : 'inválido'}`)
  if (r.usouPadrao) logRolagem.value.push('Três conjuntos inválidos: vale o conjunto padrão.')
}
const logRolagem = ref<string[]>([])
const pontos = computed(() => 27 - custoCompra(p.value.atributosBase))
function compra(a: Atr, delta: number) {
  const v = (p.value.atributosBase[a] ?? 8) + delta
  if (v < 8 || v > 15) return
  const novo = { ...p.value.atributosBase, [a]: v }
  if (custoCompra(novo) <= 27) p.value.atributosBase[a] = v
}
watch(() => atual.value.id, (id) => {
  if (id === 'atributos' && p.value.metodo === 'compra27' && ATRS.some((a) => p.value.atributosBase[a] == null)) limpar()
}, { immediate: true })
const METODO = { padrao: 'CONJUNTO PADRÃO', compra27: 'COMPRA DE 27 PONTOS', rolagem_balanceada: 'ROLAGEM BALANCEADA' }

// ── passo 6 · perícias
const rp = computed(() => resumoPericias(p.value))
const classe = computed(() => (p.value.classe ? CLASSE[p.value.classe] : null))
const fixas = computed(() => new Set([...rp.value.raca.filter((s) => !p.value.pericias.raca.includes(s)), ...rp.value.antecedente]))
function alternar(lista: string[], id: string, max: number) {
  const i = lista.indexOf(id)
  if (i >= 0) lista.splice(i, 1)
  else if (lista.length < max) lista.push(id)
  else if (max === 1) lista.splice(0, 1, id)
}
const livres = computed(() => PERICIAS.filter((s) => !rp.value.raca.includes(s.id) && !rp.value.antecedente.includes(s.id) && !p.value.pericias.classe.includes(s.id)))

// ── passo 7 · treino
const niveis = computed(() => (p.value.classe ? Array.from({ length: p.value.nivel - 1 }, (_, i) => requisitosNivel(p.value, i + 2, false)) : []))
const pacote = computed(() => pacoteEntrada(p.value.nivel))
const ivhDe = (n: number) => p.value.ivh.find((i) => i.nivel === n)
function setIvh(n: number, modo: string) {
  p.value.ivh = p.value.ivh.filter((i) => i.nivel !== n)
  const novo: Ivh | null = modo === 'mais2' ? { nivel: n, tipo: 'atributo', valores: { [classe.value!.principal[0]]: 2 } } : modo === 'mais1' ? { nivel: n, tipo: 'atributo', valores: { [classe.value!.principal[0]]: 1, CON: 1 } } : modo === 'talento' ? { nivel: n, tipo: 'talento', talento: '' } : null
  if (novo) p.value.ivh.push(novo)
}
const modoIvh = (n: number) => {
  const i = ivhDe(n)
  if (!i) return ''
  if (i.tipo === 'talento') return 'talento'
  return Object.keys(i.valores ?? {}).length === 1 ? 'mais2' : 'mais1'
}
function setIvhAtr(n: number, pos: number, a: Atr) {
  const i = ivhDe(n)!
  const chaves = Object.keys(i.valores ?? {}) as Atr[]
  chaves[pos] = a
  if (chaves.length === 2 && chaves[0] === chaves[1]) return
  i.valores = Object.fromEntries(chaves.map((k) => [k, chaves.length === 1 ? 2 : 1]))
}
const OPC_CRISTAL: { v: EscolhaCristal; t: string }[] = [
  { v: 'pv', t: '+5 PV máximos' },
  { v: 'pep', t: '+5 PEP máximo' },
  ...TIPOS_MUN.filter((t) => t !== 'argent').map((t) => ({ v: `bandoleira:${t}` as EscolhaCristal, t: `Bandoleira · ${MUNICAO[t].nome}` })),
]
function setCristal(i: number, v: string) {
  const lista = [...p.value.cristais]
  if (v) lista[i] = { nivel: 1, escolha: v as EscolhaCristal }
  else lista.splice(i, 1)
  p.value.cristais = lista.filter(Boolean)
}

// ── passo 8 · arsenal
const NIVEL_ARMA = ['Inicial', 'Médio', 'Alto']
const extrasPossiveis = computed(() => {
  const teto = NIVEL_ARMA.indexOf(pacote.value.armas)
  const kit = new Set([...(classe.value?.kit ?? []), 'pistola_uac'])
  return Object.values(ARMAS).filter((a) => a.cat !== 'racial' && a.cat !== 'reliquia' && !kit.has(a.id) && NIVEL_ARMA.indexOf(a.nivel) <= teto && NIVEL_ARMA.indexOf(a.nivel) >= 0)
})
const mun = computed(() => municaoInicial(p.value))

// ── passo 10 · juramento
function gravar() {
  if (falta.value) return
  const pronto = selar(p.value)
  pronto.nome = pronto.nome.trim()
  pronto.passo = passos.value.length
  salvarCombatente(pronto)
  registrado.value = true
  avisar('Combatente registrado. O Inferno foi avisado.')
  setTimeout(() => {
    // o rascunho só sai depois da troca de tela: a Jornada ainda o lê enquanto está montada
    router.push('/combatentes/' + pronto.id).then(() => (store.rascunho = null))
  }, 1700)
}
const imprimir = () => window.print()
</script>

<template>
  <div v-if="store.rascunho" class="pa pg" style="min-height: 100vh">
    <div class="atmo"></div>

    <header class="nav no-print" style="height: 64px; position: sticky; top: 0; z-index: 30">
      <a class="brand" href="/" aria-label="Portal Argent, voltar ao Terminal">
        <svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 2 31 10v14L17 32 3 24V10Z" fill="none" stroke="#8B0F0C" stroke-width="2" /><path d="M17 8 25 13v8l-8 5-8-5v-8Z" fill="none" stroke="#E8DCC8" stroke-width="1.6" /><path d="M17 11v12M13 15l4 4 4-4" fill="none" stroke="#C9962A" stroke-width="2" /></svg>
      </a>
      <span class="hc" style="letter-spacing: .12em" :style="{ fontSize: isMobile ? '16px' : '20px' }">Comece a sua Jornada</span>
      <span v-if="!isMobile" class="crumbs" style="margin-left: 8px">RECRUTAMENTO › JORNADA › <b>{{ idx + 1 }}-{{ atual.nome.toUpperCase() }}</b></span>
      <span style="flex: 1"></span>
      <span v-if="!isMobile" class="mono mut" style="font-size: 14px">RASCUNHO SALVO · {{ salvoEm }}</span>
      <a class="btn btn-g btn-sm" href="/recrutamento">Sair</a>
    </header>

    <main class="wrap z" style="padding-top: 22px; display: flex; flex-direction: column; gap: 22px" :style="{ paddingBottom: isMobile ? '96px' : '36px' }">
      <div class="no-print" style="display: flex; flex-direction: column; gap: 8px">
        <div class="ammo" :style="{ '--n': passos.length }" role="list" aria-label="Progresso da Jornada">
          <div v-for="(s, i) in passos" :key="s.id" class="sg" :class="{ ok: i < idx, cur: i === idx }" role="listitem" :aria-current="i === idx ? 'step' : undefined" :style="{ cursor: i < idx ? 'pointer' : 'default' }" @click="irPara(i)">
            <div class="sh"></div>
            <span class="lb"><b>{{ i + 1 }}</b><template v-if="!isMobile || i === idx">{{ isMobile ? s.curto : s.nome }}</template></span>
          </div>
        </div>
        <span class="mut" style="font-size: 14px">{{ fluxo.nota }}</span>
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 26px; align-items: flex-start">
        <section style="flex: 999 1 620px; min-width: 0; display: flex; flex-direction: column; gap: 20px" aria-label="Decisão do passo">
          <div style="display: flex; flex-direction: column; gap: 8px">
            <span class="eb">Passo {{ idx + 1 }} de {{ passos.length }} · {{ atual.nome }}</span>
            <h1 class="hc" style="font-size: clamp(30px, 5vw, 46px)">{{ TITULOS[atual.id][0] }}</h1>
            <p style="font-size: 18px; color: #D9CDB8">{{ TITULOS[atual.id][1] }}</p>
          </div>

          <!-- 1 · RAÇA -->
          <template v-if="atual.id === 'raca'">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(190px, 100%), 1fr)); gap: 18px; padding: 8px">
              <div v-for="r in RACAS" :key="r.id" :class="p.raca === r.id ? 'mira m-brasa m-out' : ''">
                <button class="pn sel-card" :class="p.raca === r.id ? 'e-brasa w2' : 'heat'" :aria-pressed="p.raca === r.id" style="height: 330px; display: flex; flex-direction: column" @click="aplicarRaca(p, r.id)">
                  <span style="position: relative; height: 170px; overflow: hidden; display: block; flex: none"><img class="img" :src="r.img" alt="" :style="{ objectPosition: r.imgPos }" loading="lazy" /></span>
                  <span style="padding: 14px; display: flex; flex-direction: column; gap: 6px">
                    <b class="hc" :class="{ glitch: p.raca === r.id }" style="font-size: 22px">{{ r.curto }}</b>
                    <span class="mut" style="font-size: 15px">{{ r.epiteto.split(' · ').slice(1).join(' · ') }}</span>
                    <span style="display: flex; flex-wrap: wrap; gap: 4px"><span v-for="c in chipsRaca(r)" :key="c" class="chip" :class="c.includes('−') ? 'neg' : r.acento.chip">{{ c }}</span></span>
                  </span>
                </button>
              </div>
            </div>
            <div v-if="raca" class="pn poco" style="padding: 18px 20px; display: flex; flex-direction: column; gap: 14px">
              <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; align-items: center">
                <span style="font-size: 17px"><b>{{ raca.nome }}.</b> {{ raca.frase }} Origem: <b>{{ ORIGEM[raca.origem].nome }}</b> · honra inicial {{ sinal(raca.honra) }}.</span>
                <button class="btn btn-s btn-sm" @click="verRaca(raca.id)">Ver dossiê completo</button>
              </div>
              <template v-if="p.raca === 'humano'">
                <div class="hr"></div>
                <button class="sw" :class="{ on: p.racaOpcoes.versatil }" :aria-pressed="!!p.racaOpcoes.versatil" @click="alternarVersatil"><i></i>Variante Versátil</button>
                <div v-if="p.racaOpcoes.versatil" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr)); gap: 12px">
                  <div v-for="k in [0, 1] as const" :key="k" class="fld"><label :for="'vs' + k">+1 em</label>
                    <select :id="'vs' + k" class="inp" :value="p.racaOpcoes.versatil[k]" @change="setVersatil(k, ($event.target as HTMLSelectElement).value as Atr)"><option v-for="a in ATRS" :key="a" :value="a">{{ NOME_ATR[a] }}</option></select>
                  </div>
                  <div class="fld"><label for="vst">Talento</label><input id="vst" v-model="p.racaOpcoes.talento" class="inp" placeholder="Nome do talento" /></div>
                </div>
                <span class="mut" style="font-size: 15px">Sem a variante: INT +2 e SAB +1. O FOR −1 permanece nos dois casos.</span>
              </template>
              <template v-if="p.raca === 'demonio'">
                <div class="hr"></div><span class="eb">Linhagem</span>
                <div style="display: flex; flex-wrap: wrap; gap: 10px">
                  <button class="btn btn-s" :style="p.racaOpcoes.linhagem === 'imp' ? 'color: var(--brasa)' : ''" :aria-pressed="p.racaOpcoes.linhagem === 'imp'" @click="p.racaOpcoes.linhagem = 'imp'">Imp · DES +2</button>
                  <button class="btn btn-s" :style="p.racaOpcoes.linhagem === 'cavaleiro' ? 'color: var(--brasa)' : ''" :aria-pressed="p.racaOpcoes.linhagem === 'cavaleiro'" @click="p.racaOpcoes.linhagem = 'cavaleiro'">Cavaleiro Infernal · FOR +2</button>
                </div>
                <span class="mut" style="font-size: 15px">Imp: Bola de Fogo Infernal, escalada e Acrobacia. Cavaleiro: Salto Esmagador, Pele Couraçada e Atletismo.</span>
              </template>
              <template v-if="p.raca === 'ciborgue'">
                <div class="hr"></div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 12px">
                  <div class="fld"><label for="cb1">Base orgânica</label><select id="cb1" v-model="p.racaOpcoes.baseCiborgue" class="inp"><option :value="null" disabled>Escolha</option><option value="humana">Humana · Armas UAC Táticas</option><option value="sentinela">Sentinela · Relíquias Argent</option></select></div>
                  <div class="fld"><label for="cb2">+1 em</label><select id="cb2" v-model="p.racaOpcoes.atributoCiborgue" class="inp"><option :value="null" disabled>Escolha</option><option value="FOR">Força</option><option value="INT">Inteligência</option></select></div>
                  <div class="fld"><label for="cb3">Reservatório Interno</label><select id="cb3" v-model="p.racaOpcoes.reservatorio" class="inp"><option :value="null" disabled>Escolha</option><option v-for="t in TIPOS_MUN.filter((x) => x !== 'argent')" :key="t" :value="t">{{ MUNICAO[t].nome }}</option></select></div>
                </div>
              </template>
              <template v-if="p.raca === 'sentinela'">
                <div class="hr"></div><span class="eb c-ouro">Relíquia Ancestral · Despertar I</span>
                <div style="display: flex; flex-wrap: wrap; gap: 10px">
                  <button v-for="id in RELIQUIAS" :key="id" class="btn btn-s" :style="p.racaOpcoes.reliquia === id ? 'color: var(--brasa)' : ''" :aria-pressed="p.racaOpcoes.reliquia === id" @click="p.racaOpcoes.reliquia = id">{{ ARMAS[id].nome }} · {{ ARMAS[id].dano }}</button>
                </div>
              </template>
            </div>
          </template>

          <!-- 2 · ORIGEM -->
          <template v-else-if="atual.id === 'origem' && raca">
            <div class="pn" style="--cut: 20px; min-height: 260px; display: flex; flex-direction: column; justify-content: flex-end">
              <img class="img" :src="ORIGEM[raca.origem].img" :alt="ORIGEM[raca.origem].nome" style="position: absolute; inset: 0" />
              <div class="fade-l"></div>
              <div style="position: relative; padding: 24px; display: flex; flex-direction: column; gap: 8px; max-width: 620px">
                <span class="eb">Origem automática · {{ raca.nome }}</span>
                <h2 class="dsp" style="font-size: clamp(36px, 6vw, 56px)">{{ ORIGEM[raca.origem].nome }}</h2>
                <p class="lore" style="font-size: 16px; color: #E6DAC6">{{ ORIGEM[raca.origem].texto[0] }}</p>
              </div>
            </div>
            <p class="lore" style="font-size: 16px; font-style: italic; color: #D9CDB8">{{ ORIGEM[raca.origem].perguntas }}</p>
            <div class="fld"><label for="h1">Onde estava quando o Inferno chegou</label><textarea id="h1" v-model="p.historia.onde" class="inp" maxlength="240"></textarea></div>
            <div class="fld"><label for="h2">Quem perdeu</label><textarea id="h2" v-model="p.historia.perdeu" class="inp" maxlength="240"></textarea></div>
            <div class="fld"><label for="h3">O que jurou</label><textarea id="h3" v-model="p.historia.jurou" class="inp" maxlength="240"></textarea></div>
            <span class="mut" style="font-size: 15px">Sem efeito mecânico. Pode deixar em branco e voltar depois.</span>
          </template>

          <!-- 3 · CLASSE -->
          <template v-else-if="atual.id === 'classe'">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 12px">
              <button v-for="c in CLASSES" :key="c.id" class="pn metal sel-card" :class="p.classe === c.id ? 'e-brasa w2' : 'heat'" :aria-pressed="p.classe === c.id" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; min-height: 132px" @click="aplicarClasse(p, c.id)">
                <span style="display: flex; align-items: center; gap: 10px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" :stroke="p.classe === c.id ? '#E25822' : 'currentColor'" stroke-width="2" aria-hidden="true" style="flex: none"><path :d="c.icone" /></svg><b class="hc" style="font-size: 19px">{{ c.nome }}</b></span>
                <span class="mut" style="font-size: 15px">{{ c.frase }}</span>
                <span style="display: flex; flex-wrap: wrap; gap: 4px"><span class="chip">d{{ c.dv }}</span><span class="chip">{{ c.principal.join('/') }}</span><span v-if="c.conj && !c.conj.subclasse" class="chip urdak">conjura</span></span>
              </button>
            </div>
            <div v-if="classe" class="pn poco" style="padding: 18px 20px; display: flex; flex-direction: column; gap: 12px">
              <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; align-items: center"><b class="hc" style="font-size: 20px">{{ classe.nome }}</b><a class="btn btn-s btn-sm" :href="'/recrutamento/classes/' + classe.id">Ver dossiê completo</a></div>
              <p style="font-size: 16px"><b class="c-brasa">Gancho DOOM · {{ classe.gancho.nome }}.</b> {{ classe.gancho.texto }}</p>
              <p v-for="n in [1, 2, 3]" :key="n" style="font-size: 16px; display: flex; gap: 10px"><span class="mono c-ouro" style="flex: none">NV {{ n }}</span>{{ classe.niveis[n] }}</p>
              <template v-if="classe.subclasses.nivel === 1">
                <div class="fld"><label for="sub1">{{ classe.subclasses.rotulo }}</label><select id="sub1" v-model="p.subclasse" class="inp"><option :value="null" disabled>Escolha</option><option v-for="s in classe.subclasses.opcoes" :key="s" :value="s">{{ s }}</option></select></div>
              </template>
              <template v-if="classe.estilo === 1">
                <div class="fld"><label for="est1">Estilo de Combate</label><select id="est1" v-model="p.estilo" class="inp"><option :value="null" disabled>Escolha</option><option v-for="(e, k) in ESTILOS" :key="k" :value="k">{{ e.nome }} · {{ e.texto }}</option></select></div>
              </template>
            </div>
          </template>

          <!-- 4 · ATRIBUTOS -->
          <template v-else-if="atual.id === 'atributos'">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px">
              <span class="chip ouro"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 11h12v10H6Z" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>MÉTODO DA MESA · {{ METODO[p.metodo] }}</span>
              <span class="mut" style="font-size: 15px">definido pelo Mestre</span>
              <span style="flex: 1"></span>
              <button v-if="p.metodo !== 'compra27' && valores.length && classe" class="btn btn-g btn-sm" @click="sugerir">Sugestão da classe</button>
              <button class="btn btn-g btn-sm" @click="limpar">Limpar</button>
            </div>

            <template v-if="p.metodo === 'compra27'">
              <div class="pn poco" style="padding: 18px 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 18px">
                <span class="eb">Pontos restantes</span><span class="mono" style="font-size: 34px; font-weight: 700" :class="pontos === 0 ? 'c-praetor' : ''">{{ pontos }}/27</span>
                <span class="mut" style="font-size: 15px">Todos começam em 8. 14 custa 7 e 15 custa 9.</span>
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 12px">
                <div v-for="a in ATRS" :key="a" class="slot fill" style="cursor: default">
                  <span style="display: flex; justify-content: space-between; align-items: center; width: 100%"><b class="hc" style="font-size: 20px; letter-spacing: .14em">{{ a }}</b><span class="mut" style="font-size: 15px">{{ NOME_ATR[a] }}</span></span>
                  <span class="ctr"><button :aria-label="'Menos ' + NOME_ATR[a]" @click="compra(a, -1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><span class="n" style="font-size: 26px">{{ atributoCriacao(p, a) ?? '—' }}</span><button :aria-label="'Mais ' + NOME_ATR[a]" @click="compra(a, 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span>
                  <span class="mono" style="font-size: 15px" :style="{ color: corCalc(a) }">{{ calc(a) }} · custo {{ CUSTO_COMPRA[p.atributosBase[a] ?? 8] }}</span>
                  <span class="mono mut" style="font-size: 15px">mod {{ sinal(mod(atributoCriacao(p, a) ?? 10)) }}</span>
                </div>
              </div>
            </template>

            <template v-else>
              <div v-if="p.metodo === 'rolagem_balanceada'" class="pn metal e-sangue" style="padding: 18px 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 16px">
                <button class="btn btn-p" :disabled="!!p.valoresRolados" @click="rolarAtributos">Rolar 4d6 × 6</button>
                <span class="lore" style="font-size: 16px; font-style: italic; color: #D9CDB8">Seis rolagens. Seis chances de sobreviver.</span>
                <div style="flex: 1 1 100%; display: flex; flex-direction: column; gap: 4px">
                  <span v-for="l in logRolagem" :key="l" class="mono mut" style="font-size: 14px">{{ l }}</span>
                  <span v-if="p.valoresRolados && !logRolagem.length" class="mono mut" style="font-size: 14px">Conjunto registrado: {{ p.valoresRolados.join(', ') }}. A rolagem fica guardada para auditoria.</span>
                </div>
              </div>
              <div v-if="valores.length" class="pn poco" style="padding: 18px 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 18px">
                <span class="eb" style="width: 100%">Valores disponíveis</span>
                <div style="display: flex; flex-wrap: wrap; gap: 10px">
                  <button v-for="(v, i) in valores" :key="i" class="val" :class="usados[i] ? 'used' : picked === i ? 'pick' : ''" :aria-pressed="picked === i" :aria-label="'Valor ' + v" @click="pegar(i)">{{ v }}</button>
                </div>
                <p v-if="p.metodo === 'padrao'" class="lore" style="font-size: 16px; font-style: italic; color: #D9CDB8">Seis valores. Seis chances de sobreviver.</p>
              </div>
              <div v-if="valores.length" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 12px">
                <button v-for="a in ATRS" :key="a" class="slot" :class="p.atributosBase[a] != null ? 'fill' : picked != null ? 'armed' : ''" :aria-label="NOME_ATR[a]" @click="atribuir(a)">
                  <span style="display: flex; justify-content: space-between; align-items: center; width: 100%"><b class="hc" style="font-size: 20px; letter-spacing: .14em">{{ a }}</b><span class="mut" style="font-size: 15px">{{ NOME_ATR[a] }}</span></span>
                  <span class="mono" style="font-size: 46px; font-weight: 700; line-height: 1">{{ atributoCriacao(p, a) ?? '—' }}</span>
                  <span class="mono" style="font-size: 15px" :style="{ color: corCalc(a) }">{{ calc(a) }}</span>
                  <span class="mono mut" style="font-size: 15px">{{ atributoCriacao(p, a) == null ? ' ' : 'mod ' + sinal(mod(atributoCriacao(p, a)!)) }}</span>
                </button>
              </div>
            </template>
            <p v-if="raca" class="mut" style="font-size: 15px">Ajustes da raça {{ raca.curto }} ({{ ATRS.filter((a) => adj[a]).map((a) => `${a} ${adj[a]! > 0 ? '+' : '−'}${Math.abs(adj[a]!)}`).join(' · ') }}) entram na hora. Nenhum valor final passa de 17.</p>
          </template>

          <!-- 5 · ANTECEDENTE -->
          <template v-else-if="atual.id === 'antecedente'">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 10px">
              <button v-for="a in ANTECEDENTES" :key="a.id" class="pn metal sel-card" :class="p.antecedente === a.id ? 'e-brasa w2' : 'heat'" :aria-pressed="p.antecedente === a.id" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 8px" @click="p.antecedente = a.id; p.pericias.trocas = []">
                <b class="hc" style="font-size: 18px">{{ a.nome }}</b>
                <span style="display: flex; flex-wrap: wrap; gap: 4px">
                  <span v-for="s in a.pericias" :key="s" class="chip" :class="rp.raca.includes(s) || p.pericias.classe.includes(s) ? 'neg' : ''">{{ PERICIA[s].nome }}{{ rp.raca.includes(s) || p.pericias.classe.includes(s) ? ' · repetida' : '' }}</span>
                </span>
              </button>
            </div>
            <span class="mut" style="font-size: 15px">Perícia repetida não soma em dobro: vira uma troca livre no próximo passo.</span>
          </template>

          <!-- 6 · PERÍCIAS -->
          <template v-else-if="atual.id === 'pericias' && classe">
            <div v-if="p.raca === 'humano'" class="pn poco" style="padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
              <span class="eb">Habilidoso (Humano) · {{ p.pericias.raca.length }}/1</span>
              <div style="display: flex; flex-wrap: wrap; gap: 6px">
                <button v-for="s in PERICIAS.filter((x) => x.id !== 'tecnologia')" :key="s.id" class="chip" style="min-height: 40px; cursor: pointer" :class="p.pericias.raca.includes(s.id) ? 'ouro' : ''" :aria-pressed="p.pericias.raca.includes(s.id)" @click="alternar(p.pericias.raca, s.id, 1)">{{ s.nome }}</button>
              </div>
            </div>
            <div class="pn poco" style="padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
              <span class="eb">Perícias de {{ classe.nome }} · {{ p.pericias.classe.length }}/{{ classe.nPericias }}</span>
              <div style="display: flex; flex-wrap: wrap; gap: 6px">
                <button v-for="s in classe.pericias" :key="s" class="chip" style="min-height: 40px; cursor: pointer" :class="p.pericias.classe.includes(s) ? 'ouro' : ''" :aria-pressed="p.pericias.classe.includes(s)" @click="alternar(p.pericias.classe, s, classe.nPericias)">{{ PERICIA[s].nome }}<template v-if="fixas.has(s)"> · já tem</template></button>
              </div>
            </div>
            <div v-if="rp.repetidas" class="pn poco e-brasa" style="padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
              <span class="eb c-brasa">Trocas por repetição · {{ rp.trocas.length }}/{{ rp.repetidas }}</span>
              <div style="display: flex; flex-wrap: wrap; gap: 6px">
                <button v-for="s in livres" :key="s.id" class="chip" style="min-height: 40px; cursor: pointer" :class="p.pericias.trocas.includes(s.id) ? 'ouro' : ''" :aria-pressed="p.pericias.trocas.includes(s.id)" @click="alternar(p.pericias.trocas, s.id, rp.repetidas)">{{ s.nome }}</button>
              </div>
            </div>
            <div v-if="classe.especializacao?.includes(1)" class="pn poco" style="padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
              <span class="eb">Especialização · {{ p.especializacoes.length }}/2 · dobra a proficiência</span>
              <div style="display: flex; flex-wrap: wrap; gap: 6px">
                <button v-for="s in [...rp.todas]" :key="s" class="chip" style="min-height: 40px; cursor: pointer" :class="p.especializacoes.includes(s) ? 'ouro' : ''" :aria-pressed="p.especializacoes.includes(s)" @click="alternar(p.especializacoes, s, 2)">{{ PERICIA[s].nome }}</button>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 8px">
              <div v-for="s in d.pericias.filter((x) => x.prof)" :key="s.id" class="at" style="flex-direction: row; justify-content: space-between; padding: 12px 14px"><span style="font-size: 17px">{{ s.nome }}<span class="mut" style="font-size: 14px"> · {{ s.atr }}{{ s.esp ? ' · esp.' : '' }}</span></span><span class="mono c-ouro" style="font-size: 18px">{{ sinal(s.valor) }}</span></div>
            </div>
          </template>

          <!-- 7 · TREINO -->
          <template v-else-if="atual.id === 'treino' && classe">
            <div v-for="n in niveis" :key="n.nivel" class="pn metal" style="padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
              <div style="display: flex; align-items: center; gap: 12px"><i style="width: 18px; height: 18px; transform: rotate(45deg); background: #3A2A0C; border: 2px solid var(--ouro); flex: none"></i><b class="hc" style="font-size: 20px">Nível {{ n.nivel }}</b><span class="mono mut" style="font-size: 14px">PV {{ derivar(p, n.nivel - 1).pvMax }} → {{ derivar(p, n.nivel).pvMax }}</span></div>
              <p style="font-size: 16px">{{ n.caracteristicas }}</p>
              <div v-if="n.subclasse" class="fld"><label :for="'sb' + n.nivel">{{ classe.subclasses.rotulo }}</label><select :id="'sb' + n.nivel" v-model="p.subclasse" class="inp"><option :value="null" disabled>Escolha</option><option v-for="s in classe.subclasses.opcoes" :key="s" :value="s">{{ s }}</option></select></div>
              <div v-if="n.estilo" class="fld"><label :for="'es' + n.nivel">Estilo de Combate</label><select :id="'es' + n.nivel" v-model="p.estilo" class="inp"><option :value="null" disabled>Escolha</option><option v-for="(e, k) in ESTILOS" :key="k" :value="k">{{ e.nome }} · {{ e.texto }}</option></select></div>
              <div v-if="n.ivh" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr)); gap: 12px">
                <div class="fld"><label :for="'iv' + n.nivel"><Termo id="ivh">IVH ou talento</Termo></label><select :id="'iv' + n.nivel" class="inp" :value="modoIvh(n.nivel)" @change="setIvh(n.nivel, ($event.target as HTMLSelectElement).value)"><option value="" disabled>Escolha</option><option value="mais2">+2 num atributo</option><option value="mais1">+1 em dois atributos</option><option value="talento">Talento</option></select></div>
                <template v-if="ivhDe(n.nivel)?.tipo === 'atributo'">
                  <div v-for="(a, k) in Object.keys(ivhDe(n.nivel)!.valores ?? {})" :key="k" class="fld"><label :for="'ia' + n.nivel + k">Atributo</label><select :id="'ia' + n.nivel + k" class="inp" :value="a" @change="setIvhAtr(n.nivel, k, ($event.target as HTMLSelectElement).value as Atr)"><option v-for="x in ATRS" :key="x" :value="x">{{ NOME_ATR[x] }}</option></select></div>
                </template>
                <div v-else-if="ivhDe(n.nivel)?.tipo === 'talento'" class="fld"><label :for="'it' + n.nivel">Talento</label><input :id="'it' + n.nivel" v-model="ivhDe(n.nivel)!.talento" class="inp" placeholder="Nome do talento" /></div>
              </div>
            </div>
            <div class="pn poco e-ouro" style="padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
              <span class="eb c-ouro">Pacote de entrada · nível {{ p.nivel }}</span>
              <p style="font-size: 16px">{{ pacote.cristais }} <Termo id="cristal">Cristal(is) Sentinela</Termo> · armas até {{ pacote.armas }} · {{ pacote.prata }} prata.</p>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 12px">
                <div v-for="k in pacote.cristais" :key="k" class="fld"><label :for="'cr' + k">Cristal {{ k }}</label><select :id="'cr' + k" class="inp" :value="p.cristais[k - 1]?.escolha ?? ''" @change="setCristal(k - 1, ($event.target as HTMLSelectElement).value)"><option value="">Escolha</option><option v-for="o in OPC_CRISTAL" :key="o.v" :value="o.v">{{ o.t }}</option></select></div>
              </div>
            </div>
          </template>

          <!-- 8 · ARSENAL -->
          <template v-else-if="atual.id === 'arsenal' && classe">
            <p style="font-size: 16px">{{ classe.kitTxt }} Equipamento padrão: Pistola UAC, motosserra (1 galão), Granada de Fragmentação e Lança-Chamas.</p>
            <div v-for="a in d.ataques" :key="a.id" class="pn metal" style="display: grid; grid-template-columns: minmax(64px, 120px) 1fr auto; align-items: center; gap: 14px; padding: 10px 16px 10px 10px">
              <span style="height: 56px; display: grid; place-items: center; background: #0C0A09"><img v-if="a.img" :src="a.img" alt="" style="max-width: 100%; max-height: 50px" /><svg v-else width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M3 9h13l3-2h2v6h-2l-3-2H9v6H6v-6H3Z" /></svg></span>
              <span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><b class="hc" style="font-size: 19px">{{ a.nome }}</b><span class="mut" style="font-size: 15px">{{ a.nota }}{{ a.proficiente ? '' : ' · sem proficiência' }}</span></span>
              <span class="mono" style="font-size: 17px; text-align: right"><b style="font-size: 22px">{{ sinal(a.bonus) }}</b><br />{{ a.dano }}</span>
            </div>
            <div class="pn poco" style="padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
              <span class="eb">Armas liberadas pelo nível (até {{ pacote.armas }}) · {{ p.armasExtras.length }}/2</span>
              <div style="display: flex; flex-wrap: wrap; gap: 6px">
                <button v-for="a in extrasPossiveis" :key="a.id" class="chip" style="min-height: 40px; cursor: pointer" :class="p.armasExtras.includes(a.id) ? 'ouro' : proficiente(p, a) ? '' : 'neg'" :aria-pressed="p.armasExtras.includes(a.id)" @click="alternar(p.armasExtras, a.id, 2)">{{ a.nome }} · {{ a.dano }}{{ proficiente(p, a) ? '' : ' · sem prof.' }}</button>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr)); gap: 10px">
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">CA</span><span class="v">{{ d.ca }}</span><span class="m">{{ d.caFormula }}</span></div>
              <div v-for="(q, t) in mun" :key="t" class="at" style="align-items: flex-start; padding: 12px"><span class="k">{{ MUNICAO[t as TipoMun].nome }}</span><span class="v">{{ q }}/{{ d.municaoMax[t as TipoMun] }}</span><span class="m">metade da reserva</span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">Galões</span><span class="v">1/3</span><span class="m"><Termo id="motosserra">motosserra</Termo></span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">CD Granada</span><span class="v">{{ d.cdArma }}</span><span class="m">8 + prof + DES</span></div>
            </div>
          </template>

          <!-- 9 · PROTOCOLOS -->
          <template v-else-if="atual.id === 'protocolos' && d.conj">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr)); gap: 10px">
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">Atributo</span><span class="v">{{ d.conj.atr }}</span><span class="m">{{ d.conj.modo }}</span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">CD de protocolo</span><span class="v">{{ d.cdProtocolo }}</span><span class="m">8 + prof + {{ d.conj.atr }}</span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">Ataque</span><span class="v">{{ sinal(d.ataqueProtocolo!) }}</span><span class="m">prof + {{ d.conj.atr }}</span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">Células Argent</span><span class="v" style="font-size: 20px">{{ d.cca }}</span><span class="m">por nível de célula</span></div>
              <div v-if="d.conj.truques" class="at" style="align-items: flex-start; padding: 12px"><span class="k">Truques</span><span class="v">{{ d.conj.truques }}</span><span class="m">à vontade</span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">{{ d.conj.conhecidas ? 'Conhecidos' : 'Preparados' }}</span><span class="v">{{ d.conj.conhecidas ?? Math.max(1, d.mod[d.conj.atr] + (p.classe === 'guardiao' ? Math.floor(p.nivel / 2) : p.nivel)) }}</span><span class="m">protocolos</span></div>
            </div>
            <div class="fld"><label for="prot">Truques e protocolos escolhidos</label><textarea id="prot" v-model="p.protocolos" class="inp" style="min-height: 160px" placeholder="Um por linha, com o nível da célula"></textarea></div>
            <span class="mut" style="font-size: 15px">As listas de protocolos estão no Guia do Combatente. O site confere as quantidades; a escolha é sua.</span>
          </template>

          <!-- 10 · JURAMENTO -->
          <template v-else-if="atual.id === 'juramento' && classe && raca">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 12px" class="no-print">
              <div class="fld"><label for="jn">Nome do combatente</label><input id="jn" v-model="p.nome" class="inp" maxlength="40" placeholder="Como o Inferno vai chamar você" :style="p.nome.trim() ? '' : 'border-color: var(--alerta)'" /></div>
              <div class="fld"><label for="jt">Tratamento</label><select id="jt" v-model.number="p.tratamento" class="inp"><option :value="0">{{ raca.genero[0] }} · {{ classe.genero[0] }}</option><option :value="1">{{ raca.genero[1] }} · {{ classe.genero[1] }}</option></select></div>
            </div>
            <div class="pn metal e-ouro" style="--cut: 20px; padding: 22px; display: flex; flex-direction: column; gap: 14px; position: relative">
              <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: flex-start">
                <div><h2 class="dsp" style="font-size: clamp(32px, 5vw, 48px)">{{ p.nome || 'Sem nome' }}</h2><p style="font-size: 17px">{{ d.rotulo }} · {{ ORIGEM[raca.origem].nome }} · {{ p.antecedente ? ANTECEDENTES.find((a) => a.id === p.antecedente)!.nome : '' }}</p></div>
                <span v-if="registrado" class="carimbo">Registrado</span>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 8px"><span class="chip">NÍVEL {{ p.nivel }}</span><span class="chip">PROF {{ sinal(d.prof) }}</span><span class="chip ouro">PV {{ d.pvMax }}</span><span class="chip praetor">PEP {{ d.pepMax }}</span><span class="chip">CA {{ d.ca }}</span><span class="chip">INIC. {{ sinal(d.iniciativa) }}</span><span class="chip">DESL. {{ d.deslTxt }}</span><span class="chip ouro">HONRA {{ sinal(raca.honra) }}</span></div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 6px">
                <div v-for="a in ATRS" :key="a" class="at"><span class="k">{{ a }}</span><span class="v">{{ d.atr[a] }}</span><span class="m">{{ sinal(d.mod[a]) }}</span></div>
              </div>
              <p style="font-size: 16px"><b class="eb">Testes de resistência </b>{{ ATRS.filter((a) => d.tr[a].prof).map((a) => `${a} ${sinal(d.tr[a].valor)}`).join(' · ') }}</p>
              <p style="font-size: 16px"><b class="eb">Perícias </b>{{ d.pericias.filter((s) => s.prof).map((s) => `${s.nome} ${sinal(s.valor)}`).join(' · ') }} · Percepção passiva {{ d.percepcaoPassiva }}</p>
              <p style="font-size: 16px"><b class="eb">Ataques </b>{{ d.ataques.map((a) => `${a.nome} ${sinal(a.bonus)}, ${a.dano}`).join(' · ') }}</p>
              <p style="font-size: 16px"><b class="eb">Recursos </b>CD de granada e Lança-Chamas {{ d.cdArma }} · Execução {{ d.execucao }} · {{ Object.entries(mun).map(([t, q]) => `${MUNICAO[t as TipoMun].nome.toLowerCase()} ${q}`).join(', ') }} · 1 galão<template v-if="d.cca"> · Células {{ d.cca }} · CD {{ d.cdProtocolo }}</template></p>
              <p v-if="p.historia.jurou" class="lore" style="font-size: 16px; font-style: italic">“{{ p.historia.jurou }}”</p>
            </div>
            <div v-if="d.avisos.length" style="display: flex; flex-direction: column; gap: 6px"><span class="eb">Avisos</span><span v-for="a in d.avisos" :key="a" style="font-size: 15px">{{ a }}</span></div>
            <div class="no-print" style="display: flex; flex-wrap: wrap; gap: 12px">
              <button class="btn btn-s" @click="imprimir">Imprimir dossiê</button>
            </div>
          </template>

          <div class="hr no-print"></div>
          <div class="no-print" style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px">
            <button class="btn btn-s" @click="recuar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>Recuar</button>
            <span style="flex: 1"></span>
            <span v-if="falta" class="c-alerta" style="font-size: 16px" role="status">Configuração instável: {{ falta }}.</span>
            <span v-else class="c-praetor" style="font-size: 16px">Configuração estável.</span>
            <button v-if="atual.id !== 'juramento'" class="btn btn-p btn-lg" :disabled="!!falta" @click="avancar">Selar escolha</button>
            <button v-else class="btn btn-p btn-lg" :disabled="!!falta || registrado" @click="gravar">Apresentar-se ao comando</button>
          </div>
        </section>

        <HudCombatente v-if="!isMobile" class="no-print" :p="p" :nivel="nivelHud" :nota="notaHud" style="flex: 1 1 340px; max-width: 420px; position: sticky; top: 84px" />
      </div>
    </main>

    <!-- celular: HUD como barra recolhível no rodapé -->
    <template v-if="isMobile">
      <div v-if="hudAberto" class="gv-veu" @click="hudAberto = false"></div>
      <div v-if="hudAberto" style="position: fixed; left: 0; right: 0; bottom: 60px; z-index: 41; max-height: 80vh; overflow: auto"><HudCombatente :p="p" :nivel="nivelHud" :nota="notaHud" /></div>
      <button class="no-print" :aria-expanded="hudAberto" aria-label="HUD do combatente" style="position: fixed; left: 0; right: 0; bottom: 0; z-index: 42; display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 0 14px; background: #110F0E; border: 0; border-top: 1px solid var(--sangue); color: var(--osso); cursor: pointer; width: 100%" @click="hudAberto = !hudAberto">
        <b class="eb" style="color: var(--osso)">HUD</b>
        <span style="display: flex; flex-direction: column; gap: 4px; flex: 1"><span class="trk" style="height: 9px"><b style="width: 100%"></b></span><span class="trk pep" style="height: 9px"><b style="width: 100%"></b></span></span>
        <span class="mono" style="font-size: 14px">PV {{ p.classe && d.atr.CON != null ? derivar(p, nivelHud).pvMax : '—' }} · PEP {{ d.atr.CON != null ? derivar(p, nivelHud).pepMax : '—' }}</span>
        <span class="shield" style="width: 42px; height: 48px"><b style="font-size: 16px">{{ derivar(p, nivelHud).ca }}</b></span>
      </button>
    </template>
  </div>
</template>
