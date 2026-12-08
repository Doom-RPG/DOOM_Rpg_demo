<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ANTECEDENTES, ARMAS, CLASSES, FAIXAS_HONRA, ITENS, MUNICAO, ORIGENS, PERICIA, RACAS, REGRAS } from '@/rules/dados'
import { NOME_LISTA, PROTOCOLOS } from '@/rules/protocolos'
import Arte from '@/components/Arte.vue'

/** Arquivos: glossário com cartões de regra e a busca global ("Vasculhar os arquivos…"). */
const route = useRoute()
const q = ref(String(route.query.q ?? ''))
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

interface Item { grupo: string; titulo: string; texto: string; href?: string; img?: string }
const TUDO: Item[] = [
  ...ITENS.map((i) => ({ grupo: 'Equipamentos e itens', titulo: i.nome, texto: i.texto, img: i.img })),
  ...PROTOCOLOS.map((x) => ({ grupo: 'Protocolos', titulo: x.nome, texto: `${x.nivel ? x.nivel + 'º nível' : 'Truque'} · ${x.tipo} · ${x.ativacao} · ${x.alcance}. ${x.efeito} (${x.classes.map((c) => NOME_LISTA[c]).join(', ')})` })),
  ...Object.values(REGRAS).map((r) => ({ grupo: 'Regras', titulo: r.titulo, texto: r.texto + ' · ' + r.fonte })),
  ...RACAS.map((r) => ({ grupo: 'Raças', titulo: r.nome, texto: r.frase, href: '/recrutamento/racas/' + r.id })),
  ...RACAS.flatMap((r) => [...r.fortes, ...r.fracos].map((t) => ({ grupo: 'Traços de raça', titulo: `${t.nome} (${r.curto})`, texto: t.texto, href: '/recrutamento/racas/' + r.id }))),
  ...ORIGENS.map((o) => ({ grupo: 'Origens', titulo: o.nome, texto: o.frase, href: '/recrutamento/origens' })),
  ...CLASSES.map((c) => ({ grupo: 'Classes', titulo: c.nome, texto: `${c.frase} Gancho DOOM: ${c.gancho.nome}. ${c.gancho.texto}`, href: '/recrutamento/classes/' + c.id })),
  ...Object.values(ARMAS).map((a) => ({ grupo: 'Armas', titulo: a.nome, texto: `${a.nivel} · ${a.dano} de ${a.tipoDano} · ${a.alcance}${a.mun ? ` · ${MUNICAO[a.mun.tipo].nome.toLowerCase()} ${a.mun.gasto}` : ''} · ${a.nota ?? ''}`, img: a.img })),
  ...ANTECEDENTES.map((a) => ({ grupo: 'Antecedentes', titulo: a.nome, texto: a.pericias.map((s) => PERICIA[s].nome).join(' e ') })),
  ...FAIXAS_HONRA.map((f) => ({ grupo: 'Honra', titulo: `${f.nome} (${f.min} a ${f.max})`, texto: f.efeito })),
  ...Object.values(MUNICAO).map((m) => ({ grupo: 'Munição', titulo: m.nome, texto: `Reserva ${m.reserva[0]} · Bandoleira I ${m.reserva[1]} · Bandoleira II ${m.reserva[2]}` })),
]
const grupos = computed(() => {
  const termo = norm(q.value.trim())
  const achados = termo ? TUDO.filter((i) => norm(i.titulo + ' ' + i.texto).includes(termo)) : TUDO.filter((i) => ['Regras', 'Honra', 'Munição'].includes(i.grupo))
  const out: Record<string, Item[]> = {}
  for (const i of achados) (out[i.grupo] ??= []).push(i)
  return out
})
const total = computed(() => Object.values(grupos.value).reduce((s, g) => s + g.length, 0))
</script>

<template>
  <div class="pa pg">
    <div class="atmo"></div>
    <main class="wrap z" style="max-width: 1100px; padding-top: 20px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 20px">
      <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><b>ARQUIVOS</b></nav>
      <div style="display: flex; flex-direction: column; gap: 10px">
        <h1 class="dsp dsp-fluid">Arquivos</h1>
        <p class="lore" style="font-size: 20px; font-style: italic">Conhecimento é munição.</p>
      </div>
      <label class="srch" style="width: 100%; margin: 0; height: 52px">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21" /></svg>
        <input v-model="q" type="search" placeholder="Vasculhar os arquivos…" aria-label="Buscar nos arquivos" />
      </label>
      <span class="mono mut" style="font-size: 14px">{{ q.trim() ? `${total} RESULTADO(S)` : 'GLOSSÁRIO · REGRAS DO PROTOCOLO ARGENT' }}</span>

      <div v-if="!total" class="drop" style="min-height: 220px; padding: 24px"><span class="hc" style="font-size: 22px; color: var(--osso)">Nenhum sinal nesta frequência.</span><span style="font-size: 16px">Tente outro termo: uma raça, uma arma, uma regra.</span></div>

      <section v-for="(itens, g) in grupos" :key="g" style="display: flex; flex-direction: column; gap: 12px" :aria-label="String(g)">
        <div style="display: flex; align-items: center; gap: 14px"><h2 class="hc" style="font-size: 22px">{{ g }}</h2><div class="orn" style="flex: 1"><i></i></div><span class="mono mut" style="font-size: 14px">{{ itens.length }}</span></div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr)); gap: 12px">
          <component :is="i.href ? 'a' : 'div'" v-for="i in itens" :key="i.grupo + i.titulo" :href="i.href" class="rc" :class="{ heat: i.href }" style="max-width: none; box-shadow: none; display: block">
            <span v-if="i.img" style="display: block; height: 96px; margin: -2px 0 10px"><Arte :src="i.img" :alt="i.titulo" :w="850" :h="280" poco /></span>
            <h5>{{ i.titulo }}</h5>
            <p>{{ i.texto }}</p>
          </component>
        </div>
      </section>

      <section class="pn poco" style="padding: 20px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center" aria-label="Biblioteca">
        <span class="eb" style="flex: 1 1 220px; color: var(--osso)">Biblioteca</span>
        <a class="btn btn-s" href="/sistema/componentes">Biblioteca de componentes</a>
        <a class="btn btn-s" href="/sistema/estados">Estados do sistema</a>
      </section>
    </main>
  </div>
</template>
