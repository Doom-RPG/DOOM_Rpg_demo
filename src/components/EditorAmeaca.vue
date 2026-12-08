<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ATRS, NOME_ATR } from '@/rules/dados'
import { FACCOES, TABELA_ND, TAMANHOS, type Entrada, type Inimigo } from '@/rules/bestiario'
import { derivarInimigo, mod, sinal, validarInimigo } from '@/rules/motor'
import { comprimirImagem, salvarMidia } from '@/lib/midia'
import { LIMITE_MODELO } from '@/lib/codex'
import ImagemMidia from './ImagemMidia.vue'

/**
 * Ficha de ameaça do Mestre (Manual R-11.3). Grau, XP, proficiência, limiar de Vacilante e custo da motosserra
 * saem do ND (R-10.2 e R-10.5); a validação aponta o que não bate antes de salvar.
 */
const props = defineProps<{ inimigo: Inimigo }>()
const emit = defineEmits<{ salvar: [Inimigo]; cancelar: [] }>()
const i = reactive<Inimigo>(JSON.parse(JSON.stringify(props.inimigo)))
const der = computed(() => derivarInimigo(i))
const validacao = computed(() => validarInimigo({ ...i, grau: der.value.grau ?? i.grau }))
const erroArquivo = ref('')

// listas de entradas editadas como texto: uma por linha, "Nome. texto"
const paraTexto = (l: Entrada[]) => l.map((e) => (e.nome ? `${e.nome}. ${e.texto}` : e.texto)).join('\n')
const deTexto = (t: string): Entrada[] => t.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => {
  const m = x.match(/^(.{1,80}?)\. (.*)$/)
  return m ? { nome: m[1], texto: m[2] } : { nome: '', texto: x }
})
const listas = reactive({ tracos: paraTexto(i.tracos), acoes: paraTexto(i.acoes), reacoes: paraTexto(i.reacoes), acoesChefe: paraTexto(i.acoesChefe), fases: paraTexto(i.fases) })

function salvar() {
  if (validacao.value.erros.length) return
  const d = der.value
  const final: Inimigo = {
    ...JSON.parse(JSON.stringify(i)),
    grau: d.grau!, xp: d.xp!, prof: d.prof!, motosserra: d.motosserra,
    vacilante: d.vacilante == null ? 'Nunca' : `Sim, com ${d.vacilante} PV ou menos (15%)`,
    tracos: deTexto(listas.tracos), acoes: deTexto(listas.acoes), reacoes: deTexto(listas.reacoes), acoesChefe: deTexto(listas.acoesChefe), fases: deTexto(listas.fases),
  }
  emit('salvar', final)
}
async function enviarImagem(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  erroArquivo.value = ''
  try {
    i.img = await salvarMidia(await comprimirImagem(f), f.name)
  } catch {
    erroArquivo.value = 'Não foi possível ler a imagem.'
  }
}
async function enviarModelo(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  erroArquivo.value = ''
  if (!/\.(stl|3mf)$/i.test(f.name)) return (erroArquivo.value = 'O modelo precisa ser .stl ou .3mf.')
  if (f.size > LIMITE_MODELO) return (erroArquivo.value = `Modelo grande demais: ${(f.size / 1048576).toFixed(1)} MB. O limite é ${LIMITE_MODELO / 1048576} MB.`)
  i.modelo = await salvarMidia(f, f.name)
}
</script>

<template>
  <form style="display: flex; flex-direction: column; gap: 14px" aria-label="Ficha de ameaça" @submit.prevent="salvar">
    <div class="pn poco" style="padding: 12px 14px; display: flex; flex-wrap: wrap; gap: 10px; align-items: center" role="status">
      <b class="hc" style="font-size: 18px">{{ der.grau ?? 'ND inválido' }} · {{ der.xp?.toLocaleString('pt-BR') ?? '—' }} XP · prof. {{ der.prof != null ? sinal(der.prof) : '—' }}</b>
      <span class="mono" style="font-size: 15px">{{ der.vacilante == null ? 'Nunca fica Vacilante' : `Vacilante com ${der.vacilante} PV` }} · motosserra {{ der.motosserra }}</span>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr)); gap: 10px">
      <div class="fld" style="grid-column: 1 / -1"><label for="inome">Nome</label><input id="inome" v-model="i.nome" class="inp" required /></div>
      <div class="fld"><label for="ifac">Facção</label><select id="ifac" v-model="i.faccao" class="inp"><option v-for="f in FACCOES" :key="f">{{ f }}</option></select></div>
      <div class="fld"><label for="itipo">Tipo</label><input id="itipo" v-model="i.tipo" class="inp" /></div>
      <div class="fld"><label for="itam">Tamanho</label><select id="itam" v-model="i.tamanho" class="inp"><option v-for="t in TAMANHOS" :key="t">{{ t }}</option></select></div>
      <div class="fld"><label for="ipapel">Papel</label><input id="ipapel" v-model="i.papel" class="inp" /></div>
      <div class="fld"><label for="ind">ND</label><select id="ind" v-model="i.nd" class="inp"><option v-for="l in TABELA_ND" :key="l.nd" :value="l.nd">{{ l.nd }}</option></select></div>
      <div class="fld"><label for="ica">CA</label><input id="ica" v-model.number="i.ca" type="number" min="1" class="inp" /></div>
      <div class="fld"><label for="icaf">Fonte da CA</label><input id="icaf" v-model="i.caFonte" class="inp" /></div>
      <div class="fld"><label for="ipv">PV</label><input id="ipv" v-model.number="i.pv" type="number" min="1" class="inp" /></div>
      <div class="fld"><label for="ipvd">PV em dados</label><input id="ipvd" v-model="i.pvDados" class="inp" placeholder="3d8 + 3" /></div>
      <div class="fld" style="grid-column: 1 / -1"><label for="ides">Deslocamentos</label><input id="ides" v-model="i.deslocamento" class="inp" /></div>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px">
      <div v-for="a in ATRS" :key="a" class="fld"><label :for="'ia-' + a">{{ NOME_ATR[a] }} ({{ sinal(mod(i.atributos[a] || 10)) }})</label><input :id="'ia-' + a" v-model.number="i.atributos[a]" type="number" min="1" max="30" class="inp" /></div>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 10px">
      <div class="fld"><label for="itr">Testes de resistência</label><input id="itr" v-model="i.tr" class="inp" /></div>
      <div class="fld"><label for="iper">Perícias</label><input id="iper" v-model="i.pericias" class="inp" /></div>
      <div class="fld"><label for="ires">Resistências</label><input id="ires" v-model="i.resistencias" class="inp" /></div>
      <div class="fld"><label for="iimu">Imunidades</label><input id="iimu" v-model="i.imunidades" class="inp" /></div>
      <div class="fld"><label for="ivul">Vulnerabilidades</label><input id="ivul" v-model="i.vulnerabilidades" class="inp" /></div>
      <div class="fld"><label for="iimc">Imune a condições</label><input id="iimc" v-model="i.imuneCondicoes" class="inp" /></div>
      <div class="fld"><label for="isen">Sentidos</label><input id="isen" v-model="i.sentidos" class="inp" /></div>
      <div class="fld"><label for="iidi">Idiomas</label><input id="iidi" v-model="i.idiomas" class="inp" /></div>
    </div>
    <p class="mut" style="font-size: 14px">Traços, ações e afins: uma entrada por linha, no formato “Nome. texto”.</p>
    <div class="fld"><label for="itra">Traços</label><textarea id="itra" v-model="listas.tracos" class="inp" rows="3"></textarea></div>
    <div class="fld"><label for="iaco">Ações</label><textarea id="iaco" v-model="listas.acoes" class="inp" rows="3"></textarea></div>
    <div class="fld"><label for="irea">Reações</label><textarea id="irea" v-model="listas.reacoes" class="inp" rows="2"></textarea></div>
    <div class="fld"><label for="iach">Ações de Chefe</label><textarea id="iach" v-model="listas.acoesChefe" class="inp" rows="2"></textarea></div>
    <div class="fld"><label for="ifas">Fases</label><textarea id="ifas" v-model="listas.fases" class="inp" rows="2"></textarea></div>
    <fieldset class="pn poco" style="padding: 12px 14px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 10px; border: 0">
      <legend class="eb" style="padding: 0">Ponto Fraco</legend>
      <div class="fld"><label for="ipfa">Alvo</label><input id="ipfa" v-model="i.pontoFraco.alvo" class="inp" /></div>
      <div class="fld"><label for="ipfi">Arma ideal</label><input id="ipfi" v-model="i.pontoFraco.armaIdeal" class="inp" /></div>
      <div class="fld" style="grid-column: 1 / -1"><label for="ipfe">Efeito</label><input id="ipfe" v-model="i.pontoFraco.efeito" class="inp" /></div>
    </fieldset>
    <div class="fld"><label for="iesp">Espólio</label><input id="iesp" v-model="i.espolio" class="inp" /></div>
    <div class="fld"><label for="inot">Nota tática (só o Mestre vê)</label><textarea id="inot" v-model="i.nota" class="inp" rows="2"></textarea></div>
    <div class="fld"><label for="ilor">Lore para os jogadores (Codex)</label><textarea id="ilor" v-model="i.lore" class="inp" rows="3"></textarea></div>
    <div class="fld"><label for="itat">Táticas conhecidas para os jogadores (Codex)</label><textarea id="itat" v-model="i.taticas" class="inp" rows="2"></textarea></div>
    <div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center">
      <span v-if="i.img" style="position: relative; display: block; width: 96px; height: 64px; overflow: hidden"><ImagemMidia :id="i.img" :alt="i.nome" /></span>
      <div class="fld"><label for="iimg">Imagem</label><input id="iimg" type="file" accept="image/*" class="inp" @change="enviarImagem" /></div>
      <div class="fld"><label for="imod">Modelo 3D (.stl ou .3mf, até 25 MB)</label><input id="imod" type="file" accept=".stl,.3mf" class="inp" @change="enviarModelo" /></div>
      <span v-if="i.modelo" class="chip praetor">modelo 3D carregado</span>
    </div>
    <span v-if="erroArquivo" class="c-alerta" role="alert" style="font-size: 15px">{{ erroArquivo }}</span>
    <div style="display: flex; flex-wrap: wrap; gap: 8px">
      <button v-for="[k, t] in ([['ficha', 'Revelado no Codex'], ['lore', 'Lore'], ['taticas', 'Táticas'], ['pontoFraco', 'Ponto Fraco']] as const)" :key="k" type="button" class="sw" :class="{ on: i.revelado[k] }" :aria-pressed="i.revelado[k]" @click="i.revelado[k] = !i.revelado[k]"><i></i>{{ t }}</button>
    </div>
    <div v-if="validacao.erros.length || validacao.avisos.length" style="display: flex; flex-direction: column; gap: 4px">
      <span v-for="e in validacao.erros" :key="e" class="c-alerta" style="font-size: 15px">Configuração instável: {{ e }}</span>
      <span v-for="a in validacao.avisos" :key="a" class="mut" style="font-size: 15px">Aviso: {{ a }}</span>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 10px">
      <button type="button" class="btn btn-s" :disabled="!!validacao.erros.length" @click="salvar">Salvar ameaça</button>
      <button type="button" class="btn btn-g" @click="emit('cancelar')">Cancelar</button>
    </div>
  </form>
</template>
