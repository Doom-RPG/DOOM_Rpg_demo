<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ATRS, CLASSE, ESTILOS, MUNICAO, NOME_ATR, TIPOS_MUN, type Atr } from '@/rules/dados'
import { derivar, podeRolar, requisitosNivel, resumoPericias, rolarDadoDeVida, sinal, subirNivel, type EscolhaCristal, type Mudanca } from '@/rules/motor'
import { PERICIA } from '@/rules/dados'
import { combatente, niveisPendentes, salvarCombatente, avisar, store } from '@/store'
import Termo from '@/components/Termo.vue'
import NaoEncontrado from './NaoEncontrado.vue'

/** Interlúdio (R-9.4): subida guiada, um nível por vez, com "antes → depois". */
const route = useRoute()
const p = computed(() => combatente(route.params.id as string))
const pend = computed(() => (p.value ? niveisPendentes(p.value) : 0))
const classe = computed(() => CLASSE[p.value!.classe!])
const prox = computed(() => p.value!.nivel + 1)
const req = computed(() => requisitosNivel(p.value!, prox.value))
const d = computed(() => derivar(p.value!))
const feito = ref<{ nivel: number; mudancas: Mudanca[] }[]>([])

const e = reactive({ modo: '', a1: 'DES' as Atr, a2: 'CON' as Atr, talento: '', cristal: '' as EscolhaCristal | '', subclasse: '', estilo: '', esp: [] as string[] })
const OPC = [
  { v: 'pv', t: '+5 PV máximos' },
  { v: 'pep', t: '+5 PEP máximo' },
  ...TIPOS_MUN.filter((t) => t !== 'argent').map((t) => ({ v: `bandoleira:${t}`, t: `Bandoleira · ${MUNICAO[t].nome}` })),
]
const proficientes = computed(() => [...resumoPericias(p.value!).todas].filter((s) => !p.value!.especializacoes.includes(s)))
// PV rolado (D&D 5e): Dado de Vida + CON a cada nível, com rerolagem até o limite do Mestre
const rolaPv = computed(() => p.value!.pvMetodo === 'rolar')
const rolagemPv = computed(() => [...p.value!.rolagensLog].reverse().find((r) => r.tipo === 'pv' && r.nivel === prox.value)?.valores[0] ?? null)
const podeRolarPv = computed(() => podeRolar(p.value!, 'pv', store.campanha.limiteRerolagens, prox.value))
function rolarPv() {
  if (rolarDadoDeVida(p.value!, prox.value, store.campanha.limiteRerolagens) == null) avisar('Limite de rerolagens do Mestre alcançado.', true)
}
const ganhoPv = computed(() => (rolaPv.value && rolagemPv.value != null ? Math.max(1, rolagemPv.value + d.value.mod.CON) : Math.max(1, classe.value.dv / 2 + 1 + d.value.mod.CON)))
// Cristais do teto do ato (R-9.2)
const cristalPendente = ref('' as EscolhaCristal | '')
function receberCristal() {
  if (!cristalPendente.value || !p.value!.cristaisPendentes) return
  p.value!.cristais.push({ nivel: p.value!.nivel, escolha: cristalPendente.value })
  p.value!.cristaisPendentes--
  cristalPendente.value = ''
  avisar('Cristal Sentinela instalado.')
}
const falta = computed(() => {
  const r = req.value
  if (rolaPv.value && rolagemPv.value == null) return `role o Dado de Vida (d${classe.value.dv})`
  if (r.subclasse && !e.subclasse) return `escolha ${classe.value.subclasses.rotulo.toLowerCase()}`
  if (r.estilo && !e.estilo) return 'escolha o Estilo de Combate'
  if (r.ivh && !e.modo) return 'defina o IVH ou talento'
  if (r.ivh && e.modo === 'mais1' && e.a1 === e.a2) return 'escolha dois atributos diferentes'
  if (r.ivh && e.modo === 'talento' && !e.talento.trim()) return 'dê o nome do talento'
  if (r.cristal && !e.cristal) return 'escolha o efeito do Cristal Sentinela'
  if (r.especializacoes && e.esp.length < 2) return 'marque 2 Especializações'
  return null
})
function alternarEsp(s: string) {
  const i = e.esp.indexOf(s)
  if (i >= 0) e.esp.splice(i, 1)
  else if (e.esp.length < 2) e.esp.push(s)
}
function subir() {
  if (falta.value) return
  const r = req.value
  const res = subirNivel(p.value!, {
    ivh: !r.ivh ? undefined : e.modo === 'talento' ? { nivel: prox.value, tipo: 'talento', talento: e.talento.trim() } : { nivel: prox.value, tipo: 'atributo', valores: e.modo === 'mais2' ? { [e.a1]: 2 } : { [e.a1]: 1, [e.a2]: 1 } },
    cristal: r.cristal ? (e.cristal as EscolhaCristal) : undefined,
    subclasse: r.subclasse ? e.subclasse : undefined,
    estilo: r.estilo ? e.estilo : undefined,
    especializacoes: r.especializacoes ? [...e.esp] : undefined,
    pvRolagem: rolaPv.value ? rolagemPv.value ?? undefined : undefined,
  })
  salvarCombatente(res.p)
  feito.value.push({ nivel: res.p.nivel, mudancas: res.mudancas })
  Object.assign(e, { modo: '', talento: '', cristal: '', subclasse: '', estilo: '', esp: [] })
  avisar(`Nível ${res.p.nivel} alcançado. Voltou da Base Tycho mais forte.`)
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <NaoEncontrado v-if="!p || !p.classe" />
  <div v-else class="pa pg">
    <div class="atmo"></div>
    <main class="wrap z" style="max-width: 980px; padding-top: 20px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 20px">
      <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><a href="/combatentes">MEUS COMBATENTES</a><span>›</span><a :href="'/combatentes/' + p.id">{{ p.nome.toUpperCase() }}</a><span>›</span><b>INTERLÚDIO</b></nav>
      <div style="display: flex; flex-direction: column; gap: 8px">
        <span class="eb c-ouro">Comando Lunar Tycho · <Termo id="interludio">Interlúdio</Termo></span>
        <h1 class="dsp dsp-fluid">Treinamento</h1>
        <p class="lore" style="font-size: 18px; font-style: italic">{{ p.nome }}, nível {{ p.nivel }}. {{ pend ? `Faltam ${pend} nível(is) para alcançar o grupo.` : 'Nada pendente: você está no nível do grupo.' }}</p>
      </div>

      <!-- linha do tempo de níveis -->
      <div style="position: relative; display: grid; padding: 10px 0" :style="{ gridTemplateColumns: `repeat(${feito.length + pend + 1}, minmax(0, 1fr))` }">
        <span v-for="k in feito.length + pend + 1" :key="k" style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px">
          <i style="width: 24px; height: 24px; transform: rotate(45deg)" :style="p.nivel - feito.length + k - 1 < p.nivel ? 'background: #3A2A0C; border: 2px solid var(--ouro)' : p.nivel - feito.length + k - 1 === p.nivel ? 'background: var(--uac); border: 2px solid var(--osso)' : 'background: #141110; border: 2px dashed var(--fumaca)'"></i>
          <span class="mono" style="font-size: 14px">NV {{ p.nivel - feito.length + k - 1 }}</span>
        </span>
      </div>

      <section v-for="f in feito" :key="f.nivel" class="pn poco e-ouro" style="padding: 18px 20px; display: flex; flex-direction: column; gap: 8px" :aria-label="'Nível ' + f.nivel">
        <b class="hc c-ouro" style="font-size: 20px">Nível {{ f.nivel }} · registrado</b>
        <p v-for="m in f.mudancas" :key="m.rotulo" style="font-size: 16px; display: flex; flex-wrap: wrap; gap: 8px"><span class="eb" style="min-width: 150px">{{ m.rotulo }}</span><span v-if="m.antes" class="mono mut">{{ m.antes }}</span><span v-if="m.antes" class="c-ouro">→</span><span class="mono">{{ m.depois }}</span></p>
      </section>

      <section v-if="p.cristaisPendentes" class="pn poco e-ouro" style="padding: 18px 20px; display: flex; flex-direction: column; gap: 12px" aria-label="Cristais pendentes">
        <b class="hc c-ouro" style="font-size: 20px">Teto do ato · {{ p.cristaisPendentes }} Cristal(is) Sentinela a receber</b>
        <p style="font-size: 16px">O capítulo passou do teto de nível do ato: o nível que sobrou virou um Cristal Sentinela.</p>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end">
          <div class="fld" style="flex: 1 1 240px"><label for="icp"><Termo id="cristal">Cristal Sentinela</Termo></label><select id="icp" v-model="cristalPendente" class="inp"><option value="" disabled>Escolha</option><option v-for="o in OPC" :key="o.v" :value="o.v">{{ o.t }}</option></select></div>
          <button class="btn btn-s" :disabled="!cristalPendente" @click="receberCristal">Receber Cristal</button>
        </div>
      </section>

      <section v-if="pend" class="pn metal e-sangue" style="--cut: 20px; padding: 22px; display: flex; flex-direction: column; gap: 16px" aria-label="Próximo nível">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; align-items: baseline"><h2 class="hc" style="font-size: 28px">Subir ao nível {{ prox }}</h2><span class="mono mut" style="font-size: 14px">PV {{ d.pvMax }} → {{ d.pvMax + ganhoPv }} · PEP {{ d.pepMax }} → {{ d.pepMax + 2 + (p.classe === 'guardiao' ? 1 : 0) }}</span></div>
        <p style="font-size: 17px"><b class="eb">Características </b>{{ req.caracteristicas }}</p>
        <div v-if="rolaPv" class="pn poco" style="padding: 14px 16px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
          <span class="eb">Dado de Vida</span>
          <button class="btn btn-s btn-sm" :disabled="!podeRolarPv" @click="rolarPv">{{ rolagemPv == null ? `Rolar d${classe.dv}` : 'Rolar novamente' }}</button>
          <span v-if="rolagemPv != null" class="mono" style="font-size: 18px; font-weight: 700">{{ rolagemPv }} {{ sinal(d.mod.CON) }} = +{{ ganhoPv }} PV</span>
          <span class="mut" style="font-size: 14px">{{ store.campanha.limiteRerolagens == null ? 'Rerolagens sem limite.' : `Até ${store.campanha.limiteRerolagens} rerolagem(ns) por nível.` }} Mínimo de 1 PV.</span>
        </div>

        <div v-if="req.subclasse" class="fld"><label for="isub">{{ classe.subclasses.rotulo }}</label><select id="isub" v-model="e.subclasse" class="inp"><option value="" disabled>Escolha</option><option v-for="s in classe.subclasses.opcoes" :key="s">{{ s }}</option></select></div>
        <div v-if="req.estilo" class="fld"><label for="iest">Estilo de Combate</label><select id="iest" v-model="e.estilo" class="inp"><option value="" disabled>Escolha</option><option v-for="(s, k) in ESTILOS" :key="k" :value="k">{{ s.nome }} · {{ s.texto }}</option></select></div>

        <div v-if="req.ivh" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 12px">
          <div class="fld"><label for="iivh"><Termo id="ivh">IVH ou talento</Termo></label><select id="iivh" v-model="e.modo" class="inp"><option value="" disabled>Escolha</option><option value="mais2">+2 num atributo</option><option value="mais1">+1 em dois atributos</option><option value="talento">Talento</option></select></div>
          <div v-if="e.modo === 'mais2' || e.modo === 'mais1'" class="fld"><label for="ia1">Atributo</label><select id="ia1" v-model="e.a1" class="inp"><option v-for="a in ATRS" :key="a" :value="a">{{ NOME_ATR[a] }} ({{ d.atr[a] }})</option></select></div>
          <div v-if="e.modo === 'mais1'" class="fld"><label for="ia2">Segundo atributo</label><select id="ia2" v-model="e.a2" class="inp"><option v-for="a in ATRS" :key="a" :value="a">{{ NOME_ATR[a] }} ({{ d.atr[a] }})</option></select></div>
          <div v-if="e.modo === 'talento'" class="fld"><label for="ital">Talento</label><input id="ital" v-model="e.talento" class="inp" placeholder="Nome do talento" /></div>
        </div>

        <div v-if="req.cristal" class="fld"><label for="icri"><Termo id="cristal">Cristal Sentinela</Termo></label><select id="icri" v-model="e.cristal" class="inp"><option value="" disabled>Escolha</option><option v-for="o in OPC" :key="o.v" :value="o.v">{{ o.t }}</option></select></div>

        <div v-if="req.especializacoes" style="display: flex; flex-direction: column; gap: 8px">
          <span class="eb">Especialização · {{ e.esp.length }}/2</span>
          <div style="display: flex; flex-wrap: wrap; gap: 6px"><button v-for="s in proficientes" :key="s" class="chip" style="min-height: 40px; cursor: pointer" :class="e.esp.includes(s) ? 'ouro' : ''" :aria-pressed="e.esp.includes(s)" @click="alternarEsp(s)">{{ PERICIA[s].nome }}</button></div>
        </div>

        <div class="hr"></div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px">
          <a class="btn btn-s on-carvao" :href="'/combatentes/' + p.id">Voltar à ficha</a>
          <span style="flex: 1"></span>
          <span v-if="falta" class="c-alerta" style="font-size: 16px">Configuração instável: {{ falta }}.</span>
          <button class="btn btn-p btn-lg" :disabled="!!falta" @click="subir">Selar nível {{ prox }}</button>
        </div>
      </section>

      <div v-else style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
        <div class="toast" role="status" style="flex: 1 1 320px"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg></span>Interlúdio concluído. A guerra continua.</div>
        <a class="btn btn-p" :href="'/combatentes/' + p.id">Voltar à ficha</a>
      </div>
    </main>
  </div>
</template>
