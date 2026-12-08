<script setup lang="ts">
import { computed, ref } from 'vue'
import { FONTES_PM, PM_DOIS_NIVEIS, TETO_ATO, type FontePM } from '@/rules/dados'
import { FACCOES, GRAUS, type Inimigo } from '@/rules/bestiario'
import { derivar, encerrarCapitulo, inimigoVazio, METODOS, sinal } from '@/rules/motor'
import { ajustarPM, avisar, encerrarCapituloAtual, nivelAlvo, pmAtual, registrarPM, removerPM, resetar, store } from '@/store'
import { baixarJson, exportarCampanha, importarCampanha } from '@/lib/pacote'
import EditorAmeaca from '@/components/EditorAmeaca.vue'
import Gaveta from '@/components/Gaveta.vue'

/** Painel do Mestre: o que aqui muda aparece para os jogadores na hora (neste aparelho) ou pelo arquivo da campanha. */
/** a campanha pode ser trocada inteira (importar, zerar): sempre ler do store */
const c = computed(() => store.campanha)
function liberar(n: number) {
  store.campanha.interludio = n
  avisar(n ? `Interlúdio liberado: +${n} ${n > 1 ? 'níveis' : 'nível'}.` : 'Interlúdio fechado.')
}
function concluir() {
  store.campanha.nivelGrupo = nivelAlvo()
  store.campanha.interludio = 0
  avisar(`Nível do grupo: ${store.campanha.nivelGrupo}.`)
}
function zerar() {
  if (confirm('Apagar campanha, fichas, Livro e Bestiário deste aparelho e começar do zero? Não há como desfazer.')) resetar()
}

// ── método de atributos e rerolagens
const limiteTxt = computed({
  get: () => (store.campanha.limiteRerolagens == null ? '' : String(store.campanha.limiteRerolagens)),
  set: (v: string | number) => (store.campanha.limiteRerolagens = String(v).trim() === '' ? null : Math.max(0, Math.floor(Number(v)) || 0)),
})

// ── Pontos de Marco (R-9.1 e R-9.2)
const pm = computed(() => pmAtual())
const previsao = computed(() => encerrarCapitulo({ nivelGrupo: nivelAlvo(), ato: store.campanha.ato, pm: pm.value }))
const ajuste = ref('')
const nota = ref('')
function ajustar() {
  const v = Math.trunc(Number(ajuste.value))
  if (!v) return
  ajustarPM(v, nota.value)
  ajuste.value = ''
  nota.value = ''
}
const contagem = (f: FontePM) => store.campanha.marcos.registro.filter((r) => r.fonte === f).length
const rotuloFonte = (f: FontePM | 'ajuste') => (f === 'ajuste' ? 'Ajuste manual' : FONTES_PM[f].nome)
const hora = (iso: string) => new Date(iso).toTimeString().slice(0, 5)

// ── transmissão ao vivo (Crônica)
const linhaFeed = ref('')
function postarFeed() {
  if (!linhaFeed.value.trim()) return
  store.campanha.feed.unshift({ id: 'f' + Date.now().toString(36), quando: new Date().toISOString(), texto: linhaFeed.value.trim() })
  linhaFeed.value = ''
}

// ── arquivo da campanha (sincronização sem servidor)
const importando = ref(false)
async function exportar(paraJogadores: boolean) {
  const pac = await exportarCampanha({ paraJogadores })
  const data = new Date().toISOString().slice(0, 10)
  baixarJson(paraJogadores ? `campanha-jogadores-${data}.json` : `campanha-backup-mestre-${data}.json`, pac)
  avisar(paraJogadores ? 'Arquivo dos jogadores pronto: envie para o grupo.' : 'Backup completo salvo.')
}
async function importar(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  importando.value = true
  try {
    const r = await importarCampanha(JSON.parse(await f.text()))
    avisar(`Campanha importada: ${r.capitulos} capítulo(s), ${r.codex} arquivo(s) do Codex.`)
  } catch (err) {
    avisar(err instanceof Error ? err.message : 'Arquivo inválido.', true)
  } finally {
    importando.value = false
    ;(e.target as HTMLInputElement).value = ''
  }
}

// ── bestiário
const busca = ref('')
const faccao = ref('')
const grau = ref('')
const lista = computed(() => {
  const t = busca.value.trim().toLowerCase()
  return store.bestiario.filter((i) => (!t || i.nome.toLowerCase().includes(t)) && (!faccao.value || i.faccao === faccao.value) && (!grau.value || i.grau === grau.value))
})
const editando = ref<Inimigo | null>(null)
const novo = () => (editando.value = inimigoVazio())
function salvarAmeaca(i: Inimigo) {
  const k = store.bestiario.findIndex((x) => x.id === i.id)
  if (k >= 0) store.bestiario[k] = i
  else store.bestiario.push(i)
  editando.value = null
  avisar(`${i.nome} salvo no Bestiário.`)
}
function duplicar(i: Inimigo) {
  const copia: Inimigo = { ...JSON.parse(JSON.stringify(i)), id: inimigoVazio().id, nome: `${i.nome} (cópia)`, revelado: { ficha: false, lore: false, taticas: false, pontoFraco: false } }
  store.bestiario.splice(store.bestiario.indexOf(i) + 1, 0, copia)
}
function apagar(i: Inimigo) {
  if (!confirm(`Apagar ${i.nome} do Bestiário?`)) return
  store.bestiario = store.bestiario.filter((x) => x.id !== i.id)
}
</script>

<template>
  <div class="pa pg">
    <div class="atmo"></div>
    <main class="wrap z" style="max-width: 1100px; padding-top: 20px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 20px">
      <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><b>COMANDO</b></nav>
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px">
        <h1 class="dsp dsp-fluid">Comando</h1><span class="tag">Comando · restrito</span>
      </div>

      <div v-if="store.papel !== 'mestre'" class="pn static" style="padding: 40px 24px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" stroke-width="2" aria-hidden="true" style="position: relative"><path d="M6 11h12v10H6Z" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
        <span class="corrupt" style="position: relative">Arquivo corrompido</span>
        <p style="position: relative; font-size: 17px">O Mestre libera quando a hora chegar.</p>
        <button class="btn btn-s" style="position: relative" @click="store.papel = 'mestre'">Entrar como Mestre</button>
      </div>

      <template v-else>
        <section class="pn metal e-sangue" style="padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Campanha">
          <h2 class="hc" style="font-size: 22px">Campanha</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 12px">
            <div class="fld"><label for="cato">Ato</label><select id="cato" v-model="c.ato" class="inp"><option v-for="(t, a) in TETO_ATO" :key="a" :value="a">Ato {{ a }} · até o {{ t }}º nível</option></select></div>
            <div class="fld"><label for="ccap">Capítulo</label><input id="ccap" v-model.number="c.capitulo" type="number" min="1" class="inp" /></div>
            <div class="fld" style="grid-column: span 2"><label for="ctit">Título do capítulo</label><input id="ctit" v-model="c.titulo" class="inp" /></div>
          </div>
          <div class="fld"><label for="cres">Resumo público</label><textarea id="cres" v-model="c.resumo" class="inp"></textarea></div>
          <button class="sw" :class="{ on: c.aoVivo }" :aria-pressed="c.aoVivo" @click="c.aoVivo = !c.aoVivo"><i></i>Sessão ao vivo</button>
          <form v-if="c.aoVivo" style="display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-end" @submit.prevent="postarFeed">
            <div class="fld" style="flex: 1 1 280px"><label for="cfeed">Linha da transmissão (aparece na Crônica)</label><input id="cfeed" v-model="linhaFeed" class="inp" placeholder="O grupo cruzou o portal." /></div>
            <button type="submit" class="btn btn-s btn-sm on-carvao">Transmitir</button>
          </form>
          <ul v-if="c.feed.length" style="display: flex; flex-direction: column; gap: 4px">
            <li v-for="f in c.feed.slice(0, 6)" :key="f.id" style="display: flex; gap: 10px; align-items: center; font-size: 15px"><span class="mono c-ouro">{{ hora(f.quando) }}</span><span style="flex: 1">{{ f.texto }}</span><button class="btn btn-g btn-sm" :aria-label="`Apagar linha ${f.texto}`" @click="c.feed = c.feed.filter((x) => x.id !== f.id)">Apagar</button></li>
          </ul>
        </section>

        <section class="pn metal" style="padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Ordens do dia">
          <h2 class="hc" style="font-size: 22px">Ordens do dia</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 12px">
            <div class="fld"><label for="cps">Próxima sessão (curta)</label><input id="cps" v-model="c.proximaSessao" class="inp" placeholder="SÁB 21/11 · 19:30" /></div>
            <div class="fld"><label for="cpl">Próxima sessão (por extenso)</label><input id="cpl" v-model="c.proximaSessaoLonga" class="inp" /></div>
          </div>
          <div class="fld"><label for="cdu">Desde a última</label><textarea id="cdu" v-model="c.desdeAUltima" class="inp"></textarea></div>
          <div class="fld"><label for="cav">Aviso do Mestre</label><textarea id="cav" v-model="c.aviso" class="inp"></textarea></div>
          <div class="fld"><label for="cran">Rancho da Tropa · hoje</label><input id="cran" v-model="c.rancho" class="inp" /></div>
        </section>

        <section class="pn metal e-ouro" style="padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Grupo">
          <h2 class="hc" style="font-size: 22px">Grupo</h2>
          <div style="display: flex; flex-wrap: wrap; gap: 18px; align-items: flex-end">
            <div class="fld"><span class="lbl">Nível do grupo</span><span class="ctr"><button aria-label="Diminuir nível do grupo" @click="c.nivelGrupo = Math.max(1, c.nivelGrupo - 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><span class="n">{{ c.nivelGrupo }}</span><button aria-label="Aumentar nível do grupo" @click="c.nivelGrupo = Math.min(20, c.nivelGrupo + 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span></div>
            <div class="fld" style="flex: 1 1 220px"><label for="cmet">Método de atributos</label><select id="cmet" v-model="c.metodo" class="inp"><option v-for="(t, m) in METODOS" :key="m" :value="m">{{ t }}</option></select></div>
            <button class="sw" :class="{ on: c.metodoTravado }" :aria-pressed="c.metodoTravado" @click="c.metodoTravado = !c.metodoTravado"><i></i>Travar método para a mesa</button>
            <div class="fld" style="flex: 0 1 200px"><label for="crer">Rerolagens permitidas</label><input id="crer" v-model="limiteTxt" type="number" min="0" class="inp" placeholder="sem limite" /></div>
          </div>
          <span class="mut" style="font-size: 15px">Destravado, cada jogador escolhe entre Conjunto padrão, Compra de 27 pontos e Rolar dados. Vazio = rerolagens sem limite (atributos e Dado de Vida).</span>
          <span class="eb">Interlúdio · {{ c.interludio ? `+${c.interludio} liberado (alvo: nível ${nivelAlvo()})` : 'fechado' }}</span>
          <div style="display: flex; flex-wrap: wrap; gap: 10px">
            <button class="btn btn-s on-carvao" @click="liberar(1)">Liberar +1 nível</button>
            <button class="btn btn-s on-carvao" @click="liberar(2)">Liberar +2 níveis</button>
            <button class="btn btn-g" @click="liberar(0)">Fechar</button>
            <button class="btn btn-s" :disabled="!c.interludio" @click="concluir">Concluir Interlúdio</button>
          </div>
          <span class="mut" style="font-size: 15px">Todo combatente novo começa no 1º nível; quem entra com o grupo mais alto sobe pelo Interlúdio até o nível do grupo, com os mesmos Cristais do pacote de entrada.</span>
        </section>

        <section class="pn metal e-sangue" style="padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Pontos de Marco">
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; align-items: baseline">
            <h2 class="hc" style="font-size: 22px">Pontos de Marco · Ato {{ c.ato }}, Capítulo {{ c.capitulo }}</h2>
            <span class="mono" style="font-size: 26px; font-weight: 700">{{ pm }} PM</span>
          </div>
          <div class="trk honra lg" role="img" :aria-label="`${pm} de ${PM_DOIS_NIVEIS} PM para dois níveis`"><b :style="{ width: Math.min(100, (pm / PM_DOIS_NIVEIS) * 100) + '%' }"></b></div>
          <p style="font-size: 16px" role="status">{{ previsao.niveis }} {{ previsao.niveis === 1 ? 'nível' : 'níveis' }} ao encerrar<template v-if="previsao.cristais"> · {{ previsao.cristais }} Cristal(is) Sentinela pelo teto do ato (nível {{ TETO_ATO[c.ato] }})</template>. Com {{ PM_DOIS_NIVEIS }} PM ou mais, o grupo sobe dois.</p>
          <div style="display: flex; flex-wrap: wrap; gap: 6px">
            <button v-for="(f, k) in FONTES_PM" :key="k" class="chip" style="min-height: 44px; cursor: pointer" :aria-label="`${f.nome} +${f.pm}${f.max ? ` (máximo ${f.max} por capítulo)` : ''}`" @click="registrarPM(k)">{{ f.nome }} +{{ f.pm }}<template v-if="f.max"> · {{ contagem(k) }}/{{ f.max }}</template></button>
          </div>
          <form style="display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-end" @submit.prevent="ajustar">
            <div class="fld" style="flex: 0 1 140px"><label for="pm-ajuste">Ajuste manual</label><input id="pm-ajuste" v-model="ajuste" type="number" class="inp" placeholder="+2 ou −1" /></div>
            <div class="fld" style="flex: 1 1 220px"><label for="pm-nota">Motivo</label><input id="pm-nota" v-model="nota" class="inp" /></div>
            <button type="button" class="btn btn-s btn-sm on-carvao" @click="ajustar">Ajustar</button>
          </form>
          <ol v-if="c.marcos.registro.length" aria-label="Registro de PM do capítulo" style="display: flex; flex-direction: column; gap: 2px; max-height: 240px; overflow: auto">
            <li v-for="r in [...c.marcos.registro].reverse()" :key="r.id" style="display: grid; grid-template-columns: 52px 1fr auto auto; gap: 10px; align-items: center; padding: 4px 6px; font-size: 15px">
              <span class="mono c-ouro">{{ hora(r.quando) }}</span><span>{{ rotuloFonte(r.fonte) }}{{ r.nota ? ` · ${r.nota}` : '' }}</span><span class="mono">{{ sinal(r.pm) }}</span>
              <button class="btn btn-g btn-sm" :aria-label="`Desfazer ${rotuloFonte(r.fonte)}`" @click="removerPM(r.id)">Desfazer</button>
            </li>
          </ol>
          <p v-else class="mut" style="font-size: 15px">Nenhum ponto registrado neste capítulo.</p>
          <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
            <button class="sw" :class="{ on: c.marcos.visivel }" :aria-pressed="c.marcos.visivel" @click="c.marcos.visivel = !c.marcos.visivel"><i></i>PM visível aos jogadores</button>
            <span style="flex: 1"></span>
            <button class="btn btn-p" @click="encerrarCapituloAtual">Encerrar capítulo</button>
          </div>
          <details v-if="c.marcos.historico.length">
            <summary class="eb" style="cursor: pointer; min-height: 32px">Capítulos encerrados</summary>
            <p v-for="h in c.marcos.historico" :key="h.quando" class="mono mut" style="font-size: 14px">Ato {{ h.ato }} · Cap. {{ h.capitulo }} · {{ h.pm }} PM · +{{ h.niveis }} nível(is){{ h.cristais ? ` · ${h.cristais} Cristal(is)` : '' }}</p>
          </details>
        </section>

        <section class="pn metal" style="padding: 22px; display: flex; flex-direction: column; gap: 12px" aria-label="Fichas">
          <h2 class="hc" style="font-size: 22px">Fichas do grupo</h2>
          <p v-if="!store.combatentes.length" class="mut" style="font-size: 16px">Nenhum combatente registrado.</p>
          <div v-for="p in store.combatentes" :key="p.id" style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px 14px; background: #0C0A09; border: 1px solid var(--linha)">
            <a :href="'/combatentes/' + p.id" style="flex: 1 1 240px; display: flex; flex-direction: column"><b style="font-size: 18px">{{ p.nome }}</b><span class="mono mut" style="font-size: 14px">{{ derivar(p).rotulo }} · NV {{ p.nivel }} · HONRA {{ sinal(p.honra) }}{{ p.rolagensLog?.length ? ` · ${p.rolagensLog.length} rolagem(ns)` : '' }}</span></a>
            <span class="tag" :class="p.status === 'aprovado' ? 'ok' : 'gold'">{{ p.status === 'aprovado' ? 'Aprovado' : 'Aguardando' }}</span>
            <button v-if="p.status !== 'aprovado'" class="btn btn-s btn-sm" @click="p.status = 'aprovado'">Aprovar</button>
            <button v-else class="btn btn-g btn-sm" @click="p.status = 'aguardando'">Devolver</button>
          </div>
        </section>

        <section class="pn metal e-sangue" style="padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Bestiário">
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; align-items: baseline">
            <h2 class="hc" style="font-size: 22px">Bestiário · {{ store.bestiario.length }} ameaças</h2>
            <button class="btn btn-s btn-sm on-carvao" @click="novo">Nova ameaça</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 10px">
            <div class="fld"><label for="bbusca">Buscar</label><input id="bbusca" v-model="busca" type="search" class="inp" placeholder="Nome da ameaça" /></div>
            <div class="fld"><label for="bfac">Facção</label><select id="bfac" v-model="faccao" class="inp"><option value="">Todas</option><option v-for="f in FACCOES" :key="f" :value="f">{{ f }}</option></select></div>
            <div class="fld"><label for="bgrau">Grau</label><select id="bgrau" v-model="grau" class="inp"><option value="">Todos</option><option v-for="g in GRAUS" :key="g" :value="g">{{ g }}</option></select></div>
          </div>
          <ul style="display: flex; flex-direction: column; gap: 4px">
            <li v-for="i in lista" :key="i.id" :data-inimigo="i.id" style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 8px 12px; background: #0C0A09; border: 1px solid var(--linha)">
              <span style="flex: 1 1 220px; display: flex; flex-direction: column"><b style="font-size: 17px">{{ i.nome }}</b><span class="mono mut" style="font-size: 14px">{{ i.faccao }} · {{ i.grau }} · ND {{ i.nd }} · {{ i.papel }} · CA {{ i.ca }} · PV {{ i.pv }}</span></span>
              <span class="tag" :class="i.revelado.ficha ? 'ok' : 'dim'">{{ i.revelado.ficha ? 'Revelado' : 'Oculto' }}</span>
              <button class="btn btn-g btn-sm" :aria-label="`Editar ${i.nome}`" @click="editando = i">Editar</button>
              <button class="btn btn-g btn-sm" :aria-label="`Duplicar ${i.nome}`" @click="duplicar(i)">Duplicar</button>
              <button class="btn btn-g btn-sm" style="color: var(--alerta)" :aria-label="`Apagar ${i.nome}`" @click="apagar(i)">Apagar</button>
            </li>
          </ul>
          <p v-if="!lista.length" class="mut" style="font-size: 16px">Nenhum sinal nesta frequência.</p>
        </section>

        <section class="pn poco" style="padding: 22px; display: flex; flex-direction: column; gap: 12px" aria-label="Livro e arquivo da campanha">
          <h2 class="hc" style="font-size: 22px">Livro, Escriba e arquivo da campanha</h2>
          <div style="display: flex; flex-wrap: wrap; gap: 10px">
            <a class="btn btn-s btn-sm on-carvao" href="/livro">Atos e capítulos</a>
            <a class="btn btn-s btn-sm on-carvao" href="/comando/notas">Notas de cena</a>
            <a class="btn btn-s btn-sm on-carvao" href="/comando/revisao">Revisão do capítulo</a>
          </div>
          <p style="font-size: 16px">O site guarda tudo neste aparelho. Para os jogadores receberem capítulos, imagens e o Codex, exporte o arquivo e envie ao grupo; cada um importa no próprio Portal.</p>
          <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
            <button class="btn btn-s btn-sm" @click="exportar(true)">Exportar para os jogadores</button>
            <button class="btn btn-g btn-sm" @click="exportar(false)">Backup completo do Mestre</button>
            <label class="btn btn-g btn-sm" style="cursor: pointer">Importar arquivo<input type="file" accept="application/json,.json" class="vh" aria-label="Importar campanha" :disabled="importando" @change="importar" /></label>
          </div>
          <div class="hr"></div>
          <button class="btn btn-g" style="align-self: flex-start; color: var(--alerta)" @click="zerar">Apagar tudo e começar do zero</button>
        </section>
      </template>
    </main>
    <Gaveta v-if="editando" :rotulo="editando.nome ? `Ameaça · ${editando.nome}` : 'Nova ameaça'" cor="var(--alerta)" @fechar="editando = null">
      <EditorAmeaca :inimigo="editando" @salvar="salvarAmeaca" @cancelar="editando = null" />
    </Gaveta>
  </div>
</template>
