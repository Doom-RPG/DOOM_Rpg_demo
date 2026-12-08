<script setup lang="ts">
import { ORIGENS, RACA, type RacaId } from '@/rules/dados'
import Arte from '@/components/Arte.vue'
</script>

<template>
  <div class="pa pg">
    <div class="atmo"></div>
    <main class="wrap z" style="padding-top: 20px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 22px">
      <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><a href="/recrutamento">RECRUTAMENTO</a><span>›</span><b>ORIGENS</b></nav>
      <div style="display: flex; flex-direction: column; gap: 10px">
        <h1 class="dsp dsp-fluid">Origens</h1>
        <p class="lore" style="font-size: 20px; font-style: italic">Onde tudo começou. A raça decide; aqui você só lê o mundo.</p>
      </div>
      <section v-for="o in ORIGENS" :key="o.id" class="pn" style="--cut: 22px; min-height: 340px; display: flex; flex-direction: column; justify-content: flex-end" :aria-label="o.nome">
        <span style="position: absolute; inset: 0"><Arte :src="o.img" :alt="o.nome" :w="1600" :h="900" /></span>
        <div class="fade-l"></div>
        <div style="position: relative; padding: clamp(20px, 4vw, 34px); display: flex; flex-direction: column; gap: 12px; max-width: 720px">
          <span class="eb">{{ o.frase }}</span>
          <h2 class="dsp" style="font-size: clamp(40px, 6vw, 64px)">{{ o.nome }}</h2>
          <p v-for="t in o.texto" :key="t" class="lore" style="font-size: 17px; color: #E6DAC6">{{ t }}</p>
          <p class="lore" style="font-size: 16px; font-style: italic"><b class="eb" style="display: block">Para a sua história</b>{{ o.perguntas }}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
            <span class="eb">Quem começa aqui</span>
            <a v-for="r in o.racas" :key="r" class="chip" :class="RACA[r as RacaId].acento.chip" :href="'/recrutamento/racas/' + r" style="min-height: 44px">{{ RACA[r as RacaId].nome }} ›</a>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
