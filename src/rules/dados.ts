/**
 * Banco de dados do Protocolo Argent.
 * Textos: Guia do Combatente (público). Números: Manual do Sistema 2.0, caps. 2–9.
 * As telas nunca calculam nada: tudo passa por src/rules/motor.ts.
 */

export type Atr = 'FOR' | 'DES' | 'CON' | 'INT' | 'SAB' | 'CAR'
export const ATRS: Atr[] = ['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR']
export const NOME_ATR: Record<Atr, string> = {
  FOR: 'Força',
  DES: 'Destreza',
  CON: 'Constituição',
  INT: 'Inteligência',
  SAB: 'Sabedoria',
  CAR: 'Carisma',
}

export const CONJUNTO_PADRAO = [15, 14, 13, 12, 10, 8]
/** R-2.2 · custo da compra de 27 pontos */
export const CUSTO_COMPRA: Record<number, number> = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }

// ───────────────────────────── perícias
export interface Pericia {
  id: string
  nome: string
  atr: Atr
}
export const PERICIAS: Pericia[] = [
  { id: 'acrobacia', nome: 'Acrobacia', atr: 'DES' },
  { id: 'adestrar', nome: 'Adestrar Criaturas', atr: 'SAB' },
  { id: 'atletismo', nome: 'Atletismo', atr: 'FOR' },
  { id: 'atuacao', nome: 'Atuação', atr: 'CAR' },
  { id: 'enganacao', nome: 'Enganação', atr: 'CAR' },
  { id: 'furtividade', nome: 'Furtividade', atr: 'DES' },
  { id: 'historia', nome: 'História', atr: 'INT' },
  { id: 'intimidacao', nome: 'Intimidação', atr: 'CAR' },
  { id: 'intuicao', nome: 'Intuição', atr: 'SAB' },
  { id: 'investigacao', nome: 'Investigação', atr: 'INT' },
  { id: 'medicina', nome: 'Medicina', atr: 'SAB' },
  { id: 'ocultismo', nome: 'Ocultismo', atr: 'INT' },
  { id: 'percepcao', nome: 'Percepção', atr: 'SAB' },
  { id: 'persuasao', nome: 'Persuasão', atr: 'CAR' },
  { id: 'prestidigitacao', nome: 'Prestidigitação', atr: 'DES' },
  { id: 'sobrevivencia', nome: 'Sobrevivência', atr: 'SAB' },
  { id: 'tecnologia', nome: 'Tecnologia', atr: 'INT' },
  { id: 'xenobiologia', nome: 'Xenobiologia', atr: 'INT' },
]
export const PERICIA = Object.fromEntries(PERICIAS.map((p) => [p.id, p])) as Record<string, Pericia>
const TODAS = PERICIAS.map((p) => p.id)

// ───────────────────────────── origens
export type OrigemId = 'terra' | 'argent_dnur' | 'inferno' | 'urdak'
export interface Origem {
  id: OrigemId
  nome: string
  frase: string
  texto: string[]
  perguntas: string
  racas: string[]
  img: string
  chip: string
}
export const ORIGENS: Origem[] = [
  {
    id: 'terra',
    nome: 'Terra',
    frase: 'Cidades em ruínas sob a invasão; bases da UAC e a resistência humana.',
    texto: [
      'O berço da humanidade e o primeiro grande alvo da invasão. Vista do espaço, a Terra ainda é azul, mas um selo infernal arde sobre os continentes e as cidades queimam em pontos vermelhos visíveis da órbita.',
      'O que restou resiste: sobreviventes em abrigos, os soldados da Coalizão de Resistência Armada (ARC) e o que sobrou das instalações da UAC, que ainda mantém laboratórios, fábricas e as clínicas de reconstrução de onde saem os Ciborgues.',
    ],
    perguntas: 'Onde você estava quando o céu se abriu? Lutou com a ARC, trabalhou para a UAC ou só sobreviveu?',
    racas: ['humano', 'ciborgue'],
    img: '/img/terra.jpg',
    chip: '',
  },
  {
    id: 'argent_dnur',
    nome: "Argent D'Nur",
    frase: 'O mundo caído dos Sentinelas: fortalezas, juramentos, traição.',
    texto: [
      'Um mundo de montanhas geladas e vales cobertos de névoa verde, onde fortalezas-catedral de cúpulas de cobre se erguem sobre os penhascos. Foi o lar de uma civilização guerreira que tratava a honra como lei e a batalha como oração.',
      'A ruína veio de dentro: a traição de um dos seus abriu as portas para o Inferno. As fortalezas resistiram por eras, mas hoje muitas estão vazias, tomadas pelo silêncio e pelos demônios.',
    ],
    perguntas: 'Você treinou numa fortaleza da Ordem ou num posto de fronteira? Carrega a vergonha do Traidor ou jurou vingá-la?',
    racas: ['sentinela'],
    img: '/img/argent-dnur.jpg',
    chip: 'ouro',
  },
  {
    id: 'inferno',
    nome: 'Inferno',
    frase: 'Fornalhas de almas, carne e ferro; de onde os insurgentes fugiram.',
    texto: [
      'Um reino de fogo e ruínas sem fim. Rios de lava cortam cidades de pedra derretida, e torres de ossos sobem até um céu cor de brasa. Almas condenadas são colhidas e convertidas em energia.',
      'No Inferno não há lealdade, só hierarquia. Quem rompe o domínio dos Senhores vira caça dentro da própria casa.',
    ],
    perguntas: 'De qual fornalha ou legião você escapou? O que quebrou o domínio sobre a sua mente? Quem ainda está atrás de você?',
    racas: ['demonio'],
    img: '/img/inferno.jpg',
    chip: 'neg',
  },
  {
    id: 'urdak',
    nome: 'Urdak',
    frase: 'Cidade dourada dos Maykrs, governada pelo coro.',
    texto: [
      'A dimensão dos Maykrs: torres biomecânicas sobre um mar de luz turquesa, sob céus de nebulosas. Tudo vibra no coro de Urdak, o pensamento coletivo que une a espécie.',
      'Para um Maykr desgarrado, Urdak é ao mesmo tempo lar e prisão: um lugar perfeito demais, onde discordar do coro é o pior dos crimes.',
    ],
    perguntas: 'Por que você se desgarrou do coro? Ainda ouve as vozes de Urdak? Seu povo pode ser redimido?',
    racas: ['maykr'],
    img: '/img/urdak.jpg',
    chip: 'urdak',
  },
]
export const ORIGEM = Object.fromEntries(ORIGENS.map((o) => [o.id, o])) as Record<OrigemId, Origem>

// ───────────────────────────── raças
export type RacaId = 'humano' | 'sentinela' | 'maykr' | 'demonio' | 'ciborgue'
export interface Traco {
  nome: string
  resumo: string
  texto: string
}
export interface Raca {
  id: RacaId
  nome: string
  curto: string
  genero: [string, string] // masculino, feminino (para "Humana · Fuzileira")
  epiteto: string
  frase: string
  origem: OrigemId
  honra: number
  desl: number
  deslNota?: string
  ajustes: Partial<Record<Atr, number>>
  ajusteNota?: string
  pericias: string[]
  tipo: string
  tamanho: string
  idiomas: string
  intro: string
  lore: string[]
  fortes: Traco[]
  fracos: Traco[]
  combina: string[]
  comoJoga: string
  pergunta: string
  /** arte completa do pacote (com a faixa de legenda embaixo, quando houver) */
  img: string
  /** mesma arte sem a faixa de legenda: use onde o site põe o próprio título */
  imgArte: string
  imgPos: string
  /** cor de acento: classe de chip/borda e variável CSS */
  acento: { chip: string; borda: string; cor: string; rgb: string }
  icone: string
}

const AC = {
  aco: { chip: '', borda: 'e2', cor: 'var(--osso)', rgb: '232,220,200' },
  ouro: { chip: 'ouro', borda: 'e-ouro', cor: 'var(--ouro)', rgb: '201,150,42' },
  urdak: { chip: 'urdak', borda: 'e-urdak', cor: 'var(--urdak)', rgb: '127,214,255' },
  brasa: { chip: 'neg', borda: 'e-brasa', cor: 'var(--brasa)', rgb: '226,88,34' },
  praetor: { chip: 'praetor', borda: 'e-praetor', cor: 'var(--praetor)', rgb: '111,207,74' },
}

export const RACAS: Raca[] = [
  {
    id: 'humano',
    nome: 'Humano',
    curto: 'Humano',
    genero: ['Humano', 'Humana'],
    epiteto: 'Terra · UAC · Terrestre',
    frase: 'Versátil, proficiente em todas as Armas UAC; mente mortal diante dos grandes demônios.',
    origem: 'terra',
    honra: 0,
    desl: 9,
    ajustes: { INT: 2, SAB: 1, FOR: -1 },
    pericias: ['tecnologia'],
    tipo: 'Humanoide (humano)',
    tamanho: 'Médio · 1,50 a 2,00 m',
    idiomas: 'Comum e mais um',
    intro:
      'Os humanos da UAC construíram instalações em vários mundos e estudaram forças que ultrapassavam a ciência. Foi nessas pesquisas que abriram, sem querer, os portais por onde o Inferno entrou.',
    lore: [
      'Descendentes da humanidade que se espalhou pelas estrelas, os humanos da UAC (Union Aerospace Corporation) construíram instalações em vários mundos e estudaram forças que ultrapassavam a ciência.',
      'Não têm a força dos Sentinelas nem a luz dos Maykrs, mas compensam com armaduras avançadas, armas de fogo, implantes e uma teimosia que nenhum demônio consegue entender.',
    ],
    fortes: [
      { nome: 'Treinamento Tático UAC', resumo: 'Todas as Armas UAC (Leves, Táticas e Pesadas) e Tecnologia.', texto: 'Proficiência com todas as Armas UAC (Leves, Táticas e Pesadas) e na perícia Tecnologia. É a única raça que dispara a Chaingun e o Lança-Foguetes sem depender da classe.' },
      { nome: 'Habilidoso', resumo: 'Uma perícia a mais, à sua escolha.', texto: 'Você ganha proficiência em uma perícia à sua escolha, além de Tecnologia.' },
      { nome: 'Engenhoso', resumo: 'Inspiração a cada descanso longo; rerrola um TR falho.', texto: 'Você ganha Inspiração sempre que termina um descanso longo. Engenhosidade Resiliente: uma vez por descanso longo, quando falhar num teste de resistência, pode rolar de novo.' },
      { nome: 'Variante: Versátil', resumo: 'Troque INT +2 e SAB +1 por +1 em dois atributos e um talento.', texto: 'Em vez de Inteligência +2 e Sabedoria +1, escolha +1 em dois atributos diferentes e um talento. O −1 em Força permanece.' },
    ],
    fracos: [
      { nome: 'Carne Mortal', resumo: 'Força −1; nenhuma resistência a dano.', texto: 'Força −1 (já aplicado). Você não tem nenhuma resistência a dano por natureza.' },
      { nome: 'Mente Mortal', resumo: 'Desvantagem contra o medo de demônios Capitão ou superior.', texto: 'Desvantagem em testes de resistência para não ficar amedrontado por demônios de grau Capitão ou superior.' },
      { nome: 'Sem Afinidade Argent', resumo: 'Relíquias Argent não respondem às suas mãos.', texto: 'Relíquias Argent (Crisol, Martelo do Sentinela, Machado do Marauder) não respondem às suas mãos, e as runas do Escudo-Serra não ativam. O talento Toque de Argent remove essa restrição.' },
    ],
    combina: ['Fuzileiro UAC', 'Engenheiro Operacional', 'Médico de Campo', 'Infiltrador'],
    comoJoga: 'Você é o padrão de fogo do grupo: qualquer arma UAC funciona na sua mão. Escolha a classe pelo papel que falta na mesa e mantenha distância dos grandes demônios.',
    pergunta: 'Onde você estava quando o céu se abriu?',
    img: '/img/humanos.jpg',
    imgArte: '/img/humanos.jpg',
    imgPos: '50% 30%',
    acento: AC.aco,
    icone: 'M12 2 20 6.5v11L12 22l-8-4.5v-11ZM8 12h8M12 8v8',
  },
  {
    id: 'sentinela',
    nome: 'Sentinela da Noite',
    curto: 'Sentinela',
    genero: ['Sentinela', 'Sentinela'],
    epiteto: "Argent D'Nur · Guerreiros de Argent",
    frase: 'Força, juramento e relíquias; despreza armas de fogo.',
    origem: 'argent_dnur',
    honra: 1,
    desl: 9,
    ajustes: { FOR: 2, CON: 2, INT: -1 },
    pericias: ['atletismo', 'ocultismo'],
    tipo: 'Humanoide (sentinela)',
    tamanho: 'Médio · 1,70 a 2,10 m',
    idiomas: 'Comum e Argenta',
    intro:
      "Uma antiga civilização guerreira de Argent D'Nur, treinada desde cedo para defender seu reino contra o Inferno. Caíram por traição, mas continuam sendo símbolo de resistência, lealdade e dever.",
    lore: [
      "Os Sentinelas da Noite são uma antiga civilização guerreira de Argent D'Nur, um mundo de tradição militar, honra e disciplina. Formavam uma ordem que empunhava armas ancestrais e técnicas passadas de geração em geração.",
      'Sua civilização caiu por traição e pela corrupção dos próprios governantes. São ligados à energia Argent e a única raça capaz de empunhar suas relíquias desde o nascimento.',
    ],
    fortes: [
      { nome: 'Relíquia Ancestral', resumo: 'Começa com Crisol, Martelo do Sentinela ou Machado do Marauder.', texto: 'Você começa com uma Relíquia Argent à sua escolha: Crisol, Martelo do Sentinela ou Machado do Marauder, no estágio Despertar I.' },
      { nome: 'Lâmina Oculta', resumo: 'Vacilante a 25% dos PV para as suas Execuções.', texto: 'Você tem uma lâmina retrátil no pulso. Com ela, criaturas com 25% dos PV ou menos contam como Vacilantes para a sua Execução Gloriosa.' },
      { nome: 'Código das Lâminas', resumo: 'Ao executar ou derrubar corpo a corpo: recupera PEP.', texto: 'Uma vez por turno, ao realizar uma Execução Gloriosa ou derrubar uma criatura a 0 PV com um ataque corpo a corpo, você recupera PEP igual a seu modificador de Constituição + seu nível.' },
      { nome: 'Arma de Juramento', resumo: 'Crítico com 19–20 na arma escolhida.', texto: 'Escolha uma arma de corpo a corpo em que seja proficiente. Seus ataques com ela são acertos críticos com 19 ou 20.' },
      { nome: 'Treinamento da Ordem', resumo: 'Armas corpo a corpo, Relíquias, Armas de Cerco, escudos; Atletismo e Ocultismo.', texto: 'Proficiência com armas simples e marciais de corpo a corpo, Relíquias Argent, Armas de Cerco, escudos (incluindo o Escudo-Serra) e armaduras leves e médias. Proficiência em Atletismo e Ocultismo.' },
    ],
    fracos: [
      { nome: 'Desdém pela Pólvora', resumo: 'Nunca soma proficiência com Armas UAC.', texto: 'Você não tem proficiência com Armas UAC (Leves, Táticas e Pesadas), mesmo que sua classe conceda. Ainda pode dispará-las, mas sem somar o bônus de proficiência.' },
      { nome: 'Vigília Eterna', resumo: 'O descanso longo recupera só metade dos PV.', texto: 'Sentinelas não dormem: o descanso longo é uma vigília armada. Ao terminá-lo, você recupera apenas metade dos seus PV máximos.' },
      { nome: 'Honra Inflexível', resumo: 'Inteligência −1; desvantagem em Enganação.', texto: 'Inteligência −1 (já aplicado) e desvantagem em testes de Carisma (Enganação). Mentir não faz parte do código.' },
    ],
    combina: ['Berserker', 'Guardião Praetor', 'Punho de Argent', 'Bravio Ruin Slayer'],
    comoJoga: 'Feche a distância. Suas relíquias e a Lâmina Oculta transformam o corpo a corpo em recuperação de escudo; deixe as armas de fogo para quem as respeita.',
    pergunta: 'Estava lá quando as muralhas caíram?',
    img: '/img/pacote/r02-sentinela-da-noite.jpg',
    imgArte: '/img/pacote/sem-faixa/r02-sentinela-da-noite.jpg',
    imgPos: '50% 25%',
    acento: AC.ouro,
    icone: 'M12 2v15M8 17h8M12 17v5M9.5 6 12 2l2.5 4',
  },
  {
    id: 'maykr',
    nome: 'Maykr',
    curto: 'Maykr',
    genero: ['Maykr', 'Maykr'],
    epiteto: 'Urdak · Anjos de tecnologia dourada',
    frase: 'Levita, ouve o coro, cura ou fere com luz; frágil e fácil de achar.',
    origem: 'urdak',
    honra: 0,
    desl: 7.5,
    deslNota: 'levita · voo 9 m no 5º',
    ajustes: { INT: 2, CAR: 1, FOR: -1 },
    pericias: ['tecnologia', 'intuicao'],
    tipo: 'Celestial (humanoide)',
    tamanho: 'Médio · 1,80 a 2,20 m',
    idiomas: 'Comum e Urdakiano',
    intro:
      'Entidades biomecânicas que governaram dimensões ouvindo um só pensamento: o coro de Urdak. Um Maykr jogador é um desgarrado. Ainda ouve o coro, mas escolheu o próprio caminho.',
    lore: [
      'Os Maykrs são entidades biomecânicas de Urdak que governam dimensões com tecnologia dourada e um pensamento coletivo, o coro de Urdak. Por eras colheram a energia Argent das almas do Inferno, convencidos de que eram os escolhidos para decidir o destino de todos os mundos.',
      'Um Maykr desgarrado flutua a um palmo do chão, emite uma luz suave e sente nos ossos de metal a arrogância da sua espécie e o preço que ela cobrou.',
    ],
    fortes: [
      { nome: 'Levitação Constante', resumo: 'Ignora terreno difícil e não sofre dano de queda.', texto: 'Flutua a até 1,5 m do chão: ignora terreno difícil, não aciona placas de pressão e desce devagar, sem dano de queda. No 5º nível ganha voo de 9 m, que não funciona com armadura média ou pesada.' },
      { nome: 'Sintonia Espectral', resumo: 'Onda de luz em cone: fere ou cura 2d6.', texto: 'Com uma ação, cone de 4,5 m de luz dourada. Ferir: teste de Constituição (CD 8 + proficiência + Carisma), 2d6 de dano Argent. Curar: aliados no cone recuperam 2d6 PV. 3d6 no 6º, 4d6 no 11º, 5d6 no 16º. Uma vez por descanso curto.' },
      { nome: 'Mente Colmeia', resumo: 'Resiste a dano psíquico e a encantamentos.', texto: 'Vantagem para não ficar enfeitiçado e resistência a dano psíquico.' },
      { nome: 'Tecnologia Dourada', resumo: 'Tecnologia e Intuição; sintoniza o Unmaykr.', texto: 'Proficiência em Tecnologia e Intuição; sintoniza o Unmaykr sem as Chaves Empíreas.' },
    ],
    fracos: [
      { nome: 'Estrutura Etérea', resumo: 'Desvantagem em Força; sem armadura pesada.', texto: 'Força −1 (já aplicado), desvantagem em testes de Força e em testes de resistência de Força, e você não pode usar armadura pesada.' },
      { nome: 'Marcado pela Luz', resumo: 'Brilha sempre; demônios a 18 m sabem onde você está.', texto: 'Você emite penumbra dourada num raio de 3 m e não pode apagá-la. Desvantagem em Furtividade, e demônios a até 18 m sabem onde você está.' },
      { nome: 'Herança Maldita', resumo: 'Sentinelas e Insurgentes desconfiam de você.', texto: 'Desvantagem em testes de Carisma (Persuasão) com Sentinelas e Demônios Insurgentes até ganhar sua confiança em jogo.' },
    ],
    combina: ['Condutor Argent', 'Guitarrador Metalist', 'Engenheiro Operacional', 'Médico de Campo'],
    comoJoga: 'Fique atrás da linha de frente, cure em cone quando o grupo estiver cercado e lembre que você nunca se esconde: escolha onde vai ser visto.',
    pergunta: 'Por que você se desgarrou do coro?',
    img: '/img/pacote/r03-maykr.jpg',
    imgArte: '/img/pacote/sem-faixa/r03-maykr.jpg',
    imgPos: '50% 20%',
    acento: AC.urdak,
    icone: 'M12 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10ZM12 3v19M8 22h8',
  },
  {
    id: 'demonio',
    nome: 'Demônio Insurgente',
    curto: 'Demônio',
    genero: ['Demônio Insurgente', 'Demônio Insurgente'],
    epiteto: 'Inferno · Cria do Inferno renegada',
    frase: 'Linhagem Imp (fogo e agilidade) ou Cavaleiro (força e salto); pária.',
    origem: 'inferno',
    honra: -1,
    desl: 10.5,
    deslNota: 'visão abissal 18 m',
    ajustes: { CON: 1, CAR: -1 },
    ajusteNota: '+2 pela linhagem',
    pericias: ['intimidacao'],
    tipo: 'Corruptor (demônio)',
    tamanho: 'Médio · 1,50 a 2,40 m',
    idiomas: 'Infernal e Comum',
    intro:
      'Alguns demônios rompem o domínio psíquico dos Senhores do Inferno e descobrem algo que nenhum demônio deveria ter: vontade própria. São caçados como traidores e olhados com nojo por todos os outros.',
    lore: [
      'Podem ser Imps que escaparam de uma fornalha de almas ou híbridos de Cavaleiro Infernal que despertaram no meio de um massacre. Sem o comando dos seus mestres, descobrem algo que nenhum demônio deveria ter: vontade própria.',
      'Mesmo assim, lutam contra a horda, por vingança, por liberdade ou simplesmente porque gostam demais de matar demônios.',
    ],
    fortes: [
      { nome: 'Linhagem: Imp', resumo: 'Destreza +2, Bola de Fogo Infernal 1d10, escalada 6 m.', texto: 'Destreza +2. Bola de Fogo Infernal: ataque à distância (Destreza + proficiência, 18/54 m), 1d10 de fogo; 2d10 no 5º, 3d10 no 11º, 4d10 no 17º. Escalada de 6 m e proficiência em Acrobacia.' },
      { nome: 'Linhagem: Cavaleiro Infernal', resumo: 'Força +2, Salto Esmagador 2d6, Pele Couraçada (CA 13 + Des).', texto: 'Força +2. Salto Esmagador: uma vez por descanso curto, salte até 6 m; TR de Destreza (CD 8 + proficiência + Força) ou 2d6 explosivo e caído. Pele Couraçada: sem armadura, CA 13 + Destreza. Proficiência em Atletismo.' },
      { nome: 'Fúria do Inferno', resumo: 'Resistência a fogo; visão abissal 18 m.', texto: 'Resistência a dano de fogo. Você enxerga na escuridão, inclusive infernal, até 18 m.' },
      { nome: 'Garras e Chifres', resumo: 'Ataque desarmado 1d6 + Força; Intimidação.', texto: 'Seus ataques desarmados causam 1d6 + Força de dano de lâmina, e você é proficiente com eles. Proficiência em Intimidação.' },
    ],
    fracos: [
      { nome: 'Natureza Demoníaca', resumo: 'Conta como demônio; +1d6 ao sofrer dano Argent.', texto: 'Você conta como demônio para armas, poderes e efeitos. Uma vez por turno, quando sofre dano Argent, sofre 1d6 adicional.' },
      { nome: 'Pária', resumo: 'Carisma −1; desvantagem em Persuasão.', texto: 'Carisma −1 (já aplicado) e desvantagem em Persuasão com humanos, sentinelas e maykrs que saibam o que você é.' },
      { nome: 'Eco dos Senhores', resumo: 'A voz dos Comandantes ainda ecoa na sua cabeça.', texto: 'Desvantagem em testes de resistência para não ficar enfeitiçado ou amedrontado por demônios de grau Comandante ou superior.' },
    ],
    combina: ['Herege do Pacto', 'Bravio Ruin Slayer', 'Berserker', 'Infiltrador'],
    comoJoga: 'Imp: bata e suma, do alto das paredes. Cavaleiro: abra o combate caindo no meio da horda. Nos dois casos, fique longe de quem empunha Argent.',
    pergunta: 'De qual fornalha você escapou?',
    img: '/img/pacote/r04-demonio-insurgente.jpg',
    imgArte: '/img/pacote/sem-faixa/r04-demonio-insurgente.jpg',
    imgPos: '45% 25%',
    acento: AC.brasa,
    icone: 'M5 3c0 5 3 8 7 8s7-3 7-8M8 11v4l4 6 4-6v-4',
  },
  {
    id: 'ciborgue',
    nome: 'Ciborgue',
    curto: 'Ciborgue',
    genero: ['Ciborgue', 'Ciborgue'],
    epiteto: 'Terra · Unidade biomecânica UAC',
    frase: 'Blindado, carrega mais munição, recusa-se a cair uma vez; sofre com plasma.',
    origem: 'terra',
    honra: 0,
    desl: 9,
    ajustes: { CON: 2, CAR: -1 },
    ajusteNota: '+1 em Força ou Inteligência',
    pericias: ['tecnologia', 'percepcao'],
    tipo: 'Humanoide (constructo parcial)',
    tamanho: 'Médio · 1,60 a 2,10 m',
    idiomas: 'Comum e Binário UAC',
    intro:
      'Humanos ou Sentinelas que sofreram ferimentos letais e foram reconstruídos pela UAC. Metade carne, metade máquina, com um reator de emergência onde antes batia um coração.',
    lore: [
      'Humanos ou Sentinelas que sofreram ferimentos letais e foram reconstruídos pelo programa de reconstrução da UAC. Carregam placas no lugar de costelas, servos nas articulações e um reator de emergência onde antes batia um coração.',
      'Alguns lembram de quem eram; outros só têm registros de missão. Todos sabem que a corporação os considera patrimônio, e muitos lutam justamente para provar que ainda são gente.',
    ],
    fortes: [
      { nome: 'Chassi Operacional', resumo: '+1 na CA; resiste a toxina; imune a doenças.', texto: '+1 na CA, com ou sem armadura. Resistência a dano de toxina, vantagem contra envenenado e imunidade a doenças.' },
      { nome: 'Bateria de Emergência', resumo: 'Uma vez por descanso longo, fica com 1 PV em vez de cair.', texto: 'Uma vez por descanso longo, quando seus PV caírem a 0, você fica com 1 PV e solta uma descarga: 1d10 de plasma a 1,5 m; 2d10 no 6º, 3d10 no 11º, 4d10 no 16º.' },
      { nome: 'Reservatório Interno', resumo: '+1 nível de Bandoleira num tipo de munição.', texto: 'Escolha um tipo de munição (exceto Argent). Sua reserva máxima desse tipo sobe um nível de Bandoleira.' },
      { nome: 'Base Orgânica', resumo: 'Humana: Armas UAC Táticas. Sentinela: Relíquias Argent.', texto: 'Humana: proficiência com Armas UAC Táticas. Sentinela: proficiência com Relíquias Argent. Proficiência em Tecnologia e Percepção.' },
    ],
    fracos: [
      { nome: 'Sobrecarga', resumo: 'Plasma pode travar suas reações e seu deslocamento.', texto: 'Ao sofrer dano de plasma, TR de Constituição (CD 10 ou metade do dano, o que for maior). Se falhar, sem reações e deslocamento pela metade até o fim do seu próximo turno.' },
      { nome: 'Ruído de Servos', resumo: 'Desvantagem em Furtividade.', texto: 'Desvantagem em testes de Destreza (Furtividade).' },
      { nome: 'Peso Morto', resumo: 'Carisma −1; afunda em líquidos.', texto: 'Carisma −1 (já aplicado). Você afunda em líquidos e não consegue nadar sem equipamento de flutuação.' },
    ],
    combina: ['Fuzileiro UAC', 'Guardião Praetor', 'Engenheiro Operacional', 'Berserker'],
    comoJoga: 'Você é a parede que anda. Segure a linha, gaste a Bateria de Emergência sem medo e mantenha distância de qualquer coisa que dispare plasma.',
    pergunta: 'O que você lembra de antes da reconstrução?',
    img: '/img/pacote/r05-ciborgue.jpg',
    imgArte: '/img/pacote/sem-faixa/r05-ciborgue.jpg',
    imgPos: '50% 20%',
    acento: AC.praetor,
    icone: 'M4 4h16v16H4ZM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM12 4v5M12 15v5M4 12h5',
  },
]
export const RACA = Object.fromEntries(RACAS.map((r) => [r.id, r])) as Record<RacaId, Raca>

// ───────────────────────────── antecedentes (R-4.5)
export interface Antecedente {
  id: string
  nome: string
  pericias: [string, string]
}
export const ANTECEDENTES: Antecedente[] = [
  { id: 'acolito', nome: 'Acólito da Ordem Sentinela', pericias: ['intuicao', 'ocultismo'] },
  { id: 'tecnico', nome: 'Técnico da UAC', pericias: ['intuicao', 'persuasao'] },
  { id: 'musico', nome: 'Músico de Metal', pericias: ['acrobacia', 'atuacao'] },
  { id: 'golpista', nome: 'Golpista Corporativo', pericias: ['enganacao', 'prestidigitacao'] },
  { id: 'contrabandista', nome: 'Contrabandista de Argent', pericias: ['enganacao', 'furtividade'] },
  { id: 'sobrevivente', nome: 'Sobrevivente Isolado', pericias: ['medicina', 'ocultismo'] },
  { id: 'errante', nome: 'Errante dos Mundos', pericias: ['atletismo', 'sobrevivencia'] },
  { id: 'heroi', nome: 'Herói da Resistência', pericias: ['adestrar', 'sobrevivencia'] },
  { id: 'piloto', nome: 'Piloto de Nave', pericias: ['atletismo', 'percepcao'] },
  { id: 'linhagem', nome: "Linhagem de Argent D'Nur", pericias: ['historia', 'persuasao'] },
  { id: 'orfao', nome: 'Órfão da Invasão', pericias: ['furtividade', 'prestidigitacao'] },
  { id: 'cientista', nome: 'Cientista da UAC', pericias: ['historia', 'tecnologia'] },
  { id: 'fuzileiro_bg', nome: 'Fuzileiro da UAC', pericias: ['atletismo', 'intimidacao'] },
]
export const ANTECEDENTE = Object.fromEntries(ANTECEDENTES.map((a) => [a.id, a])) as Record<string, Antecedente>

// ───────────────────────────── armaduras (5.3)
export interface Armadura {
  id: string
  nome: string
  tipo: 'leve' | 'media' | 'pesada'
  base: number
  desMax: number | null // null = sem limite; 0 = Destreza não entra
  forMin?: number
}
export const ARMADURAS: Record<string, Armadura> = {
  couro: { id: 'couro', nome: 'Colete Balístico', tipo: 'leve', base: 11, desMax: null },
  couro_batido: { id: 'couro_batido', nome: 'Traje Tático Reforçado', tipo: 'leve', base: 12, desMax: null },
  camisao_malha: { id: 'camisao_malha', nome: 'Colete de Combate', tipo: 'media', base: 13, desMax: 2 },
  peitoral: { id: 'peitoral', nome: 'Peitoral de Assalto', tipo: 'media', base: 14, desMax: 2 },
  cota_de_malha: { id: 'cota_de_malha', nome: 'Armadura de Combate UAC', tipo: 'pesada', base: 16, desMax: 0, forMin: 13 },
}

// ───────────────────────────── arsenal (cap. 6 do Manual, resumido; armas novas pelo Guia, cap. 5)
export type CatArma = 'simples' | 'marcial' | 'uac_leve' | 'uac_tatica' | 'uac_pesada' | 'cerco' | 'reliquia' | 'racial' | 'suprema'
export type TipoMun = 'cartuchos' | 'balas' | 'celulas' | 'foguetes' | 'estacas' | 'nucleos' | 'argent'
export interface Arma {
  id: string
  nome: string
  cat: CatArma
  nivel: 'Inicial' | 'Médio' | 'Alto' | 'Relíquia' | 'Lendário'
  dano: string // "2d6"
  tipoDano: string
  /** distância usa DES; corpo a corpo usa FOR; acuidade usa o maior */
  uso: 'distancia' | 'corpo' | 'acuidade'
  alcance: string
  mun?: { tipo: TipoMun; gasto: number }
  nota?: string
  /** arte do pacote (fundo liso #1F2024) */
  img?: string
  /** miniatura de inventário, quando a arte da ficha é outra (Crisol: V01) */
  imgMini?: string
  semMod?: boolean
  /** arma de área: o alvo faz TR deste atributo contra 8 + prof + DES, em vez de jogada de ataque */
  tr?: Atr
}
const ARTE = (codigo: string) => `/img/pacote/${codigo}.jpg`
export const ARMAS: Record<string, Arma> = {
  pistola_uac: { id: 'pistola_uac', nome: 'Pistola UAC', cat: 'uac_leve', nivel: 'Inicial', dano: '1d8', tipoDano: 'plasma', uso: 'distancia', alcance: '18/54 m', nota: 'munição infinita · carregável (+1d8 se não se mover)', img: ARTE('a01-pistola-uac') },
  escopeta_combate: { id: 'escopeta_combate', nome: 'Escopeta de Combate', cat: 'uac_tatica', nivel: 'Inicial', dano: '2d6', tipoDano: 'balístico', uso: 'distancia', alcance: '9/27 m', mun: { tipo: 'cartuchos', gasto: 1 }, nota: '4d6 a até 1,5 m · cartuchos', img: ARTE('a02-escopeta-de-combate') },
  super_escopeta: { id: 'super_escopeta', nome: 'Super Escopeta', cat: 'uac_tatica', nivel: 'Médio', dano: '3d8', tipoDano: 'balístico', uso: 'distancia', alcance: '6/12 m', mun: { tipo: 'cartuchos', gasto: 2 }, nota: '+2d8 a até 1,5 m · recarga · 2 cartuchos', img: ARTE('a03-super-escopeta') },
  rifle_pesado: { id: 'rifle_pesado', nome: 'Rifle Pesado', cat: 'uac_tatica', nivel: 'Médio', dano: '2d6', tipoDano: 'balístico', uso: 'distancia', alcance: '24/72 m', mun: { tipo: 'balas', gasto: 3 }, nota: 'rajada · 3 balas', img: ARTE('a04-rifle-pesado') },
  rifle_plasma: { id: 'rifle_plasma', nome: 'Rifle de Plasma', cat: 'uac_tatica', nivel: 'Inicial', dano: '1d8', tipoDano: 'plasma', uso: 'distancia', alcance: '27/81 m', mun: { tipo: 'celulas', gasto: 1 }, nota: 'automática · Calor 4 · células', img: ARTE('a05-rifle-de-plasma') },
  chaingun: { id: 'chaingun', nome: 'Chaingun', cat: 'uac_pesada', nivel: 'Alto', dano: '3d6', tipoDano: 'balístico', uso: 'distancia', alcance: '18/54 m', mun: { tipo: 'balas', gasto: 3 }, nota: 'pesada (For 13) · Calor 3 · deslocamento −1,5 m', img: ARTE('a06-chaingun') },
  lanca_foguetes: { id: 'lanca_foguetes', nome: 'Lança-Foguetes', cat: 'uac_pesada', nivel: 'Alto', dano: '2d10', tipoDano: 'explosivo', uso: 'distancia', alcance: '36/108 m', mun: { tipo: 'foguetes', gasto: 1 }, nota: 'pesada (For 11) · explosão 2d6 (TR Des)', img: ARTE('a07-lanca-foguetes') },
  canhao_gauss: { id: 'canhao_gauss', nome: 'Canhão Gauss', cat: 'uac_pesada', nivel: 'Alto', dano: '3d10', tipoDano: 'balístico', uso: 'distancia', alcance: '45/135 m', mun: { tipo: 'celulas', gasto: 6 }, nota: 'pesada (For 13) · recarga · penetra até 3 criaturas em linha', img: ARTE('a08-canhao-gauss') },
  balista: { id: 'balista', nome: 'Balista', cat: 'uac_pesada', nivel: 'Alto', dano: '3d8', tipoDano: 'balístico', uso: 'distancia', alcance: '36/108 m', mun: { tipo: 'celulas', gasto: 3 }, nota: 'pesada (For 11) · recarga · penetra até 2 criaturas', img: ARTE('a09-balista') },
  retalhador: { id: 'retalhador', nome: 'Retalhador', cat: 'cerco', nivel: 'Inicial', dano: '1d8', tipoDano: 'balístico', uso: 'distancia', alcance: '24/72 m', mun: { tipo: 'estacas', gasto: 1 }, nota: 'automática · combate cerrado · estacas', img: ARTE('a10-retalhador') },
  empalador: { id: 'empalador', nome: 'Empalador', cat: 'cerco', nivel: 'Médio', dano: '2d10', tipoDano: 'balístico', uso: 'distancia', alcance: '45/135 m', mun: { tipo: 'estacas', gasto: 3 }, nota: 'recarga · precisão · 3 estacas', img: ARTE('a11-empalador') },
  acelerador: { id: 'acelerador', nome: 'Acelerador', cat: 'cerco', nivel: 'Inicial', dano: '1d6', tipoDano: 'plasma', uso: 'distancia', alcance: '24/72 m', mun: { tipo: 'celulas', gasto: 1 }, nota: 'automática · Calor 4 · cargas: +1d6 com 4 · dano dobrado contra escudos', img: ARTE('a12-acelerador') },
  ciclador: { id: 'ciclador', nome: 'Ciclador', cat: 'cerco', nivel: 'Médio', dano: '2d6', tipoDano: 'plasma', uso: 'distancia', alcance: '24/72 m', mun: { tipo: 'celulas', gasto: 2 }, nota: 'choque: TR Con ou perde a reação e metade do deslocamento (Alto ou inferior)', img: ARTE('a13-ciclador') },
  pulverizador: { id: 'pulverizador', nome: 'Pulverizador', cat: 'cerco', nivel: 'Médio', dano: '3d6', tipoDano: 'balístico', uso: 'distancia', alcance: 'cone de 4,5 m', mun: { tipo: 'estacas', gasto: 3 }, nota: 'esmaga-crânios · combate cerrado · metade no TR', img: ARTE('a14-pulverizador'), tr: 'DES' },
  devastador: { id: 'devastador', nome: 'Devastador', cat: 'cerco', nivel: 'Alto', dano: '1d8', tipoDano: 'balístico', uso: 'distancia', alcance: '18/54 m', mun: { tipo: 'estacas', gasto: 2 }, nota: 'automática · Calor 4 · +1d8 por turno seguido (máx. +2d8)', img: ARTE('a15-devastador') },
  chainshot: { id: 'chainshot', nome: 'Chainshot', cat: 'cerco', nivel: 'Médio', dano: '2d10', tipoDano: 'cinético', uso: 'distancia', alcance: '18/54 m', mun: { tipo: 'nucleos', gasto: 1 }, nota: 'carregável: 4d10 e empurra 3 m', img: ARTE('a16-chainshot') },
  lancador_granadas_cerco: { id: 'lancador_granadas_cerco', nome: 'Lançador de Granadas de Cerco', cat: 'cerco', nivel: 'Médio', dano: '3d8', tipoDano: 'explosivo', uso: 'distancia', alcance: 'ponto a até 27 m · explosão de 3 m', mun: { tipo: 'foguetes', gasto: 1 }, nota: 'quica atrás de cobertura · metade no TR', img: ARTE('a17-lancador-de-granadas-de-cerco'), tr: 'DES' },
  mangual: { id: 'mangual', nome: 'Mangual', cat: 'marcial', nivel: 'Médio', dano: '1d10', tipoDano: 'impacto', uso: 'corpo', alcance: 'corpo a corpo (3 m)', nota: 'alcance · 3 cargas de golpe', img: ARTE('a20-mangual') },
  manopla: { id: 'manopla', nome: 'Manopla de Poder', cat: 'marcial', nivel: 'Inicial', dano: '1d8', tipoDano: 'impacto', uso: 'corpo', alcance: 'corpo a corpo', nota: 'leve · arma de monge · 3 cargas de golpe', img: ARTE('a19-manopla-de-poder') },
  escudo_serra: { id: 'escudo_serra', nome: 'Escudo-Serra', cat: 'marcial', nivel: 'Inicial', dano: '1d6', tipoDano: 'lâmina', uso: 'corpo', alcance: 'corpo a corpo · 9/18 m', nota: 'escudo (+2 CA) · arremesso 2d6', img: ARTE('a18-escudo-serra') },
  maca_pavor: { id: 'maca_pavor', nome: 'Maça do Pavor', cat: 'marcial', nivel: 'Alto', dano: '2d8', tipoDano: 'impacto', uso: 'corpo', alcance: 'corpo a corpo', nota: 'pesada, duas mãos · carga: +2d8 por nível (máx. 3)', img: ARTE('a21-maca-do-pavor') },
  guitarra: { id: 'guitarra', nome: 'Guitarra de Batalha', cat: 'simples', nivel: 'Inicial', dano: '1d8', tipoDano: 'impacto', uso: 'corpo', alcance: 'corpo a corpo', nota: 'versátil 1d10' },
  adaga: { id: 'adaga', nome: 'Adaga ritual', cat: 'simples', nivel: 'Inicial', dano: '1d4', tipoDano: 'lâmina', uso: 'acuidade', alcance: 'corpo a corpo · 6/18 m', nota: 'leve · acuidade · arremesso' },
  faca: { id: 'faca', nome: 'Faca de combate', cat: 'simples', nivel: 'Inicial', dano: '1d4', tipoDano: 'lâmina', uso: 'acuidade', alcance: 'corpo a corpo · 6/18 m', nota: 'leve · acuidade' },
  lanca: { id: 'lanca', nome: 'Lança', cat: 'simples', nivel: 'Inicial', dano: '1d6', tipoDano: 'lâmina', uso: 'corpo', alcance: 'corpo a corpo · 6/18 m', nota: 'versátil 1d8 · arremesso' },
  lamina_oculta: { id: 'lamina_oculta', nome: 'Lâmina Oculta', cat: 'racial', nivel: 'Inicial', dano: '1d6', tipoDano: 'lâmina', uso: 'acuidade', alcance: 'corpo a corpo', nota: 'leve · acuidade · Vacilante a 25%', img: ARTE('a22-lamina-oculta') },
  garras: { id: 'garras', nome: 'Garras e Chifres', cat: 'racial', nivel: 'Inicial', dano: '1d6', tipoDano: 'lâmina', uso: 'corpo', alcance: 'corpo a corpo', nota: 'ataque desarmado' },
  bola_fogo: { id: 'bola_fogo', nome: 'Bola de Fogo Infernal', cat: 'racial', nivel: 'Inicial', dano: '1d10', tipoDano: 'fogo', uso: 'distancia', alcance: '18/54 m', nota: 'linhagem Imp · escala com o nível', semMod: true },
  crisol: { id: 'crisol', nome: 'Crisol', cat: 'reliquia', nivel: 'Relíquia', dano: '2d6', tipoDano: 'lâmina', uso: 'acuidade', alcance: 'corpo a corpo', nota: '+1d6 Argent contra demônios · 3 cargas · +3 iniciativa', img: ARTE('a23-crisol'), imgMini: ARTE('v01-crisol-isolado') },
  martelo: { id: 'martelo', nome: 'Martelo do Sentinela', cat: 'reliquia', nivel: 'Relíquia', dano: '2d6', tipoDano: 'impacto', uso: 'corpo', alcance: 'corpo a corpo · lançamento 9 m', nota: 'pesada · 5 cargas', img: ARTE('a24-martelo-do-sentinela') },
  machado: { id: 'machado', nome: 'Machado do Marauder', cat: 'reliquia', nivel: 'Relíquia', dano: '1d8', tipoDano: 'lâmina', uso: 'corpo', alcance: 'corpo a corpo · 6/18 m', nota: 'versátil 1d10 · arremesso · 2 cargas', img: ARTE('a25-machado-do-marauder') },
  bfg: { id: 'bfg', nome: 'BFG 9000', cat: 'suprema', nivel: 'Lendário', dano: '10d10', tipoDano: 'Argent', uso: 'distancia', alcance: 'projétil até 36 m · explosão de 6 m', mun: { tipo: 'argent', gasto: 1 }, nota: 'sintonização · destrói Alto ou inferior; Capitão: TR Con CD 18, 10d10; Comandante e General: 6d20', img: ARTE('a26-bfg-9000'), semMod: true },
  unmaykr: { id: 'unmaykr', nome: 'Unmaykr', cat: 'suprema', nivel: 'Lendário', dano: '2d8', tipoDano: 'Argent', uso: 'distancia', alcance: '45/135 m', mun: { tipo: 'argent', gasto: 1 }, nota: 'sintonização (Maykrs ou 6 Chaves Empíreas) · 1 carga ativa por 3 turnos: 3 raios por Ataque', img: ARTE('a27-unmaykr') },
  bfc: { id: 'bfc', nome: 'BFC', cat: 'suprema', nivel: 'Lendário', dano: '8d10', tipoDano: 'cinético', uso: 'distancia', alcance: 'linha de 36 m × 1,5 m', mun: { tipo: 'argent', gasto: 1 }, nota: 'sintonização · ignora resistências e PEP · destrói Alto ou inferior que falhar', img: ARTE('a28-bfc'), semMod: true, tr: 'DES' },
}

// ───────────────────────────── equipamentos e itens (Guia, cap. 6) · arte do pacote
export interface Item {
  id: string
  nome: string
  grupo: 'equipamento' | 'coletavel' | 'powerup' | 'melhoria'
  img: string
  texto: string
}
export const ITENS: Item[] = [
  { id: 'motosserra', nome: 'Motosserra', grupo: 'equipamento', img: ARTE('e01-motosserra'), texto: 'Mata uma criatura de grau Alto ou inferior e faz chover munição em você e nos aliados a até 3 m. Tanque de 3 galões.' },
  { id: 'lanca_chamas', nome: 'Lança-Chamas', grupo: 'equipamento', img: ARTE('e02-lanca-chamas'), texto: 'Ombro · cone de 4,5 m: 1d4 de fogo e em chamas. Acertar quem queima devolve PEP. Ciclo 5–6.' },
  { id: 'granada_frag', nome: 'Granada de Fragmentação', grupo: 'equipamento', img: ARTE('e03-granada-de-fragmentacao'), texto: 'Ombro · esfera de 3 m a até 18 m: 3d6 explosivo, metade no TR de Destreza. Ciclo 5–6.' },
  { id: 'bomba_gelo', nome: 'Bomba de Gelo', grupo: 'equipamento', img: ARTE('e04-bomba-de-gelo'), texto: 'Ombro · esfera de 3 m: TR de Constituição ou fica congelado. Acertar quem está congelado cura. Ciclo 5–6.' },
  { id: 'soco_sangue', nome: 'Soco de Sangue', grupo: 'equipamento', img: ARTE('e05-soco-de-sangue'), texto: 'Melhoria do traje: cada Execução enche a manopla. 3d8 de impacto no alvo e 2d8 a até 1,5 m.' },
  { id: 'fragmento_armadura', nome: 'Fragmento de Armadura', grupo: 'coletavel', img: ARTE('c01-fragmento-de-armadura'), texto: '+1d4 PEP. Cai de inimigos atingidos pela Fissura no Solo ou mortos pelo Mangual.' },
  { id: 'placa_armadura', nome: 'Placa de Armadura', grupo: 'coletavel', img: ARTE('c02-placa-de-armadura'), texto: '+50% do PEP máximo.' },
  { id: 'megarmadura', nome: 'Megarmadura', grupo: 'coletavel', img: ARTE('c03-megarmadura'), texto: 'PEP ao máximo e +25% acima dele até o fim do combate.' },
  { id: 'estimulante', nome: 'Estimulante', grupo: 'coletavel', img: ARTE('c04-estimulante'), texto: '+10% dos PV máximos.' },
  { id: 'kit_medico', nome: 'Kit Médico', grupo: 'coletavel', img: ARTE('c05-kit-medico'), texto: '+25% dos PV máximos.' },
  { id: 'megassaude', nome: 'Megassaúde', grupo: 'coletavel', img: ARTE('c06-megassaude'), texto: '+100% dos PV máximos; o excedente vira PV temporários (até 25% do máximo).' },
  { id: 'municao_p', nome: 'Pacote de Munição P', grupo: 'coletavel', img: ARTE('c07-pacote-de-municao-p'), texto: 'Munição conforme a tabela do capítulo 2. Cai de inimigos de grau baixo.' },
  { id: 'municao_m', nome: 'Pacote de Munição M', grupo: 'coletavel', img: ARTE('c08-pacote-de-municao-m'), texto: 'Munição conforme a tabela do capítulo 2. Cai de inimigos de grau médio.' },
  { id: 'municao_g', nome: 'Pacote de Munição G', grupo: 'coletavel', img: ARTE('c09-pacote-de-municao-g'), texto: 'Munição conforme a tabela do capítulo 2. Cai de inimigos de grau alto.' },
  { id: 'galao', nome: 'Galão de Combustível', grupo: 'coletavel', img: ARTE('c10-galao-de-combustivel'), texto: '+1 galão na motosserra.' },
  { id: 'bateria_argent', nome: 'Bateria Argent', grupo: 'coletavel', img: ARTE('c11-bateria-argent'), texto: '+1 carga de relíquia ou uma CCA de nível 1 a 3.' },
  { id: 'furia', nome: 'Fúria (Berserk)', grupo: 'powerup', img: ARTE('p01-furia-berserk'), texto: '3 rodadas: deslocamento +3 m; desarmado e Manopla causam 4d10 + For; cada abate devolve 1d6 PV.' },
  { id: 'dano_quadruplo', nome: 'Dano Quádruplo', grupo: 'powerup', img: ARTE('p02-dano-quadruplo'), texto: '1 rodada: todo o dano das suas armas é multiplicado por 4.' },
  { id: 'invulnerabilidade', nome: 'Invulnerabilidade', grupo: 'powerup', img: ARTE('p03-invulnerabilidade'), texto: '2 rodadas: você não sofre dano de nenhuma fonte.' },
  { id: 'cristal_sentinela', nome: 'Cristal Sentinela', grupo: 'melhoria', img: ARTE('m01-cristal-sentinela'), texto: '+5 PV máximos, +5 PEP máximo ou +1 nível de Bandoleira (exceto Argent).' },
  { id: 'bandoleira_1', nome: 'Bandoleira I', grupo: 'melhoria', img: ARTE('m02-bandoleira-i'), texto: 'Reserva de um tipo de munição sobe para o primeiro nível de Bandoleira.' },
  { id: 'bandoleira_2', nome: 'Bandoleira II', grupo: 'melhoria', img: ARTE('m03-bandoleira-ii'), texto: 'Reserva de um tipo de munição sobe para o segundo nível de Bandoleira (máximo).' },
  { id: 'ficha_praetor', nome: 'Ficha Praetor', grupo: 'melhoria', img: ARTE('m04-ficha-praetor'), texto: 'Aprimora o traje Praetor. Recebida no Interlúdio dos níveis 4, 8, 12, 16 e 20.' },
  { id: 'drone_campo', nome: 'Drone de Campo', grupo: 'melhoria', img: ARTE('m05-drone-de-campo'), texto: 'Instala um mod numa arma UAC. Recebido no Interlúdio dos níveis 3, 6, 9, 12, 15 e 18.' },
]
export const ITEM = Object.fromEntries(ITENS.map((i) => [i.id, i])) as Record<string, Item>

// ───────────────────────────── colossos de guerra (Guia, cap. 6: sem números para os jogadores)
export interface Colosso {
  id: 'serrat' | 'arc'
  nome: string
  epiteto: string
  img: string
  lore: [string, string]
  taticas: [string, string]
  pontos: { nome: string; x: string; y: string; cor: string; texto: string }[]
}
export const COLOSSOS: Colosso[] = [
  {
    id: 'serrat', nome: 'Serrat', epiteto: 'O dragão de guerra dos Sentinelas da Noite.', img: ARTE('g01-serrat-o-dragao-de-guerra'),
    lore: ['Um antigo dragão de guerra, moldado para servir de montaria e companheiro dos Sentinelas da Noite. Serrat não é conquistado por dominação, mas por respeito e honra compartilhada em batalha.', 'Ninguém sabe quantas guerras ele atravessou, nem o que restou da sua lealdade depois da queda de Argent D’Nur.'],
    taticas: ['Leva o cavaleiro aos céus e enfrenta naves de guerra infernais. O arreio carrega canhões que o cavaleiro dispara em voo.', 'Só Sentinelas e Humanos montam. Ele não é invocado: aparece quando a história precisa dele. Dizem que só se curva a quem tem honra.'],
    pontos: [
      { nome: 'Arreio de canhões', x: '50%', y: '38%', cor: '#C9962A', texto: 'O cavaleiro dispara durante o voo.' },
      { nome: 'Asas', x: '18%', y: '28%', cor: '#C9962A', texto: 'Cruza distâncias impossíveis para quem luta a pé.' },
      { nome: 'Garras blindadas', x: '45%', y: '80%', cor: '#C9962A', texto: 'Moldado para a guerra: placas de liga sobre as escamas.' },
    ],
  },
  {
    id: 'arc', nome: 'ARC Mech', epiteto: 'Alta como uma catedral. Os registros de projeto foram apagados.', img: ARTE('g02-arc-mech'),
    lore: ['Uma armadura de combate colossal cujos registros foram apagados dos arquivos da UAC. As placas do casco têm o brasão da Coalizão de Resistência Armada, mas há pedaços de liga que nenhum engenheiro humano identifica.', 'Alguns pilotos juram ouvir algo respirando dentro do reator.'],
    taticas: ['Coloca o piloto na mesma escala dos maiores horrores do Inferno: titãs, demônios do tamanho de prédios, fortalezas inteiras.', 'Quem pode pilotar: todos. O ARC aceita qualquer piloto que sobreviva à conexão.'],
    pontos: [
      { nome: 'Reator', x: '55%', y: '42%', cor: '#FF6A5C', texto: 'Algo respira aqui dentro. Ponto fraco ainda não descoberto.' },
      { nome: 'Punho blindado', x: '78%', y: '58%', cor: '#C9962A', texto: 'Golpes de escala colossal contra titãs e muralhas.' },
      { nome: 'Armamento pesado', x: '26%', y: '55%', cor: '#7FD6FF', texto: 'Acoplado ao chassi. As regras da fase colossal ficam com o Mestre.' },
    ],
  },
]
export const RELIQUIAS = ['crisol', 'martelo', 'machado']

/** R-7.1 · reserva por nível de Bandoleira (0, I, II) */
export const MUNICAO: Record<TipoMun, { nome: string; reserva: [number, number, number] }> = {
  cartuchos: { nome: 'Cartuchos', reserva: [30, 40, 50] },
  balas: { nome: 'Balas', reserva: [90, 135, 180] },
  celulas: { nome: 'Células', reserva: [60, 90, 120] },
  foguetes: { nome: 'Foguetes', reserva: [8, 12, 16] },
  estacas: { nome: 'Estacas', reserva: [60, 90, 120] },
  nucleos: { nome: 'Núcleos', reserva: [10, 15, 20] },
  argent: { nome: 'Argent', reserva: [3, 3, 3] },
}
export const TIPOS_MUN = Object.keys(MUNICAO) as TipoMun[]

// ───────────────────────────── estilos de combate
export const ESTILOS: Record<string, { nome: string; texto: string }> = {
  defesa: { nome: 'Defesa', texto: '+1 na CA enquanto usar armadura.' },
  arquearia: { nome: 'Arquearia', texto: '+2 nas jogadas de ataque com armas à distância.' },
  duelismo: { nome: 'Duelismo', texto: '+2 no dano corpo a corpo com uma arma numa mão.' },
  protecao: { nome: 'Proteção', texto: 'Com escudo, reação para impor desvantagem num ataque contra um aliado a 1,5 m.' },
}

// ───────────────────────────── células Argent (R-7.5)
const COMPLETO = ['2', '3', '4·2', '4·3', '4·3·2', '4·3·3', '4·3·3·1', '4·3·3·2', '4·3·3·3·1', '4·3·3·3·2', '4·3·3·3·2·1', '4·3·3·3·2·1', '4·3·3·3·2·1·1', '4·3·3·3·2·1·1', '4·3·3·3·2·1·1·1', '4·3·3·3·2·1·1·1', '4·3·3·3·2·1·1·1·1', '4·3·3·3·3·1·1·1·1', '4·3·3·3·3·2·1·1·1', '4·3·3·3·3·2·2·1·1']
const MEIO = ['', '2', '3', '3', '4·2', '4·2', '4·3', '4·3', '4·3·2', '4·3·2', '4·3·3', '4·3·3', '4·3·3·1', '4·3·3·1', '4·3·3·2', '4·3·3·2', '4·3·3·3·1', '4·3·3·3·1', '4·3·3·3·2', '4·3·3·3·2']
const TERCO = ['', '', '2', '3', '3', '3', '4·2', '4·2', '4·2', '4·3', '4·3', '4·3', '4·3·2', '4·3·2', '4·3·2', '4·3·3', '4·3·3', '4·3·3', '4·3·3·1', '4·3·3·1']
const PACTO = ['1 × 1º', '2 × 1º', '2 × 2º', '2 × 2º', '2 × 3º', '2 × 3º', '2 × 4º', '2 × 4º', '2 × 5º', '2 × 5º', '3 × 5º', '3 × 5º', '3 × 5º', '3 × 5º', '3 × 5º', '3 × 5º', '4 × 5º', '4 × 5º', '4 × 5º', '4 × 5º']
export const CCA = { completo: COMPLETO, meio: MEIO, terco: TERCO, pacto: PACTO }
export type TipoConj = keyof typeof CCA

// ───────────────────────────── classes (cap. 8)
export type ClasseId =
  | 'berserker' | 'guitarrador' | 'herege' | 'medico' | 'biomante' | 'condutor'
  | 'fuzileiro' | 'infiltrador' | 'engenheiro' | 'punho' | 'guardiao' | 'bravio'

export interface Classe {
  id: ClasseId
  nome: string
  genero: [string, string]
  frase: string
  papel: string
  dv: 6 | 8 | 10 | 12
  tr: [Atr, Atr]
  principal: Atr[]
  /** ordem sugerida para o conjunto padrão (maior → menor) */
  sugestao: Atr[]
  nPericias: number
  pericias: string[]
  armasTxt: string
  profArmas: CatArma[]
  profExtras: string[]
  armadura: string | null
  escudo: boolean
  defesaEspecial?: 'calejada' | 'sem_armadura_sab'
  kit: string[]
  kitTxt: string
  conj?: { tipo: TipoConj; atr: Atr; desde: number; modo: string; subclasse?: string; truques?: number[]; conhecidas?: number[] }
  subclasses: { nivel: number; rotulo: string; opcoes: string[] }
  estilo?: number // nível em que escolhe Estilo de Combate
  especializacao?: number[] // níveis em que ganha 2 Especializações
  ivh: number[]
  gancho: { nome: string; texto: string }
  niveis: Record<number, string>
  icone: string
  /** arte K01–K12 do pacote (com a faixa de legenda) */
  img: string
  /** mesma arte sem a faixa de legenda */
  imgArte: string
}

const IVH = [4, 8, 12, 16, 19]
/** R-8.3 · protocolos conhecidos do terço-conjurador (Soldado Tecnológico e Hacker), por nível */
export const TERCO_CONHECIDOS = [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13]
const seq = (pares: [number, number][]) => {
  // [[nível inicial, valor], …] → tabela de 20 níveis
  const out: number[] = []
  for (let n = 1; n <= 20; n++) out.push([...pares].reverse().find((p) => n >= p[0])?.[1] ?? 0)
  return out
}

const CLASSES_BASE: Omit<Classe, 'img' | 'imgArte'>[] = [
  {
    id: 'berserker', nome: 'Berserker', genero: ['Berserker', 'Berserker'],
    frase: 'Fúria corpo a corpo que transforma Execuções em cura.', papel: 'Linha de frente · dano',
    dv: 12, tr: ['FOR', 'CON'], principal: ['FOR', 'CON'], sugestao: ['FOR', 'CON', 'DES', 'SAB', 'CAR', 'INT'],
    nPericias: 2, pericias: ['adestrar', 'atletismo', 'intimidacao', 'percepcao', 'sobrevivencia', 'xenobiologia'],
    armasTxt: 'Simples, marciais, Escopeta de Combate, Super Escopeta', profArmas: ['simples', 'marcial'], profExtras: ['escopeta_combate', 'super_escopeta'],
    armadura: null, escudo: false, defesaEspecial: 'calejada', kit: ['mangual', 'escopeta_combate'], kitTxt: 'Mangual, Escopeta de Combate. Sem armadura: Pele Calejada (10 + Des + Con).',
    subclasses: { nivel: 3, rotulo: 'Caminho Primitivo', opcoes: ['Caminho do Berserk', 'Caminho do Totem Infernal'] },
    ivh: IVH,
    gancho: { nome: 'Sangue Pede Sangue', texto: 'No Modo Berserk, a Execução cura o dobro, e o Modo não termina num turno em que você executou.' },
    niveis: { 1: 'Modo Berserk, Pele Calejada', 2: 'Ataque Descuidado, Instinto de Sobrevivência', 3: 'Caminho Primitivo', 4: 'IVH ou talento', 5: 'Ataque Extra, Movimento Rápido (+3 m)', 6: 'Característica de Caminho', 7: 'Instinto Selvagem', 8: 'IVH ou talento', 9: 'Desmembrar (1 dado)', 10: 'Característica de Caminho', 11: 'Fúria Implacável', 12: 'IVH ou talento', 13: 'Desmembrar (2 dados)', 14: 'Característica de Caminho', 15: 'Fúria Persistente', 16: 'IVH ou talento', 17: 'Desmembrar (3 dados)', 18: 'Força Indomável', 19: 'IVH ou talento', 20: 'Campeão Primitivo' },
    icone: 'M4 20 14 10M14 10l-3-6 9 3-3 3M6 14l4 4',
  },
  {
    id: 'guitarrador', nome: 'Guitarrador Metalist', genero: ['Guitarrador Metalist', 'Guitarradora Metalist'],
    frase: 'Riffs que inspiram, protegem e quebram demônios.', papel: 'Suporte · conjurador',
    dv: 8, tr: ['DES', 'CAR'], principal: ['CAR'], sugestao: ['CAR', 'DES', 'CON', 'SAB', 'INT', 'FOR'],
    nPericias: 3, pericias: TODAS,
    armasTxt: 'Simples, UAC Leves, Escopeta de Combate, Guitarra de Batalha', profArmas: ['simples', 'uac_leve'], profExtras: ['escopeta_combate', 'guitarra'],
    armadura: 'couro', escudo: false, kit: ['guitarra', 'escopeta_combate'], kitTxt: 'Guitarra de Batalha, Escopeta de Combate. Colete Balístico (11 + Des).',
    conj: { tipo: 'completo', atr: 'CAR', desde: 1, modo: 'faixas conhecidas', truques: seq([[1, 2], [4, 3], [10, 4]]), conhecidas: [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22] },
    subclasses: { nivel: 3, rotulo: 'Selo', opcoes: ['Selo do Thrash Técnico', 'Selo do Doom Metal'] },
    especializacao: [3, 10], ivh: IVH,
    gancho: { nome: 'Trilha da Carnificina', texto: 'Reação quando você ou um aliado a até 9 m executa: aliados a 9 m ganham PV temporários iguais ao seu mod. de Carisma (mín. 1).' },
    niveis: { 1: 'Conjuração (faixas), Riff de Inspiração (d6)', 2: 'Pau para Toda Obra, Balada do Acampamento (d6)', 3: 'Selo, Especialização (2)', 4: 'IVH ou talento', 5: 'Fonte de Inspiração, Riff d8', 6: 'Distorção Protetora, Característica de Selo', 7: '—', 8: 'IVH ou talento', 9: 'Balada do Acampamento (d8)', 10: 'Especialização (2), Covers Proibidos, Riff d10', 11: '—', 12: 'IVH ou talento', 13: 'Balada do Acampamento (d10)', 14: 'Covers Proibidos, Característica de Selo', 15: 'Riff d12', 16: 'IVH ou talento', 17: 'Balada do Acampamento (d12)', 18: 'Covers Proibidos', 19: 'IVH ou talento', 20: 'Inspiração Superior' },
    icone: 'M14 4l6 6M17 7 9 15M9 15a4 4 0 1 1-4-1',
  },
  {
    id: 'herege', nome: 'Herege do Pacto', genero: ['Herege do Pacto', 'Herege do Pacto'],
    frase: 'Poder emprestado do Inferno ou de Urdak.', papel: 'Dano à distância · pacto',
    dv: 8, tr: ['SAB', 'CAR'], principal: ['CAR'], sugestao: ['CAR', 'CON', 'DES', 'SAB', 'INT', 'FOR'],
    nPericias: 2, pericias: ['enganacao', 'historia', 'intimidacao', 'investigacao', 'ocultismo', 'tecnologia', 'xenobiologia'],
    armasTxt: 'Simples, UAC Leves', profArmas: ['simples', 'uac_leve'], profExtras: [],
    armadura: 'couro', escudo: false, kit: ['adaga'], kitTxt: 'Adaga ritual, Pistola UAC. Colete Balístico (11 + Des).',
    conj: { tipo: 'pacto', atr: 'CAR', desde: 1, modo: 'magia de pacto · conhecidas', truques: seq([[1, 2], [4, 3], [10, 4]]), conhecidas: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15] },
    subclasses: { nivel: 1, rotulo: 'Patrono', opcoes: ['Príncipe do Inferno', 'Khan Maykr', 'Senhor das Trevas'] },
    ivh: IVH,
    gancho: { nome: 'Colheita de Almas', texto: 'Uma vez por descanso longo, quando uma criatura a até 9 m é executada, recupera uma Célula do Pacto.' },
    niveis: { 1: 'Patrono, Magia de Pacto', 2: 'Estigmas (2)', 3: 'Dádiva do Pacto', 4: 'IVH ou talento', 5: 'Estigmas (3)', 6: 'Característica do Patrono', 7: 'Estigmas (4)', 8: 'IVH ou talento', 9: 'Estigmas (5)', 10: 'Característica do Patrono', 11: 'Rito Proibido (6º)', 12: 'IVH ou talento', 13: 'Rito Proibido (7º)', 14: 'Característica do Patrono', 15: 'Rito Proibido (8º)', 16: 'IVH ou talento', 17: 'Rito Proibido (9º)', 18: 'Estigmas (8)', 19: 'IVH ou talento', 20: 'Mestre Místico' },
    icone: 'M12 3 4 20h16ZM12 10v5M9 16h6',
  },
  {
    id: 'medico', nome: 'Médico de Campo Bio-Tech', genero: ['Médico de Campo Bio-Tech', 'Médica de Campo Bio-Tech'],
    frase: 'Injetores, triagem brutal e suporte.', papel: 'Cura · suporte',
    dv: 8, tr: ['SAB', 'CAR'], principal: ['SAB'], sugestao: ['SAB', 'CON', 'DES', 'FOR', 'INT', 'CAR'],
    nPericias: 2, pericias: ['historia', 'intuicao', 'medicina', 'persuasao', 'tecnologia', 'xenobiologia'],
    armasTxt: 'Simples, UAC Leves, Escopeta de Combate', profArmas: ['simples', 'uac_leve'], profExtras: ['escopeta_combate'],
    armadura: 'camisao_malha', escudo: true, kit: ['escopeta_combate'], kitTxt: 'Injetor Bio-Tech (foco), Escopeta de Combate, kit médico. Colete de Combate (13 + Des, máx. 2) e escudo (+2).',
    conj: { tipo: 'completo', atr: 'SAB', desde: 1, modo: 'preparadas: mod Sab + nível', truques: seq([[1, 3], [4, 4], [10, 5]]) },
    subclasses: { nivel: 1, rotulo: 'Divisão Médica', opcoes: ['Lazarus', 'Operações Psicológicas', 'Médico de Assalto', 'Esterilização a Plasma', 'Xenobiologia', 'Desfibrilação', 'Trauma'] },
    ivh: IVH,
    gancho: { nome: 'Triagem Brutal', texto: 'Reação quando um aliado a até 9 m executa: ele ou outro aliado a 3 m recupera 1d8 PV extras.' },
    niveis: { 1: 'Conjuração (injetores), Divisão Médica', 2: 'Protocolo de Emergência, Pulso Repelente', 3: '—', 4: 'IVH ou talento', 5: 'Pulso Desintegrador', 6: 'Característica da Divisão', 7: '—', 8: 'Característica da Divisão, IVH ou talento', 9: '—', 10: 'Chamado de Evacuação', 11: '—', 12: 'IVH ou talento', 13: '—', 14: '—', 15: '—', 16: 'IVH ou talento', 17: 'Característica da Divisão', 18: '—', 19: 'IVH ou talento', 20: 'Chamado de Evacuação aprimorado' },
    icone: 'M12 4v16M4 12h16M7 7h10v10H7Z',
  },
  {
    id: 'biomante', nome: 'Biomante Argent', genero: ['Biomante Argent', 'Biomante Argent'],
    frase: 'Muta o próprio corpo com essência de demônios.', papel: 'Controle · metamorfo',
    dv: 8, tr: ['INT', 'SAB'], principal: ['SAB'], sugestao: ['SAB', 'CON', 'DES', 'INT', 'CAR', 'FOR'],
    nPericias: 2, pericias: ['adestrar', 'intuicao', 'medicina', 'ocultismo', 'percepcao', 'sobrevivencia', 'tecnologia', 'xenobiologia'],
    armasTxt: 'Simples, UAC Leves', profArmas: ['simples', 'uac_leve'], profExtras: [],
    armadura: 'couro', escudo: false, kit: ['lanca'], kitTxt: 'Lança, Pistola UAC. Colete Balístico (11 + Des).',
    conj: { tipo: 'completo', atr: 'SAB', desde: 1, modo: 'preparadas: mod Sab + nível', truques: seq([[1, 2], [4, 3], [10, 4]]) },
    subclasses: { nivel: 2, rotulo: 'Círculo', opcoes: ['Círculo dos Mundos', 'Círculo da Carne'] },
    ivh: IVH,
    gancho: { nome: 'Absorver Essência', texto: 'Uma vez por descanso longo, ao executar um demônio, recupera uma biocélula de 1º nível.' },
    niveis: { 1: 'Língua do Sangue, Conjuração (biocélulas)', 2: 'Mutação (2/descanso curto), Círculo', 3: '—', 4: 'Mutação aprimorada, IVH ou talento', 5: '—', 6: 'Característica de Círculo', 7: '—', 8: 'Mutação aprimorada, IVH ou talento', 9: '—', 10: 'Característica de Círculo', 11: '—', 12: 'IVH ou talento', 13: '—', 14: 'Característica de Círculo', 15: '—', 16: 'IVH ou talento', 17: '—', 18: 'Corpo Atemporal, Conjuração Bestial', 19: 'IVH ou talento', 20: 'Arquidruida' },
    icone: 'M12 3c5 4 5 14 0 18M12 3c-5 4-5 14 0 18M5 9h14M5 15h14',
  },
  {
    id: 'condutor', nome: 'Condutor Argent', genero: ['Condutor Argent', 'Condutora Argent'],
    frase: 'Descargas de energia Argent que nascem do sangue.', papel: 'Dano em área · conjurador',
    dv: 6, tr: ['CON', 'CAR'], principal: ['CAR'], sugestao: ['CAR', 'CON', 'DES', 'SAB', 'INT', 'FOR'],
    nPericias: 2, pericias: ['enganacao', 'intimidacao', 'intuicao', 'ocultismo', 'persuasao', 'tecnologia'],
    armasTxt: 'Adagas, dardos, bordões, Pistola UAC', profArmas: ['simples'], profExtras: [],
    armadura: null, escudo: false, kit: ['adaga'], kitTxt: 'Pistola UAC, adaga, catalisador Argent (foco). Sem armadura (10 + Des).',
    conj: { tipo: 'completo', atr: 'CAR', desde: 1, modo: 'descargas conhecidas', truques: seq([[1, 4], [4, 5], [10, 6]]), conhecidas: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15] },
    subclasses: { nivel: 1, rotulo: 'Linhagem', opcoes: ['Linhagem de Serrat', 'Surto Argent'] },
    ivh: IVH,
    gancho: { nome: 'Absorção Argent', texto: 'Ao realizar uma Execução, recupera 1 Ponto de Fluxo.' },
    niveis: { 1: 'Conjuração (descargas), Linhagem', 2: 'Fonte de Fluxo', 3: 'Moduladores (2)', 4: 'IVH ou talento', 5: '—', 6: 'Característica de Linhagem', 7: '—', 8: 'IVH ou talento', 9: '—', 10: 'Moduladores (3)', 11: '—', 12: 'IVH ou talento', 13: '—', 14: 'Característica de Linhagem', 15: '—', 16: 'IVH ou talento', 17: 'Moduladores (4)', 18: 'Característica de Linhagem', 19: 'IVH ou talento', 20: 'Restauração do Fluxo' },
    icone: 'M13 2 5 13h6l-1 9 9-13h-6Z',
  },
  {
    id: 'fuzileiro', nome: 'Fuzileiro UAC', genero: ['Fuzileiro UAC', 'Fuzileira UAC'],
    frase: 'Domínio de todas as armas e da logística de guerra.', papel: 'Linha de frente · armas',
    dv: 10, tr: ['FOR', 'CON'], principal: ['DES', 'FOR'], sugestao: ['DES', 'FOR', 'CON', 'SAB', 'INT', 'CAR'],
    nPericias: 2, pericias: ['acrobacia', 'adestrar', 'atletismo', 'historia', 'intimidacao', 'intuicao', 'percepcao', 'sobrevivencia', 'tecnologia'],
    armasTxt: 'Todas, exceto Relíquias Argent', profArmas: ['simples', 'marcial', 'uac_leve', 'uac_tatica', 'uac_pesada', 'cerco'], profExtras: [],
    armadura: 'cota_de_malha', escudo: false, kit: ['escopeta_combate', 'rifle_pesado'], kitTxt: 'Escopeta de Combate, Rifle Pesado, Armadura de Combate UAC (CA 16; For 13).',
    conj: { tipo: 'terco', atr: 'INT', desde: 3, modo: 'só Soldado Tecnológico', subclasse: 'Soldado Tecnológico', truques: seq([[3, 2], [10, 3]]), conhecidas: TERCO_CONHECIDOS },
    subclasses: { nivel: 3, rotulo: 'Arquétipo Marcial', opcoes: ['Veterano', 'Tático', 'Soldado Tecnológico'] },
    estilo: 1, ivh: [4, 6, 8, 12, 14, 16, 19],
    gancho: { nome: 'Logística de Guerra', texto: 'Troca Rápida 2×/turno; no 7º nível, +1 nível de Bandoleira em todos os tipos (exceto Argent).' },
    niveis: { 1: 'Estilo de Combate, Estimulante de Combate (1d10 + N)', 2: 'Pico de Adrenalina', 3: 'Arquétipo Marcial', 4: 'IVH ou talento', 5: 'Ataque Extra', 6: 'IVH ou talento', 7: 'Característica de Arquétipo; Logística de Guerra (Bandoleira)', 8: 'IVH ou talento', 9: 'Inquebrável', 10: 'Característica de Arquétipo', 11: 'Ataque Extra (2)', 12: 'IVH ou talento', 13: 'Inquebrável (2)', 14: 'IVH ou talento', 15: 'Característica de Arquétipo', 16: 'IVH ou talento', 17: 'Pico de Adrenalina (2), Inquebrável (3)', 18: 'Característica de Arquétipo', 19: 'IVH ou talento', 20: 'Ataque Extra (3)' },
    icone: 'M3 9h13l3-2h2v6h-2l-3-2H9v6H6v-6H3Z',
  },
  {
    id: 'infiltrador', nome: 'Infiltrador', genero: ['Infiltrador', 'Infiltradora'],
    frase: 'Precisão, furtividade e pontos fracos.', papel: 'Dano de precisão · perícias',
    dv: 8, tr: ['DES', 'INT'], principal: ['DES'], sugestao: ['DES', 'CON', 'INT', 'SAB', 'CAR', 'FOR'],
    nPericias: 4, pericias: ['acrobacia', 'atletismo', 'atuacao', 'enganacao', 'furtividade', 'intimidacao', 'intuicao', 'investigacao', 'percepcao', 'persuasao', 'prestidigitacao', 'tecnologia'],
    armasTxt: 'Simples, espadas curtas, rapieiras, UAC Leves, Escopeta de Combate, Rifle Pesado', profArmas: ['simples', 'uac_leve'], profExtras: ['escopeta_combate', 'rifle_pesado'],
    armadura: 'couro_batido', escudo: false, kit: ['escopeta_combate', 'faca'], kitTxt: 'Escopeta de Combate, faca de combate, kit de invasão. Traje Tático Reforçado (12 + Des).',
    conj: { tipo: 'terco', atr: 'INT', desde: 3, modo: 'só Hacker', subclasse: 'Hacker', truques: seq([[3, 3], [10, 4]]), conhecidas: TERCO_CONHECIDOS },
    subclasses: { nivel: 3, rotulo: 'Arquétipo', opcoes: ['Saqueador', 'Executor', 'Hacker'] },
    especializacao: [1, 6], ivh: [4, 8, 10, 12, 16, 19],
    gancho: { nome: 'Olho para Fraquezas', texto: 'Sem desvantagem em Pontos Fracos; Golpe de Precisão vale neles mesmo sem vantagem.' },
    niveis: { 1: 'Especialização (2), Golpe de Precisão (1d6), Código de Campo', 2: 'Ação Ardilosa', 3: 'Arquétipo, Golpe de Precisão 2d6', 4: 'IVH ou talento', 5: 'Esquiva Sobrenatural, Golpe 3d6', 6: 'Especialização (2)', 7: 'Evasão, Golpe 4d6', 8: 'IVH ou talento', 9: 'Característica de Arquétipo, Golpe 5d6', 10: 'IVH ou talento', 11: 'Talento Confiável, Golpe 6d6', 12: 'IVH ou talento', 13: 'Característica de Arquétipo, Golpe 7d6', 14: 'Sentido Cego', 15: 'Mente Escorregadia, Golpe 8d6', 16: 'IVH ou talento', 17: 'Característica de Arquétipo, Golpe 9d6', 18: 'Elusivo', 19: 'IVH ou talento, Golpe 10d6', 20: 'Golpe de Sorte' },
    icone: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8v8M8 12h8',
  },
  {
    id: 'engenheiro', nome: 'Engenheiro Operacional UAC', genero: ['Engenheiro Operacional UAC', 'Engenheira Operacional UAC'],
    frase: 'Protocolos, escudos, sensores e slipgates.', papel: 'Utilidade · conjurador',
    dv: 6, tr: ['INT', 'SAB'], principal: ['INT'], sugestao: ['INT', 'CON', 'DES', 'SAB', 'CAR', 'FOR'],
    nPericias: 2, pericias: ['historia', 'intuicao', 'investigacao', 'medicina', 'ocultismo', 'tecnologia'],
    armasTxt: 'Simples, UAC Leves, Rifle de Plasma', profArmas: ['simples', 'uac_leve'], profExtras: ['rifle_plasma'],
    armadura: null, escudo: false, kit: ['rifle_plasma'], kitTxt: 'Rifle de Plasma, banco de esquemas, kit de ferramentas. Sem armadura (10 + Des).',
    conj: { tipo: 'completo', atr: 'INT', desde: 1, modo: 'preparadas: mod Int + nível', truques: seq([[1, 3], [4, 4], [10, 5]]) },
    subclasses: { nivel: 2, rotulo: 'Divisão', opcoes: ['Escudos', 'Sensores', 'Logística e Slipgate', 'Neurotecnologia', 'Armamentos', 'Holografia', 'Projeto Lazarus', 'Refino de Matéria'] },
    ivh: IVH,
    gancho: { nome: 'Oficina de Campo', texto: 'No descanso curto, uma arma ganha +1 de dano ou +1 no limite de Calor até o próximo descanso.' },
    niveis: { 1: 'Conjuração (baterias), Recarga de Campo', 2: 'Divisão', 3: '—', 4: 'IVH ou talento', 5: '—', 6: 'Característica de Divisão', 7: '—', 8: 'IVH ou talento', 9: '—', 10: 'Característica de Divisão', 11: '—', 12: 'IVH ou talento', 13: '—', 14: 'Característica de Divisão', 15: '—', 16: 'IVH ou talento', 17: '—', 18: 'Domínio de Protocolo', 19: 'IVH ou talento', 20: 'Protocolos Assinatura' },
    icone: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',
  },
  {
    id: 'punho', nome: 'Punho de Argent', genero: ['Punho de Argent', 'Punho de Argent'],
    frase: 'Artes marciais e Execuções em salto.', papel: 'Mobilidade · corpo a corpo',
    dv: 8, tr: ['FOR', 'DES'], principal: ['DES', 'SAB'], sugestao: ['DES', 'SAB', 'CON', 'FOR', 'INT', 'CAR'],
    nPericias: 2, pericias: ['acrobacia', 'atletismo', 'furtividade', 'historia', 'intuicao', 'ocultismo'],
    armasTxt: 'Simples, espadas curtas, Manopla de Poder', profArmas: ['simples'], profExtras: ['manopla'],
    armadura: null, escudo: false, defesaEspecial: 'sem_armadura_sab', kit: ['manopla'], kitTxt: 'Manopla de Poder, Pistola UAC. Defesa sem Armadura (10 + Des + Sab).',
    subclasses: { nivel: 3, rotulo: 'Tradição', opcoes: ['Punho Aberto', 'Caminho da Noite', 'Quatro Fogos de Argent'] },
    ivh: IVH,
    gancho: { nome: 'Punho Executor', texto: 'Executa Vacilantes a até 4,5 m, num salto que não provoca ataques de oportunidade.' },
    niveis: { 1: 'Defesa sem Armadura, Artes Marciais (d4)', 2: 'Fôlego Argent, Movimento sem Armadura (+3 m)', 3: 'Tradição, Aparar Projéteis', 4: 'Queda Lenta, IVH ou talento', 5: 'Ataque Extra, Golpe Desnorteante, Artes Marciais d6', 6: 'Golpes Energizados, Característica de Tradição', 7: 'Evasão, Mente Tranquila', 8: 'IVH ou talento', 9: 'Movimento sem Armadura aprimorado', 10: 'Pureza Corporal', 11: 'Característica de Tradição, Artes Marciais d8', 12: 'IVH ou talento', 13: 'Língua do Sol e da Lua', 14: 'Alma de Diamante', 15: 'Corpo Atemporal', 16: 'IVH ou talento', 17: 'Característica de Tradição, Artes Marciais d10', 18: 'Corpo Vazio', 19: 'IVH ou talento', 20: 'Auto-Aperfeiçoamento' },
    icone: 'M7 11V6h3v5M10 11V5h3v6M13 11V6h3v6M16 12V8h3v7l-3 5H9l-3-5v-4Z',
  },
  {
    id: 'guardiao', nome: 'Guardião Praetor', genero: ['Guardião Praetor', 'Guardiã Praetor'],
    frase: 'Escudo, juramento e proteção do grupo.', papel: 'Tanque · proteção',
    dv: 10, tr: ['SAB', 'CAR'], principal: ['FOR', 'CAR'], sugestao: ['FOR', 'CAR', 'CON', 'SAB', 'DES', 'INT'],
    nPericias: 2, pericias: ['atletismo', 'intimidacao', 'intuicao', 'medicina', 'ocultismo', 'persuasao'],
    armasTxt: 'Simples, marciais (inclui Escudo-Serra), UAC Táticas', profArmas: ['simples', 'marcial', 'uac_tatica'], profExtras: [],
    armadura: 'cota_de_malha', escudo: true, kit: ['escudo_serra', 'escopeta_combate'], kitTxt: 'Escudo-Serra, Escopeta de Combate, Armadura de Combate UAC (CA 16; For 13) e Escudo-Serra (+2).',
    conj: { tipo: 'meio', atr: 'CAR', desde: 2, modo: 'preparadas: mod Car + metade do nível' },
    subclasses: { nivel: 3, rotulo: 'Juramento', opcoes: ['Juramento da Vigília', "Juramento de Argent D'Nur", 'Juramento da Vingança'] },
    estilo: 2, ivh: IVH,
    gancho: { nome: 'Projetor de Escudo', texto: 'PEP máximo + nível; reação para reduzir à metade um ataque à distância contra você ou aliado a 1,5 m.' },
    niveis: { 1: 'Sentido Argent, Reserva Argent', 2: 'Estilo de Combate, Conjuração (selos), Golpe Argent', 3: 'Saúde Divina, Juramento, Protocolo do Juramento', 4: 'IVH ou talento', 5: 'Ataque Extra', 6: 'Aura de Proteção', 7: 'Característica de Juramento', 8: 'IVH ou talento', 9: '—', 10: 'Aura de Coragem', 11: 'Golpe Argent Aprimorado', 12: 'IVH ou talento', 13: '—', 14: 'Toque Purificador', 15: 'Característica de Juramento', 16: 'IVH ou talento', 17: '—', 18: 'Auras aprimoradas (9 m)', 19: 'IVH ou talento', 20: 'Característica de Juramento' },
    icone: 'M12 2 20 5v7c0 5-3.5 8-8 10-4.5-2-8-5-8-10V5ZM12 7v9M8 11h8',
  },
  {
    id: 'bravio', nome: 'Bravio Ruin Slayer', genero: ['Bravio Ruin Slayer', 'Bravia Ruin Slayer'],
    frase: 'Caçador móvel das ruínas, com armas de cerco.', papel: 'Caçador · mobilidade',
    dv: 10, tr: ['FOR', 'DES'], principal: ['DES', 'SAB'], sugestao: ['DES', 'SAB', 'CON', 'FOR', 'INT', 'CAR'],
    nPericias: 3, pericias: ['adestrar', 'atletismo', 'furtividade', 'intuicao', 'investigacao', 'percepcao', 'sobrevivencia', 'xenobiologia'],
    armasTxt: 'Simples, marciais, UAC Leves e Táticas, Armas de Cerco', profArmas: ['simples', 'marcial', 'uac_leve', 'uac_tatica', 'cerco'], profExtras: [],
    armadura: 'couro_batido', escudo: false, kit: ['escopeta_combate', 'retalhador', 'faca'], kitTxt: 'Escopeta de Combate, Retalhador, faca de combate. Traje Tático Reforçado (12 + Des).',
    conj: { tipo: 'meio', atr: 'SAB', desde: 2, modo: 'táticas conhecidas', conhecidas: [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11] },
    subclasses: { nivel: 3, rotulo: 'Arquétipo', opcoes: ['Caçador de Demônios', 'Domador'] },
    estilo: 2, ivh: IVH,
    gancho: { nome: 'Mobilidade Tridimensional', texto: 'Salto Duplo; 2×/descanso curto, Investida de 6 m como ação bônus sem ataques de oportunidade.' },
    niveis: { 1: 'Presa Jurada, Explorador de Ruínas', 2: 'Estilo de Combate, Conjuração (táticas de caça)', 3: 'Arquétipo, Consciência Primitiva', 4: 'IVH ou talento', 5: 'Ataque Extra', 6: 'Presa Jurada e Explorador aprimorados', 7: 'Característica de Arquétipo', 8: 'Pés Ligeiros, IVH ou talento', 9: '—', 10: 'Explorador aprimorado, Mimetizar', 11: 'Característica de Arquétipo', 12: 'IVH ou talento', 13: '—', 14: 'Presa Jurada aprimorada, Desaparecer', 15: 'Característica de Arquétipo', 16: 'IVH ou talento', 17: '—', 18: 'Sentidos Selvagens', 19: 'IVH ou talento', 20: 'Matador de Inimigos' },
    icone: 'M4 20 20 4M14 4h6v6M4 14l6 6',
  },
]
const ARTE_CLASSE: Record<ClasseId, string> = {
  berserker: 'k01-berserker', guitarrador: 'k02-guitarrador-metalist', herege: 'k03-herege-do-pacto', medico: 'k04-medico-de-campo-bio-tech',
  biomante: 'k05-biomante-argent', condutor: 'k06-condutor-argent', fuzileiro: 'k07-fuzileiro-uac', infiltrador: 'k08-infiltrador',
  engenheiro: 'k09-engenheiro-operacional-uac', punho: 'k10-punho-de-argent', guardiao: 'k11-guardiao-praetor', bravio: 'k12-bravio-ruin-slayer',
}
export const CLASSES: Classe[] = CLASSES_BASE.map((c) => ({ ...c, img: ARTE(ARTE_CLASSE[c.id]), imgArte: ARTE('sem-faixa/' + ARTE_CLASSE[c.id]) }))
export const CLASSE = Object.fromEntries(CLASSES.map((c) => [c.id, c])) as Record<ClasseId, Classe>

// ───────────────────────────── honra (R-7.7)
export const FAIXAS_HONRA = [
  { id: 'infame', nome: 'Infame', min: -8, max: -6, efeito: 'Vantagem em Intimidação; desvantagem em Persuasão; preços +30%; causa +10% de dano.' },
  { id: 'temido', nome: 'Temido', min: -5, max: -2, efeito: '+2 em Intimidação; −2 em Persuasão; preços +15%; causa +5% de dano.' },
  { id: 'neutro', nome: 'Neutro', min: -1, max: 1, efeito: 'Sem efeitos.' },
  { id: 'respeitado', nome: 'Respeitado', min: 2, max: 5, efeito: '+2 em Persuasão; −2 em Intimidação; preços −15%; sofre −5% de dano de inimigos.' },
  { id: 'lendario', nome: 'Lendário', min: 6, max: 8, efeito: 'Vantagem em Persuasão; desvantagem em Intimidação; preços −30%; sofre −10% de dano de inimigos.' },
]

/** R-9.6 · pacote de entrada: [nível mínimo, cristais, armas até] */
export const PACOTE_ENTRADA: { nivel: number; cristais: number; armas: 'Inicial' | 'Médio' | 'Alto'; prata: number }[] = [
  { nivel: 1, cristais: 0, armas: 'Inicial', prata: 5 },
  { nivel: 3, cristais: 1, armas: 'Médio', prata: 15 },
  { nivel: 5, cristais: 2, armas: 'Médio', prata: 25 },
  { nivel: 8, cristais: 4, armas: 'Alto', prata: 40 },
  { nivel: 11, cristais: 5, armas: 'Alto', prata: 55 },
  { nivel: 14, cristais: 7, armas: 'Alto', prata: 70 },
  { nivel: 17, cristais: 8, armas: 'Alto', prata: 85 },
  { nivel: 20, cristais: 10, armas: 'Alto', prata: 100 },
]

// ───────────────────────────── evolução por capítulo (Manual R-9.1 e R-9.2)
export type FontePM = 'arena_facil' | 'arena_media' | 'arena_dificil' | 'arena_mortal' | 'chefe' | 'fase_colossal' | 'objetivo_principal' | 'objetivo_secundario' | 'segredo_maior'
/** R-9.1 · fontes de Pontos de Marco (máx. = quantas contam por capítulo) */
export const FONTES_PM: Record<FontePM, { nome: string; pm: number; max?: number }> = {
  arena_facil: { nome: 'Arena Fácil', pm: 1 },
  arena_media: { nome: 'Arena Média', pm: 2 },
  arena_dificil: { nome: 'Arena Difícil', pm: 3 },
  arena_mortal: { nome: 'Arena Mortal', pm: 4 },
  chefe: { nome: 'Chefe derrotado', pm: 3 },
  fase_colossal: { nome: 'Fase colossal', pm: 3 },
  objetivo_principal: { nome: 'Objetivo principal', pm: 3 },
  objetivo_secundario: { nome: 'Objetivo secundário', pm: 1, max: 3 },
  segredo_maior: { nome: 'Segredo maior', pm: 1, max: 2 },
}
/** 25 PM ou mais no capítulo: sobe 2 níveis em vez de 1 */
export const PM_DOIS_NIVEIS = 25
export type Ato = 'I' | 'II' | 'III' | 'IV'
/** R-9.2 · teto de nível por ato */
export const TETO_ATO: Record<Ato, number> = { I: 5, II: 10, III: 15, IV: 20 }

// ───────────────────────────── cartões de regra (mesmo texto em todo o site)
export const REGRAS: Record<string, { titulo: string; texto: string; fonte: string }> = {
  vacilante: { titulo: 'Vacilante', texto: 'Com 15% ou menos dos PV, uma criatura de grau Capitão ou inferior para, cambaleando. Hora de executar.', fonte: 'Guia do Combatente, cap. 2' },
  pep: { titulo: 'Pontos de Escudo (PEP)', texto: 'PEP máximo = 2 × nível + mod. de Constituição (mínimo 2). O dano tira primeiro o PEP, depois os PV.', fonte: 'Guia do Combatente, cap. 2' },
  execucao: { titulo: 'Execução Gloriosa', texto: 'Alvo Vacilante a até 1,5 m, uma vez por turno, sem gastar ação. Morte automática; cura 1d6 + nível e solta um pacote de munição.', fonte: 'Guia do Combatente, cap. 2' },
  calor: { titulo: 'Calor', texto: 'Cada ataque soma 1 de Calor. Ao chegar ao limite, a arma trava até o fim do seu próximo turno. Um turno sem disparar: −1.', fonte: 'Guia do Combatente, cap. 2' },
  ciclo: { titulo: 'Ciclo', texto: 'Depois de usado, o equipamento de ombro descarrega; no início de cada turno seu, role 1d6: com 5 ou 6 ele recarrega.', fonte: 'Guia do Combatente, cap. 2' },
  motosserra: { titulo: 'Motosserra', texto: 'Tanque de 3 galões. Gaste galões para abater um inimigo de grau Alto ou inferior e receber uma chuva de munição.', fonte: 'Guia do Combatente, cap. 2' },
  ca: { titulo: 'Classe de Armadura', texto: 'Use a maior fórmula disponível: sem armadura 10 + Des, ou a da armadura. Escudo e bônus fixos somam por cima.', fonte: 'Guia do Combatente, cap. 6' },
  honra: { titulo: 'Barra de Honra', texto: 'De −8 (Infame) a +8 (Lendário). Varia no máximo 3 por sessão. A faixa muda testes sociais, preços e dano.', fonte: 'Guia do Combatente, cap. 7' },
  cristal: { titulo: 'Cristal Sentinela', texto: '+5 PV máximos, +5 PEP máximo ou +1 nível de Bandoleira (exceto Argent), à sua escolha.', fonte: 'Guia do Combatente, cap. 6' },
  ivh: { titulo: 'IVH ou talento', texto: 'Incremento no Valor de Habilidade: +2 num atributo ou +1 em dois (máximo 20), ou um talento no lugar.', fonte: 'Guia do Combatente, cap. 4' },
  interludio: { titulo: 'Interlúdio', texto: 'A subida de nível acontece na Base Tycho, depois do descanso longo que encerra o capítulo. Um nível por vez.', fonte: 'Guia do Combatente, cap. 7' },
}
