<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ARMAS, CLASSE, CLASSES, NOME_ATR, PERICIA, type ClasseId } from '@/rules/dados'
import { aplicarClasse, rascunhoAtual } from '@/lib/jornada'
import Arte from '@/components/Arte.vue'
import Gaveta from '@/components/Gaveta.vue'
import NaoEncontrado from './NaoEncontrado.vue'

const route = useRoute()
const router = useRouter()
const c = computed(() => CLASSE[route.params.id as ClasseId])
const i = computed(() => CLASSES.findIndex((x) => x.id === c.value?.id))
const gaveta = ref(false)
const comparar = ref<ClasseId | null>(null)
const outra = computed(() => (comparar.value ? CLASSE[comparar.value] : null))
const viz = (d: number) => CLASSES[(i.value + d + CLASSES.length) % CLASSES.length]
const ir = (id: string) => router.push('/recrutamento/classes/' + id)
const pericias = (x: typeof c.value) => (x.pericias.length === 18 ? 'Quaisquer' : x.pericias.map((s) => PERICIA[s].nome).join(', '))

function escolher() {
  aplicarClasse(rascunhoAtual(), c.value.id)
  router.push('/recrutamento/jornada')
}
</script>

<template>
  <NaoEncontrado v-if="!c" />
  <div v-else class="pa pg">
    <div class="atmo"></div>
    <main class="wrap z" style="padding-top: 20px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 18px">
      <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><a href="/recrutamento">RECRUTAMENTO</a><span>›</span><a href="/recrutamento/classes/fuzileiro">CLASSES</a><span>›</span><b>{{ c.nome.toUpperCase() }}</b></nav>

      <div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
        <aside style="flex: 0 1 260px; min-width: 220px; display: flex; flex-direction: column; gap: 12px" aria-label="Lista de classes">
          <span class="eb">Classes · {{ CLASSES.length }}</span>
          <ul style="display: flex; flex-direction: column; gap: 2px">
            <li v-for="x in CLASSES" :key="x.id">
              <a :href="'/recrutamento/classes/' + x.id" :aria-current="x.id === c.id ? 'page' : undefined" style="display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 12px" :style="x.id === c.id ? 'color: var(--osso); background: linear-gradient(90deg, rgba(179,32,27,.2), transparent); box-shadow: inset 2px 0 0 var(--uac)' : 'color: var(--cinza)'">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="flex: none"><path :d="x.icone" /></svg>
                <span style="font-weight: 700; font-size: 16px; letter-spacing: .08em; text-transform: uppercase">{{ x.nome }}</span>
              </a>
            </li>
          </ul>
        </aside>

        <div style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
          <section class="pn e-sangue" style="--cut: 24px; min-height: 300px; aspect-ratio: 850 / 380; max-height: 460px; display: flex; flex-direction: column; justify-content: flex-end" aria-label="Apresentação">
            <span style="position: absolute; inset: 0"><Arte :key="c.id" :src="c.imgArte" :alt="`Arte da classe ${c.nome}`" pos="60% 30%" eager /></span>
            <div class="fade-l"></div>
            <div style="position: relative; padding: clamp(20px, 4vw, 36px) clamp(18px, 4vw, 40px); display: flex; flex-direction: column; gap: 14px; max-width: 640px">
              <span class="eb c-ouro">{{ c.papel }} · {{ i + 1 }} / {{ CLASSES.length }}</span>
              <h1 class="dsp" style="font-size: clamp(40px, 6.5vw, 84px); line-height: .9">{{ c.nome }}</h1>
              <p class="lore" style="font-size: 20px; color: #E6DAC6">{{ c.frase }}</p>
            </div>
            <div style="position: absolute; right: 20px; bottom: 20px; display: flex; gap: 8px">
              <button class="ib" style="background: rgba(10,9,8,.8)" :aria-label="'Classe anterior: ' + viz(-1).nome" @click="ir(viz(-1).id)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
              <button class="ib" style="background: rgba(10,9,8,.8)" :aria-label="'Próxima classe: ' + viz(1).nome" @click="ir(viz(1).id)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
            </div>
          </section>

          <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch">
            <section class="pn metal" style="flex: 2 1 520px; min-width: 0; padding: 26px; display: flex; flex-direction: column; gap: 18px" aria-label="Resumo de jogo">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap">
                <h2 class="hc" style="font-size: 24px">Resumo de jogo</h2>
                <span class="mono mut" style="font-size: 14px">GUIA DO COMBATENTE · CAP. 4</span>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 8px">
                <span class="chip ouro">DADO DE VIDA d{{ c.dv }}</span>
                <span class="chip">PRINCIPAL {{ c.principal.join(' / ') }}</span>
                <span class="chip">TR {{ c.tr.join(' · ') }}</span>
                <span class="chip">{{ c.nPericias }} PERÍCIAS</span>
                <span v-if="c.conj" class="chip urdak">CONJURA · {{ c.conj.atr }}</span>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 20px">
                <div style="flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px">
                  <span class="eb c-praetor">Primeiros níveis</span>
                  <p v-for="n in [1, 2, 3]" :key="n" style="font-size: 17px; display: flex; gap: 10px"><span class="mono c-ouro">NV {{ n }}</span><span>{{ c.niveis[n] }}</span></p>
                </div>
                <div style="width: 1px; background: var(--linha)"></div>
                <div style="flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px">
                  <span class="eb c-brasa">Gancho DOOM</span>
                  <p style="font-size: 17px"><b>{{ c.gancho.nome }}.</b> {{ c.gancho.texto }}</p>
                  <span class="eb">Arma inicial</span>
                  <p style="font-size: 17px">{{ c.kit.map((k) => ARMAS[k].nome).join(' · ') }}</p>
                </div>
              </div>
              <div class="hr"></div>
              <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
                <button class="btn btn-p btn-lg" @click="escolher">Escolher esta classe</button>
                <button class="btn btn-s on-carvao" @click="gaveta = true">Ver dossiê completo</button>
              </div>
            </section>

            <aside class="pn poco" style="flex: 1 1 280px; padding: 18px; display: flex; flex-direction: column; gap: 10px">
              <span class="eb">{{ c.subclasses.rotulo }} · {{ c.subclasses.nivel }}º nível</span>
              <div style="display: flex; flex-wrap: wrap; gap: 6px"><span v-for="s in c.subclasses.opcoes" :key="s" class="chip">{{ s }}</span></div>
              <div class="hr"></div>
              <span class="eb">Comparar lado a lado</span>
              <select class="inp" :value="comparar ?? ''" aria-label="Comparar com outra classe" @change="comparar = (($event.target as HTMLSelectElement).value || null) as ClasseId | null">
                <option value="">Nenhuma</option>
                <option v-for="x in CLASSES.filter((y) => y.id !== c.id)" :key="x.id" :value="x.id">{{ x.nome }}</option>
              </select>
            </aside>
          </div>

          <section v-if="outra" class="pn poco e2" style="padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Comparação lado a lado">
            <h2 class="hc" style="font-size: 22px">{{ c.nome }} × {{ outra.nome }}</h2>
            <div style="display: grid; grid-template-columns: minmax(90px, auto) 1fr 1fr; gap: 8px 14px; font-size: 16px">
              <span class="eb">Papel</span><span>{{ c.papel }}</span><span>{{ outra.papel }}</span>
              <span class="eb">Dado de Vida</span><span class="mono" :class="{ 'c-brasa': c.dv !== outra.dv }">d{{ c.dv }}</span><span class="mono" :class="{ 'c-brasa': c.dv !== outra.dv }">d{{ outra.dv }}</span>
              <span class="eb">Principal</span><span>{{ c.principal.map((a) => NOME_ATR[a]).join(', ') }}</span><span>{{ outra.principal.map((a) => NOME_ATR[a]).join(', ') }}</span>
              <span class="eb">TR</span><span class="mono">{{ c.tr.join(' · ') }}</span><span class="mono">{{ outra.tr.join(' · ') }}</span>
              <span class="eb">Armas</span><span>{{ c.armasTxt }}</span><span>{{ outra.armasTxt }}</span>
              <span class="eb">Conjuração</span><span>{{ c.conj ? c.conj.atr + ' · ' + c.conj.modo : 'Não conjura' }}</span><span>{{ outra.conj ? outra.conj.atr + ' · ' + outra.conj.modo : 'Não conjura' }}</span>
              <span class="eb c-brasa">Gancho</span><span>{{ c.gancho.nome }}</span><span>{{ outra.gancho.nome }}</span>
            </div>
          </section>
        </div>
      </div>
    </main>

    <Gaveta v-if="gaveta" rotulo="Dossiê completo" cor="var(--ouro)" @fechar="gaveta = false">
      <h2 class="dsp" style="font-size: 48px">{{ c.nome }}</h2>
      <p class="lore" style="font-size: 17px">{{ c.frase }}</p>
      <p style="font-size: 16px"><b>Perícias ({{ c.nPericias }}).</b> {{ pericias(c) }}</p>
      <p style="font-size: 16px"><b>Armas.</b> {{ c.armasTxt }}</p>
      <p style="font-size: 16px"><b>Kit inicial.</b> {{ c.kitTxt }}</p>
      <p v-if="c.conj" style="font-size: 16px"><b>Células Argent.</b> Atributo {{ NOME_ATR[c.conj.atr] }}; {{ c.conj.modo }}; desde o {{ c.conj.desde }}º nível.</p>
      <div class="orn"><i></i></div>
      <span class="eb c-praetor">Progressão 1–20</span>
      <p v-for="n in 20" :key="n" style="font-size: 15px; display: flex; gap: 10px"><span class="mono c-ouro" style="flex: none; width: 48px">NV {{ n }}</span><span>{{ c.niveis[n] }}</span></p>
      <button class="btn btn-p btn-lg" @click="escolher">Escolher esta classe</button>
    </Gaveta>
  </div>
</template>
