<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { store, avisar } from '@/store'
import { capituloEmCurso, pacoteDaSessao, registrarNota, removerNota } from '@/lib/livro'
import Restrito from '@/components/Restrito.vue'

/** Escriba · notas de cena do Mestre. Notas secretas nunca entram no pacote nem no Livro. */
const mestre = computed(() => store.papel === 'mestre')
const caps = computed(() => [...store.livro.capitulos].sort((a, b) => a.numero - b.numero))
const capId = ref<string | null>(capituloEmCurso('mestre')?.id ?? caps.value.at(-1)?.id ?? null)
const vazia = () => ({ local: '', oque: '', fala: '', autor: '', secreta: false })
const nota = reactive(vazia())
const notas = computed(() => store.livro.notas.filter((n) => n.capituloId === capId.value).sort((a, b) => a.quando.localeCompare(b.quando)))
const pacote = ref('')
const hora = (iso: string) => new Date(iso).toTimeString().slice(0, 5)
const autores = computed(() => store.combatentes.map((p) => p.nome).filter(Boolean))

function registrar() {
  if (!nota.oque.trim()) return avisar('Configuração instável: diga o que aconteceu.', true)
  registrarNota(capId.value, { ...nota, oque: nota.oque.trim(), local: nota.local.trim(), fala: nota.fala.trim() })
  Object.assign(nota, vazia())
  avisar('Nota registrada.')
}
function gerar() {
  if (!capId.value) return
  pacote.value = pacoteDaSessao(capId.value)
}
async function copiar() {
  try {
    await navigator.clipboard.writeText(pacote.value)
    avisar('Pacote copiado. Cole no Projeto da campanha no Claude.')
  } catch {
    avisar('Não foi possível copiar: selecione o texto e copie à mão.', true)
  }
}
</script>

<template>
  <div class="pa pg">
    <div class="atmo" style="background: radial-gradient(70% 40% at 100% 0, rgba(139,15,12,.22), transparent 70%), linear-gradient(rgba(232,220,200,.02) 1px, transparent 1px) 0 0/56px 56px, #0E0C0B"></div>
    <main class="wrap z" style="padding-top: 20px; padding-bottom: 44px; display: flex; flex-direction: column; gap: 18px">
      <div style="display: flex; flex-direction: column; gap: 16px">
        <nav class="crumbs" aria-label="Caminho"><a href="/comando">COMANDO</a><span>›</span><span>ESCRIBA</span><span>›</span><b>NOTAS</b></nav>
        <h1 class="dsp dsp-fluid">Escriba · notas de cena</h1>
      </div>

      <Restrito v-if="!mestre" />
      <template v-else>
        <div class="fld" style="max-width: 420px"><label for="n-cap">Capítulo</label>
          <select id="n-cap" v-model="capId" class="inp"><option :value="null">Sem capítulo (notas gerais)</option><option v-for="c in caps" :key="c.id" :value="c.id">Capítulo {{ c.numero }} · {{ c.titulo || 'Sem título' }}</option></select>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
          <form class="pn metal e-sangue" style="--cut: 20px; flex: 999 1 560px; min-width: 0; padding: clamp(16px, 3vw, 26px); display: flex; flex-direction: column; gap: 16px" aria-label="Nota de cena" @submit.prevent="registrar">
            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 12px">
              <h2 class="hc" style="font-size: 28px">Nota de cena · <span class="mono">{{ hora(new Date().toISOString()) }}</span></h2>
              <span class="mut" style="font-size: 15px">Campos vazios viram [LACUNA] no texto.</span>
            </div>
            <div class="fld"><label for="n-local">Local</label><input id="n-local" v-model="nota.local" class="inp" /></div>
            <div class="fld"><label for="n-oque">O que aconteceu</label><textarea id="n-oque" v-model="nota.oque" class="inp" rows="3"></textarea></div>
            <div style="display: grid; grid-template-columns: 1fr minmax(140px, 200px); gap: 12px; align-items: end">
              <div class="fld"><label for="n-fala">Fala</label><input id="n-fala" v-model="nota.fala" class="inp" placeholder="“Ninguém fica para trás.”" /></div>
              <div class="fld"><label for="n-autor">De quem</label><input id="n-autor" v-model="nota.autor" class="inp" list="n-autores" /><datalist id="n-autores"><option v-for="a in autores" :key="a" :value="a" /></datalist></div>
            </div>
            <div class="fld"><span class="lbl">Visibilidade</span>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; background: #0C0A09; border: 1px solid var(--linha2); max-width: 340px" role="radiogroup" aria-label="Visibilidade da nota">
                <button type="button" role="radio" :aria-checked="!nota.secreta" :style="{ minHeight: '46px', border: 0, background: !nota.secreta ? '#1E3415' : 'transparent', color: !nota.secreta ? '#9BE57A' : 'var(--cinza)', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', cursor: 'pointer' }" @click="nota.secreta = false">Público</button>
                <button type="button" role="radio" :aria-checked="nota.secreta" :style="{ minHeight: '46px', border: 0, background: nota.secreta ? 'rgba(179,32,27,.3)' : 'transparent', color: nota.secreta ? 'var(--osso)' : 'var(--cinza)', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', cursor: 'pointer' }" @click="nota.secreta = true">Secreto</button>
              </div>
            </div>
            <div class="hr"></div>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px">
              <button type="button" class="btn btn-p btn-lg" @click="registrar">Registrar nota</button>
              <button type="button" class="btn btn-g" @click="Object.assign(nota, vazia())">Limpar</button>
            </div>
          </form>

          <aside class="pn metal" style="flex: 1 1 340px; max-width: 460px; padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Linha do tempo">
            <div style="display: flex; justify-content: space-between; align-items: center"><h2 class="hc" style="font-size: 22px">Linha do tempo</h2><span class="mono mut" style="font-size: 14px">{{ notas.length }} NOTA(S)</span></div>
            <div class="orn"><i></i></div>
            <ol style="display: flex; flex-direction: column; gap: 2px">
              <li v-for="n in notas" :key="n.id" style="display: grid; grid-template-columns: 52px 1fr auto; gap: 10px; padding: 10px 8px; align-items: start" :style="n.secreta ? 'background: rgba(139,15,12,.12)' : ''">
                <span class="mono c-ouro" style="font-size: 14px">{{ hora(n.quando) }}</span>
                <span style="font-size: 16px"><b>{{ n.local || 'Nota' }}</b> · {{ n.oque }}<template v-if="n.fala"> · “{{ n.fala.replace(/[“”]/g, '') }}”{{ n.autor ? `, ${n.autor}` : '' }}</template></span>
                <span style="display: flex; flex-direction: column; gap: 4px; align-items: flex-end"><span class="tag" :class="n.secreta ? '' : 'ok'" style="min-height: 22px; font-size: 14px">{{ n.secreta ? 'Secreto' : 'Púb.' }}</span><button class="btn btn-g btn-sm" :aria-label="`Apagar nota das ${hora(n.quando)}`" @click="removerNota(n.id)">Apagar</button></span>
              </li>
            </ol>
            <p v-if="!notas.length" class="mut" style="font-size: 15px">Nenhuma nota neste capítulo.</p>
            <div class="hr"></div>
            <button class="btn btn-s on-carvao btn-w" :disabled="!capId" @click="gerar">Gerar pacote da sessão</button>
            <template v-if="pacote">
              <pre class="mono" style="margin: 0; padding: 12px 14px; font-size: 14px; line-height: 1.55; white-space: pre-wrap; color: #D9CDB8; background: #0C0A09; border: 1px solid var(--linha2)">{{ pacote }}</pre>
              <button class="btn btn-s btn-sm on-carvao" @click="copiar">Copiar pacote</button>
            </template>
            <span class="mut" style="font-size: 14px">O pacote vai para o Projeto da campanha no Claude. Nada é publicado sem a sua aprovação na Revisão.</span>
          </aside>
        </div>
      </template>
    </main>
  </div>
</template>
