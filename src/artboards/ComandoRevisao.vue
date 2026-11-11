<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { resposta: '', preenchida: '', aprovado: false }; }
  renderVals() {
    const s = this.state;
    const temLacuna = !s.preenchida;
    return {
      resposta: s.resposta,
      digitar: (e) => this.setState({ resposta: e.target.value }),
      preencher: () => { if (s.resposta.trim()) this.setState({ preenchida: s.resposta.trim() }); },
      temLacuna,
      lacCls: temLacuna ? 'mk-lac' : 'mk-fato',
      lacCont: temLacuna ? '1 LACUNA' : '0 LACUNAS',
      lacTexto: temLacuna ? '[LACUNA: como o grupo saiu da sala de controle?]' : s.preenchida,
      podeAprovar: !temLacuna && !s.aprovado,
      bloqueado: temLacuna,
      aprovado: s.aprovado,
      aprovar: () => this.setState({ aprovado: true })
    };
  }
}

export default artboard(Component, {})
</script>

<template>
<div class="pa pg">
  <div class="atmo" style="background: radial-gradient(70% 40% at 100% 0, rgba(139,15,12,.22), transparent 70%), linear-gradient(rgba(232,220,200,.02) 1px, transparent 1px) 0 0/56px 56px, #0E0C0B"></div>

  

  <template v-if="aprovado">
    <div class="wrap z" style="padding-top: 16px"><div class="toast" role="status"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg></span>Capítulo selado. A guerra continua.<span style="flex: 1"></span><span class="mono mut" style="font-size: 14px">PUBLICADO PARA O GRUPO</span></div></div>
  </template>

  <main class="wrap z" style="padding-top: 20px; padding-bottom: 44px; display: flex; flex-direction: column; gap: 18px">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px">
      <div style="display: flex; flex-direction: column; gap: 6px">
        <nav class="crumbs" aria-label="Caminho"><span>COMANDO</span><span>›</span><span>LIVRO</span><span>›</span><b>RASCUNHO-SESSAO-12</b></nav>
        <h1 class="dsp" style="font-size: 52px">Revisão · Capítulo 5, parte 2</h1>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 8px"><span class="mk mk-fato" style="font-size: 14px">2 FATOS</span><span class="mk mk-fala" style="font-size: 14px">1 FALA</span><span :class="`mk ${lacCls}`" style="font-size: 14px">{{lacCont}}</span></div>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
      <section class="pn metal" style="--cut: 20px; flex: 999 1 620px; min-width: 0; padding: 26px 30px; display: flex; flex-direction: column; gap: 18px" aria-label="Capítulo colado para revisão">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px">
          <span class="eb" style="color: var(--osso)">Capítulo colado · sessão 12 · 2.840 palavras</span>
          <div style="display: flex; gap: 8px"><button class="btn btn-s btn-sm on-carvao">Colar capítulo</button><button class="btn btn-g btn-sm">Marcar spoiler</button></div>
        </div>
        <div class="hr"></div>
        <div class="lore" style="font-size: 18px; line-height: 1.85; display: flex; flex-direction: column; gap: 16px; max-width: 760px">
          <p>Os três atravessaram o pátio da refinaria sob chuva de brasas. Cada fagulha que tocava o chão deixava um ponto negro no concreto, como se o próprio céu estivesse marcando o caminho. <span class="mk mk-fato">[FATO: Execução de Kael, 21:14]</span> O Cavaleiro caiu de joelhos no alto da torre, e Kael terminou o que tinha começado sem pressa e sem piedade.</p>
          <p>Lá embaixo, Rhea girava a válvula com as duas mãos, os dentes cerrados contra o calor que subia pelas luvas. Quando a pressão cedeu, ela olhou para cima e gritou <span class="mk mk-fala">[FALA: “Ninguém fica para trás.”, Rhea]</span>, e por um instante ninguém duvidou dela.</p>
          <p><span :class="`mk ${lacCls}`">{{lacTexto}}</span> <span class="mk mk-fato">[FATO: travessia do portal, 21:32]</span> Do outro lado do portal, o ar era mais pesado, e as paredes respiravam.</p>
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

      <aside class="pn metal e-sangue" style="--cut: 20px; flex: 1 1 360px; max-width: 440px; padding: 22px; display: flex; flex-direction: column; gap: 16px" aria-label="Revisão">
        <h2 class="hc" style="font-size: 24px">Revisão</h2>
        <template v-if="temLacuna">
          <div class="fld" style="padding: 14px; background: rgba(179,32,27,.12); border: 1px dashed var(--alerta)">
            <label for="lac-1" style="color: #FF9488">Lacuna 1 · como o grupo saiu da sala de controle?</label>
            <input id="lac-1" class="inp" :value="resposta" @input="digitar" placeholder="Responda em uma linha">
            <button class="btn btn-s btn-sm on-carvao" @click="preencher" style="align-self: flex-start">Preencher lacuna</button>
          </div>
        </template>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <span class="eb">Notas e eventos usados</span>
          <span style="font-size: 15px; display: flex; gap: 10px"><span class="mono c-ouro">21:02</span>Chegada à refinaria</span>
          <span style="font-size: 15px; display: flex; gap: 10px"><span class="mono c-ouro">21:14</span>Kael segura o Cavaleiro · Execução</span>
          <span style="font-size: 15px; display: flex; gap: 10px"><span class="mono c-ouro">21:32</span>Travessia do portal</span>
          <span style="font-size: 15px; display: flex; gap: 10px" class="c-alerta"><span class="mono">21:09</span>Secreto · fora do texto</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <span class="eb">Imagens sugeridas</span>
          <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
            <button class="mira m-brasa" aria-pressed="true" style="height: 84px; padding: 0; border: 0; overflow: hidden"><img class="img" src="/img/inferno.jpg" alt="mapa_refinaria.jpg"></button>
            <button aria-pressed="false" style="height: 84px; padding: 0; border: 1px solid var(--linha); overflow: hidden; opacity: .6"><img class="img" src="/img/argent-dnur.jpg" alt="portal_kadingir.jpg"></button>
          </div>
        </div>
        <div class="fld">
          <span class="lbl">Visibilidade</span>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; background: #0C0A09; border: 1px solid var(--linha2)" role="radiogroup" aria-label="Visibilidade do capítulo">
            <button role="radio" aria-checked="true" style="min-height: 44px; border: 0; background: var(--uac); color: var(--osso); font-weight: 700; letter-spacing: .14em; text-transform: uppercase">Só o grupo</button>
            <button role="radio" aria-checked="false" style="min-height: 44px; border: 0; background: transparent; color: var(--cinza); font-weight: 700; letter-spacing: .14em; text-transform: uppercase">Público</button>
          </div>
        </div>
        <div class="hr"></div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
          <button class="btn btn-s btn-sm on-carvao"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 8h12v12H8Z"/><path d="M4 16V4h12"/></svg>Copiar pacote</button>
          <button class="btn btn-s btn-sm on-carvao"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20h4L20 8l-4-4L4 16Z"/></svg>Editar</button>
        </div>
        <template v-if="podeAprovar"><button class="btn btn-p btn-lg btn-w" @click="aprovar">Aprovar e publicar</button></template>
        <template v-if="bloqueado">
          <button class="btn btn-p btn-lg btn-w" disabled>Aprovar e publicar</button>
          <span class="c-alerta" style="font-size: 15px">Configuração instável: preencha a lacuna para aprovar.</span>
        </template>
        <span class="mut" style="font-size: 14px">Qualquer jogador pode pedir que uma fala ou trecho sobre o seu personagem seja retirado.</span>
      </aside>
    </div>
  </main>
</div>
</template>
