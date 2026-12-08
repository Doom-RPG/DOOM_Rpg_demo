<script setup lang="ts">
import { computed } from 'vue'
import { ANTECEDENTE, ARMAS, ATRS, CLASSE, ESTILOS, ITEM, MUNICAO, NOME_ATR, ORIGEM, PERICIAS, RACA, TIPOS_MUN, type TipoMun } from '@/rules/dados'
import { PROTOCOLO } from '@/rules/protocolos'
import { derivar, nivelBandoleira, sinal, type Personagem } from '@/rules/motor'

/**
 * Ficha de Combatente do Guia (Apêndice, pp. 104–105): A4 retrato, frente e verso,
 * no estilo do Portal Argent (barras escuras, títulos em vermelho-sangue, papel claro para imprimir).
 * Todos os números vêm do motor de regras.
 */
const props = defineProps<{ p: Personagem }>()
const d = computed(() => derivar(props.p))
const raca = computed(() => (props.p.raca ? RACA[props.p.raca] : null))
const classe = computed(() => (props.p.classe ? CLASSE[props.p.classe] : null))
const forma = (g: [string, string], nome: string) => (props.p.genero === 'feminino' ? g[1] : props.p.genero === 'outros' ? nome : g[0])
const racaTxt = computed(() => {
  if (!raca.value) return ''
  const l = props.p.racaOpcoes.linhagem
  return forma(raca.value.genero, raca.value.nome) + (l ? ` · ${l === 'imp' ? 'Imp' : 'Cavaleiro Infernal'}` : '')
})
const classeTxt = computed(() => (classe.value ? `${forma(classe.value.genero, classe.value.nome)} · ${props.p.nivel}` : ''))

const identidade = computed(() => [
  ['Jogador', ''],
  ['Raça / Linhagem', racaTxt.value],
  ['Classe (nome DOOM) e nível', classeTxt.value],
  ['Antecedente', props.p.antecedente ? ANTECEDENTE[props.p.antecedente].nome : ''],
  ['Subclasse', props.p.subclasse ?? ''],
  ['Experiência', 'Marcos de capítulo'],
  ['Idiomas', raca.value?.idiomas ?? ''],
  ['Origem', raca.value ? ORIGEM[raca.value.origem].nome : ''],
  ['Inspiração', ''],
])
const sobrevivencia = computed(() => [
  ['PV máximos', d.value.pvMax],
  ['PV atuais', props.p.estado.pv],
  ['PV temporários', props.p.estado.pvTemp || ''],
  ['PEP máximo', d.value.pepMax],
  ['PEP atual', props.p.estado.pep],
  ['Classe de Armadura', d.value.ca],
  ['Iniciativa', sinal(d.value.iniciativa)],
  ['Deslocamento', d.value.deslTxt],
  ['Bônus de proficiência', sinal(d.value.prof)],
  ['Dados de Vida', `${props.p.estado.dv}/${props.p.nivel} · ${d.value.dv}`],
])
const armasPorMun = (t: TipoMun) => d.value.ataques.filter((a) => a.mun === t).map((a) => a.nome).join(', ')
const municao = computed(() => TIPOS_MUN.map((t) => ({
  t, nome: MUNICAO[t].nome, max: d.value.municaoMax[t] ?? '', atual: props.p.estado.municao[t] ?? '',
  band: t === 'argent' ? '—' : ['—', 'I', 'II'][nivelBandoleira(props.p, t)], armas: armasPorMun(t),
})))
const forts = computed(() => (raca.value ? [...raca.value.fortes.map((f) => `+ ${f.nome}: ${f.resumo}`), ...raca.value.fracos.map((f) => `− ${f.nome}: ${f.resumo}`)] : []))
const feitos = computed(() => (classe.value ? Array.from({ length: props.p.nivel }, (_, i) => `${i + 1}º · ${classe.value!.niveis[i + 1]}`).filter((x) => !x.endsWith('—')) : []))
const protocolos = computed(() => props.p.protocolos.map((id) => PROTOCOLO[id]).filter(Boolean).sort((a, b) => a.nivel - b.nivel || a.nome.localeCompare(b.nome)))
const reliquia = computed(() => (props.p.racaOpcoes.reliquia ? ARMAS[props.p.racaOpcoes.reliquia] : null))
const cristais = computed(() => props.p.cristais.map((c) => (c.escolha === 'pv' ? '+5 PV' : c.escolha === 'pep' ? '+5 PEP' : `Bandoleira · ${MUNICAO[c.escolha.split(':')[1] as TipoMun].nome}`)).join(' · '))
const equipamento = computed(() => [classe.value?.kitTxt ?? '', `Padrão: Pistola UAC, ${ITEM.motosserra.nome.toLowerCase()} (1 galão), ${ITEM.granada_frag.nome} e ${ITEM.lanca_chamas.nome}.`].filter(Boolean))
const caixas = (n: number, cheias = 0) => Array.from({ length: n }, (_, i) => (i < cheias ? '■' : '☐')).join(' ')
</script>

<template>
  <div class="ficha-impressa-conteudo">
    <!-- FRENTE -->
    <section class="folha" aria-label="Ficha de Combatente, frente">
      <header class="topo">
        <div><span class="marca">DOOM: O Jogo de RPG · Protocolo Argent</span><h1>Ficha de Combatente</h1></div>
        <span class="lado">Frente</span>
      </header>

      <div class="identidade">
        <div class="retrato"><img v-if="p.foto" :src="p.foto" :alt="`Retrato de ${p.nome}`" /><span v-else class="rot">Retrato</span></div>
        <div class="id-campos">
          <div class="campo nome"><span class="rot">Nome do personagem</span>{{ ' ' }}<b class="fi-val">{{ p.nome }}</b></div>
          <div v-for="[r, v] in identidade" :key="r" class="campo"><span class="rot">{{ r }}</span>{{ ' ' }}<b class="fi-val">{{ v }}</b></div>
        </div>
      </div>

      <h2 class="barra">Atributos</h2>
      <div class="atributos">
        <div v-for="a in ATRS" :key="a" class="atr"><span class="rot">{{ NOME_ATR[a] }}</span>{{ ' ' }}<b class="num">{{ d.atr[a] ?? '' }}</b>{{ ' ' }}<span class="mod num">{{ d.atr[a] == null ? '' : sinal(d.mod[a]) }}</span><span class="vh"> valor · mod.</span></div>
      </div>

      <h2 class="barra">Sobrevivência</h2>
      <div class="grade">
        <div v-for="[r, v] in sobrevivencia" :key="r" class="campo"><span class="rot">{{ r }}</span>{{ ' ' }}<b class="fi-val num">{{ v }}</b></div>
        <div class="campo"><span class="rot">Testes contra a morte</span>{{ ' ' }}<b class="fi-val">Sucessos {{ caixas(3) }} · Falhas {{ caixas(3) }}</b></div>
      </div>

      <h2 class="barra">Recursos do Slayer</h2>
      <div class="grade">
        <div class="campo"><span class="rot">Combustível</span>{{ ' ' }}<b class="fi-val">{{ caixas(d.galoesMax, p.estado.galoes) }}</b></div>
        <div class="campo"><span class="rot">Ombro · Ciclo</span>{{ ' ' }}<b class="fi-val">Frag ☐ · Chamas ☐ · Gelo ☐</b></div>
        <div class="campo"><span class="rot">Soco de Sangue</span>{{ ' ' }}<b class="fi-val">☐ ☐</b></div>
        <div class="campo"><span class="rot">Execuções</span>{{ ' ' }}<b class="fi-val num">{{ d.execucao }}</b></div>
        <div class="campo"><span class="rot">Honra (−8 a +8)</span>{{ ' ' }}<b class="fi-val num">{{ sinal(p.honra) }} · {{ d.honra.faixa }}</b></div>
        <div class="campo"><span class="rot">CD de granada</span>{{ ' ' }}<b class="fi-val num">{{ d.cdArma }}</b></div>
      </div>

      <h2 class="barra">Munição</h2>
      <table class="tabela">
        <thead><tr><th>Munição</th><th>Reserva máx.</th><th>Atual</th><th>Bandoleira</th><th>Armas que usam</th><th>Notas</th></tr></thead>
        <tbody><tr v-for="m in municao" :key="m.t"><td>{{ m.nome }}</td><td class="num">{{ m.max }}</td><td class="num">{{ m.atual }}</td><td>{{ m.band }}</td><td>{{ m.armas }}</td><td></td></tr></tbody>
      </table>

      <h2 class="barra">Testes de resistência e Perícias</h2>
      <div class="pericias">
        <div class="col-tr">
          <span class="rot">Testes de resistência</span>
          <div v-for="a in ATRS" :key="a" class="tr"><span class="caixa">{{ d.tr[a].prof ? '■' : '☐' }}</span> {{ NOME_ATR[a] }} <b class="num">{{ sinal(d.tr[a].valor) }}</b></div>
        </div>
        <div class="col-per">
          <span class="rot">Perícias · Percepção passiva {{ d.percepcaoPassiva }}</span>
          <div v-for="s in d.pericias" :key="s.id" class="pericia"><span class="caixa">{{ s.esp ? '◆' : s.prof ? '■' : '☐' }}</span> {{ s.nome }} ({{ s.atr.charAt(0) + s.atr.slice(1).toLowerCase() }}) <b class="num">{{ sinal(s.valor) }}</b></div>
        </div>
      </div>
      <p class="rodape">Gerada pelo Portal Argent em {{ new Date().toLocaleDateString('pt-BR') }} · {{ PERICIAS.length }} perícias · ■ proficiente · ◆ especialização</p>
    </section>

    <!-- VERSO -->
    <section class="folha" aria-label="Ficha de Combatente, verso">
      <header class="topo">
        <div><span class="marca">DOOM: O Jogo de RPG · Protocolo Argent</span><h1>{{ p.nome || 'Ficha de Combatente' }}</h1></div>
        <span class="lado">Verso</span>
      </header>

      <h2 class="barra">Arsenal</h2>
      <table class="tabela">
        <thead><tr><th>Arma</th><th>Acerto / CD</th><th>Dano</th><th>Alcance</th><th>Munição</th><th>Mod ativo e propriedades</th><th>Calor</th></tr></thead>
        <tbody>
          <tr v-for="a in d.ataques" :key="a.id">
            <td>{{ a.nome }}</td><td class="num">{{ a.cd != null ? `CD ${a.cd}` : sinal(a.bonus) }}</td><td class="num">{{ a.dano }}</td><td>{{ ARMAS[a.id].alcance }}</td>
            <td>{{ ARMAS[a.id].mun ? `${MUNICAO[ARMAS[a.id].mun!.tipo].nome} · ${ARMAS[a.id].mun!.gasto}` : '—' }}</td><td>{{ a.nota }}</td><td class="num">{{ a.nota.match(/Calor (\d)/)?.[1] ?? '' }}</td>
          </tr>
        </tbody>
      </table>

      <h2 class="barra">Relíquia, mods e células</h2>
      <div class="grade">
        <div class="campo"><span class="rot">Relíquia Argent · Despertar · Cargas</span>{{ ' ' }}<b class="fi-val">{{ reliquia ? `${reliquia.nome} · Despertar I · ${reliquia.nota}` : '—' }}</b></div>
        <div class="campo"><span class="rot">Mods e aprimoramentos instalados</span>{{ ' ' }}<b class="fi-val"></b></div>
        <div class="campo"><span class="rot">Células de Carga Argent (por nível)</span>{{ ' ' }}<b class="fi-val num">{{ d.cca ?? '—' }}</b></div>
      </div>

      <h2 class="barra">Características de raça e classe</h2>
      <div class="duas">
        <div><span class="rot">Pontos fortes e fracos da raça</span><p v-for="f in forts" :key="f">{{ f }}</p></div>
        <div>
          <span class="rot">Características de classe e Gancho DOOM</span>
          <p v-for="f in feitos" :key="f">{{ f }}</p>
          <p v-if="classe"><b>Gancho DOOM · {{ classe.gancho.nome }}.</b> {{ classe.gancho.texto }}</p>
          <p v-if="p.estilo"><b>Estilo de Combate · {{ ESTILOS[p.estilo].nome }}.</b> {{ ESTILOS[p.estilo].texto }}</p>
        </div>
      </div>

      <h2 class="barra">Protocolos, faixas, injetores ou estigmas</h2>
      <div class="grade">
        <div class="campo"><span class="rot">CD · ataque</span>{{ ' ' }}<b class="fi-val num">{{ d.cdProtocolo != null ? `CD ${d.cdProtocolo} · ${sinal(d.ataqueProtocolo!)}` : '—' }}</b></div>
        <div v-for="x in protocolos" :key="x.id" class="campo"><span class="rot">{{ x.nivel ? x.nivel + 'º nível' : 'Truque' }} · {{ x.tipo }}</span>{{ ' ' }}<b class="fi-val">{{ x.nome }} · {{ x.ativacao }} · {{ x.alcance }}</b></div>
      </div>

      <h2 class="barra">Equipamento, coletáveis e melhorias</h2>
      <div class="duas">
        <div><span class="rot">Equipamento e itens</span><p v-for="e in equipamento" :key="e">{{ e }}</p></div>
        <div><span class="rot">Cristais Sentinela · Fichas Praetor</span><p>{{ cristais || '—' }}</p></div>
      </div>

      <h2 class="barra">História e anotações</h2>
      <div class="duas">
        <div>
          <span class="rot">História</span>
          <p v-if="p.historia.onde">{{ p.historia.onde }}</p>
          <p v-if="p.historia.perdeu">{{ p.historia.perdeu }}</p>
          <p v-if="p.historia.jurou" class="juramento">“{{ p.historia.jurou }}”</p>
        </div>
        <div><span class="rot">Anotações</span><p style="white-space: pre-line">{{ p.anotacoes }}</p></div>
      </div>
    </section>
  </div>
</template>
