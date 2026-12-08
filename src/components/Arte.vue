<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { arte } from '@/lib/arte'

/**
 * Imagem de public/ carregada direito: endereço com BASE_URL, largura e altura (sem pular o layout),
 * loading="lazy" e um ícone no lugar se o arquivo falhar.
 * `poco`: arte de arma/item sobre fundo liso #1F2024, com object-fit: contain (nunca estica nem corta).
 */
const props = withDefaults(
  defineProps<{ src?: string | null; alt?: string; w?: number; h?: number; fit?: 'cover' | 'contain'; pos?: string; poco?: boolean; eager?: boolean }>(),
  { src: null, alt: '', w: 850, h: 380, fit: 'cover', pos: '50% 50%', poco: false, eager: false },
)
const falhou = ref(false)
watch(() => props.src, () => (falhou.value = false))
const url = computed(() => arte(props.src))
</script>

<template>
  <span v-if="poco" class="poco-arma" style="width: 100%; height: 100%">
    <img v-if="url && !falhou" :src="url" :alt="alt" :width="w" :height="h" :loading="eager ? 'eager' : 'lazy'" decoding="async" @error="falhou = true" />
    <span v-else class="arte-falha" role="img" :aria-label="alt || 'Imagem indisponível'"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9h13l3-2h2v6h-2l-3-2H9v6H6v-6H3Z" /></svg></span>
  </span>
  <img v-else-if="url && !falhou" class="img" :src="url" :alt="alt" :width="w" :height="h" :loading="eager ? 'eager' : 'lazy'" decoding="async" :style="{ objectFit: fit, objectPosition: pos }" @error="falhou = true" />
  <span v-else class="arte-falha img" role="img" :aria-label="alt || 'Imagem indisponível'" style="background: #141110"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 5h16v14H4Z" /><path d="m4 16 5-5 4 4 3-3 4 4" /><circle cx="15.5" cy="9" r="1.5" /></svg></span>
</template>
