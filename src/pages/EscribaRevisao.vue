<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { store, avisar } from '@/store'
import { analisarRevisao, capituloEmCurso, publicarRevisao, rotaCapitulo } from '@/lib/livro'
import Restrito from '@/components/Restrito.vue'

/** Escriba · revisão do capítulo colado: [FATO], [FALA] e [LACUNA]. Só publica com todas as lacunas respondidas. */
const mestre = computed(() => store.papel === 'mestre')
const caps = computed(() => [...store.livro.capitulos].sort((a, b) => a.numero - b.numero))
const capId = ref<string | null>(capituloEmCurso('mestre')?.id ?? caps.value.at(-1)?.id ?? null)
const cap = computed(() => store.livro.capitulos.find((c) => c.id === capId.value) ?? null)
const texto = ref('')
const respostas = ref<string[]>([])
const aprovado = ref(false)
const analise = computed(() => analisarRevisao(texto.value))
watch(() => analise.value.lacunas.length, (n) => (respostas.value = Array.from({ length: n }, (_, i) => respostas.value[i] ?? '')))
const faltam = computed(() => analise.value.lacunas.filter((_, i) => !respostas.value[i]?.trim()).length)
const palavras = computed(() => (texto.value.trim() ? texto.value.trim().split(/\s+/).length : 0))

/** Pedaços do texto com as marcas destacadas (as lacunas preenchidas já aparecem com a resposta). */
const pedacos = computed(() => {
  const out: { tipo: 't' | 'fato' | 'fala' | 'lac' | 'ok'; texto: string }[] = []
  let k = 0
  let ultimo = 0
  for (const m of texto.value.matchAll(/\[(FATO|FALA|LACUNA):[^\]]*\]/g)) {
    if (m.index! > ultimo) out.push({ tipo: 't', texto: texto.value.slice(ultimo, m.index) })
    if (m[1] === 'LACUNA') {
      const r = respostas.value[k++]?.trim()
      out.push(r ? { tipo: 'ok', texto: r } : { tipo: 'lac', texto: m[0] })
    } else out.push({ tipo: m[1] === 'FATO' ? 'fato' : 'fala', texto: m[0] })
    ultimo = m.index! + m[0].length
  }
  if (ultimo < texto.value.length) out.push({ tipo: 't', texto: texto.value.slice(ultimo) })
  return out
})
function aprovar() {
  if (!cap.value) return
  try {
    publicarRevisao(cap.value.id, texto.value, respostas.value)
    aprovado.value = true
    avisar('Capítulo publicado para o grupo.')
  } catch (e) {
    avisar(e instanceof Error ? e.message : 'Não foi possível publicar.', true)
  }
}
</script>

<template>
  <div class="pa pg">
    <div class="atmo" style="background: radial-gradient(70% 40% at 100% 0, rgba(139,15,12,.22), transparent 70%), linear-gradient(rgba(232,220,200,.02) 1px, transparent 1px) 0 0/56px 56px, #0E0C0B"></div>
    <div v-if="aprovado && cap" class="wrap z" style="padding-top: 16px"><div class="toast" role="status"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m4 12 5 5L20 6" /></svg></span>Capítulo publicado. A guerra continua.<span style="flex: 1"></span><a class="btn btn-s btn-sm" :href="rotaCapitulo(cap)">Ler no Livro</a></div></div>

    <main class="wrap z" style="padding-top: 20px; padding-bottom: 44px; display: flex; flex-direction: column; gap: 18px">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px">
        <div style="display: flex; flex-direction: column; gap: 16px">
          <nav class="crumbs" aria-label="Caminho"><a href="/comando">COMANDO</a><span>›</span><span>ESCRIBA</span><span>›</span><b>REVISÃO</b></nav>
          <h1 class="dsp dsp-fluid">Revisão do capítulo</h1>
        </div>
        <div v-if="mestre" style="display: flex; flex-wrap: wrap; gap: 8px"><span class="mk mk-fato" style="font-size: 14px">{{ analise.fatos }} FATO(S)</span><span class="mk mk-fala" style="font-size: 14px">{{ analise.falas }} FALA(S)</span><span class="mk" :class="faltam ? 'mk-lac' : 'mk-fato'" style="font-size: 14px">{{ faltam }} LACUNA(S)</span></div>
      </div>

      <Restrito v-if="!mestre" />
      <div v-else-if="!caps.length" class="drop" style="min-height: 220px; padding: 24px"><span class="hc" style="font-size: 22px; color: var(--osso)">Nenhum capítulo no Livro.</span><span style="font-size: 16px">Crie o capítulo no Livro antes de revisar o texto.</span><a class="btn btn-s" href="/livro">Abrir o Livro</a></div>
      <div v-else style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
        <section class="pn metal" style="--cut: 20px; flex: 999 1 560px; min-width: 0; padding: clamp(16px, 3vw, 26px); display: flex; flex-direction: column; gap: 16px" aria-label="Capítulo colado para revisão">
          <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end">
            <div class="fld" style="flex: 1 1 260px"><label for="rev-cap">Capítulo</label><select id="rev-cap" v-model="capId" class="inp"><option v-for="c in caps" :key="c.id" :value="c.id">Capítulo {{ c.numero }} · {{ c.titulo || 'Sem título' }}</option></select></div>
            <span class="mono mut" style="font-size: 14px">{{ palavras }} PALAVRAS</span>
          </div>
          <div class="fld"><label for="rev-texto">Colar capítulo</label><textarea id="rev-texto" v-model="texto" class="inp lore" rows="10" placeholder="Cole aqui o texto que o Escriba devolveu."></textarea></div>
          <div v-if="texto" class="lore" style="font-size: 18px; line-height: 1.85; max-width: 760px; white-space: pre-line" aria-label="Prévia com as marcas">
            <template v-for="(p, i) in pedacos" :key="i"><span v-if="p.tipo === 't'">{{ p.texto }}</span><span v-else class="mk" :class="{ 'mk-fato': p.tipo === 'fato' || p.tipo === 'ok', 'mk-fala': p.tipo === 'fala', 'mk-lac': p.tipo === 'lac' }">{{ p.texto }}</span></template>
          </div>
          <div class="hr"></div>
          <div style="display: flex; flex-wrap: wrap; gap: 18px; align-items: center">
            <span class="eb">Legenda</span>
            <span class="mk mk-fato" style="font-size: 14px">[FATO] tirado das notas</span>
            <span class="mk mk-fala" style="font-size: 14px">[FALA] citação autorizada</span>
            <span class="mk mk-lac" style="font-size: 14px">[LACUNA] o Escriba não inventa</span>
            <span class="mut" style="font-size: 15px">As marcas somem ao publicar.</span>
          </div>
        </section>

        <aside class="pn metal e-sangue" style="--cut: 20px; flex: 1 1 340px; max-width: 440px; padding: 22px; display: flex; flex-direction: column; gap: 16px" aria-label="Revisão">
          <h2 class="hc" style="font-size: 24px">Revisão</h2>
          <div v-for="(l, i) in analise.lacunas" :key="i" class="fld" style="padding: 14px; background: rgba(179,32,27,.12); border: 1px dashed var(--alerta)">
            <label :for="'lac-' + i" style="color: #FF9488">Lacuna {{ i + 1 }} · {{ l }}</label>
            <input :id="'lac-' + i" v-model="respostas[i]" class="inp" placeholder="Responda em uma linha" />
          </div>
          <p v-if="!analise.lacunas.length" class="mut" style="font-size: 15px">{{ texto ? 'Nenhuma lacuna: o texto pode ser publicado.' : 'Cole o capítulo para começar.' }}</p>
          <div class="hr"></div>
          <p v-if="cap?.texto.trim() && !aprovado" class="mut" style="font-size: 14px" role="note">Este capítulo já tem texto: publicar substitui o texto atual. As imagens que você inseriu no texto continuam, no fim do capítulo.</p>
          <button class="btn btn-p btn-lg btn-w" :disabled="!texto.trim() || !!faltam || aprovado" @click="aprovar">Aprovar e publicar</button>
          <span v-if="faltam" class="c-alerta" style="font-size: 15px">Configuração instável: preencha {{ faltam > 1 ? 'as lacunas' : 'a lacuna' }} para aprovar.</span>
          <span class="mut" style="font-size: 14px">Qualquer jogador pode pedir que uma fala ou trecho sobre o seu personagem seja retirado.</span>
        </aside>
      </div>
    </main>
  </div>
</template>
