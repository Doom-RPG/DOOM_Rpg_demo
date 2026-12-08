<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ANTECEDENTE, ARMAS, ARMADURAS, ATRS, CLASSE, ESTILOS, ITENS, MUNICAO, ORIGEM, RACA, type TipoMun } from '@/rules/dados'
import { PROTOCOLO, type Protocolo } from '@/rules/protocolos'
import { d as dado, derivar, nivelBandoleira, pendencia, rolar, sinal, type Ataque } from '@/rules/motor'
import { combatente, niveisPendentes, removerCombatente, store, avisar } from '@/store'
import Arte from '@/components/Arte.vue'
import DetalheProtocolo from '@/components/DetalheProtocolo.vue'
import ImprimirDossie from '@/components/ImprimirDossie.vue'
import Retrato from '@/components/Retrato.vue'
import RoladorDados from '@/components/RoladorDados.vue'
import SeletorProtocolos from '@/components/SeletorProtocolos.vue'
import Termo from '@/components/Termo.vue'
import NaoEncontrado from './NaoEncontrado.vue'

const route = useRoute()
const router = useRouter()
const p = computed(() => combatente(route.params.id as string))
const d = computed(() => derivar(p.value!))
const raca = computed(() => RACA[p.value!.raca!])
const classe = computed(() => CLASSE[p.value!.classe!])
const pend = computed(() => niveisPendentes(p.value!))
const mestre = computed(() => store.papel === 'mestre')
const sessao = ref(true)
const aba = ref('combate')
const ABAS = [['combate', 'Combate'], ['pericias', 'Perícias'], ['arsenal', 'Arsenal'], ['protocolos', 'Protocolos'], ['equip', 'Equipamento'], ['honra', 'Honra e Base'], ['historia', 'História']]
const ult = ref<{ nome: string; d20: number; ataque: string; dano: string } | null>(null)
const log = ref<string[]>([])
const novaCond = ref('')
const hora = () => new Date().toTimeString().slice(0, 5)
const limitar = (v: number, max: number) => Math.max(0, Math.min(max, v))

function atacar(a: Ataque) {
  const e = p.value!.estado
  const gasto = ARMAS[a.id].mun
  if (sessao.value && gasto) {
    const tem = e.municao[gasto.tipo] ?? 0
    if (tem < gasto.gasto) return avisar(`Configuração instável: sem ${MUNICAO[gasto.tipo].nome.toLowerCase()} para ${a.nome}.`, true)
    e.municao[gasto.tipo] = tem - gasto.gasto
  }
  const d20 = dado(20)
  const crit = d20 === 20
  const dados = rolar(a.dados.n * (crit ? 2 : 1), a.dados.f)
  const total = dados.reduce((s, v) => s + v, 0) + a.modDano
  ult.value = {
    nome: a.nome, d20,
    ataque: `${d20} ${a.bonus >= 0 ? '+' : '−'} ${Math.abs(a.bonus)} = ${d20 + a.bonus}` + (crit ? ' · CRÍTICO' : d20 === 1 ? ' · FALHA CRÍTICA' : ''),
    dano: dados.join(' + ') + (a.modDano ? ` ${a.modDano > 0 ? '+' : '−'} ${Math.abs(a.modDano)}` : '') + ` = ${total}`,
  }
  log.value = [`${hora()} · ${a.nome.split(' ')[0]} ${d20 + a.bonus} · ${total} de dano`, ...log.value].slice(0, 6)
}
function testar(nome: string, bonus: number) {
  const d20 = dado(20)
  ult.value = { nome, d20, ataque: `${d20} ${bonus >= 0 ? '+' : '−'} ${Math.abs(bonus)} = ${d20 + bonus}`, dano: '—' }
  log.value = [`${hora()} · ${nome} ${d20 + bonus}`, ...log.value].slice(0, 6)
}
const pips = (v: number, max: number) => Array.from({ length: 10 }, (_, i) => (i < Math.round((v / max) * 10) ? '#C9962A' : '#2A2523'))
const municao = computed(() =>
  (Object.keys(d.value.municaoMax) as TipoMun[]).map((t) => ({ t, nome: MUNICAO[t].nome, v: p.value!.estado.municao[t] ?? 0, max: d.value.municaoMax[t]! })),
)
function mun(t: TipoMun, delta: number, max: number) {
  p.value!.estado.municao[t] = limitar((p.value!.estado.municao[t] ?? 0) + delta, max)
}
function descansoLongo() {
  const e = p.value!.estado
  e.pv = p.value!.raca === 'sentinela' ? Math.max(e.pv, Math.floor(d.value.pvMax / 2)) : d.value.pvMax
  e.pep = d.value.pepMax
  e.dv = Math.min(p.value!.nivel, e.dv + Math.max(1, Math.floor(p.value!.nivel / 2)))
  e.condicoes = []
  avisar(p.value!.raca === 'sentinela' ? 'Vigília Eterna: metade dos PV e todo o PEP de volta.' : 'Descanso longo: PV e PEP restaurados.')
}
function addCond() {
  const c = novaCond.value.trim()
  if (c && !p.value!.estado.condicoes.includes(c)) p.value!.estado.condicoes.push(c)
  novaCond.value = ''
}
function honra(delta: number) {
  const q = p.value!
  q.honra = Math.max(-8, Math.min(8, q.honra + delta))
  q.historico.unshift({ quando: new Date().toISOString(), texto: `Honra ${sinal(q.honra)} · ${derivar(q).honra.faixa}` })
}
function aprovar() {
  p.value!.status = 'aprovado'
  avisar('Ficha aprovada pelo comando.')
}
function excluir() {
  if (!confirm(`Apagar ${p.value!.nome} para sempre? Não há como desfazer.`)) return
  removerCombatente(p.value!.id)
  router.push('/combatentes')
}
const quando = (q: string) => (/^\d{4}-/.test(q) ? new Date(q).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : q)
/** a ficha está completa (selada ou aprovada): o rolador entra no acompanhamento ao vivo */
const completa = computed(() => p.value!.status !== 'rascunho' && d.value.completo)

// protocolos escolhidos, com o cartão completo
const meus = computed(() => p.value!.protocolos.map((id) => PROTOCOLO[id]).filter(Boolean).sort((a, b) => a.nivel - b.nivel || a.nome.localeCompare(b.nome)))
const foco = ref<Protocolo | null>(null)
const editandoProt = ref(false)
const faltaProt = computed(() => pendencia(p.value!, 'protocolos'))

// inventário: coletáveis e power-ups contados; melhorias e equipamento pela ficha
const inv = (id: string) => p.value!.estado.inventario?.[id] ?? 0
function mudarInv(id: string, delta: number) {
  const e = p.value!.estado
  e.inventario = { ...(e.inventario ?? {}), [id]: Math.max(0, inv(id) + delta) }
}
const melhorias = computed(() => {
  const q = p.value!
  const band = (Object.keys(MUNICAO) as TipoMun[]).map((t) => nivelBandoleira(q, t))
  return {
    cristal_sentinela: q.cristais.length,
    bandoleira_1: band.filter((n) => n >= 1).length,
    bandoleira_2: band.filter((n) => n >= 2).length,
    ficha_praetor: [4, 8, 12, 16, 20].filter((n) => q.nivel >= n).length,
    drone_campo: [3, 6, 9, 12, 15, 18].filter((n) => q.nivel >= n).length,
  } as Record<string, number>
})
</script>

<template>
  <NaoEncontrado v-if="!p || !p.raca || !p.classe" />
  <div v-else class="pa pg">
    <div class="atmo"></div>
    <main class="wrap z" style="padding-top: 20px; padding-bottom: 40px; display: flex; flex-direction: column; gap: 18px">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px">
        <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><a href="/combatentes">MEUS COMBATENTES</a><span>›</span><b>{{ p.nome.toUpperCase() }}</b></nav>
        <div class="no-print" style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap">
          <span class="tag" :class="p.status === 'aprovado' ? 'ok' : 'gold'">{{ p.status === 'aprovado' ? 'Aprovado pelo Mestre' : 'Aguardando o Mestre' }}</span>
          <button v-if="mestre && p.status !== 'aprovado'" class="btn btn-p btn-sm" @click="aprovar">Aprovar</button>
          <button class="sw" :class="{ on: sessao }" :aria-pressed="sessao" @click="sessao = !sessao"><i></i>Modo sessão</button>
          <ImprimirDossie :p="p" classe="btn btn-s btn-sm" />
        </div>
      </div>

      <div v-if="pend" class="pn e-ouro no-print" style="--fill: linear-gradient(90deg, #2A1F0B, #171312 60%); padding: 14px 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 16px" role="status">
        <span class="live" style="color: #EBC25E">Interlúdio disponível: +{{ pend }} {{ pend > 1 ? 'níveis' : 'nível' }}</span>
        <span style="font-size: 17px; flex: 1; min-width: 260px">A Base Tycho chama para o treinamento. Subida guiada, um nível por vez.</span>
        <a class="btn btn-p" :href="`/combatentes/${p.id}/interludio`">Começar Interlúdio</a>
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
        <aside style="flex: 1 1 260px; max-width: 300px; display: flex; flex-direction: column; gap: 16px" aria-label="Retrato e identidade">
          <div style="position: relative">
            <Retrato :p="p" ml="26px" style="aspect-ratio: 3 / 4" />
            <span class="mono" style="position: absolute; left: 12px; bottom: 10px; font-size: 14px; color: var(--ouro); z-index: 4">UAC · {{ p.id.slice(-4).toUpperCase() }}</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px">
            <h1 class="dsp" style="font-size: clamp(34px, 5vw, 46px)">{{ p.nome }}</h1>
            <p style="font-size: 17px">{{ d.rotulo }}</p>
            <div style="display: flex; gap: 8px; flex-wrap: wrap"><span class="chip">NÍVEL {{ p.nivel }}</span><span class="chip">{{ ORIGEM[raca.origem].nome.toUpperCase() }}</span><span class="chip">PROF {{ sinal(d.prof) }}</span></div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px">
            <div style="display: flex; justify-content: space-between"><span class="eb"><Termo id="honra">Honra</Termo></span><span class="mono c-ouro" style="font-size: 15px">{{ sinal(p.honra) }} · {{ d.honra.faixa.toUpperCase() }}</span></div>
            <div style="position: relative; height: 18px; background: linear-gradient(90deg, #5A0C0A 0%, #2A2523 40%, #2A2523 60%, #6E5216 100%); border: 1px solid var(--linha2)" role="img" :aria-label="`Barra de Honra de −8 a +8, valor ${sinal(p.honra)}`">
              <span style="position: absolute; top: -5px; bottom: -5px; width: 4px; margin-left: -2px; background: var(--osso); box-shadow: 0 0 8px var(--ouro)" :style="{ left: d.honra.pct + '%' }"></span>
              <span style="position: absolute; left: 50%; top: 0; bottom: 0; width: 1px; background: rgba(232,220,200,.4)"></span>
            </div>
            <div class="mono mut" style="display: flex; justify-content: space-between; font-size: 14px"><span>−8 INFAME</span><span>0</span><span>LENDÁRIO +8</span></div>
            <div v-if="mestre" class="no-print" style="display: flex; align-items: center; gap: 10px"><span class="tag">Comando</span><span class="ctr"><button aria-label="Menos 1 de Honra" @click="honra(-1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><span class="n">{{ sinal(p.honra) }}</span><button aria-label="Mais 1 de Honra" @click="honra(1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span></div>
          </div>
          <div class="hr"></div>
          <div style="display: flex; flex-direction: column; gap: 10px">
            <span class="eb">Histórico</span>
            <p v-for="(h, i) in p.historico.slice(0, 8)" :key="i" style="font-size: 15px; display: flex; gap: 10px"><span class="mono c-ouro" style="flex: none">{{ quando(h.quando) }}</span>{{ h.texto }}</p>
          </div>
          <button class="btn btn-g btn-sm no-print" style="align-self: flex-start; color: var(--alerta)" @click="excluir">Apagar combatente</button>
        </aside>

        <section style="flex: 999 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 16px" aria-label="Regras do combatente">
          <div class="tabs no-print" role="tablist">
            <button v-for="t in ABAS" :key="t[0]" class="tab" :class="{ on: aba === t[0] }" role="tab" :aria-selected="aba === t[0]" @click="aba = t[0]">{{ t[1] }}</button>
          </div>

          <div v-if="aba === 'combate'" style="display: flex; flex-direction: column; gap: 14px">
            <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; flex-wrap: wrap"><span class="eb">Ataques · clique para rolar</span><span class="mono mut" style="font-size: 14px">TR {{ ATRS.filter((a) => d.tr[a].prof).map((a) => `${a} ${sinal(d.tr[a].valor)}`).join(' · ') }}</span></div>
            <button v-for="a in d.ataques" :key="a.id" class="pn metal heat" :title="a.formula" style="display: grid; grid-template-columns: minmax(72px, 140px) 1fr auto auto; align-items: center; gap: clamp(8px, 2vw, 18px); padding: 10px 18px 10px 10px; width: 100%; border: 0; cursor: pointer; text-align: left; color: inherit" @click="atacar(a)">
              <span style="display: block; height: 56px"><Arte :src="a.img" :alt="a.nome" :w="850" :h="280" poco /></span>
              <span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><b class="hc" style="font-size: 20px">{{ a.nome }}</b><span class="mut" style="font-size: 15px">{{ a.nota }}{{ a.proficiente ? '' : ' · sem proficiência' }}</span></span>
              <span class="mono" style="font-size: 22px; font-weight: 700">{{ a.cd != null ? `CD ${a.cd}` : sinal(a.bonus) }}</span>
              <span class="mono" style="font-size: 17px; min-width: 84px; text-align: right">{{ a.dano }}</span>
            </button>
            <div style="display: flex; flex-wrap: wrap; gap: 14px">
              <div class="pn poco e-sangue" style="flex: 2 1 320px; padding: 16px 18px; display: flex; gap: 18px; align-items: center" role="status" aria-live="polite">
                <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style="flex: none"><path d="M32 3 57 17v30L32 61 7 47V17Z" fill="#1E1B1A" stroke="#E8DCC8" stroke-width="2" /><path d="M32 3 20 26h24ZM20 26 7 17M44 26l13-9M20 26l-9 21M44 26l9 21M20 26l12 22 12-22M32 48v13" fill="none" stroke="rgba(232,220,200,.35)" stroke-width="1.5" /><text x="32" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="17" font-weight="700" :fill="ult?.d20 === 20 ? '#E8B954' : ult?.d20 === 1 ? '#FF6A5C' : '#E8DCC8'">{{ ult?.d20 ?? '—' }}</text></svg>
                <div style="display: flex; flex-direction: column; gap: 4px">
                  <span class="eb">Última rolagem · {{ ult?.nome ?? 'nenhuma' }}</span>
                  <span class="mono" style="font-size: 20px; font-weight: 700">{{ ult ? (ult.dano === '—' ? 'Teste ' : 'Ataque ') + ult.ataque : 'Clique num ataque.' }}</span>
                  <span v-if="ult && ult.dano !== '—'" class="mono" style="font-size: 16px">Dano {{ ult.dano }}</span>
                </div>
              </div>
              <div class="pn poco" style="flex: 1 1 200px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px">
                <span class="eb">Registro</span>
                <span v-for="(l, i) in log" :key="i" class="mono mut" style="font-size: 14px">{{ l }}</span>
                <span v-if="!log.length" class="mono mut" style="font-size: 14px">Sem rolagens nesta sessão.</span>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr)); gap: 10px">
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">CD Granada</span><span class="v">{{ d.cdArma }}</span><span class="m">Fragmentação · ombro · <Termo id="ciclo">Ciclo 5–6</Termo></span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">CD Lança-Chamas</span><span class="v">{{ d.cdArma }}</span><span class="m">ombro</span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k"><Termo id="execucao">Execução</Termo></span><span class="v">{{ d.execucao }}</span><span class="m">cura ao executar <Termo id="vacilante">Vacilante</Termo></span></div>
              <div v-if="d.cdProtocolo" class="at" style="align-items: flex-start; padding: 12px"><span class="k">CD Protocolo</span><span class="v">{{ d.cdProtocolo }}</span><span class="m">ataque {{ sinal(d.ataqueProtocolo!) }}</span></div>
              <div class="at" style="align-items: flex-start; padding: 12px; gap: 6px"><span class="k">Condições</span>
                <span v-if="!p.estado.condicoes.length" class="v" style="font-size: 18px">nenhuma</span>
                <span style="display: flex; flex-wrap: wrap; gap: 4px"><button v-for="c in p.estado.condicoes" :key="c" class="chip neg" style="cursor: pointer" :aria-label="'Remover ' + c" @click="p.estado.condicoes = p.estado.condicoes.filter((x) => x !== c)">{{ c }} ×</button></span>
                <select v-if="sessao" v-model="novaCond" class="inp no-print" style="min-height: 44px; font-size: 15px" aria-label="Adicionar condição" @change="addCond"><option value="">+ adicionar</option><option v-for="c in ['Exposto', 'Em chamas', 'Congelado', 'Sobrecarga', 'Caído', 'Amedrontado', 'Envenenado', 'Atordoado', 'Agarrado', 'Impedido']" :key="c">{{ c }}</option></select>
              </div>
            </div>
            <RoladorDados v-if="sessao && completa" class="no-print" :p="p" />
          </div>

          <template v-else-if="aba === 'pericias'">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 8px">
              <button v-for="s in d.pericias" :key="s.id" class="at" style="flex-direction: row; justify-content: space-between; padding: 12px 14px; cursor: pointer; color: inherit" :style="s.prof ? 'border-color: rgba(201,150,42,.45)' : ''" @click="testar(s.nome, s.valor)"><span style="font-size: 17px">{{ s.nome }}<span class="mut" style="font-size: 14px"> · {{ s.atr }}{{ s.esp ? ' · esp.' : '' }}</span></span><span class="mono" :class="s.prof ? 'c-ouro' : 'mut'" style="font-size: 18px">{{ sinal(s.valor) }}</span></button>
            </div>
            <p class="mut" style="font-size: 15px">Percepção passiva {{ d.percepcaoPassiva }}. Em ouro, as perícias com proficiência; clique para rolar. Honra {{ d.honra.faixa }}: {{ d.honra.efeito }}</p>
            <p v-if="ult && ult.dano === '—'" class="mono" style="font-size: 18px" role="status">{{ ult.nome }}: {{ ult.ataque }}</p>
          </template>

          <template v-else-if="aba === 'arsenal'">
            <p style="font-size: 17px">{{ d.ataques.map((a) => a.nome).join(', ') }} e Motosserra. Equipamento de ombro: Granada de Fragmentação e Lança-Chamas.</p>
            <div v-for="a in d.ataques" :key="a.id" class="at" style="align-items: flex-start; padding: 12px 14px"><span style="font-size: 17px"><b>{{ a.nome }}</b> · {{ ARMAS[a.id].alcance }} · {{ ARMAS[a.id].tipoDano }}</span><span class="mono mut" style="font-size: 14px">{{ a.formula }}</span></div>
          </template>

          <template v-else-if="aba === 'protocolos'">
            <div v-if="!d.conj" class="drop" style="min-height: 180px; padding: 20px"><span class="hc" style="font-size: 20px; color: var(--osso)">Nenhum protocolo</span><span style="font-size: 16px">{{ classe.nome }} não conjura{{ classe.conj ? ' neste nível ou arquétipo' : '' }}. Esta aba aparece para conjuradores.</span></div>
            <template v-else>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr)); gap: 10px">
                <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">CD</span><span class="v">{{ d.cdProtocolo }}</span><span class="m">8 + prof + {{ d.conj.atr }}</span></div>
                <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">Ataque</span><span class="v">{{ sinal(d.ataqueProtocolo!) }}</span><span class="m">{{ d.conj.modo }}</span></div>
                <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">Células Argent</span><span class="v" style="font-size: 20px">{{ d.cca }}</span><span class="m">por nível de célula</span></div>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
                <span class="eb">Protocolos escolhidos · {{ meus.length }}</span>
                <span style="flex: 1"></span>
                <button class="btn btn-s btn-sm on-carvao no-print" :aria-pressed="editandoProt" @click="editandoProt = !editandoProt">{{ editandoProt ? 'Concluir edição' : 'Editar protocolos' }}</button>
              </div>
              <span v-if="faltaProt" class="c-alerta" style="font-size: 15px" role="status">Configuração instável: {{ faltaProt }}.</span>
              <SeletorProtocolos v-if="editandoProt" :p="p" />
              <template v-else>
                <p v-if="!meus.length" class="mut" style="font-size: 16px">Nenhum protocolo escolhido ainda. Use “Editar protocolos”.</p>
                <DetalheProtocolo v-if="foco" :x="foco" @fechar="foco = null" />
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr)); gap: 6px">
                  <button v-for="x in meus" :key="x.id" type="button" class="at" style="flex-direction: row; justify-content: space-between; align-items: center; padding: 10px 14px; cursor: pointer; color: inherit; min-height: 44px" :aria-pressed="foco?.id === x.id" @click="foco = x">
                    <span style="font-size: 16px; text-align: left">{{ x.nome }}<span class="mut" style="font-size: 14px"> · {{ x.tipo }}</span></span><span class="mono c-ouro" style="font-size: 14px">{{ x.nivel ? x.nivel + 'º' : 'truque' }}</span>
                  </button>
                </div>
              </template>
              <div v-if="p.anotacoes" class="pn poco" style="padding: 12px 14px"><span class="eb">Anotações</span><p style="font-size: 15px; white-space: pre-line">{{ p.anotacoes }}</p></div>
            </template>
          </template>

          <template v-else-if="aba === 'equip'">
            <p style="font-size: 17px">{{ d.caFormula }}</p>
            <p style="font-size: 17px">{{ classe.kitTxt }}</p>
            <p v-if="p.estilo" style="font-size: 17px"><b>Estilo de Combate: {{ ESTILOS[p.estilo].nome }}.</b> {{ ESTILOS[p.estilo].texto }}</p>
            <p v-if="classe.armadura" style="font-size: 17px"><b>Armadura:</b> {{ ARMADURAS[classe.armadura].nome }}{{ classe.escudo ? ' e escudo' : '' }}.</p>
            <p style="font-size: 17px"><b>{{ classe.gancho.nome }}.</b> {{ classe.gancho.texto }}</p>

            <span class="eb">Equipamento</span>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 8px">
              <div v-for="i in ITENS.filter((x) => x.grupo === 'equipamento')" :key="i.id" class="pn metal" style="display: grid; grid-template-columns: 72px 1fr; gap: 10px; align-items: center; padding: 8px 10px 8px 8px">
                <span style="display: block; height: 60px"><Arte :src="i.img" :alt="i.nome" :w="680" :h="570" poco /></span>
                <span><b style="font-size: 16px">{{ i.nome }}</b><span class="mut" style="display: block; font-size: 14px">{{ i.texto }}</span></span>
              </div>
            </div>
            <span class="eb">Melhorias</span>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 8px">
              <div v-for="i in ITENS.filter((x) => x.grupo === 'melhoria')" :key="i.id" class="pn metal" style="display: grid; grid-template-columns: 72px 1fr auto; gap: 10px; align-items: center; padding: 8px 12px 8px 8px">
                <span style="display: block; height: 60px"><Arte :src="i.img" :alt="i.nome" :w="680" :h="570" poco /></span>
                <span><b style="font-size: 16px">{{ i.nome }}</b><span class="mut" style="display: block; font-size: 14px">{{ i.texto }}</span></span>
                <span class="mono c-ouro" style="font-size: 18px" :aria-label="`${melhorias[i.id]} ${i.nome}`">×{{ melhorias[i.id] }}</span>
              </div>
            </div>
            <p v-if="p.cristais.length" style="font-size: 16px"><b>Cristais Sentinela:</b> {{ p.cristais.map((c) => (c.escolha === 'pv' ? '+5 PV' : c.escolha === 'pep' ? '+5 PEP' : 'Bandoleira')).join(' · ') }}.</p>
            <span class="eb">Inventário · coletáveis e power-ups</span>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr)); gap: 8px">
              <div v-for="i in ITENS.filter((x) => x.grupo === 'coletavel' || x.grupo === 'powerup')" :key="i.id" class="pn metal" style="display: grid; grid-template-columns: 64px 1fr; gap: 10px; align-items: center; padding: 8px 10px 8px 8px">
                <span style="display: block; height: 56px"><Arte :src="i.img" :alt="i.nome" :w="680" :h="570" poco /></span>
                <span style="display: flex; flex-direction: column; gap: 4px">
                  <b style="font-size: 16px">{{ i.nome }}<span v-if="i.grupo === 'powerup'" class="chip urdak" style="margin-left: 6px; min-height: 22px">power-up</span></b>
                  <span class="mut" style="font-size: 14px">{{ i.texto }}</span>
                  <span class="ctr no-print" style="align-self: flex-start"><button :aria-label="'Usar ' + i.nome" @click="mudarInv(i.id, -1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><span class="n" style="min-width: 48px; font-size: 16px">{{ inv(i.id) }}</span><button :aria-label="'Guardar ' + i.nome" @click="mudarInv(i.id, 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span>
                </span>
              </div>
            </div>
          </template>

          <template v-else-if="aba === 'honra'">
            <p style="font-size: 17px">Honra {{ sinal(p.honra) }}, faixa {{ d.honra.faixa }}: {{ d.honra.efeito }} Nenhuma pena em aberto.</p>
            <p class="mut" style="font-size: 15px">A Honra varia no máximo 3 por sessão. Só o Mestre ajusta.</p>
          </template>

          <div v-else-if="aba === 'historia'" style="display: flex; flex-direction: column; gap: 14px">
            <p style="font-size: 16px"><b class="eb">Antecedente </b>{{ p.antecedente ? ANTECEDENTE[p.antecedente].nome : '—' }}</p>
            <div class="fld"><label for="fh1">Onde estava quando o Inferno chegou</label><textarea id="fh1" v-model="p.historia.onde" class="inp lore"></textarea></div>
            <div class="fld"><label for="fh2">Quem perdeu</label><textarea id="fh2" v-model="p.historia.perdeu" class="inp lore"></textarea></div>
            <div class="fld"><label for="fh3">O que jurou</label><textarea id="fh3" v-model="p.historia.jurou" class="inp lore"></textarea></div>
          </div>
        </section>

        <aside class="pn metal e-sangue" style="--cut: 20px; flex: 1 1 320px; max-width: 360px; padding: 20px; display: flex; flex-direction: column; gap: 14px" aria-label="Barras de status">
          <span class="eb" style="color: var(--osso)">Status em jogo</span>
          <div style="display: flex; flex-direction: column; gap: 8px">
            <div style="display: flex; justify-content: space-between; align-items: baseline"><b class="hc" style="font-size: 18px">PV</b><span class="mono" style="font-size: 22px; font-weight: 700">{{ p.estado.pv }} <span class="mut" style="font-size: 16px">/ {{ d.pvMax }}</span></span></div>
            <div class="trk lg"><b :style="{ width: Math.round((p.estado.pv / d.pvMax) * 100) + '%' }"></b></div>
            <div style="display: flex; justify-content: space-between; align-items: center"><span class="mono mut" style="font-size: 14px">DADOS DE VIDA {{ p.estado.dv }}/{{ p.nivel }} · {{ d.dv }}</span><span v-if="sessao" class="ctr no-print"><button aria-label="Menos 1 PV" @click="p.estado.pv = limitar(p.estado.pv - 1, d.pvMax)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><button aria-label="Mais 1 PV" @click="p.estado.pv = limitar(p.estado.pv + 1, d.pvMax)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span></div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px">
            <div style="display: flex; justify-content: space-between; align-items: baseline"><b class="hc" style="font-size: 18px"><Termo id="pep">PEP</Termo></b><span class="mono" style="font-size: 22px; font-weight: 700">{{ p.estado.pep }} <span class="mut" style="font-size: 16px">/ {{ d.pepMax }}</span></span></div>
            <div class="trk pep lg"><b :style="{ width: Math.round((p.estado.pep / d.pepMax) * 100) + '%' }"></b></div>
            <div v-if="sessao" class="no-print" style="display: flex; justify-content: flex-end"><span class="ctr"><button aria-label="Menos 1 PEP" @click="p.estado.pep = limitar(p.estado.pep - 1, d.pepMax)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><button aria-label="Mais 1 PEP" @click="p.estado.pep = limitar(p.estado.pep + 1, d.pepMax)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span></div>
          </div>
          <span v-if="p.estado.pep * 2 < d.pepMax" class="c-alerta" style="font-size: 15px">Aviso: PEP abaixo da metade.</span>
          <div style="display: grid; grid-template-columns: auto repeat(2, minmax(0, 1fr)); gap: 8px">
            <span class="shield" :title="d.caFormula"><b>{{ d.ca }}</b><span>CA</span></span>
            <div class="at" style="justify-content: center"><span class="k">INIC.</span><span class="v">{{ sinal(d.iniciativa) }}</span></div>
            <div class="at" style="justify-content: center"><span class="k">DESL.</span><span class="v">{{ d.deslTxt }}</span></div>
          </div>
          <div class="hr"></div>
          <span class="eb">Munição</span>
          <div v-for="m in municao" :key="m.t" style="display: grid; grid-template-columns: 1fr auto; gap: 6px 10px; align-items: center">
            <span style="display: flex; flex-direction: column; gap: 4px"><b style="font-size: 16px; letter-spacing: .1em; text-transform: uppercase">{{ m.nome }}</b><span style="display: flex; gap: 2px; height: 10px"><i v-for="(c, i) in pips(m.v, m.max)" :key="i" style="flex: 1" :style="{ background: c }"></i></span></span>
            <span class="ctr"><button v-if="sessao" :aria-label="'Gastar ' + m.nome" @click="mun(m.t, -1, m.max)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><span class="n" style="min-width: 64px; font-size: 16px">{{ m.v }}/{{ m.max }}</span><button v-if="sessao" :aria-label="'Recarregar ' + m.nome" @click="mun(m.t, 1, m.max)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr auto; gap: 6px 10px; align-items: center">
            <span style="display: flex; flex-direction: column; gap: 4px"><b style="font-size: 16px; letter-spacing: .1em; text-transform: uppercase"><Termo id="motosserra">Galões</Termo></b><span style="display: flex; gap: 2px; height: 10px"><i v-for="i in d.galoesMax" :key="i" style="flex: 1" :style="{ background: i <= p.estado.galoes ? '#C9962A' : '#2A2523' }"></i></span></span>
            <span class="ctr"><button v-if="sessao" aria-label="Gastar galão" @click="p.estado.galoes = limitar(p.estado.galoes - 1, d.galoesMax)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><span class="n" style="min-width: 64px; font-size: 16px">{{ p.estado.galoes }}/{{ d.galoesMax }}</span><button v-if="sessao" aria-label="Recarregar galão" @click="p.estado.galoes = limitar(p.estado.galoes + 1, d.galoesMax)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span>
          </div>
          <button v-if="sessao" class="btn btn-s btn-sm on-carvao no-print" @click="descansoLongo">Descanso longo</button>
          <div class="hr"></div>
          <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px">
            <div v-for="a in ATRS" :key="a" class="at"><span class="k">{{ a }}</span><span class="v">{{ d.atr[a] }}</span><span class="m">{{ sinal(d.mod[a]) }}</span></div>
          </div>
        </aside>
      </div>
    </main>
  </div>
</template>
