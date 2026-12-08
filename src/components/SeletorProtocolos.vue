<script setup lang="ts">
import { computed, ref } from 'vue'
import { PROTOCOLO, PROTOCOLOS, TIPOS_PROTOCOLO, type Protocolo } from '@/rules/protocolos'
import { limitesProtocolos, listaProtocolos, protocolosDisponiveis, type Personagem } from '@/rules/motor'
import DetalheProtocolo from './DetalheProtocolo.vue'

/**
 * Seletor de protocolos (Guia, cap. 8.8): só mostra o que a classe aprende no nível dela
 * e segura as quantidades que o motor calcula. "Ver" abre o cartão completo de qualquer protocolo.
 */
const props = defineProps<{ p: Personagem }>()
const lim = computed(() => limitesProtocolos(props.p))
const disp = computed(() => protocolosDisponiveis(props.p).map((id) => PROTOCOLO[id]))
const busca = ref('')
const tipo = ref('')
const todo = ref(false)
const foco = ref<Protocolo | null>(null)
const marcados = computed(() => new Set(props.p.protocolos))
const truques = computed(() => props.p.protocolos.filter((id) => PROTOCOLO[id]?.nivel === 0).length)
const outros = computed(() => props.p.protocolos.filter((id) => (PROTOCOLO[id]?.nivel ?? 0) > 0).length)
const filtro = (x: Protocolo) => (!tipo.value || x.tipo === tipo.value) && (!busca.value.trim() || x.nome.toLowerCase().includes(busca.value.trim().toLowerCase()))
const grupos = computed(() => {
  const base = todo.value ? PROTOCOLOS : disp.value
  const porNivel = new Map<number, Protocolo[]>()
  for (const x of base.filter(filtro)) porNivel.set(x.nivel, [...(porNivel.get(x.nivel) ?? []), x])
  return [...porNivel.entries()].sort((a, b) => a[0] - b[0]).map(([n, lista]) => ({ n, lista: lista.sort((a, b) => a.nome.localeCompare(b.nome)) }))
})
const rotuloProtocolos = computed(() => (lim.value!.nivelMax === 1 ? '1º nível' : `1º ao ${lim.value!.nivelMax}º nível`))
const podeMarcar = (x: Protocolo) => {
  if (!lim.value || !disp.value.includes(x)) return false
  if (marcados.value.has(x.id)) return true
  return x.nivel === 0 ? truques.value < lim.value.truques : outros.value < lim.value.protocolos
}
function alternar(x: Protocolo) {
  const lista = props.p.protocolos
  const i = lista.indexOf(x.id)
  if (i >= 0) lista.splice(i, 1)
  else if (podeMarcar(x)) lista.push(x.id)
}
const nomeLista = computed(() => {
  const l = listaProtocolos(props.p)
  return l === 'soldado_tecnologico' ? 'Soldado Tecnológico (truques do Engenheiro)' : l === 'hacker' ? 'Hacker (truques do Engenheiro)' : ''
})
</script>

<template>
  <div v-if="lim" style="display: flex; flex-direction: column; gap: 14px">
    <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
      <span v-if="lim.truques" class="chip" :class="truques === lim.truques ? 'praetor' : ''" style="min-height: 36px">Truques · {{ truques }}/{{ lim.truques }}</span>
      <span class="chip" :class="outros === lim.protocolos ? 'praetor' : ''" style="min-height: 36px">{{ rotuloProtocolos }} · {{ outros }}/{{ lim.protocolos }}</span>
      <span class="mut" style="font-size: 15px">{{ lim.modo === 'conhecidos' ? 'Protocolos conhecidos' : 'Protocolos preparados (troca após descanso longo)' }}{{ nomeLista ? ' · lista ' + nomeLista : '' }}</span>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 10px; align-items: end">
      <div class="fld"><label for="pbusca">Buscar protocolo</label><input id="pbusca" v-model="busca" type="search" class="inp" placeholder="Nome do protocolo" /></div>
      <div class="fld"><label for="ptipo">Tipo</label><select id="ptipo" v-model="tipo" class="inp"><option value="">Todos</option><option v-for="t in TIPOS_PROTOCOLO" :key="t" :value="t">{{ t }}</option></select></div>
      <button type="button" class="sw" :class="{ on: todo }" :aria-pressed="todo" @click="todo = !todo"><i></i>Catálogo inteiro (só leitura)</button>
    </div>

    <DetalheProtocolo v-if="foco" :x="foco" @fechar="foco = null" />

    <section v-for="g in grupos" :key="g.n" style="display: flex; flex-direction: column; gap: 8px" :aria-label="g.n ? `${g.n}º nível` : 'Truques'">
      <span class="eb">{{ g.n ? `${g.n}º nível` : 'Truques' }}</span>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 6px">
        <div v-for="x in g.lista" :key="x.id" style="display: flex; gap: 4px; align-items: stretch">
          <button v-if="!todo || disp.includes(x)" type="button" class="chip" :data-protocolo="x.id" :class="marcados.has(x.id) ? 'ouro' : ''" :aria-pressed="marcados.has(x.id)" :disabled="!podeMarcar(x)" :aria-disabled="!podeMarcar(x)" style="flex: 1; min-height: 44px; justify-content: space-between; cursor: pointer; text-align: left" @click="alternar(x)">
            <span>{{ x.nome }}</span><span class="mut" style="font-size: 13px">{{ x.tipo }}</span>
          </button>
          <span v-else class="chip" style="flex: 1; min-height: 44px; justify-content: space-between"><span>{{ x.nome }}</span><span class="mut" style="font-size: 13px">{{ x.tipo }}</span></span>
          <button type="button" class="btn btn-g btn-sm" style="min-height: 44px" @click="foco = x">Ver<span class="vh">{{ ' ' + x.nome }}</span></button>
        </div>
      </div>
    </section>
    <p v-if="!grupos.length" class="mut" style="font-size: 16px">Nenhum protocolo nesta frequência.</p>
  </div>
</template>
