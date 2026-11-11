<template>
<div class="pa m">
  <div class="atmo"></div>
  <header class="mtop">
    <a class="ib" href="/" aria-label="Voltar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>
    <span class="eb" style="flex: 1; color: var(--osso)">Meus Combatentes</span>
    <button class="sw on" aria-pressed="true" style="font-size: 14px"><i></i>Sessão</button>
    <button class="ib" aria-label="Imprimir dossiê"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9V3h12v6"/><path d="M6 17H3V9h18v8h-3"/><path d="M6 14h12v7H6Z"/></svg></button>
  </header>

  <main class="z" style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 16px">
    <section style="display: flex; gap: 14px; align-items: center">
      <div class="mira m-ouro" style="--ml: 14px; width: 96px; height: 120px; flex: none; overflow: hidden"><img class="img" src="/img/humanos.jpg" alt="Retrato de Rhea Vance" style="transform: scale(2.7); transform-origin: 22% 54%"><div class="scan" style="opacity: .4"></div></div>
      <div style="display: flex; flex-direction: column; gap: 6px; min-width: 0">
        <h1 class="dsp" style="font-size: 34px">Rhea Vance</h1>
        <p style="font-size: 16px">Humana · Fuzileira UAC</p>
        <div style="display: flex; gap: 6px; flex-wrap: wrap"><span class="chip">NÍVEL 3</span><span class="chip ouro">HONRA +2</span></div>
      </div>
    </section>

    <div class="pn e-ouro" style="--fill: linear-gradient(90deg, #2A1F0B, #171312); padding: 12px 14px; display: flex; align-items: center; gap: 10px">
      <span class="live" style="color: #EBC25E; flex: 1">Interlúdio: +2 níveis</span>
      <button class="btn btn-p btn-sm">Começar</button>
    </div>

    <section class="pn metal e-sangue" style="padding: 16px; display: flex; flex-direction: column; gap: 14px" aria-label="Status em jogo">
      <div style="display: grid; grid-template-columns: 1fr auto; gap: 8px; align-items: center">
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="display: flex; justify-content: space-between"><b class="hc" style="font-size: 17px">PV</b><span class="mono" style="font-size: 18px; font-weight: 700">18 / 25</span></span><div class="trk lg"><b style="width: 72%"></b></div></div>
        <span class="ctr"><button aria-label="Menos 1 PV"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"/></svg></button><button aria-label="Mais 1 PV"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></span>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="display: flex; justify-content: space-between"><b class="hc" style="font-size: 17px">PEP</b><span class="mono" style="font-size: 18px; font-weight: 700">3 / 7</span></span><div class="trk pep lg"><b style="width: 43%"></b></div></div>
        <span class="ctr"><button aria-label="Menos 1 PEP"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"/></svg></button><button aria-label="Mais 1 PEP"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></span>
      </div>
      <div style="display: grid; grid-template-columns: auto repeat(2, minmax(0, 1fr)); gap: 8px">
        <span class="shield" style="width: 62px; height: 70px"><b style="font-size: 22px">17</b><span>CA</span></span>
        <div class="at" style="justify-content: center"><span class="k">INIC.</span><span class="v">+2</span></div>
        <div class="at" style="justify-content: center"><span class="k">DESL.</span><span class="v">9 m</span></div>
      </div>
      <div class="hr"></div>
      <div style="display: flex; flex-direction: column; gap: 10px">
        <div style="display: flex; justify-content: space-between; align-items: center"><b style="font-size: 16px; letter-spacing: .1em; text-transform: uppercase">Cartuchos</b><span class="ctr"><button aria-label="Gastar cartucho"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"/></svg></button><span class="n" style="font-size: 16px; min-width: 60px">9/15</span><button aria-label="Recarregar cartucho"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></span></div>
        <div style="display: flex; justify-content: space-between; align-items: center"><b style="font-size: 16px; letter-spacing: .1em; text-transform: uppercase">Balas</b><span class="ctr"><button aria-label="Gastar bala"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"/></svg></button><span class="n" style="font-size: 16px; min-width: 60px">32/45</span><button aria-label="Recarregar bala"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></span></div>
        <div style="display: flex; justify-content: space-between; align-items: center"><b style="font-size: 16px; letter-spacing: .1em; text-transform: uppercase">Galões</b><span class="ctr"><button aria-label="Gastar galão"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"/></svg></button><span class="n" style="font-size: 16px; min-width: 60px">1/1</span><button aria-label="Repor galão"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></span></div>
      </div>
    </section>

    <div class="tabs" role="tablist" style="margin: 0 -16px; padding: 0 16px">
      <button class="tab on" role="tab" aria-selected="true">Combate</button>
      <button class="tab" role="tab">Perícias</button>
      <button class="tab" role="tab">Arsenal</button>
      <button class="tab" role="tab">Honra</button>
    </div>

    <div style="display: flex; flex-direction: column; gap: 8px">
      <button class="pn metal" style="display: grid; grid-template-columns: 76px 1fr auto; gap: 12px; align-items: center; padding: 8px 14px 8px 8px; border: 0; width: 100%; text-align: left; cursor: pointer"><span style="height: 44px; display: grid; place-items: center; background: #0C0A09"><img src="/img/escopeta.png" alt="" style="max-width: 68px; max-height: 40px"></span><span style="display: flex; flex-direction: column"><b class="hc" style="font-size: 17px">Escopeta</b><span class="mono mut" style="font-size: 14px">2d6 + 2</span></span><span class="mono" style="font-size: 20px; font-weight: 700">+4</span></button>
      <button class="pn metal" style="display: grid; grid-template-columns: 76px 1fr auto; gap: 12px; align-items: center; padding: 8px 14px 8px 8px; border: 0; width: 100%; text-align: left; cursor: pointer"><span style="height: 44px; display: grid; place-items: center; background: #0C0A09"><img src="/img/rifle-pesado.png" alt="" style="max-width: 68px; max-height: 40px"></span><span style="display: flex; flex-direction: column"><b class="hc" style="font-size: 17px">Rifle Pesado</b><span class="mono mut" style="font-size: 14px">2d6 + 2</span></span><span class="mono" style="font-size: 20px; font-weight: 700">+4</span></button>
      <button class="pn metal" style="display: grid; grid-template-columns: 76px 1fr auto; gap: 12px; align-items: center; padding: 8px 14px 8px 8px; border: 0; width: 100%; text-align: left; cursor: pointer"><span style="height: 44px; display: grid; place-items: center; background: #0C0A09"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M3 9h13l3-2h2v6h-2l-3-2H9v6H6v-6H3Z"/></svg></span><span style="display: flex; flex-direction: column"><b class="hc" style="font-size: 17px">Pistola UAC</b><span class="mono mut" style="font-size: 14px">1d8 + 2</span></span><span class="mono" style="font-size: 20px; font-weight: 700">+4</span></button>
    </div>

    <div class="pn poco e-sangue" style="padding: 14px; display: flex; gap: 14px; align-items: center" role="status">
      <svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 57 17v30L32 61 7 47V17Z" fill="#1E1B1A" stroke="#E8DCC8" stroke-width="2"/><path d="M32 3 20 26h24ZM20 26 7 17M44 26l13-9M20 26l-9 21M44 26l9 21M20 26l12 22 12-22M32 48v13" fill="none" stroke="rgba(232,220,200,.35)" stroke-width="1.5"/><text x="32" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="17" font-weight="700" fill="#E8DCC8">14</text></svg>
      <div style="display: flex; flex-direction: column; gap: 2px"><span class="eb">Escopeta</span><span class="mono" style="font-size: 17px; font-weight: 700">14 + 4 = 18</span><span class="mono" style="font-size: 15px">Dano 4 + 3 + 2 = 9</span></div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px">
      <div class="at"><span class="k">FOR</span><span class="v">13</span><span class="m">+1</span></div>
      <div class="at"><span class="k">DES</span><span class="v">15</span><span class="m">+2</span></div>
      <div class="at"><span class="k">CON</span><span class="v">13</span><span class="m">+1</span></div>
      <div class="at"><span class="k">INT</span><span class="v">12</span><span class="m">+1</span></div>
      <div class="at"><span class="k">SAB</span><span class="v">13</span><span class="m">+1</span></div>
      <div class="at"><span class="k">CAR</span><span class="v">8</span><span class="m">−1</span></div>
    </div>
    <span style="flex: 1"></span>
  </main>

  
</div>
</template>
