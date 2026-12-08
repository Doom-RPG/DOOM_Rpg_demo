import { h, type Component } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import Dual from '@/components/Dual.vue'
import { store } from '@/store'

// telas do design que continuam como artboards (biblioteca do sistema): desktop + celular
import Estados from '@/artboards/Estados.vue'
import EstadosMobile from '@/artboards/EstadosMobile.vue'
import Componentes from '@/artboards/Componentes.vue'

const dual = (desktop: Component, mobile: Component) => ({ render: () => h(Dual, { desktop, mobile }) })

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: () => import('@/pages/Terminal.vue') },
    { path: '/recrutamento', component: () => import('@/pages/Recrutamento.vue') },
    { path: '/recrutamento/racas', redirect: '/recrutamento/racas/humano' },
    { path: '/recrutamento/racas/:id', component: () => import('@/pages/Raca.vue') },
    { path: '/recrutamento/origens', component: () => import('@/pages/Origens.vue') },
    { path: '/recrutamento/classes', redirect: '/recrutamento/classes/fuzileiro' },
    { path: '/recrutamento/classes/:id', component: () => import('@/pages/Classe.vue') },
    {
      path: '/recrutamento/jornada',
      component: () => import('@/pages/Jornada.vue'),
      meta: { bare: true },
      // sem rascunho não há Jornada: volta ao Dossiê
      beforeEnter: () => (store.rascunho ? true : '/recrutamento'),
    },
    { path: '/combatentes', component: () => import('@/pages/Combatentes.vue') },
    { path: '/combatentes/:id', component: () => import('@/pages/Ficha.vue') },
    { path: '/combatentes/:id/interludio', component: () => import('@/pages/Interludio.vue') },
    { path: '/cronica', component: () => import('@/pages/Cronica.vue') },
    { path: '/livro', component: () => import('@/pages/Livro.vue') },
    { path: '/livro/:ato/:capitulo', component: () => import('@/pages/LivroCapitulo.vue') },
    { path: '/arquivos', component: () => import('@/pages/Arquivos.vue') },
    { path: '/codex', component: () => import('@/pages/Codex.vue') },
    { path: '/comando', component: () => import('@/pages/Comando.vue') },
    { path: '/comando/notas', component: () => import('@/pages/EscribaNotas.vue') },
    { path: '/comando/revisao', component: () => import('@/pages/EscribaRevisao.vue') },
    { path: '/sistema/componentes', component: Componentes },
    { path: '/sistema/estados', component: dual(Estados, EstadosMobile) },
    { path: '/:resto(.*)*', component: () => import('@/pages/NaoEncontrado.vue') },
  ],
})
