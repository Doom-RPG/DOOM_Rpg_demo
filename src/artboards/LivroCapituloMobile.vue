<template>
<div class="pa m">
  <header class="mtop">
    <a class="ib" href="/livro" aria-label="Voltar à estante"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>
    <span class="eb" style="flex: 1; color: var(--osso)">Cap. 5 · parte 1</span>
    <button class="ib" aria-label="Sumário"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h13"/></svg></button>
    <button class="ib" aria-label="Opções de leitura"><span style="font-family: var(--f-lore); font-size: 17px">Aa</span></button>
  </header>
  <div style="height: 4px; background: #1A1716; flex: none"><div style="width: 34%; height: 100%; background: linear-gradient(90deg, #9A6A1C, #E8B954)"></div></div>
  <button style="flex: none; display: flex; align-items: center; gap: 10px; min-height: 52px; padding: 0 16px; background: linear-gradient(90deg, #2A0A08, #160E0C); border: 0; border-bottom: 1px solid var(--uac); text-align: left; cursor: pointer" aria-expanded="false">
    <span class="live">Ao vivo</span>
    <span class="mono" style="font-size: 14px; flex: 1"><span class="mut">21:32</span> O grupo cruzou o portal.</span>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
  </button>

  <article style="flex: 1; background: #141110; padding: 24px 16px 32px; display: flex; flex-direction: column; gap: 18px">
    <div style="display: flex; flex-direction: column; gap: 8px">
      <span class="eb">Ato II · Capítulo 5</span>
      <h1 class="dsp" style="font-size: 42px">A Fornalha de Kadingir</h1>
      <span class="mono mut" style="font-size: 14px">RHEA VANCE · 14 MIN</span>
    </div>
    <div style="height: 200px; overflow: hidden; margin: 0 -16px"><img class="img" src="/img/inferno.jpg" alt="A refinaria sob o céu em brasa"></div>
    <div class="lore" style="display: flex; flex-direction: column; gap: 16px; font-size: 18px; line-height: 1.72">
      <p class="mut" style="font-style: italic; text-align: center">“Toda fornalha começa com uma faísca que ninguém apagou.”</p>
      <div class="orn"><i></i></div>
      <p class="dropcap">O calor chegou antes do som. Quando o portal se abriu sobre a refinaria, Rhea já tinha a escopeta erguida, o dedo fora do gatilho por puro hábito de quartel. O ar cheirava a enxofre e a metal queimado.</p>
      <p>Kael caminhava à frente, os olhos varrendo as torres de destilação. Atrás dele, Ilya flutuava a um palmo do chão, e a luz dourada da armadura desenhava sombras longas demais no concreto rachado.</p>
      <figure style="margin: 0; display: flex; flex-direction: column; gap: 6px">
        <div style="height: 180px; overflow: hidden; margin: 0 -16px"><img class="img" src="/img/humanos.jpg" alt="Soldados da UAC no pátio" style="object-position: 50% 35%"></div>
        <figcaption class="mono mut" style="font-size: 14px">O pátio, minutos antes da chuva de brasas.</figcaption>
      </figure>
      <p>Rhea pensou na irmã. Não de propósito; nunca era de propósito. Phobos voltava assim, num cheiro, num ruído de válvula. Ela apertou a coronha contra o ombro até doer, e a dor a trouxe de volta.</p>
      <aside class="mira" style="--ml: 10px; --mc: #A89D92; padding: 12px 14px; font-family: var(--f-mono); font-size: 14px; line-height: 1.5; background: #0C0A09"><b style="display: block; letter-spacing: .12em">NOTA DO ESCRIBA</b>Registro 12-B: o portal não aparece em nenhum mapa da UAC.</aside>
      <p>— Válvulas primeiro — disse ela. — Depois a gente descobre quem abriu essa porta.</p>
      <blockquote style="margin: 4px 0; text-align: center"><span class="dsp" style="font-size: 32px; line-height: 1.05; display: block">“Ninguém fica para trás.”</span><span class="mono mut" style="font-size: 14px">RHEA VANCE</span></blockquote>
      <p>Kael não respondeu. Tinha jurado não deixar outro portão cair, e o que pulsava no centro da refinaria não era um portão. Era uma boca.</p>
      <div class="orn"><i></i></div>
      <p class="mut" style="font-style: italic; text-align: center; font-size: 16px">Fim da parte 1.</p>
    </div>
  </article>

  <div style="flex: none; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); height: 64px; background: #100E0D; border-top: 1px solid var(--sangue)" role="toolbar" aria-label="Ferramentas de leitura">
    <button style="background: transparent; border: 0; color: var(--cinza); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-weight: 600; font-size: 14px; text-transform: uppercase"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z"/></svg>Marcar</button>
    <button style="background: transparent; border: 0; color: var(--cinza); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-weight: 600; font-size: 14px; text-transform: uppercase"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4Z"/><path d="M16 8a5 5 0 0 1 0 8"/></svg>Ouvir</button>
    <button style="background: transparent; border: 0; color: var(--cinza); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-weight: 600; font-size: 14px; text-transform: uppercase"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M4 14v6h16v-6"/></svg>Enviar</button>
    <button style="background: transparent; border: 0; color: var(--osso); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-weight: 600; font-size: 14px; text-transform: uppercase"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 4h18v16H3Z"/><path d="M7 9l3 3-3 3M12 15h5"/></svg>Terminal</button>
  </div>
</div>
</template>
