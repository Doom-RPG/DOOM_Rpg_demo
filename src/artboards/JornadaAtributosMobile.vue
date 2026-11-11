<template>
<div class="pa m">
  <div class="atmo"></div>
  <header class="mtop">
    <a class="ib" href="/recrutamento" aria-label="Sair da Jornada"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></a>
    <span class="hc" style="flex: 1; font-size: 18px; letter-spacing: .1em">Jornada · <span class="mono">4/9</span></span>
    <span class="mono mut" style="font-size: 14px; padding-right: 6px">SALVO 12:47</span>
  </header>

  <main class="z" style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 16px">
    <div style="display: flex; flex-direction: column; gap: 8px">
      <div class="ammo" style="--n: 9; gap: 4px" role="list" aria-label="Progresso: passo 4 de 9">
        <div class="sg ok" role="listitem"><div class="sh" style="height: 14px"></div></div>
        <div class="sg ok" role="listitem"><div class="sh" style="height: 14px"></div></div>
        <div class="sg ok" role="listitem"><div class="sh" style="height: 14px"></div></div>
        <div class="sg cur" role="listitem" aria-current="step"><div class="sh" style="height: 14px"></div></div>
        <div class="sg" role="listitem"><div class="sh" style="height: 14px"></div></div>
        <div class="sg" role="listitem"><div class="sh" style="height: 14px"></div></div>
        <div class="sg" role="listitem"><div class="sh" style="height: 14px"></div></div>
        <div class="sg" role="listitem"><div class="sh" style="height: 14px"></div></div>
        <div class="sg" role="listitem"><div class="sh" style="height: 14px"></div></div>
      </div>
      <div style="display: flex; justify-content: space-between"><span class="eb" style="color: var(--osso)">4 · Atributos</span><span class="eb">a seguir: Antecedente</span></div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 6px">
      <h1 class="hc" style="font-size: 34px">Distribua seus atributos</h1>
      <p style="font-size: 16px; color: #D9CDB8">Toque num valor e depois no atributo.</p>
      <span class="chip ouro" style="align-self: flex-start">CONJUNTO PADRÃO · MESTRE</span>
    </div>

    <div style="display: flex; justify-content: space-between">
      <button class="val used" style="min-width: 52px; height: 56px; font-size: 22px" aria-label="15, já usado">15</button>
      <button class="val used" style="min-width: 52px; height: 56px; font-size: 22px" aria-label="14, já usado">14</button>
      <button class="val used" style="min-width: 52px; height: 56px; font-size: 22px" aria-label="13, já usado">13</button>
      <button class="val used" style="min-width: 52px; height: 56px; font-size: 22px" aria-label="12, já usado">12</button>
      <button class="val used" style="min-width: 52px; height: 56px; font-size: 22px" aria-label="10, já usado">10</button>
      <button class="val pick" style="min-width: 52px; height: 56px; font-size: 22px" aria-pressed="true" aria-label="8, selecionado">8</button>
    </div>

    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
      <button class="slot fill" style="min-height: 112px"><span style="display: flex; justify-content: space-between; width: 100%"><b class="hc" style="font-size: 18px">FOR</b><span class="mono mut" style="font-size: 14px">mod +1</span></span><span class="mono" style="font-size: 38px; font-weight: 700; line-height: 1">13</span><span class="mono c-alerta" style="font-size: 14px">14 − 1 (raça)</span></button>
      <button class="slot fill" style="min-height: 112px"><span style="display: flex; justify-content: space-between; width: 100%"><b class="hc" style="font-size: 18px">DES</b><span class="mono mut" style="font-size: 14px">mod +2</span></span><span class="mono" style="font-size: 38px; font-weight: 700; line-height: 1">15</span><span class="mono mut" style="font-size: 14px">sem ajuste</span></button>
      <button class="slot fill" style="min-height: 112px"><span style="display: flex; justify-content: space-between; width: 100%"><b class="hc" style="font-size: 18px">CON</b><span class="mono mut" style="font-size: 14px">mod +1</span></span><span class="mono" style="font-size: 38px; font-weight: 700; line-height: 1">13</span><span class="mono mut" style="font-size: 14px">sem ajuste</span></button>
      <button class="slot fill" style="min-height: 112px"><span style="display: flex; justify-content: space-between; width: 100%"><b class="hc" style="font-size: 18px">INT</b><span class="mono mut" style="font-size: 14px">mod +1</span></span><span class="mono" style="font-size: 38px; font-weight: 700; line-height: 1">12</span><span class="mono c-urdak" style="font-size: 14px">10 + 2 (raça)</span></button>
      <button class="slot fill" style="min-height: 112px"><span style="display: flex; justify-content: space-between; width: 100%"><b class="hc" style="font-size: 18px">SAB</b><span class="mono mut" style="font-size: 14px">mod +1</span></span><span class="mono" style="font-size: 38px; font-weight: 700; line-height: 1">13</span><span class="mono c-urdak" style="font-size: 14px">12 + 1 (raça)</span></button>
      <button class="slot armed" style="min-height: 112px"><span style="display: flex; justify-content: space-between; width: 100%"><b class="hc" style="font-size: 18px">CAR</b><span class="mono mut" style="font-size: 14px">—</span></span><span class="mono mut" style="font-size: 38px; font-weight: 700; line-height: 1">—</span><span class="mono c-brasa" style="font-size: 14px">colocar 8 aqui</span></button>
    </div>
    <p class="c-alerta" style="font-size: 15px">Configuração instável: falta 1 atributo.</p>
    <span style="flex: 1"></span>
  </main>

  <section class="z" style="flex: none; background: #110F0E; border-top: 1px solid var(--sangue)" aria-label="HUD do combatente, recolhido">
    <button style="width: 100%; display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 0 16px; background: transparent; border: 0; cursor: pointer; text-align: left" aria-expanded="false">
      <span class="eb" style="color: var(--osso)">HUD</span>
      <span style="display: flex; flex-direction: column; gap: 4px; flex: 1">
        <span style="display: flex; align-items: center; gap: 8px"><b style="font-size: 14px; letter-spacing: .12em; width: 30px">PV</b><span class="trk" style="flex: 1; height: 10px"><b style="width: 100%"></b></span><span class="mono" style="font-size: 14px; width: 24px">11</span></span>
        <span style="display: flex; align-items: center; gap: 8px"><b style="font-size: 14px; letter-spacing: .12em; width: 30px">PEP</b><span class="trk pep" style="flex: 1; height: 10px"><b style="width: 100%"></b></span><span class="mono" style="font-size: 14px; width: 24px">3</span></span>
      </span>
      <span class="shield" style="width: 46px; height: 52px"><b style="font-size: 18px">17</b></span>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>
    </button>
    <div style="display: flex; gap: 10px; padding: 0 16px 14px">
      <a class="btn btn-s" href="/recrutamento/racas/maykr" aria-label="Recuar" style="padding: 0 16px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>
      <button class="btn btn-p" disabled style="flex: 1">Selar escolha</button>
    </div>
  </section>
</div>
</template>
