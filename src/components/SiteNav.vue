<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { store, avisar } from '@/store'

const router = useRouter()
const busca = ref('')
const campo = ref<HTMLInputElement | null>(null)

function buscar() {
  router.push({ path: '/arquivos', query: busca.value.trim() ? { q: busca.value.trim() } : {} })
}
function alternarPapel() {
  store.papel = store.papel === 'mestre' ? 'jogador' : 'mestre'
  avisar(store.papel === 'mestre' ? 'Acesso de comando liberado.' : 'Sessão de jogador.')
}
defineExpose({ focar: () => campo.value?.focus() })
</script>

<template>
  <header class="nav">
    <router-link class="brand home" to="/" aria-label="Portal Argent, voltar ao Terminal">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 2 31 10v14L17 32 3 24V10Z" fill="none" stroke="#8B0F0C" stroke-width="2" /><path d="M17 8 25 13v8l-8 5-8-5v-8Z" fill="none" stroke="#E8DCC8" stroke-width="1.6" /><path d="M17 11v12M13 15l4 4 4-4" fill="none" stroke="#C9962A" stroke-width="2" /></svg>
      <b>Portal Argent</b>
    </router-link>
    <nav class="navl" aria-label="Portas do site">
      <router-link to="/recrutamento">Recrutamento</router-link>
      <router-link to="/livro"><span v-if="store.campanha.aoVivo" class="dot" aria-hidden="true"></span>Livro</router-link>
      <router-link to="/cronica">Crônica</router-link>
      <router-link to="/arquivos">Arquivos</router-link>
      <router-link to="/codex">Codex</router-link>
      <router-link to="/combatentes">Meus Combatentes</router-link>
      <router-link v-if="store.papel === 'mestre'" to="/comando" class="c-alerta">Comando</router-link>
    </nav>
    <label class="srch">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21" /></svg>
      <input ref="campo" v-model="busca" type="search" placeholder="Vasculhar os arquivos…" aria-label="Busca global" @keydown.enter="buscar" />
      <span class="kbd">/</span>
    </label>
    <button class="ib" :aria-label="store.som ? 'Som ligado' : 'Som desligado'" :aria-pressed="store.som" @click="store.som = !store.som">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4Z" /><path v-if="!store.som" d="m16 9 5 6M21 9l-5 6" /><path v-else d="M16 9c1.5 1.5 1.5 4.5 0 6M19 6c3 3 3 9 0 12" /></svg>
    </button>
    <button class="ib" :aria-label="'Perfil: ' + store.papel" :style="store.papel === 'mestre' ? 'border-color: var(--sangue); color: var(--alerta)' : ''" @click="alternarPapel">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 9V6l4-3 4 3v3l-4 3Z" /><path d="M5 21v-3l4-3h6l4 3v3" /></svg>
    </button>
  </header>
</template>
