<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ATRS, ORIGEM, PERICIA, RACA, RACAS, type Atr, type RacaId } from '@/rules/dados'
import { store } from '@/store'
import { aplicarRaca, rascunhoAtual } from '@/lib/jornada'
import Arte from '@/components/Arte.vue'
import Gaveta from '@/components/Gaveta.vue'
import Termo from '@/components/Termo.vue'
import NaoEncontrado from './NaoEncontrado.vue'

const route = useRoute()
const router = useRouter()
const r = computed(() => RACA[route.params.id as RacaId])
const i = computed(() => RACAS.findIndex((x) => x.id === r.value?.id))
const gaveta = ref(false)
const comparar = ref<RacaId | null>(null)
const outra = computed(() => (comparar.value ? RACA[comparar.value] : null))
const origem = computed(() => ORIGEM[r.value.origem])
const viz = (d: number) => RACAS[(i.value + d + RACAS.length) % RACAS.length]
const ir = (id: string) => router.push('/recrutamento/racas/' + id)
const RODA = [[78, 2], [150, 55], [123, 139], [33, 139], [6, 55]]

const chipsAtr = (x: typeof r.value) =>
  ATRS.filter((a) => x.ajustes[a]).map((a) => ({ txt: `${a} ${x.ajustes[a]! > 0 ? '+' : '−'}${Math.abs(x.ajustes[a]!)}`, neg: x.ajustes[a]! < 0 }))
const desl = (x: typeof r.value) => `DESL. ${String(x.desl).replace('.', ',')} M`
const dif = (a: Atr) => (outra.value ? (r.value.ajustes[a] ?? 0) !== (outra.value.ajustes[a] ?? 0) : false)

function escolher() {
  aplicarRaca(rascunhoAtual(), r.value.id)
  store.vindoDaJornada = false
  router.push('/recrutamento/jornada')
}
function tecla(e: KeyboardEvent) {
  if (/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return
  if (e.key === 'q' || e.key === 'Q' || e.key === 'ArrowRight') ir(viz(1).id)
  if (e.key === 'ArrowLeft') ir(viz(-1).id)
}
onMounted(() => window.addEventListener('keydown', tecla))
onBeforeUnmount(() => window.removeEventListener('keydown', tecla))
</script>

<template>
  <NaoEncontrado v-if="!r" />
  <div v-else class="pa pg">
    <div class="atmo" :style="`background: radial-gradient(70% 45% at 70% 10%, rgba(${r.acento.rgb},.10), transparent 70%), radial-gradient(90% 50% at 50% 106%, rgba(226,88,34,.14), transparent 62%), #0E0C0B`"></div>

    <main class="wrap z" style="padding-top: 20px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 18px">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px">
        <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><a href="/recrutamento">RECRUTAMENTO</a><span>›</span><a href="/recrutamento/racas/humano">RAÇAS</a><span>›</span><b>{{ r.curto.toUpperCase() }}</b></nav>
        <span v-if="store.vindoDaJornada" class="tag ice">Vindo da Jornada · passo 1</span>
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
        <aside style="flex: 0 1 236px; display: flex; flex-direction: column; gap: 18px; min-width: 200px" aria-label="Lista de raças">
          <span class="eb">Raças · {{ RACAS.length }}</span>
          <ul style="display: flex; flex-direction: column; gap: 4px">
            <li v-for="x in RACAS" :key="x.id">
              <a :href="'/recrutamento/racas/' + x.id" :aria-current="x.id === r.id ? 'page' : undefined" style="display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 12px" :style="x.id === r.id ? `color: var(--osso); background: linear-gradient(90deg, rgba(${x.acento.rgb},.14), transparent); box-shadow: inset 2px 0 0 ${x.acento.cor}` : 'color: var(--cinza)'">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" :stroke="x.id === r.id ? `rgb(${x.acento.rgb})` : 'currentColor'" stroke-width="2" aria-hidden="true"><path :d="x.icone" /></svg>
                <span style="font-weight: 700; font-size: 17px; letter-spacing: .1em; text-transform: uppercase">{{ x.nome }}</span>
              </a>
            </li>
          </ul>
          <div class="hr"></div>
          <span class="eb">Roda de seleção</span>
          <div style="position: relative; width: 200px; height: 200px; margin: 0 auto" role="group" aria-label="Roda de seleção de raças">
            <div style="position: absolute; inset: 6px; border-radius: 50%; border: 1px dashed var(--linha2)"></div>
            <div style="position: absolute; inset: 38px; border-radius: 50%; border: 1px solid var(--linha); display: grid; place-items: center; text-align: center" :style="`background: radial-gradient(circle, rgba(${r.acento.rgb},.14), transparent 70%)`">
              <span><span class="mono mut" style="font-size: 14px; display: block">{{ i + 1 }} / {{ RACAS.length }}</span><b class="hc" style="font-size: 22px" :style="{ color: r.acento.cor }">{{ r.curto }}</b></span>
            </div>
            <button v-for="(x, k) in RACAS" :key="x.id" class="ib" style="position: absolute; background: #0E0C0B" :style="`left: ${RODA[k][0]}px; top: ${RODA[k][1]}px;` + (x.id === r.id ? `border-color: rgb(${x.acento.rgb}); box-shadow: 0 0 16px rgba(${x.acento.rgb},.45)` : '')" :aria-label="x.nome + (x.id === r.id ? ', selecionado' : '')" :aria-pressed="x.id === r.id" @click="ir(x.id)">
              <svg viewBox="0 0 24 24" fill="none" :stroke="x.id === r.id ? `rgb(${x.acento.rgb})` : 'currentColor'" stroke-width="2" aria-hidden="true"><path :d="x.icone" /></svg>
            </button>
          </div>
          <p class="mut" style="font-size: 15px; text-align: center">Tecle Q para girar a roda</p>
        </aside>

        <div style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
          <section class="pn" :class="r.acento.borda" style="--cut: 24px; min-height: clamp(380px, 52vh, 500px); display: flex; flex-direction: column; justify-content: flex-end" aria-label="Apresentação">
            <span style="position: absolute; inset: 0"><Arte :key="r.id" :src="r.imgArte" :alt="r.nome" :pos="r.imgPos" eager /></span>
            <div class="fade-l"></div>
            <div class="scan" style="opacity: .35"></div>
            <div style="position: relative; padding: clamp(20px, 4vw, 36px) clamp(18px, 4vw, 40px); display: flex; flex-direction: column; gap: 14px; max-width: 600px">
              <span class="eb" :style="{ color: r.acento.cor }">{{ r.epiteto }}</span>
              <h1 class="dsp" style="line-height: .86" :style="{ fontSize: r.nome.length > 8 ? 'clamp(44px, 7vw, 84px)' : 'clamp(64px, 11vw, 120px)' }">{{ r.nome }}</h1>
              <p class="lore" style="font-size: 18px; color: #E6DAC6">{{ r.intro }}</p>
            </div>
            <div style="position: absolute; right: 20px; bottom: 20px; display: flex; gap: 8px">
              <button class="ib" style="background: rgba(10,9,8,.8)" :aria-label="'Raça anterior: ' + viz(-1).nome" @click="ir(viz(-1).id)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
              <button class="ib" style="background: rgba(10,9,8,.8)" :aria-label="'Próxima raça: ' + viz(1).nome" @click="ir(viz(1).id)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
            </div>
          </section>

          <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch">
            <section class="pn metal" style="flex: 2 1 520px; padding: 26px; display: flex; flex-direction: column; gap: 18px; min-width: 0" aria-label="Resumo de jogo">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap">
                <h2 class="hc" style="font-size: 24px">Resumo de jogo</h2>
                <span class="mono mut" style="font-size: 14px">GUIA DO COMBATENTE · CAP. 3</span>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 8px">
                <span v-for="c in chipsAtr(r)" :key="c.txt" class="chip" :class="c.neg ? 'neg' : r.acento.chip">{{ c.txt }}</span>
                <span v-if="r.ajusteNota" class="chip" :class="r.acento.chip">{{ r.ajusteNota.toUpperCase() }}</span>
                <span class="chip">{{ desl(r) }}</span>
                <span v-if="r.deslNota" class="chip">{{ r.deslNota.toUpperCase() }}</span>
                <span v-for="s in r.pericias" :key="s" class="chip">{{ PERICIA[s].nome }}</span>
                <span class="chip ouro">HONRA INICIAL {{ r.honra > 0 ? '+' : '' }}{{ r.honra }}</span>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 20px">
                <div style="flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px">
                  <span class="eb c-praetor">Forças</span>
                  <p v-for="t in r.fortes" :key="t.nome" style="font-size: 17px"><b><Termo :titulo="t.nome" :texto="t.texto" fonte="Guia do Combatente, cap. 3">{{ t.nome }}</Termo>.</b> {{ t.resumo }}</p>
                </div>
                <div style="width: 1px; background: var(--linha)"></div>
                <div style="flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px">
                  <span class="eb c-alerta">Fraquezas</span>
                  <p v-for="t in r.fracos" :key="t.nome" style="font-size: 17px"><b><Termo :titulo="t.nome" :texto="t.texto" fonte="Guia do Combatente, cap. 3">{{ t.nome }}</Termo>.</b> {{ t.resumo }}</p>
                </div>
              </div>
              <div class="hr"></div>
              <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
                <button class="btn btn-p btn-lg" @click="escolher">Escolher esta raça</button>
                <button class="btn btn-s on-carvao" @click="gaveta = true">Ver dossiê completo</button>
                <button class="btn btn-g" @click="comparar = comparar ? null : viz(1).id">{{ comparar ? 'Fechar comparação' : 'Comparar' }}</button>
              </div>
            </section>

            <aside style="flex: 1 1 280px; display: flex; flex-direction: column; gap: 16px">
              <a href="/recrutamento/origens" class="pn heat" style="display: flex; flex-direction: column; min-height: 220px; justify-content: flex-end">
                <span style="position: absolute; inset: 0"><Arte :src="origem.img" :alt="origem.nome" :w="1600" :h="900" /></span>
                <div class="fade-b"></div>
                <div style="position: relative; padding: 18px; display: flex; flex-direction: column; gap: 4px">
                  <span class="eb">Origem automática</span>
                  <h3 class="hc" style="font-size: 26px">{{ origem.nome }}</h3>
                  <p class="lore" style="font-size: 15px; font-style: italic">{{ r.pergunta }}</p>
                </div>
              </a>
              <div class="pn poco" style="padding: 18px; display: flex; flex-direction: column; gap: 10px">
                <span class="eb">Combina com</span>
                <div style="display: flex; flex-wrap: wrap; gap: 6px"><span v-for="c in r.combina" :key="c" class="chip">{{ c }}</span></div>
                <div class="hr"></div>
                <span class="eb">Comparar lado a lado</span>
                <div style="display: flex; gap: 6px; flex-wrap: wrap">
                  <button v-for="x in RACAS.filter((y) => y.id !== r.id)" :key="x.id" class="btn btn-s btn-sm" :style="comparar === x.id ? 'color: var(--brasa)' : ''" :aria-pressed="comparar === x.id" @click="comparar = comparar === x.id ? null : x.id">× {{ x.curto }}</button>
                </div>
              </div>
            </aside>
          </div>

          <section v-if="outra" class="pn poco e2" style="padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Comparação lado a lado">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px">
              <h2 class="hc" style="font-size: 22px">{{ r.curto }} × {{ outra.curto }}</h2>
              <span class="mut" style="font-size: 15px">diferenças em brasa</span>
            </div>
            <div style="display: grid; grid-template-columns: minmax(90px, auto) 1fr 1fr; gap: 6px 14px; align-items: center; font-size: 16px">
              <span></span><b class="hc" :style="{ color: r.acento.cor }">{{ r.curto }}</b><b class="hc" :style="{ color: outra.acento.cor }">{{ outra.curto }}</b>
              <template v-for="a in ATRS" :key="a">
                <span class="eb">{{ a }}</span>
                <span class="mono" :class="{ 'c-brasa': dif(a) }">{{ r.ajustes[a] ? (r.ajustes[a]! > 0 ? '+' : '−') + Math.abs(r.ajustes[a]!) : '—' }}</span>
                <span class="mono" :class="{ 'c-brasa': dif(a) }">{{ outra.ajustes[a] ? (outra.ajustes[a]! > 0 ? '+' : '−') + Math.abs(outra.ajustes[a]!) : '—' }}</span>
              </template>
              <span class="eb">Desl.</span><span class="mono" :class="{ 'c-brasa': r.desl !== outra.desl }">{{ String(r.desl).replace('.', ',') }} m</span><span class="mono" :class="{ 'c-brasa': r.desl !== outra.desl }">{{ String(outra.desl).replace('.', ',') }} m</span>
              <span class="eb">Origem</span><span>{{ ORIGEM[r.origem].nome }}</span><span>{{ ORIGEM[outra.origem].nome }}</span>
              <span class="eb">Honra</span><span class="mono" :class="{ 'c-brasa': r.honra !== outra.honra }">{{ r.honra }}</span><span class="mono" :class="{ 'c-brasa': r.honra !== outra.honra }">{{ outra.honra }}</span>
              <span class="eb">Perícias</span><span>{{ r.pericias.map((s) => PERICIA[s].nome).join(', ') }}</span><span>{{ outra.pericias.map((s) => PERICIA[s].nome).join(', ') }}</span>
              <span class="eb c-praetor">Forças</span><span>{{ r.fortes.map((t) => t.nome).join(' · ') }}</span><span>{{ outra.fortes.map((t) => t.nome).join(' · ') }}</span>
              <span class="eb c-alerta">Fraquezas</span><span>{{ r.fracos.map((t) => t.nome).join(' · ') }}</span><span>{{ outra.fracos.map((t) => t.nome).join(' · ') }}</span>
            </div>
          </section>
        </div>
      </div>
    </main>

    <Gaveta v-if="gaveta" :rotulo="'Dossiê completo'" :cor="r.acento.cor" @fechar="gaveta = false">
      <h2 class="dsp" style="font-size: 56px">{{ r.nome }}</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 8px"><span class="chip">{{ r.tipo }}</span><span class="chip">{{ r.tamanho }}</span><span class="chip">{{ r.idiomas }}</span></div>
      <p v-for="l in r.lore" :key="l" class="lore" style="font-size: 17px">{{ l }}</p>
      <div class="orn"><i></i></div>
      <span class="eb c-praetor">Todos os traços</span>
      <p v-for="t in r.fortes" :key="t.nome" style="font-size: 16px"><b>{{ t.nome }}.</b> {{ t.texto }}</p>
      <span class="eb c-alerta">Pontos fracos</span>
      <p v-for="t in r.fracos" :key="t.nome" style="font-size: 16px"><b>{{ t.nome }}.</b> {{ t.texto }}</p>
      <span class="eb c-alerta">Como se joga</span>
      <p style="font-size: 16px">{{ r.comoJoga }}</p>
      <button class="btn btn-p btn-lg" @click="escolher">Escolher esta raça</button>
    </Gaveta>
  </div>
</template>
