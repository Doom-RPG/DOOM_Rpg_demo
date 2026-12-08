<script setup lang="ts">
import { NOME_LISTA, type Protocolo } from '@/rules/protocolos'

/** Cartão completo de um protocolo (Guia, cap. 8.7): o que faz, custo, ativação, alcance, duração, magia-base, nível superior e classes. */
defineProps<{ x: Protocolo }>()
defineEmits<{ fechar: [] }>()
</script>

<template>
  <article class="pn poco e-ouro" style="padding: 18px 20px; display: flex; flex-direction: column; gap: 10px" aria-label="Detalhe do protocolo">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; align-items: baseline">
      <h3 class="hc" style="font-size: 22px">{{ x.nome }}</h3>
      <button type="button" class="btn btn-g btn-sm" aria-label="Fechar detalhe do protocolo" @click="$emit('fechar')">Fechar</button>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 6px">
      <span class="chip ouro">{{ x.nivel ? `${x.nivel}º nível` : 'Truque' }}</span>
      <span class="chip">{{ x.tipo }}</span>
      <span v-if="x.novo" class="chip urdak">Novo</span>
      <span v-if="x.procedimento" class="chip">Procedimento</span>
    </div>
    <p style="font-size: 15px"><b class="eb">Custo </b>{{ x.nivel ? `uma CCA de ${x.nivel}º nível ou maior` : 'nenhum: truque (módulo integrado)' }}{{ x.procedimento ? '; como procedimento, sem CCA e +10 minutos' : '' }}</p>
    <dl style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr)); gap: 8px; margin: 0">
      <div class="at" style="align-items: flex-start; padding: 10px"><dt class="k">Ativação</dt><dd class="m" style="margin: 0; font-size: 15px; color: var(--osso)">{{ x.ativacao }}</dd></div>
      <div class="at" style="align-items: flex-start; padding: 10px"><dt class="k">Alcance</dt><dd class="m" style="margin: 0; font-size: 15px; color: var(--osso)">{{ x.alcance }}</dd></div>
      <div class="at" style="align-items: flex-start; padding: 10px"><dt class="k">Duração</dt><dd class="m" style="margin: 0; font-size: 15px; color: var(--osso)">{{ x.duracao }}</dd></div>
      <div class="at" style="align-items: flex-start; padding: 10px"><dt class="k">Magia-base</dt><dd class="m" style="margin: 0; font-size: 15px; color: var(--osso)">{{ x.base }}</dd></div>
    </dl>
    <p style="font-size: 16px; line-height: 1.5">{{ x.efeito }}</p>
    <p style="font-size: 15px"><b class="eb">Em nível superior </b>{{ x.nivelSuperior || '—' }}</p>
    <p style="font-size: 15px"><b class="eb">Classes </b>{{ x.classes.map((c) => NOME_LISTA[c]).join(' · ') }}</p>
    <span class="mut" style="font-size: 14px">Guia do Combatente, cap. 8.7. Quando o texto não disser algo, vale a magia-base do Livro do Jogador.</span>
  </article>
</template>
