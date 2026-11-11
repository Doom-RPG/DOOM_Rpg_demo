<template>
<div class="pa m">
  <div class="atmo"></div>
  <header class="mtop">
    <a class="ib" href="/" aria-label="Voltar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>
    <span class="eb" style="flex: 1; color: var(--osso)">Codex › Colossos</span>
    <button class="ib" aria-label="Buscar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21"/></svg></button>
  </header>

  <section class="z" style="position: relative; height: 380px; flex: none; overflow: hidden; background: radial-gradient(60% 55% at 50% 62%, rgba(127,214,255,.32), rgba(10,50,70,.5) 55%, #050708 85%); border-bottom: 1px solid var(--linha)" aria-label="Visualizador">
    <div style="position: absolute; left: 50%; bottom: 40px; width: 76%; height: 50px; transform: translateX(-50%); border-radius: 50%; border: 1px solid rgba(127,214,255,.85); box-shadow: 0 0 30px rgba(127,214,255,.6); opacity: .7"></div>
    <div class="holo" style="position: absolute; inset: 30px 10px 60px">
      <img class="img" src="/img/serrat.jpg" alt="Serrat, prévia 2D" style="object-fit: contain; -webkit-mask-image: radial-gradient(ellipse 62% 64% at 50% 50%, #000 52%, transparent 78%); mask-image: radial-gradient(ellipse 62% 64% at 50% 50%, #000 52%, transparent 78%)">
      <button class="hs" style="left: 58%; top: 40%" aria-label="Arreio de canhões"></button>
      <button class="hs" style="left: 30%; top: 34%" aria-label="Asas"></button>
    </div>
    <div class="scan" style="opacity: .45"></div>
    <span class="tag dim" style="position: absolute; left: 12px; top: 12px">Prévia 2D</span>
    <span class="mono mut" style="position: absolute; left: 12px; bottom: 10px; font-size: 14px">1 DEDO GIRA · 2 APROXIMAM</span>
  </section>
  <div class="z" style="display: flex; gap: 6px; padding: 10px 16px; align-items: center; flex: none; border-bottom: 1px solid var(--linha)">
    <button class="ib" aria-label="Restaurar câmera"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4v6h6"/><path d="M4 10a8 8 0 1 1 2 7"/></svg></button>
    <button class="sw on" aria-pressed="true" style="font-size: 14px"><i></i>Auto</button>
    <span style="flex: 1"></span>
    <div style="display: flex; gap: 4px" role="radiogroup" aria-label="Luz">
      <button role="radio" aria-checked="false" style="min-height: 44px; padding: 0 10px; border: 1px solid var(--linha2); background: transparent; font-weight: 700; font-size: 14px; letter-spacing: .08em; text-transform: uppercase">Inf.</button>
      <button role="radio" aria-checked="false" style="min-height: 44px; padding: 0 10px; border: 1px solid var(--linha2); background: transparent; font-weight: 700; font-size: 14px; letter-spacing: .08em; text-transform: uppercase">Marte</button>
      <button role="radio" aria-checked="true" style="min-height: 44px; padding: 0 10px; border: 1px solid var(--uac); background: rgba(179,32,27,.3); font-weight: 700; font-size: 14px; letter-spacing: .08em; text-transform: uppercase">Urdak</button>
    </div>
  </div>

  <main class="z" style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 14px">
    <div><span class="eb">Arquivo · Colossos</span><h1 class="dsp" style="font-size: 44px">Serrat</h1><p class="lore" style="font-size: 16px; font-style: italic; color: #D9CDB8">O dragão de guerra dos Sentinelas da Noite.</p></div>
    <div class="tabs" role="tablist" style="margin: 0 -16px; padding: 0 16px">
      <button class="tab on" role="tab" aria-selected="true" style="padding: 0 12px">Lore</button>
      <button class="tab" role="tab" style="padding: 0 12px">Táticas</button>
      <button class="tab" role="tab" style="padding: 0 12px">Ponto Fraco</button>
    </div>
    <p class="lore" style="font-size: 17px">Moldado para servir de montaria e companheiro dos Sentinelas. Serrat não é conquistado por dominação, mas por respeito e honra compartilhada em batalha.</p>
    <div class="hr"></div>
    <div style="display: flex; gap: 6px; overflow: hidden" role="tablist" aria-label="Categorias">
      <button class="chip" role="tab" style="min-height: 40px">Demônios 4/12</button>
      <button class="chip" role="tab" aria-selected="true" style="min-height: 40px; border-color: var(--uac); background: rgba(179,32,27,.2)">Colossos 2/4</button>
      <button class="chip" role="tab" style="min-height: 40px">UAC 2/6</button>
    </div>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
      <button class="pn" style="height: 110px; border: 0; padding: 0; display: flex; flex-direction: column; justify-content: flex-end; text-align: left"><img class="img" src="/img/arc-mech.jpg" alt="" style="position: absolute; inset: 0"><span class="fade-b"></span><b class="hc" style="position: relative; font-size: 16px; padding: 8px">ARC Mech</b></button>
      <button class="pn e-uac" aria-pressed="true" style="height: 110px; border: 0; padding: 0; display: flex; flex-direction: column; justify-content: flex-end; text-align: left"><img class="img" src="/img/serrat.jpg" alt="" style="position: absolute; inset: 0"><span class="fade-b"></span><b class="hc" style="position: relative; font-size: 16px; padding: 8px">Serrat</b></button>
      <div class="pn static" style="height: 110px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px"><svg width="52" height="48" viewBox="0 0 56 52" aria-hidden="true" style="position: relative; filter: drop-shadow(0 0 6px rgba(179,32,27,.8))"><path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" stroke-width="1"/></svg><span class="corrupt" style="position: relative; letter-spacing: .04em">CORROMPIDO</span></div>
      <div class="pn static" style="height: 110px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px"><svg width="60" height="46" viewBox="0 0 64 50" aria-hidden="true" style="position: relative; filter: drop-shadow(0 0 6px rgba(179,32,27,.8))"><path d="M2 20 18 8l8 6 6-12 6 12 8-6 16 12-10 4-6 22H18l-6-22Z" fill="#050404" stroke="#FF6A5C" stroke-width="1"/></svg><span class="corrupt" style="position: relative; letter-spacing: .04em">CORROMPIDO</span></div>
    </div>
    <span style="flex: 1"></span>
  </main>

  
</div>
</template>
