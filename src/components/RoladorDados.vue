<script setup lang="ts">
import { computed, ref } from 'vue'
import { ATRS, NOME_ATR } from '@/rules/dados'
import { derivar, type Personagem } from '@/rules/motor'
import { montarExpressao, rolarExpressao, type Modo, type ResultadoRolagem } from '@/lib/rolagem'
import { useIsMobile } from '@/lib/viewport'

/**
 * Rolador de dados da ficha viva (modo sessão): d4–d100, quantidade, modificador, expressão livre,
 * vantagem e desvantagem, e um clique para testes, resistências, perícias, iniciativa, morte e Dado de Vida.
 * Visual do dado: o mesmo do quadro Componentes (C-06).
 */
const props = defineProps<{ p: Personagem }>()
const d = computed(() => derivar(props.p))
/** no celular, a lista de rolagens rápidas (33 botões) começa fechada */
const isMobile = useIsMobile()
const FACES = [4, 6, 8, 10, 12, 20, 100]
const FORMAS: Record<number, [string, string]> = {
  4: ['M50 8 92 86H8Z', 'M50 8v78'],
  6: ['M14 14h72v72H14Z', 'M14 14l14 14h44l14-14M28 28v44h44V28'],
  8: ['M50 6 90 50 50 94 10 50Z', 'M10 50h80M50 6v88'],
  10: ['M50 6 88 44 50 94 12 44Z', 'M12 44l38 12 38-12M50 56v38'],
  12: ['M50 6 92 36 76 88H24L8 36Z', 'M50 22 70 38 62 64H38L30 38ZM50 6v16M92 36 70 38M76 88 62 64M24 88l14-24M8 36l22 2'],
  20: ['M50 4 90 27v46L50 96 10 73V27Z', 'M50 4 30 40h40ZM30 40 10 27M70 40l20-13M30 40 16 73M70 40l14 33M30 40l20 34 20-34M50 74v22'],
  100: ['M50 6 88 44 50 94 12 44Z', 'M12 44l38 12 38-12M50 56v38'],
}
const faces = ref(20)
const qtd = ref(1)
const mod = ref(0)
const modo = ref<Modo>('normal')
const expr = ref('')
const erro = ref('')
const historico = ref<ResultadoRolagem[]>([])
const ult = computed(() => historico.value[0] ?? null)
const face = computed(() => (ult.value ? String(ult.value.total) : '—'))
const cor = computed(() => {
  const g = ult.value?.grupos[0]
  if (!g || g.f !== 20 || g.n !== 1) return '#E8DCC8'
  return g.dados[0] === 20 ? '#E8B954' : g.dados[0] === 1 ? '#FF6A5C' : '#E8DCC8'
})
const sg = (n: number) => (n >= 0 ? '+' : '−') + Math.abs(n)

function registrar(e: string, rotulo: string, m: Modo = modo.value) {
  const r = rolarExpressao(e, m, rotulo)
  if (!r) {
    erro.value = 'Expressão inválida. Use algo como 2d6+3 ou d20.'
    return
  }
  erro.value = ''
  historico.value = [r, ...historico.value].slice(0, 30)
}
const rolar = () => registrar(montarExpressao(qtd.value, faces.value, mod.value), '')
function rolarLivre() {
  if (!expr.value.trim()) return
  registrar(expr.value, 'Expressão')
}
const d20 = (bonus: number) => montarExpressao(1, 20, bonus)
const rapidos = computed(() => {
  const dd = d.value
  const conDv = dd.mod.CON
  return [
    ...ATRS.map((a) => ({ rot: `Teste de ${NOME_ATR[a]}`, e: d20(dd.mod[a]) })),
    ...ATRS.map((a) => ({ rot: `Resistência de ${NOME_ATR[a]}`, e: d20(dd.tr[a].valor) })),
    ...dd.pericias.map((s) => ({ rot: s.nome, e: d20(s.valor) })),
    { rot: 'Iniciativa', e: d20(dd.iniciativa) },
    { rot: 'Teste contra a morte', e: '1d20' },
    { rot: 'Dado de Vida', e: montarExpressao(1, Number(dd.dv.slice(1)), conDv) },
  ]
})
const hora = (iso: string) => new Date(iso).toTimeString().slice(0, 5)
const MODOS: [Modo, string][] = [['normal', 'Normal'], ['vantagem', 'Vantagem'], ['desvantagem', 'Desvantagem']]
</script>

<template>
  <section class="pn metal e-sangue" style="padding: 18px; display: flex; flex-direction: column; gap: 16px" aria-label="Rolador de dados">
    <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: center">
      <div style="width: 120px; height: 120px; flex: none; display: grid; place-items: center; position: relative" aria-hidden="true">
        <svg width="120" height="120" viewBox="0 0 100 100" style="position: absolute; inset: 0"><path :d="FORMAS[faces][0]" fill="#1E1B1A" stroke="#E8DCC8" stroke-width="1.6" stroke-linejoin="round" /><path :d="FORMAS[faces][1]" fill="none" stroke="rgba(232,220,200,.3)" stroke-width="1" /></svg>
        <span class="mono" :style="{ position: 'relative', fontSize: '30px', fontWeight: 700, color: cor }">{{ face }}</span>
      </div>
      <div style="flex: 1 1 280px; display: flex; flex-direction: column; gap: 10px">
        <div style="display: flex; flex-wrap: wrap; gap: 4px" role="radiogroup" aria-label="Tipo de dado">
          <button v-for="f in FACES" :key="f" type="button" role="radio" :aria-checked="faces === f" :style="{ minWidth: '52px', minHeight: '44px', border: `1px solid ${faces === f ? '#B3201B' : 'rgba(232,220,200,.26)'}`, background: faces === f ? 'rgba(179,32,27,.3)' : 'transparent', color: 'var(--osso)', fontFamily: 'var(--f-mono)', fontSize: '16px', fontWeight: 700, cursor: 'pointer' }" @click="faces = f">d{{ f }}</button>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
          <span class="eb">Quantidade</span>
          <span class="ctr"><button type="button" aria-label="Diminuir quantidade" @click="qtd = Math.max(1, qtd - 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><span class="n">{{ qtd }}</span><button type="button" aria-label="Aumentar quantidade" @click="qtd = Math.min(20, qtd + 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span>
          <span class="eb">Modificador</span>
          <span class="ctr"><button type="button" aria-label="Diminuir modificador" @click="mod--"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><span class="n">{{ sg(mod) }}</span><button type="button" aria-label="Aumentar modificador" @click="mod++"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
          <div role="group" aria-label="Vantagem" style="display: flex; gap: 4px">
            <button v-for="[m, t] in MODOS" :key="m" type="button" :aria-pressed="modo === m" :style="{ minHeight: '44px', padding: '0 12px', border: `1px solid ${modo === m ? '#B3201B' : 'rgba(232,220,200,.26)'}`, background: modo === m ? 'rgba(179,32,27,.3)' : 'transparent', color: 'var(--osso)', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', cursor: 'pointer' }" @click="modo = m">{{ t }}</button>
          </div>
          <button type="button" class="btn btn-s" @click="rolar">Rolar</button>
        </div>
        <form style="display: flex; gap: 8px; flex-wrap: wrap" @submit.prevent="rolarLivre">
          <input v-model="expr" class="inp" style="flex: 1 1 160px; max-width: 240px" aria-label="Expressão de dados" placeholder="2d6+3" />
          <button type="submit" class="btn btn-s btn-sm on-carvao">Rolar expressão</button>
        </form>
        <span v-if="erro" class="c-alerta" role="alert" style="font-size: 15px">{{ erro }}</span>
        <span class="mono" style="font-size: 18px; font-weight: 700" role="status" aria-live="polite">{{ ult ? ult.formula : 'Escolha um dado e role.' }}</span>
      </div>
    </div>

    <details style="display: flex; flex-direction: column; gap: 8px" :open="!isMobile">
      <summary class="eb" style="cursor: pointer; min-height: 32px">Rolagens rápidas</summary>
      <div aria-label="Rolagens rápidas" role="group" style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px">
        <button v-for="r in rapidos" :key="r.rot" type="button" class="chip" style="min-height: 44px; cursor: pointer" @click="registrar(r.e, r.rot, r.rot === 'Teste contra a morte' || r.rot === 'Dado de Vida' ? 'normal' : modo)">{{ r.rot }} <span class="mut">{{ r.e }}</span></button>
      </div>
    </details>

    <div style="display: flex; flex-direction: column; gap: 6px">
      <span class="eb">Histórico</span>
      <ol aria-label="Histórico de rolagens" style="display: flex; flex-direction: column; gap: 4px; max-height: 220px; overflow: auto">
        <li v-for="(h, i) in historico" :key="i" class="mono" style="font-size: 14px; display: flex; gap: 10px; flex-wrap: wrap"><span class="c-ouro">{{ hora(h.quando) }}</span><span v-if="h.rotulo" style="color: var(--osso)">{{ h.rotulo }}</span><span class="mut">{{ h.formula }}</span></li>
        <li v-if="!historico.length" class="mono mut" style="font-size: 14px">Sem rolagens nesta sessão.</li>
      </ol>
    </div>
  </section>
</template>
