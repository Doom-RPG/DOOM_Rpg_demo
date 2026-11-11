<template>
<div class="pa pg">
  <div class="atmo"></div>
  <main class="wrap z" style="padding-top: 44px; padding-bottom: 56px; display: flex; flex-direction: column; gap: 28px">
    <header style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px">
      <h1 class="dsp" style="font-size: 64px">Estados obrigatórios</h1>
      <p style="font-size: 17px; max-width: 520px; color: #D9CDB8">Toda tela prevê carregando, vazio, erro, bloqueado e sem conexão. Uma linha, no tom do terminal, e sempre um caminho de volta.</p>
    </header>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(600px, 100%), 1fr)); gap: 24px">
      <section style="display: flex; flex-direction: column; gap: 12px" aria-label="Carregando">
        <div style="display: flex; align-items: center; gap: 12px"><span class="mono c-ouro" style="font-size: 15px">E-01</span><h2 class="hc" style="font-size: 24px">Carregando</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div class="pn metal" style="height: 360px; padding: 24px; display: grid; grid-template-columns: 220px 1fr; gap: 24px; align-items: center">
          <div class="slip" style="height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; background: #0A0908">
            <div class="loader" style="position: relative; z-index: 2"></div>
            <span class="mono" style="position: relative; z-index: 2; font-size: 16px">Abrindo o slipgate…</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 12px" aria-hidden="true">
            <span class="sk" style="height: 26px; width: 60%"></span>
            <span class="sk" style="height: 120px"></span>
            <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px"><span class="sk" style="height: 70px"></span><span class="sk" style="height: 70px"></span><span class="sk" style="height: 70px"></span></div>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 12px" aria-label="Vazio">
        <div style="display: flex; align-items: center; gap: 12px"><span class="mono c-ouro" style="font-size: 15px">E-02</span><h2 class="hc" style="font-size: 24px">Vazio</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div style="height: 360px; display: grid; grid-template-rows: 1fr auto; gap: 12px">
          <div class="pn metal" style="padding: 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center">
            <div class="drop" style="width: 96px; height: 116px"><svg width="46" height="56" viewBox="0 0 54 64" aria-hidden="true"><path d="M27 6c6 0 10 5 10 11s-4 12-10 12-10-6-10-12S21 6 27 6Zm-15 30c4-3 9-4 15-4s11 1 15 4c5 4 8 10 8 18v10H4V54c0-8 3-14 8-18Z" fill="#2A2523"/></svg></div>
            <b class="hc" style="font-size: 24px">Nenhum combatente registrado.</b>
            <a class="btn btn-p" href="/recrutamento">Comece a sua Jornada</a>
          </div>
          <div class="pn poco" style="padding: 14px 18px; display: flex; align-items: center; gap: 12px">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21"/></svg>
            <span class="mono" style="font-size: 15px">“cacodemônio”</span><span class="mut" style="font-size: 16px; flex: 1">Nenhum sinal nesta frequência.</span>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 12px" aria-label="Erro">
        <div style="display: flex; align-items: center; gap: 12px"><span class="mono c-ouro" style="font-size: 15px">E-03</span><h2 class="hc" style="font-size: 24px">Erro</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div style="height: 360px; display: grid; grid-template-rows: auto 1fr; gap: 12px">
          <div class="toast err" role="alert"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 3 22 21H2Z"/><path d="M12 10v5M12 17v1"/></svg></span>Configuração instável: perícia repetida (Percepção). Troque uma.</div>
          <div class="pn e-sangue" style="--fill: radial-gradient(70% 70% at 50% 120%, rgba(226,88,34,.25), #120E0D 70%); padding: 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center">
            <span class="dsp glitch" style="font-size: 88px; color: var(--alerta)">404</span>
            <b class="hc" style="font-size: 24px">Você se perdeu no Inferno.</b>
            <a class="btn btn-s" href="/">Volte ao Terminal</a>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 12px" aria-label="Bloqueado">
        <div style="display: flex; align-items: center; gap: 12px"><span class="mono c-ouro" style="font-size: 15px">E-04</span><h2 class="hc" style="font-size: 24px">Bloqueado</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div style="height: 360px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px">
          <div class="pn static" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 14px; text-align: center">
            <svg width="90" height="84" viewBox="0 0 56 52" aria-hidden="true" style="position: relative; filter: drop-shadow(0 0 8px rgba(179,32,27,.9))"><path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" stroke-width="1"/></svg>
            <b class="hc glitch c-alerta" style="position: relative; font-size: 18px">Arquivo corrompido</b>
            <span style="position: relative; font-size: 14px">O Mestre libera quando a hora chegar.</span>
            <span class="mono mut" style="position: relative; font-size: 14px">CODEX</span>
          </div>
          <div class="pn static" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 14px; text-align: center">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" stroke-width="2" aria-hidden="true" style="position: relative"><path d="M6 11h12v10H6Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
            <b class="hc c-alerta" style="position: relative; font-size: 26px">Selado</b>
            <span style="position: relative; font-size: 14px">A guerra continua.</span>
            <span class="mono mut" style="position: relative; font-size: 14px">LIVRO</span>
          </div>
          <div class="pn static" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 14px; text-align: center">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" stroke-width="2" aria-hidden="true" style="position: relative"><path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><path d="M3 3l18 18"/></svg>
            <b class="hc glitch c-alerta" style="position: relative; font-size: 22px">Sinal perdido</b>
            <span style="position: relative; font-size: 14px">Capítulo futuro.</span>
            <span class="mono mut" style="position: relative; font-size: 14px">CRÔNICA</span>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 12px" aria-label="Sem conexão">
        <div style="display: flex; align-items: center; gap: 12px"><span class="mono c-ouro" style="font-size: 15px">E-05</span><h2 class="hc" style="font-size: 24px">Sem conexão</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div class="pn metal" style="height: 240px; padding: 24px; display: flex; align-items: center; gap: 24px">
          <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="1.6" aria-hidden="true"><path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01"/><path d="M3 3l18 18" stroke="#FF6A5C"/></svg>
          <div style="display: flex; flex-direction: column; gap: 10px">
            <b class="hc" style="font-size: 24px">Sinal perdido com a Base.</b>
            <span style="font-size: 17px; color: #D9CDB8">A ficha continua no seu aparelho. Tentando de novo em <span class="mono">5 s</span>.</span>
            <button class="btn btn-s btn-sm on-carvao" style="align-self: flex-start">Tentar agora</button>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 12px" aria-label="Restrito">
        <div style="display: flex; align-items: center; gap: 12px"><span class="mono c-ouro" style="font-size: 15px">E-06</span><h2 class="hc" style="font-size: 24px">Restrito ao Comando</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div class="pn metal e-sangue" style="height: 240px; padding: 24px; display: flex; align-items: center; gap: 24px">
          <span class="tag" style="font-size: 18px; min-height: 40px; padding: 0 18px; letter-spacing: .28em">Comando</span>
          <div style="display: flex; flex-direction: column; gap: 10px; flex: 1">
            <b class="hc" style="font-size: 22px">Área do Mestre. Identifique-se.</b>
            <div style="display: flex; gap: 8px"><input class="inp" type="password" value="••••••••" aria-label="Senha do Comando" style="max-width: 260px"><button class="btn btn-p">Entrar</button></div>
            <span class="mut" style="font-size: 14px">Estatísticas de inimigos só chegam a quem entrou como Mestre.</span>
          </div>
        </div>
      </section>
    </div>
  </main>
</div>
</template>
