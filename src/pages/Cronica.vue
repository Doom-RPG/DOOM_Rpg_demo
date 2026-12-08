<script setup lang="ts">
import { computed, ref } from 'vue'
import { PM_DOIS_NIVEIS, TETO_ATO } from '@/rules/dados'
import { derivar, sinal } from '@/rules/motor'
import { pmAtual, store } from '@/store'
import { atoDe, capituloEmCurso, capitulosDoAto, rotaCapitulo } from '@/lib/livro'
import Arte from '@/components/Arte.vue'
import ImagemMidia from '@/components/ImagemMidia.vue'
import ImportarCampanha from '@/components/ImportarCampanha.vue'

/** Crônica: onde a guerra está. Atos, capítulo em curso, objetivos revelados e o quadro da Base Tycho. */
const mestre = computed(() => store.papel === 'mestre')
const c = computed(() => store.campanha)
const atual = computed(() => capituloEmCurso(store.papel))
const atoAtual = computed(() => (atual.value ? atoDe(atual.value) : null))
const caps = computed(() => (atoAtual.value ? capitulosDoAto(atoAtual.value.id, store.papel) : []))
const atos = computed(() => (Object.keys(TETO_ATO) as (keyof typeof TETO_ATO)[]).map((n) => {
  const a = store.livro.atos.find((x) => x.numero === n)
  const lista = a ? capitulosDoAto(a.id, store.papel) : []
  return { n, a, lista, faixa: lista.length ? `Cap. ${lista[0].numero}–${lista.at(-1)!.numero}` : '' }
}))
const ultimoPublicado = computed(() => [...store.livro.capitulos].filter((x) => x.publicado).sort((a, b) => b.numero - a.numero)[0] ?? null)
const fichas = computed(() => store.combatentes.filter((p) => p.status !== 'rascunho').map((p) => ({ p, d: derivar(p) })))
const pm = computed(() => pmAtual())
const hora = (iso: string) => new Date(iso).toTimeString().slice(0, 5)
const STATUS = { selado: 'selado', em_curso: 'atual', concluido: 'concluído' }

// prisão (o Mestre registra; a pena é texto livre)
const preso = ref({ nome: '', infracao: '', pena: '' })
function prender() {
  if (!preso.value.nome.trim()) return
  store.campanha.prisao.push({ id: 'p' + Date.now().toString(36), ...preso.value })
  preso.value = { nome: '', infracao: '', pena: '' }
}
</script>

<template>
  <div class="pa pg">
    <div class="atmo"></div>
    <div v-if="c.aoVivo" class="z" style="background: linear-gradient(90deg, #2A0A08, #160E0C 60%); border-bottom: 1px solid var(--uac)">
      <div class="wrap" style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; min-height: 64px; padding-top: 10px; padding-bottom: 10px">
        <span class="live">Ao vivo · Transmissão ativa</span>
        <ol style="display: flex; flex-wrap: wrap; gap: 4px 18px; flex: 1; min-width: 240px" aria-label="Transmissão">
          <li v-for="f in c.feed.slice(0, 4)" :key="f.id" class="mono" style="font-size: 15px"><span class="mut">{{ hora(f.quando) }}</span> {{ f.texto }}</li>
          <li v-if="!c.feed.length" class="mono mut" style="font-size: 15px">Nenhuma cena transmitida ainda.</li>
        </ol>
        <span class="mut" style="font-size: 15px">Atraso de uma cena</span>
      </div>
    </div>

    <main class="wrap z" style="padding-top: 20px; padding-bottom: 44px; display: flex; flex-direction: column; gap: 20px">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px">
        <div style="display: flex; flex-direction: column; gap: 16px">
          <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><b>CRÔNICA</b></nav>
          <h1 class="dsp dsp-fluid">Crônica da campanha</h1>
        </div>
        <p class="lore" style="font-size: 18px; font-style: italic">Onde a guerra está. Nada do que vem depois.</p>
      </div>

      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 14px" aria-label="Atos">
        <template v-for="x in atos" :key="x.n">
          <a v-if="x.lista.length" :href="rotaCapitulo(x.lista[0])" class="pn" :class="{ 'e-brasa': atoAtual?.id === x.a?.id }" :aria-current="atoAtual?.id === x.a?.id ? 'true' : undefined" style="height: 150px; display: flex; flex-direction: column; justify-content: flex-end">
            <span v-if="x.lista[0].capa" style="position: absolute; inset: 0"><ImagemMidia :id="x.lista[0].capa" alt="" /></span>
            <span v-else style="position: absolute; inset: 0"><Arte src="/img/inferno.jpg" alt="" :w="1600" :h="900" /></span>
            <div class="fade-b"></div>
            <div style="position: relative; padding: 14px 16px; display: flex; justify-content: space-between; align-items: flex-end; gap: 8px"><span><span class="eb" style="color: var(--osso)">Ato {{ x.n }}</span><b class="hc" style="display: block; font-size: 22px">{{ x.a?.titulo || 'Sem título' }}</b></span><span class="tag dim">{{ x.faixa }}</span></div>
          </a>
          <div v-else class="pn static" style="height: 150px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 6px" :aria-label="`Ato ${x.n}, sinal perdido`">
            <span class="eb" style="position: relative">Ato {{ x.n }}</span>
            <b class="hc glitch c-alerta" style="position: relative; font-size: 24px">Sinal perdido</b>
          </div>
        </template>
      </section>

      <section v-if="caps.length" :aria-label="`Capítulos do Ato ${atoAtual?.numero}`" style="display: flex; flex-direction: column; gap: 10px">
        <span class="eb">Ato {{ atoAtual?.numero }} · capítulos</span>
        <ol style="position: relative; display: grid; gap: 0" :style="{ gridTemplateColumns: `repeat(${caps.length}, minmax(0, 1fr))` }">
          <li v-for="x in caps" :key="x.id" style="display: flex; flex-direction: column; align-items: center; gap: 8px; position: relative; text-align: center">
            <span style="width: 28px; height: 28px; transform: rotate(45deg)" :style="x.status === 'concluido' ? 'background: #3A2A0C; border: 2px solid var(--ouro)' : x.status === 'em_curso' ? 'background: var(--uac); border: 2px solid var(--osso); box-shadow: 0 0 16px rgba(226,88,34,.7)' : 'background: #141110; border: 2px dashed var(--fumaca)'"></span>
            <b style="font-size: 15px; letter-spacing: .1em; text-transform: uppercase" :class="{ mut: x.status === 'selado' }">Cap. {{ x.numero }} · {{ STATUS[x.status] }}</b>
          </li>
        </ol>
      </section>

      <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start">
        <section v-if="atual" class="pn metal e-sangue" style="--cut: 22px; flex: 999 1 620px; min-width: 0; display: flex; flex-direction: column" aria-label="Capítulo atual">
          <div style="position: relative; height: clamp(180px, 26vw, 260px); overflow: hidden">
            <ImagemMidia v-if="atual.capa" :id="atual.capa" :alt="`Capa do capítulo ${atual.numero}`" />
            <Arte v-else src="/img/inferno.jpg" alt="" :w="1600" :h="900" />
            <div class="fade-b"></div>
            <div style="position: absolute; left: clamp(16px, 3vw, 28px); bottom: 20px; right: 20px; display: flex; flex-direction: column; gap: 8px">
              <span class="eb" style="color: var(--osso)">Capítulo {{ atual.numero }} · em curso</span>
              <h2 class="dsp" style="font-size: clamp(34px, 5vw, 56px)">{{ atual.titulo || 'Sem título' }}</h2>
            </div>
          </div>
          <div style="padding: 24px clamp(16px, 3vw, 28px) 28px; display: flex; flex-wrap: wrap; gap: 28px">
            <div style="flex: 3 1 300px; display: flex; flex-direction: column; gap: 14px">
              <p class="lore" style="font-size: 18px" :class="{ mut: !atual.resumo }">{{ atual.resumo || 'O Mestre ainda não escreveu o resumo deste capítulo.' }}</p>
              <div v-if="atual.local" style="display: flex; gap: 10px; align-items: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12Z" /><circle cx="12" cy="10" r="2.5" /></svg><span style="font-size: 17px">{{ atual.local }}</span></div>
              <div style="display: flex; flex-direction: column; gap: 8px">
                <span class="eb">Objetivos conhecidos</span>
                <p v-for="o in atual.objetivos.filter((x) => mestre || x.revelado)" :key="o.id" style="font-size: 17px; display: flex; gap: 10px" :class="{ mut: !o.cumprido }"><span :class="o.cumprido ? 'c-praetor' : ''" aria-hidden="true">{{ o.cumprido ? '■' : '□' }}</span>{{ o.texto }}<span class="vh">{{ o.cumprido ? ' (cumprido)' : ' (em aberto)' }}</span></p>
                <p class="mut" style="font-size: 17px; display: flex; gap: 10px"><span aria-hidden="true">□</span>O Mestre revela o próximo objetivo</p>
              </div>
            </div>
            <div style="flex: 2 1 220px; display: flex; flex-direction: column; gap: 14px">
              <div class="at" style="align-items: flex-start; padding: 14px"><span class="k">Nível do grupo</span><span class="v" style="font-size: 34px">{{ String(c.nivelGrupo).padStart(2, '0') }}</span></div>
              <div v-if="c.marcos.visivel" style="display: flex; flex-direction: column; gap: 6px">
                <div style="display: flex; justify-content: space-between"><span class="eb">Pontos de Marco</span><span class="mono" style="font-size: 15px">{{ pm }} / {{ PM_DOIS_NIVEIS }}</span></div>
                <div class="trk honra lg"><b :style="{ width: Math.min(100, (pm / PM_DOIS_NIVEIS) * 100) + '%' }"></b></div>
                <span class="mut" style="font-size: 14px">Visível porque o Mestre liberou</span>
              </div>
              <div style="display: flex; flex-direction: column; gap: 8px">
                <span class="eb">Quem estava lá</span>
                <div style="display: flex; gap: 8px; flex-wrap: wrap"><span v-for="f in fichas" :key="f.p.id" class="chip">{{ f.p.nome }}</span><span v-if="!fichas.length" class="mut" style="font-size: 15px">Nenhum combatente registrado.</span></div>
              </div>
            </div>
          </div>
        </section>
        <section v-else class="pn metal" style="flex: 999 1 620px; min-width: 0; min-height: 260px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; text-align: center" aria-label="Capítulo atual">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="1.8" aria-hidden="true"><path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01" /></svg>
          <b class="hc" style="font-size: 24px">Nenhum capítulo em curso.</b>
          <span style="font-size: 16px; color: #D9CDB8">{{ mestre ? 'Marque um capítulo como “Em curso” no Livro para ele aparecer aqui.' : 'Quando o Mestre abrir o capítulo, ele aparece aqui.' }}</span>
          <a v-if="mestre" class="btn btn-s" href="/livro">Abrir o Livro</a>
          <ImportarCampanha v-else />
        </section>

        <aside style="flex: 1 1 320px; max-width: 420px; display: flex; flex-direction: column; gap: 16px">
          <a v-if="ultimoPublicado" :href="rotaCapitulo(ultimoPublicado)" class="pn heat" style="display: flex; flex-direction: column; min-height: 200px; justify-content: flex-end">
            <span style="position: absolute; inset: 0"><ImagemMidia v-if="ultimoPublicado.capa" :id="ultimoPublicado.capa" alt="" /><Arte v-else src="/img/argent-dnur.jpg" alt="" :w="1600" :h="900" /></span>
            <div class="fade-b"></div>
            <div style="position: relative; padding: 18px; display: flex; flex-direction: column; gap: 6px">
              <span class="eb" style="color: var(--osso)">Do Livro</span>
              <b class="hc" style="font-size: 24px">Cap. {{ ultimoPublicado.numero }} · {{ ultimoPublicado.titulo || 'publicado' }}</b>
              <span style="font-weight: 700; font-size: 15px; letter-spacing: .14em; text-transform: uppercase">Ler o capítulo ›</span>
            </div>
          </a>

          <section class="pn metal" style="padding: 20px; display: flex; flex-direction: column; gap: 14px" aria-label="Quadro da Base Tycho">
            <h2 class="hc" style="font-size: 22px">Quadro da Base Tycho</h2>
            <div class="orn"><i></i></div>
            <span class="eb">Honra</span>
            <div v-if="fichas.length" style="display: grid; grid-template-columns: minmax(56px, auto) 1fr 110px; gap: 8px; align-items: center; font-size: 16px">
              <template v-for="f in fichas" :key="f.p.id">
                <b>{{ f.p.nome.split(' ')[0] }}</b><div class="trk honra" role="img" :aria-label="`Honra ${sinal(f.p.honra)}`"><b :style="{ width: f.d.honra.pct + '%' }"></b></div><span class="mono c-ouro" style="font-size: 14px">{{ sinal(f.p.honra) }} {{ f.d.honra.faixa.toUpperCase() }}</span>
              </template>
            </div>
            <p v-else class="mut" style="font-size: 15px">Nenhum combatente registrado.</p>
            <div class="hr"></div>
            <span class="eb">Prisão</span>
            <div v-for="x in c.prisao" :key="x.id" style="display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 12px; background: #0C0A09; border: 1px solid var(--sangue)">
              <span><b style="font-size: 17px">{{ x.nome }}</b><span class="mut" style="display: block; font-size: 14px">{{ x.infracao }}</span></span>
              <span class="mono c-alerta" style="font-size: 16px; font-weight: 700">{{ x.pena }}</span>
              <button v-if="mestre" class="btn btn-g btn-sm" :aria-label="`Soltar ${x.nome}`" @click="c.prisao = c.prisao.filter((y) => y.id !== x.id)">Soltar</button>
            </div>
            <p v-if="!c.prisao.length" class="mut" style="font-size: 15px">Celas vazias.</p>
            <form v-if="mestre" style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px" @submit.prevent="prender">
              <input v-model="preso.nome" class="inp" aria-label="Nome do preso" placeholder="Quem" />
              <input v-model="preso.pena" class="inp" aria-label="Pena" placeholder="Pena" />
              <input v-model="preso.infracao" class="inp" style="grid-column: 1 / -1" aria-label="Infração" placeholder="Infração" />
              <button type="submit" class="btn btn-s btn-sm on-carvao" style="grid-column: 1 / -1">Registrar prisão</button>
            </form>
            <div class="hr"></div>
            <span class="eb">Rancho da Tropa · hoje</span>
            <p style="font-size: 16px" :class="{ mut: !c.rancho }">{{ c.rancho || 'O cardápio do dia ainda não saiu.' }}</p>
          </section>
        </aside>
      </div>
    </main>
  </div>
</template>
