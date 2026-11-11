<template>
<div class="pa m">
  <div class="atmo"></div>
  <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <header class="mtop">
    <a class="ib" href="/" aria-label="Voltar ao Terminal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>
    <span class="eb" style="color: var(--osso); flex: 1">Terminal › <b>Recrutamento</b></span>
    <button class="ib" aria-label="Buscar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21"/></svg></button>
  </header>

  <main class="z" style="flex: 1; padding: 18px 16px; display: flex; flex-direction: column; gap: 16px">
    <div style="display: flex; flex-direction: column; gap: 6px">
      <h1 class="dsp" style="font-size: 46px">Recrutamento</h1>
      <p class="lore" style="font-size: 17px; font-style: italic">O Inferno não espera. Escolha quem você vai ser.</p>
    </div>

    <section class="pn metal e-sangue" style="padding: 16px; display: flex; flex-direction: column; gap: 14px" aria-label="Dossiê">
      <div style="display: flex; justify-content: space-between; align-items: baseline"><h2 class="dsp" style="font-size: 26px">Dossiê</h2><span class="mono mut" style="font-size: 14px">Nº 0008</span></div>
      <div style="display: flex; gap: 14px">
        <button class="drop mira" style="width: 104px; height: 128px; flex: none; padding: 0; cursor: pointer" aria-label="Enviar foto">
          <svg width="52" height="62" viewBox="0 0 54 64" aria-hidden="true"><path d="M27 6c6 0 10 5 10 11s-4 12-10 12-10-6-10-12S21 6 27 6Zm-15 30c4-3 9-4 15-4s11 1 15 4c5 4 8 10 8 18v10H4V54c0-8 3-14 8-18Z" fill="#2A2523"/></svg>
          <span style="font-weight: 700; font-size: 14px; letter-spacing: .1em; text-transform: uppercase">Foto</span>
        </button>
        <div style="display: flex; flex-direction: column; gap: 10px; flex: 1; min-width: 0">
          <div class="fld">
            <label for="nome-m">Nome</label>
            <input id="nome-m" class="inp" placeholder="Como o Inferno vai chamar você" style="border-color: var(--alerta)">
          </div>
          <div style="display: flex; align-items: center; gap: 8px">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M6 11h12v10H6Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
            <span class="mut" style="font-size: 15px">Nível de entrada <b class="mono" style="color: var(--osso)">03</b> · Mestre</span>
          </div>
        </div>
      </div>
    </section>

    <a href="/recrutamento/racas/maykr" class="pn" style="height: 196px; display: flex; flex-direction: column; justify-content: flex-end">
      <img class="img" src="/img/sentinelas.jpg" alt="" style="position: absolute; inset: 0; object-position: 50% 28%">
      <div class="fade-b"></div>
      <div style="position: relative; padding: 16px; display: flex; justify-content: space-between; align-items: flex-end; gap: 10px">
        <div><span class="mono mut" style="font-size: 14px">5 RAÇAS</span><h2 class="dsp" style="font-size: 36px">Raças</h2><p style="font-size: 15px">A raça decide sua origem.</p></div>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
      </div>
    </a>
    <a href="#" class="pn" style="height: 196px; display: flex; flex-direction: column; justify-content: flex-end">
      <img class="img" src="/img/urdak.jpg" alt="" style="position: absolute; inset: 0">
      <div class="fade-b"></div>
      <div style="position: relative; padding: 16px; display: flex; justify-content: space-between; align-items: flex-end; gap: 10px">
        <div><span class="mono mut" style="font-size: 14px">4 MUNDOS</span><h2 class="dsp" style="font-size: 36px">Origens</h2><p style="font-size: 15px">Onde tudo começou.</p></div>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
      </div>
    </a>
    <a href="#" class="pn metal" style="height: 196px; display: flex; flex-direction: column; justify-content: flex-end">
      <img src="/img/escopeta.png" alt="" aria-hidden="true" style="position: absolute; left: 56%; top: 36%; width: 92%; transform: translate(-50%,-50%) rotate(-10deg)">
      <div class="fade-b"></div>
      <div style="position: relative; padding: 16px; display: flex; justify-content: space-between; align-items: flex-end; gap: 10px">
        <div><span class="mono mut" style="font-size: 14px">12 CLASSES</span><h2 class="dsp" style="font-size: 36px">Classes</h2><p style="font-size: 15px">O que você faz na linha de frente.</p></div>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
      </div>
    </a>

    <div style="display: flex; flex-direction: column; gap: 8px">
      <span class="eb">Rascunhos salvos</span>
      <a href="#" style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; background: #0C0A09; border: 1px solid var(--linha)">
        <span style="display: flex; flex-direction: column"><b style="font-size: 16px">Demônio Insurgente</b><span class="mono mut" style="font-size: 14px">PASSO 3 DE 9</span></span>
        <span style="font-weight: 700; font-size: 14px; letter-spacing: .12em; text-transform: uppercase">Retomar ›</span>
      </a>
    </div>
    <span style="flex: 1"></span>
  </main>

  <div class="z" style="flex: none; padding: 12px 16px 14px; background: linear-gradient(180deg, rgba(14,12,11,.6), #110F0E); border-top: 1px solid var(--linha); display: flex; flex-direction: column; gap: 8px">
    <span class="c-alerta" style="font-size: 15px; display: flex; gap: 8px; align-items: center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 3 22 21H2Z"/><path d="M12 10v5M12 17v1"/></svg>Até os condenados têm nome.</span>
    <button class="btn btn-p btn-w" disabled>Comece a sua Jornada</button>
  </div>
  
</div>
</template>
