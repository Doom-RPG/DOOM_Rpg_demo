<template>
<div class="pa m">
  <div class="atmo"></div>
  <main class="z" style="flex: 1; padding: 20px 16px; display: flex; flex-direction: column; gap: 22px">
    <h1 class="dsp" style="font-size: 40px">Estados · celular</h1>

    <section style="display: flex; flex-direction: column; gap: 8px" aria-label="Carregando">
      <span class="eb">E-01 · Carregando</span>
      <div class="pn metal slip" style="height: 300px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px">
        <div class="loader" style="position: relative; z-index: 4"></div>
        <span class="mono" style="position: relative; z-index: 4; font-size: 16px">Abrindo o slipgate…</span>
      </div>
    </section>

    <section style="display: flex; flex-direction: column; gap: 8px" aria-label="Vazio">
      <span class="eb">E-02 · Vazio</span>
      <div class="pn metal" style="padding: 22px 16px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center">
        <b class="hc" style="font-size: 22px">Nenhum combatente registrado.</b>
        <a class="btn btn-p btn-w" href="/recrutamento">Comece a sua Jornada</a>
      </div>
      <div class="pn poco" style="padding: 12px 14px; display: flex; align-items: center; gap: 10px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21"/></svg><span class="mut" style="font-size: 15px">Nenhum sinal nesta frequência.</span></div>
    </section>

    <section style="display: flex; flex-direction: column; gap: 8px" aria-label="Erro">
      <span class="eb">E-03 · Erro</span>
      <div class="toast err" role="alert" style="font-size: 15px; padding: 10px 14px"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 3 22 21H2Z"/><path d="M12 10v5M12 17v1"/></svg></span>Configuração instável: perícia repetida.</div>
      <div class="pn e-sangue" style="--fill: radial-gradient(80% 70% at 50% 120%, rgba(226,88,34,.25), #120E0D 70%); padding: 22px 16px; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center">
        <span class="dsp glitch" style="font-size: 72px; color: var(--alerta)">404</span>
        <b class="hc" style="font-size: 20px">Você se perdeu no Inferno.</b>
        <a class="btn btn-s btn-w" href="/">Volte ao Terminal</a>
      </div>
    </section>

    <section style="display: flex; flex-direction: column; gap: 8px" aria-label="Bloqueado">
      <span class="eb">E-04 · Bloqueado</span>
      <div class="pn static" style="height: 210px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; padding: 14px">
        <svg width="80" height="74" viewBox="0 0 56 52" aria-hidden="true" style="position: relative; filter: drop-shadow(0 0 8px rgba(179,32,27,.9))"><path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" stroke-width="1"/></svg>
        <b class="hc glitch c-alerta" style="position: relative; font-size: 20px">Arquivo corrompido</b>
        <span style="position: relative; font-size: 14px">O Mestre libera quando a hora chegar.</span>
      </div>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
        <div class="pn static" style="height: 110px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px"><b class="hc c-alerta" style="position: relative; font-size: 20px">Selado</b><span class="mono mut" style="position: relative; font-size: 14px">LIVRO</span></div>
        <div class="pn static" style="height: 110px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px"><b class="hc glitch c-alerta" style="position: relative; font-size: 20px">Sinal perdido</b><span class="mono mut" style="position: relative; font-size: 14px">CRÔNICA</span></div>
      </div>
    </section>

    <section style="display: flex; flex-direction: column; gap: 8px" aria-label="Sem conexão">
      <span class="eb">E-05 · Sem conexão</span>
      <div class="pn metal" style="padding: 18px 16px; display: flex; gap: 14px; align-items: center">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="1.8" aria-hidden="true"><path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01"/><path d="M3 3l18 18" stroke="#FF6A5C"/></svg>
        <span style="display: flex; flex-direction: column; gap: 4px"><b class="hc" style="font-size: 18px">Sinal perdido com a Base.</b><span class="mut" style="font-size: 15px">A ficha segue no aparelho. Nova tentativa em <span class="mono">5 s</span>.</span></span>
      </div>
    </section>
    <span style="flex: 1"></span>
  </main>
</div>
</template>
