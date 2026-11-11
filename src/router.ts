import { h, type Component } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import Dual from '@/components/Dual.vue'
import { store } from '@/store'

// telas do design (artboards convertidos): desktop + celular
import Cronica from '@/artboards/Cronica.vue'
import CronicaMobile from '@/artboards/CronicaMobile.vue'
import LivroEstante from '@/artboards/LivroEstante.vue'
import LivroEstanteMobile from '@/artboards/LivroEstanteMobile.vue'
import LivroCapitulo from '@/artboards/LivroCapitulo.vue'
import LivroCapituloMobile from '@/artboards/LivroCapituloMobile.vue'
import ComandoNota from '@/artboards/ComandoNota.vue'
import ComandoNotaMobile from '@/artboards/ComandoNotaMobile.vue'
import ComandoRevisao from '@/artboards/ComandoRevisao.vue'
import ComandoRevisaoMobile from '@/artboards/ComandoRevisaoMobile.vue'
import Codex from '@/artboards/Codex.vue'
import CodexMobile from '@/artboards/CodexMobile.vue'
import Estados from '@/artboards/Estados.vue'
import EstadosMobile from '@/artboards/EstadosMobile.vue'
import Componentes from '@/artboards/Componentes.vue'

const dual = (desktop: Component, mobile: Component) => ({ render: () => h(Dual, { desktop, mobile }) })

export const router = createRouter({
  history: createWebHistory(),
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
    { path: '/cronica', component: dual(Cronica, CronicaMobile) },
    { path: '/livro', component: dual(LivroEstante, LivroEstanteMobile) },
    { path: '/livro/:ato/:capitulo', component: dual(LivroCapitulo, LivroCapituloMobile) },
    { path: '/arquivos', component: () => import('@/pages/Arquivos.vue') },
    { path: '/codex', component: dual(Codex, CodexMobile) },
    { path: '/comando', component: () => import('@/pages/Comando.vue') },
    { path: '/comando/notas', component: dual(ComandoNota, ComandoNotaMobile) },
    { path: '/comando/revisao', component: dual(ComandoRevisao, ComandoRevisaoMobile) },
    { path: '/sistema/componentes', component: Componentes },
    { path: '/sistema/estados', component: dual(Estados, EstadosMobile) },
    { path: '/:resto(.*)*', component: () => import('@/pages/NaoEncontrado.vue') },
  ],
})
