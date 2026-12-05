import { creatura, radiceDi, stadioDi } from "../dati/creature.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import type {
  Attacco,
  Carta,
  CartaAiuto,
  CartaCreatura,
  CartaEnergia,
  Condizione,
  Effetto,
  EffettoAiuto,
  Rarita,
  Requisito,
  Serie,
  Stadio,
} from "./modello.ts";

/**
 * Tutte le carte dell'avventura: 42 creature, 6 energie, 11 aiuti.
 *
 * Le creature sono le STESSE della Spedizione (nome, tipo, chi evolve in chi vengono da
 * `dati/creature.ts`): qui si aggiunge solo come combattono sul tavolo. Così una creatura ha un
 * nome solo in tutto il gioco, e un ritratto solo (l'id della carta è l'id della creatura).
 *
 * Scala dei numeri: PV a decine, 40–70 le base, 70–110 le evolute, 110–120 le leggendarie,
 * 130–140 le supreme (il terzo stadio delle tre iniziali: arrivarci costa tre carte e due turni,
 * quindi devono reggere più di una leggendaria, che si gioca subito). Un attacco da un'energia fa
 * 10–20, da due 20–30, da tre 30–50, da quattro 50–70 (di più solo se costa qualcosa: energie
 * scartate, danni a sé o alla propria panchina, oppure energie in più da accumulare).
 */

const B: Tipo = "brace";
const G: Tipo = "germoglio";
const P: Tipo = "pietra";
const T: Tipo = "tuono";
const M: Tipo = "marea";
const O: Tipo = "ombra";
const I: Requisito = "incolore";

function att(nome: string, costo: Requisito[], danno: number, ...effetti: Effetto[]): Attacco {
  return { nome, costo, danno, effetti };
}
const moneta = (danno: number): Effetto => ({ e: "moneta-extra", danno });
const monete = (quante: number): Effetto => ({ e: "monete", quante });
const cond = (condizione: Condizione, conMoneta = false): Effetto =>
  conMoneta ? { e: "condizione", condizione, moneta: true } : { e: "condizione", condizione };
const curaSe = (quanto: number): Effetto => ({ e: "cura-se", quanto });
const dannoASe = (quanto: number, soloCroce = false): Effetto =>
  soloCroce ? { e: "danno-a-se", quanto, moneta: true } : { e: "danno-a-se", quanto };
const panchinaAvv = (quanto: number): Effetto => ({ e: "panchina-avversaria", quanto });
const panchinaPropria = (quanto: number): Effetto => ({ e: "panchina-propria", quanto });
const scarta = (quante: number, tipo?: Tipo): Effetto => (tipo ? { e: "scarta-energia", quante, tipo } : { e: "scarta-energia", quante });
const scartaAvv = (conMoneta = false): Effetto =>
  conMoneta ? { e: "scarta-energia-avversaria", moneta: true } : { e: "scarta-energia-avversaria" };
const perEnergia = (danno: number, max: number): Effetto => ({ e: "per-energia-extra", danno, max });
const perDanni = (danno: number): Effetto => ({ e: "per-danno-subito", danno });
const cercaBase: Effetto = { e: "cerca-base" };
const protezione: Effetto = { e: "protezione", moneta: true };
const bonus = (condizione: Condizione, danno: number): Effetto => ({ e: "bonus-condizione", condizione, danno });

interface Opzioni {
  /** Ha la resistenza (sempre al tipo che batte, vedi `resistenzaDi`). */
  res?: boolean;
  rarita?: Rarita;
  serie?: Serie;
  leggendaria?: boolean;
}

/** Il tipo che batte `t` nel ciclo: è la sua debolezza. */
export function debolezzaDi(t: Tipo): Tipo {
  return TIPI[(TIPI.indexOf(t) + TIPI.length - 1) % TIPI.length];
}
/** Il tipo che `t` batte: se una creatura resiste a qualcosa, resiste a questo. */
export function resistenzaDi(t: Tipo): Tipo {
  return TIPI[(TIPI.indexOf(t) + 1) % TIPI.length];
}

const SERIE_ABISSO = new Set(["cenerino", "ghiandino", "ciottolo", "nembino", "medusella", "penombra"]);
const RARE = new Set(["fiammardo", "muschione", "grevone", "saettone", "ondalta", "foscuro", "quercione", "nembone", "tenebrone"]);

/** Lo stadio della carta dallo stadio della creatura nella sua linea (1, 2, 3). */
const STADI: Stadio[] = ["base", "evoluta", "suprema"];

/**
 * Una carta creatura. Stadio, da chi evolve e serie si ricavano dalla linea della creatura: la
 * serie è quella della forma di BASE (una linea sta tutta nella stessa busta). Le supreme sono
 * sempre rare.
 */
function cr(id: string, pv: number, ritirata: number, attacchi: Attacco[], descrizione: string, o: Opzioni = {}): CartaCreatura {
  const c = creatura(id);
  const stadio = STADI[stadioDi(id) - 1];
  if (!stadio) throw new Error(`Linea troppo lunga per una carta: ${id}`);
  const evoluta = stadio !== "base";
  const radice = radiceDi(id);
  return {
    id,
    nome: c.nome,
    genere: "creatura",
    tipo: c.tipo,
    stadio,
    ...(evoluta ? { evolveDa: c.evoluzioneDi } : {}),
    pv,
    attacchi,
    debolezza: debolezzaDi(c.tipo),
    resistenza: o.res ? resistenzaDi(c.tipo) : null,
    ritirata,
    leggendaria: o.leggendaria ?? false,
    rarita: o.rarita ?? (RARE.has(id) || stadio === "suprema" ? "rara" : evoluta ? "noncomune" : "comune"),
    serie: o.serie ?? (SERIE_ABISSO.has(radice) ? "abisso" : "sorgente"),
    descrizione,
  };
}

const CREATURE_CARTE: CartaCreatura[] = [
  // ── brace ──
  cr("favillo", 50, 1, [att("Graffio rovente", [I], 10), att("Vampata", [B, I], 20, moneta(10))],
    "Nasce dove una scintilla cade sul muschio secco, e da allora non sta ferma un attimo."),
  cr("fiammardo", 80, 1, [att("Lingua di fuoco", [B, I], 30), att("Rogo ardente", [B, B, I], 60, scarta(1, B))],
    "Quando si arrabbia la fiamma in cima diventa bianca. Conviene non scoprire cosa succede dopo.", { res: true }),
  cr("fiammagno", 130, 3, [att("Corona ardente", [B, I, I], 40, panchinaAvv(10)), att("Incendio maestoso", [B, B, I, I], 90, scarta(2, B))],
    "Tre fiamme sul capo che nemmeno la pioggia spegne. Dove si ferma, la neve non attacca.", { res: true }),
  cr("tizzone", 60, 2, [att("Morso ardente", [B], 10), att("Cova la brace", [B, I, I], 30, curaSe(10))],
    "Un pezzo di legno che ha deciso di non spegnersi mai. Scalda le tasche d'inverno."),
  cr("tizzonante", 90, 2, [att("Fumo denso", [B], 10, cond("confuso", true)), att("Rogo", [B, B, I, I], 70, dannoASe(20))],
    "Le venature che brillano sul dorso sono crepe: dentro c'è più fuoco che legno.", { res: true }),
  cr("cenerino", 40, 1, [att("Cenere negli occhi", [I], 10, cond("confuso", true)), att("Scintille", [B, B], 10, panchinaAvv(10))],
    "Lascia una scia grigia ovunque passi. Le braci sulla pancia si riaccendono quando ride."),
  cr("ceneraccio", 70, 1, [att("Nube di cenere", [B], 20, cond("addormentato", true)), att("Pioggia di braci", [B, B, I], 30, panchinaAvv(10))],
    "Una nuvola di cenere calda che si muove contro vento. Chi la respira sbadiglia.", { res: true }),

  // ── germoglio ──
  cr("muschietto", 60, 1, [att("Frustata", [G], 10), att("Mette radici", [G, I], 10, curaSe(20))],
    "Dorme al sole con la foglia aperta. Se lo svegli, la foglia si chiude di scatto."),
  cr("muschione", 100, 2, [att("Frusta di rovi", [G, I], 30), att("Abbraccio verde", [G, G, I, I], 60, curaSe(20))],
    "Sulla schiena gli cresce un piccolo prato. Gli uccelli ci fanno il nido senza chiedere.", { res: true }),
  cr("selvarbo", 140, 3, [att("Linfa antica", [G, I, I], 30, curaSe(30)), att("Selva in cammino", [G, G, I, I], 80, dannoASe(20))],
    "Il prato sulla schiena è diventato un bosco intero. Quando si muove, si muove con lui.", { res: true }),
  cr("felcina", 40, 0, [att("Foglia lama", [G], 10, moneta(10)), att("Nube di spore", [G, G], 10, cond("avvelenato"))],
    "Leggera come una foglia: il vento la sposta da un bosco all'altro."),
  cr("frondosa", 70, 1, [att("Spore soporifere", [G], 10, cond("addormentato", true)), att("Tempesta di foglie", [G, G, I], 20, monete(3))],
    "Fa frusciare le fronde anche senza vento. È il suo modo di canticchiare.", { res: true }),
  cr("ghiandino", 50, 1, [att("Ghianda", [I], 10), att("Seme nascosto", [G], 0, cercaBase)],
    "Sotterra semi ovunque e si dimentica dove. Metà dei boschi dell'isola li ha piantati lui."),
  cr("quercione", 110, 3, [att("Radici profonde", [G, I, I], 40, curaSe(10)), att("Schianto di tronco", [G, G, I, I], 70, dannoASe(10))],
    "Non si sposta quasi mai. Quando lo fa, il terreno se lo ricorda per anni.", { res: true }),

  // ── pietra ──
  cr("grevo", 70, 2, [att("Rotola", [P], 10), att("Si chiude a guscio", [P, I], 0, protezione)],
    "Un sasso che ha imparato a camminare. Ci mette un po', ma non si ferma.", { res: true }),
  cr("grevone", 110, 3, [att("Valanga", [P, P, I], 50), att("Terremoto", [P, P, I, I], 70, panchinaPropria(10))],
    "Quando si siede, i sassi tutto intorno rotolano verso di lui.", { res: true }),
  cr("basaltino", 60, 2, [att("Spallata", [P], 10), att("Frana", [P, P, I], 30)],
    "Nato dalla lava raffreddata, conserva un cuore tiepido sotto la crosta nera."),
  cr("basaltone", 100, 3, [att("Pugno di basalto", [P, I], 30), att("Colata", [P, P, I, I], 50, perEnergia(10, 2))],
    "Le colonne sulla schiena sono perfettamente esagonali. Nessuno sa perché.", { res: true }),
  cr("ciottolo", 40, 1, [att("Sassata", [I], 10), att("Rimbalzo", [P], 10, monete(2))],
    "Liscio come un sasso di fiume, rimbalza sull'acqua per divertimento."),
  cr("macigno", 90, 3, [att("Rotolata", [P, I], 20, monete(2)), att("Rabbia di roccia", [P, P, I], 20, perDanni(10))],
    "Più lo colpisci, più si arrabbia. E più si arrabbia, più pesa.", { res: true }),

  // ── tuono ──
  cr("scattino", 40, 1, [att("Scossa", [T], 10, cond("paralizzato", true)), att("Saetta", [T, T, I], 40, dannoASe(10))],
    "Una stellina carica di elettricità: dove passa, i capelli si drizzano."),
  cr("saettone", 70, 1, [att("Lampo", [T, I], 30, cond("paralizzato", true)), att("Tuono", [T, T, I, I], 60, dannoASe(30, true))],
    "Si muove a zig-zag così veloce che sembra in due posti insieme.", { res: true }),
  cr("volticchio", 50, 1, [att("Scintilla", [T], 10), att("Anello elettrico", [T, T, I], 30, cond("paralizzato", true))],
    "Gira su se stesso per caricarsi. Se gira troppo, gli viene il capogiro."),
  cr("anellampo", 80, 1, [att("Corrente", [T, I], 20, perEnergia(10, 2)), att("Anello di fulmini", [T, T, I, I], 50, panchinaAvv(10))],
    "Il suo anello ronza come un alveare. Di notte illumina la strada ai viandanti.", { res: true }),
  cr("nembino", 50, 1, [att("Pioggerella", [I], 10), att("Nube carica", [T, I], 20, cond("confuso", true))],
    "Una nuvoletta che brontola. Se è di cattivo umore, piove solo su di te."),
  cr("nembone", 80, 2, [att("Cielo grigio", [T], 10, cond("addormentato")), att("Diluvio elettrico", [T, T, I], 30, bonus("addormentato", 30))],
    "Copre il sole quando vuole riposare. E quando si sveglia, tuona.", { res: true }),

  // ── marea ──
  cr("ondina", 50, 1, [att("Spruzzo", [M], 10), att("Onda", [M, I], 20, perEnergia(10, 2))],
    "Una goccia che non si asciuga mai. Lascia piccole pozzanghere dove dorme."),
  cr("ondalta", 90, 2, [att("Getto", [M, I], 30), att("Maroso", [M, M, I, I], 50, perEnergia(10, 2))],
    "Sale e scende come la marea. Nelle notti di luna piena diventa il doppio.", { res: true }),
  cr("marosone", 130, 3, [att("Onda di ritorno", [M, I, I], 30, scartaAvv(true)), att("Mareggiata", [M, M, I, I], 60, perEnergia(20, 2))],
    "Si gonfia al largo e arriva a riva tutto insieme. I pescatori lo sentono dal rumore.", { res: true }),
  cr("corallina", 60, 2, [att("Bolla", [M], 10, cond("paralizzato", true)), att("Barriera di corallo", [M, I], 10, protezione)],
    "I suoi rami ospitano pesciolini minuscoli che la puliscono in cambio di riparo.", { res: true }),
  cr("scogliera", 110, 3, [att("Risacca", [M, I, I], 40), att("Muraglia d'acqua", [M, M, I, I], 50, curaSe(20))],
    "Le navi la scambiano per un'isola. Lei le lascia fare, purché non gettino l'ancora.", { res: true }),
  cr("medusella", 40, 1, [att("Puntura", [M], 10, cond("avvelenato", true)), att("Tentacoli", [M, I], 20, monete(2))],
    "Trasparente come il vetro: la vedi solo quando la luce la attraversa."),
  cr("medusalta", 80, 1, [att("Veleno lento", [M], 20, cond("avvelenato")), att("Abbraccio urticante", [M, M, I], 40, bonus("avvelenato", 20))],
    "Fluttua a mezz'acqua senza sforzo. I suoi filamenti brillano al buio.", { res: true }),

  // ── ombra ──
  cr("fosco", 50, 1, [att("Morso", [I], 10), att("Agguato", [O, I], 20, moneta(20))],
    "Vive negli angoli delle stanze. Se ti giri di scatto, fa finta di essere un'ombra qualsiasi."),
  cr("foscuro", 80, 1, [att("Morso oscuro", [O, I], 30), att("Incubo", [O, O, I], 40, cond("addormentato", true))],
    "Al tramonto si allunga come le ombre degli alberi, fino a toccare l'orizzonte.", { res: true }),
  cr("nebbiolo", 40, 0, [att("Nebbia", [O], 0, cond("confuso")), att("Tocco gelido", [O, I], 20)],
    "Compare all'alba nelle valli e svanisce appena il sole scalda l'aria."),
  cr("caligine", 70, 1, [att("Foschia", [O], 10, cond("confuso", true)), att("Ombra divorante", [O, O, I], 30, bonus("confuso", 30))],
    "Avvolge i sentieri e li fa sembrare tutti uguali. Chi la segue si perde.", { res: true }),
  cr("penombra", 50, 1, [att("Sguardo", [O], 10, scartaAvv(true)), att("Mano d'ombra", [O, O], 30)],
    "Abita il confine fra luce e buio, dove le cose non sono né l'una né l'altro."),
  cr("tenebrone", 90, 2, [att("Risucchio", [O, I], 30, curaSe(10)), att("Notte fonda", [O, O, I, I], 60, scartaAvv(true))],
    "Dove si posa, le lanterne si affievoliscono e le stelle sembrano più vicine.", { res: true }),

  // ── leggendarie: i tre boss della Spedizione, che qui si trovano solo nelle buste Corona ──
  cr("vorago", 120, 3, [att("Gorgo", [O, O, I], 40, cond("addormentato", true)), att("Voragine", [O, O, O, I], 90, scarta(2))],
    "Un vortice di buio che inghiotte la luce. Si dice dorma sul fondo della valle.",
    { res: true, leggendaria: true, rarita: "rara", serie: "corona" }),
  cr("fornace", 120, 3, [att("Calore", [B, I, I], 40), att("Eruzione", [B, B, B, I], 100, scarta(2, B))],
    "Il cuore della montagna. Quando respira, le grotte si scaldano per giorni.",
    { res: true, leggendaria: true, rarita: "rara", serie: "corona" }),
  cr("tempestra", 110, 2, [att("Occhio del ciclone", [T, I], 20, cond("paralizzato", true)), att("Tempesta perfetta", [T, T, T, I], 90, panchinaPropria(10))],
    "Si vede solo dalla vetta, nei giorni di temporale: un lampo che non si spegne.",
    { res: true, leggendaria: true, rarita: "rara", serie: "corona" }),
];

const NOME_TIPO: Record<Tipo, string> = {
  brace: "Brace",
  germoglio: "Germoglio",
  pietra: "Pietra",
  tuono: "Tuono",
  marea: "Marea",
  ombra: "Ombra",
};
export function nomeTipo(t: Tipo): string {
  return NOME_TIPO[t];
}

const ENERGIE: CartaEnergia[] = TIPI.map((tipo) => ({
  id: `energia-${tipo}`,
  nome: `Energia ${NOME_TIPO[tipo]}`,
  genere: "energia",
  tipo,
  rarita: "comune",
  serie: "energie",
}));

function aiuto(id: string, nome: string, effetto: EffettoAiuto, testo: string, rarita: Rarita, serie: Serie): CartaAiuto {
  return { id, nome, genere: "aiuto", effetto, testo, rarita, serie };
}

const AIUTI: CartaAiuto[] = [
  aiuto("taccuino", "Taccuino", "pesca-2", "Pesca 2 carte.", "comune", "sorgente"),
  aiuto("borraccia", "Borraccia", "cura-30", "Togli 30 danni da una tua creatura.", "comune", "sorgente"),
  aiuto("erbe", "Erbe amare", "guarisci", "La tua creatura attiva guarisce da veleno, sonno, paralisi e confusione.", "comune", "sorgente"),
  aiuto("fischietto", "Fischietto", "scambia", "Scambia la tua creatura attiva con una della tua panchina.", "noncomune", "sorgente"),
  aiuto("bussola", "Bussola", "cerca-base", "Cerca nel tuo mazzo una creatura Base e prendila in mano. Poi rimescola il mazzo.", "noncomune", "sorgente"),
  aiuto("rete", "Rete da pesca", "recupera-energie", "Riprendi in mano fino a 2 energie dalla tua pila degli scarti.", "noncomune", "abisso"),
  aiuto("ricordo", "Ricordo", "recupera-creatura", "Riprendi in mano una creatura dalla tua pila degli scarti.", "noncomune", "abisso"),
  aiuto("fonte", "Acqua di fonte", "cura-tutto", "Togli tutti i danni da una tua creatura e scarta tutte le energie che ha.", "noncomune", "abisso"),
  aiuto("sabbia", "Pugno di sabbia", "rimuovi-energia", "Scarta un'energia da una creatura avversaria.", "rara", "abisso"),
  aiuto("vento-nuovo", "Vento nuovo", "rimescola-7", "Rimescola la tua mano nel mazzo e pesca 7 carte.", "rara", "abisso"),
  aiuto("esca", "Esca profumata", "richiama", "Scegli una creatura nella panchina avversaria: prende il posto della sua creatura attiva.", "rara", "abisso"),
];

const TUTTE: Carta[] = [...CREATURE_CARTE, ...ENERGIE, ...AIUTI];

export const CARTE: Record<string, Carta> = Object.fromEntries(TUTTE.map((c) => [c.id, c]));
/** Tutti gli id, nell'ordine dell'album: creature (per tipo), energie, aiuti. */
export const ID_CARTE = TUTTE.map((c) => c.id);
export const ID_CREATURE_CARTE = CREATURE_CARTE.map((c) => c.id);
export const ID_ENERGIE = ENERGIE.map((c) => c.id);
export const ID_AIUTI = AIUTI.map((c) => c.id);

export function carta(id: string): Carta {
  const c = CARTE[id];
  if (!c) throw new Error(`Carta sconosciuta: ${id}`);
  return c;
}
export function cartaCreatura(id: string): CartaCreatura {
  const c = carta(id);
  if (c.genere !== "creatura") throw new Error(`Non è una creatura: ${id}`);
  return c;
}
export function energiaDi(tipo: Tipo): string {
  return `energia-${tipo}`;
}
/** Il tipo di un'energia (le energie sono tutte di base: una carta, un'energia). */
export function tipoEnergia(id: string): Tipo {
  const c = carta(id);
  if (c.genere !== "energia") throw new Error(`Non è un'energia: ${id}`);
  return c.tipo;
}
export function eBase(id: string): boolean {
  const c = CARTE[id];
  return c?.genere === "creatura" && c.stadio === "base";
}

const CONDIZIONE: Record<Condizione, string> = {
  avvelenato: "avvelenato",
  addormentato: "addormentato",
  paralizzato: "paralizzato",
  confuso: "confuso",
};

/** Cosa fa un attacco, in una frase. Vuota se l'attacco fa solo il danno scritto. */
export function testoAttacco(a: Attacco): string {
  const frasi = a.effetti.map((e): string => {
    switch (e.e) {
      case "moneta-extra":
        return `Lancia una moneta: se esce testa, ${e.danno} danni in più.`;
      case "moneta-o-niente":
        return "Lancia una moneta: se esce croce, l'attacco non fa niente.";
      case "monete":
        return `Lancia ${e.quante} monete: ${a.danno} danni per ogni testa.`;
      case "condizione":
        return e.moneta
          ? `Lancia una moneta: se esce testa, il difensore è ${CONDIZIONE[e.condizione]}.`
          : `Il difensore è ${CONDIZIONE[e.condizione]}.`;
      case "cura-se":
        return `Togli ${e.quanto} danni da questa creatura.`;
      case "danno-a-se":
        return e.moneta
          ? `Lancia una moneta: se esce croce, questa creatura si fa ${e.quanto} danni.`
          : `Questa creatura si fa ${e.quanto} danni.`;
      case "panchina-avversaria":
        return `${e.quanto} danni anche a ogni creatura nella panchina avversaria.`;
      case "panchina-propria":
        return `${e.quanto} danni anche a ogni creatura nella tua panchina.`;
      case "scarta-energia":
        return `Scarta ${e.quante === 1 ? "un'energia" : `${e.quante} energie`}${e.tipo ? ` ${NOME_TIPO[e.tipo]}` : ""} da questa creatura.`;
      case "scarta-energia-avversaria":
        return e.moneta
          ? "Lancia una moneta: se esce testa, il difensore scarta un'energia."
          : "Il difensore scarta un'energia.";
      case "per-energia-extra":
        return `${e.danno} danni in più per ogni energia oltre il costo (al massimo ${e.max}).`;
      case "per-danno-subito":
        return `${e.danno} danni in più per ogni 10 danni che ha addosso.`;
      case "pesca":
        return `Pesca ${e.quante === 1 ? "una carta" : `${e.quante} carte`}.`;
      case "cerca-base":
        return "Cerca nel tuo mazzo una creatura Base e mettila in panchina.";
      case "protezione":
        return e.moneta
          ? "Lancia una moneta: se esce testa, nel prossimo turno avversario questa creatura non subisce niente."
          : "Nel prossimo turno avversario questa creatura non subisce niente.";
      case "bonus-condizione":
        return `${e.danno} danni in più se il difensore è ${CONDIZIONE[e.condizione]}.`;
    }
  });
  return frasi.join(" ");
}

/** Il danno come si scrive sulla carta: «30», «20×» (per testa), «30+» (può crescere), «» se zero. */
export function scrittaDanno(a: Attacco): string {
  if (a.effetti.some((e) => e.e === "monete")) return `${a.danno}×`;
  const cresce = a.effetti.some((e) => e.e === "moneta-extra" || e.e === "per-energia-extra" || e.e === "per-danno-subito" || e.e === "bonus-condizione");
  if (a.danno === 0) return cresce ? "+" : "";
  return cresce ? `${a.danno}+` : String(a.danno);
}
