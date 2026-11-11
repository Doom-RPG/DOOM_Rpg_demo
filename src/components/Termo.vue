<script setup lang="ts">
import { ref } from 'vue'
import { REGRAS } from '@/rules/dados'

/** Termo de jogo com cartão de regra: abre ao passar o mouse, focar ou tocar. */
const props = defineProps<{ id?: string; titulo?: string; texto?: string; fonte?: string }>()
const aberto = ref(false)
const r = props.id ? REGRAS[props.id] : null
</script>

<template>
  <span class="term-w" @mouseenter="aberto = true" @mouseleave="aberto = false">
    <span class="term" tabindex="0" role="button" :aria-expanded="aberto" @click.stop="aberto = !aberto" @focus="aberto = true" @blur="aberto = false" @keydown.esc="aberto = false"><slot /></span>
    <span v-if="aberto" class="rc" role="tooltip">
      <h5>{{ titulo ?? r?.titulo }}</h5>
      <p>{{ texto ?? r?.texto }}</p>
      <span class="src" style="display: block">{{ fonte ?? r?.fonte }}</span>
    </span>
  </span>
</template>
