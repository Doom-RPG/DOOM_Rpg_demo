<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { store, avisar } from '@/store'

const route = useRoute()
const mais = ref(false)
watch(() => route.fullPath, () => (mais.value = false))
const em = (p: string) => (route.path.startsWith(p) ? 'on' : '')

function alternarPapel() {
  store.papel = store.papel === 'mestre' ? 'jogador' : 'mestre'
  avisar(store.papel === 'mestre' ? 'Acesso de comando liberado.' : 'Sessão de jogador.')
}
</script>

<template>
  <div v-if="mais" class="gv-veu" @click="mais = false"></div>
  <div v-if="mais" style="position: fixed; left: 0; right: 0; bottom: 74px; z-index: 41; background: #0B0A09; border-top: 1px solid var(--sangue); padding: 16px; display: flex; flex-direction: column; gap: 8px" role="dialog" aria-label="Mais portas">
    <router-link class="btn btn-s btn-w" to="/">Terminal</router-link>
    <router-link class="btn btn-s btn-w" to="/combatentes">Meus Combatentes</router-link>
    <router-link class="btn btn-s btn-w" to="/arquivos">Arquivos</router-link>
    <router-link v-if="store.papel === 'mestre'" class="btn btn-s btn-w" to="/comando">Comando</router-link>
    <button class="btn btn-g btn-w" @click="alternarPapel">Perfil: {{ store.papel }} · trocar</button>
  </div>
  <nav class="mnav" aria-label="Navegação principal">
    <router-link to="/recrutamento" :class="em('/recrutamento')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2v5M12 17v5M2 12h5M17 12h5M12 9v6M9 12h6" /></svg>Recrutar</router-link>
    <router-link to="/livro" :class="em('/livro')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3Z" /><path d="M12 6v13" /></svg>Livro</router-link>
    <router-link to="/cronica" :class="em('/cronica')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 21V3h13l-3 4.5L18 12H5" /></svg>Crônica</router-link>
    <router-link to="/codex" :class="em('/codex')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2 21 7v10l-9 5-9-5V7Z" /><path d="m3 7 9 5 9-5M12 12v10" /></svg>Codex</router-link>
    <a href="#" :class="mais ? 'on' : ''" @click.prevent="mais = !mais"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>Mais</a>
  </nav>
</template>
