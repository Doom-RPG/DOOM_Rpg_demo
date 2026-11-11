<script setup lang="ts">
import { computed, ref } from 'vue'
import { ATRS } from '@/rules/dados'
import { derivar, sinal, type Personagem } from '@/rules/motor'
import { ORIGEM, RACA } from '@/rules/dados'
import Retrato from './Retrato.vue'

/** HUD do combatente: recalcula a cada escolha; cada número abre o cartão de regra. */
const props = defineProps<{ p: Personagem; nota?: string; nivel?: number }>()
const regra = ref<'pv' | 'pep' | 'ca' | 'ini'>('pv')
const d = computed(() => derivar(props.p, props.nivel ?? 1))
const temCon = computed(() => d.value.atr.CON != null)
const temDes = computed(() => d.value.atr.DES != null)
const on = '#E25822'
const off = 'rgba(232,220,200,.14)'

const cartao = computed(() => {
  const v = d.value
  const R = {
    pv: { t: 'Pontos de Vida', p: temCon.value && props.p.classe ? v.pvFormula : 'PV = Dado de Vida da classe + modificador de Constituição.', s: 'Guia do Combatente, cap. 2' },
    pep: { t: 'Pontos de Escudo (PEP)', p: temCon.value ? v.pepFormula : 'PEP máximo = 2 × nível + mod. de Constituição (mínimo 2).', s: 'Guia do Combatente, cap. 2' },
    ca: { t: 'Classe de Armadura', p: v.caFormula, s: 'Guia do Combatente, cap. 6' },
    ini: { t: 'Iniciativa', p: temDes.value ? `Iniciativa ${sinal(v.iniciativa)} = modificador de Destreza (${v.atr.DES}).` : 'Iniciativa = modificador de Destreza.', s: 'Guia do Combatente, cap. 2' },
  }
  return R[regra.value]
})
const sub = computed(() => {
  const partes = [d.value.rotulo]
  if (props.p.raca) partes.push(ORIGEM[RACA[props.p.raca].origem].nome)
  return partes.filter(Boolean).join(' · ') || 'Raça e classe a definir'
})
const aviso = computed(() => d.value.avisos[0] ?? 'Sem avisos.')
</script>

<template>
  <aside class="pn metal e-sangue" style="--cut: 20px; padding: 20px; display: flex; flex-direction: column; gap: 16px" aria-label="HUD do combatente">
    <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
      <span class="eb" style="color: var(--osso)">HUD do combatente</span>
      <span class="mono c-praetor" style="font-size: 14px">● RECALCULANDO</span>
    </div>
    <div style="display: flex; gap: 14px; align-items: center">
      <Retrato :p="p" style="width: 76px; height: 92px; flex: none" />
      <div style="display: flex; flex-direction: column; gap: 4px; min-width: 0">
        <b class="hc" style="font-size: 26px">{{ p.nome || 'Sem nome' }}</b>
        <span class="mut" style="font-size: 16px">{{ sub }}</span>
        <span class="mono" style="font-size: 14px">{{ nota ?? 'NÍVEL 1' }}</span>
      </div>
    </div>
    <button class="sbar" :style="{ background: 'transparent', border: '1px solid ' + (regra === 'pv' ? on : off), padding: '8px', cursor: 'pointer', textAlign: 'left' }" @click="regra = 'pv'">
      <span class="k">PV</span><span class="trk lg"><b style="width: 100%"></b></span><span class="v">{{ temCon && p.classe ? d.pvMax + ' / ' + d.pvMax : '—' }}</span>
    </button>
    <button class="sbar" :style="{ background: 'transparent', border: '1px solid ' + (regra === 'pep' ? on : off), padding: '8px', cursor: 'pointer', textAlign: 'left', marginTop: '-10px' }" @click="regra = 'pep'">
      <span class="k">PEP</span><span class="trk pep"><b style="width: 100%"></b></span><span class="v">{{ temCon ? d.pepMax + ' / ' + d.pepMax : '—' }}</span>
    </button>
    <div style="display: grid; grid-template-columns: auto repeat(2, minmax(0, 1fr)); gap: 10px; align-items: stretch">
      <button :aria-label="'Classe de Armadura ' + d.ca" :style="{ background: 'transparent', border: '1px solid ' + (regra === 'ca' ? on : off), padding: '6px', cursor: 'pointer' }" @click="regra = 'ca'">
        <span class="shield"><b>{{ d.ca }}</b><span>CA</span></span>
      </button>
      <div class="at" style="justify-content: center"><span class="k">DESL.</span><span class="v">{{ d.deslTxt }}</span></div>
      <button class="at" :style="{ justifyContent: 'center', cursor: 'pointer', borderColor: regra === 'ini' ? on : off }" @click="regra = 'ini'">
        <span class="k">INICIATIVA</span><span class="v">{{ temDes ? sinal(d.iniciativa) : '—' }}</span>
      </button>
    </div>
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px">
      <div v-for="a in ATRS" :key="a" class="at">
        <span class="k">{{ a }}</span><span class="v">{{ d.atr[a] ?? '—' }}</span><span class="m">{{ d.atr[a] == null ? ' ' : sinal(d.mod[a]) }}</span>
      </div>
    </div>
    <div class="rc" style="max-width: none; margin-top: 4px" role="note">
      <h5>{{ cartao.t }}</h5>
      <p>{{ cartao.p }}</p>
      <div class="src">{{ cartao.s }}</div>
    </div>
    <div style="display: flex; flex-direction: column; gap: 6px">
      <span class="eb">Avisos</span>
      <span style="font-size: 15px" :style="{ color: d.avisos.length && !aviso.startsWith('CAR') ? '#FF6A5C' : '#E8DCC8' }">{{ aviso }}</span>
    </div>
  </aside>
</template>
