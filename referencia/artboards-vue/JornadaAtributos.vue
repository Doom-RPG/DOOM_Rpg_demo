<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props);
    const completo = (props.estadoInicial ?? 'completo') === 'completo';
    this.state = {
      base: completo ? { FOR: 14, DES: 15, CON: 13, INT: 10, SAB: 12, CAR: 8 } : { FOR: 14, DES: 15, CON: 13, INT: null, SAB: null, CAR: null },
      picked: completo ? null : 12,
      regra: 'pv'
    };
  }
  renderVals() {
    const SET = [15, 14, 13, 12, 10, 8];
    const ADJ = { FOR: -1, DES: 0, CON: 0, INT: 2, SAB: 1, CAR: 0 };
    const NOMES = { FOR: 'Força', DES: 'Destreza', CON: 'Constituição', INT: 'Inteligência', SAB: 'Sabedoria', CAR: 'Carisma' };
    const ORD = ['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
    const base = this.state.base;
    const picked = this.state.picked;
    const regra = this.state.regra;
    const used = ORD.map(k => base[k]).filter(v => v != null);
    const fin = k => (base[k] == null ? null : base[k] + ADJ[k]);
    const mod = v => (v == null ? null : Math.floor((v - 10) / 2));
    const sg = n => (n == null ? '—' : (n >= 0 ? '+' + n : '−' + Math.abs(n)));
    const assign = k => {
      const b = Object.assign({}, base);
      let p = picked;
      if (p != null) { b[k] = p; p = null; }
      else if (b[k] != null) { p = b[k]; b[k] = null; }
      this.setState({ base: b, picked: p });
    };
    const attrs = ORD.map(k => {
      const f = fin(k), a = ADJ[k];
      let calc;
      if (base[k] == null) calc = picked != null ? 'colocar ' + picked + ' aqui' : 'vazio';
      else if (a === 0) calc = base[k] + ' · sem ajuste';
      else calc = f + ' = ' + base[k] + (a > 0 ? ' + ' : ' − ') + Math.abs(a) + ' (raça)';
      return {
        k, nome: NOMES[k], final: f == null ? '—' : String(f), mod: f == null ? ' ' : 'mod ' + sg(mod(f)), calc,
        calcCor: a > 0 && base[k] != null ? '#7FD6FF' : (a < 0 && base[k] != null ? '#FF6A5C' : '#A89D92'),
        estado: base[k] != null ? 'fill' : (picked != null ? 'armed' : ''),
        click: () => assign(k)
      };
    });
    const vals = SET.map(v => {
      const u = used.indexOf(v) >= 0;
      return { v, cls: u ? 'used' : (picked === v ? 'pick' : ''), pressed: picked === v ? 'true' : 'false',
        click: () => { if (u) return; this.setState({ picked: picked === v ? null : v }); } };
    });
    const faltam = ORD.filter(k => base[k] == null).length;
    const mCON = mod(fin('CON')), mDES = mod(fin('DES'));
    const pv = mCON == null ? '—' : String(10 + mCON);
    const pep = mCON == null ? '—' : String(Math.max(2, 2 + mCON));
    const ini = mDES == null ? '—' : sg(mDES);
    const R = {
      pv: { t: 'Pontos de Vida', p: mCON == null ? 'PV = Dado de Vida do Fuzileiro (10) + modificador de Constituição. Falta a CON.' : 'PV ' + pv + ' = Dado de Vida 10 + CON ' + sg(mCON) + '. A cada nível: média do dado + CON.', s: 'Guia do Combatente, cap. 2' },
      pep: { t: 'Pontos de Escudo (PEP)', p: mCON == null ? 'PEP máximo = 2 × nível + mod. de Constituição (mínimo 2).' : 'PEP ' + pep + ' = 2 × nível 1 + CON ' + sg(mCON) + ' (mínimo 2). O dano tira primeiro o PEP, depois os PV.', s: 'Guia do Combatente, cap. 2' },
      ca: { t: 'Classe de Armadura', p: 'CA 17 = Armadura de Combate 16 + Estilo Defesa 1. Armadura pesada: a Destreza não entra.', s: 'Guia do Combatente, cap. 6' },
      ini: { t: 'Iniciativa', p: mDES == null ? 'Iniciativa = modificador de Destreza.' : 'Iniciativa ' + ini + ' = modificador de Destreza (' + fin('DES') + ').', s: 'Guia do Combatente, cap. 2' }
    };
    const on = '#E25822', off = 'rgba(232,220,200,.14)';
    const altos = ORD.filter(k => fin(k) != null && fin(k) > 17);
    let aviso = 'Sem avisos. CAR 8: −1 nos testes de Carisma.', avisoCor = '#E8DCC8';
    if (altos.length) { aviso = 'Valor acima de 17 em ' + altos.join(', ') + '.'; avisoCor = '#FF6A5C'; }
    else if (faltam) { aviso = 'Atributos pendentes: ' + faltam + '.'; avisoCor = '#FF6A5C'; }
    return {
      vals, attrs,
      hud: ORD.map(k => ({ k, v: fin(k) == null ? '—' : fin(k), m: fin(k) == null ? ' ' : sg(mod(fin(k))) })),
      pv, pep, ca: '17', ini,
      bPV: regra === 'pv' ? on : off, bPEP: regra === 'pep' ? on : off, bCA: regra === 'ca' ? on : off, bINI: regra === 'ini' ? on : off,
      regraT: R[regra].t, regraP: R[regra].p, regraS: R[regra].s,
      verPV: () => this.setState({ regra: 'pv' }), verPEP: () => this.setState({ regra: 'pep' }),
      verCA: () => this.setState({ regra: 'ca' }), verINI: () => this.setState({ regra: 'ini' }),
      completo: faltam === 0, incompleto: faltam > 0,
      faltamTxt: faltam === 1 ? 'falta 1 atributo' : 'faltam ' + faltam + ' atributos',
      aviso, avisoCor,
      sugerir: () => this.setState({ base: { FOR: 14, DES: 15, CON: 13, INT: 10, SAB: 12, CAR: 8 }, picked: null }),
      limpar: () => this.setState({ base: { FOR: null, DES: null, CON: null, INT: null, SAB: null, CAR: null }, picked: null })
    };
  }
}

export default artboard(Component, {"estadoInicial":"completo"})
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>
  <div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>

  <header class="nav" style="height: 64px">
    <a class="brand" href="/" aria-label="Portal Argent, voltar ao Terminal">
      <svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 2 31 10v14L17 32 3 24V10Z" fill="none" stroke="#8B0F0C" stroke-width="2"/><path d="M17 8 25 13v8l-8 5-8-5v-8Z" fill="none" stroke="#E8DCC8" stroke-width="1.6"/><path d="M17 11v12M13 15l4 4 4-4" fill="none" stroke="#C9962A" stroke-width="2"/></svg>
    </a>
    <span class="hc" style="font-size: 20px; letter-spacing: .12em">Comece a sua Jornada</span>
    <span class="crumbs" style="margin-left: 8px">RECRUTAMENTO › JORNADA › <b>4-ATRIBUTOS</b></span>
    <span style="flex: 1"></span>
    <span class="mono mut" style="font-size: 14px">RASCUNHO SALVO · 12:47</span>
    <button class="ib" aria-label="Som desligado"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4Z"/><path d="m16 9 5 6M21 9l-5 6"/></svg></button>
    <a class="btn btn-g btn-sm" href="/recrutamento">Sair</a>
  </header>

  <main class="wrap z" style="padding-top: 22px; padding-bottom: 36px; display: flex; flex-direction: column; gap: 22px">
    <div style="display: flex; flex-direction: column; gap: 8px">
      <div class="ammo" style="--n: 9" role="list" aria-label="Progresso da Jornada">
        <div class="sg ok" role="listitem"><div class="sh"></div><span class="lb"><b>1</b>Raça</span></div>
        <div class="sg ok" role="listitem"><div class="sh"></div><span class="lb"><b>2</b>Origem</span></div>
        <div class="sg ok" role="listitem"><div class="sh"></div><span class="lb"><b>3</b>Classe</span></div>
        <div class="sg cur" role="listitem" aria-current="step"><div class="sh"></div><span class="lb"><b>4</b>Atributos</span></div>
        <div class="sg" role="listitem"><div class="sh"></div><span class="lb"><b>5</b>Antecedente</span></div>
        <div class="sg" role="listitem"><div class="sh"></div><span class="lb"><b>6</b>Perícias</span></div>
        <div class="sg" role="listitem"><div class="sh"></div><span class="lb"><b>7</b>Treino</span></div>
        <div class="sg" role="listitem"><div class="sh"></div><span class="lb"><b>8</b>Arsenal</span></div>
        <div class="sg" role="listitem"><div class="sh"></div><span class="lb"><b>9</b>Juramento</span></div>
      </div>
      <span class="mut" style="font-size: 14px">Protocolos saiu da barra: Fuzileiros não conjuram. Treino entra porque o nível de entrada é 3.</span>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 26px; align-items: flex-start">
      <section style="flex: 999 1 620px; min-width: 0; display: flex; flex-direction: column; gap: 20px" aria-label="Decisão do passo">
        <div style="display: flex; flex-direction: column; gap: 8px">
          <span class="eb">Passo 4 de 9 · Atributos</span>
          <h1 class="hc" style="font-size: 46px">Distribua seus atributos</h1>
          <p style="font-size: 18px; color: #D9CDB8">Toque num valor e depois no atributo. Toque num atributo preenchido para devolver o valor.</p>
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px">
          <span class="chip ouro"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 11h12v10H6Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>MÉTODO DA MESA · CONJUNTO PADRÃO</span>
          <span class="mut" style="font-size: 15px">definido pelo Mestre</span>
          <span style="flex: 1"></span>
          <button class="btn btn-g btn-sm" @click="sugerir">Sugestão da classe</button>
          <button class="btn btn-g btn-sm" @click="limpar">Limpar</button>
        </div>
        <div class="pn poco" style="padding: 18px 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 18px">
          <span class="eb" style="width: 100%">Valores disponíveis</span>
          <div style="display: flex; flex-wrap: wrap; gap: 10px">
            <template v-for="(v, v_i) in vals" :key="v_i">
              <button :class="`val ${v.cls}`" @click="v.click" :aria-pressed="v.pressed" :aria-label="`Valor ${v.v}`">{{v.v}}</button>
            </template>
          </div>
          <p class="lore" style="font-size: 16px; font-style: italic; color: #D9CDB8">Seis valores. Seis chances de sobreviver.</p>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 12px">
          <template v-for="(a, a_i) in attrs" :key="a_i">
            <button :class="`slot ${a.estado}`" @click="a.click" :aria-label="a.nome">
              <span style="display: flex; justify-content: space-between; align-items: center; width: 100%">
                <b class="hc" style="font-size: 20px; letter-spacing: .14em">{{a.k}}</b>
                <span class="mut" style="font-size: 15px">{{a.nome}}</span>
              </span>
              <span class="mono" style="font-size: 46px; font-weight: 700; line-height: 1">{{a.final}}</span>
              <span class="mono" :style="`font-size: 15px; color: ${a.calcCor}`">{{a.calc}}</span>
              <span class="mono mut" style="font-size: 15px">{{a.mod}}</span>
            </button>
          </template>
        </div>
        <p class="mut" style="font-size: 15px">Ajustes da raça Humano (INT +2 · SAB +1 · FOR −1) entram na hora. Nenhum valor final passa de 17.</p>
        <div class="hr"></div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px">
          <a class="btn btn-s" href="/recrutamento/racas/maykr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>Recuar</a>
          <span style="flex: 1"></span>
          <template v-if="incompleto"><span class="c-alerta" style="font-size: 16px">Configuração instável: {{faltamTxt}}.</span></template>
          <template v-if="completo">
            <span class="c-praetor" style="font-size: 16px">Configuração estável.</span>
            <a class="btn btn-p btn-lg" href="/combatentes">Selar escolha</a>
          </template>
          <template v-if="incompleto"><button class="btn btn-p btn-lg" disabled>Selar escolha</button></template>
        </div>
      </section>

      <aside class="pn metal e-sangue" style="--cut: 20px; flex: 1 1 340px; max-width: 420px; padding: 20px; display: flex; flex-direction: column; gap: 16px" aria-label="HUD do combatente">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
          <span class="eb" style="color: var(--osso)">HUD do combatente</span>
          <span class="mono c-praetor" style="font-size: 14px">● RECALCULANDO</span>
        </div>
        <div style="display: flex; gap: 14px; align-items: center">
          <div class="mira m-ouro" style="--ml: 12px; width: 76px; height: 92px; flex: none; overflow: hidden"><img class="img" src="/img/humanos.jpg" alt="Retrato de Rhea Vance" style="transform: scale(2.6); transform-origin: 22% 54%"></div>
          <div style="display: flex; flex-direction: column; gap: 4px; min-width: 0">
            <b class="hc" style="font-size: 26px">Rhea Vance</b>
            <span class="mut" style="font-size: 16px">Humana · Fuzileira UAC · Terra</span>
            <span class="mono" style="font-size: 14px">NÍVEL 1 · SOBE A 3 NO PASSO 7</span>
          </div>
        </div>
        <button class="sbar" @click="verPV" :style="`background: transparent; border: 1px solid ${bPV}; padding: 8px; cursor: pointer; text-align: left`">
          <span class="k">PV</span><span class="trk lg"><b style="width: 100%"></b></span><span class="v">{{pv}} / {{pv}}</span>
        </button>
        <button class="sbar" @click="verPEP" :style="`background: transparent; border: 1px solid ${bPEP}; padding: 8px; cursor: pointer; text-align: left; margin-top: -10px`">
          <span class="k">PEP</span><span class="trk pep"><b style="width: 100%"></b></span><span class="v">{{pep}} / {{pep}}</span>
        </button>
        <div style="display: grid; grid-template-columns: auto repeat(2, minmax(0, 1fr)); gap: 10px; align-items: stretch">
          <button @click="verCA" :aria-label="`Classe de Armadura ${ca}`" :style="`background: transparent; border: 1px solid ${bCA}; padding: 6px; cursor: pointer`"><span class="shield"><b>{{ca}}</b><span>CA</span></span></button>
          <div class="at" style="justify-content: center"><span class="k">DESL.</span><span class="v">9 m</span></div>
          <button class="at" @click="verINI" :style="`justify-content: center; cursor: pointer; border-color: ${bINI}`"><span class="k">INICIATIVA</span><span class="v">{{ini}}</span></button>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px">
          <template v-for="(h, h_i) in hud" :key="h_i">
            <div class="at"><span class="k">{{h.k}}</span><span class="v">{{h.v}}</span><span class="m">{{h.m}}</span></div>
          </template>
        </div>
        <div class="rc" style="max-width: none; margin-top: 4px" role="note">
          <h5>{{regraT}}</h5>
          <p>{{regraP}}</p>
          <div class="src">{{regraS}}</div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px">
          <span class="eb">Avisos</span>
          <span :style="`font-size: 15px; color: ${avisoCor}`">{{aviso}}</span>
        </div>
      </aside>
    </div>
  </main>
</div>
</template>
