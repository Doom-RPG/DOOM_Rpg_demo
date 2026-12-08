<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { store, avisar } from '@/store'
import { novoPersonagem, rotulo } from '@/rules/motor'
import { lerFoto } from '@/lib/foto'
import Arte from '@/components/Arte.vue'

const router = useRouter()
const nome = ref(store.rascunho?.nome ?? '')
const foto = ref<string | null>(store.rascunho?.foto ?? null)
const temNome = computed(() => nome.value.trim().length > 0)
const semNome = computed(() => !temNome.value)
const numero = computed(() => String(store.combatentes.length + 7).padStart(4, '0'))
const rot = computed(() => (store.rascunho ? rotulo(store.rascunho) : ''))
const quando = computed(() => (store.rascunho ? new Date(store.rascunho.atualizadoEm).toLocaleDateString('pt-BR') : ''))

watch([nome, foto], () => {
  if (store.rascunho) {
    store.rascunho.nome = nome.value.trim()
    store.rascunho.foto = foto.value
  }
})

async function carregar(arquivo?: File | null) {
  if (!arquivo) return
  try {
    foto.value = await lerFoto(arquivo)
  } catch {
    avisar('Configuração instável: a imagem não pôde ser lida.', true)
  }
}
const escolher = (e: Event) => carregar((e.target as HTMLInputElement).files?.[0])
const soltar = (e: DragEvent) => carregar(e.dataTransfer?.files?.[0])

function comecar() {
  if (!temNome.value) return
  if (!store.rascunho) {
    // todo combatente começa no 1º nível; quem entra depois alcança o grupo pelo Interlúdio
    const p = novoPersonagem(nome.value.trim(), 1, store.campanha.metodo)
    p.foto = foto.value
    store.rascunho = p
  }
  store.vindoDaJornada = false
  router.push('/recrutamento/jornada')
}
function descartar() {
  store.rascunho = null
  nome.value = ''
  foto.value = null
  avisar('Rascunho descartado.')
}
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>
  <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>

  

  <main class="wrap z" style="padding-top: 22px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 22px">
    <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><b>RECRUTAMENTO</b></nav>
    <div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
      <div style="display: flex; flex-direction: column; gap: 10px">
        <h1 class="dsp dsp-fluid">Recrutamento</h1>
        <p class="lore" style="font-size: 20px; font-style: italic">O Inferno não espera. Escolha quem você vai ser.</p>
      </div>
      <p style="font-size: 17px; max-width: 420px; color: #D9CDB8">Explore raças, origens e classes à vontade. Nada fica gravado até você selar cada escolha na Jornada.</p>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
      <section style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 18px" aria-label="Exploração">
        <div style="display: flex; flex-wrap: wrap; gap: 18px">
          <a class="heat" href="/recrutamento/racas/humano" style="flex: 1 1 220px; display: block">
            <div class="pn" style="--cut: 20px; height: clamp(320px, 62vh, 580px); display: flex; flex-direction: column; justify-content: flex-end">
              <span style="position: absolute; inset: 0"><Arte src="/img/pacote/sem-faixa/r02-sentinela-da-noite.jpg" alt="Sentinelas da Noite em formação" pos="50% 20%" /></span>
              <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,0) 25%, rgba(14,12,11,.97) 72%)"></div>
              <div style="position: relative; padding: 24px; display: flex; flex-direction: column; gap: 12px">
                <span class="mono mut" style="font-size: 14px">R-01 · 5 OPÇÕES</span>
                <h2 class="dsp" style="font-size: 52px">Raças</h2>
                <p style="font-size: 17px">Quem você é. A raça decide sua origem.</p>
                <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="chip">Humano</span><span class="chip ouro">Sentinela</span><span class="chip urdak">Maykr</span><span class="chip">Demônio</span><span class="chip">Ciborgue</span></div>
                <span style="font-weight: 700; font-size: 15px; letter-spacing: .16em; text-transform: uppercase; margin-top: 4px">Ver cada uma · comparar ›</span>
              </div>
            </div>
          </a>
          <a class="heat" href="/recrutamento/origens" style="flex: 1 1 220px; display: block">
            <div class="pn" style="--cut: 20px; height: clamp(320px, 62vh, 580px); display: flex; flex-direction: column; justify-content: flex-end">
              <span style="position: absolute; inset: 0"><Arte src="/img/urdak.jpg" alt="Torres de Urdak sobre um mar de luz turquesa" pos="40% 50%" :w="1600" :h="900" /></span>
              <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,0) 25%, rgba(14,12,11,.97) 72%)"></div>
              <div style="position: relative; padding: 24px; display: flex; flex-direction: column; gap: 12px">
                <span class="mono mut" style="font-size: 14px">O-02 · 4 MUNDOS</span>
                <h2 class="dsp" style="font-size: 52px">Origens</h2>
                <p style="font-size: 17px">Onde tudo começou. Leitura de mundo, sem escolha.</p>
                <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="chip">Terra</span><span class="chip ouro">Argent D'Nur</span><span class="chip neg">Inferno</span><span class="chip urdak">Urdak</span></div>
                <span style="font-weight: 700; font-size: 15px; letter-spacing: .16em; text-transform: uppercase; margin-top: 4px">Conhecer os mundos ›</span>
              </div>
            </div>
          </a>
          <a class="heat" href="/recrutamento/classes/fuzileiro" style="flex: 1 1 220px; display: block">
            <div class="pn" style="--cut: 20px; height: clamp(320px, 62vh, 580px); display: flex; flex-direction: column; justify-content: flex-end">
              <span style="position: absolute; inset: 0"><Arte src="/img/pacote/sem-faixa/k07-fuzileiro-uac.jpg" alt="Fuzileiros UAC de armadura em combate" pos="45% 20%" /></span>
              <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,0) 25%, rgba(14,12,11,.97) 72%)"></div>
              <div style="position: relative; padding: 24px; display: flex; flex-direction: column; gap: 12px">
                <span class="mono mut" style="font-size: 14px">C-03 · 12 CLASSES</span>
                <h2 class="dsp" style="font-size: 52px">Classes</h2>
                <p style="font-size: 17px">O que você faz na linha de frente.</p>
                <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="chip">Fuzileiro UAC</span><span class="chip">Berserker</span><span class="chip">+10</span></div>
                <span style="font-weight: 700; font-size: 15px; letter-spacing: .16em; text-transform: uppercase; margin-top: 4px">O que cada uma faz ›</span>
              </div>
            </div>
          </a>
        </div>
        <div class="pn poco" style="padding: 16px 22px; display: flex; flex-wrap: wrap; gap: 14px 28px; align-items: center">
          <span class="eb" style="color: var(--osso)">Como funciona</span>
          <span style="font-size: 16px"><b class="mono c-ouro">1</b> Explore e compare</span>
          <span style="font-size: 16px"><b class="mono c-ouro">2</b> Nomeie o combatente no Dossiê</span>
          <span style="font-size: 16px"><b class="mono c-ouro">3</b> Siga a Jornada: até 9 passos, o HUD calcula tudo</span>
        </div>
      </section>

      <aside class="pn metal e-sangue" style="--cut: 20px; flex: 1 1 340px; max-width: 420px; padding: 22px; display: flex; flex-direction: column; gap: 18px" aria-label="Dossiê do combatente">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px">
          <h2 class="dsp" style="font-size: 34px">Dossiê</h2>
          <span class="mono mut" style="font-size: 14px">Nº {{ numero }} · NÃO REGISTRADO</span>
        </div>
        <div class="orn"><i></i></div>
        <div class="fld">
          <span class="lbl">Retrato</span>
          <label class="drop mira" style="height: 300px; width: 100%; cursor: pointer; padding: 0; position: relative; overflow: hidden" @dragover.prevent @drop.prevent="soltar">
            <input type="file" accept="image/*" style="position: absolute; inset: 0; opacity: 0; cursor: pointer" aria-label="Enviar foto do combatente" @change="escolher">
            <template v-if="foto">
              <img class="img" :src="foto" alt="Retrato enviado" width="480" height="480" loading="lazy" style="position: absolute; inset: 0; filter: sepia(.35) saturate(1.2)">
              <div class="scan" style="opacity: .4"></div>
            </template>
            <template v-else>
              <svg width="120" height="150" viewBox="0 0 54 64" aria-hidden="true"><path d="M27 6c6 0 10 5 10 11s-4 12-10 12-10-6-10-12S21 6 27 6Zm-15 30c4-3 9-4 15-4s11 1 15 4c5 4 8 10 8 18v10H4V54c0-8 3-14 8-18Z" fill="#2A2523"/></svg>
              <span style="font-weight: 700; font-size: 16px; letter-spacing: .14em; text-transform: uppercase; color: var(--osso)">Arraste a foto</span>
              <span style="font-size: 15px">Registre seu rosto antes da batalha.</span>
            </template>
          </label>
          <span class="mut" style="font-size: 14px">Opcional. Recorte quadrado com filtro “cor de HUD”. <button v-if="foto" style="background: none; border: 0; cursor: pointer; text-decoration: underline; padding: 0" @click="foto = null">Remover</button></span>
        </div>
        <div class="fld">
          <label for="nome-combatente">Nome do combatente</label>
          <input id="nome-combatente" class="inp" v-model="nome" maxlength="40" @keydown.enter="comecar" placeholder="Como o Inferno vai chamar você">
          <template v-if="semNome"><span class="c-alerta" style="font-size: 15px">Até os condenados têm nome.</span></template>
        </div>
        <div class="fld">
          <span class="lbl">Nível de entrada</span>
          <div style="display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 0 14px; background: #0C0A09; border: 1px solid var(--linha)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M6 11h12v10H6Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
            <span class="mono" style="font-size: 24px; font-weight: 700">01</span>
            <span class="mut" style="font-size: 15px">Todo combatente começa no 1º nível</span>
          </div>
          <span v-if="store.campanha.nivelGrupo > 1" class="mut" style="font-size: 14px">O grupo está no {{ store.campanha.nivelGrupo }}º nível: depois de registrado, você alcança o grupo pelo Interlúdio, um nível por vez, com os Cristais do pacote de entrada.</span>
        </div>
        <template v-if="temNome">
          <button class="btn btn-p btn-lg btn-w" @click="comecar">{{ store.rascunho ? 'Continuar a Jornada' : 'Comece a sua Jornada' }}</button>
        </template>
        <template v-if="semNome">
          <button class="btn btn-p btn-lg btn-w" disabled>Comece a sua Jornada</button>
        </template>
        <div class="hr"></div>
        <div style="display: flex; flex-direction: column; gap: 10px">
          <span class="eb">Rascunhos salvos</span>
          <a v-if="store.rascunho" href="/recrutamento/jornada" style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; background: #0C0A09; border: 1px solid var(--linha)">
            <span style="display: flex; flex-direction: column"><b style="font-size: 17px">{{ store.rascunho.nome || 'Sem nome' }}{{ rot ? ' · ' + rot : '' }}</b><span class="mono mut" style="font-size: 14px">PASSO {{ store.rascunho.passo }} · {{ quando }}</span></span>
            <span style="font-weight: 700; font-size: 15px; letter-spacing: .14em; text-transform: uppercase">Retomar ›</span>
          </a>
          <button v-if="store.rascunho" class="btn btn-g btn-sm" style="align-self: flex-start" @click="descartar">Descartar rascunho</button>
          <p v-if="!store.rascunho" class="mut" style="font-size: 15px">Nenhum rascunho. Uma criação interrompida fica guardada aqui.</p>
        </div>
      </aside>
    </div>
  </main>
</div>
</template>
