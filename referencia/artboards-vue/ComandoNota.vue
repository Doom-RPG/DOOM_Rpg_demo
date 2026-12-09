<template>
<div class="pa pg">
  <div class="atmo" style="background: radial-gradient(70% 40% at 100% 0, rgba(139,15,12,.22), transparent 70%), linear-gradient(rgba(232,220,200,.02) 1px, transparent 1px) 0 0/56px 56px, #0E0C0B"></div>

  

  <main class="wrap z" style="padding-top: 20px; padding-bottom: 44px; display: flex; flex-direction: column; gap: 18px">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px">
      <div style="display: flex; flex-direction: column; gap: 6px">
        <nav class="crumbs" aria-label="Caminho"><span>COMANDO</span><span>›</span><span>SESSÃO 12</span><span>›</span><b>NOTAS</b></nav>
        <h1 class="dsp" style="font-size: 52px">Sessão 12 · Escriba</h1>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center">
        <span class="mono" style="font-size: 18px"><span class="mut" style="font-size: 14px">EM JOGO </span>01:14:22</span>
        <button class="sw on" aria-pressed="true"><i></i>Transmissão ao vivo</button>
        <span class="chip"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 3l18 18"/><path d="M9 9v3a3 3 0 0 0 5 2M15 10V6a3 3 0 0 0-6 0"/><path d="M5 11a7 7 0 0 0 11 5.6M19 11a7 7 0 0 1-.6 2.8M12 19v3"/></svg>SEM GRAVAÇÃO DE ÁUDIO</span>
      </div>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
      <form class="pn metal e-sangue" style="--cut: 20px; flex: 999 1 620px; min-width: 0; padding: 26px; display: flex; flex-direction: column; gap: 18px" aria-label="Nota de cena">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px">
          <h2 class="hc" style="font-size: 30px">Nota de cena · <span class="mono">21:14</span></h2>
          <span class="mut" style="font-size: 15px">Campos vazios viram [LACUNA] no texto.</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 16px">
          <div class="fld"><label for="n-local">Local</label><input id="n-local" class="inp" value="Pátio da refinaria, chuva de brasas"></div>
          <div class="fld"><span class="lbl">Quem</span>
            <div style="display: flex; flex-wrap: wrap; gap: 6px">
              <button type="button" class="chip ouro" aria-pressed="true" style="min-height: 46px; padding: 0 14px">✓ Kael</button>
              <button type="button" class="chip ouro" aria-pressed="true" style="min-height: 46px; padding: 0 14px">✓ Rhea</button>
              <button type="button" class="chip ouro" aria-pressed="true" style="min-height: 46px; padding: 0 14px">✓ Ilya</button>
              <button type="button" class="chip" style="min-height: 46px; padding: 0 14px">+ NPC</button>
            </div>
          </div>
        </div>
        <div class="fld"><label for="n-oque">O que aconteceu</label><textarea id="n-oque" class="inp" rows="2">Kael segurou o Cavaleiro Infernal enquanto Rhea fechava a válvula.</textarea></div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 16px">
          <div class="fld"><label for="n-momento">Momento marcante</label><input id="n-momento" class="inp" value="Execução de Kael no alto da torre"></div>
          <div class="fld"><label for="n-clima">Clima</label><input id="n-clima" class="inp" value="Desespero que vira fúria"></div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 160px; gap: 12px; align-items: end">
          <div class="fld"><label for="n-fala">Fala</label><input id="n-fala" class="inp" value="“Ninguém fica para trás.”"></div>
          <div class="fld"><label for="n-autor">De quem</label><select id="n-autor" class="inp"><option>Rhea</option><option>Kael</option><option>Ilya</option></select></div>
        </div>
        <label style="display: flex; gap: 10px; align-items: center; font-size: 16px; min-height: 32px"><input type="checkbox" checked style="width: 20px; height: 20px; accent-color: #6FCF4A">A jogadora permitiu usar a fala como citação</label>
        <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch">
          <div class="fld" style="flex: 1 1 300px"><span class="lbl">Imagem</span>
            <div style="display: flex; gap: 12px; align-items: center; padding: 8px; background: #0C0A09; border: 1px solid var(--linha2)">
              <img src="/img/inferno.jpg" alt="Miniatura de mapa_refinaria.jpg" style="width: 84px; height: 56px; object-fit: cover">
              <span class="mono" style="font-size: 15px; flex: 1">mapa_refinaria.jpg</span>
              <button type="button" class="ib" aria-label="Trocar imagem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/></svg></button>
            </div>
          </div>
          <div class="fld" style="flex: 0 1 260px"><span class="lbl">Visibilidade</span>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; background: #0C0A09; border: 1px solid var(--linha2)" role="radiogroup" aria-label="Visibilidade da nota">
              <button type="button" role="radio" aria-checked="true" style="min-height: 46px; border: 0; background: #1E3415; color: #9BE57A; font-weight: 700; letter-spacing: .14em; text-transform: uppercase">Público</button>
              <button type="button" role="radio" aria-checked="false" style="min-height: 46px; border: 0; background: transparent; color: var(--cinza); font-weight: 700; letter-spacing: .14em; text-transform: uppercase">Secreto</button>
            </div>
          </div>
        </div>
        <div class="hr"></div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px">
          <button type="button" class="btn btn-p btn-lg">Registrar nota</button>
          <button type="button" class="btn btn-g">Limpar</button>
          <span style="flex: 1"></span>
          <span class="mut" style="font-size: 15px">Atalho: Ctrl + Enter</span>
        </div>
      </form>

      <aside class="pn metal" style="flex: 1 1 360px; max-width: 460px; padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Linha do tempo da sessão">
        <div style="display: flex; justify-content: space-between; align-items: center"><h2 class="hc" style="font-size: 22px">Linha do tempo</h2><span class="mono mut" style="font-size: 14px">6 NOTAS · 14 EVENTOS</span></div>
        <div class="orn"><i></i></div>
        <ol style="display: flex; flex-direction: column; gap: 2px">
          <li style="display: grid; grid-template-columns: 52px 1fr auto; gap: 10px; padding: 10px 8px; align-items: start"><span class="mono c-ouro" style="font-size: 14px">21:02</span><span style="font-size: 16px"><b>Nota</b> · Chegada à refinaria. Silêncio, cheiro de enxofre.</span><span class="tag ok" style="min-height: 22px; font-size: 14px">Púb.</span></li>
          <li style="display: grid; grid-template-columns: 52px 1fr auto; gap: 10px; padding: 10px 8px; align-items: start"><span class="mono c-ouro" style="font-size: 14px">21:06</span><span class="mut" style="font-size: 16px"><b style="color: var(--osso)">Evento</b> · Rhea: Percepção 16</span><span class="tag ok" style="min-height: 22px; font-size: 14px">Púb.</span></li>
          <li style="display: grid; grid-template-columns: 52px 1fr auto; gap: 10px; padding: 10px 8px; align-items: start; background: rgba(139,15,12,.12)"><span class="mono c-ouro" style="font-size: 14px">21:09</span><span style="font-size: 16px"><b>Nota</b> · Algo observa da torre norte.</span><span class="tag" style="min-height: 22px; font-size: 14px">Secreto</span></li>
          <li style="display: grid; grid-template-columns: 52px 1fr auto; gap: 10px; padding: 10px 8px; align-items: start"><span class="mono c-ouro" style="font-size: 14px">21:12</span><span class="mut" style="font-size: 16px"><b style="color: var(--osso)">Evento</b> · Execução Gloriosa · Kael</span><span class="tag ok" style="min-height: 22px; font-size: 14px">Púb.</span></li>
          <li style="display: grid; grid-template-columns: 52px 1fr auto; gap: 10px; padding: 10px 8px; align-items: start; border: 1px dashed var(--brasa)"><span class="mono c-brasa" style="font-size: 14px">21:14</span><span style="font-size: 16px"><b>Rascunho</b> · Kael segura o Cavaleiro…</span><span class="tag dim" style="min-height: 22px; font-size: 14px">Aberta</span></li>
        </ol>
        <div class="hr"></div>
        <div class="pn poco" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 8px">
          <span class="eb">Pacote da sessão 12</span>
          <pre class="mono" style="margin: 0; font-size: 14px; line-height: 1.55; white-space: pre-wrap; color: #D9CDB8">[INSTRUÇÃO] Escreva o capítulo 5, parte 2…
[CONTINUIDADE] capítulos 1–5.1
[CENAS] 6 · [EVENTOS] 14
[SEGREDOS] 1 (nunca usar)</pre>
        </div>
        <button class="btn btn-s on-carvao btn-w">Gerar pacote da sessão</button>
        <span class="mut" style="font-size: 14px">O pacote vai para o Projeto da campanha no Claude. Nada é publicado sem a sua aprovação.</span>
      </aside>
    </div>
  </main>
</div>
</template>
