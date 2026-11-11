<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { modo: null, fs: 19 }; }
  renderVals() {
    const modo = this.state.modo ?? (this.props.modoInicial ?? 'Pergaminho');
    const perg = modo === 'Pergaminho';
    const fs = this.state.fs;
    return {
      colBg: perg ? 'linear-gradient(180deg, #ECE2CC, #E2D5BA)' : '#141110',
      colFg: perg ? '#2A211C' : '#E8DCC8',
      colMut: perg ? '#6A5546' : '#A89D92',
      colBorda: perg ? '#8B0F0C' : 'rgba(232,220,200,.14)',
      capCor: perg ? '#8B0F0C' : '#C9962A',
      notaBg: perg ? 'rgba(139,15,12,.07)' : '#0C0A09',
      bgPerg: perg ? '#B3201B' : '#2A2523', bgTerm: perg ? '#2A2523' : '#B3201B',
      ariaPerg: perg ? 'true' : 'false', ariaTerm: perg ? 'false' : 'true',
      modoPerg: () => this.setState({ modo: 'Pergaminho' }),
      modoTerm: () => this.setState({ modo: 'Terminal' }),
      fs, fsPx: fs + 'px',
      menor: () => this.setState({ fs: Math.max(16, fs - 1) }),
      maior: () => this.setState({ fs: Math.min(24, fs + 1) })
    };
  }
}

export default artboard(Component, {"modoInicial":"Pergaminho"})
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>

  
  <div class="z" style="height: 4px; background: #1A1716" role="progressbar" aria-label="Progresso do capítulo" aria-valuenow="34" aria-valuemin="0" aria-valuemax="100"><div style="width: 34%; height: 100%; background: linear-gradient(90deg, #9A6A1C, #E8B954)"></div></div>

  <main class="wrap z" style="padding-top: 24px; padding-bottom: 56px; display: flex; flex-wrap: wrap; gap: 28px; align-items: flex-start">
    <aside style="flex: 1 1 220px; max-width: 260px; display: flex; flex-direction: column; gap: 18px" aria-label="Sumário">
      <span class="eb">Sumário</span>
      <div style="display: flex; flex-direction: column; gap: 4px">
        <span class="hc mut" style="font-size: 16px; padding: 4px 0">Ato I · Ecos de Phobos</span>
        <a href="#" class="mut" style="font-size: 16px; padding: 6px 10px">01 · O Silo Calado</a>
        <a href="#" class="mut" style="font-size: 16px; padding: 6px 10px">02 · Os Que Ficaram</a>
        <a href="#" class="mut" style="font-size: 16px; padding: 6px 10px">03 · Rumo à Lua</a>
        <span class="hc" style="font-size: 16px; padding: 10px 0 4px">Ato II · A Fornalha</span>
        <a href="#" class="mut" style="font-size: 16px; padding: 6px 10px">04 · Licença na Base Tycho</a>
        <a href="#" aria-current="page" style="font-size: 16px; padding: 6px 10px; background: rgba(179,32,27,.16); box-shadow: inset 0 -2px 0 var(--uac)">05 · A Fornalha de Kadingir</a>
        <span class="mono" style="font-size: 14px; padding: 6px 10px; color: var(--alerta)">06 · SELADO</span>
      </div>
      <div class="hr"></div>
      <span class="eb">Marcadores</span>
      <a href="#" style="font-size: 15px; display: flex; gap: 8px"><span class="c-ouro">◆</span>“Ninguém fica para trás.”</a>
      <div class="hr"></div>
      <span class="eb">Leitura</span>
      <div style="display: flex; gap: 6px" role="group" aria-label="Modo de leitura">
        <button class="btn btn-sm" @click="modoPerg" :aria-pressed="ariaPerg" :style="`flex: 1; padding: 0 8px; background: ${bgPerg}; color: #E8DCC8`">Pergaminho</button>
        <button class="btn btn-sm" @click="modoTerm" :aria-pressed="ariaTerm" :style="`flex: 1; padding: 0 8px; background: ${bgTerm}; color: #E8DCC8`">Terminal</button>
      </div>
      <div style="display: flex; align-items: center; gap: 6px" role="group" aria-label="Tamanho do texto">
        <button class="ib" @click="menor" aria-label="Diminuir texto"><span style="font-family: var(--f-lore); font-size: 15px">A−</span></button>
        <span class="mono" style="flex: 1; text-align: center; font-size: 15px">{{fs}} px</span>
        <button class="ib" @click="maior" aria-label="Aumentar texto"><span style="font-family: var(--f-lore); font-size: 20px">A+</span></button>
      </div>
      <button class="btn btn-s btn-sm on-carvao btn-w"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4Z"/><path d="M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/></svg>Ouvir capítulo</button>
      <div style="display: flex; gap: 6px"><button class="btn btn-g btn-sm" style="padding: 0 6px">Compartilhar</button><button class="btn btn-g btn-sm" style="padding: 0 6px">Exportar PDF</button></div>
    </aside>

    <article :style="`flex: 999 1 600px; min-width: 0; display: flex; flex-direction: column; gap: 22px; padding: 36px 44px 48px; background: ${colBg}; color: ${colFg}; --ouro: ${capCor}; border: 1px solid ${colBorda}`">
      <div style="display: flex; flex-direction: column; gap: 10px; max-width: 700px; margin: 0 auto; width: 100%">
        <span class="eb" :style="`color: ${colMut}`">Ato II · Capítulo 5 · parte 1</span>
        <h1 class="dsp" style="font-size: 64px">A Fornalha de Kadingir</h1>
        <span class="mono" :style="`font-size: 14px; color: ${colMut}`">PONTO DE VISTA: RHEA VANCE · 14 MIN DE LEITURA · GRUPO</span>
      </div>
      <figure style="margin: 0; position: relative; height: 320px; overflow: hidden">
        <img class="img" src="/img/inferno.jpg" alt="A refinaria sob o céu em brasa">
      </figure>
      <div class="lore" :style="`max-width: 700px; margin: 0 auto; width: 100%; display: flex; flex-direction: column; gap: 18px; font-size: ${fsPx}; line-height: 1.75`">
        <p :style="`font-style: italic; text-align: center; color: ${colMut}`">“Toda fornalha começa com uma faísca que ninguém apagou.”</p>
        <div class="orn"><i></i></div>
        <p class="dropcap">O calor chegou antes do som. Quando o portal se abriu sobre a refinaria, Rhea já tinha a escopeta erguida, o dedo fora do gatilho por puro hábito de quartel. O ar cheirava a enxofre e a metal queimado, e o silêncio do pátio era do tipo que só existe depois que todo mundo foi embora, ou depois que ninguém conseguiu ir.</p>
        <p>Kael caminhava à frente, a lâmina ainda presa às costas, os olhos varrendo as torres de destilação como quem conta inimigos que ainda não apareceram. Atrás dele, Ilya flutuava a um palmo do chão, e a luz dourada que escapava das juntas da armadura desenhava sombras longas demais no concreto rachado.</p>
        <figure style="margin: 6px 0; display: flex; flex-direction: column; gap: 8px">
          <div style="height: 250px; overflow: hidden"><img class="img" src="/img/humanos.jpg" alt="Soldados da UAC em formação no pátio" style="object-position: 50% 35%"></div>
          <figcaption class="mono" :style="`font-size: 14px; color: ${colMut}`">O pátio da refinaria, minutos antes da chuva de brasas.</figcaption>
        </figure>
        <p>Rhea pensou na irmã. Não de propósito; nunca era de propósito. Phobos voltava assim, num cheiro, num ruído de válvula, na maneira como as luzes de emergência piscavam em vermelho sem que ninguém tivesse disparado alarme algum. Ela apertou a coronha contra o ombro até doer, e a dor a trouxe de volta.</p>
        <aside class="mira" :style="`--mc: ${colMut}; --ml: 12px; padding: 14px 18px; font-family: var(--f-mono); font-size: 15px; line-height: 1.5; background: ${notaBg}`">
          <span style="display: block; font-weight: 700; letter-spacing: .12em; margin-bottom: 4px">NOTA DO ESCRIBA</span>
          Registro 12-B: o portal não aparece em nenhum mapa da UAC.
        </aside>
        <p>— Válvulas primeiro — disse ela. — Depois a gente descobre quem abriu essa porta.</p>
        <blockquote style="margin: 8px 0; text-align: center; display: flex; flex-direction: column; gap: 6px">
          <span class="dsp" style="font-size: 40px; line-height: 1.05">“Ninguém fica para trás.”</span>
          <span class="mono" :style="`font-size: 14px; color: ${colMut}`">RHEA VANCE</span>
        </blockquote>
        <p>Kael não respondeu. Tinha jurado, muito tempo antes, não deixar outro portão cair, e o que pulsava no centro da refinaria não era um portão. Era uma boca.</p>
        <div class="orn"><i></i></div>
        <p :style="`font-style: italic; text-align: center; color: ${colMut}`">Fim da parte 1. O Escriba está registrando a parte 2.</p>
      </div>
    </article>

    <aside style="flex: 1 1 260px; max-width: 300px; display: flex; flex-direction: column; gap: 16px" aria-label="Transmissão ao vivo">
      <section class="pn metal e-uac" style="padding: 18px; display: flex; flex-direction: column; gap: 14px">
        <span class="live">Transmissão</span>
        <span class="mut" style="font-size: 14px">Sessão 13 · atraso de uma cena</span>
        <ul style="display: flex; flex-direction: column; gap: 12px">
          <li style="display: flex; flex-direction: column; gap: 2px"><span class="mono c-ouro" style="font-size: 14px">21:32</span><span style="font-size: 16px">O grupo cruzou o portal.</span></li>
          <li style="display: flex; flex-direction: column; gap: 2px"><span class="mono c-ouro" style="font-size: 14px">21:20</span><span style="font-size: 16px">A honra de Rhea subiu: Respeitada.</span></li>
          <li style="display: flex; flex-direction: column; gap: 2px"><span class="mono c-ouro" style="font-size: 14px">21:14</span><span style="font-size: 16px">Kael derrubou um Cavaleiro Infernal.</span></li>
          <li style="display: flex; flex-direction: column; gap: 2px"><span class="mono c-ouro" style="font-size: 14px">21:02</span><span style="font-size: 16px">Chegada à refinaria.</span></li>
        </ul>
        <div class="hr"></div>
        <span class="mut" style="font-size: 14px">Cada linha aparece no fim da cena. Notas secretas nunca entram aqui.</span>
      </section>
      <section class="pn poco" style="padding: 18px; display: flex; flex-direction: column; gap: 10px">
        <span class="eb">Personagens neste capítulo</span>
        <span style="font-size: 16px; display: flex; justify-content: space-between"><b>Rhea Vance</b><span class="mut">ponto de vista</span></span>
        <span style="font-size: 16px; display: flex; justify-content: space-between"><b>Kael</b><span class="mut">Sentinela</span></span>
        <span style="font-size: 16px; display: flex; justify-content: space-between"><b>Ilya</b><span class="mut">Maykr</span></span>
      </section>
    </aside>
  </main>
</div>
</template>
