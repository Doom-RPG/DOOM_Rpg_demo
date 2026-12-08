<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { REGRAS } from '@/rules/dados'
import { posicionarCartao, type Posicao } from '@/lib/posicionar'

/**
 * Termo de jogo com cartão de regra: abre ao passar o mouse, focar ou tocar.
 * O cartão vai para o <body> (Teleport) em position: fixed, então nunca fica preso no corte da página;
 * vira para cima sem espaço, encosta nas margens de 12 px, rola se for alto e, no celular, abre como folha no rodapé.
 */
const props = defineProps<{ id?: string; titulo?: string; texto?: string; fonte?: string }>()
const r = props.id ? REGRAS[props.id] : null
const aberto = ref(false)
const fixo = ref(false)
const celular = ref(false)
const gatilho = ref<HTMLElement | null>(null)
const cartao = ref<HTMLElement | null>(null)
const pos = ref<Posicao | null>(null)
const uid = 'rc-' + Math.random().toString(36).slice(2, 8)

const estilo = computed(() => {
  if (celular.value) return { position: 'fixed', left: '0px', right: '0px', bottom: '0px', zIndex: 70 } as Record<string, string | number>
  const p = pos.value
  return {
    position: 'fixed', zIndex: 70, top: (p?.top ?? -9999) + 'px', left: (p?.left ?? 0) + 'px',
    width: (p?.largura ?? 300) + 'px', maxHeight: (p?.maxAltura ?? 400) + 'px', overflowY: 'auto',
  } as Record<string, string | number>
})

function posicionar() {
  if (!aberto.value || celular.value || !gatilho.value) return
  const g = gatilho.value.getBoundingClientRect()
  const c = cartao.value?.getBoundingClientRect()
  pos.value = posicionarCartao(g, { largura: 300, altura: Math.max(c?.height ?? 0, 120) }, { largura: window.innerWidth, altura: window.innerHeight })
}
function aoTeclar(e: KeyboardEvent) {
  if (e.key === 'Escape') fechar()
}
function aoTocarFora(e: Event) {
  const alvo = e.target as Node | null
  if (alvo && (gatilho.value?.contains(alvo) || cartao.value?.contains(alvo))) return
  fechar()
}
function ligar() {
  window.addEventListener('scroll', posicionar, true)
  window.addEventListener('resize', posicionar)
  document.addEventListener('keydown', aoTeclar)
  document.addEventListener('pointerdown', aoTocarFora)
}
function desligar() {
  window.removeEventListener('scroll', posicionar, true)
  window.removeEventListener('resize', posicionar)
  document.removeEventListener('keydown', aoTeclar)
  document.removeEventListener('pointerdown', aoTocarFora)
}
async function abrir(porClique = false) {
  if (porClique) fixo.value = true
  if (aberto.value) return
  celular.value = window.innerWidth <= 767
  aberto.value = true
  ligar()
  posicionar()
  await nextTick()
  posicionar()
}
function fechar() {
  if (!aberto.value) return
  aberto.value = false
  fixo.value = false
  desligar()
}
function alternar() {
  if (aberto.value && fixo.value) fechar()
  else abrir(true)
}
const sair = () => {
  if (!fixo.value && !celular.value) fechar()
}
onBeforeUnmount(desligar)
</script>

<template>
  <span class="term-w" @mouseenter="abrir()" @mouseleave="sair">
    <span ref="gatilho" class="term" tabindex="0" role="button" :aria-expanded="aberto" :aria-controls="aberto ? uid : undefined" @click.stop="alternar" @focus="abrir()" @blur="sair" @keydown.esc="fechar"><slot /></span>
    <Teleport to="body">
      <span v-if="aberto" :id="uid" ref="cartao" class="rc pa flutuante" :class="{ folha: celular, acima: !celular && pos?.acima }" :role="celular ? 'dialog' : 'tooltip'" :aria-label="celular ? (titulo ?? r?.titulo) : undefined" :style="estilo">
        <h5>{{ titulo ?? r?.titulo }}</h5>
        <p>{{ texto ?? r?.texto }}</p>
        <span class="src" style="display: block">{{ fonte ?? r?.fonte }}</span>
        <button v-if="celular" type="button" class="btn btn-s btn-sm btn-w" style="margin-top: 12px" @click="fechar">Fechar</button>
      </span>
    </Teleport>
  </span>
</template>
