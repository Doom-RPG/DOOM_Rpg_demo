<template>
<div class="pa m">
  <div class="atmo"></div>
  <header class="mtop">
    <a class="ib" href="/" aria-label="Voltar ao Terminal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>
    <span class="eb" style="flex: 1; color: var(--osso)">Livro</span>
    <button class="ib" aria-label="Buscar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21"/></svg></button>
  </header>
  <a href="/livro/ato-2/capitulo-5" class="z" style="display: flex; flex-direction: column; gap: 4px; padding: 12px 16px; background: linear-gradient(90deg, #2A0A08, #160E0C); border-bottom: 1px solid var(--uac)">
    <span class="live">Ao vivo · Transmissão ativa</span>
    <span class="mono" style="font-size: 14px"><span class="mut">21:14</span> Kael derrubou um Cavaleiro Infernal</span>
  </a>

  <main class="z" style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 20px">
    <section style="display: flex; gap: 14px" aria-label="O Livro da campanha">
      <div class="mira m-ouro" style="--ml: 12px; width: 124px; height: 166px; flex: none; overflow: hidden"><img class="img" src="/img/argent-dnur.jpg" alt="Capa do Livro" style="object-position: 35% 50%"><div class="fade-b"></div></div>
      <div style="display: flex; flex-direction: column; gap: 8px; min-width: 0; justify-content: flex-end">
        <span class="eb c-ouro">DOOM: O Jogo de RPG</span>
        <h1 class="dsp" style="font-size: 32px">O Livro da Campanha</h1>
        <span class="mut" style="font-size: 14px">Cap. 5 · 34% lido</span>
      </div>
    </section>
    <a class="btn btn-p btn-w" href="/livro/ato-2/capitulo-5">Continue de onde parou</a>

    <section style="display: flex; flex-direction: column; gap: 10px" aria-label="Ato I">
      <div style="display: flex; align-items: center; gap: 10px"><h2 class="hc" style="font-size: 19px">Ato I · Ecos de Phobos</h2><div class="orn" style="flex: 1"><i></i></div></div>
      <a href="#" class="pn metal" style="display: flex; align-items: center; gap: 14px; padding: 12px 14px"><span class="mono c-ouro" style="font-size: 22px; font-weight: 700">01</span><b class="hc" style="font-size: 17px; flex: 1">O Silo Calado</b><span class="mono mut" style="font-size: 14px">LIDO</span></a>
      <a href="#" class="pn metal" style="display: flex; align-items: center; gap: 14px; padding: 12px 14px"><span class="mono c-ouro" style="font-size: 22px; font-weight: 700">02</span><b class="hc" style="font-size: 17px; flex: 1">Os Que Ficaram</b><span class="mono mut" style="font-size: 14px">LIDO</span></a>
      <a href="#" class="pn metal" style="display: flex; align-items: center; gap: 14px; padding: 12px 14px"><span class="mono c-ouro" style="font-size: 22px; font-weight: 700">03</span><b class="hc" style="font-size: 17px; flex: 1">Rumo à Lua</b><span class="mono mut" style="font-size: 14px">LIDO</span></a>
    </section>

    <section style="display: flex; flex-direction: column; gap: 10px" aria-label="Ato II">
      <div style="display: flex; align-items: center; gap: 10px"><h2 class="hc" style="font-size: 19px">Ato II · A Fornalha</h2><div class="orn" style="flex: 1"><i></i></div></div>
      <a href="#" class="pn metal" style="display: flex; align-items: center; gap: 14px; padding: 12px 14px"><span class="mono c-ouro" style="font-size: 22px; font-weight: 700">04</span><b class="hc" style="font-size: 17px; flex: 1">Licença na Base Tycho</b><span class="mono mut" style="font-size: 14px">LIDO</span></a>
      <a href="/livro/ato-2/capitulo-5" class="pn e-brasa" style="display: flex; flex-direction: column; justify-content: flex-end; height: 132px">
        <img class="img" src="/img/inferno.jpg" alt="" style="position: absolute; inset: 0"><div class="fade-b"></div>
        <span style="position: relative; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px"><span class="mono" style="font-size: 14px">05 · PARTE 1 · 34%</span><b class="hc" style="font-size: 20px">A Fornalha de Kadingir</b></span>
      </a>
      <div class="pn static" style="display: flex; align-items: center; gap: 14px; padding: 14px"><span class="mono mut" style="position: relative; font-size: 22px">06</span><b class="hc c-alerta" style="position: relative; font-size: 17px">Selado</b></div>
    </section>

    <div class="pn static" style="height: 76px; display: flex; align-items: center; justify-content: center; gap: 10px"><span class="eb" style="position: relative">Ato III</span><b class="hc glitch c-alerta" style="position: relative; font-size: 20px">Selado</b></div>
    <span style="flex: 1"></span>
  </main>

  
</div>
</template>
