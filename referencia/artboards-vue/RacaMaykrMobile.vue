<template>
<div class="pa m">
  <div class="atmo" style="background: radial-gradient(90% 30% at 70% 8%, rgba(127,214,255,.12), transparent 70%), #0E0C0B"></div>
  <header class="mtop">
    <a class="ib" href="/recrutamento" aria-label="Voltar ao Recrutamento"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>
    <span class="eb" style="flex: 1; color: var(--osso)">Raças › <b class="c-urdak">Maykr</b></span>
    <span class="mono mut" style="font-size: 14px; padding-right: 6px">3 / 5</span>
  </header>

  <div class="z" style="display: flex; gap: 6px; padding: 12px 16px; overflow: hidden; border-bottom: 1px solid var(--linha)" role="tablist" aria-label="Raças">
    <button class="chip" role="tab" style="min-height: 40px">Humano</button>
    <button class="chip" role="tab" style="min-height: 40px">Sentinela</button>
    <button class="chip urdak" role="tab" aria-selected="true" style="min-height: 40px; background: rgba(127,214,255,.14)">Maykr</button>
    <button class="chip" role="tab" style="min-height: 40px">Demônio</button>
    <button class="chip" role="tab" style="min-height: 40px">Ciborgue</button>
  </div>

  <main class="z" style="flex: 1; display: flex; flex-direction: column; gap: 18px; padding-bottom: 18px">
    <section style="position: relative; height: 380px; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden" aria-label="Apresentação">
      <img class="img" src="/img/maykr.jpg" alt="Três Maykrs de armadura dourada" style="position: absolute; inset: 0; object-position: 50% 20%">
      <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,0) 30%, #0E0C0B 92%)"></div>
      <div style="position: relative; padding: 0 16px 6px; display: flex; flex-direction: column; gap: 6px">
        <span class="eb c-urdak">Urdak · Anjos de tecnologia dourada</span>
        <h1 class="dsp" style="font-size: 76px; line-height: .86">Maykr</h1>
      </div>
    </section>

    <div style="padding: 0 16px; display: flex; flex-direction: column; gap: 18px">
      <p class="lore" style="font-size: 17px">Entidades biomecânicas que ouviam um só pensamento: o coro de Urdak. Um Maykr jogador é um desgarrado que escolheu o próprio caminho.</p>

      <section class="pn metal" style="padding: 18px; display: flex; flex-direction: column; gap: 14px" aria-label="Resumo de jogo">
        <h2 class="hc" style="font-size: 20px">Resumo de jogo</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="chip urdak">INT +2</span><span class="chip urdak">CAR +1</span><span class="chip neg">FOR −1</span><span class="chip">7,5 M · LEVITA</span><span class="chip">VOO NO 5º</span><span class="chip">Tecnologia</span><span class="chip">Intuição</span></div>
        <div class="hr"></div>
        <span class="eb c-praetor">Forças</span>
        <p style="font-size: 16px"><b>Levitação Constante.</b> Ignora terreno difícil e dano de queda.</p>
        <p style="font-size: 16px"><b>Sintonia Espectral.</b> Cone de luz: fere ou cura 2d6.</p>
        <p style="font-size: 16px"><b>Mente Colmeia.</b> Resiste a dano psíquico.</p>
        <div class="hr"></div>
        <span class="eb c-alerta">Fraquezas</span>
        <p style="font-size: 16px"><b>Estrutura Etérea.</b> Desvantagem em Força.</p>
        <p style="font-size: 16px"><b>Marcado pela Luz.</b> Demônios a 18 m sentem você.</p>
        <p style="font-size: 16px"><b>Herança Maldita.</b> Sentinelas desconfiam.</p>
      </section>

      <button class="btn btn-s btn-w">Ver dossiê completo</button>

      <div class="pn" style="min-height: 170px; display: flex; flex-direction: column; justify-content: flex-end">
        <img class="img" src="/img/urdak.jpg" alt="Urdak" style="position: absolute; inset: 0">
        <div class="fade-b"></div>
        <div style="position: relative; padding: 14px"><span class="eb">Origem automática</span><h3 class="hc" style="font-size: 24px">Urdak</h3></div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 8px">
        <span class="eb">Combina com</span>
        <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="chip">Condutor Argent</span><span class="chip">Guitarrador Metalist</span><span class="chip">Engenheiro Operacional</span><span class="chip">Médico de Campo</span></div>
      </div>
      <button class="btn btn-g" style="align-self: flex-start; padding: 0">Comparar com outra raça ›</button>
    </div>
    <span style="flex: 1"></span>
  </main>

  <div class="z" style="flex: none; padding: 12px 16px 14px; background: #110F0E; border-top: 1px solid var(--linha); display: flex; gap: 10px">
    <button class="ib" aria-label="Raça anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
    <a class="btn btn-p" href="/recrutamento/jornada" style="flex: 1">Escolher esta raça</a>
    <button class="ib" aria-label="Próxima raça"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
  </div>
  
</div>
</template>
