/**
 * Bestiário do Manual do Sistema (cap. 14, 31 fichas) e tabela-mestra de ameaça por ND (R-10.5).
 * USO RESTRITO DO MESTRE: estes números nunca vão para a tela do jogador; o Codex mostra só o que o Mestre revela.
 */
import type { Atr } from './dados'

export type Grau = 'Extra-baixo' | 'Baixo' | 'Médio' | 'Médio-alto' | 'Alto' | 'Capitão' | 'Comandante' | 'General'
export const GRAUS: Grau[] = ['Extra-baixo', 'Baixo', 'Médio', 'Médio-alto', 'Alto', 'Capitão', 'Comandante', 'General']
export type Faccao = 'Infernal' | 'Maykr' | 'UAC'
export const FACCOES: Faccao[] = ['Infernal', 'Maykr', 'UAC']
export const TAMANHOS = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'] as const
export interface Entrada { nome: string; texto: string }
export interface Inimigo {
  id: string
  nome: string
  /** nome original e jogos de onde vem */
  original: string
  faccao: Faccao
  tipo: string
  tamanho: (typeof TAMANHOS)[number]
  papel: string
  grau: Grau
  nd: string
  xp: number
  prof: number
  ca: number
  caFonte: string
  pv: number
  pvDados: string
  deslocamento: string
  /** texto impresso no Manual; o limiar em PV sai de limiarVacilante() */
  vacilante: string
  motosserra: string
  sentidos: string
  atributos: Record<Atr, number>
  tr: string
  pericias: string
  resistencias: string
  imunidades: string
  vulnerabilidades: string
  imuneCondicoes: string
  idiomas: string
  tracos: Entrada[]
  acoes: Entrada[]
  reacoes: Entrada[]
  acoesChefe: Entrada[]
  fases: Entrada[]
  pontoFraco: { alvo: string; armaIdeal: string; efeito: string }
  espolio: string
  nota: string
  /** texto do Mestre para os jogadores (o Manual não vai para a tela) */
  lore: string
  taticas: string
  img: string | null
  modelo: string | null
  revelado: { ficha: boolean; lore: boolean; taticas: boolean; pontoFraco: boolean }
}

/** R-10.5 · tabela-mestra de ameaça por ND (Guia do Mestre + grau do Guia do Combatente) */
export const TABELA_ND: { nd: string; grau: Grau; xp: number; prof: number; ca: number; pv: [number, number]; ataque: number; dano: [number, number]; cd: number }[] = [
  { nd: "0", grau: "Extra-baixo", xp: 10, prof: 2, ca: 13, pv: [1, 6], ataque: 3, dano: [0, 1], cd: 13 },
  { nd: "1/8", grau: "Extra-baixo", xp: 25, prof: 2, ca: 13, pv: [7, 35], ataque: 3, dano: [2, 3], cd: 13 },
  { nd: "1/4", grau: "Extra-baixo", xp: 50, prof: 2, ca: 13, pv: [36, 49], ataque: 3, dano: [4, 5], cd: 13 },
  { nd: "1/2", grau: "Baixo", xp: 100, prof: 2, ca: 13, pv: [50, 70], ataque: 3, dano: [6, 8], cd: 13 },
  { nd: "1", grau: "Baixo", xp: 200, prof: 2, ca: 13, pv: [71, 85], ataque: 3, dano: [9, 14], cd: 13 },
  { nd: "2", grau: "Médio", xp: 450, prof: 2, ca: 13, pv: [86, 100], ataque: 3, dano: [15, 20], cd: 13 },
  { nd: "3", grau: "Médio", xp: 700, prof: 2, ca: 13, pv: [101, 115], ataque: 4, dano: [21, 26], cd: 13 },
  { nd: "4", grau: "Médio-alto", xp: 1100, prof: 2, ca: 14, pv: [116, 130], ataque: 5, dano: [27, 32], cd: 14 },
  { nd: "5", grau: "Médio-alto", xp: 1800, prof: 3, ca: 15, pv: [131, 145], ataque: 6, dano: [33, 38], cd: 15 },
  { nd: "6", grau: "Médio-alto", xp: 2300, prof: 3, ca: 15, pv: [146, 160], ataque: 6, dano: [39, 44], cd: 15 },
  { nd: "7", grau: "Alto", xp: 2900, prof: 3, ca: 15, pv: [161, 175], ataque: 6, dano: [45, 50], cd: 15 },
  { nd: "8", grau: "Alto", xp: 3900, prof: 3, ca: 16, pv: [176, 190], ataque: 7, dano: [51, 56], cd: 16 },
  { nd: "9", grau: "Alto", xp: 5000, prof: 4, ca: 16, pv: [191, 205], ataque: 7, dano: [57, 62], cd: 16 },
  { nd: "10", grau: "Alto", xp: 5900, prof: 4, ca: 17, pv: [206, 220], ataque: 7, dano: [63, 68], cd: 16 },
  { nd: "11", grau: "Capitão", xp: 7200, prof: 4, ca: 17, pv: [221, 235], ataque: 8, dano: [69, 74], cd: 17 },
  { nd: "12", grau: "Capitão", xp: 8400, prof: 4, ca: 17, pv: [236, 250], ataque: 8, dano: [75, 80], cd: 17 },
  { nd: "13", grau: "Capitão", xp: 10000, prof: 5, ca: 18, pv: [251, 265], ataque: 8, dano: [81, 86], cd: 18 },
  { nd: "14", grau: "Capitão", xp: 11500, prof: 5, ca: 18, pv: [266, 280], ataque: 8, dano: [87, 92], cd: 18 },
  { nd: "15", grau: "Comandante", xp: 13000, prof: 5, ca: 18, pv: [281, 295], ataque: 8, dano: [93, 98], cd: 18 },
  { nd: "16", grau: "Comandante", xp: 15000, prof: 5, ca: 18, pv: [296, 310], ataque: 9, dano: [99, 104], cd: 18 },
  { nd: "17", grau: "Comandante", xp: 18000, prof: 6, ca: 19, pv: [311, 325], ataque: 10, dano: [105, 110], cd: 19 },
  { nd: "18", grau: "Comandante", xp: 20000, prof: 6, ca: 19, pv: [326, 340], ataque: 10, dano: [111, 116], cd: 19 },
  { nd: "19", grau: "Comandante", xp: 22000, prof: 6, ca: 19, pv: [341, 355], ataque: 10, dano: [117, 122], cd: 19 },
  { nd: "20", grau: "General", xp: 25000, prof: 6, ca: 19, pv: [356, 400], ataque: 10, dano: [123, 140], cd: 19 },
  { nd: "21", grau: "General", xp: 33000, prof: 7, ca: 19, pv: [401, 445], ataque: 11, dano: [141, 158], cd: 20 },
  { nd: "22", grau: "General", xp: 41000, prof: 7, ca: 19, pv: [446, 490], ataque: 11, dano: [159, 176], cd: 20 },
  { nd: "23", grau: "General", xp: 50000, prof: 7, ca: 19, pv: [491, 535], ataque: 11, dano: [177, 194], cd: 20 },
  { nd: "24", grau: "General", xp: 62000, prof: 7, ca: 19, pv: [536, 580], ataque: 12, dano: [195, 212], cd: 21 },
  { nd: "25", grau: "General", xp: 75000, prof: 8, ca: 19, pv: [581, 625], ataque: 12, dano: [213, 230], cd: 21 },
  { nd: "26", grau: "General", xp: 90000, prof: 8, ca: 19, pv: [626, 670], ataque: 12, dano: [231, 248], cd: 21 },
  { nd: "27", grau: "General", xp: 105000, prof: 8, ca: 19, pv: [671, 715], ataque: 13, dano: [249, 266], cd: 22 },
  { nd: "28", grau: "General", xp: 120000, prof: 8, ca: 19, pv: [716, 760], ataque: 13, dano: [267, 284], cd: 22 },
  { nd: "29", grau: "General", xp: 135000, prof: 9, ca: 19, pv: [761, 805], ataque: 13, dano: [285, 302], cd: 22 },
  { nd: "30", grau: "General", xp: 155000, prof: 9, ca: 19, pv: [806, 850], ataque: 14, dano: [303, 320], cd: 23 },
]

const R = { ficha: false, lore: false, taticas: false, pontoFraco: false }
/** As 31 fichas do Manual, cap. 14. */
export const BESTIARIO_BASE: Inimigo[] = [
  {
    id: "zumbi", nome: "Zumbi Possuído", original: "Possessed / Zombie · 2016, Eternal, Dark Ages", faccao: "Infernal", tipo: "Possuído (humanoide)", tamanho: "Médio", papel: "Forragem",
    grau: "Extra-baixo", nd: "1/8", xp: 25, prof: 2, ca: 8, caFonte: "", pv: 16, pvDados: "3d8 + 3",
    deslocamento: "6 m", vacilante: "Sim, com 3 PV ou menos (15%)", motosserra: "1 galão", sentidos: "visão no escuro 18 m",
    atributos: { FOR: 13, DES: 6, CON: 13, INT: 3, SAB: 6, CAR: 5 },
    tr: "", pericias: "", resistencias: "", imunidades: "veneno", vulnerabilidades: "", imuneCondicoes: "amedrontado, enfeitiçado, envenenado", idiomas: "",
    tracos: [{ nome: "Massa Possuída", texto: "Ignora a primeira condição de controle (impedido, caído ou empurrado) que sofrer em cada rodada." }],
    acoes: [{ nome: "Pancada", texto: "Ataque corpo a corpo: +3 para atingir, alcance 1,5 m. Acerto: 4 (1d6 + 1) de impacto." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "", armaIdeal: "", efeito: "" },
    espolio: '', nota: "Anda em bandos lentos. Existe para ser executado: mantenha zumbis por perto quando o grupo estiver ferido.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "alma", nome: "Alma Perdida", original: "Lost Soul · 2016, Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Pequeno", papel: "Assaltante",
    grau: "Extra-baixo", nd: "1/4", xp: 50, prof: 2, ca: 12, caFonte: "", pv: 9, pvDados: "2d6 + 2",
    deslocamento: "0 m, voo 12 m (pairar)", vacilante: "Sim, com 2 PV ou menos (15%)", motosserra: "1 galão", sentidos: "visão no escuro 18 m",
    atributos: { FOR: 6, DES: 14, CON: 12, INT: 3, SAB: 8, CAR: 6 },
    tr: "", pericias: "", resistencias: "", imunidades: "fogo, veneno", vulnerabilidades: "", imuneCondicoes: "amedrontado, envenenado, caído", idiomas: "",
    tracos: [{ nome: "Prole do Elemental", texto: "Almas geradas por um Elemental da Dor não concedem recompensas de Execução nem chuva de munição." }, { nome: "Investida Flamejante", texto: "Se voar ao menos 6 m em linha reta até o alvo antes de atacar, o ataque causa 3 (1d6) de fogo extra." }],
    acoes: [{ nome: "Mordida em Chamas", texto: "Ataque corpo a corpo: +4, alcance 1,5 m. Acerto: 6 (1d8 + 2) de fogo." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "", armaIdeal: "", efeito: "" },
    espolio: '', nota: "Mergulha em linha reta. Ótima para punir quem fica parado em campo aberto.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "gargula", nome: "Gárgula Jovem", original: "Gargoyle (young) · Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Médio", papel: "Atirador",
    grau: "Extra-baixo", nd: "1/4", xp: 50, prof: 2, ca: 13, caFonte: "armadura natural", pv: 13, pvDados: "3d8",
    deslocamento: "9 m, escalada 9 m, voo 9 m", vacilante: "Sim, com 2 PV ou menos (15%)", motosserra: "1 galão", sentidos: "visão no escuro 18 m",
    atributos: { FOR: 10, DES: 12, CON: 10, INT: 5, SAB: 10, CAR: 6 },
    tr: "", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Empoleirada", texto: "Enquanto estiver agarrada a uma parede ou teto, tem meia cobertura contra ataques vindos de baixo." }],
    acoes: [{ nome: "Garras", texto: "Ataque corpo a corpo: +3, alcance 1,5 m. Acerto: 4 (1d6 + 1) cortante." }, { nome: "Cuspe Ácido", texto: "Ataque à distância: +3, alcance 9/18 m. Acerto: 4 (1d6 + 1) ácido." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "", armaIdeal: "", efeito: "" },
    espolio: '', nota: "Atira de cima das paredes e troca de posição voando. Obriga o grupo a olhar para cima.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "tropa", nome: "Tropa de Segurança UAC", original: "UAC Security · 2016 (conceito)", faccao: "UAC", tipo: "Humanoide (humano)", tamanho: "Médio", papel: "Forragem",
    grau: "Extra-baixo", nd: "1/4", xp: 50, prof: 2, ca: 14, caFonte: "colete de combate", pv: 11, pvDados: "2d8 + 2",
    deslocamento: "9 m", vacilante: "Sim, com 2 PV ou menos (15%)", motosserra: "1 galão", sentidos: "Percepção passiva 12",
    atributos: { FOR: 11, DES: 13, CON: 12, INT: 10, SAB: 11, CAR: 10 },
    tr: "", pericias: "Percepção +2", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Coordenação", texto: "Membros da mesma unidade compartilham a iniciativa." }],
    acoes: [{ nome: "Fuzil de Pulso", texto: "Ataque à distância: +3, alcance 24/72 m. Acerto: 5 (1d8 + 1) de plasma." }, { nome: "Bastão de Choque", texto: "Ataque corpo a corpo: +3, alcance 1,5 m. Acerto: 3 (1d4 + 1) de plasma, e o alvo não pode usar reações até o início do próximo turno dele." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "", armaIdeal: "", efeito: "" },
    espolio: '', nota: "Guarda da Base e de instalações da UAC. Rende-se com 25% dos PV se a honra do grupo for Respeitado ou maior.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "imp", nome: "Imp", original: "Imp · 2016, Eternal, Dark Ages", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Médio", papel: "Assaltante",
    grau: "Baixo", nd: "1/2", xp: 100, prof: 2, ca: 13, caFonte: "", pv: 12, pvDados: "2d8 + 3",
    deslocamento: "9 m, escalada 9 m", vacilante: "Sim, com 2 PV ou menos (15%)", motosserra: "1 galão", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 12, DES: 16, CON: 12, INT: 8, SAB: 10, CAR: 7 },
    tr: "", pericias: "", resistencias: "", imunidades: "fogo", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Saltador de Paredes", texto: "Escala sem teste e salta até 6 m sem impulso." }],
    acoes: [{ nome: "Garras", texto: "Ataque corpo a corpo: +5, alcance 1,5 m. Acerto: 6 (1d6 + 3) cortante." }, { nome: "Bola de Fogo", texto: "Ataque à distância: +5, alcance 18/54 m. Acerto: 7 (2d6) de fogo." }, { nome: "Bola de Fogo Carregada (Recarga 5–6)", texto: "Ataque à distância: +5, alcance 30/90 m. Acerto: 10 (3d6) de fogo. O Imp brilha um turno antes (telegrafado)." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "", armaIdeal: "", efeito: "" },
    espolio: '', nota: "A forragem clássica. Saltam, cercam e incendeiam. Executar Imps é como o grupo se cura no início da campanha.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "soldado", nome: "Soldado Possuído", original: "Possessed Soldier · 2016, Eternal", faccao: "Infernal", tipo: "Possuído (humanoide)", tamanho: "Médio", papel: "Atirador",
    grau: "Baixo", nd: "1/2", xp: 100, prof: 2, ca: 14, caFonte: "armadura rasgada", pv: 18, pvDados: "4d8",
    deslocamento: "9 m", vacilante: "Sim, com 3 PV ou menos (15%)", motosserra: "1 galão", sentidos: "visão no escuro 18 m",
    atributos: { FOR: 12, DES: 12, CON: 10, INT: 6, SAB: 10, CAR: 6 },
    tr: "", pericias: "", resistencias: "", imunidades: "veneno", vulnerabilidades: "", imuneCondicoes: "envenenado", idiomas: "",
    tracos: [],
    acoes: [{ nome: "Multiataque", texto: "Dois disparos de Rifle de Plasma." }, { nome: "Rifle de Plasma", texto: "Ataque à distância: +3, alcance 27/81 m. Acerto: 4 (1d6 + 1) de plasma." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "", armaIdeal: "", efeito: "" },
    espolio: '', nota: "Mantém distância e pressiona com rajadas. Bom para empurrar o grupo para fora da cobertura.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "escudo", nome: "Soldado de Escudo", original: "Shield Soldier · Eternal", faccao: "Infernal", tipo: "Possuído (humanoide)", tamanho: "Médio", papel: "Elite",
    grau: "Baixo", nd: "1", xp: 200, prof: 2, ca: 15, caFonte: "armadura", pv: 33, pvDados: "6d8 + 6",
    deslocamento: "9 m", vacilante: "Sim, com 5 PV ou menos (15%)", motosserra: "1 galão", sentidos: "visão no escuro 18 m",
    atributos: { FOR: 14, DES: 12, CON: 12, INT: 6, SAB: 10, CAR: 6 },
    tr: "", pericias: "", resistencias: "", imunidades: "veneno", vulnerabilidades: "", imuneCondicoes: "envenenado", idiomas: "",
    tracos: [{ nome: "Escudo de Energia", texto: "Ataques vindos do arco frontal causam metade do dano, exceto dano de plasma. O escudo cai se o Soldado for derrubado ou atacado pelas costas." }],
    acoes: [{ nome: "Multiataque", texto: "Dois disparos de Rifle." }, { nome: "Rifle", texto: "Ataque à distância: +3, alcance 24/72 m. Acerto: 5 (1d8 + 1) balístico." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Escudo de energia", armaIdeal: "Qualquer arma de plasma", efeito: "O escudo sobrecarrega e explode: 7 (2d6) de plasma em 3 m, incluindo o Soldado. Sem escudo até o fim do combate." },
    espolio: '', nota: "Fecha corredores. Ensina os jogadores a trocar para plasma.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "drone_maykr", nome: "Drone Maykr", original: "Maykr Drone · Eternal", faccao: "Maykr", tipo: "Celestial (constructo)", tamanho: "Médio", papel: "Atirador",
    grau: "Baixo", nd: "1", xp: 200, prof: 2, ca: 14, caFonte: "", pv: 22, pvDados: "5d8",
    deslocamento: "0 m, voo 9 m (pairar)", vacilante: "Sim, com 4 PV ou menos (15%)", motosserra: "1 galão", sentidos: "visão verdadeira 9 m",
    atributos: { FOR: 10, DES: 16, CON: 10, INT: 12, SAB: 12, CAR: 10 },
    tr: "", pericias: "", resistencias: "psíquico", imunidades: "", vulnerabilidades: "", imuneCondicoes: "enfeitiçado", idiomas: "entende Urdakiano",
    tracos: [{ nome: "Coro de Urdak", texto: "Vantagem em testes de resistência contra ficar enfeitiçado ou amedrontado." }],
    acoes: [{ nome: "Rajada Dourada", texto: "Ataque à distância: +5, alcance 27/81 m. Acerto: 9 (2d8) Argent." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Coroa de luz (cabeça)", armaIdeal: "Precisão, Empalador, Balista", efeito: "O drone fica Vacilante na hora. Se morrer por Execução, solta um Pacote Médio em vez do Pequeno." },
    espolio: '', nota: "Patrulha de Urdak. Recompensa quem mira bem.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "pinky", nome: "Pinky", original: "Pinky / Demon · 2016, Eternal, Dark Ages", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Bruto",
    grau: "Médio", nd: "2", xp: 450, prof: 2, ca: 15, caFonte: "couraça frontal", pv: 45, pvDados: "6d10 + 12",
    deslocamento: "12 m", vacilante: "Sim, com 7 PV ou menos (15%)", motosserra: "2 galões", sentidos: "visão no escuro 18 m",
    atributos: { FOR: 18, DES: 10, CON: 14, INT: 3, SAB: 10, CAR: 5 },
    tr: "", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Couraça Frontal", texto: "Ataques vindos de trás dele são feitos contra CA 11 e fazem crítico com 19–20." }],
    acoes: [{ nome: "Mordida", texto: "Ataque corpo a corpo: +6, alcance 1,5 m. Acerto: 13 (2d8 + 4) perfurante." }, { nome: "Investida (Recarga 5–6)", texto: "Move-se até 12 m em linha reta e faz uma Mordida. Se acertar, causa 9 (2d8) extra e o alvo faz TR de Força CD 14 ou cai. Depois da Investida, o Pinky fica de costas para o alvo até o início do próximo turno dele." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Costas", armaIdeal: "Qualquer arma, atacando por trás", efeito: "Usa a CA 11 e crítico com 19–20 (ver Couraça Frontal). Depois de uma Investida errada, ele expõe as costas." },
    espolio: '', nota: "Carga pesada que separa o grupo. Pule para o lado e atire nas costas.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "espectro", nome: "Espectro", original: "Spectre · 2016, Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Bruto",
    grau: "Médio", nd: "3", xp: 700, prof: 2, ca: 15, caFonte: "couraça frontal", pv: 52, pvDados: "7d10 + 14",
    deslocamento: "12 m", vacilante: "Sim, com 8 PV ou menos (15%)", motosserra: "2 galões", sentidos: "visão no escuro 18 m",
    atributos: { FOR: 18, DES: 10, CON: 14, INT: 3, SAB: 10, CAR: 5 },
    tr: "", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Couraça Frontal", texto: "Como o Pinky." }, { nome: "Distorção", texto: "A mais de 9 m, está invisível. A até 9 m, ataques contra ele têm desvantagem, exceto no turno seguinte a um ataque dele." }],
    acoes: [{ nome: "Mordida", texto: "Ataque corpo a corpo: +6, alcance 1,5 m. Acerto: 13 (2d8 + 4) perfurante." }, { nome: "Investida (Recarga 5–6)", texto: "Como o Pinky." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Costas e silhueta", armaIdeal: "Lança-Chamas, granadas", efeito: "Incendiado ou coberto de explosão, perde a Distorção até o fim do próximo turno dele." },
    espolio: '', nota: "O Pinky que não se vê. Use em arenas escuras com fumaça.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "prowler", nome: "Prowler", original: "Prowler · Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Médio", papel: "Assaltante",
    grau: "Médio", nd: "2", xp: 450, prof: 2, ca: 14, caFonte: "", pv: 52, pvDados: "8d8 + 16",
    deslocamento: "12 m, escalada 9 m", vacilante: "Sim, com 8 PV ou menos (15%)", motosserra: "2 galões", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 12, DES: 16, CON: 14, INT: 6, SAB: 12, CAR: 6 },
    tr: "", pericias: "Furtividade +5", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Teleporte (ação bônus, Recarga 4–6)", texto: "Teleporta-se até 18 m para um espaço que veja, de preferência atrás de um alvo." }],
    acoes: [{ nome: "Multiataque", texto: "Duas Garras." }, { nome: "Garras", texto: "Ataque corpo a corpo: +5, alcance 1,5 m. Acerto: 7 (1d8 + 3) cortante." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Materialização", armaIdeal: "Qualquer arma", efeito: "No turno em que se teleporta, até o início do próximo turno dele, um acerto crítico o deixa Vacilante." },
    espolio: '', nota: "Some e reaparece nas costas do personagem mais frágil.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "carcaca", nome: "Carcaça", original: "Carcass · Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Médio", papel: "Controlador",
    grau: "Médio", nd: "3", xp: 700, prof: 2, ca: 14, caFonte: "", pv: 71, pvDados: "11d8 + 22",
    deslocamento: "9 m", vacilante: "Sim, com 11 PV ou menos (15%)", motosserra: "2 galões", sentidos: "visão no escuro 18 m",
    atributos: { FOR: 10, DES: 16, CON: 14, INT: 14, SAB: 12, CAR: 8 },
    tr: "", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [],
    acoes: [{ nome: "Multiataque", texto: "Dois Disparos de Energia." }, { nome: "Disparo de Energia", texto: "Ataque à distância: +5, alcance 24/72 m. Acerto: 10 (2d6 + 3) de plasma." }, { nome: "Barreira de Energia (ação bônus, Recarga 5–6)", texto: "Ergue uma parede de 6 m × 3 m a até 18 m. Ela dá cobertura total a quem estiver atrás e dura até o início do próximo turno da Carcaça." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Escudo de energia", armaIdeal: "Qualquer arma de plasma", efeito: "A barreira sobrecarrega e explode: 7 (2d6) de plasma em 3 m. A Carcaça não pode erguer outra até o fim do próximo turno dela." },
    espolio: '', nota: "Fecha rotas e protege atiradores. Prioridade de abate.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "revenant", nome: "Revenant", original: "Revenant · 2016, Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Médio", papel: "Atirador",
    grau: "Médio-alto", nd: "4", xp: 1100, prof: 2, ca: 14, caFonte: "placas ósseas", pv: 90, pvDados: "12d8 + 36",
    deslocamento: "9 m, voo 9 m (propulsores)", vacilante: "Sim, com 14 PV ou menos (15%)", motosserra: "2 galões", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 16, DES: 18, CON: 16, INT: 8, SAB: 12, CAR: 8 },
    tr: "", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Propulsores", texto: "Se começar o turno voando e não se mover, cai até 6 m." }],
    acoes: [{ nome: "Multiataque", texto: "Dois Foguetes de Ombro, ou um Murro e um Foguete." }, { nome: "Foguete de Ombro", texto: "Ataque à distância: +6, alcance 36/72 m. Acerto: 15 (2d10 + 4) explosivo." }, { nome: "Murro", texto: "Ataque corpo a corpo: +5, alcance 1,5 m. Acerto: 8 (1d10 + 3) de impacto." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Lançadores dos ombros", armaIdeal: "Tiro Preciso, Empalador", efeito: "Destrói um lançador (o Multiataque passa a ter um Foguete); sem os dois, não dispara mais foguetes." },
    espolio: '', nota: "Artilharia móvel. Derrube os lançadores e ele vira forragem.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "caco", nome: "Cacodemônio", original: "Cacodemon · 2016, Eternal, Dark Ages", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Bruto",
    grau: "Médio-alto", nd: "5", xp: 1800, prof: 3, ca: 15, caFonte: "armadura natural", pv: 110, pvDados: "13d10 + 39",
    deslocamento: "0 m, voo 12 m (pairar)", vacilante: "Sim, com 17 PV ou menos (15%)", motosserra: "2 galões", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 18, DES: 10, CON: 16, INT: 6, SAB: 12, CAR: 8 },
    tr: "", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [],
    acoes: [{ nome: "Multiataque", texto: "Duas Bolas Infernais, ou uma Mordida e uma Bola Infernal." }, { nome: "Mordida", texto: "Ataque corpo a corpo: +7, alcance 1,5 m. Acerto: 17 (3d8 + 4) perfurante." }, { nome: "Bola Infernal", texto: "Ataque à distância: +7, alcance 24/72 m. Acerto: 15 (2d10 + 4) de fogo." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Boca aberta", armaIdeal: "Bomba de Adesão, granada", efeito: "Engole o explosivo e fica Vacilante na hora." },
    espolio: '', nota: "Flutua devagar e engole o que vê. Uma granada na boca resolve.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "cav_infernal", nome: "Cavaleiro Infernal", original: "Hell Knight · 2016, Eternal, Dark Ages", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Bruto",
    grau: "Médio-alto", nd: "5", xp: 1800, prof: 3, ca: 16, caFonte: "armadura natural", pv: 104, pvDados: "11d10 + 44",
    deslocamento: "12 m", vacilante: "Sim, com 16 PV ou menos (15%)", motosserra: "2 galões", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 20, DES: 12, CON: 18, INT: 6, SAB: 12, CAR: 8 },
    tr: "For +8, Con +7", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [],
    acoes: [{ nome: "Multiataque", texto: "Duas Garras." }, { nome: "Garras", texto: "Ataque corpo a corpo: +8, alcance 1,5 m. Acerto: 14 (2d8 + 5) cortante." }, { nome: "Salto Esmagador (Recarga 5–6)", texto: "Salta até 9 m. Cada criatura a até 1,5 m do ponto de queda faz TR de Destreza CD 16: 14 (4d6) explosivo e cai; metade e não cai no sucesso." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "", armaIdeal: "", efeito: "" },
    espolio: '', nota: "O muro do Inferno. Avança direto; use cobertura alta contra o salto.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "whiplash", nome: "Whiplash", original: "Whiplash · Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Médio", papel: "Assaltante",
    grau: "Médio-alto", nd: "4", xp: 1100, prof: 2, ca: 15, caFonte: "", pv: 90, pvDados: "12d8 + 36",
    deslocamento: "15 m", vacilante: "Sim, com 14 PV ou menos (15%)", motosserra: "2 galões", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 14, DES: 18, CON: 16, INT: 8, SAB: 12, CAR: 8 },
    tr: "", pericias: "Acrobacia +6", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Disparada (ação bônus)", texto: "Usa Desengajar e ganha +6 m de deslocamento até o fim do turno." }],
    acoes: [{ nome: "Multiataque", texto: "Dois Chicotes." }, { nome: "Chicote", texto: "Ataque corpo a corpo: +6, alcance 4,5 m. Acerto: 13 (2d8 + 4) cortante." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Corpo serpentino", armaIdeal: "Bomba de Gelo, Chainshot", efeito: "Congelado, impedido ou caído, fica Vacilante já com 25% dos PV." },
    espolio: '', nota: "Cobra rápida que pune quem atira parado.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "arachnotron", nome: "Arachnotron", original: "Arachnotron · 2016, Eternal", faccao: "Infernal", tipo: "Corruptor (constructo infernal)", tamanho: "Grande", papel: "Atirador",
    grau: "Alto", nd: "7", xp: 2900, prof: 3, ca: 17, caFonte: "blindagem", pv: 150, pvDados: "20d10 + 40",
    deslocamento: "12 m, escalada 12 m", vacilante: "Sim, com 23 PV ou menos (15%)", motosserra: "3 galões", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 16, DES: 18, CON: 14, INT: 10, SAB: 12, CAR: 6 },
    tr: "", pericias: "", resistencias: "", imunidades: "veneno", vulnerabilidades: "", imuneCondicoes: "envenenado", idiomas: "",
    tracos: [],
    acoes: [{ nome: "Multiataque", texto: "Três disparos do Canhão de Plasma." }, { nome: "Canhão de Plasma", texto: "Ataque à distância: +7, alcance 36/108 m. Acerto: 13 (2d8 + 4) de plasma." }, { nome: "Granada de Plasma (Recarga 5–6)", texto: "Esfera de 3 m num ponto a até 27 m. TR de Destreza CD 15: 28 (8d6) de plasma, metade no sucesso." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Torreta", armaIdeal: "Tiro Preciso, Balista", efeito: "Destrói a torreta: sem Canhão de Plasma (passa a usar só Granada e um ataque de pernas, +7, 2d6 + 3)." },
    espolio: '', nota: "Torre andante. Derrube a torreta antes de qualquer coisa.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "mancubus", nome: "Mancubus", original: "Mancubus · 2016, Eternal, Dark Ages", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Bruto",
    grau: "Alto", nd: "8", xp: 3900, prof: 3, ca: 16, caFonte: "placas", pv: 182, pvDados: "17d10 + 89",
    deslocamento: "6 m", vacilante: "Sim, com 28 PV ou menos (15%)", motosserra: "3 galões", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 20, DES: 8, CON: 20, INT: 6, SAB: 10, CAR: 6 },
    tr: "Con +8 Imunidades fogo", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Lento", texto: "Não pode usar a ação Disparada." }],
    acoes: [{ nome: "Multiataque", texto: "Dois Canhões de Braço." }, { nome: "Canhão de Braço", texto: "Ataque à distância: +8, alcance 36/108 m. Acerto: 18 (3d8 + 5) de fogo." }, { nome: "Jato de Chamas (Recarga 5–6)", texto: "Cone de 9 m. TR de Destreza CD 16: 31 (9d6) de fogo e o alvo fica em chamas; metade e sem chamas no sucesso." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Canhões dos braços", armaIdeal: "Tiro Preciso, Disparo Preciso", efeito: "Destrói um canhão: o dano à distância cai pela metade." },
    espolio: '', nota: "Artilharia lenta e devastadora. Mobilidade vence.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "elemental_dor", nome: "Elemental da Dor", original: "Pain Elemental · 2016, Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Controlador",
    grau: "Alto", nd: "7", xp: 2900, prof: 3, ca: 15, caFonte: "armadura natural", pv: 165, pvDados: "18d10 + 66",
    deslocamento: "0 m, voo 9 m (pairar)", vacilante: "Sim, com 25 PV ou menos (15%)", motosserra: "3 galões", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 18, DES: 10, CON: 18, INT: 10, SAB: 12, CAR: 10 },
    tr: "", pericias: "", resistencias: "", imunidades: "fogo", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Morte Explosiva", texto: "Ao morrer (sem Execução nem motosserra), libera 3 Almas Perdidas no próprio espaço." }],
    acoes: [{ nome: "Multiataque", texto: "Uma Mordida e dois Lançamentos de Alma." }, { nome: "Mordida", texto: "Ataque corpo a corpo: +7, alcance 1,5 m. Acerto: 13 (2d8 + 4) perfurante." }, { nome: "Lançar Alma", texto: "Ataque à distância: +7, alcance 18 m. Acerto: 12 (2d8 + 3) de fogo; a alma se desfaz." }, { nome: "Gerar Almas (substitui o Multiataque)", texto: "Libera 2 Almas Perdidas (máximo 6 ativas). Elas agem na iniciativa do Elemental." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Núcleo exposto", armaIdeal: "Lança-Foguetes, Chainshot", efeito: "Dano dobrado no acerto." },
    espolio: '', nota: "Fábrica de Almas Perdidas. Mate-o rápido ou a arena enche.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "cav_pavor", nome: "Cavaleiro do Pavor", original: "Dread Knight · Eternal (The Ancient Gods)", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Elite",
    grau: "Alto", nd: "9", xp: 5000, prof: 4, ca: 18, caFonte: "armadura natural", pv: 195, pvDados: "20d10 + 85",
    deslocamento: "12 m", vacilante: "Sim, com 30 PV ou menos (15%)", motosserra: "3 galões", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 20, DES: 14, CON: 20, INT: 8, SAB: 12, CAR: 10 },
    tr: "For +9, Con +9", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [],
    acoes: [{ nome: "Multiataque", texto: "Duas Lâminas Duplas." }, { nome: "Lâmina Dupla", texto: "Ataque corpo a corpo: +9, alcance 3 m. Acerto: 16 (2d10 + 5) cortante." }, { nome: "Golpe Giratório (Recarga 5–6)", texto: "Cada criatura a até 3 m faz TR de Destreza CD 17: 33 (6d10) cortante, metade no sucesso." }],
    reacoes: [], acoesChefe: [], fases: [],
    pontoFraco: { alvo: "Lâminas cruzadas", armaIdeal: "Escudo-Serra (aparar), Bomba de Gelo", efeito: "Ao aparar um ataque de Lâmina com sucesso ou congelá-lo, ele fica Exposto: o próximo ataque contra ele tem vantagem e crítico com 19–20." },
    espolio: '', nota: "Duelista brutal. Use como elite isolada ou guardião de portão.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "barao", nome: "Barão do Inferno", original: "Baron of Hell · 2016, Eternal, Dark Ages", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Elite / Chefe",
    grau: "Capitão", nd: "12", xp: 8400, prof: 4, ca: 18, caFonte: "armadura natural", pv: 230, pvDados: "20d10 + 120",
    deslocamento: "12 m", vacilante: "Sim, com 35 PV ou menos (15%)", motosserra: "Imune", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 22, DES: 12, CON: 22, INT: 10, SAB: 14, CAR: 12 },
    tr: "For +10, Con +10, Sab +6 Imunidades fogo", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Resistência de Chefe (1/dia)", texto: "Quando falhar num TR, pode escolher passar." }],
    acoes: [{ nome: "Multiataque", texto: "Duas Garras e uma Bola de Fogo Infernal." }, { nome: "Garras", texto: "Ataque corpo a corpo: +10, alcance 3 m. Acerto: 19 (3d8 + 6) cortante." }, { nome: "Bola de Fogo Infernal", texto: "Ataque à distância: +10, alcance 36/108 m. Acerto: 18 (4d8) de fogo." }, { nome: "Erupção (Recarga 5–6, telegrafada)", texto: "Marca no chão uma linha de 18 m × 3 m no turno anterior. TR de Destreza CD 18: 36 (8d8) de fogo, metade no sucesso." }],
    reacoes: [], acoesChefe: [{ nome: "Ação de Chefe (1 por rodada, só como chefe do encontro)", texto: "No fim do turno de outra criatura: move-se até a metade do deslocamento sem provocar ataques de oportunidade, ou faz uma Garra." }], fases: [],
    pontoFraco: { alvo: "", armaIdeal: "", efeito: "" },
    espolio: '', nota: "O primeiro grande teste do grupo. Como elite, aparece em dupla nos níveis 14+.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "archvile", nome: "Arch-vile", original: "Arch-vile · 2016, Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Médio", papel: "Controlador / Chefe",
    grau: "Capitão", nd: "11", xp: 7200, prof: 4, ca: 16, caFonte: "", pv: 215, pvDados: "27d8 + 94",
    deslocamento: "12 m", vacilante: "Sim, com 33 PV ou menos (15%)", motosserra: "Imune", sentidos: "visão verdadeira 36 m",
    atributos: { FOR: 12, DES: 16, CON: 16, INT: 18, SAB: 16, CAR: 20 },
    tr: "Des +7, Sab +7, Car +9", pericias: "", resistencias: "necrótico (Corrupção)", imunidades: "fogo", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Resistência de Chefe (1/dia)", texto: "Quando falhar num TR, pode escolher passar." }, { nome: "Aura Profana", texto: "Demônios aliados a até 9 m têm +2 nas jogadas de ataque." }],
    acoes: [{ nome: "Multiataque", texto: "Três Raios de Corrupção." }, { nome: "Raio de Corrupção", texto: "Ataque de protocolo à distância: +9, alcance 36 m. Acerto: 18 (3d8 + 5) de Corrupção (ignora PEP)." }, { nome: "Pilar de Chamas (Recarga 5–6, telegrafado)", texto: "Marca um cilindro de 3 m de raio no turno anterior. TR de Destreza CD 17: 17 (5d6) de fogo + 17 (5d6) de Corrupção, metade no sucesso." }, { nome: "Invocação (1/encontro)", texto: "Abre portais: 1d4 + 1 demônios de grau Baixo ou Médio surgem a até 18 m. Conte-os no orçamento como uma onda." }],
    reacoes: [], acoesChefe: [{ nome: "", texto: "Ação de Chefe (1 por rodada, só como chefe do encontro)." }, { nome: "", texto: "Teleporta-se até 18 m ou dispara um Raio de Corrupção." }], fases: [],
    pontoFraco: { alvo: "Conjuração", armaIdeal: "Qualquer arma (25+ de dano num turno)", efeito: "Se sofrer 25 ou mais de dano num único turno enquanto marca o Pilar, o Pilar é cancelado e ele fica Vacilante já com 25% dos PV até o próximo turno dele." },
    espolio: '', nota: "O pior inimigo de uma horda: fortalece e reinvoca. Sempre prioridade.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "doomhunter", nome: "Doom Hunter", original: "Doom Hunter · Eternal", faccao: "Infernal", tipo: "Corruptor (ciborgue infernal)", tamanho: "Grande", papel: "Chefe",
    grau: "Capitão", nd: "12", xp: 8400, prof: 4, ca: 18, caFonte: "blindagem", pv: 220, pvDados: "21d10 + 105",
    deslocamento: "9 m, voo 12 m (no trenó)", vacilante: "Sim, com 33 PV ou menos (15%)", motosserra: "Imune", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 20, DES: 18, CON: 20, INT: 12, SAB: 12, CAR: 10 },
    tr: "Des +8, Con +9", pericias: "", resistencias: "", imunidades: "veneno", vulnerabilidades: "", imuneCondicoes: "envenenado", idiomas: "",
    tracos: [{ nome: "Escudo de Plasma (50)", texto: "Absorve os primeiros 50 de dano; dano de plasma contra o escudo é dobrado. Enquanto o escudo existir, o Doom Hunter não fica Vacilante." }, { nome: "Duas Fases", texto: "Com 110 PV ou menos, o trenó explode: perde o voo, ganha +3 m de deslocamento e passa a usar a Motosserra." }, { nome: "Resistência de Chefe (1/dia)", texto: "Quando falhar num TR, pode escolher passar." }],
    acoes: [{ nome: "Multiataque", texto: "Três Foguetes (fase 1) ou duas Motosserras e um Foguete (fase 2)." }, { nome: "Foguete", texto: "Ataque à distância: +8, alcance 36/108 m. Acerto: 15 (2d10 + 4) explosivo." }, { nome: "Motosserra", texto: "Ataque corpo a corpo: +9, alcance 1,5 m. Acerto: 21 (3d10 + 5) cortante." }, { nome: "Enxame de Mísseis (Recarga 5–6)", texto: "Até 4 alvos a até 36 m fazem TR de Destreza CD 17: 22 (4d10) explosivo, metade no sucesso." }],
    reacoes: [], acoesChefe: [{ nome: "Ação de Chefe (1 por rodada)", texto: "Move-se até 6 m ou dispara um Foguete." }], fases: [],
    pontoFraco: { alvo: "Escudo e trenó", armaIdeal: "Plasma (escudo), Lança-Foguetes (trenó)", efeito: "Plasma derruba o escudo em dobro; com o escudo caído, um crítico no trenó o destrói e encerra a fase 1." },
    espolio: '', nota: "Máquina de caça do Inferno. Ensina a ordem certa das armas.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "marauder", nome: "Marauder", original: "Marauder · Eternal", faccao: "Infernal", tipo: "Corruptor (sentinela corrompido)", tamanho: "Médio", papel: "Chefe / Duelista",
    grau: "Capitão", nd: "14", xp: 11500, prof: 5, ca: 18, caFonte: "armadura", pv: 190, pvDados: "20d8 + 100",
    deslocamento: "12 m", vacilante: "Sim, com 29 PV ou menos (15%)", motosserra: "Imune", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 20, DES: 20, CON: 18, INT: 12, SAB: 14, CAR: 14 },
    tr: "For +10, Des +10, Sab +7 Idiomas Argenta, Infernal", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Escudo Argent", texto: "Ataques vindos do arco frontal têm desvantagem e causam metade do dano, exceto quando os olhos dele estão verdes (Ponto Fraco)." }, { nome: "Resistência de Chefe (2/dia)", texto: "Quando falhar num TR, pode escolher passar." }],
    acoes: [{ nome: "Multiataque", texto: "Dois Machados e uma Escopeta." }, { nome: "Machado Argent", texto: "Ataque corpo a corpo: +10, alcance 1,5 m. Acerto: 18 (2d12 + 5) cortante. Os olhos brilham em verde ao erguer o machado." }, { nome: "Escopeta Infernal", texto: "Ataque à distância: +10, alcance 9/27 m. Acerto: 22 (3d10 + 5) balístico." }, { nome: "Cão Espectral (Recarga 5–6)", texto: "Invoca um cão por 2 rodadas: ataque +8, 13 (2d8 + 4) perfurante, CA 13, 20 PV, não dá recompensas." }],
    reacoes: [], acoesChefe: [{ nome: "Ação de Chefe (1 por rodada)", texto: "Recua 6 m sem provocar ataques de oportunidade ou faz uma Escopeta." }], fases: [],
    pontoFraco: { alvo: "Olhos verdes", armaIdeal: "Super Escopeta, Balista", efeito: "Durante o Machado (do anúncio até o início do próximo turno dele), ataques ignoram o Escudo Argent e têm vantagem." },
    espolio: '', nota: "O duelo que separa jogadores de sobreviventes. Nunca em grupo com outros chefes.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "tirano", nome: "Tirano", original: "Tyrant · Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Enorme", papel: "Chefe / Elite",
    grau: "Capitão", nd: "14", xp: 11500, prof: 5, ca: 19, caFonte: "blindagem", pv: 290, pvDados: "25d12 + 128",
    deslocamento: "9 m", vacilante: "Sim, com 44 PV ou menos (15%)", motosserra: "Imune", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 22, DES: 16, CON: 22, INT: 8, SAB: 12, CAR: 10 },
    tr: "For +11, Con +11 Imunidades fogo", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Resistência de Chefe (1/dia)", texto: "Quando falhar num TR, pode escolher passar." }],
    acoes: [{ nome: "Multiataque", texto: "Dois Foguetes do Braço." }, { nome: "Foguete do Braço", texto: "Ataque à distância: +8, alcance 36/108 m. Acerto: 25 (4d10 + 3) explosivo." }, { nome: "Pisão (Recarga 5–6, telegrafado)", texto: "Onda de choque de 9 m de raio. TR de Destreza CD 19: 33 (6d10) explosivo e cai; metade e não cai no sucesso." }],
    reacoes: [], acoesChefe: [{ nome: "Ação de Chefe (1 por rodada, só como chefe)", texto: "Faz um Foguete do Braço." }], fases: [],
    pontoFraco: { alvo: "", armaIdeal: "", efeito: "" },
    espolio: '', nota: "Um ciberdemônio menor. Como elite, só a partir do nível 15.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "gladiador", nome: "Gladiador", original: "Gladiator · Eternal", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Chefe",
    grau: "Comandante", nd: "18", xp: 20000, prof: 6, ca: 19, caFonte: "escudo e armadura", pv: 300, pvDados: "24d10 + 168",
    deslocamento: "12 m", vacilante: "Nunca", motosserra: "Imune", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 22, DES: 14, CON: 24, INT: 10, SAB: 14, CAR: 14 },
    tr: "For +12, Con +13, Sab +8 Imunidades fogo", pericias: "", resistencias: "", imunidades: "", vulnerabilidades: "", imuneCondicoes: "", idiomas: "",
    tracos: [{ nome: "Duas Fases", texto: "Fase 1 (escudo): ataques vindos da frente têm desvantagem, exceto contra o escudo aberto (Ponto Fraco). Fase 2 (com 150 PV ou menos): larga o escudo, CA 17, ganha o Mangual." }, { nome: "Resistência de Chefe (2/dia)", texto: "Quando falhar num TR, pode escolher passar." }],
    acoes: [{ nome: "Multiataque", texto: "Dois ataques de Maça (fase 1) ou de Mangual (fase 2)." }, { nome: "Maça", texto: "Ataque corpo a corpo: +12, alcance 3 m. Acerto: 22 (3d10 + 6) de impacto." }, { nome: "Mangual (fase 2)", texto: "Ataque corpo a corpo: +12, alcance 4,5 m. Acerto: 19 (2d12 + 6) de impacto; o alvo faz TR de Força CD 20 ou cai." }, { nome: "Onda do Escudo (Recarga 5–6, telegrafada)", texto: "Linha de 27 m × 3 m. TR de Destreza CD 20: 44 (8d10) Corrupção (ignora PEP), metade no sucesso." }],
    reacoes: [], acoesChefe: [{ nome: "Ações de Chefe (2 por rodada)", texto: "Movimento: move-se até 6 m. Golpe (custa 2): faz um ataque de Maça ou Mangual." }], fases: [],
    pontoFraco: { alvo: "Escudo aberto", armaIdeal: "Qualquer arma, logo após a Onda do Escudo", efeito: "Depois de usar a Onda, o escudo fica aberto até o fim do próximo turno do Gladiador: ataques contra ele têm vantagem e não sofrem a desvantagem da fase 1." },
    espolio: '', nota: "Arena de honra do Inferno. Combate de duas fases sem adds.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "ciberdemonio", nome: "Ciberdemônio", original: "Cyberdemon · 2016, Eternal, Dark Ages", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Enorme", papel: "Chefe",
    grau: "Comandante", nd: "19", xp: 22000, prof: 6, ca: 19, caFonte: "blindagem", pv: 330, pvDados: "24d12 + 174",
    deslocamento: "12 m", vacilante: "Nunca", motosserra: "Imune", sentidos: "visão no escuro 36 m",
    atributos: { FOR: 26, DES: 18, CON: 24, INT: 10, SAB: 14, CAR: 16 },
    tr: "For +14, Con +13, Sab +8", pericias: "", resistencias: "", imunidades: "fogo, veneno", vulnerabilidades: "", imuneCondicoes: "envenenado, amedrontado", idiomas: "",
    tracos: [{ nome: "Resistência de Chefe (2/dia)", texto: "Quando falhar num TR, pode escolher passar." }, { nome: "Duas Fases", texto: "Com 165 PV ou menos, o braço-canhão superaquece: o Multiataque passa a ter três Foguetes." }],
    acoes: [{ nome: "Multiataque", texto: "Dois Foguetes (três na fase 2)." }, { nome: "Foguete", texto: "Ataque à distância: +10, alcance 45/135 m. Acerto: 26 (4d10 + 4) explosivo; criaturas a até 1,5 m do alvo sofrem 9 (2d8) explosivo." }, { nome: "Pisão (Recarga 5–6, telegrafado)", texto: "Raio de 12 m. TR de Destreza CD 21: 44 (8d10) explosivo e cai; metade e não cai no sucesso." }],
    reacoes: [], acoesChefe: [{ nome: "Ações de Chefe (2 por rodada)", texto: "Passo: move-se até 6 m. Foguete (custa 2): faz um Foguete." }], fases: [],
    pontoFraco: { alvo: "Núcleo do peito (fase 2)", armaIdeal: "Lança-Foguetes, Balista, BFG", efeito: "Na fase 2, um crítico no núcleo causa 4d10 extra e cancela a próxima Ação de Chefe." },
    espolio: '', nota: "Ícone de fim de ato. Arena grande, cobertura destrutível.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "aranha", nome: "Aranha Mestra", original: "Spider Mastermind · 2016, Eternal", faccao: "Infernal", tipo: "Corruptor (constructo infernal)", tamanho: "Enorme", papel: "Chefe",
    grau: "Comandante", nd: "19", xp: 22000, prof: 6, ca: 19, caFonte: "blindagem", pv: 350, pvDados: "28d12 + 168",
    deslocamento: "12 m, escalada 9 m", vacilante: "Nunca", motosserra: "Imune", sentidos: "visão verdadeira 36 m",
    atributos: { FOR: 22, DES: 18, CON: 22, INT: 22, SAB: 16, CAR: 20 },
    tr: "Des +10, Int +12, Sab +9", pericias: "", resistencias: "", imunidades: "veneno, psíquico", vulnerabilidades: "", imuneCondicoes: "envenenado, enfeitiçado", idiomas: "",
    tracos: [{ nome: "Resistência de Chefe (2/dia)", texto: "Quando falhar num TR, pode escolher passar." }, { nome: "Mente do Inferno", texto: "Um demônio aliado a até 36 m pode usar a reação para atacar sempre que a Aranha usar uma Ação de Chefe." }],
    acoes: [{ nome: "Multiataque", texto: "Quatro disparos da Chaingun." }, { nome: "Chaingun", texto: "Ataque à distância: +10, alcance 36/108 m. Acerto: 20 (3d10 + 4) balístico." }, { nome: "Rajada de Plasma (Recarga 5–6)", texto: "Cone de 18 m. TR de Destreza CD 20: 45 (10d8) de plasma, metade no sucesso." }],
    reacoes: [], acoesChefe: [{ nome: "Ações de Chefe (2 por rodada)", texto: "Reposicionar: move-se até 6 m. Disparo (custa 2): um disparo da Chaingun." }], fases: [],
    pontoFraco: { alvo: "Cérebro exposto", armaIdeal: "Precisão, Balista, BFG", efeito: "Com Calor máximo da Chaingun (depois de dois Multiataques seguidos), o vidro do cérebro se abre até o fim do próximo turno dela: crítico com 19–20." },
    espolio: '', nota: "Cérebro do exército. Combine com ondas de Arachnotrons.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "khan", nome: "Khan Maykr", original: "Khan Maykr · Eternal", faccao: "Maykr", tipo: "Celestial (Maykr)", tamanho: "Grande", papel: "Chefe de Campanha",
    grau: "General", nd: "23", xp: 50000, prof: 7, ca: 20, caFonte: "", pv: 330, pvDados: "30d10 + 165",
    deslocamento: "9 m, voo 18 m (pairar)", vacilante: "Nunca", motosserra: "Imune", sentidos: "visão verdadeira 36 m",
    atributos: { FOR: 16, DES: 20, CON: 24, INT: 24, SAB: 22, CAR: 26 },
    tr: "Des +12, Sab +13, Car +15", pericias: "", resistencias: "psíquico, Argent", imunidades: "", vulnerabilidades: "", imuneCondicoes: "enfeitiçado, amedrontado", idiomas: "",
    tracos: [{ nome: "Escudo de Urdak (50)", texto: "Absorve os primeiros 50 de dano de cada fase." }, { nome: "Três Fases", texto: "Fases em 330–221, 220–111 e 110–0 PV. Em cada nova fase, o escudo se recompõe e ela invoca uma onda de Drones Maykr." }, { nome: "Resistência de Chefe (3/dia)", texto: "Quando falhar num TR, pode escolher passar." }],
    acoes: [{ nome: "Multiataque", texto: "Três Rajadas de Urdak." }, { nome: "Rajada de Urdak", texto: "Ataque à distância: +12, alcance 45/135 m. Acerto: 27 (4d10 + 5) Argent." }, { nome: "Julgamento (Recarga 5–6, telegrafado)", texto: "Quatro colunas de 3 m de raio marcadas no turno anterior. TR de Destreza CD 23: 55 (10d10) Argent, metade no sucesso." }],
    reacoes: [], acoesChefe: [{ nome: "Ações de Chefe (3 por rodada)", texto: "Planar: voa até 9 m. Rajada (custa 2): uma Rajada de Urdak. Coro (custa 2): cada inimigo a até 18 m faz TR de Sabedoria CD 23 ou fica amedrontado até o fim do próximo turno dele." }], fases: [],
    pontoFraco: { alvo: "Halo", armaIdeal: "Precisão, Balista, Unmaykr", efeito: "Um crítico no halo derruba o Escudo de Urdak na hora e cancela a próxima Ação de Chefe." },
    espolio: '', nota: "Senhora de Urdak. Combate aéreo em três fases.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "ahzrak", nome: "Príncipe Ahzrak", original: "Prince Ahzrak · The Dark Ages", faccao: "Infernal", tipo: "Corruptor (demônio)", tamanho: "Grande", papel: "Chefe de Campanha",
    grau: "General", nd: "23", xp: 50000, prof: 7, ca: 21, caFonte: "armadura", pv: 400, pvDados: "32d10 + 224",
    deslocamento: "12 m", vacilante: "Nunca", motosserra: "Imune", sentidos: "visão verdadeira 36 m",
    atributos: { FOR: 24, DES: 16, CON: 24, INT: 20, SAB: 18, CAR: 24 },
    tr: "For +14, Con +14, Car +14", pericias: "", resistencias: "necrótico (Corrupção)", imunidades: "fogo", vulnerabilidades: "", imuneCondicoes: "amedrontado, enfeitiçado", idiomas: "",
    tracos: [{ nome: "Três Fases", texto: "Fases em 400–268, 267–134 e 133–0 PV. A cada fase, a arena muda (fogo, ruínas, céu aberto)." }, { nome: "Resistência de Chefe (3/dia)", texto: "Quando falhar num TR, pode escolher passar." }],
    acoes: [{ nome: "Multiataque", texto: "Três golpes de Espada Infernal." }, { nome: "Espada Infernal", texto: "Ataque corpo a corpo: +14, alcance 3 m. Acerto: 26 (3d12 + 7) cortante + 7 (2d6) de Corrupção." }, { nome: "Decreto do Príncipe (Recarga 5–6, telegrafado)", texto: "Cone de 18 m. TR de Constituição CD 22: 58 (13d8) de Corrupção (ignora PEP), metade no sucesso." }],
    reacoes: [], acoesChefe: [{ nome: "Ações de Chefe (3 por rodada)", texto: "Passo: move-se até 6 m. Golpe (custa 2): uma Espada Infernal. Brasão (custa 3): cada criatura a até 6 m faz TR de Força CD 22 ou é empurrada 6 m e cai." }], fases: [],
    pontoFraco: { alvo: "Coroa partida", armaIdeal: "Escudo-Serra (aparar), BFC", efeito: "Ao aparar um golpe de Espada, o Príncipe fica Exposto até o fim do próximo turno: crítico com 19–20 contra ele." },
    espolio: '', nota: "O senhor da guerra da Era Sombria. Duelo final de Sentinelas.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
  {
    id: "icone", nome: "Ícone do Pecado", original: "Icon of Sin · Eternal", faccao: "Infernal", tipo: "Corruptor (titã)", tamanho: "Imenso", papel: "Chefe Final",
    grau: "General", nd: "26", xp: 90000, prof: 8, ca: 21, caFonte: "armadura de membros", pv: 420, pvDados: "24d20 + 168",
    deslocamento: "15 m", vacilante: "Nunca", motosserra: "Imune", sentidos: "visão verdadeira 36 m",
    atributos: { FOR: 26, DES: 10, CON: 28, INT: 16, SAB: 20, CAR: 24 },
    tr: "For +16, Con +17, Sab +13", pericias: "", resistencias: "necrótico (Corrupção)", imunidades: "fogo, veneno", vulnerabilidades: "", imuneCondicoes: "amedrontado, enfeitiçado, envenenado, caído", idiomas: "",
    tracos: [{ nome: "Armadura de Membros", texto: "Cinco peças (cabeça, dois braços, duas pernas) com 30 pontos cada. Dano num membro com armadura vai primeiro para a peça; enquanto houver peça, os PV não caem por ataques naquele membro." }, { nome: "Três Fases", texto: "Fase 1: armadura inteira. Fase 2 (sem 3 peças): ganha Inferno Ambulante. Fase 3 (210 PV ou menos): exposto, +1 Ação de Chefe." }, { nome: "Resistência de Chefe (3/dia)", texto: "Quando falhar num TR, pode escolher passar." }],
    acoes: [{ nome: "Multiataque", texto: "Dois Punhos e um Raio Ocular." }, { nome: "Punho", texto: "Ataque corpo a corpo: +16, alcance 9 m. Acerto: 34 (4d12 + 8) de impacto." }, { nome: "Raio Ocular", texto: "Ataque à distância: +16, alcance 60 m. Acerto: 33 (6d10) de fogo." }, { nome: "Meteoros (Recarga 5–6, telegrafado)", texto: "Cinco esferas de 6 m marcadas no turno anterior. TR de Destreza CD 25: 55 (10d10) de fogo, metade no sucesso." }],
    reacoes: [], acoesChefe: [{ nome: "Ações de Chefe (3 por rodada; 4 na fase 3)", texto: "Pisada: cada criatura a até 6 m de um pé faz TR de Destreza CD 25 ou sofre 22 (4d10) e cai. Punho (custa 2): um Punho." }], fases: [],
    pontoFraco: { alvo: "Placas de armadura", armaIdeal: "Lança-Foguetes, Balista, BFG, Martelo do Sentinela", efeito: "Destruir uma peça abre o membro: ataques nele vão direto aos PV e um crítico ali deixa o Ícone sem Ações de Chefe até o fim da rodada." },
    espolio: '', nota: "O fim do mundo em pessoa. Combate a pé, com estrutura de cerco.", lore: '', taticas: '', img: null, modelo: null, revelado: { ...R },
  },
]
