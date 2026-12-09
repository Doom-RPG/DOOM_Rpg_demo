<template>
<div class="pa m">
  <div class="atmo" style="background: radial-gradient(90% 30% at 100% 0, rgba(139,15,12,.25), transparent 70%), #0E0C0B"></div>
  <header class="mtop">
    <span class="tag" style="letter-spacing: .2em">Comando</span>
    <span class="eb" style="flex: 1; color: var(--osso)">Sessão 12</span>
    <span class="mono" style="font-size: 15px">01:14:22</span>
    <button class="ib" aria-label="Menu do Comando"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
  </header>
  <div class="z" style="display: flex; justify-content: space-between; align-items: center; padding: 8px 16px; border-bottom: 1px solid var(--linha); flex: none">
    <button class="sw on" aria-pressed="true" style="font-size: 14px"><i></i>Ao vivo</button>
    <span class="mono mut" style="font-size: 14px">SEM ÁUDIO · SÓ NOTAS</span>
  </div>

  <main class="z" style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 14px">
    <h1 class="hc" style="font-size: 28px">Nota de cena · <span class="mono">21:14</span></h1>
    <div class="fld"><label for="m-local">Local</label><input id="m-local" class="inp" value="Pátio da refinaria, chuva de brasas"></div>
    <div class="fld"><span class="lbl">Quem</span>
      <div style="display: flex; flex-wrap: wrap; gap: 6px">
        <button class="chip ouro" aria-pressed="true" style="min-height: 44px; padding: 0 14px">✓ Kael</button>
        <button class="chip ouro" aria-pressed="true" style="min-height: 44px; padding: 0 14px">✓ Rhea</button>
        <button class="chip ouro" aria-pressed="true" style="min-height: 44px; padding: 0 14px">✓ Ilya</button>
        <button class="chip" style="min-height: 44px; padding: 0 14px">+ NPC</button>
      </div>
    </div>
    <div class="fld"><label for="m-oque">O que aconteceu</label><textarea id="m-oque" class="inp" rows="3">Kael segurou o Cavaleiro Infernal enquanto Rhea fechava a válvula.</textarea></div>
    <div class="fld"><label for="m-momento">Momento marcante</label><input id="m-momento" class="inp" value="Execução de Kael no alto da torre"></div>
    <div class="fld"><label for="m-fala">Fala · Rhea</label><input id="m-fala" class="inp" value="“Ninguém fica para trás.”"></div>
    <div class="fld"><label for="m-clima">Clima</label><input id="m-clima" class="inp" placeholder="ex.: desespero que vira fúria"></div>
    <span class="c-alerta" style="font-size: 14px; margin-top: -6px">Vazio: vira [LACUNA] no capítulo.</span>
    <div style="display: grid; grid-template-columns: auto 1fr; gap: 10px; align-items: center">
      <button class="ib" aria-label="Anexar imagem" style="width: 52px; height: 52px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 5h18v14H3Z"/><path d="m3 16 5-5 4 4 3-3 6 6"/></svg></button>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; background: #0C0A09; border: 1px solid var(--linha2)" role="radiogroup" aria-label="Visibilidade">
        <button role="radio" aria-checked="true" style="min-height: 44px; border: 0; background: #1E3415; color: #9BE57A; font-weight: 700; letter-spacing: .12em; text-transform: uppercase">Público</button>
        <button role="radio" aria-checked="false" style="min-height: 44px; border: 0; background: transparent; color: var(--cinza); font-weight: 700; letter-spacing: .12em; text-transform: uppercase">Secreto</button>
      </div>
    </div>

    <div class="hr" style="margin-top: 6px"></div>
    <span class="eb">Últimos registros</span>
    <div style="display: flex; flex-direction: column; gap: 6px">
      <div style="display: grid; grid-template-columns: 48px 1fr auto; gap: 8px; font-size: 15px; align-items: center"><span class="mono c-ouro" style="font-size: 14px">21:12</span><span>Execução Gloriosa · Kael</span><span class="tag ok" style="min-height: 22px">Púb.</span></div>
      <div style="display: grid; grid-template-columns: 48px 1fr auto; gap: 8px; font-size: 15px; align-items: center"><span class="mono c-ouro" style="font-size: 14px">21:09</span><span>Algo observa da torre</span><span class="tag" style="min-height: 22px">Secreto</span></div>
      <div style="display: grid; grid-template-columns: 48px 1fr auto; gap: 8px; font-size: 15px; align-items: center"><span class="mono c-ouro" style="font-size: 14px">21:02</span><span>Chegada à refinaria</span><span class="tag ok" style="min-height: 22px">Púb.</span></div>
    </div>
    <span style="flex: 1"></span>
  </main>

  <div class="z" style="flex: none; padding: 12px 16px 16px; background: #110F0E; border-top: 1px solid var(--sangue); display: flex; gap: 10px">
    <button class="btn btn-s" style="padding: 0 14px">Pacote</button>
    <button class="btn btn-p" style="flex: 1">Registrar nota</button>
  </div>
</div>
</template>
