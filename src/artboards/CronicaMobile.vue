<template>
<div class="pa m">
  <div class="atmo"></div>
  <header class="mtop">
    <a class="ib" href="/" aria-label="Voltar ao Terminal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>
    <span class="eb" style="flex: 1; color: var(--osso)">Crônica</span>
    <button class="ib" aria-label="Buscar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21"/></svg></button>
  </header>

  <main class="z" style="flex: 1; padding: 16px 0; display: flex; flex-direction: column; gap: 16px">
    <div style="padding: 0 16px"><h1 class="dsp" style="font-size: 40px">Crônica da campanha</h1></div>

    <div style="display: flex; gap: 10px; padding: 0 16px; overflow: hidden" role="tablist" aria-label="Atos">
      <button class="pn" role="tab" style="flex: none; width: 150px; height: 104px; border: 0; padding: 0; display: flex; flex-direction: column; justify-content: flex-end; text-align: left"><img class="img" src="/img/terra.jpg" alt="" style="position: absolute; inset: 0; filter: saturate(.5)"><span class="fade-b"></span><span style="position: relative; padding: 10px"><span class="eb" style="display: block">Ato I</span><b class="hc" style="font-size: 17px">Concluído</b></span></button>
      <button class="pn e-brasa" role="tab" aria-selected="true" style="flex: none; width: 150px; height: 104px; border: 0; padding: 0; display: flex; flex-direction: column; justify-content: flex-end; text-align: left"><img class="img" src="/img/inferno.jpg" alt="" style="position: absolute; inset: 0"><span class="fade-b"></span><span style="position: relative; padding: 10px"><span class="eb" style="display: block; color: var(--osso)">Ato II</span><b class="hc" style="font-size: 17px">Em curso</b></span></button>
      <div class="pn static" style="flex: none; width: 150px; height: 104px; display: grid; place-items: center"><b class="hc glitch c-alerta" style="position: relative; font-size: 18px">Sinal perdido</b></div>
    </div>

    <div style="padding: 0 16px; display: flex; justify-content: space-between; position: relative">
      <div style="position: absolute; left: 40px; right: 40px; top: 11px; height: 2px; background: linear-gradient(90deg, #C9962A 33%, #3A3431 33%)"></div>
      <span style="display: flex; flex-direction: column; align-items: center; gap: 8px; width: 60px; position: relative"><i style="width: 22px; height: 22px; transform: rotate(45deg); background: #3A2A0C; border: 2px solid var(--ouro)"></i><span class="mono" style="font-size: 14px">C4</span></span>
      <span style="display: flex; flex-direction: column; align-items: center; gap: 8px; width: 60px; position: relative"><i style="width: 22px; height: 22px; transform: rotate(45deg); background: var(--uac); border: 2px solid var(--osso)"></i><span class="mono" style="font-size: 14px">C5</span></span>
      <span style="display: flex; flex-direction: column; align-items: center; gap: 8px; width: 60px; position: relative"><i style="width: 22px; height: 22px; transform: rotate(45deg); background: #141110; border: 2px dashed var(--fumaca)"></i><span class="mono mut" style="font-size: 14px">C6</span></span>
      <span style="display: flex; flex-direction: column; align-items: center; gap: 8px; width: 60px; position: relative"><i style="width: 22px; height: 22px; transform: rotate(45deg); background: #141110; border: 2px dashed var(--fumaca)"></i><span class="mono mut" style="font-size: 14px">C7</span></span>
    </div>

    <div style="padding: 0 16px; display: flex; flex-direction: column; gap: 16px">
      <section class="pn metal e-sangue" style="display: flex; flex-direction: column" aria-label="Capítulo atual">
        <div style="position: relative; height: 200px; overflow: hidden">
          <img class="img" src="/img/inferno.jpg" alt="Refinaria de Kadingir" style="object-position: 50% 70%">
          <div class="fade-b"></div>
          <div style="position: absolute; left: 16px; right: 16px; bottom: 12px"><span class="eb" style="color: var(--osso)">Capítulo 5 · atual</span><h2 class="dsp" style="font-size: 34px">A Fornalha de Kadingir</h2></div>
        </div>
        <div style="padding: 16px; display: flex; flex-direction: column; gap: 14px">
          <p class="lore" style="font-size: 16px">As válvulas foram fechadas a tempo, e o portal se abriu. Do outro lado, o calor tem voz.</p>
          <div style="display: flex; flex-direction: column; gap: 6px">
            <span class="eb">Objetivos conhecidos</span>
            <p style="font-size: 16px; display: flex; gap: 8px"><span class="c-praetor">■</span>Fechar as válvulas</p>
            <p style="font-size: 16px; display: flex; gap: 8px"><span class="c-praetor">■</span>Atravessar o portal</p>
            <p class="mut" style="font-size: 16px; display: flex; gap: 8px"><span>□</span>Próximo objetivo com o Mestre</p>
          </div>
          <div style="display: grid; grid-template-columns: auto 1fr; gap: 12px; align-items: center">
            <div class="at" style="padding: 8px 14px"><span class="k">Nível</span><span class="v">03</span></div>
            <div style="display: flex; flex-direction: column; gap: 6px"><span style="display: flex; justify-content: space-between"><span class="eb">Pontos de Marco</span><span class="mono" style="font-size: 14px">18/26</span></span><div class="trk honra"><b style="width: 69%"></b></div></div>
          </div>
        </div>
      </section>

      <a href="/livro/ato-2/capitulo-5" class="pn" style="min-height: 120px; display: flex; flex-direction: column; justify-content: flex-end">
        <img class="img" src="/img/argent-dnur.jpg" alt="" style="position: absolute; inset: 0">
        <div class="fade-b"></div>
        <div style="position: relative; padding: 14px"><span class="eb" style="color: var(--osso)">Do Livro</span><b class="hc" style="display: block; font-size: 20px">Cap. 5 · parte 1 · ler ›</b></div>
      </a>

      <section class="pn metal" style="padding: 16px; display: flex; flex-direction: column; gap: 12px" aria-label="Quadro da Base Tycho">
        <div style="display: flex; justify-content: space-between; align-items: center"><h2 class="hc" style="font-size: 19px">Quadro da Base Tycho</h2><span class="mono c-ouro" style="font-size: 14px">06:14</span></div>
        <div style="display: grid; grid-template-columns: 48px 1fr 84px; gap: 8px; align-items: center; font-size: 15px">
          <b>Rhea</b><div class="trk honra"><b style="width: 62%"></b></div><span class="mono c-ouro" style="font-size: 14px">+2 RESP.</span>
          <b>Kael</b><div class="trk"><b style="width: 31%"></b></div><span class="mono c-alerta" style="font-size: 14px">−3 TEMIDO</span>
          <b>Ilya</b><div class="trk honra"><b style="width: 50%; opacity: .5"></b></div><span class="mono mut" style="font-size: 14px">0 NEUTRO</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; background: #0C0A09; border: 1px solid var(--sangue)"><span style="font-size: 16px"><b>Cela 2 · Kael</b></span><span class="mono c-alerta" style="font-size: 18px; font-weight: 700">02:00</span></div>
        <p style="font-size: 15px"><span class="eb" style="display: block">Rancho · hoje</span>Ensopado da cratera · pão de ração · café da máquina 3</p>
      </section>
    </div>
    <span style="flex: 1"></span>
  </main>

  
</div>
</template>
