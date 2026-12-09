<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  renderVals() { return { aoVivo: this.props.aoVivo ?? true }; }
}

export default artboard(Component, {"aoVivo":true})
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>
  <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>

  

  <template v-if="aoVivo">
    <div class="z" style="background: linear-gradient(90deg, #2A0A08, #160E0C 60%); border-bottom: 1px solid var(--uac)">
      <div class="wrap" style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; min-height: 64px; padding-top: 10px; padding-bottom: 10px">
        <span class="live">Ao vivo · Transmissão ativa</span>
        <span class="mono" style="font-size: 15px; flex: 1; min-width: 300px"><span class="mut">21:14</span> Kael derrubou um Cavaleiro Infernal <span class="mut">· 21:20</span> A honra de Rhea subiu: Respeitada</span>
        <span class="mut" style="font-size: 15px">Atraso de uma cena</span>
        <a class="btn btn-s btn-sm" href="/livro/ato-2/capitulo-5">Acompanhar</a>
      </div>
    </div>
  </template>

  <main class="wrap z" style="padding-top: 24px; padding-bottom: 44px; display: flex; flex-wrap: wrap; gap: 28px; align-items: flex-start">
    <section style="flex: 1 1 320px; max-width: 380px; display: flex; flex-direction: column; gap: 16px" aria-label="O Livro da campanha">
      <div class="mira m-ouro" style="--ml: 24px; aspect-ratio: 3 / 4; overflow: hidden; background: #0C0A09">
        <img class="img" src="/img/argent-dnur.jpg" alt="Capa: fortaleza de Argent D'Nur" style="object-position: 35% 50%">
        <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,.55), rgba(14,12,11,.1) 30%, rgba(14,12,11,.95) 85%)"></div>
        <div style="position: absolute; left: 24px; right: 24px; top: 26px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center">
          <span class="eb" style="color: var(--ouro)">DOOM: O Jogo de RPG</span>
          <div class="orn" style="width: 100%"><i></i></div>
        </div>
        <div style="position: absolute; left: 24px; right: 24px; bottom: 26px; text-align: center; display: flex; flex-direction: column; gap: 8px">
          <h1 class="dsp" style="font-size: 50px">O Livro da Campanha</h1>
          <p class="lore" style="font-size: 16px; font-style: italic">A guerra, contada por quem sobreviveu a ela.</p>
        </div>
      </div>
      <a class="btn btn-p btn-lg btn-w" href="/livro/ato-2/capitulo-5">Continue de onde parou</a>
      <div style="display: flex; justify-content: space-between; gap: 10px"><span class="mut" style="font-size: 15px">Cap. 5 · 34% lido</span><span class="mono mut" style="font-size: 14px">ATUALIZADO 08/11</span></div>
      <div class="trk honra"><b style="width: 34%"></b></div>
    </section>

    <section style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 26px" aria-label="Estante por atos">
      <div style="display: flex; flex-direction: column; gap: 14px">
        <div style="display: flex; align-items: center; gap: 14px"><h2 class="hc" style="font-size: 24px">Ato I · Ecos de Phobos</h2><span class="tag dim">3 capítulos · lido</span><div class="orn" style="flex: 1"><i></i></div></div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(190px, 100%), 1fr)); gap: 14px">
          <a href="#" class="pn metal heat" style="height: 200px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between">
            <span class="mono c-ouro" style="font-size: 34px; font-weight: 700">01</span>
            <span><b class="hc" style="font-size: 20px; display: block">O Silo Calado</b><span class="mono mut" style="font-size: 14px">18 MIN · LIDO</span></span>
          </a>
          <a href="#" class="pn metal heat" style="height: 200px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between">
            <span class="mono c-ouro" style="font-size: 34px; font-weight: 700">02</span>
            <span><b class="hc" style="font-size: 20px; display: block">Os Que Ficaram</b><span class="mono mut" style="font-size: 14px">22 MIN · LIDO</span></span>
          </a>
          <a href="#" class="pn metal heat" style="height: 200px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between">
            <span class="mono c-ouro" style="font-size: 34px; font-weight: 700">03</span>
            <span><b class="hc" style="font-size: 20px; display: block">Rumo à Lua</b><span class="mono mut" style="font-size: 14px">25 MIN · LIDO</span></span>
          </a>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 14px">
        <div style="display: flex; align-items: center; gap: 14px"><h2 class="hc" style="font-size: 24px">Ato II · A Fornalha</h2><span class="tag">Capítulo 5 em escrita</span><div class="orn" style="flex: 1"><i></i></div></div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(190px, 100%), 1fr)); gap: 14px">
          <a href="#" class="pn metal heat" style="height: 200px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between">
            <span style="display: flex; justify-content: space-between"><span class="mono c-ouro" style="font-size: 34px; font-weight: 700">04</span><span class="chip" style="min-height: 26px">GRUPO</span></span>
            <span><b class="hc" style="font-size: 20px; display: block">Licença na Base Tycho</b><span class="mono mut" style="font-size: 14px">20 MIN · LIDO</span></span>
          </a>
          <a href="/livro/ato-2/capitulo-5" class="pn heat e-brasa" style="height: 200px; display: flex; flex-direction: column; justify-content: flex-end">
            <img class="img" src="/img/inferno.jpg" alt="" style="position: absolute; inset: 0">
            <div class="fade-b"></div>
            <span class="live" style="position: absolute; top: 14px; left: 14px; padding: 4px 8px; background: rgba(10,9,8,.85)">Ao vivo</span>
            <span style="position: relative; padding: 16px"><span class="mono" style="font-size: 14px">05 · PARTE 1 PUBLICADA</span><b class="hc" style="font-size: 20px; display: block">A Fornalha de Kadingir</b><span class="mono" style="font-size: 14px">34% LIDO</span></span>
          </a>
          <div class="pn static" style="height: 200px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px"><span class="mono mut" style="position: relative; font-size: 28px">06</span><b class="hc c-alerta" style="position: relative; font-size: 20px">Selado</b></div>
          <div class="pn static" style="height: 200px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px"><span class="mono mut" style="position: relative; font-size: 28px">07</span><b class="hc c-alerta" style="position: relative; font-size: 20px">Selado</b></div>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 14px">
        <div style="display: flex; align-items: center; gap: 14px"><h2 class="hc mut" style="font-size: 24px">Ato III</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div class="pn static" style="height: 96px; display: flex; align-items: center; justify-content: center; gap: 14px">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" stroke-width="2" aria-hidden="true" style="position: relative"><path d="M6 11h12v10H6Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
          <b class="hc glitch c-alerta" style="position: relative; font-size: 26px">Selado</b>
          <span class="mut" style="position: relative; font-size: 16px">A guerra continua.</span>
        </div>
      </div>
    </section>
  </main>
</div>
</template>
