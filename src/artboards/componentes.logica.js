// Lógica do artboard Componentes, copiada do design sem alterações (só a exportação mudou para a ponte React).
import { DCLogic } from '@/lib/dc'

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

export default Component
