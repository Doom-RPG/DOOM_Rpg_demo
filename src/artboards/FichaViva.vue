<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      aba: 'combate', sessao: true, pv: 18, pep: 3, cart: 9, balas: 32, galoes: 1,
      ult: { nome: 'Escopeta de Combate', d20: 14, bonus: 4, dd: '4 + 3', mod: 2, total: 9 },
      log: ['21:14 · Escopeta 18 · 9 de dano', '21:09 · Rifle Pesado 11 · errou', '21:02 · Percepção 16']
    };
  }
  renderVals() {
    const s = this.state;
    const ABAS = [['combate', 'Combate'], ['pericias', 'Perícias'], ['arsenal', 'Arsenal'], ['protocolos', 'Protocolos'], ['equip', 'Equipamento'], ['honra', 'Honra e Base'], ['historia', 'História']];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const set = (k, v, max) => this.setState({ [k]: clamp(v, 0, max) });
    const rolar = (nome, bonus, n, f, mod) => {
      const d20 = 1 + Math.floor(Math.random() * 20);
      const dados = []; let soma = 0;
      for (let i = 0; i < n; i++) { const r = 1 + Math.floor(Math.random() * f); dados.push(r); soma += r; }
      const hora = new Date().toTimeString().slice(0, 5);
      const ult = { nome, d20, bonus, dd: dados.join(' + '), mod, total: soma + mod };
      const linha = hora + ' · ' + nome.split(' ')[0] + ' ' + (d20 + bonus) + ' · ' + (soma + mod) + ' de dano';
      this.setState({ ult, log: [linha].concat(s.log).slice(0, 4) });
    };
    const pips = (v, max) => Array.from({ length: 10 }, (_, i) => (i < Math.round(v / max * 10) ? '#C9962A' : '#2A2523'));
    const muni = [
      { nome: 'Cartuchos', k: 'cart', v: s.cart, max: 15 },
      { nome: 'Balas', k: 'balas', v: s.balas, max: 45 },
      { nome: 'Galões', k: 'galoes', v: s.galoes, max: 1 }
    ].map(m => ({ nome: m.nome, txt: m.v + '/' + m.max, pips: pips(m.v, m.max), menos: () => set(m.k, m.v - 1, m.max), mais: () => set(m.k, m.v + 1, m.max) }));
    const u = s.ult;
    return {
      tabs: ABAS.map(a => ({ nome: a[1], cls: s.aba === a[0] ? 'on' : '', sel: s.aba === a[0] ? 'true' : 'false', click: () => this.setState({ aba: a[0] }) })),
      abaCombate: s.aba === 'combate', abaPericias: s.aba === 'pericias', abaArsenal: s.aba === 'arsenal', abaProtocolos: s.aba === 'protocolos',
      abaEquip: s.aba === 'equip', abaHonra: s.aba === 'honra', abaHistoria: s.aba === 'historia',
      sessaoCls: s.sessao ? 'on' : '', sessaoAria: s.sessao ? 'true' : 'false', alternaSessao: () => this.setState({ sessao: !s.sessao }),
      ataques: [
        { nome: 'Escopeta de Combate', nota: '4d6 + 2 a 1,5 m · cartuchos', bonus: '+4', dano: '2d6 + 2', img: '/img/escopeta.png', temImg: true, semImg: false, rolar: () => rolar('Escopeta de Combate', 4, 2, 6, 2) },
        { nome: 'Rifle Pesado', nota: 'balas', bonus: '+4', dano: '2d6 + 2', img: '/img/rifle-pesado.png', temImg: true, semImg: false, rolar: () => rolar('Rifle Pesado', 4, 2, 6, 2) },
        { nome: 'Pistola UAC', nota: 'arma de reserva', bonus: '+4', dano: '1d8 + 2', img: '', temImg: false, semImg: true, rolar: () => rolar('Pistola UAC', 4, 1, 8, 2) }
      ],
      ultNome: u.nome, ultD20: String(u.d20), ultAtaque: u.d20 + ' + ' + u.bonus + ' = ' + (u.d20 + u.bonus) + (u.d20 === 20 ? ' · CRÍTICO' : ''),
      ultDano: u.dd + ' + ' + u.mod + ' = ' + u.total,
      log: s.log,
      pv: s.pv, pep: s.pep, pvPct: Math.round(s.pv / 25 * 100) + '%', pepPct: Math.round(s.pep / 7 * 100) + '%',
      pvMenos: () => set('pv', s.pv - 1, 25), pvMais: () => set('pv', s.pv + 1, 25),
      pepMenos: () => set('pep', s.pep - 1, 7), pepMais: () => set('pep', s.pep + 1, 7),
      municao: muni
    };
  }
}

export default artboard(Component, {})
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>

  

  <main class="wrap z" style="padding-top: 20px; padding-bottom: 40px; display: flex; flex-direction: column; gap: 18px">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px">
      <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><a href="#">MEUS COMBATENTES</a><span>›</span><b>RHEA VANCE</b></nav>
      <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap">
        <span class="tag ok">Aprovado pelo Mestre</span>
        <button :class="`sw ${sessaoCls}`" @click="alternaSessao" :aria-pressed="sessaoAria"><i></i>Modo sessão</button>
        <button class="btn btn-s btn-sm"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9V3h12v6"></path><path d="M6 17H3V9h18v8h-3"></path><path d="M6 14h12v7H6Z"></path></svg>Imprimir dossiê</button>
      </div>
    </div>

    <div class="pn e-ouro" style="--fill: linear-gradient(90deg, #2A1F0B, #171312 60%); padding: 14px 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 16px" role="status">
      <span class="live" style="color: #EBC25E">Interlúdio disponível: +2 níveis</span>
      <span style="font-size: 17px; flex: 1; min-width: 260px">A Base Tycho chama para o treinamento. Subida guiada, um nível por vez.</span>
      <button class="btn btn-p">Começar Interlúdio</button>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
      <aside style="flex: 1 1 260px; max-width: 300px; display: flex; flex-direction: column; gap: 16px" aria-label="Retrato e identidade">
        <div class="mira m-ouro" style="--ml: 26px; aspect-ratio: 3 / 4; overflow: hidden; background: #0C0A09">
          <img class="img" src="/img/humanos.jpg" alt="Retrato de Rhea Vance" style="transform: scale(2.7); transform-origin: 22% 54%">
          <div class="scan" style="opacity: .4"></div>
          <span class="mono" style="position: absolute; left: 12px; bottom: 10px; font-size: 14px; color: var(--ouro)">UAC-FZ · 0007</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px">
          <h1 class="dsp" style="font-size: 46px">Rhea Vance</h1>
          <p style="font-size: 17px">Humana · Fuzileira UAC (Veterano)</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap"><span class="chip">NÍVEL 3</span><span class="chip">TERRA</span><span class="chip">PROF +2</span></div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <div style="display: flex; justify-content: space-between"><span class="eb">Honra</span><span class="mono c-ouro" style="font-size: 15px">+2 · RESPEITADA</span></div>
          <div style="position: relative; height: 18px; background: linear-gradient(90deg, #5A0C0A 0%, #2A2523 40%, #2A2523 60%, #6E5216 100%); border: 1px solid var(--linha2)" role="img" aria-label="Barra de Honra de −8 a +8, valor +2">
            <span style="position: absolute; left: 62.5%; top: -5px; bottom: -5px; width: 4px; background: var(--osso); box-shadow: 0 0 8px var(--ouro)"></span>
            <span style="position: absolute; left: 50%; top: 0; bottom: 0; width: 1px; background: rgba(232,220,200,.4)"></span>
          </div>
          <div class="mono mut" style="display: flex; justify-content: space-between; font-size: 14px"><span>−8 INFAME</span><span>0</span><span>LENDÁRIO +8</span></div>
        </div>
        <div class="hr"></div>
        <div style="display: flex; flex-direction: column; gap: 10px">
          <span class="eb">Histórico</span>
          <p style="font-size: 15px; display: flex; gap: 10px"><span class="mono c-ouro">S12</span>Honra +2 · Respeitada</p>
          <p style="font-size: 15px; display: flex; gap: 10px"><span class="mono c-ouro">S09</span>Subiu ao nível 3 na Base Tycho</p>
          <p style="font-size: 15px; display: flex; gap: 10px"><span class="mono c-ouro">S01</span>Registrada · kit do Fuzileiro</p>
        </div>
      </aside>

      <section style="flex: 999 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 16px" aria-label="Regras do combatente">
        <div class="tabs" role="tablist">
          <template v-for="(t, t_i) in tabs" :key="t_i">
            <button :class="`tab ${t.cls}`" role="tab" :aria-selected="t.sel" @click="t.click">{{t.nome}}</button>
          </template>
        </div>

        <template v-if="abaCombate">
          <div style="display: flex; flex-direction: column; gap: 14px">
            <div style="display: flex; justify-content: space-between; align-items: baseline"><span class="eb">Ataques · clique para rolar</span><span class="mono mut" style="font-size: 14px">TR FOR +3 · CON +3</span></div>
            <template v-for="(a, a_i) in ataques" :key="a_i">
              <button class="pn metal heat" @click="a.rolar" style="display: grid; grid-template-columns: 120px 1fr auto auto; align-items: center; gap: 18px; padding: 10px 18px 10px 10px; width: 100%; border: 0; cursor: pointer; text-align: left">
                <span style="height: 56px; display: grid; place-items: center; background: #0C0A09">
                  <template v-if="a.temImg"><img :src="a.img" alt="" style="max-width: 108px; max-height: 50px"></template>
                  <template v-if="a.semImg"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#A89D92" stroke-width="2" aria-hidden="true"><path d="M3 9h13l3-2h2v6h-2l-3-2H9v6H6v-6H3Z"></path></svg></template>
                </span>
                <span style="display: flex; flex-direction: column; gap: 2px"><b class="hc" style="font-size: 20px">{{a.nome}}</b><span class="mut" style="font-size: 15px">{{a.nota}}</span></span>
                <span class="mono" style="font-size: 22px; font-weight: 700">{{a.bonus}}</span>
                <span class="mono" style="font-size: 17px; min-width: 120px; text-align: right">{{a.dano}}</span>
              </button>
            </template>
            <div style="display: flex; flex-wrap: wrap; gap: 14px">
              <div class="pn poco e-sangue" style="flex: 2 1 320px; padding: 16px 18px; display: flex; gap: 18px; align-items: center" role="status" aria-live="polite">
                <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 57 17v30L32 61 7 47V17Z" fill="#1E1B1A" stroke="#E8DCC8" stroke-width="2"></path><path d="M32 3 20 26h24ZM20 26 7 17M44 26l13-9M20 26l-9 21M44 26l9 21M20 26l12 22 12-22M32 48v13" fill="none" stroke="rgba(232,220,200,.35)" stroke-width="1.5"></path><text x="32" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="17" font-weight="700" fill="#E8DCC8">{{ultD20}}</text></svg>
                <div style="display: flex; flex-direction: column; gap: 4px">
                  <span class="eb">Última rolagem · {{ultNome}}</span>
                  <span class="mono" style="font-size: 20px; font-weight: 700">Ataque {{ultAtaque}}</span>
                  <span class="mono" style="font-size: 16px">Dano {{ultDano}}</span>
                </div>
              </div>
              <div class="pn poco" style="flex: 1 1 200px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px">
                <span class="eb">Registro</span>
                <template v-for="(l, l_i) in log" :key="l_i"><span class="mono mut" style="font-size: 14px">{{l}}</span></template>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr)); gap: 10px">
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">CD Granada</span><span class="v">12</span><span class="m">Fragmentação · ombro</span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">CD Lança-Chamas</span><span class="v">12</span><span class="m">ombro</span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">Execução</span><span class="v">1d6+3</span><span class="m">cura ao executar <span class="term">Vacilante</span></span></div>
              <div class="at" style="align-items: flex-start; padding: 12px"><span class="k">Condições</span><span class="v" style="font-size: 18px">nenhuma</span><span class="m">+ adicionar</span></div>
            </div>
          </div>
        </template>

        <template v-if="abaPericias">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 8px">
            <div class="at" style="flex-direction: row; justify-content: space-between; padding: 12px 14px"><span style="font-size: 17px">Atletismo</span><span class="mono c-ouro" style="font-size: 18px">+3</span></div>
            <div class="at" style="flex-direction: row; justify-content: space-between; padding: 12px 14px"><span style="font-size: 17px">Intimidação</span><span class="mono c-ouro" style="font-size: 18px">+1</span></div>
            <div class="at" style="flex-direction: row; justify-content: space-between; padding: 12px 14px"><span style="font-size: 17px">Intuição</span><span class="mono c-ouro" style="font-size: 18px">+3</span></div>
            <div class="at" style="flex-direction: row; justify-content: space-between; padding: 12px 14px"><span style="font-size: 17px">Percepção</span><span class="mono c-ouro" style="font-size: 18px">+3</span></div>
            <div class="at" style="flex-direction: row; justify-content: space-between; padding: 12px 14px"><span style="font-size: 17px">Sobrevivência</span><span class="mono c-ouro" style="font-size: 18px">+3</span></div>
            <div class="at" style="flex-direction: row; justify-content: space-between; padding: 12px 14px"><span style="font-size: 17px">Tecnologia</span><span class="mono c-ouro" style="font-size: 18px">+3</span></div>
          </div>
          <p class="mut" style="font-size: 15px">Percepção passiva 13. Honra Respeitada: +2 em Persuasão e −2 em Intimidação, aplicados no teste.</p>
        </template>

        <template v-if="abaArsenal">
          <p style="font-size: 17px">Escopeta de Combate, Rifle Pesado, Pistola UAC e Motosserra. Equipamento de ombro: Granada de Fragmentação e Lança-Chamas.</p>
        </template>
        <template v-if="abaProtocolos">
          <div class="drop" style="min-height: 180px; padding: 20px"><span class="hc" style="font-size: 20px; color: var(--osso)">Nenhum protocolo</span><span style="font-size: 16px">Fuzileiros não conjuram. Esta aba aparece para conjuradores.</span></div>
        </template>
        <template v-if="abaEquip">
          <p style="font-size: 17px">Armadura de Combate (CA 16) · Estilo de Combate: Defesa (+1) · kit do Fuzileiro UAC.</p>
        </template>
        <template v-if="abaHonra">
          <p style="font-size: 17px">Honra +2, faixa Respeitada: +2 em Persuasão, −2 em Intimidação e preços mais baixos na Base Tycho. Nenhuma pena em aberto.</p>
        </template>
        <template v-if="abaHistoria">
          <div style="display: flex; flex-direction: column; gap: 14px">
            <div><span class="eb">Onde estava quando o Inferno chegou</span><p class="lore" style="font-size: 17px">[resposta da etapa Origem]</p></div>
            <div><span class="eb">Quem perdeu</span><p class="lore" style="font-size: 17px">“Perdi minha irmã em Phobos.”</p></div>
            <div><span class="eb">O que jurou</span><p class="lore" style="font-size: 17px">“Ninguém fica para trás.”</p></div>
          </div>
        </template>
      </section>

      <aside class="pn metal e-sangue" style="--cut: 20px; flex: 1 1 320px; max-width: 360px; padding: 20px; display: flex; flex-direction: column; gap: 14px" aria-label="Barras de status">
        <span class="eb" style="color: var(--osso)">Status em jogo</span>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <div style="display: flex; justify-content: space-between; align-items: baseline"><b class="hc" style="font-size: 18px">PV</b><span class="mono" style="font-size: 22px; font-weight: 700">{{pv}} <span class="mut" style="font-size: 16px">/ 25</span></span></div>
          <div class="trk lg"><b :style="`width: ${pvPct}`"></b></div>
          <div style="display: flex; justify-content: space-between; align-items: center"><span class="mono mut" style="font-size: 14px">DADOS DE VIDA 3/3 · d10</span><span class="ctr"><button @click="pvMenos" aria-label="Menos 1 PV"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"></path></svg></button><button @click="pvMais" aria-label="Mais 1 PV"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg></button></span></div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <div style="display: flex; justify-content: space-between; align-items: baseline"><b class="hc" style="font-size: 18px"><span class="term">PEP</span></b><span class="mono" style="font-size: 22px; font-weight: 700">{{pep}} <span class="mut" style="font-size: 16px">/ 7</span></span></div>
          <div class="trk pep lg"><b :style="`width: ${pepPct}`"></b></div>
          <div style="display: flex; justify-content: flex-end"><span class="ctr"><button @click="pepMenos" aria-label="Menos 1 PEP"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"></path></svg></button><button @click="pepMais" aria-label="Mais 1 PEP"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg></button></span></div>
        </div>
        <div style="display: grid; grid-template-columns: auto repeat(2, minmax(0, 1fr)); gap: 8px">
          <span class="shield"><b>17</b><span>CA</span></span>
          <div class="at" style="justify-content: center"><span class="k">INIC.</span><span class="v">+2</span></div>
          <div class="at" style="justify-content: center"><span class="k">DESL.</span><span class="v">9 m</span></div>
        </div>
        <div class="hr"></div>
        <span class="eb">Munição</span>
        <template v-for="(m, m_i) in municao" :key="m_i">
          <div style="display: grid; grid-template-columns: 1fr auto; gap: 6px 10px; align-items: center">
            <span style="display: flex; flex-direction: column; gap: 4px"><b style="font-size: 16px; letter-spacing: .1em; text-transform: uppercase">{{m.nome}}</b>
              <span style="display: flex; gap: 2px; height: 10px">
                <template v-for="(p, p_i) in m.pips" :key="p_i"><i :style="`flex: 1; background: ${p}`"></i></template>
              </span>
            </span>
            <span class="ctr"><button @click="m.menos" :aria-label="`Gastar ${m.nome}`"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12h14"></path></svg></button><span class="n" style="min-width: 64px; font-size: 16px">{{m.txt}}</span><button @click="m.mais" :aria-label="`Recarregar ${m.nome}`"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg></button></span>
          </div>
        </template>
        <div class="hr"></div>
        <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px">
          <div class="at"><span class="k">FOR</span><span class="v">13</span><span class="m">+1</span></div>
          <div class="at"><span class="k">DES</span><span class="v">15</span><span class="m">+2</span></div>
          <div class="at"><span class="k">CON</span><span class="v">13</span><span class="m">+1</span></div>
          <div class="at"><span class="k">INT</span><span class="v">12</span><span class="m">+1</span></div>
          <div class="at"><span class="k">SAB</span><span class="v">13</span><span class="m">+1</span></div>
          <div class="at"><span class="k">CAR</span><span class="v">8</span><span class="m">−1</span></div>
        </div>
      </aside>
    </div>
  </main>
</div>
</template>
