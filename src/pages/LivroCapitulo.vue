<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { store, avisar } from '@/store'
import { acharCapitulo, atoDe, blocosDoTexto, capitulosDoAto, editarCapitulo, moverCapitulo, removerCapitulo, rotaCapitulo } from '@/lib/livro'
import { apagarMidia, comprimirImagem, salvarMidia } from '@/lib/midia'
import { useIsMobile } from '@/lib/viewport'
import ImagemMidia from '@/components/ImagemMidia.vue'

/** Leitura do capítulo (Pergaminho ou Terminal) e, para o Mestre, a edição: texto, capa, imagens no texto, objetivos e publicação. */
const route = useRoute()
const router = useRouter()
const isMobile = useIsMobile()
const c = computed(() => acharCapitulo(String(route.params.ato), String(route.params.capitulo)))
const mestre = computed(() => store.papel === 'mestre')
const visivel = computed(() => !!c.value && (mestre.value || c.value.publicado))
const ato = computed(() => (c.value ? atoDe(c.value) : null))
const blocos = computed(() => blocosDoTexto(c.value?.texto ?? ''))
const sumario = computed(() => store.livro.atos.map((a) => ({ a, caps: capitulosDoAto(a.id, store.papel) })).filter((x) => x.caps.length))
const STATUS = { selado: 'Selado', em_curso: 'Em curso', concluido: 'Concluído' }

// leitura
const modo = ref<'Pergaminho' | 'Terminal'>('Pergaminho')
const fs = ref(19)
const perg = computed(() => modo.value === 'Pergaminho')
const cores = computed(() => ({
  bg: perg.value ? 'linear-gradient(180deg, #ECE2CC, #E2D5BA)' : '#141110',
  fg: perg.value ? '#2A211C' : '#E8DCC8',
  mut: perg.value ? '#6A5546' : '#A89D92',
  borda: perg.value ? '#8B0F0C' : 'rgba(232,220,200,.14)',
  cap: perg.value ? '#8B0F0C' : '#C9962A',
}))
function marcarLido() {
  if (c.value && c.value.publicado && !store.livro.lidos.includes(c.value.id)) store.livro.lidos.push(c.value.id)
}
onMounted(marcarLido)
watch(() => c.value?.id, marcarLido)

// edição (Mestre)
const enviando = ref(false)
async function enviarImagem(e: Event, destino: 'capa' | 'texto') {
  const alvo = e.target as HTMLInputElement
  const f = alvo.files?.[0]
  if (!f || !c.value) return
  enviando.value = true
  try {
    const id = await salvarMidia(await comprimirImagem(f), f.name)
    if (destino === 'capa') {
      if (c.value.capa) await apagarMidia(c.value.capa)
      editarCapitulo(c.value.id, { capa: id })
    } else {
      const legenda = f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
      editarCapitulo(c.value.id, { texto: `${c.value.texto.trimEnd()}\n\n[[img:${id}|${legenda}]]\n\n` })
    }
    avisar('Imagem guardada neste aparelho. Exporte a campanha para os jogadores receberem.')
  } catch {
    avisar('Configuração instável: a imagem não pôde ser lida.', true)
  } finally {
    enviando.value = false
    alvo.value = ''
  }
}
async function tirarCapa() {
  if (!c.value?.capa) return
  await apagarMidia(c.value.capa)
  editarCapitulo(c.value.id, { capa: null })
}
const novoObjetivo = ref('')
function addObjetivo() {
  if (!c.value || !novoObjetivo.value.trim()) return
  c.value.objetivos.push({ id: 'o' + Date.now().toString(36), texto: novoObjetivo.value.trim(), cumprido: false, revelado: false })
  novoObjetivo.value = ''
}
function publicar(v: boolean) {
  if (!c.value) return
  editarCapitulo(c.value.id, { publicado: v })
  avisar(v ? 'Capítulo publicado para os jogadores.' : 'Capítulo recolhido: só o Mestre vê.')
}
function apagar() {
  if (!c.value || !confirm('Apagar este capítulo? Não há como desfazer.')) return
  removerCapitulo(c.value.id)
  router.push('/livro')
}
function mudarNumero(v: string) {
  const n = Math.max(1, Math.floor(Number(v)) || 1)
  if (!c.value || n === c.value.numero) return
  if (store.livro.capitulos.some((x) => x.numero === n)) return avisar(`Já existe um Capítulo ${n}.`, true)
  editarCapitulo(c.value.id, { numero: n })
  router.replace(rotaCapitulo(c.value))
}
</script>

<template>
  <div class="pa pg">
    <div class="atmo"></div>
    <main v-if="!visivel" class="wrap z" style="padding-top: 40px; padding-bottom: 48px; display: flex; justify-content: center">
      <div class="pn static" style="max-width: 560px; width: 100%; min-height: 280px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; text-align: center">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" stroke-width="2" aria-hidden="true" style="position: relative"><path d="M6 11h12v10H6Z" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
        <b class="hc c-alerta" style="position: relative; font-size: 28px">Selado</b>
        <span style="position: relative; font-size: 16px">A guerra continua. Este capítulo ainda não foi publicado.</span>
        <a class="btn btn-s" style="position: relative" href="/livro">Voltar ao Livro</a>
      </div>
    </main>

    <template v-else-if="c">
      <main class="wrap z" style="padding-top: 24px; padding-bottom: 56px; display: flex; flex-wrap: wrap; gap: 28px; align-items: flex-start">
        <aside style="flex: 1 1 220px; max-width: 280px; display: flex; flex-direction: column; gap: 18px" :style="isMobile ? 'max-width: none' : ''" aria-label="Sumário">
          <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><a href="/livro">LIVRO</a><span>›</span><b>CAP. {{ c.numero }}</b></nav>
          <details :open="!isMobile">
            <summary class="eb" style="cursor: pointer; min-height: 32px">Sumário</summary>
            <div style="display: flex; flex-direction: column; gap: 4px; margin-top: 8px">
              <template v-for="{ a, caps } in sumario" :key="a.id">
                <span class="hc mut" style="font-size: 16px; padding: 6px 0 2px">Ato {{ a.numero }}{{ a.titulo ? ' · ' + a.titulo : '' }}</span>
                <a v-for="x in caps" :key="x.id" :href="rotaCapitulo(x)" :aria-current="x.id === c.id ? 'page' : undefined" style="font-size: 16px; padding: 6px 10px; min-height: 36px" :class="x.id === c.id ? '' : 'mut'" :style="x.id === c.id ? 'background: rgba(179,32,27,.16); box-shadow: inset 0 -2px 0 var(--uac)' : ''">{{ String(x.numero).padStart(2, '0') }} · {{ x.titulo || 'Sem título' }}</a>
              </template>
            </div>
          </details>
          <div class="hr"></div>
          <span class="eb">Leitura</span>
          <div style="display: flex; gap: 6px" role="group" aria-label="Modo de leitura">
            <button v-for="m in (['Pergaminho', 'Terminal'] as const)" :key="m" class="btn btn-sm" :aria-pressed="modo === m" :style="{ flex: 1, padding: '0 8px', background: modo === m ? '#B3201B' : '#2A2523', color: '#E8DCC8' }" @click="modo = m">{{ m }}</button>
          </div>
          <div style="display: flex; align-items: center; gap: 6px" role="group" aria-label="Tamanho do texto">
            <button class="ib" aria-label="Diminuir texto" @click="fs = Math.max(16, fs - 1)"><span style="font-family: var(--f-lore); font-size: 15px">A−</span></button>
            <span class="mono" style="flex: 1; text-align: center; font-size: 15px">{{ fs }} px</span>
            <button class="ib" aria-label="Aumentar texto" @click="fs = Math.min(24, fs + 1)"><span style="font-family: var(--f-lore); font-size: 20px">A+</span></button>
          </div>
        </aside>

        <div style="flex: 999 1 600px; min-width: 0; display: flex; flex-direction: column; gap: 18px">
          <section v-if="mestre" class="pn metal e-sangue" style="padding: 20px; display: flex; flex-direction: column; gap: 12px" aria-label="Edição do capítulo">
            <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
              <span class="tag">Comando</span>
              <span class="tag" :class="c.publicado ? 'ok' : 'dim'">{{ c.publicado ? 'Publicado' : 'Só o Mestre vê' }}</span>
              <span style="flex: 1"></span>
              <button class="btn btn-g btn-sm" @click="moverCapitulo(c.id, -1)">Subir no ato</button>
              <button class="btn btn-g btn-sm" @click="moverCapitulo(c.id, 1)">Descer no ato</button>
              <button class="btn btn-g btn-sm" style="color: var(--alerta)" @click="apagar">Apagar capítulo</button>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr)); gap: 10px">
              <div class="fld"><label for="cap-numero">Número</label><input id="cap-numero" :value="c.numero" type="number" min="1" class="inp" @change="mudarNumero(($event.target as HTMLInputElement).value)" /></div>
              <div class="fld" style="grid-column: span 2"><label for="cap-titulo">Título</label><input id="cap-titulo" v-model="c.titulo" class="inp" /></div>
              <div class="fld"><label for="cap-status">Situação</label><select id="cap-status" v-model="c.status" class="inp"><option v-for="(t, k) in STATUS" :key="k" :value="k">{{ t }}</option></select></div>
              <div class="fld" style="grid-column: 1 / -1"><label for="cap-local">Local</label><input id="cap-local" v-model="c.local" class="inp" /></div>
            </div>
            <div class="fld"><label for="cap-resumo">Resumo (Crônica)</label><textarea id="cap-resumo" v-model="c.resumo" class="inp" rows="2"></textarea></div>
            <div class="fld"><label for="cap-texto">Texto do capítulo · parágrafos separados por linha em branco</label><textarea id="cap-texto" v-model="c.texto" class="inp lore" rows="10"></textarea></div>
            <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
              <label class="btn btn-s btn-sm on-carvao" style="cursor: pointer">{{ c.capa ? 'Trocar capa' : 'Enviar capa' }}<input type="file" accept="image/*" class="vh" aria-label="Imagem de capa" :disabled="enviando" @change="enviarImagem($event, 'capa')" /></label>
              <button v-if="c.capa" class="btn btn-g btn-sm" @click="tirarCapa">Tirar capa</button>
              <label class="btn btn-s btn-sm on-carvao" style="cursor: pointer">Inserir imagem no texto<input type="file" accept="image/*" class="vh" aria-label="Imagem no texto" :disabled="enviando" @change="enviarImagem($event, 'texto')" /></label>
              <a class="btn btn-g btn-sm" href="/comando/notas">Notas de cena</a>
              <a class="btn btn-g btn-sm" href="/comando/revisao">Revisão (Escriba)</a>
            </div>
            <div style="display: flex; flex-direction: column; gap: 6px">
              <span class="eb">Objetivos (aparecem na Crônica só quando revelados)</span>
              <div v-for="o in c.objetivos" :key="o.id" style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
                <span style="flex: 1 1 200px; font-size: 16px">{{ o.texto }}</span>
                <button class="sw" :class="{ on: o.revelado }" :aria-pressed="o.revelado" @click="o.revelado = !o.revelado"><i></i>Revelado</button>
                <button class="sw" :class="{ on: o.cumprido }" :aria-pressed="o.cumprido" @click="o.cumprido = !o.cumprido"><i></i>Cumprido</button>
                <button class="btn btn-g btn-sm" :aria-label="`Apagar objetivo ${o.texto}`" @click="c.objetivos = c.objetivos.filter((x) => x.id !== o.id)">Apagar</button>
              </div>
              <form style="display: flex; gap: 8px; flex-wrap: wrap" @submit.prevent="addObjetivo"><input v-model="novoObjetivo" class="inp" style="flex: 1 1 220px" aria-label="Novo objetivo" placeholder="Novo objetivo" /><button type="submit" class="btn btn-s btn-sm on-carvao">Adicionar</button></form>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 10px">
              <button v-if="!c.publicado" class="btn btn-p" @click="publicar(true)">Publicar para os jogadores</button>
              <button v-else class="btn btn-s" @click="publicar(false)">Recolher publicação</button>
            </div>
          </section>

          <article :style="{ display: 'flex', flexDirection: 'column', gap: '22px', padding: isMobile ? '22px 18px 32px' : '36px 44px 48px', background: cores.bg, color: cores.fg, '--ouro': cores.cap, border: `1px solid ${cores.borda}` }">
            <div style="display: flex; flex-direction: column; gap: 10px; max-width: 700px; margin: 0 auto; width: 100%">
              <span class="eb" :style="{ color: cores.mut }">Ato {{ ato?.numero }} · Capítulo {{ c.numero }} · {{ STATUS[c.status].toLowerCase() }}</span>
              <h1 class="dsp" style="font-size: clamp(36px, 6vw, 64px)">{{ c.titulo || 'Sem título' }}</h1>
              <span v-if="c.local" class="mono" :style="{ fontSize: '14px', color: cores.mut }">{{ c.local.toUpperCase() }}</span>
            </div>
            <figure v-if="c.capa" style="margin: 0; position: relative; height: clamp(200px, 32vw, 320px); overflow: hidden"><ImagemMidia :id="c.capa" :alt="`Capa do capítulo ${c.numero}`" /></figure>
            <div class="lore" :style="{ maxWidth: '700px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '18px', fontSize: fs + 'px', lineHeight: 1.75 }">
              <p v-if="!blocos.length" :style="{ fontStyle: 'italic', textAlign: 'center', color: cores.mut }">O Escriba ainda está registrando este capítulo.</p>
              <template v-for="(b, k) in blocos" :key="k">
                <p v-if="b.tipo === 'p'" :class="{ dropcap: k === 0 }" style="white-space: pre-line">{{ b.texto }}</p>
                <figure v-else style="margin: 6px 0; display: flex; flex-direction: column; gap: 8px">
                  <div style="position: relative; height: clamp(180px, 28vw, 260px); overflow: hidden"><ImagemMidia :id="b.id" :alt="b.legenda" /></div>
                  <figcaption v-if="b.legenda" class="mono" :style="{ fontSize: '14px', color: cores.mut }">{{ b.legenda }}</figcaption>
                </figure>
              </template>
              <div class="orn"><i></i></div>
            </div>
          </article>
        </div>
      </main>
    </template>
  </div>
</template>
