<template>
<div class="pa m">
  <div class="atmo"></div>
  <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <header class="mtop">
    <a class="brand" href="/" aria-label="Portal Argent, Terminal">
      <svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 2 31 10v14L17 32 3 24V10Z" fill="none" stroke="#8B0F0C" stroke-width="2"/><path d="M17 8 25 13v8l-8 5-8-5v-8Z" fill="none" stroke="#E8DCC8" stroke-width="1.6"/><path d="M17 11v12M13 15l4 4 4-4" fill="none" stroke="#C9962A" stroke-width="2"/></svg>
      <b style="font-size: 19px">Portal Argent</b>
    </a>
    <span style="flex: 1"></span>
    <button class="ib" aria-label="Buscar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21"/></svg></button>
    <button class="ib" aria-label="Perfil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 9V6l4-3 4 3v3l-4 3Z"/><path d="M5 21v-3l4-3h6l4 3v3"/></svg></button>
  </header>

  <main class="z" style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 18px">
    <p class="lore" style="font-size: 17px; font-style: italic">O Inferno não espera. Registre seu combatente.</p>

    <section class="pn e-sangue" style="--cut: 18px; min-height: 420px; display: flex; flex-direction: column; justify-content: flex-end" aria-label="Campanha em curso">
      <img class="img" src="/img/inferno.jpg" alt="Fornalhas do Inferno" style="position: absolute; inset: 0">
      <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,.1) 10%, rgba(14,12,11,.96) 62%)"></div>
      <div style="position: relative; padding: 20px; display: flex; flex-direction: column; gap: 12px">
        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap"><span class="tag">Em curso</span><span class="eb" style="color: var(--osso)">Ato II · Cap. 5</span></div>
        <h1 class="dsp" style="font-size: 44px">A Fornalha de Kadingir</h1>
        <div style="display: flex; gap: 20px">
          <div><div class="eb">Nível do grupo</div><div class="mono" style="font-size: 24px; font-weight: 700">03</div></div>
          <div><div class="eb">Próxima sessão</div><div class="mono" style="font-size: 16px; font-weight: 700; margin-top: 4px">SÁB 14/11 · 19:30</div></div>
        </div>
        <a class="btn btn-s btn-w" href="/cronica">Ver Crônica</a>
      </div>
    </section>

    <section class="pn metal" style="padding: 18px; display: flex; flex-direction: column; gap: 12px" aria-label="Ordens do dia">
      <div style="display: flex; justify-content: space-between; align-items: center"><h2 class="hc" style="font-size: 20px">Ordens do dia</h2><span class="mono mut" style="font-size: 14px">ONTEM 22:10</span></div>
      <div class="hr"></div>
      <p style="font-size: 16px"><span class="eb" style="display: block">Desde a última</span>O grupo cruzou o portal de Kadingir.</p>
      <div style="display: flex; flex-wrap: wrap; gap: 8px"><span class="chip ouro">Interlúdio · +2 níveis</span><span class="chip">Codex · Cavaleiro Infernal</span></div>
      <p class="lore" style="font-size: 15px; font-style: italic; color: #D9CDB8">“Tragam a ficha atualizada.”</p>
    </section>

    <section style="display: flex; flex-direction: column; gap: 12px" aria-label="Portas do site">
      <a href="/recrutamento" class="pn e-brasa mira m-brasa" style="--cut: 16px; --mi: 12px; height: 176px; display: flex; flex-direction: column; justify-content: flex-end">
        <img class="img" src="/img/humanos.jpg" alt="" style="position: absolute; inset: 0; object-position: 50% 30%">
        <div class="fade-b"></div>
        <div style="position: relative; padding: 18px; display: flex; align-items: flex-end; justify-content: space-between; gap: 10px">
          <div><span class="mono c-brasa" style="font-size: 14px">P-01</span><h3 class="dsp" style="font-size: 32px">Recrutamento</h3><p style="font-size: 16px">Forje um novo combatente.</p></div>
          <span class="btn btn-p btn-sm" style="padding: 0 14px">Entrar</span>
        </div>
      </a>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">
        <a href="/livro" class="pn" style="height: 156px; display: flex; flex-direction: column; justify-content: flex-end">
          <img class="img" src="/img/argent-dnur.jpg" alt="" style="position: absolute; inset: 0; object-position: 30% 50%">
          <div class="fade-b"></div>
          <span class="live" style="position: absolute; top: 12px; left: 12px; padding: 4px 8px; background: rgba(10,9,8,.85)">Ao vivo</span>
          <div style="position: relative; padding: 14px"><h3 class="hc" style="font-size: 24px">Livro</h3><p style="font-size: 15px">A guerra, contada.</p></div>
        </a>
        <a href="/codex" class="pn" style="height: 156px; display: flex; flex-direction: column; justify-content: flex-end">
          <img class="img" src="/img/demonios.jpg" alt="" style="position: absolute; inset: 0; object-position: 50% 30%">
          <div class="fade-b"></div>
          <div style="position: relative; padding: 14px"><h3 class="hc" style="font-size: 24px">Codex</h3><p style="font-size: 15px">O que você vai matar.</p></div>
        </a>
        <a href="/cronica" class="pn" style="height: 156px; display: flex; flex-direction: column; justify-content: flex-end">
          <img class="img" src="/img/terra.jpg" alt="" style="position: absolute; inset: 0; object-position: 70% 50%">
          <div class="fade-b"></div>
          <div style="position: relative; padding: 14px"><h3 class="hc" style="font-size: 24px">Crônica</h3><p style="font-size: 15px">Onde a guerra está.</p></div>
        </a>
        <a href="#" class="pn metal" style="height: 156px; display: flex; flex-direction: column; justify-content: flex-end">
          <img src="/img/escopeta.png" alt="" aria-hidden="true" style="position: absolute; left: 50%; top: 38%; width: 100%; transform: translate(-50%,-50%) rotate(-8deg); opacity: .8">
          <div class="fade-b"></div>
          <div style="position: relative; padding: 14px"><h3 class="hc" style="font-size: 24px">Arquivos</h3><p style="font-size: 15px">Conhecimento é munição.</p></div>
        </a>
      </div>
    </section>

    <section style="display: flex; flex-direction: column; gap: 12px" aria-label="Meus Combatentes">
      <div style="display: flex; align-items: center; gap: 12px"><h2 class="hc" style="font-size: 20px">Meus Combatentes</h2><div class="orn" style="flex: 1"><i></i></div></div>
      <a href="/combatentes" class="pn metal" style="display: flex; gap: 14px; padding: 12px; align-items: center">
        <div class="mira m-ouro" style="--ml: 10px; width: 72px; height: 88px; flex: none; overflow: hidden"><img class="img" src="/img/humanos.jpg" alt="Retrato de Rhea Vance" style="transform: scale(2.6); transform-origin: 22% 54%"></div>
        <div style="display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1">
          <div style="display: flex; justify-content: space-between; gap: 6px; align-items: center"><h3 class="hc" style="font-size: 20px">Rhea Vance</h3><span class="tag ok">Aprovado</span></div>
          <p class="mut" style="font-size: 15px">Humana · Fuzileira · nível 3</p>
        </div>
      </a>
      <a href="/recrutamento" class="pn metal" style="display: flex; gap: 14px; padding: 12px; align-items: center">
        <div style="width: 72px; height: 88px; flex: none; display: grid; place-items: center; background: #0C0A09; border: 1px dashed var(--linha2)"><svg width="40" height="48" viewBox="0 0 54 64" aria-hidden="true"><path d="M8 4c2 10 8 14 19 14S44 14 46 4c3 9 1 18-6 22 6 3 10 9 10 18v16H4V44c0-9 4-15 10-18C7 22 5 13 8 4Z" fill="#2A2523"/></svg></div>
        <div style="display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1">
          <div style="display: flex; justify-content: space-between; gap: 6px; align-items: center"><h3 class="hc mut" style="font-size: 20px">Sem nome</h3><span class="tag dim">Rascunho</span></div>
          <p class="mut" style="font-size: 15px">Continuar de onde parou ›</p>
        </div>
      </a>
    </section>
    <span style="flex: 1"></span>
    <p class="mono mut" style="font-size: 14px; text-align: center">PROJETO DE FÃ · SEM FINS COMERCIAIS</p>
  </main>

  
</div>
</template>
