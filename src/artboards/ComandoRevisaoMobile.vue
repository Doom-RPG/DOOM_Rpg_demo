<template>
<div class="pa m">
  <div class="atmo" style="background: radial-gradient(90% 30% at 100% 0, rgba(139,15,12,.25), transparent 70%), #0E0C0B"></div>
  <header class="mtop">
    <a class="ib" href="/comando/notas" aria-label="Voltar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>
    <span class="tag" style="letter-spacing: .2em">Comando</span>
    <span class="eb" style="flex: 1; color: var(--osso)">Revisão</span>
  </header>

  <main class="z" style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 14px">
    <h1 class="hc" style="font-size: 30px">Cap. 5 · parte 2</h1>
    <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="mk mk-fato" style="font-size: 14px">2 FATOS</span><span class="mk mk-fala" style="font-size: 14px">1 FALA</span><span class="mk mk-fato" style="font-size: 14px; border-color: rgba(111,207,74,.6); color: #9BE57A; background: rgba(111,207,74,.1)">LACUNA PREENCHIDA</span></div>
    <div class="pn metal" style="padding: 16px">
      <div class="lore" style="font-size: 17px; line-height: 1.8; display: flex; flex-direction: column; gap: 14px">
        <p>Os três atravessaram o pátio da refinaria sob chuva de brasas. <span class="mk mk-fato">[FATO: Execução de Kael, 21:14]</span> O Cavaleiro caiu de joelhos no alto da torre.</p>
        <p>Rhea girava a válvula com as duas mãos. Quando a pressão cedeu, ela gritou <span class="mk mk-fala">[FALA: “Ninguém fica para trás.”, Rhea]</span>.</p>
        <p><span class="mk" style="border: 1px solid rgba(111,207,74,.6); color: #9BE57A; background: rgba(111,207,74,.1)">Saíram pelo duto de exaustão, um de cada vez.</span> Do outro lado do portal, o ar era mais pesado.</p>
      </div>
    </div>
    <span class="mut" style="font-size: 14px">As marcas somem ao publicar.</span>

    <div class="fld">
      <span class="lbl">Visibilidade</span>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; background: #0C0A09; border: 1px solid var(--linha2)" role="radiogroup" aria-label="Visibilidade">
        <button role="radio" aria-checked="true" style="min-height: 44px; border: 0; background: var(--uac); color: var(--osso); font-weight: 700; letter-spacing: .12em; text-transform: uppercase">Só o grupo</button>
        <button role="radio" aria-checked="false" style="min-height: 44px; border: 0; background: transparent; color: var(--cinza); font-weight: 700; letter-spacing: .12em; text-transform: uppercase">Público</button>
      </div>
    </div>
    <div style="display: flex; flex-direction: column; gap: 6px">
      <span class="eb">Imagem do capítulo</span>
      <div class="mira m-brasa" style="height: 120px; overflow: hidden"><img class="img" src="/img/inferno.jpg" alt="mapa_refinaria.jpg, selecionada"></div>
    </div>
    <div style="display: flex; flex-direction: column; gap: 6px">
      <span class="eb">Fora do texto</span>
      <span class="c-alerta" style="font-size: 15px">21:09 · nota secreta · nunca publicada</span>
    </div>
    <span style="flex: 1"></span>
  </main>

  <div class="z" style="flex: none; padding: 12px 16px 16px; background: #110F0E; border-top: 1px solid var(--sangue); display: flex; flex-direction: column; gap: 8px">
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px"><button class="btn btn-s btn-sm on-carvao">Copiar pacote</button><button class="btn btn-s btn-sm on-carvao">Editar</button></div>
    <button class="btn btn-p btn-w">Aprovar e publicar</button>
  </div>
</div>
</template>
