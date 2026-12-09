<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { nome: 'Rhea Vance' }; }
  renderVals() {
    const nome = this.state.nome ?? '';
    const tem = nome.trim().length > 0;
    return {
      nome,
      temNome: tem,
      semNome: !tem,
      setNome: (e) => this.setState({ nome: e.target.value })
    };
  }
}

export default artboard(Component, {})
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>
  <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>

  

  <main class="wrap z" style="padding-top: 22px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 22px">
    <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><b>RECRUTAMENTO</b></nav>
    <div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
      <div style="display: flex; flex-direction: column; gap: 10px">
        <h1 class="dsp" style="font-size: 72px">Recrutamento</h1>
        <p class="lore" style="font-size: 20px; font-style: italic">O Inferno não espera. Escolha quem você vai ser.</p>
      </div>
      <p style="font-size: 17px; max-width: 420px; color: #D9CDB8">Explore raças, origens e classes à vontade. Nada fica gravado até você selar cada escolha na Jornada.</p>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
      <section style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 18px" aria-label="Exploração">
        <div style="display: flex; flex-wrap: wrap; gap: 18px">
          <a class="heat" href="/recrutamento/racas/maykr" style="flex: 1 1 220px; display: block">
            <div class="pn" style="--cut: 20px; height: 580px; display: flex; flex-direction: column; justify-content: flex-end">
              <img class="img" src="/img/sentinelas.jpg" alt="Sentinelas da Noite em formação" style="position: absolute; inset: 0; object-position: 50% 30%">
              <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,0) 25%, rgba(14,12,11,.97) 72%)"></div>
              <div style="position: relative; padding: 24px; display: flex; flex-direction: column; gap: 12px">
                <span class="mono mut" style="font-size: 14px">R-01 · 5 OPÇÕES</span>
                <h2 class="dsp" style="font-size: 52px">Raças</h2>
                <p style="font-size: 17px">Quem você é. A raça decide sua origem.</p>
                <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="chip">Humano</span><span class="chip ouro">Sentinela</span><span class="chip urdak">Maykr</span><span class="chip">Demônio</span><span class="chip">Ciborgue</span></div>
                <span style="font-weight: 700; font-size: 15px; letter-spacing: .16em; text-transform: uppercase; margin-top: 4px">Ver cada uma · comparar ›</span>
              </div>
            </div>
          </a>
          <a class="heat" href="#" style="flex: 1 1 220px; display: block">
            <div class="pn" style="--cut: 20px; height: 580px; display: flex; flex-direction: column; justify-content: flex-end">
              <img class="img" src="/img/urdak.jpg" alt="Torres de Urdak sobre um mar de luz turquesa" style="position: absolute; inset: 0; object-position: 40% 50%">
              <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,0) 25%, rgba(14,12,11,.97) 72%)"></div>
              <div style="position: relative; padding: 24px; display: flex; flex-direction: column; gap: 12px">
                <span class="mono mut" style="font-size: 14px">O-02 · 4 MUNDOS</span>
                <h2 class="dsp" style="font-size: 52px">Origens</h2>
                <p style="font-size: 17px">Onde tudo começou. Leitura de mundo, sem escolha.</p>
                <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="chip">Terra</span><span class="chip ouro">Argent D'Nur</span><span class="chip neg">Inferno</span><span class="chip urdak">Urdak</span></div>
                <span style="font-weight: 700; font-size: 15px; letter-spacing: .16em; text-transform: uppercase; margin-top: 4px">Conhecer os mundos ›</span>
              </div>
            </div>
          </a>
          <a class="heat" href="#" style="flex: 1 1 220px; display: block">
            <div class="pn metal" style="--cut: 20px; height: 580px; display: flex; flex-direction: column; justify-content: flex-end">
              <img src="/img/rifle-pesado.png" alt="" aria-hidden="true" style="position: absolute; left: 52%; top: 24%; width: 118%; transform: translate(-50%,-50%) rotate(-24deg)">
              <img src="/img/escopeta.png" alt="" aria-hidden="true" style="position: absolute; left: 46%; top: 44%; width: 104%; transform: translate(-50%,-50%) rotate(12deg)">
              <div class="fade-b" style="background: linear-gradient(180deg, rgba(14,12,11,0) 35%, rgba(14,12,11,.97) 72%)"></div>
              <div style="position: relative; padding: 24px; display: flex; flex-direction: column; gap: 12px">
                <span class="mono mut" style="font-size: 14px">C-03 · 12 CLASSES</span>
                <h2 class="dsp" style="font-size: 52px">Classes</h2>
                <p style="font-size: 17px">O que você faz na linha de frente.</p>
                <div style="display: flex; flex-wrap: wrap; gap: 6px"><span class="chip">Fuzileiro UAC</span><span class="chip">Berserker</span><span class="chip">+10</span></div>
                <span style="font-weight: 700; font-size: 15px; letter-spacing: .16em; text-transform: uppercase; margin-top: 4px">O que cada uma faz ›</span>
              </div>
            </div>
          </a>
        </div>
        <div class="pn poco" style="padding: 16px 22px; display: flex; flex-wrap: wrap; gap: 14px 28px; align-items: center">
          <span class="eb" style="color: var(--osso)">Como funciona</span>
          <span style="font-size: 16px"><b class="mono c-ouro">1</b> Explore e compare</span>
          <span style="font-size: 16px"><b class="mono c-ouro">2</b> Nomeie o combatente no Dossiê</span>
          <span style="font-size: 16px"><b class="mono c-ouro">3</b> Siga a Jornada: 9 passos, o HUD calcula tudo</span>
        </div>
      </section>

      <aside class="pn metal e-sangue" style="--cut: 20px; flex: 1 1 340px; max-width: 420px; padding: 22px; display: flex; flex-direction: column; gap: 18px" aria-label="Dossiê do combatente">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px">
          <h2 class="dsp" style="font-size: 34px">Dossiê</h2>
          <span class="mono mut" style="font-size: 14px">Nº 0007 · NÃO REGISTRADO</span>
        </div>
        <div class="orn"><i></i></div>
        <div class="fld">
          <span class="lbl">Retrato</span>
          <button class="drop mira" style="height: 300px; width: 100%; cursor: pointer; padding: 0" aria-label="Enviar foto do combatente">
            <svg width="120" height="150" viewBox="0 0 54 64" aria-hidden="true"><path d="M27 6c6 0 10 5 10 11s-4 12-10 12-10-6-10-12S21 6 27 6Zm-15 30c4-3 9-4 15-4s11 1 15 4c5 4 8 10 8 18v10H4V54c0-8 3-14 8-18Z" fill="#2A2523"/></svg>
            <span style="font-weight: 700; font-size: 16px; letter-spacing: .14em; text-transform: uppercase; color: var(--osso)">Arraste a foto</span>
            <span style="font-size: 15px">Registre seu rosto antes da batalha.</span>
          </button>
          <span class="mut" style="font-size: 14px">Opcional. Recorte quadrado; filtro “cor de HUD” disponível.</span>
        </div>
        <div class="fld">
          <label for="nome-combatente">Nome do combatente</label>
          <input id="nome-combatente" class="inp" :value="nome" @input="setNome" placeholder="Como o Inferno vai chamar você">
          <template v-if="semNome"><span class="c-alerta" style="font-size: 15px">Até os condenados têm nome.</span></template>
        </div>
        <div class="fld">
          <span class="lbl">Nível de entrada</span>
          <div style="display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 0 14px; background: #0C0A09; border: 1px solid var(--linha)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M6 11h12v10H6Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
            <span class="mono" style="font-size: 24px; font-weight: 700">03</span>
            <span class="mut" style="font-size: 15px">Definido pelo Mestre · nível do grupo</span>
          </div>
        </div>
        <template v-if="temNome">
          <a class="btn btn-p btn-lg btn-w" href="/recrutamento/jornada">Comece a sua Jornada</a>
        </template>
        <template v-if="semNome">
          <button class="btn btn-p btn-lg btn-w" disabled>Comece a sua Jornada</button>
        </template>
        <div class="hr"></div>
        <div style="display: flex; flex-direction: column; gap: 10px">
          <span class="eb">Rascunhos salvos</span>
          <a href="#" style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; background: #0C0A09; border: 1px solid var(--linha)">
            <span style="display: flex; flex-direction: column"><b style="font-size: 17px">Sem nome · Demônio Insurgente</b><span class="mono mut" style="font-size: 14px">PASSO 3 DE 9 · HÁ 2 DIAS</span></span>
            <span style="font-weight: 700; font-size: 15px; letter-spacing: .14em; text-transform: uppercase">Retomar ›</span>
          </a>
        </div>
      </aside>
    </div>
  </main>
</div>
</template>
