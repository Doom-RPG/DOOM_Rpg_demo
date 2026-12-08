<script setup lang="ts">
import { store } from '@/store'

/** Estado E-06 (Restrito ao Comando): área do Mestre, com o caminho para entrar. */
</script>

<template>
  <div class="pn metal e-sangue" style="padding: 24px; display: flex; flex-wrap: wrap; align-items: center; gap: 24px">
    <span class="tag" style="font-size: 18px; min-height: 40px; padding: 0 18px; letter-spacing: .28em">Comando</span>
    <div style="display: flex; flex-direction: column; gap: 10px; flex: 1 1 260px">
      <b class="hc" style="font-size: 22px">Área do Mestre. Identifique-se.</b>
      <span class="mut" style="font-size: 15px">O Escriba e as estatísticas de inimigos só chegam a quem entrou como Mestre.</span>
      <button class="btn btn-s" style="align-self: flex-start" @click="store.papel = 'mestre'">Entrar como Mestre</button>
    </div>
  </div>
</template>
