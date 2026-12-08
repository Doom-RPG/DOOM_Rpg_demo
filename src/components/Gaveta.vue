<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Gaveta de detalhe: abre pela direita, 40% da tela (100% no celular), fecha com Esc.
 * Vai para o <body> (Teleport): a página tem o próprio contexto de empilhamento e a barra do site ficaria por cima.
 */
defineProps<{ rotulo: string; cor?: string }>()
const emit = defineEmits<{ fechar: [] }>()
const tecla = (e: KeyboardEvent) => e.key === 'Escape' && emit('fechar')
onMounted(() => window.addEventListener('keydown', tecla))
onBeforeUnmount(() => window.removeEventListener('keydown', tecla))
</script>

<template>
  <Teleport to="body">
    <div class="gv-veu" @click="emit('fechar')"></div>
    <aside class="gv pa" role="dialog" aria-modal="true" :aria-label="rotulo">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px">
        <span class="eb" :style="{ color: cor ?? 'var(--cinza)' }">{{ rotulo }}</span>
        <button class="ib" aria-label="Fechar (Esc)" @click="emit('fechar')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
      </div>
      <slot />
    </aside>
  </Teleport>
</template>
