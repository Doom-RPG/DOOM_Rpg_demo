<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { f: 20, mod: 4, ult: 14, log: ['d20 + 4 → 14 + 4 = 18', 'd6 + 2 → 5 + 2 = 7', 'd20 + 4 → 1 + 4 · falha crítica'] }; }
  renderVals() {
    const s = this.state;
    const FORMAS = {
      4: ['M50 8 92 86H8Z', 'M50 8v78'],
      6: ['M14 14h72v72H14Z', 'M14 14l14 14h44l14-14M28 28v44h44V28'],
      8: ['M50 6 90 50 50 94 10 50Z', 'M10 50h80M50 6v88'],
      10: ['M50 6 88 44 50 94 12 44Z', 'M12 44l38 12 38-12M50 56v38'],
      12: ['M50 6 92 36 76 88H24L8 36Z', 'M50 22 70 38 62 64H38L30 38ZM50 6v16M92 36 70 38M76 88 62 64M24 88l14-24M8 36l22 2'],
      20: ['M50 4 90 27v46L50 96 10 73V27Z', 'M50 4 30 40h40ZM30 40 10 27M70 40l20-13M30 40 16 73M70 40l14 33M30 40l20 34 20-34M50 74v22']
    };
    const sg = n => (n >= 0 ? '+ ' + n : '− ' + Math.abs(n));
    const rolar = () => {
      const r = 1 + Math.floor(Math.random() * s.f);
      const total = r + s.mod;
      let nota = '';
      if (s.f === 20 && r === 20) nota = ' · crítico';
      if (s.f === 20 && r === 1) nota = ' · falha crítica';
      const linha = 'd' + s.f + ' ' + sg(s.mod) + ' → ' + r + ' ' + sg(s.mod) + ' = ' + total + nota;
      this.setState({ ult: r, log: [linha].concat(s.log).slice(0, 5) });
    };
    const r = s.ult;
    return {
      forma: FORMAS[s.f][0], facetas: FORMAS[s.f][1], face: String(r),
      corRes: s.f === 20 && r === 20 ? '#E8B954' : (s.f === 20 && r === 1 ? '#FF6A5C' : '#E8DCC8'),
      dados: [4, 6, 8, 10, 12, 20].map(f => ({ f, sel: s.f === f ? 'true' : 'false', bg: s.f === f ? 'rgba(179,32,27,.3)' : 'transparent', borda: s.f === f ? '#B3201B' : 'rgba(232,220,200,.26)', click: () => this.setState({ f, ult: Math.min(s.ult, f) }) })),
      modTxt: (s.mod >= 0 ? '+' : '−') + Math.abs(s.mod),
      modMenos: () => this.setState({ mod: s.mod - 1 }), modMais: () => this.setState({ mod: s.mod + 1 }),
      rolar,
      linha: 'd' + s.f + ' ' + sg(s.mod) + ' = ' + (r + s.mod),
      log: s.log
    };
  }
}

export default artboard(Component, {})
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>
  <main class="wrap z" style="padding-top: 48px; padding-bottom: 64px; display: flex; flex-direction: column; gap: 40px">
    <header style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px">
      <div style="display: flex; flex-direction: column; gap: 10px">
        <span class="eb c-ouro">Protocolo Argent · Portal 1.0</span>
        <h1 class="dsp" style="font-size: 80px">Biblioteca de componentes</h1>
      </div>
      <p style="font-size: 18px; max-width: 460px; color: #D9CDB8">Metal pesado industrial com fogo. A brasa aparece só na ação principal de cada tela: se tudo brilha, nada brilha.</p>
    </header>

    <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Paleta">
      <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">T-01</span><h2 class="hc" style="font-size: 26px">Paleta</h2><div class="orn" style="flex: 1"><i></i></div></div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(124px, 100%), 1fr)); gap: 10px">
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #0E0C0B; border: 1px solid var(--linha2)"></span><b style="font-size: 15px">Preto Inferno</b><span class="mono mut" style="font-size: 14px">#0E0C0B · fundo</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #1E1B1A; border: 1px solid var(--linha2)"></span><b style="font-size: 15px">Carvão</b><span class="mono mut" style="font-size: 14px">#1E1B1A · cartões</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #8B0F0C"></span><b style="font-size: 15px">Sangue</b><span class="mono mut" style="font-size: 14px">#8B0F0C · bordas</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #B3201B"></span><b style="font-size: 15px">Vermelho UAC</b><span class="mono mut" style="font-size: 14px">#B3201B · seleção</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #E25822"></span><b style="font-size: 15px">Brasa</b><span class="mono mut" style="font-size: 14px">#E25822 · ação</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #E8DCC8"></span><b style="font-size: 15px">Osso</b><span class="mono mut" style="font-size: 14px">#E8DCC8 · texto</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #A89D92"></span><b style="font-size: 15px">Cinza osso</b><span class="mono mut" style="font-size: 14px">#A89D92 · texto 2º</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #6B625C"></span><b style="font-size: 15px">Fumaça</b><span class="mono mut" style="font-size: 14px">#6B625C · desativado</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #C9962A"></span><b style="font-size: 15px">Ouro Sentinela</b><span class="mono mut" style="font-size: 14px">#C9962A · Argent</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #7FD6FF"></span><b style="font-size: 15px">Azul Urdak</b><span class="mono mut" style="font-size: 14px">#7FD6FF · Maykr</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #6FCF4A"></span><b style="font-size: 15px">Verde Praetor</b><span class="mono mut" style="font-size: 14px">#6FCF4A · PEP</span></div>
        <div style="display: flex; flex-direction: column; gap: 6px"><span style="height: 72px; background: #FF6A5C"></span><b style="font-size: 15px">Alerta</b><span class="mono mut" style="font-size: 14px">#FF6A5C · erro em texto</span></div>
      </div>
      <p class="mut" style="font-size: 15px">Cinza osso e Alerta foram acrescentados para texto pequeno: Fumaça e Vermelho UAC não passam AA sobre o fundo escuro.</p>
    </section>

    <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Tipografia">
      <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">T-02</span><h2 class="hc" style="font-size: 26px">Tipografia</h2><div class="orn" style="flex: 1"><i></i></div></div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 14px">
        <div class="pn metal" style="padding: 20px; display: flex; flex-direction: column; gap: 6px"><span class="eb">Títulos · Anton</span><span class="dsp" style="font-size: 56px">Fornalha</span></div>
        <div class="pn metal" style="padding: 20px; display: flex; flex-direction: column; gap: 6px"><span class="eb">Interface · Barlow Condensed</span><span class="hc" style="font-size: 30px">Selar escolha</span><span style="font-size: 17px">Rótulos, navegação e textos curtos.</span></div>
        <div class="pn metal" style="padding: 20px; display: flex; flex-direction: column; gap: 6px"><span class="eb">Lore · Lora</span><span class="lore" style="font-size: 20px; font-style: italic">O calor chegou antes do som.</span></div>
        <div class="pn metal" style="padding: 20px; display: flex; flex-direction: column; gap: 6px"><span class="eb">Números · JetBrains Mono</span><span class="mono" style="font-size: 34px; font-weight: 700">PV 25 · CA 17</span></div>
      </div>
    </section>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(620px, 100%), 1fr)); gap: 40px">
      <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Botões">
        <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">C-01</span><h2 class="hc" style="font-size: 26px">Botões</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div class="pn poco" style="padding: 22px; display: flex; flex-direction: column; gap: 18px">
          <span class="eb">Principal · brasa, texto preto</span>
          <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end">
            <span style="display: flex; flex-direction: column; gap: 6px"><button class="btn btn-p">Selar escolha</button><span class="mono mut" style="font-size: 14px">normal</span></span>
            <span style="display: flex; flex-direction: column; gap: 6px"><button class="btn btn-p is-hover">Selar escolha</button><span class="mono mut" style="font-size: 14px">hover · brilho</span></span>
            <span style="display: flex; flex-direction: column; gap: 6px"><button class="btn btn-p is-press">Selar escolha</button><span class="mono mut" style="font-size: 14px">pressionado</span></span>
            <span style="display: flex; flex-direction: column; gap: 6px"><button class="btn btn-p" disabled>Selar escolha</button><span class="mono mut" style="font-size: 14px">desativado</span></span>
          </div>
          <span class="eb">Secundário · contorno osso</span>
          <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-end">
            <span style="display: flex; flex-direction: column; gap: 6px"><button class="btn btn-s">Ver dossiê completo</button><span class="mono mut" style="font-size: 14px">normal</span></span>
            <span style="display: flex; flex-direction: column; gap: 6px"><button class="btn btn-s is-hover">Recuar</button><span class="mono mut" style="font-size: 14px">hover</span></span>
            <span style="display: flex; flex-direction: column; gap: 6px"><button class="btn btn-s" disabled>Recuar</button><span class="mono mut" style="font-size: 14px">desativado</span></span>
            <span style="display: flex; flex-direction: column; gap: 6px"><button class="btn btn-g">Comparar</button><span class="mono mut" style="font-size: 14px">fantasma</span></span>
            <span style="display: flex; flex-direction: column; gap: 6px"><button class="ib" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><span class="mono mut" style="font-size: 14px">ícone</span></span>
          </div>
          <span class="eb">Tamanhos</span>
          <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center"><button class="btn btn-p btn-sm">40 px</button><button class="btn btn-p">48 px</button><button class="btn btn-p btn-lg">Comece a sua Jornada</button></div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Cartões de escolha">
        <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">C-02</span><h2 class="hc" style="font-size: 26px">Cartões de escolha</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; padding: 8px">
          <div style="display: flex; flex-direction: column; gap: 8px">
            <button class="pn heat" style="height: 330px; border: 0; padding: 0; display: flex; flex-direction: column; text-align: left; cursor: pointer">
              <span style="position: relative; height: 170px; overflow: hidden"><img class="img" src="/img/ciborgue.jpg" alt=""></span>
              <span style="padding: 14px; display: flex; flex-direction: column; gap: 6px"><b class="hc" style="font-size: 22px">Ciborgue</b><span class="mut" style="font-size: 15px">Unidade biomecânica UAC</span><span style="display: flex; flex-wrap: wrap; gap: 4px"><span class="chip">CON +2</span><span class="chip">+1 CA</span></span></span>
            </button>
            <span class="mono mut" style="font-size: 14px">normal</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px">
            <div class="mira m-brasa m-out">
              <button class="pn e-brasa w2" aria-pressed="true" style="height: 330px; border: 0; padding: 0; display: flex; flex-direction: column; text-align: left; cursor: pointer; width: 100%">
                <span style="position: relative; height: 170px; overflow: hidden"><img class="img" src="/img/maykr.jpg" alt="" style="object-position: 50% 25%"></span>
                <span style="padding: 14px; display: flex; flex-direction: column; gap: 6px"><b class="hc glitch" style="font-size: 22px">Maykr</b><span class="mut" style="font-size: 15px">Anjos de tecnologia dourada</span><span style="display: flex; flex-wrap: wrap; gap: 4px"><span class="chip urdak">INT +2</span><span class="chip urdak">CAR +1</span></span></span>
              </button>
            </div>
            <span class="mono mut" style="font-size: 14px">selecionado · brasa + mira + glitch 150 ms</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px">
            <div class="pn static" style="height: 330px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px" aria-label="Opção bloqueada">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" stroke-width="2" aria-hidden="true" style="position: relative"><path d="M6 11h12v10H6Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
              <b class="hc c-alerta" style="position: relative; font-size: 20px">Bloqueado</b>
              <span style="position: relative; font-size: 15px; text-align: center; padding: 0 12px">O Mestre libera quando a hora chegar.</span>
            </div>
            <span class="mono mut" style="font-size: 14px">bloqueado · estática + cadeado</span>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Barra de progresso">
        <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">C-03</span><h2 class="hc" style="font-size: 26px">Barra de progresso</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div class="pn poco" style="padding: 22px; display: flex; flex-direction: column; gap: 16px">
          <div class="ammo" style="--n: 6">
            <div class="sg ok"><div class="sh"></div><span class="lb"><b>1</b>Raça</span></div>
            <div class="sg ok"><div class="sh"></div><span class="lb"><b>2</b>Origem</span></div>
            <div class="sg cur"><div class="sh"></div><span class="lb"><b>3</b>Classe</span></div>
            <div class="sg"><div class="sh"></div><span class="lb"><b>4</b>Atributos</span></div>
            <div class="sg off"><div class="sh"></div><span class="lb"><b>–</b>Treino</span></div>
            <div class="sg"><div class="sh"></div><span class="lb"><b>5</b>Juramento</span></div>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 18px; font-size: 15px">
            <span style="display: flex; gap: 8px; align-items: center"><i style="width: 22px; height: 10px; background: linear-gradient(180deg, #E8B954, #9A6A1C)"></i>concluído, aceso</span>
            <span style="display: flex; gap: 8px; align-items: center"><i style="width: 22px; height: 10px; background: var(--brasa)"></i>atual, pisca</span>
            <span style="display: flex; gap: 8px; align-items: center"><i style="width: 22px; height: 10px; background: #2A2523"></i>a fazer</span>
            <span style="display: flex; gap: 8px; align-items: center"><i style="width: 22px; height: 10px; background: repeating-linear-gradient(135deg, #1A1716 0 4px, #24201E 4px 8px)"></i>não se aplica, some da barra</span>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Cartão de regra">
        <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">C-04</span><h2 class="hc" style="font-size: 26px">Cartão de regra</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div style="display: flex; flex-wrap: wrap; gap: 26px; align-items: flex-start">
          <div style="display: flex; flex-direction: column; gap: 12px">
            <span style="font-size: 18px">O inimigo está <span class="term">Vacilante</span>.</span>
            <div class="rc"><h5>Vacilante</h5><p>Com 15% ou menos dos PV, uma criatura de grau Capitão ou inferior para, cambaleando. Hora de executar.</p><div class="src">Guia do Combatente, cap. 2</div></div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 12px">
            <span style="font-size: 18px">Sua <span class="term">CA</span> é 17.</span>
            <div class="rc"><h5>Classe de Armadura</h5><p>CA 17 = Armadura de Combate 16 + Estilo Defesa 1.</p><div class="src">Guia do Combatente, cap. 6</div></div>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 16px" aria-label="HUD do combatente">
        <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">C-05</span><h2 class="hc" style="font-size: 26px">HUD do combatente</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div style="display: flex; flex-wrap: wrap; gap: 18px; align-items: flex-start">
          <div class="pn metal e-sangue" style="flex: 1 1 340px; max-width: 400px; padding: 18px; display: flex; flex-direction: column; gap: 12px">
            <div style="display: flex; gap: 12px; align-items: center">
              <div class="mira m-ouro" style="--ml: 10px; width: 64px; height: 78px; flex: none; overflow: hidden"><img class="img" src="/img/humanos.jpg" alt="Retrato" style="transform: scale(2.6); transform-origin: 22% 54%"></div>
              <span><b class="hc" style="font-size: 22px; display: block">Rhea Vance</b><span class="mut" style="font-size: 15px">Humana · Fuzileira · nv 3</span></span>
            </div>
            <div class="sbar"><span class="k">PV</span><span class="trk lg"><b style="width: 72%"></b></span><span class="v">18/25</span></div>
            <div class="sbar"><span class="k">PEP</span><span class="trk pep"><b style="width: 43%"></b></span><span class="v">3/7</span></div>
            <div style="display: grid; grid-template-columns: auto repeat(3, minmax(0, 1fr)); gap: 6px; align-items: stretch">
              <span class="shield"><b>17</b><span>CA</span></span>
              <div class="at" style="justify-content: center"><span class="k">FOR</span><span class="v" style="font-size: 20px">13</span></div>
              <div class="at" style="justify-content: center"><span class="k">DES</span><span class="v" style="font-size: 20px">15</span></div>
              <div class="at" style="justify-content: center"><span class="k">CON</span><span class="v" style="font-size: 20px">13</span></div>
            </div>
            <span class="c-alerta" style="font-size: 15px">Aviso: PEP abaixo da metade.</span>
          </div>
          <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 10px">
            <span class="eb">Versão celular · barra recolhível</span>
            <div style="display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 0 14px; background: #110F0E; border-top: 1px solid var(--sangue)">
              <b class="eb" style="color: var(--osso)">HUD</b>
              <span style="display: flex; flex-direction: column; gap: 4px; flex: 1"><span class="trk" style="height: 9px"><b style="width: 72%"></b></span><span class="trk pep" style="height: 9px"><b style="width: 43%"></b></span></span>
              <span class="shield" style="width: 42px; height: 48px"><b style="font-size: 16px">17</b></span>
            </div>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Rolador de dados">
        <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">C-06</span><h2 class="hc" style="font-size: 26px">Rolador de dados</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div class="pn metal e-sangue" style="padding: 22px; display: flex; flex-wrap: wrap; gap: 24px; align-items: center">
          <div style="width: 150px; height: 150px; flex: none; display: grid; place-items: center; position: relative">
            <svg width="150" height="150" viewBox="0 0 100 100" aria-hidden="true" style="position: absolute; inset: 0"><path :d="forma" fill="#1E1B1A" stroke="#E8DCC8" stroke-width="1.6" stroke-linejoin="round"/><path :d="facetas" fill="none" stroke="rgba(232,220,200,.3)" stroke-width="1"/></svg>
            <span class="mono" :style="`position: relative; font-size: 38px; font-weight: 700; color: ${corRes}`">{{face}}</span>
          </div>
          <div style="flex: 1 1 260px; display: flex; flex-direction: column; gap: 12px">
            <div style="display: flex; flex-wrap: wrap; gap: 4px" role="radiogroup" aria-label="Tipo de dado">
              <template v-for="(d, d_i) in dados" :key="d_i">
                <button role="radio" :aria-checked="d.sel" @click="d.click" :style="`min-width: 52px; min-height: 44px; border: 1px solid ${d.borda}; background: ${d.bg}; color: var(--osso); font-family: var(--f-mono); font-size: 16px; font-weight: 700; cursor: pointer`">d{{d.f}}</button>
              </template>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap">
              <span class="eb">Modificador</span>
              <span class="ctr"><button @click="modMenos" aria-label="Diminuir modificador"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"/></svg></button><span class="n">{{modTxt}}</span><button @click="modMais" aria-label="Aumentar modificador"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></span>
              <button class="btn btn-p" @click="rolar">Rolar</button>
            </div>
            <span class="mono" style="font-size: 20px; font-weight: 700" role="status" aria-live="polite">{{linha}}</span>
          </div>
          <div style="flex: 1 1 200px; display: flex; flex-direction: column; gap: 6px">
            <span class="eb">Registro da rolagem</span>
            <template v-for="(l, l_i) in log" :key="l_i"><span class="mono mut" style="font-size: 14px">{{l}}</span></template>
          </div>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Campos e controles">
        <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">C-07</span><h2 class="hc" style="font-size: 26px">Campos, abas e contadores</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div class="pn poco" style="padding: 22px; display: flex; flex-direction: column; gap: 18px">
          <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px">
            <div class="fld"><label for="c1">Normal</label><input id="c1" class="inp" placeholder="Nome do combatente"></div>
            <div class="fld"><label for="c2">Foco</label><input id="c2" class="inp" value="Rhea Vance" style="border-color: var(--brasa)"></div>
            <div class="fld"><label for="c3">Erro</label><input id="c3" class="inp" style="border-color: var(--alerta)"><span class="c-alerta" style="font-size: 14px">Até os condenados têm nome.</span></div>
          </div>
          <div class="tabs"><button class="tab on">Combate</button><button class="tab">Perícias</button><button class="tab">Arsenal</button><button class="tab">História</button></div>
          <div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center">
            <span class="ctr"><button aria-label="Menos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"/></svg></button><span class="n">9/15</span><button aria-label="Mais"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></span>
            <button class="sw on" aria-pressed="true"><i></i>Modo sessão</button>
            <span class="chip">CHIP</span><span class="chip ouro">OURO</span><span class="chip urdak">URDAK</span><span class="chip neg">FOR −1</span>
            <span class="tag">Comando</span><span class="tag ok">Aprovado</span><span class="tag dim">Rascunho</span>
            <span class="live">Ao vivo</span>
          </div>
          <nav class="crumbs" aria-label="Exemplo de migalhas"><span>TERMINAL</span><span>›</span><span>RECRUTAMENTO</span><span>›</span><span>RAÇAS</span><span>›</span><b>MAYKR</b></nav>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Avisos e transições">
        <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">C-08</span><h2 class="hc" style="font-size: 26px">Avisos e transição slipgate</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div class="toast" role="status"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg></span>Combatente registrado. O Inferno foi avisado.</div>
        <div class="toast err" role="alert"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 3 22 21H2Z"/><path d="M12 10v5M12 17v1"/></svg></span>Configuração instável: um atributo passou de 17.</div>
        <div class="slip pn poco" style="height: 180px; display: grid; place-items: center">
          <span class="eb" style="position: relative; z-index: 4; color: var(--osso)">Entrada de página · abertura de slipgate · até 350 ms</span>
        </div>
      </section>

      <section style="display: flex; flex-direction: column; gap: 16px" aria-label="Gaveta, foto e linha do tempo">
        <div style="display: flex; align-items: center; gap: 14px"><span class="mono c-ouro" style="font-size: 15px">C-09</span><h2 class="hc" style="font-size: 26px">Gaveta, envio de foto, linha do tempo</h2><div class="orn" style="flex: 1"><i></i></div></div>
        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px">
          <div style="position: relative; height: 220px; background: #141110; border: 1px solid var(--linha); overflow: hidden">
            <div style="position: absolute; inset: 0; background: rgba(5,4,4,.55)"></div>
            <div style="position: absolute; top: 0; right: 0; bottom: 0; width: 40%; background: #0B0A09; border-left: 1px solid var(--sangue); padding: 14px; display: flex; flex-direction: column; gap: 8px">
              <span class="eb c-urdak">Dossiê completo</span><span class="hc" style="font-size: 20px">Maykr</span><span class="sk" style="height: 10px"></span><span class="sk" style="height: 10px; width: 80%"></span>
            </div>
            <span class="mono mut" style="position: absolute; left: 12px; bottom: 10px; font-size: 14px">GAVETA · 40% · ESC FECHA</span>
          </div>
          <div style="display: flex; gap: 12px">
            <div class="drop" style="flex: 1; height: 220px"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/></svg><span style="font-weight: 700; font-size: 15px; letter-spacing: .12em; text-transform: uppercase; color: var(--osso)">Arraste a foto</span></div>
            <div class="mira m-ouro" style="--ml: 14px; width: 150px; height: 220px; overflow: hidden"><img class="img" src="/img/humanos.jpg" alt="Recorte com filtro cor de HUD" style="transform: scale(2.6); transform-origin: 22% 54%; filter: sepia(1) hue-rotate(-20deg) saturate(2.4) brightness(.9)"><div class="scan" style="opacity: .5"></div></div>
          </div>
        </div>
        <div style="position: relative; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); padding: 10px 0">
          <div style="position: absolute; left: 10%; right: 10%; top: 21px; height: 2px; background: linear-gradient(90deg, #C9962A 50%, #3A3431 50%)"></div>
          <span style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px"><i style="width: 24px; height: 24px; transform: rotate(45deg); background: #3A2A0C; border: 2px solid var(--ouro)"></i><span class="mono" style="font-size: 14px">NV 1</span></span>
          <span style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px"><i style="width: 24px; height: 24px; transform: rotate(45deg); background: #3A2A0C; border: 2px solid var(--ouro)"></i><span class="mono" style="font-size: 14px">NV 2</span></span>
          <span style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px"><i style="width: 24px; height: 24px; transform: rotate(45deg); background: var(--uac); border: 2px solid var(--osso)"></i><span class="mono" style="font-size: 14px">NV 3</span></span>
          <span style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px"><i style="width: 24px; height: 24px; transform: rotate(45deg); background: #141110; border: 2px dashed var(--fumaca)"></i><span class="mono mut" style="font-size: 14px">NV 4 · PV 25 → 32</span></span>
          <span style="position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px"><i style="width: 24px; height: 24px; transform: rotate(45deg); background: #141110; border: 2px dashed var(--fumaca)"></i><span class="mono mut" style="font-size: 14px">NV 5</span></span>
        </div>
      </section>
    </div>
  </main>
</div>
</template>
