<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { aberta: null }; }
  renderVals() {
    const aberta = this.state.aberta ?? (this.props.gavetaAberta ?? false);
    return {
      gaveta: aberta,
      abrir: () => this.setState({ aberta: true }),
      fechar: () => this.setState({ aberta: false })
    };
  }
}

export default artboard(Component, {"gavetaAberta":false})
</script>

<template>
<div class="pa pg">
  <div class="atmo" style="background: radial-gradient(70% 45% at 70% 10%, rgba(127,214,255,.10), transparent 70%), radial-gradient(90% 50% at 50% 106%, rgba(226,88,34,.14), transparent 62%), #0E0C0B"></div>

  

  <main class="wrap z" style="padding-top: 20px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 18px">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px">
      <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><a href="/recrutamento">RECRUTAMENTO</a><span>›</span><a href="#">RAÇAS</a><span>›</span><b>MAYKR</b></nav>
      <span class="tag ice">Vindo da Jornada · passo 1</span>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
      <aside style="flex: 0 1 236px; display: flex; flex-direction: column; gap: 18px" aria-label="Lista de raças">
        <span class="eb">Raças · 5</span>
        <ul style="display: flex; flex-direction: column; gap: 4px">
          <li><a href="#" style="display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 12px; color: var(--cinza)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2 20 6.5v11L12 22l-8-4.5v-11Z"/><path d="M8 12h8M12 8v8"/></svg><span style="font-weight: 700; font-size: 17px; letter-spacing: .1em; text-transform: uppercase">Humano</span></a></li>
          <li><a href="#" style="display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 12px; color: var(--cinza)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2v15M8 17h8M12 17v5M9.5 6 12 2l2.5 4"/></svg><span style="font-weight: 700; font-size: 17px; letter-spacing: .1em; text-transform: uppercase">Sentinela da Noite</span></a></li>
          <li><a href="#" aria-current="page" style="display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 12px; color: var(--osso); background: linear-gradient(90deg, rgba(127,214,255,.14), transparent); box-shadow: inset 2px 0 0 var(--urdak)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7FD6FF" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="5"/><path d="M12 3v19M8 22h8"/></svg><span style="font-weight: 700; font-size: 17px; letter-spacing: .1em; text-transform: uppercase">Maykr</span></a></li>
          <li><a href="#" style="display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 12px; color: var(--cinza)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 3c0 5 3 8 7 8s7-3 7-8"/><path d="M8 11v4l4 6 4-6v-4"/></svg><span style="font-weight: 700; font-size: 17px; letter-spacing: .1em; text-transform: uppercase">Demônio Insurgente</span></a></li>
          <li><a href="#" style="display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 12px; color: var(--cinza)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h16v16H4Z"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M12 15v5M4 12h5"/></svg><span style="font-weight: 700; font-size: 17px; letter-spacing: .1em; text-transform: uppercase">Ciborgue</span></a></li>
        </ul>
        <div class="hr"></div>
        <span class="eb">Roda de seleção</span>
        <div style="position: relative; width: 200px; height: 200px; margin: 0 auto" role="group" aria-label="Roda de seleção de raças">
          <div style="position: absolute; inset: 6px; border-radius: 50%; border: 1px dashed var(--linha2)"></div>
          <div style="position: absolute; inset: 38px; border-radius: 50%; border: 1px solid var(--linha); background: radial-gradient(circle, rgba(127,214,255,.14), transparent 70%); display: grid; place-items: center; text-align: center">
            <span><span class="mono mut" style="font-size: 14px; display: block">3 / 5</span><b class="hc c-urdak" style="font-size: 22px">Maykr</b></span>
          </div>
          <button class="ib" style="position: absolute; left: 78px; top: 2px; background: #0E0C0B" aria-label="Humano"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2 20 6.5v11L12 22l-8-4.5v-11Z"/><path d="M8 12h8M12 8v8"/></svg></button>
          <button class="ib" style="position: absolute; left: 150px; top: 55px; background: #0E0C0B" aria-label="Sentinela da Noite"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2v15M8 17h8M12 17v5M9.5 6 12 2l2.5 4"/></svg></button>
          <button class="ib" style="position: absolute; left: 123px; top: 139px; background: #0E0C0B; border-color: var(--urdak); box-shadow: 0 0 16px rgba(127,214,255,.45)" aria-label="Maykr, selecionado" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="#7FD6FF" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="5"/><path d="M12 3v19M8 22h8"/></svg></button>
          <button class="ib" style="position: absolute; left: 33px; top: 139px; background: #0E0C0B" aria-label="Demônio Insurgente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 3c0 5 3 8 7 8s7-3 7-8"/><path d="M8 11v4l4 6 4-6v-4"/></svg></button>
          <button class="ib" style="position: absolute; left: 6px; top: 55px; background: #0E0C0B" aria-label="Ciborgue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h16v16H4Z"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M12 15v5M4 12h5"/></svg></button>
        </div>
        <p class="mut" style="font-size: 15px; text-align: center">Segure Q para girar a roda</p>
      </aside>

      <div style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
        <section class="pn e-urdak" style="--cut: 24px; min-height: 500px; display: flex; flex-direction: column; justify-content: flex-end" aria-label="Apresentação">
          <img class="img" src="/img/maykr.jpg" alt="Três Maykrs de armadura dourada e branca diante das torres de Urdak" style="position: absolute; inset: 0; object-position: 55% 25%">
          <div class="fade-l"></div>
          <div class="scan" style="opacity: .35"></div>
          <div style="position: relative; padding: 36px 40px; display: flex; flex-direction: column; gap: 14px; max-width: 560px">
            <span class="eb c-urdak">Urdak · Anjos de tecnologia dourada</span>
            <h1 class="dsp" style="font-size: 120px; line-height: .86">Maykr</h1>
            <p class="lore" style="font-size: 18px; color: #E6DAC6">Entidades biomecânicas que governaram dimensões ouvindo um só pensamento: o coro de Urdak. Um Maykr jogador é um desgarrado. Ainda ouve o coro, mas escolheu o próprio caminho.</p>
          </div>
          <div style="position: absolute; right: 20px; bottom: 20px; display: flex; gap: 8px">
            <button class="ib" style="background: rgba(10,9,8,.8)" aria-label="Raça anterior: Sentinela da Noite"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
            <button class="ib" style="background: rgba(10,9,8,.8)" aria-label="Próxima raça: Demônio Insurgente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
          </div>
        </section>

        <div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch">
          <section class="pn metal" style="flex: 2 1 520px; padding: 26px; display: flex; flex-direction: column; gap: 18px" aria-label="Resumo de jogo">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap">
              <h2 class="hc" style="font-size: 24px">Resumo de jogo</h2>
              <span class="mono mut" style="font-size: 14px">GUIA DO COMBATENTE · CAP. 3</span>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px">
              <span class="chip urdak">INT +2</span><span class="chip urdak">CAR +1</span><span class="chip neg">FOR −1</span>
              <span class="chip">DESL. 7,5 M · LEVITA</span><span class="chip">VOO 9 M NO 5º</span>
              <span class="chip">Tecnologia</span><span class="chip">Intuição</span>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 20px">
              <div style="flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px">
                <span class="eb c-praetor">Forças</span>
                <p style="font-size: 17px"><b><span class="term">Levitação Constante</span>.</b> Ignora terreno difícil e não sofre dano de queda.</p>
                <p style="font-size: 17px"><b><span class="term">Sintonia Espectral</span>.</b> Onda de luz em cone: fere ou cura 2d6.</p>
                <p style="font-size: 17px"><b>Mente Colmeia.</b> Resiste a dano psíquico e a encantamentos.</p>
              </div>
              <div style="width: 1px; background: var(--linha)"></div>
              <div style="flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px">
                <span class="eb c-alerta">Fraquezas</span>
                <p style="font-size: 17px"><b>Estrutura Etérea.</b> Desvantagem em Força; sem armadura pesada.</p>
                <p style="font-size: 17px"><b>Marcado pela Luz.</b> Brilha sempre; demônios a 18 m sabem onde você está.</p>
                <p style="font-size: 17px"><b>Herança Maldita.</b> Sentinelas e Insurgentes desconfiam de você.</p>
              </div>
            </div>
            <div class="hr"></div>
            <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
              <a class="btn btn-p btn-lg" href="/recrutamento/jornada">Escolher esta raça</a>
              <button class="btn btn-s on-carvao" @click="abrir">Ver dossiê completo</button>
              <button class="btn btn-g">Comparar</button>
            </div>
          </section>

          <aside style="flex: 1 1 280px; display: flex; flex-direction: column; gap: 16px">
            <div class="pn" style="display: flex; flex-direction: column; min-height: 220px; justify-content: flex-end">
              <img class="img" src="/img/urdak.jpg" alt="Urdak" style="position: absolute; inset: 0">
              <div class="fade-b"></div>
              <div style="position: relative; padding: 18px; display: flex; flex-direction: column; gap: 4px">
                <span class="eb">Origem automática</span>
                <h3 class="hc" style="font-size: 26px">Urdak</h3>
                <p class="lore" style="font-size: 15px; font-style: italic">Por que você se desgarrou do coro?</p>
              </div>
            </div>
            <div class="pn poco" style="padding: 18px; display: flex; flex-direction: column; gap: 10px">
              <span class="eb">Combina com</span>
              <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="chip">Condutor Argent</span><span class="chip">Guitarrador Metalist</span><span class="chip">Engenheiro Operacional</span><span class="chip">Médico de Campo</span></div>
              <div class="hr"></div>
              <span class="eb">Comparar lado a lado</span>
              <div style="display: flex; gap: 6px; flex-wrap: wrap"><button class="btn btn-s btn-sm">× Humano</button><button class="btn btn-s btn-sm">× Sentinela</button></div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  </main>

  <template v-if="gaveta">
    <div style="position: absolute; inset: 68px 0 0 0; z-index: 20; background: rgba(5,4,4,.62)"></div>
    <aside role="dialog" aria-label="Dossiê completo: Maykr" style="position: absolute; top: 68px; right: 0; bottom: 0; z-index: 21; width: 40%; min-width: 360px; background: #0B0A09; border-left: 1px solid var(--sangue); box-shadow: -24px 0 48px rgba(0,0,0,.6); padding: 28px 32px; display: flex; flex-direction: column; gap: 18px; overflow: auto">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px">
        <span class="eb c-urdak">Dossiê completo</span>
        <button class="ib" @click="fechar" aria-label="Fechar (Esc)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </div>
      <h2 class="dsp" style="font-size: 56px">Maykr</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 8px"><span class="chip">Celestial (humanoide)</span><span class="chip">Médio · 1,80 a 2,20 m</span><span class="chip">Comum e Urdakiano</span></div>
      <p class="lore" style="font-size: 17px">Os Maykrs são entidades biomecânicas de Urdak que governam dimensões com tecnologia dourada e um pensamento coletivo, o coro de Urdak. Por eras colheram a energia Argent das almas do Inferno, convencidos de que eram os escolhidos para decidir o destino de todos os mundos.</p>
      <p class="lore" style="font-size: 17px">Um Maykr desgarrado flutua a um palmo do chão, emite uma luz suave e sente nos ossos de metal a arrogância da sua espécie e o preço que ela cobrou.</p>
      <div class="orn"><i></i></div>
      <span class="eb c-praetor">Todos os traços</span>
      <p style="font-size: 16px"><b>Levitação Constante.</b> Flutua a até 1,5 m do chão: ignora terreno difícil, não aciona placas de pressão e desce devagar, sem dano de queda. No 5º nível ganha voo de 9 m, que não funciona com armadura média ou pesada.</p>
      <p style="font-size: 16px"><b>Mente Colmeia de Urdak.</b> Vantagem para não ficar enfeitiçado e resistência a dano psíquico.</p>
      <p style="font-size: 16px"><b>Sintonia Espectral.</b> Com uma ação, cone de 4,5 m de luz dourada. Ferir: teste de Constituição (CD 8 + proficiência + Carisma), 2d6 de dano Argent. Curar: aliados no cone recuperam 2d6 PV. Uma vez por descanso curto.</p>
      <p style="font-size: 16px"><b>Tecnologia Dourada.</b> Proficiência em Tecnologia e Intuição; sintoniza o Unmaykr sem as Chaves Empíreas.</p>
      <span class="eb c-alerta">Como se joga</span>
      <p style="font-size: 16px">Fique atrás da linha de frente, cure em cone quando o grupo estiver cercado e lembre que você nunca se esconde: escolha onde vai ser visto.</p>
    </aside>
  </template>
</div>
</template>
