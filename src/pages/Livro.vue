<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '@/store'
import { capitulosDoAto, criarAto, criarCapitulo, editarAto, moverAto, removerAto, rotaCapitulo } from '@/lib/livro'
import Arte from '@/components/Arte.vue'
import ImagemMidia from '@/components/ImagemMidia.vue'
import ImportarCampanha from '@/components/ImportarCampanha.vue'

/** Livro: estante por atos. O jogador vê só o que foi publicado; o Mestre cria, ordena e apaga atos e capítulos. */
const router = useRouter()
const mestre = computed(() => store.papel === 'mestre')
const papel = computed(() => store.papel)
const atos = computed(() => store.livro.atos.map((a) => ({ a, caps: capitulosDoAto(a.id, papel.value) })).filter((x) => mestre.value || x.caps.length))
const publicados = computed(() => store.livro.capitulos.filter((c) => c.publicado).sort((a, b) => a.numero - b.numero))
const continuar = computed(() => {
  const lidos = new Set(store.livro.lidos)
  return publicados.value.find((c) => !lidos.has(c.id)) ?? publicados.value.at(-1) ?? null
})
const STATUS = { selado: 'Selado', em_curso: 'Em curso', concluido: 'Concluído' }
function novoCapitulo(atoId: string) {
  const c = criarCapitulo(atoId)
  router.push(rotaCapitulo(c))
}
function apagarAto(id: string) {
  if (confirm('Apagar este ato e todos os capítulos dele? Não há como desfazer.')) removerAto(id)
}
</script>

<template>
  <div class="pa pg">
    <div class="atmo"></div>
    <div v-if="store.campanha.aoVivo" class="z" style="background: linear-gradient(90deg, #2A0A08, #160E0C 60%); border-bottom: 1px solid var(--uac)">
      <div class="wrap" style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; min-height: 64px; padding-top: 10px; padding-bottom: 10px">
        <span class="live">Ao vivo · Transmissão ativa</span>
        <span class="mono" style="font-size: 15px; flex: 1; min-width: 240px">
          <template v-if="store.campanha.feed.length"><template v-for="(f, i) in store.campanha.feed.slice(0, 2)" :key="f.id"><span class="mut">{{ i ? ' · ' : '' }}{{ new Date(f.quando).toTimeString().slice(0, 5) }}</span> {{ f.texto }}</template></template>
          <span v-else class="mut">Nenhuma cena transmitida ainda.</span>
        </span>
        <a class="btn btn-s btn-sm" href="/cronica">Acompanhar</a>
      </div>
    </div>

    <main class="wrap z" style="padding-top: 24px; padding-bottom: 44px; display: flex; flex-wrap: wrap; gap: 28px; align-items: flex-start">
      <section style="flex: 1 1 320px; max-width: 380px; display: flex; flex-direction: column; gap: 16px" aria-label="O Livro da campanha">
        <div class="mira m-ouro" style="--ml: 24px; position: relative; aspect-ratio: 3 / 4; overflow: hidden; background: #0C0A09">
          <Arte src="/img/argent-dnur.jpg" alt="Capa: fortaleza de Argent D'Nur" pos="35% 50%" :w="1600" :h="900" eager />
          <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,.55), rgba(14,12,11,.1) 30%, rgba(14,12,11,.95) 85%)"></div>
          <div style="position: absolute; left: 24px; right: 24px; top: 26px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center">
            <span class="eb" style="color: var(--ouro)">DOOM: O Jogo de RPG</span>
            <div class="orn" style="width: 100%"><i></i></div>
          </div>
          <div style="position: absolute; left: 24px; right: 24px; bottom: 26px; text-align: center; display: flex; flex-direction: column; gap: 8px">
            <h1 class="dsp" style="font-size: clamp(36px, 5vw, 50px)">O Livro da Campanha</h1>
            <p class="lore" style="font-size: 16px; font-style: italic">A guerra, contada por quem sobreviveu a ela.</p>
          </div>
        </div>
        <a v-if="continuar" class="btn btn-p btn-lg btn-w" :href="rotaCapitulo(continuar)">{{ store.livro.lidos.length ? 'Continue de onde parou' : 'Comece a ler' }}</a>
        <span v-if="publicados.length" class="mut" style="font-size: 15px">{{ publicados.length }} capítulo(s) publicado(s) · {{ store.livro.lidos.length }} lido(s)</span>
        <ImportarCampanha v-if="!mestre" />
      </section>

      <section style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 26px" aria-label="Estante por atos">
        <div v-if="mestre" class="pn poco" style="padding: 14px 18px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
          <span class="tag">Comando</span>
          <span style="font-size: 16px; flex: 1 1 260px">Crie atos e capítulos, publique quando o texto estiver pronto. Jogadores só veem o que foi publicado.</span>
          <button class="btn btn-s btn-sm" @click="criarAto()">Novo ato</button>
        </div>

        <div v-if="!atos.length" class="pn static" style="min-height: 260px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; text-align: center">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" stroke-width="2" aria-hidden="true" style="position: relative"><path d="M6 11h12v10H6Z" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
          <b class="hc c-alerta" style="position: relative; font-size: 26px">O Livro ainda está em branco</b>
          <span style="position: relative; font-size: 16px">{{ mestre ? 'Comece pelo primeiro ato.' : 'O Mestre publica cada capítulo depois da sessão. Se ele enviou o arquivo da campanha, importe-o aqui.' }}</span>
        </div>

        <div v-for="{ a, caps } in atos" :key="a.id" style="display: flex; flex-direction: column; gap: 14px">
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px">
            <h2 class="hc" style="font-size: 24px">Ato {{ a.numero }}<template v-if="a.titulo"> · {{ a.titulo }}</template></h2>
            <span class="tag dim">{{ caps.length }} capítulo(s)</span>
            <div class="orn" style="flex: 1; min-width: 60px"><i></i></div>
          </div>
          <div v-if="mestre" style="display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-end">
            <div class="fld" style="flex: 0 1 100px"><label :for="'an-' + a.id">Número</label><input :id="'an-' + a.id" :value="a.numero" class="inp" @change="editarAto(a.id, { numero: ($event.target as HTMLInputElement).value.trim() || a.numero })" /></div>
            <div class="fld" style="flex: 1 1 220px"><label :for="'at-' + a.id">Título do ato</label><input :id="'at-' + a.id" v-model="a.titulo" class="inp" /></div>
            <button class="btn btn-g btn-sm" :aria-label="`Subir o Ato ${a.numero}`" @click="moverAto(a.id, -1)">Subir</button>
            <button class="btn btn-g btn-sm" :aria-label="`Descer o Ato ${a.numero}`" @click="moverAto(a.id, 1)">Descer</button>
            <button class="btn btn-g btn-sm" style="color: var(--alerta)" :aria-label="`Apagar o Ato ${a.numero}`" @click="apagarAto(a.id)">Apagar ato</button>
            <button class="btn btn-s btn-sm" @click="novoCapitulo(a.id)">Novo capítulo</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(190px, 100%), 1fr)); gap: 14px">
            <a v-for="c in caps" :key="c.id" :href="rotaCapitulo(c)" class="pn metal heat" :class="{ 'e-brasa': c.status === 'em_curso' }" style="height: 200px; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden">
              <span v-if="c.capa" style="position: absolute; inset: 0"><ImagemMidia :id="c.capa" alt="" /></span>
              <span v-if="c.capa" class="fade-b"></span>
              <span style="position: relative; padding: 16px 16px 0; display: flex; justify-content: space-between; gap: 6px"><span class="mono c-ouro" style="font-size: 34px; font-weight: 700">{{ String(c.numero).padStart(2, '0') }}</span><span v-if="mestre" class="tag" :class="c.publicado ? 'ok' : 'dim'">{{ c.publicado ? 'Publicado' : 'Rascunho' }}</span></span>
              <span style="position: relative; padding: 0 16px 16px"><b class="hc" style="font-size: 20px; display: block">{{ c.titulo || 'Sem título' }}</b><span class="mono mut" style="font-size: 14px">{{ STATUS[c.status].toUpperCase() }}{{ store.livro.lidos.includes(c.id) ? ' · LIDO' : '' }}</span></span>
            </a>
            <div v-if="mestre && !caps.length" class="drop" style="height: 200px"><span style="font-size: 16px">Ato sem capítulos.</span></div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
