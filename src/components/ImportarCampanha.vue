<script setup lang="ts">
import { ref } from 'vue'
import { avisar } from '@/store'
import { importarCampanha } from '@/lib/pacote'

/** Botão para o jogador carregar o arquivo da campanha que o Mestre exportou (capítulos, imagens e Codex). */
withDefaults(defineProps<{ rotulo?: string; classe?: string }>(), { rotulo: 'Importar arquivo do Mestre', classe: 'btn btn-s btn-sm on-carvao' })
const ocupado = ref(false)
async function importar(e: Event) {
  const alvo = e.target as HTMLInputElement
  const f = alvo.files?.[0]
  if (!f) return
  ocupado.value = true
  try {
    const r = await importarCampanha(JSON.parse(await f.text()))
    avisar(`Campanha atualizada: ${r.capitulos} capítulo(s), ${r.codex} arquivo(s) do Codex.`)
  } catch (err) {
    avisar(err instanceof Error ? err.message : 'Arquivo inválido.', true)
  } finally {
    ocupado.value = false
    alvo.value = ''
  }
}
</script>

<template>
  <label :class="classe" style="cursor: pointer" :aria-busy="ocupado">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4v12M7 11l5 5 5-5" /><path d="M4 20h16" /></svg>{{ ocupado ? 'Importando…' : rotulo }}
    <input type="file" accept="application/json,.json" class="vh" aria-label="Importar campanha" :disabled="ocupado" @change="importar" />
  </label>
</template>
