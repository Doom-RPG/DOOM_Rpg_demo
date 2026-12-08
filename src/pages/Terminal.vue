<script setup lang="ts">
import { computed } from 'vue'
import { pmAtual, store, niveisPendentes } from '@/store'
import { derivar, rotulo, sinal } from '@/rules/motor'
import { ORIGEM, RACA } from '@/rules/dados'
import { contagemCodex } from '@/lib/codex'
import Arte from '@/components/Arte.vue'
import ImportarCampanha from '@/components/ImportarCampanha.vue'
import Retrato from '@/components/Retrato.vue'

const c = computed(() => store.campanha)
const hoje = new Date().toLocaleDateString('pt-BR').split('/').join('.')
const fichas = computed(() =>
  store.combatentes.map((p) => ({ p, d: derivar(p), origem: p.raca ? ORIGEM[RACA[p.raca].origem].nome : '', pend: niveisPendentes(p) })),
)
const revelados = computed(() => {
  const k = contagemCodex(store.papel)
  return k.demonios.revelados + k.maykr.revelados + k.uac.revelados + k.aliados.revelados
})
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>
  <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>

  

  <main class="wrap z" style="padding-top: 26px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 26px">
    <div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 12px">
      <p class="lore" style="font-size: 20px; font-style: italic; color: var(--osso)">O Inferno não espera. Registre seu combatente.</p>
      <p class="mono mut" style="font-size: 14px">TERMINAL UAC-ARG/01 · SINAL ESTÁVEL · {{ hoje }}</p>
    </div>

    <section style="display: flex; flex-wrap: wrap; gap: 20px" aria-label="Campanha em curso">
      <div class="pn e-sangue" style="--cut: 22px; flex: 3 1 640px; min-height: 430px; display: flex; flex-direction: column; justify-content: flex-end">
        <span style="position: absolute; inset: 0; z-index: 0"><Arte src="/img/inferno.jpg" alt="Fornalhas do Inferno sob céu de brasa" :w="1600" :h="900" eager /></span>
        <div class="fade-l" style="z-index: 0"></div>
        <div class="scan" style="z-index: 0; opacity: .5"></div>
        <div style="position: relative; padding: clamp(20px, 4vw, 36px) clamp(18px, 4vw, 40px); display: flex; flex-direction: column; gap: 16px; max-width: 640px">
          <div style="display: flex; gap: 10px; align-items: center"><span class="tag">Campanha em curso</span><span class="eb" style="color: var(--osso)">Ato {{ c.ato }} · Capítulo {{ c.capitulo }}</span></div>
          <h1 class="dsp" style="font-size: clamp(42px, 6vw, 76px); max-width: 8em" :class="{ mut: !c.titulo }">{{ c.titulo || 'A guerra ainda não começou' }}</h1>
          <p class="lore" style="font-size: 18px; max-width: 520px; color: #D9CDB8">{{ c.resumo || 'O Mestre abre o primeiro capítulo quando a mesa estiver pronta.' }}</p>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 24px; margin-top: 6px">
            <div><div class="eb">Nível do grupo</div><div class="mono" style="font-size: 30px; font-weight: 700">{{ String(c.nivelGrupo).padStart(2, '0') }}</div></div>
            <div style="width: 1px; height: 44px; background: var(--linha2)"></div>
            <div><div class="eb">Próxima sessão</div><div class="mono" style="font-size: 18px; font-weight: 700">{{ c.proximaSessao || '—' }}</div></div>
            <a class="btn btn-s" href="/cronica" style="margin-left: 8px">Ver Crônica<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a>
          </div>
        </div>
      </div>

      <aside class="pn metal" style="flex: 1 1 300px; padding: 24px; display: flex; flex-direction: column; gap: 16px" aria-label="Ordens do dia">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
          <h2 class="hc" style="font-size: 22px">Ordens do dia</h2>
          <span class="mono mut" style="font-size: 14px">MESTRE</span>
        </div>
        <div class="orn"><i></i></div>
        <div style="display: flex; flex-direction: column; gap: 4px">
          <div class="eb">Próxima sessão</div>
          <p style="font-size: 18px; font-weight: 600">{{ c.proximaSessaoLonga || c.proximaSessao || 'Nenhuma sessão marcada.' }}</p>
        </div>
        <div class="hr"></div>
        <div style="display: flex; flex-direction: column; gap: 4px">
          <div class="eb">Desde a última</div>
          <p style="font-size: 17px" :class="{ mut: !c.desdeAUltima }">{{ c.desdeAUltima || 'Nada registrado ainda.' }}</p>
        </div>
        <div class="hr"></div>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <div class="eb">Liberado</div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px">
            <span v-if="c.interludio" class="chip ouro">Interlúdio · +{{ c.interludio }} {{ c.interludio > 1 ? 'níveis' : 'nível' }}</span>
            <span v-if="revelados" class="chip">Codex · {{ revelados }} {{ revelados > 1 ? 'arquivos revelados' : 'arquivo revelado' }}</span>
            <span v-if="c.marcos.visivel" class="chip">Pontos de Marco · {{ pmAtual() }} PM</span>
            <span v-if="!c.interludio && !revelados && !c.marcos.visivel" class="mut" style="font-size: 15px">Nada liberado ainda.</span>
          </div>
        </div>
        <template v-if="c.aviso">
          <div class="hr"></div>
          <p class="lore" style="font-size: 16px; font-style: italic; color: #D9CDB8">“{{ c.aviso }}”</p>
        </template>
        <template v-if="store.papel !== 'mestre'">
          <div class="hr"></div>
          <ImportarCampanha />
        </template>
      </aside>
    </section>

    <section style="display: flex; flex-wrap: wrap; gap: 18px" aria-label="Portas do site">
      <a class="heat" href="/recrutamento" style="flex: 2 1 440px; min-width: 0; display: block">
        <div class="pn e-brasa mira m-brasa" style="--cut: 20px; --mi: 14px; height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <span style="position: absolute; inset: 0"><Arte src="/img/humanos.jpg" alt="Combatentes humanos da UAC" pos="50% 30%" :w="1600" :h="900" /></span>
          <div class="fade-b"></div>
          <div style="position: relative; padding: clamp(18px, 4vw, 26px) clamp(16px, 4vw, 28px); display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
            <div style="display: flex; flex-direction: column; gap: 6px">
              <span class="mono c-brasa" style="font-size: 14px">P-01</span>
              <h3 class="dsp" style="font-size: 44px">Recrutamento</h3>
              <p style="font-size: 18px; color: #E2D6C2">Forje um novo combatente.</p>
            </div>
            <span class="btn btn-p">Entrar<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></span>
          </div>
        </div>
      </a>
      <a class="heat" href="/livro" style="flex: 1 1 210px; display: block">
        <div class="pn" style="height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <span style="position: absolute; inset: 0"><Arte src="/img/argent-dnur.jpg" alt="Fortaleza de Argent D'Nur sob tempestade" pos="30% 50%" :w="1600" :h="900" /></span>
          <div class="fade-b"></div>
          <template v-if="c.aoVivo"><span class="live" style="position: absolute; top: 18px; left: 18px; padding: 6px 10px; background: rgba(10,9,8,.85)">Ao vivo</span></template>
          <div style="position: relative; padding: 22px; display: flex; flex-direction: column; gap: 6px">
            <span class="mono mut" style="font-size: 14px">P-02</span>
            <h3 class="hc" style="font-size: 32px">Livro</h3>
            <p style="font-size: 17px; color: #E2D6C2">A guerra, contada.</p>
          </div>
        </div>
      </a>
      <a class="heat" href="/codex" style="flex: 1 1 210px; display: block">
        <div class="pn" style="height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <span style="position: absolute; inset: 0"><Arte src="/img/pacote/sem-faixa/r04-demonio-insurgente.jpg" alt="Demônios do Inferno" pos="50% 25%" /></span>
          <div class="fade-b"></div>
          <div style="position: relative; padding: 22px; display: flex; flex-direction: column; gap: 6px">
            <span class="mono mut" style="font-size: 14px">P-03</span>
            <h3 class="hc" style="font-size: 32px">Codex</h3>
            <p style="font-size: 17px; color: #E2D6C2">Conheça o que você vai matar.</p>
          </div>
        </div>
      </a>
      <a class="heat" href="/cronica" style="flex: 1 1 210px; display: block">
        <div class="pn" style="height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <span style="position: absolute; inset: 0"><Arte src="/img/terra.jpg" alt="A Terra vista do espaço, marcada por focos de fogo" pos="70% 50%" :w="1600" :h="900" /></span>
          <div class="fade-b"></div>
          <div style="position: relative; padding: 22px; display: flex; flex-direction: column; gap: 6px">
            <span class="mono mut" style="font-size: 14px">P-04</span>
            <h3 class="hc" style="font-size: 32px">Crônica</h3>
            <p style="font-size: 17px; color: #E2D6C2">Onde a guerra está agora.</p>
          </div>
        </div>
      </a>
      <a class="heat" href="/arquivos" style="flex: 1 1 210px; display: block">
        <div class="pn metal" style="height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <span style="position: absolute; left: 6%; right: 6%; top: 18%; height: 34%; transform: rotate(-6deg); opacity: .9" aria-hidden="true"><Arte src="/img/pacote/a02-escopeta-de-combate.jpg" alt="" :w="850" :h="280" poco /></span>
          <div class="fade-b"></div>
          <div style="position: relative; padding: 22px; display: flex; flex-direction: column; gap: 6px">
            <span class="mono mut" style="font-size: 14px">P-05</span>
            <h3 class="hc" style="font-size: 32px">Arquivos</h3>
            <p style="font-size: 17px; color: #E2D6C2">Conhecimento é munição.</p>
          </div>
        </div>
      </a>
    </section>

    <section style="display: flex; flex-direction: column; gap: 14px" aria-label="Meus Combatentes">
      <div style="display: flex; align-items: center; gap: 16px">
        <h2 class="hc" style="font-size: 24px">Meus Combatentes</h2>
        <div class="orn" style="flex: 1"><i></i></div>
        <a v-if="fichas.length" class="btn btn-g btn-sm" href="/combatentes">Ver todos</a>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 16px">
        <p v-if="!fichas.length && !store.rascunho" class="mut" style="flex: 1 1 380px; font-size: 18px; align-self: center">Nenhum combatente registrado.</p>
        <a v-for="f in fichas" :key="f.p.id" :href="'/combatentes/' + f.p.id" class="pn metal heat" style="flex: 1 1 380px; display: flex; gap: 18px; padding: 14px; align-items: center">
          <Retrato :p="f.p" style="width: 96px; height: 116px; flex: none" />
          <div style="display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px"><h3 class="hc" style="font-size: 24px">{{ f.p.nome }}</h3><span class="tag" :class="f.p.status === 'aprovado' ? 'ok' : 'gold'">{{ f.p.status === 'aprovado' ? 'Aprovado' : 'Aguardando o Mestre' }}</span></div>
            <p class="mut" style="font-size: 16px">{{ f.d.rotulo }} · {{ f.origem }}</p>
            <div style="display: flex; gap: 8px; flex-wrap: wrap"><span class="chip">NÍVEL {{ f.p.nivel }}</span><span class="chip ouro">Honra {{ sinal(f.p.honra) }} · {{ f.d.honra.faixa }}</span><span v-if="f.pend" class="chip praetor">Interlúdio +{{ f.pend }}</span></div>
          </div>
        </a>
        <a v-if="store.rascunho" href="/recrutamento/jornada" class="pn metal heat" style="flex: 1 1 380px; display: flex; gap: 18px; padding: 14px; align-items: center">
          <Retrato :p="store.rascunho" style="width: 96px; height: 116px; flex: none; border: 1px dashed var(--linha2)" />
          <div style="display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px"><h3 class="hc" :class="{ mut: !store.rascunho.nome }" style="font-size: 24px">{{ store.rascunho.nome || 'Sem nome' }}</h3><span class="tag dim">Rascunho</span></div>
            <p class="mut" style="font-size: 16px">{{ rotulo(store.rascunho) || 'Raça a definir' }} · passo {{ store.rascunho.passo }}</p>
            <span style="font-weight: 700; font-size: 15px; letter-spacing: .14em; text-transform: uppercase">Continuar de onde parou ›</span>
          </div>
        </a>
        <a href="/recrutamento" class="drop heat" style="flex: 1 1 260px; min-height: 144px">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          <span style="font-weight: 700; font-size: 16px; letter-spacing: .16em; text-transform: uppercase">Novo combatente</span>
        </a>
      </div>
    </section>

    <footer class="mono mut" style="font-size: 14px; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 6px">
      <span>PROTOCOLO ARGENT · PORTAL 1.0</span>
      <span>PROJETO DE FÃ · SEM FINS COMERCIAIS</span>
    </footer>
  </main>
</div>
</template>
