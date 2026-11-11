<script setup lang="ts">
import { store, avisar, nivelAlvo, resetar } from '@/store'
import { derivar, sinal } from '@/rules/motor'

/** Painel do Mestre: o que aqui muda aparece para os jogadores na hora. */
const c = store.campanha
function liberar(n: number) {
  c.interludio = n
  avisar(n ? `Interlúdio liberado: +${n} ${n > 1 ? 'níveis' : 'nível'}.` : 'Interlúdio fechado.')
}
function concluir() {
  c.nivelGrupo = nivelAlvo()
  c.interludio = 0
  avisar(`Nível do grupo: ${c.nivelGrupo}.`)
}
function restaurar() {
  if (confirm('Apagar todas as fichas e voltar aos dados de exemplo? Não há como desfazer.')) resetar()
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
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 12px">
            <div class="fld"><label for="cato">Ato</label><input id="cato" v-model="c.ato" class="inp" /></div>
            <div class="fld"><label for="ccap">Capítulo</label><input id="ccap" v-model.number="c.capitulo" type="number" min="1" class="inp" /></div>
            <div class="fld" style="grid-column: span 2"><label for="ctit">Título do capítulo</label><input id="ctit" v-model="c.titulo" class="inp" /></div>
          </div>
          <div class="fld"><label for="cres">Resumo público</label><textarea id="cres" v-model="c.resumo" class="inp"></textarea></div>
          <button class="sw" :class="{ on: c.aoVivo }" :aria-pressed="c.aoVivo" @click="c.aoVivo = !c.aoVivo"><i></i>Sessão ao vivo</button>
        </section>

        <section class="pn metal" style="padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Ordens do dia">
          <h2 class="hc" style="font-size: 22px">Ordens do dia</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 12px">
            <div class="fld"><label for="cps">Próxima sessão (curta)</label><input id="cps" v-model="c.proximaSessao" class="inp" /></div>
            <div class="fld"><label for="cpl">Próxima sessão (por extenso)</label><input id="cpl" v-model="c.proximaSessaoLonga" class="inp" /></div>
          </div>
          <div class="fld"><label for="cdu">Desde a última</label><textarea id="cdu" v-model="c.desdeAUltima" class="inp"></textarea></div>
          <div class="fld"><label for="cav">Aviso do Mestre</label><textarea id="cav" v-model="c.aviso" class="inp"></textarea></div>
        </section>

        <section class="pn metal e-ouro" style="padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Grupo">
          <h2 class="hc" style="font-size: 22px">Grupo</h2>
          <div style="display: flex; flex-wrap: wrap; gap: 18px; align-items: flex-end">
            <div class="fld"><span class="lbl">Nível do grupo</span><span class="ctr"><button aria-label="Diminuir nível do grupo" @click="c.nivelGrupo = Math.max(1, c.nivelGrupo - 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14" /></svg></button><span class="n">{{ c.nivelGrupo }}</span><button aria-label="Aumentar nível do grupo" @click="c.nivelGrupo = Math.min(20, c.nivelGrupo + 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button></span></div>
            <div class="fld" style="flex: 1 1 240px"><label for="cmet">Método de atributos da mesa</label><select id="cmet" v-model="c.metodo" class="inp"><option value="padrao">Conjunto padrão</option><option value="compra27">Compra de 27 pontos</option><option value="rolagem_balanceada">Rolagem balanceada</option></select></div>
          </div>
          <span class="eb">Interlúdio · {{ c.interludio ? `+${c.interludio} liberado (alvo: nível ${nivelAlvo()})` : 'fechado' }}</span>
          <div style="display: flex; flex-wrap: wrap; gap: 10px">
            <button class="btn btn-s on-carvao" @click="liberar(1)">Liberar +1 nível</button>
            <button class="btn btn-s on-carvao" @click="liberar(2)">Liberar +2 níveis</button>
            <button class="btn btn-g" @click="liberar(0)">Fechar</button>
            <button class="btn btn-p" :disabled="!c.interludio" @click="concluir">Concluir Interlúdio</button>
          </div>
          <span class="mut" style="font-size: 15px">Personagens novos entram no nível do grupo. Concluir o Interlúdio passa o grupo ao nível alvo.</span>
        </section>

        <section class="pn metal" style="padding: 22px; display: flex; flex-direction: column; gap: 12px" aria-label="Fichas">
          <h2 class="hc" style="font-size: 22px">Fichas do grupo</h2>
          <p v-if="!store.combatentes.length" class="mut" style="font-size: 16px">Nenhum combatente registrado.</p>
          <div v-for="p in store.combatentes" :key="p.id" style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px 14px; background: #0C0A09; border: 1px solid var(--linha)">
            <a :href="'/combatentes/' + p.id" style="flex: 1 1 240px; display: flex; flex-direction: column"><b style="font-size: 18px">{{ p.nome }}</b><span class="mono mut" style="font-size: 14px">{{ derivar(p).rotulo }} · NV {{ p.nivel }} · HONRA {{ sinal(p.honra) }}</span></a>
            <span class="tag" :class="p.status === 'aprovado' ? 'ok' : 'gold'">{{ p.status === 'aprovado' ? 'Aprovado' : 'Aguardando' }}</span>
            <button v-if="p.status !== 'aprovado'" class="btn btn-p btn-sm" @click="p.status = 'aprovado'">Aprovar</button>
            <button v-else class="btn btn-g btn-sm" @click="p.status = 'aguardando'">Devolver</button>
          </div>
        </section>

        <section class="pn poco" style="padding: 22px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center" aria-label="Livro e Escriba">
          <h2 class="hc" style="font-size: 22px; flex: 1 1 200px">Livro e Escriba</h2>
          <a class="btn btn-s" href="/comando/notas">Notas de cena</a>
          <a class="btn btn-s" href="/comando/revisao">Revisão do capítulo</a>
          <button class="btn btn-g" style="color: var(--alerta)" @click="restaurar">Restaurar dados de exemplo</button>
        </section>
      </template>
    </main>
  </div>
</template>
