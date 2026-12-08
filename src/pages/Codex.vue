<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { store, avisar } from '@/store'
import { CATEGORIAS, contagemCodex, entradasCodex, LIMITE_MODELO, type CategoriaCodex } from '@/lib/codex'
import { salvarMidia } from '@/lib/midia'
import Arte from '@/components/Arte.vue'
import ImagemMidia from '@/components/ImagemMidia.vue'
import ImportarCampanha from '@/components/ImportarCampanha.vue'
import Visor3D from '@/components/Visor3D.vue'

/**
 * Codex: o que o grupo sabe. Contagens saem dos dados; o jogador só vê o que o Mestre revelou
 * (lore, táticas e Ponto Fraco separados). Fichas de números nunca aparecem aqui.
 */
const mestre = computed(() => store.papel === 'mestre')
const cat = ref<CategoriaCodex>('colossos')
const contagem = computed(() => contagemCodex(store.papel))
const entradas = computed(() => entradasCodex(cat.value, store.papel))
const selId = ref<string | null>(null)
const sel = computed(() => entradas.value.find((e) => e.id === selId.value && !e.bloqueado) ?? null)
watch(cat, () => (selId.value = entradas.value.find((e) => !e.bloqueado)?.id ?? null), { immediate: true })
const nomeCat = computed(() => CATEGORIAS.find((c) => c.id === cat.value)!.nome)
const aba = ref<'lore' | 'taticas' | 'fraco'>('lore')
watch(selId, () => (aba.value = 'lore'))
const ABAS = [['lore', 'Lore'], ['taticas', 'Táticas conhecidas'], ['fraco', 'Ponto Fraco']] as const
const ameaca = computed(() => (sel.value && ['demonios', 'maykr', 'uac'].includes(cat.value) ? store.bestiario.find((i) => i.id === sel.value!.id) ?? null : null))

// ── Mestre: modelo 3D para qualquer entrada, aliados
const erroModelo = ref('')
async function enviarModelo(e: Event) {
  const alvo = e.target as HTMLInputElement
  const f = alvo.files?.[0]
  alvo.value = ''
  if (!f || !sel.value) return
  erroModelo.value = ''
  if (!/\.(stl|3mf)$/i.test(f.name)) return (erroModelo.value = 'O modelo precisa ser .stl ou .3mf.')
  if (f.size > LIMITE_MODELO) return (erroModelo.value = `Modelo grande demais (${(f.size / 1048576).toFixed(1)} MB). O limite é ${LIMITE_MODELO / 1048576} MB.`)
  const id = await salvarMidia(f, f.name)
  if (ameaca.value) ameaca.value.modelo = id
  else if (cat.value === 'aliados') store.aliados.find((a) => a.id === sel.value!.id)!.modelo = id
  else store.modelos[sel.value.id] = id
  avisar('Modelo 3D guardado neste aparelho. Exporte a campanha para os jogadores receberem.')
}
const aliado = reactive({ nome: '', epiteto: '', lore: '' })
function novoAliado() {
  if (!aliado.nome.trim()) return
  const id = 'al' + Date.now().toString(36)
  store.aliados.push({ id, nome: aliado.nome.trim(), epiteto: aliado.epiteto.trim(), lore: aliado.lore.trim(), img: null, modelo: null, revelado: false })
  Object.assign(aliado, { nome: '', epiteto: '', lore: '' })
  selId.value = id
}
const aliadoSel = computed(() => (cat.value === 'aliados' && sel.value ? store.aliados.find((a) => a.id === sel.value!.id) ?? null : null))
</script>

<template>
  <div class="pa pg">
    <div class="atmo"></div>
    <main class="wrap z" style="padding-top: 20px; padding-bottom: 40px; display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch">
      <aside style="flex: 1 1 260px; max-width: 320px; display: flex; flex-direction: column; gap: 16px" aria-label="Arquivos do Codex">
        <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><span>CODEX</span><span>›</span><b>{{ (sel?.nome ?? nomeCat).toUpperCase() }}</b></nav>
        <h1 class="dsp" style="font-size: 52px">Codex</h1>
        <ul style="display: flex; flex-direction: column; gap: 2px" aria-label="Categorias">
          <li v-for="c in CATEGORIAS" :key="c.id">
            <button type="button" :aria-current="cat === c.id ? 'true' : undefined" :style="{ width: '100%', display: 'flex', justifyContent: 'space-between', minHeight: '44px', alignItems: 'center', padding: '0 12px', border: 0, cursor: 'pointer', textAlign: 'left', color: cat === c.id ? 'var(--osso)' : 'var(--cinza)', background: cat === c.id ? 'rgba(179,32,27,.16)' : 'transparent', boxShadow: cat === c.id ? 'inset 2px 0 0 var(--uac)' : 'none' }" @click="cat = c.id">
              <span style="font-weight: 700; font-size: 16px; letter-spacing: .12em; text-transform: uppercase">{{ c.nome }}</span>{{ ' ' }}<span class="mono" style="font-size: 14px">{{ contagem[c.id].revelados }}/{{ contagem[c.id].total }}</span>
            </button>
          </li>
        </ul>
        <div class="hr"></div>
        <span class="eb">{{ nomeCat }}</span>
        <div v-if="entradas.length" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; max-height: 440px; overflow: auto">
          <template v-for="e in entradas" :key="e.id">
            <button v-if="!e.bloqueado" type="button" class="pn" :aria-pressed="selId === e.id" style="height: 104px; border: 0; padding: 0; display: flex; flex-direction: column; justify-content: flex-end; cursor: pointer; text-align: left" :style="{ '--edge': selId === e.id ? '#B3201B' : 'rgba(232,220,200,.14)' }" @click="selId = e.id">
              <span style="position: absolute; inset: 0"><ImagemMidia v-if="e.imgMidia" :id="e.imgMidia" alt="" /><Arte v-else-if="e.img" :src="e.img" alt="" /></span>
              <span class="fade-b"></span>
              <b class="hc" style="position: relative; font-size: 15px; padding: 8px">{{ e.nome }}<span v-if="mestre && e.revelado && !e.revelado.ficha" class="vh"> (oculto aos jogadores)</span></b>
              <span v-if="mestre && e.revelado && !e.revelado.ficha" class="tag dim" style="position: absolute; top: 6px; right: 6px; min-height: 22px">Oculto</span>
            </button>
            <div v-else class="pn static" style="height: 104px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px" aria-label="Entrada bloqueada">
              <svg width="48" height="44" viewBox="0 0 56 52" aria-hidden="true" style="position: relative; filter: drop-shadow(0 0 6px rgba(179,32,27,.8))"><path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" stroke-width="1" /></svg>
              <span class="corrupt" style="position: relative; font-size: 14px; letter-spacing: .06em">Arquivo corrompido</span>
            </div>
          </template>
        </div>
        <p v-else-if="cat === 'aliados'" class="mut" style="font-size: 15px">Nenhum aliado registrado.</p>
        <p v-else-if="cat === 'grupo'" class="mut" style="font-size: 15px">Nenhum combatente registrado.</p>
        <form v-if="mestre && cat === 'aliados'" class="pn poco" style="padding: 12px; display: flex; flex-direction: column; gap: 8px" @submit.prevent="novoAliado">
          <span class="eb">Novo aliado</span>
          <input v-model="aliado.nome" class="inp" aria-label="Nome do aliado" placeholder="Nome" />
          <input v-model="aliado.epiteto" class="inp" aria-label="Epíteto do aliado" placeholder="Epíteto" />
          <textarea v-model="aliado.lore" class="inp" rows="2" aria-label="Lore do aliado" placeholder="O que o grupo sabe"></textarea>
          <button type="submit" class="btn btn-s btn-sm on-carvao">Registrar aliado</button>
        </form>
        <p class="mut" style="font-size: 14px">{{ mestre ? 'Você vê tudo. Os jogadores só veem o que for revelado.' : 'ARQUIVO CORROMPIDO · o Mestre libera quando a hora chegar.' }}</p>
        <ImportarCampanha v-if="!mestre" />
      </aside>

      <div style="flex: 999 1 520px; min-width: 0">
        <Visor3D v-if="sel" :id="sel.id" :key="sel.id" :nome="sel.nome" :img="sel.img" :img-midia="sel.imgMidia" :modelo="sel.modelo" :pontos="sel.pontos" />
        <div v-else class="pn static" style="height: clamp(360px, 62vh, 640px); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; padding: 24px">
          <svg width="56" height="52" viewBox="0 0 56 52" aria-hidden="true" style="position: relative; filter: drop-shadow(0 0 8px rgba(179,32,27,.9))"><path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" stroke-width="1" /></svg>
          <b class="hc glitch c-alerta" style="position: relative; font-size: 24px">Nenhum arquivo aberto</b>
          <span style="position: relative; font-size: 16px">{{ entradas.length ? 'Os arquivos desta categoria ainda estão corrompidos.' : 'Nada registrado nesta categoria.' }}</span>
        </div>
      </div>

      <aside class="pn metal e-sangue" style="--cut: 20px; flex: 1 1 320px; max-width: 400px; padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Arquivo">
        <span class="eb">Arquivo · {{ nomeCat }}</span>
        <template v-if="sel">
          <h2 class="dsp" style="font-size: clamp(32px, 4vw, 46px)">{{ sel.nome }}</h2>
          <p v-if="sel.epiteto" class="lore" style="font-size: 16px; font-style: italic; color: #D9CDB8">{{ sel.epiteto }}</p>
          <div class="tabs" role="tablist" style="flex-wrap: wrap; overflow: visible">
            <button v-for="[k, t] in ABAS" :key="k" class="tab" :class="{ on: aba === k }" role="tab" :aria-selected="aba === k" style="padding: 0 12px" @click="aba = k">{{ t }}</button>
          </div>
          <div v-if="aba !== 'fraco' && (aba === 'lore' ? sel.lore : sel.taticas)?.length" class="lore" style="font-size: 17px; display: flex; flex-direction: column; gap: 12px" role="tabpanel">
            <p v-for="(t, i) in aba === 'lore' ? sel.lore : sel.taticas" :key="i">{{ t }}</p>
          </div>
          <div v-else-if="aba === 'fraco' && sel.pontoFraco" style="display: flex; flex-direction: column; gap: 8px" role="tabpanel">
            <p style="font-size: 17px"><b class="eb">Alvo </b>{{ sel.pontoFraco.alvo }}</p>
            <p v-if="sel.pontoFraco.armaIdeal" style="font-size: 17px"><b class="eb">Arma ideal </b>{{ sel.pontoFraco.armaIdeal }}</p>
            <p v-if="sel.pontoFraco.efeito" style="font-size: 17px">{{ sel.pontoFraco.efeito }}</p>
          </div>
          <div v-else class="static" style="min-height: 200px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 20px; text-align: center; border: 1px solid var(--sangue)" role="tabpanel">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" stroke-width="2" aria-hidden="true" style="position: relative"><path d="M6 11h12v10H6Z" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
            <b class="hc glitch c-alerta" style="position: relative; font-size: 22px">Arquivo corrompido</b>
            <span style="position: relative; font-size: 15px">{{ mestre ? 'Ainda sem texto para os jogadores: escreva no Bestiário.' : 'Liberado quando alguém descobrir em jogo.' }}</span>
          </div>

          <template v-if="mestre">
            <div class="hr"></div>
            <div v-if="ameaca" style="display: flex; flex-direction: column; gap: 6px">
              <span class="eb">Revelar aos jogadores</span>
              <button class="sw" :class="{ on: ameaca.revelado.ficha }" :aria-pressed="ameaca.revelado.ficha" @click="ameaca.revelado.ficha = !ameaca.revelado.ficha"><i></i>Revelar aos jogadores</button>
              <button v-for="[k, t] in ([['lore', 'Lore'], ['taticas', 'Táticas'], ['pontoFraco', 'Ponto Fraco']] as const)" :key="k" class="sw" :class="{ on: ameaca.revelado[k] }" :aria-pressed="ameaca.revelado[k]" @click="ameaca.revelado[k] = !ameaca.revelado[k]"><i></i>{{ t }}</button>
              <a class="btn btn-g btn-sm" style="align-self: flex-start" href="/comando">Editar a ficha no Bestiário</a>
            </div>
            <button v-if="aliadoSel" class="sw" :class="{ on: aliadoSel.revelado }" :aria-pressed="aliadoSel.revelado" @click="aliadoSel.revelado = !aliadoSel.revelado"><i></i>Revelar aos jogadores</button>
            <div class="fld">
              <span class="lbl">Modelo 3D · .stl ou .3mf, até 25 MB</span>
              <label class="btn btn-s btn-sm on-carvao" style="cursor: pointer; align-self: flex-start">{{ sel.modelo ? 'Trocar modelo 3D' : 'Enviar modelo 3D' }}<input id="cx-modelo" type="file" accept=".stl,.3mf" class="vh" aria-label="Modelo 3D (.stl ou .3mf, até 25 MB)" @change="enviarModelo" /></label>
            </div>
            <span v-if="erroModelo" class="c-alerta" role="alert" style="font-size: 15px">{{ erroModelo }}</span>
          </template>
        </template>
        <p v-else class="mut" style="font-size: 16px">Escolha um arquivo à esquerda.</p>
        <span style="flex: 1"></span>
        <span class="mono mut" style="font-size: 14px">Sem números de ficha. Estatísticas ficam com o Mestre.</span>
      </aside>
    </main>
  </div>
</template>
