<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SiteNav from '@/components/SiteNav.vue'
import MobileNav from '@/components/MobileNav.vue'
import { useIsMobile } from '@/lib/viewport'
import { avisos } from '@/store'

const route = useRoute()
const router = useRouter()
const isMobile = useIsMobile()
const nav = ref<InstanceType<typeof SiteNav> | null>(null)

/** As telas vindas do design usam <a href>; aqui viram navegação do roteador. */
function aoClicar(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return
  const a = (e.target as HTMLElement).closest('a')
  const href = a?.getAttribute('href')
  if (!a || !href || a.target === '_blank' || a.hasAttribute('download')) return
  if (href === '#') return e.preventDefault()
  if (href.startsWith('/') && !href.startsWith('/img') && !href.startsWith('/docs')) {
    e.preventDefault()
    router.push(href)
  }
}
/** Atalho da busca global: "/" */
function aoTeclar(e: KeyboardEvent) {
  const alvo = e.target as HTMLElement
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(alvo.tagName)) {
    e.preventDefault()
    nav.value?.focar()
  }
}
onMounted(() => window.addEventListener('keydown', aoTeclar))
onBeforeUnmount(() => window.removeEventListener('keydown', aoTeclar))
</script>

<template>
  <div class="pa app" :class="{ 'is-m': isMobile && !route.meta.bare }" @click="aoClicar">
    <SiteNav v-if="!isMobile && !route.meta.bare" ref="nav" />
    <div class="view">
      <router-view :key="route.path" />
    </div>
    <MobileNav v-if="isMobile && !route.meta.bare" />
    <div class="toasts" aria-live="polite">
      <div v-for="a in avisos" :key="a.id" class="toast" :class="{ err: a.erro }" :role="a.erro ? 'alert' : 'status'">
        <span class="ic">
          <svg v-if="!a.erro" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 3 22 21H2Z" /><path d="M12 10v5M12 17v1" /></svg>
        </span>
        {{ a.texto }}
      </div>
    </div>
  </div>
</template>
