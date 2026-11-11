<script>
import { DCLogic, artboard } from '@/lib/dc'

class Component extends DCLogic {
  constructor(props) { super(props); this.state = { sel: 'arc', luz: 'inferno', aba: 'lore', auto: true }; }
  renderVals() {
    const s = this.state;
    const E = {
      arc: {
        nome: 'ARC Mech', img: '/img/arc-mech.jpg', epiteto: 'Alta como uma catedral. Os registros de projeto foram apagados.',
        lore: ['Uma armadura de combate colossal cujos registros foram apagados dos arquivos da UAC. As placas do casco têm o brasão da Coalizão de Resistência Armada, mas há pedaços de liga que nenhum engenheiro humano identifica.', 'Alguns pilotos juram ouvir algo respirando dentro do reator.'],
        taticas: ['Coloca o piloto na mesma escala dos maiores horrores do Inferno: titãs, demônios do tamanho de prédios, fortalezas inteiras.', 'Quem pode pilotar: todos. O ARC aceita qualquer piloto que sobreviva à conexão.'],
        pontos: [{ nome: 'Reator', x: '50%', y: '44%', cor: '#FF6A5C', leg: ['Reator', 'Algo respira aqui dentro. Ponto fraco ainda não descoberto.'] }, { nome: 'Punho blindado', x: '72%', y: '64%', cor: '#C9962A', leg: ['Punho blindado', 'Golpes de escala colossal contra titãs e muralhas.'] }, { nome: 'Casco ARC', x: '36%', y: '30%', cor: '#C9962A', leg: ['Casco ARC', 'Brasão da Coalizão sobre uma liga desconhecida.'] }]
      },
      serrat: {
        nome: 'Serrat', img: '/img/serrat.jpg', epiteto: 'O dragão de guerra dos Sentinelas da Noite.',
        lore: ['Um antigo dragão de guerra, moldado para servir de montaria e companheiro dos Sentinelas da Noite. Serrat não é conquistado por dominação, mas por respeito e honra compartilhada em batalha.', 'Ninguém sabe quantas guerras ele atravessou, nem o que restou da sua lealdade depois da queda de Argent D’Nur.'],
        taticas: ['Leva o cavaleiro aos céus e enfrenta naves de guerra infernais. O arreio carrega canhões que o cavaleiro dispara em voo.', 'Só Sentinelas e Humanos montam. Ele não é invocado: aparece quando a história precisa dele.'],
        pontos: [{ nome: 'Arreio de canhões', x: '58%', y: '40%', cor: '#C9962A', leg: ['Arreio de canhões', 'O cavaleiro dispara durante o voo.'] }, { nome: 'Asas', x: '30%', y: '34%', cor: '#C9962A', leg: ['Asas', 'Cruza distâncias impossíveis para quem luta a pé.'] }]
      }
    };
    const LUZ = {
      inferno: { nome: 'Inferno', palco: 'radial-gradient(60% 55% at 50% 62%, rgba(226,88,34,.38), rgba(80,10,8,.5) 55%, #070605 85%)', anel: 'rgba(226,88,34,.85)' },
      marte: { nome: 'Marte', palco: 'radial-gradient(60% 55% at 50% 62%, rgba(196,110,60,.34), rgba(70,30,15,.5) 55%, #070605 85%)', anel: 'rgba(214,140,80,.85)' },
      urdak: { nome: 'Urdak', palco: 'radial-gradient(60% 55% at 50% 62%, rgba(127,214,255,.32), rgba(10,50,70,.5) 55%, #050708 85%)', anel: 'rgba(127,214,255,.85)' }
    };
    const e = E[s.sel], l = LUZ[s.luz];
    const ABAS = [['lore', 'Lore'], ['taticas', 'Táticas conhecidas'], ['fraco', 'Ponto Fraco']];
    const txt = s.aba === 'taticas' ? e.taticas : e.lore;
    const p0 = e.pontos[0].leg;
    return {
      crumb: e.nome.toUpperCase(), nome: e.nome, img: e.img, epiteto: e.epiteto, categoria: 'Colossos',
      palco: l.palco, anel: l.anel,
      holoCls: s.auto ? 'holo' : '',
      pontos: e.pontos,
      legT: p0[0], legP: p0[1],
      autoCls: s.auto ? 'on' : '', autoAria: s.auto ? 'true' : 'false', alternaAuto: () => this.setState({ auto: !s.auto }),
      luzes: Object.keys(LUZ).map(k => ({ nome: LUZ[k].nome, sel: s.luz === k ? 'true' : 'false', bg: s.luz === k ? 'rgba(179,32,27,.3)' : 'transparent', borda: s.luz === k ? '#B3201B' : 'rgba(232,220,200,.26)', click: () => this.setState({ luz: k }) })),
      abas: ABAS.map(a => ({ nome: a[1], cls: s.aba === a[0] ? 'on' : '', sel: s.aba === a[0] ? 'true' : 'false', click: () => this.setState({ aba: a[0] }) })),
      abaTexto: s.aba !== 'fraco', abaFraco: s.aba === 'fraco',
      texto1: txt[0], texto2: txt[1],
      arcSel: s.sel === 'arc' ? 'true' : 'false', serratSel: s.sel === 'serrat' ? 'true' : 'false',
      arcBorda: s.sel === 'arc' ? '#B3201B' : 'rgba(232,220,200,.14)', serratBorda: s.sel === 'serrat' ? '#B3201B' : 'rgba(232,220,200,.14)',
      verArc: () => this.setState({ sel: 'arc' }), verSerrat: () => this.setState({ sel: 'serrat' })
    };
  }
}

export default artboard(Component, {})
</script>

<template>
<div class="pa pg">
  <div class="atmo"></div>

  

  <main class="wrap z" style="padding-top: 20px; padding-bottom: 40px; display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch">
    <aside style="flex: 1 1 260px; max-width: 300px; display: flex; flex-direction: column; gap: 16px" aria-label="Categorias">
      <nav class="crumbs" aria-label="Caminho"><a href="/">TERMINAL</a><span>›</span><span>CODEX</span><span>›</span><b>{{crumb}}</b></nav>
      <h1 class="dsp" style="font-size: 52px">Codex</h1>
      <ul style="display: flex; flex-direction: column; gap: 2px">
        <li><a href="#" style="display: flex; justify-content: space-between; min-height: 44px; align-items: center; padding: 0 12px; color: var(--cinza)"><span style="font-weight: 700; font-size: 16px; letter-spacing: .12em; text-transform: uppercase">Demônios</span><span class="mono" style="font-size: 14px">4/12</span></a></li>
        <li><a href="#" style="display: flex; justify-content: space-between; min-height: 44px; align-items: center; padding: 0 12px; color: var(--cinza)"><span style="font-weight: 700; font-size: 16px; letter-spacing: .12em; text-transform: uppercase">Maykr</span><span class="mono" style="font-size: 14px">0/5</span></a></li>
        <li><a href="#" style="display: flex; justify-content: space-between; min-height: 44px; align-items: center; padding: 0 12px; color: var(--cinza)"><span style="font-weight: 700; font-size: 16px; letter-spacing: .12em; text-transform: uppercase">UAC</span><span class="mono" style="font-size: 14px">2/6</span></a></li>
        <li><a href="#" aria-current="page" style="display: flex; justify-content: space-between; min-height: 44px; align-items: center; padding: 0 12px; background: rgba(179,32,27,.16); box-shadow: inset 2px 0 0 var(--uac)"><span style="font-weight: 700; font-size: 16px; letter-spacing: .12em; text-transform: uppercase">Colossos</span><span class="mono" style="font-size: 14px">2/4</span></a></li>
        <li><a href="#" style="display: flex; justify-content: space-between; min-height: 44px; align-items: center; padding: 0 12px; color: var(--cinza)"><span style="font-weight: 700; font-size: 16px; letter-spacing: .12em; text-transform: uppercase">Aliados</span><span class="mono" style="font-size: 14px">1/3</span></a></li>
        <li><a href="#" style="display: flex; justify-content: space-between; min-height: 44px; align-items: center; padding: 0 12px; color: var(--cinza)"><span style="font-weight: 700; font-size: 16px; letter-spacing: .12em; text-transform: uppercase">Combatentes do grupo</span><span class="mono" style="font-size: 14px">3/3</span></a></li>
      </ul>
      <div class="hr"></div>
      <span class="eb">Colossos</span>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
        <button @click="verArc" :aria-pressed="arcSel" class="pn" :style="`--edge: ${arcBorda}; height: 104px; border: 0; padding: 0; display: flex; flex-direction: column; justify-content: flex-end; cursor: pointer; text-align: left`">
          <img class="img" src="/img/arc-mech.jpg" alt="" style="position: absolute; inset: 0"><span class="fade-b"></span>
          <b class="hc" style="position: relative; font-size: 16px; padding: 8px">ARC Mech</b>
        </button>
        <button @click="verSerrat" :aria-pressed="serratSel" class="pn" :style="`--edge: ${serratBorda}; height: 104px; border: 0; padding: 0; display: flex; flex-direction: column; justify-content: flex-end; cursor: pointer; text-align: left`">
          <img class="img" src="/img/serrat.jpg" alt="" style="position: absolute; inset: 0"><span class="fade-b"></span>
          <b class="hc" style="position: relative; font-size: 16px; padding: 8px">Serrat</b>
        </button>
        <div class="pn static" style="height: 104px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px" aria-label="Entrada bloqueada">
          <svg width="56" height="52" viewBox="0 0 56 52" aria-hidden="true" style="position: relative; filter: drop-shadow(0 0 6px rgba(179,32,27,.8))"><path d="M10 50V30l-6-6 8-14 10-4 6-6 6 6 10 4 8 14-6 6v20h-9V36h-18v14Z" fill="#050404" stroke="#FF6A5C" stroke-width="1"/></svg>
          <span class="corrupt" style="position: relative; font-size: 14px; letter-spacing: .06em">CORROMPIDO</span>
        </div>
        <div class="pn static" style="height: 104px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px" aria-label="Entrada bloqueada">
          <svg width="64" height="50" viewBox="0 0 64 50" aria-hidden="true" style="position: relative; filter: drop-shadow(0 0 6px rgba(179,32,27,.8))"><path d="M2 20 18 8l8 6 6-12 6 12 8-6 16 12-10 4-6 22H18l-6-22Z" fill="#050404" stroke="#FF6A5C" stroke-width="1"/></svg>
          <span class="corrupt" style="position: relative; font-size: 14px; letter-spacing: .06em">CORROMPIDO</span>
        </div>
      </div>
      <p class="mut" style="font-size: 14px">ARQUIVO CORROMPIDO · o Mestre libera quando a hora chegar.</p>
    </aside>

    <section style="flex: 999 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 12px" aria-label="Visualizador 3D">
      <div class="mira" :style="`--ml: 28px; position: relative; height: 640px; overflow: hidden; background: ${palco}; border: 1px solid var(--linha)`">
        <div :style="`position: absolute; left: 50%; bottom: 60px; width: 70%; height: 70px; transform: translateX(-50%); border-radius: 50%; border: 1px solid ${anel}; box-shadow: 0 0 40px ${anel}; opacity: .7`"></div>
        <div :style="`position: absolute; left: 50%; bottom: 72px; width: 46%; height: 40px; transform: translateX(-50%); border-radius: 50%; border: 1px dashed ${anel}; opacity: .6`"></div>
        <div :class="holoCls" style="position: absolute; inset: 40px 30px 80px">
          <img class="img" :src="img" :alt="`${nome}, prévia 2D`" style="object-fit: contain; -webkit-mask-image: radial-gradient(ellipse 62% 64% at 50% 50%, #000 52%, transparent 78%); mask-image: radial-gradient(ellipse 62% 64% at 50% 50%, #000 52%, transparent 78%)">
          <template v-for="(p, p_i) in pontos" :key="p_i">
            <button class="hs" :style="`left: ${p.x}; top: ${p.y}; --hc: ${p.cor}`" :aria-label="p.nome"></button>
          </template>
        </div>
        <div class="scan" style="opacity: .45"></div>
        <div style="position: absolute; left: 16px; top: 14px; display: flex; gap: 8px; align-items: center"><span class="tag dim">Prévia 2D</span><span class="mono mut" style="font-size: 14px">MODELO 3D NA FASE 4 · MESMO LAYOUT</span></div>
        <div style="position: absolute; right: 16px; top: 14px" class="rc" role="note"><h5>{{legT}}</h5><p style="font-size: 15px">{{legP}}</p></div>
        <span class="mono mut" style="position: absolute; left: 16px; bottom: 14px; font-size: 14px">ARRASTAR = GIRAR · ROLAR = ZOOM · BOTÃO DIREITO = MOVER</span>
      </div>
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
        <button class="ib" aria-label="Girar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg></button>
        <button class="ib" aria-label="Aproximar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 21 21M10.5 8v5M8 10.5h5"/></svg></button>
        <button class="ib" aria-label="Mover"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3 9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg></button>
        <button class="ib" aria-label="Restaurar câmera"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4v6h6"/><path d="M4 10a8 8 0 1 1 2 7"/></svg></button>
        <button :class="`sw ${autoCls}`" @click="alternaAuto" :aria-pressed="autoAria" style="margin-left: 6px"><i></i>Girar sozinho</button>
        <span style="flex: 1"></span>
        <span class="eb">Luz</span>
        <div style="display: flex; gap: 4px" role="radiogroup" aria-label="Predefinição de luz">
          <template v-for="(l, l_i) in luzes" :key="l_i">
            <button role="radio" :aria-checked="l.sel" @click="l.click" :style="`min-height: 44px; padding: 0 14px; border: 1px solid ${l.borda}; background: ${l.bg}; color: var(--osso); font-weight: 700; font-size: 15px; letter-spacing: .12em; text-transform: uppercase; cursor: pointer`">{{l.nome}}</button>
          </template>
        </div>
      </div>
    </section>

    <aside class="pn metal e-sangue" style="--cut: 20px; flex: 1 1 320px; max-width: 380px; padding: 22px; display: flex; flex-direction: column; gap: 14px" aria-label="Arquivo">
      <span class="eb">Arquivo · {{categoria}}</span>
      <h2 class="dsp" style="font-size: 48px">{{nome}}</h2>
      <p class="lore" style="font-size: 16px; font-style: italic; color: #D9CDB8">{{epiteto}}</p>
      <div class="tabs" role="tablist">
        <template v-for="(a, a_i) in abas" :key="a_i">
          <button :class="`tab ${a.cls}`" role="tab" :aria-selected="a.sel" @click="a.click" style="padding: 0 12px">{{a.nome}}</button>
        </template>
      </div>
      <template v-if="abaTexto">
        <div class="lore" style="font-size: 17px; display: flex; flex-direction: column; gap: 12px">
          <p>{{texto1}}</p>
          <p>{{texto2}}</p>
        </div>
      </template>
      <template v-if="abaFraco">
        <div class="static" style="min-height: 220px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 20px; text-align: center; border: 1px solid var(--sangue)">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF6A5C" stroke-width="2" aria-hidden="true" style="position: relative"><path d="M6 11h12v10H6Z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
          <b class="hc glitch c-alerta" style="position: relative; font-size: 22px">Arquivo corrompido</b>
          <span style="position: relative; font-size: 15px">Liberado quando alguém descobrir em jogo.</span>
        </div>
      </template>
      <span style="flex: 1"></span>
      <span class="mono mut" style="font-size: 14px">Sem números de ficha. Estatísticas ficam com o Mestre.</span>
    </aside>
  </main>
</div>
</template>
