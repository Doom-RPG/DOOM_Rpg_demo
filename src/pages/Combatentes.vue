<script setup lang="ts">
import { computed } from 'vue'
import { store, niveisPendentes } from '@/store'
import { derivar, rotulo, sinal } from '@/rules/motor'
import Retrato from '@/components/Retrato.vue'

const fichas = computed(() => store.combatentes.map((p) => ({ p, d: derivar(p), pend: niveisPendentes(p) })))
</script>

<template>
  <div class="pa pg">
    <div class="atmo"></div>
    <main class="wrap z" style="padding-top: 20px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 22px">
      <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><b>MEUS COMBATENTES</b></nav>
      <div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
        <h1 class="dsp dsp-fluid">Meus Combatentes</h1>
        <a class="btn btn-p" href="/recrutamento">Novo combatente</a>
      </div>

      <div v-if="!fichas.length && !store.rascunho" class="drop" style="min-height: 280px; padding: 24px">
        <svg width="54" height="64" viewBox="0 0 54 64" aria-hidden="true"><path d="M27 6c6 0 10 5 10 11s-4 12-10 12-10-6-10-12S21 6 27 6Zm-15 30c4-3 9-4 15-4s11 1 15 4c5 4 8 10 8 18v10H4V54c0-8 3-14 8-18Z" fill="#2A2523" /></svg>
        <span class="hc" style="font-size: 22px; color: var(--osso)">Nenhum combatente registrado.</span>
        <span style="font-size: 16px">O Inferno não espera. Registre seu combatente.</span>
        <a class="btn btn-p" href="/recrutamento">Comece a sua Jornada</a>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(380px, 100%), 1fr)); gap: 16px">
        <a v-for="f in fichas" :key="f.p.id" :href="'/combatentes/' + f.p.id" class="pn metal heat" style="display: flex; gap: 18px; padding: 14px; align-items: center">
          <Retrato :p="f.p" style="width: 110px; height: 136px; flex: none" />
          <div style="display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap"><h2 class="hc" style="font-size: 24px">{{ f.p.nome }}</h2><span class="tag" :class="f.p.status === 'aprovado' ? 'ok' : 'gold'">{{ f.p.status === 'aprovado' ? 'Aprovado' : 'Aguardando o Mestre' }}</span></div>
            <p class="mut" style="font-size: 16px">{{ f.d.rotulo }}</p>
            <div style="display: flex; gap: 8px; flex-wrap: wrap"><span class="chip">NÍVEL {{ f.p.nivel }}</span><span class="chip">PV {{ f.p.estado.pv }}/{{ f.d.pvMax }}</span><span class="chip ouro">Honra {{ sinal(f.p.honra) }} · {{ f.d.honra.faixa }}</span></div>
            <span v-if="f.pend" class="live" style="color: #EBC25E">Interlúdio: +{{ f.pend }}</span>
          </div>
        </a>
        <a v-if="store.rascunho" href="/recrutamento/jornada" class="pn metal heat" style="display: flex; gap: 18px; padding: 14px; align-items: center">
          <Retrato :p="store.rascunho" style="width: 110px; height: 136px; flex: none" />
          <div style="display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px"><h2 class="hc mut" style="font-size: 24px">{{ store.rascunho.nome || 'Sem nome' }}</h2><span class="tag dim">Rascunho</span></div>
            <p class="mut" style="font-size: 16px">{{ rotulo(store.rascunho) || 'Raça a definir' }} · passo {{ store.rascunho.passo }}</p>
            <span style="font-weight: 700; font-size: 15px; letter-spacing: .14em; text-transform: uppercase">Continuar de onde parou ›</span>
          </div>
        </a>
      </div>
    </main>
  </div>
</template>
