<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  renderVals() {
    return { aoVivo: this.props.aoVivo ?? true };
  }
}

export default artboard(Component, {"aoVivo":true})
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>
  <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>

  

  <main class="wrap z" style="padding-top: 26px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 26px">
    <div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 12px">
      <p class="lore" style="font-size: 20px; font-style: italic; color: var(--osso)">O Inferno não espera. Registre seu combatente.</p>
      <p class="mono mut" style="font-size: 14px">TERMINAL UAC-ARG/01 · SINAL ESTÁVEL · 11.11.2026</p>
    </div>

    <section style="display: flex; flex-wrap: wrap; gap: 20px" aria-label="Campanha em curso">
      <div class="pn e-sangue" style="--cut: 22px; flex: 3 1 640px; min-height: 430px; display: flex; flex-direction: column; justify-content: flex-end">
        <img class="img" src="/img/inferno.jpg" alt="Fornalhas do Inferno sob céu de brasa" style="position: absolute; inset: 0; z-index: 0">
        <div class="fade-l" style="z-index: 0"></div>
        <div class="scan" style="z-index: 0; opacity: .5"></div>
        <div style="position: relative; padding: 36px 40px; display: flex; flex-direction: column; gap: 16px; max-width: 640px">
          <div style="display: flex; gap: 10px; align-items: center"><span class="tag">Campanha em curso</span><span class="eb" style="color: var(--osso)">Ato II · Capítulo 5</span></div>
          <h1 class="dsp" style="font-size: 76px">A Fornalha<br>de Kadingir</h1>
          <p class="lore" style="font-size: 18px; max-width: 520px; color: #D9CDB8">O portal se abriu sobre a refinaria. Do outro lado, o calor tem voz.</p>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 24px; margin-top: 6px">
            <div><div class="eb">Nível do grupo</div><div class="mono" style="font-size: 30px; font-weight: 700">03</div></div>
            <div style="width: 1px; height: 44px; background: var(--linha2)"></div>
            <div><div class="eb">Próxima sessão</div><div class="mono" style="font-size: 18px; font-weight: 700">SÁB 14/11 · 19:30</div></div>
            <a class="btn btn-s" href="/cronica" style="margin-left: 8px">Ver Crônica<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a>
          </div>
        </div>
      </div>

      <aside class="pn metal" style="flex: 1 1 300px; padding: 24px; display: flex; flex-direction: column; gap: 16px" aria-label="Ordens do dia">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
          <h2 class="hc" style="font-size: 22px">Ordens do dia</h2>
          <span class="mono mut" style="font-size: 14px">MESTRE · ONTEM 22:10</span>
        </div>
        <div class="orn"><i></i></div>
        <div style="display: flex; flex-direction: column; gap: 4px">
          <div class="eb">Próxima sessão</div>
          <p style="font-size: 18px; font-weight: 600">Sessão 13 · sábado, 14 de novembro, 19:30</p>
        </div>
        <div class="hr"></div>
        <div style="display: flex; flex-direction: column; gap: 4px">
          <div class="eb">Desde a última</div>
          <p style="font-size: 17px">O grupo cruzou o portal de Kadingir. A honra de Rhea subiu para Respeitada.</p>
        </div>
        <div class="hr"></div>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <div class="eb">Liberado</div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px"><span class="chip ouro">Interlúdio · +2 níveis</span><span class="chip">Codex · Cavaleiro Infernal</span></div>
        </div>
        <div class="hr"></div>
        <p class="lore" style="font-size: 16px; font-style: italic; color: #D9CDB8">“Tragam a ficha atualizada. Quem chegar sem munição, volta para o Rancho.”</p>
      </aside>
    </section>

    <section style="display: flex; flex-wrap: wrap; gap: 18px" aria-label="Portas do site">
      <a class="heat" href="/recrutamento" style="flex: 2 1 440px; display: block">
        <div class="pn e-brasa mira m-brasa" style="--cut: 20px; --mi: 14px; height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <img class="img" src="/img/humanos.jpg" alt="Combatentes humanos da UAC" style="position: absolute; inset: 0; object-position: 50% 30%">
          <div class="fade-b"></div>
          <div style="position: relative; padding: 26px 28px; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px">
            <div style="display: flex; flex-direction: column; gap: 6px">
              <span class="mono c-brasa" style="font-size: 14px">P-01</span>
              <h3 class="dsp" style="font-size: 44px">Recrutamento</h3>
              <p style="font-size: 18px; color: #E2D6C2">Forje um novo combatente.</p>
            </div>
            <span class="btn btn-p">Entrar<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></span>
          </div>
        </div>
      </a>
      <a class="heat" href="/livro" style="flex: 1 1 210px; display: block">
        <div class="pn" style="height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <img class="img" src="/img/argent-dnur.jpg" alt="Fortaleza de Argent D'Nur sob tempestade" style="position: absolute; inset: 0; object-position: 30% 50%">
          <div class="fade-b"></div>
          <template v-if="aoVivo"><span class="live" style="position: absolute; top: 18px; left: 18px; padding: 6px 10px; background: rgba(10,9,8,.85)">Ao vivo</span></template>
          <div style="position: relative; padding: 22px; display: flex; flex-direction: column; gap: 6px">
            <span class="mono mut" style="font-size: 14px">P-02</span>
            <h3 class="hc" style="font-size: 32px">Livro</h3>
            <p style="font-size: 17px; color: #E2D6C2">A guerra, contada.</p>
          </div>
        </div>
      </a>
      <a class="heat" href="/codex" style="flex: 1 1 210px; display: block">
        <div class="pn" style="height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <img class="img" src="/img/demonios.jpg" alt="Demônios insurgentes" style="position: absolute; inset: 0; object-position: 50% 30%">
          <div class="fade-b"></div>
          <div style="position: relative; padding: 22px; display: flex; flex-direction: column; gap: 6px">
            <span class="mono mut" style="font-size: 14px">P-03</span>
            <h3 class="hc" style="font-size: 32px">Codex</h3>
            <p style="font-size: 17px; color: #E2D6C2">Conheça o que você vai matar.</p>
          </div>
        </div>
      </a>
      <a class="heat" href="/cronica" style="flex: 1 1 210px; display: block">
        <div class="pn" style="height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <img class="img" src="/img/terra.jpg" alt="A Terra vista do espaço, marcada por focos de fogo" style="position: absolute; inset: 0; object-position: 70% 50%">
          <div class="fade-b"></div>
          <div style="position: relative; padding: 22px; display: flex; flex-direction: column; gap: 6px">
            <span class="mono mut" style="font-size: 14px">P-04</span>
            <h3 class="hc" style="font-size: 32px">Crônica</h3>
            <p style="font-size: 17px; color: #E2D6C2">Onde a guerra está agora.</p>
          </div>
        </div>
      </a>
      <a class="heat" href="#" style="flex: 1 1 210px; display: block">
        <div class="pn metal" style="height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
          <img src="/img/escopeta.png" alt="" aria-hidden="true" style="position: absolute; left: 50%; top: 42%; width: 92%; transform: translate(-50%,-50%) rotate(-8deg); opacity: .85">
          <div class="fade-b"></div>
          <div style="position: relative; padding: 22px; display: flex; flex-direction: column; gap: 6px">
            <span class="mono mut" style="font-size: 14px">P-05</span>
            <h3 class="hc" style="font-size: 32px">Arquivos</h3>
            <p style="font-size: 17px; color: #E2D6C2">Conhecimento é munição.</p>
          </div>
        </div>
      </a>
    </section>

    <section style="display: flex; flex-direction: column; gap: 14px" aria-label="Meus Combatentes">
      <div style="display: flex; align-items: center; gap: 16px">
        <h2 class="hc" style="font-size: 24px">Meus Combatentes</h2>
        <div class="orn" style="flex: 1"><i></i></div>
        <a class="btn btn-g btn-sm" href="/combatentes">Ver todos</a>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 16px">
        <a href="/combatentes" class="pn metal heat" style="flex: 1 1 380px; display: flex; gap: 18px; padding: 14px; align-items: center">
          <div class="mira m-ouro" style="--ml: 12px; width: 96px; height: 116px; flex: none; overflow: hidden"><img class="img" src="/img/humanos.jpg" alt="Retrato de Rhea Vance" style="object-position: 24% 52%; transform: scale(2.6); transform-origin: 22% 54%"></div>
          <div style="display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px"><h3 class="hc" style="font-size: 24px">Rhea Vance</h3><span class="tag ok">Aprovado</span></div>
            <p class="mut" style="font-size: 16px">Humana · Fuzileira UAC · Terra</p>
            <div style="display: flex; gap: 8px; flex-wrap: wrap"><span class="chip">NÍVEL 3</span><span class="chip ouro">Honra +2 · Respeitada</span></div>
          </div>
        </a>
        <a href="/recrutamento" class="pn metal heat" style="flex: 1 1 380px; display: flex; gap: 18px; padding: 14px; align-items: center">
          <div style="width: 96px; height: 116px; flex: none; display: grid; place-items: center; background: #0C0A09; border: 1px dashed var(--linha2)">
            <svg width="54" height="64" viewBox="0 0 54 64" aria-hidden="true"><path d="M8 4c2 10 8 14 19 14S44 14 46 4c3 9 1 18-6 22 6 3 10 9 10 18v16H4V44c0-9 4-15 10-18C7 22 5 13 8 4Z" fill="#2A2523"/></svg>
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px"><h3 class="hc mut" style="font-size: 24px">Sem nome</h3><span class="tag dim">Rascunho</span></div>
            <p class="mut" style="font-size: 16px">Demônio Insurgente · passo 3 de 9</p>
            <span style="font-weight: 700; font-size: 15px; letter-spacing: .14em; text-transform: uppercase">Continuar de onde parou ›</span>
          </div>
        </a>
        <a href="/recrutamento" class="drop heat" style="flex: 1 1 260px; min-height: 144px">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          <span style="font-weight: 700; font-size: 16px; letter-spacing: .16em; text-transform: uppercase">Novo combatente</span>
        </a>
      </div>
    </section>

    <footer class="mono mut" style="font-size: 14px; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 6px">
      <span>PROTOCOLO ARGENT · PORTAL 1.0</span>
      <span>PROJETO DE FÃ · SEM FINS COMERCIAIS</span>
    </footer>
  </main>
</div>
</template>
