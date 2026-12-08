<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import type { Personagem } from '@/rules/motor'
import FichaImpressa from './FichaImpressa.vue'

/**
 * Botão "Imprimir dossiê": monta a Ficha de Combatente (Guia, Apêndice) no <body> e abre a impressão.
 * A folha de estilo de impressão (styles/impressao.css) esconde o resto do site enquanto imprime.
 */
const props = defineProps<{ p: Personagem; classe?: string }>()
const imprimindo = ref(false)
function terminar() {
  document.body.classList.remove('imprimindo-ficha')
  imprimindo.value = false
  window.removeEventListener('afterprint', terminar)
}
async function imprimir() {
  imprimindo.value = true
  await nextTick()
  document.body.classList.add('imprimindo-ficha')
  window.addEventListener('afterprint', terminar)
  window.print()
}
onBeforeUnmount(terminar)
defineExpose({ imprimir, props })
</script>

<template>
  <button type="button" :class="classe ?? 'btn btn-s'" @click="imprimir">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9V3h12v6" /><path d="M6 17H3V9h18v8h-3" /><path d="M6 14h12v7H6Z" /></svg>Imprimir dossiê
  </button>
  <Teleport to="body">
    <div v-if="imprimindo" class="ficha-impressa" aria-hidden="true"><FichaImpressa :p="p" /></div>
  </Teleport>
</template>
