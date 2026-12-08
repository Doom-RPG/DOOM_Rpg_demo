<script setup lang="ts">
import { ref, watch } from 'vue'
import { urlMidia } from '@/lib/midia'

/** Imagem guardada no IndexedDB (capas e imagens dos capítulos, artes do Codex), com estado de carregando e de erro. */
const props = withDefaults(defineProps<{ id: string | null; alt?: string; fit?: 'cover' | 'contain' }>(), { alt: '', fit: 'cover' })
const url = ref<string | null>(null)
const estado = ref<'carregando' | 'ok' | 'erro'>('carregando')
watch(
  () => props.id,
  async (id) => {
    estado.value = 'carregando'
    url.value = await urlMidia(id).catch(() => null)
    estado.value = url.value ? 'ok' : 'erro'
  },
  { immediate: true },
)
</script>

<template>
  <img v-if="estado === 'ok'" class="img" :src="url!" :alt="alt" loading="lazy" decoding="async" :style="{ objectFit: fit }" @error="estado = 'erro'" />
  <span v-else-if="estado === 'carregando'" class="sk img" aria-hidden="true"></span>
  <span v-else class="arte-falha img" role="img" :aria-label="alt ? `${alt} (imagem indisponível)` : 'Imagem indisponível'" style="background: #141110"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 5h16v14H4Z" /><path d="m4 16 5-5 4 4 3-3 4 4" /></svg></span>
</template>
