import { creatura, radiceDi, stadioDi } from "../dati/creature.ts";
import { nomeTuo } from "../dati/nomi-tuoi.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import type { Attacco, Carta, CartaAiuto, CartaCreatura, Condizione, Effetto, EffettoAiuto, Rarita, Serie, Stadio } from "./modello.ts";

/**
 * Il nome di una carta nell'avventura: quello scritto in `asset/nomi.txt` o, finché la riga è
 * vuota, l'id. Le carte sono immagini disegnate da chi gioca, nome compreso (brief delle partite
 * veloci, §5): il gioco non ne inventa uno. La Spedizione invece tiene i nomi del codice.
 */
export function nomeCarta(id: string): string {
  return nomeTuo(id) ?? id;
}

/**
 * Tutte le carte dell'avventura: 42 creature e 11 aiuti. Niente energie: tutto si paga col mana
 * (vedi `duello/regole.ts`).
 *
 * Le creature sono le STESSE della Spedizione (nome, tipo, chi evolve in chi vengono da
 * `dati/creature.ts`): qui si aggiunge solo come combattono sul tavolo. Così una creatura ha un
 * nome solo in tutto il gioco, e un ritratto solo (l'id della carta è l'id della creatura).
 *
 * Scala dei numeri: PV a decine, 40–70 le base, 70–110 le evolute, 110–120 le leggendarie,
 * 130–140 le supreme. Gli attacchi costano 0–3 mana: quando c'erano le energie costavano 1–4, e
 * ogni attacco ha tenuto il suo costo di allora meno uno (così i colpi più deboli sono gratis e si
 * attacca dal primo turno). Un attacco da 0 fa 10–20, da 1 20–30, da 2 30–50, da 3 50–70 (di più
 * solo se costa qualcosa: sovraccarico, danni a sé o alla propria panchina, mana in più da spendere).
 * Il costo delle creature viene da stadio e PV (`costoCreatura`), quello degli aiuti dalla rarità.
 */

function att(nome: string, costo: number, danno: number, ...effetti: Effetto[]): Attacco {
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
const sovraccarico = (quanto: number): Effetto => ({ e: "sovraccarico", quanto });
const togliMana = (conMoneta = false): Effetto => (conMoneta ? { e: "togli-mana", moneta: true } : { e: "togli-mana" });
const potenzia = (danno: number, max: number): Effetto => ({ e: "potenzia", danno, max });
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

/**
 * Il mana per evocare una creatura dalla mano. Due gradini per stadio, divisi dai PV: dentro lo
 * stesso stadio chi regge di più costa uno in più. Le leggendarie costano sempre 6. Valori di
 * partenza del 06/12/2026, da tarare giocando (il tetto del mana è 8: vedi `MANA_MASSIMO`).
 */
export function costoCreatura(stadio: Stadio, pv: number, leggendaria: boolean): number {
  if (leggendaria) return 6;
  if (stadio === "base") return pv <= 50 ? 1 : 2;
  if (stadio === "evoluta") return pv <= 80 ? 3 : 4;
  return pv <= 120 ? 5 : 6;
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
function cr(id: string, pv: number, attacchi: Attacco[], descrizione: string, o: Opzioni = {}): CartaCreatura {
  const c = creatura(id);
  const stadio = STADI[stadioDi(id) - 1];
  if (!stadio) throw new Error(`Linea troppo lunga per una carta: ${id}`);
  const evoluta = stadio !== "base";
  const radice = radiceDi(id);
  const leggendaria = o.leggendaria ?? false;
  return {
    id,
    nome: nomeCarta(id),
    genere: "creatura",
    tipo: c.tipo,
    stadio,
    ...(evoluta ? { evolveDa: c.evoluzioneDi } : {}),
    costo: costoCreatura(stadio, pv, leggendaria),
    pv,
    attacchi,
    debolezza: debolezzaDi(c.tipo),
    resistenza: o.res ? resistenzaDi(c.tipo) : null,
    leggendaria,
    rarita: o.rarita ?? (RARE.has(id) || stadio === "suprema" ? "rara" : evoluta ? "noncomune" : "comune"),
    serie: o.serie ?? (SERIE_ABISSO.has(radice) ? "abisso" : "sorgente"),
    descrizione,
  };
}

const CREATURE_CARTE: CartaCreatura[] = [
  // ── brace ──
  cr("favillo", 50, [att("Graffio rovente", 0, 10), att("Vampata", 1, 20, moneta(10))],
    "Nasce dove una scintilla cade sul muschio secco, e da allora non sta ferma un attimo."),
  cr("fiammardo", 80, [att("Lingua di fuoco", 1, 30), att("Rogo ardente", 2, 60, sovraccarico(1))],
    "Quando si arrabbia la fiamma in cima diventa bianca. Conviene non scoprire cosa succede dopo.", { res: true }),
  cr("fiammagno", 130, [att("Corona ardente", 2, 40, panchinaAvv(10)), att("Incendio maestoso", 3, 90, sovraccarico(2))],
    "Tre fiamme sul capo che nemmeno la pioggia spegne. Dove si ferma, la neve non attacca.", { res: true }),
  cr("tizzone", 60, [att("Morso ardente", 0, 10), att("Cova la brace", 2, 30, curaSe(10))],
    "Un pezzo di legno che ha deciso di non spegnersi mai. Scalda le tasche d'inverno."),
  cr("tizzonante", 90, [att("Fumo denso", 0, 10, cond("confuso", true)), att("Rogo", 3, 70, dannoASe(20))],
    "Le venature che brillano sul dorso sono crepe: dentro c'è più fuoco che legno.", { res: true }),
  cr("cenerino", 40, [att("Cenere negli occhi", 0, 10, cond("confuso", true)), att("Scintille", 1, 10, panchinaAvv(10))],
    "Lascia una scia grigia ovunque passi. Le braci sulla pancia si riaccendono quando ride."),
  cr("ceneraccio", 70, [att("Nube di cenere", 0, 20, cond("addormentato", true)), att("Pioggia di braci", 2, 30, panchinaAvv(10))],
    "Una nuvola di cenere calda che si muove contro vento. Chi la respira sbadiglia.", { res: true }),

  // ── germoglio ──
  cr("muschietto", 60, [att("Frustata", 0, 10), att("Mette radici", 1, 10, curaSe(20))],
    "Dorme al sole con la foglia aperta. Se lo svegli, la foglia si chiude di scatto."),
  cr("muschione", 100, [att("Frusta di rovi", 1, 30), att("Abbraccio verde", 3, 60, curaSe(20))],
    "Sulla schiena gli cresce un piccolo prato. Gli uccelli ci fanno il nido senza chiedere.", { res: true }),
  cr("selvarbo", 140, [att("Linfa antica", 2, 30, curaSe(30)), att("Selva in cammino", 3, 80, dannoASe(20))],
    "Il prato sulla schiena è diventato un bosco intero. Quando si muove, si muove con lui.", { res: true }),
  cr("felcina", 40, [att("Foglia lama", 0, 10, moneta(10)), att("Nube di spore", 1, 10, cond("avvelenato"))],
    "Leggera come una foglia: il vento la sposta da un bosco all'altro."),
  cr("frondosa", 70, [att("Spore soporifere", 0, 10, cond("addormentato", true)), att("Tempesta di foglie", 2, 20, monete(3))],
    "Fa frusciare le fronde anche senza vento. È il suo modo di canticchiare.", { res: true }),
  cr("ghiandino", 50, [att("Ghianda", 0, 10), att("Seme nascosto", 0, 0, cercaBase)],
    "Sotterra semi ovunque e si dimentica dove. Metà dei boschi dell'isola li ha piantati lui."),
  cr("quercione", 110, [att("Radici profonde", 2, 40, curaSe(10)), att("Schianto di tronco", 3, 70, dannoASe(10))],
    "Non si sposta quasi mai. Quando lo fa, il terreno se lo ricorda per anni.", { res: true }),

  // ── pietra ──
  cr("grevo", 70, [att("Rotola", 0, 10), att("Si chiude a guscio", 1, 0, protezione)],
    "Un sasso che ha imparato a camminare. Ci mette un po', ma non si ferma.", { res: true }),
  cr("grevone", 110, [att("Valanga", 2, 50), att("Terremoto", 3, 70, panchinaPropria(10))],
    "Quando si siede, i sassi tutto intorno rotolano verso di lui.", { res: true }),
  cr("basaltino", 60, [att("Spallata", 0, 10), att("Frana", 2, 30)],
    "Nato dalla lava raffreddata, conserva un cuore tiepido sotto la crosta nera."),
  cr("basaltone", 100, [att("Pugno di basalto", 1, 30), att("Colata", 3, 50, potenzia(10, 2))],
    "Le colonne sulla schiena sono perfettamente esagonali. Nessuno sa perché.", { res: true }),
  cr("ciottolo", 40, [att("Sassata", 0, 10), att("Rimbalzo", 0, 10, monete(2))],
    "Liscio come un sasso di fiume, rimbalza sull'acqua per divertimento."),
  cr("macigno", 90, [att("Rotolata", 1, 20, monete(2)), att("Rabbia di roccia", 2, 20, perDanni(10))],
    "Più lo colpisci, più si arrabbia. E più si arrabbia, più pesa.", { res: true }),

  // ── tuono ──
  cr("scattino", 40, [att("Scossa", 0, 10, cond("paralizzato", true)), att("Saetta", 2, 40, dannoASe(10))],
    "Una stellina carica di elettricità: dove passa, i capelli si drizzano."),
  cr("saettone", 70, [att("Lampo", 1, 30, cond("paralizzato", true)), att("Tuono", 3, 60, dannoASe(30, true))],
    "Si muove a zig-zag così veloce che sembra in due posti insieme.", { res: true }),
  cr("volticchio", 50, [att("Scintilla", 0, 10), att("Anello elettrico", 2, 30, cond("paralizzato", true))],
    "Gira su se stesso per caricarsi. Se gira troppo, gli viene il capogiro."),
  cr("anellampo", 80, [att("Corrente", 1, 20, potenzia(10, 2)), att("Anello di fulmini", 3, 50, panchinaAvv(10))],
    "Il suo anello ronza come un alveare. Di notte illumina la strada ai viandanti.", { res: true }),
  cr("nembino", 50, [att("Pioggerella", 0, 10), att("Nube carica", 1, 20, cond("confuso", true))],
    "Una nuvoletta che brontola. Se è di cattivo umore, piove solo su di te."),
  cr("nembone", 80, [att("Cielo grigio", 0, 10, cond("addormentato")), att("Diluvio elettrico", 2, 30, bonus("addormentato", 30))],
    "Copre il sole quando vuole riposare. E quando si sveglia, tuona.", { res: true }),

  // ── marea ──
  cr("ondina", 50, [att("Spruzzo", 0, 10), att("Onda", 1, 20, potenzia(10, 2))],
    "Una goccia che non si asciuga mai. Lascia piccole pozzanghere dove dorme."),
  cr("ondalta", 90, [att("Getto", 1, 30), att("Maroso", 3, 50, potenzia(10, 2))],
    "Sale e scende come la marea. Nelle notti di luna piena diventa il doppio.", { res: true }),
  cr("marosone", 130, [att("Onda di ritorno", 2, 30, togliMana(true)), att("Mareggiata", 3, 60, potenzia(20, 2))],
    "Si gonfia al largo e arriva a riva tutto insieme. I pescatori lo sentono dal rumore.", { res: true }),
  cr("corallina", 60, [att("Bolla", 0, 10, cond("paralizzato", true)), att("Barriera di corallo", 1, 10, protezione)],
    "I suoi rami ospitano pesciolini minuscoli che la puliscono in cambio di riparo.", { res: true }),
  cr("scogliera", 110, [att("Risacca", 2, 40), att("Muraglia d'acqua", 3, 50, curaSe(20))],
    "Le navi la scambiano per un'isola. Lei le lascia fare, purché non gettino l'ancora.", { res: true }),
  cr("medusella", 40, [att("Puntura", 0, 10, cond("avvelenato", true)), att("Tentacoli", 1, 20, monete(2))],
    "Trasparente come il vetro: la vedi solo quando la luce la attraversa."),
  cr("medusalta", 80, [att("Veleno lento", 0, 20, cond("avvelenato")), att("Abbraccio urticante", 2, 40, bonus("avvelenato", 20))],
    "Fluttua a mezz'acqua senza sforzo. I suoi filamenti brillano al buio.", { res: true }),

  // ── ombra ──
  cr("fosco", 50, [att("Morso", 0, 10), att("Agguato", 1, 20, moneta(20))],
    "Vive negli angoli delle stanze. Se ti giri di scatto, fa finta di essere un'ombra qualsiasi."),
  cr("foscuro", 80, [att("Morso oscuro", 1, 30), att("Incubo", 2, 40, cond("addormentato", true))],
    "Al tramonto si allunga come le ombre degli alberi, fino a toccare l'orizzonte.", { res: true }),
  cr("nebbiolo", 40, [att("Nebbia", 0, 0, cond("confuso")), att("Tocco gelido", 1, 20)],
    "Compare all'alba nelle valli e svanisce appena il sole scalda l'aria."),
  cr("caligine", 70, [att("Foschia", 0, 10, cond("confuso", true)), att("Ombra divorante", 2, 30, bonus("confuso", 30))],
    "Avvolge i sentieri e li fa sembrare tutti uguali. Chi la segue si perde.", { res: true }),
  cr("penombra", 50, [att("Sguardo", 0, 10, togliMana(true)), att("Mano d'ombra", 1, 30)],
    "Abita il confine fra luce e buio, dove le cose non sono né l'una né l'altro."),
  cr("tenebrone", 90, [att("Risucchio", 1, 30, curaSe(10)), att("Notte fonda", 3, 60, togliMana(true))],
    "Dove si posa, le lanterne si affievoliscono e le stelle sembrano più vicine.", { res: true }),

  // ── leggendarie: i tre boss della Spedizione, che qui si trovano solo nelle buste Corona ──
  cr("vorago", 120, [att("Gorgo", 2, 40, cond("addormentato", true)), att("Voragine", 3, 90, sovraccarico(2))],
    "Un vortice di buio che inghiotte la luce. Si dice dorma sul fondo della valle.",
    { res: true, leggendaria: true, rarita: "rara", serie: "corona" }),
  cr("fornace", 120, [att("Calore", 2, 40), att("Eruzione", 3, 100, sovraccarico(2))],
    "Il cuore della montagna. Quando respira, le grotte si scaldano per giorni.",
    { res: true, leggendaria: true, rarita: "rara", serie: "corona" }),
  cr("tempestra", 110, [att("Occhio del ciclone", 1, 20, cond("paralizzato", true)), att("Tempesta perfetta", 3, 90, panchinaPropria(10))],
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

/** Gli aiuti costano mana secondo la rarità: i comuni sono gratis, i rari ne chiedono 2. */
const COSTO_AIUTO: Record<Rarita, number> = { comune: 0, noncomune: 1, rara: 2 };

/**
 * `_nomeCodice` è il nome che la carta aveva prima della fase 3: resta scritto qui per dire a chi
 * legge cos'è (`rete` è la Rete da pesca), ma nel gioco si chiama come in `nomi.txt`, o col suo id.
 */
function aiuto(id: string, _nomeCodice: string, effetto: EffettoAiuto, testo: string, rarita: Rarita, serie: Serie): CartaAiuto {
  return { id, nome: nomeCarta(id), genere: "aiuto", effetto, testo, rarita, serie, costo: COSTO_AIUTO[rarita] };
}

/** Quanto mana toglie il Pugno di sabbia: 2, perché costa 2 (con 1 sarebbe stato uno scambio in perdita). */
export const MANA_TOLTO_SABBIA = 2;
/** Quanto mana in meno al prossimo turno costa l'Acqua di fonte. */
export const SOVRACCARICO_FONTE = 2;

const AIUTI: CartaAiuto[] = [
  aiuto("taccuino", "Taccuino", "pesca-2", "Pesca 2 carte.", "comune", "sorgente"),
  aiuto("borraccia", "Borraccia", "cura-30", "Togli 30 danni da una tua creatura.", "comune", "sorgente"),
  aiuto("erbe", "Erbe amare", "guarisci", "La tua creatura attiva guarisce da veleno, sonno, paralisi e confusione.", "comune", "sorgente"),
  aiuto("fischietto", "Fischietto", "scambia", "Scambia la tua creatura attiva con una della tua panchina.", "noncomune", "sorgente"),
  aiuto("bussola", "Bussola", "cerca-creatura", "Cerca nel tuo mazzo una creatura e prendila in mano. Poi rimescola il mazzo.", "noncomune", "sorgente"),
  aiuto("rete", "Rete da pesca", "mana-2", "In questo turno hai 2 mana in più.", "noncomune", "abisso"),
  aiuto("ricordo", "Ricordo", "recupera-creatura", "Riprendi in mano una creatura dalla tua pila degli scarti.", "noncomune", "abisso"),
  aiuto("fonte", "Acqua di fonte", "cura-tutto", `Togli tutti i danni da una tua creatura. Nel tuo prossimo turno hai ${SOVRACCARICO_FONTE} mana in meno.`, "noncomune", "abisso"),
  aiuto("sabbia", "Pugno di sabbia", "togli-mana", `Nel suo prossimo turno l'avversario ha ${MANA_TOLTO_SABBIA} mana in meno.`, "rara", "abisso"),
  aiuto("vento-nuovo", "Vento nuovo", "rimescola-5", "Rimescola la tua mano nel mazzo e pesca 5 carte.", "rara", "abisso"),
  aiuto("esca", "Esca profumata", "richiama", "Scegli una creatura nella panchina avversaria: prende il posto della sua creatura attiva.", "rara", "abisso"),
];

const TUTTE: Carta[] = [...CREATURE_CARTE, ...AIUTI];

export const CARTE: Record<string, Carta> = Object.fromEntries(TUTTE.map((c) => [c.id, c]));
/** Tutti gli id, nell'ordine dell'album: creature (per tipo), poi aiuti. */
export const ID_CARTE = TUTTE.map((c) => c.id);
export const ID_CREATURE_CARTE = CREATURE_CARTE.map((c) => c.id);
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
export function eBase(id: string): boolean {
  const c = CARTE[id];
  return c?.genere === "creatura" && c.stadio === "base";
}

/**
 * Quanto costa un'evoluta giocata SOPRA la creatura da cui evolve: la differenza fra i due costi,
 * mai meno di 1 (evolvere non è mai gratis). Evocata da sola costa invece il suo `costo` pieno.
 */
export function costoEvoluzione(id: string): number {
  const c = cartaCreatura(id);
  if (!c.evolveDa) throw new Error(`${c.nome} non evolve da niente.`);
  return Math.max(1, c.costo - cartaCreatura(c.evolveDa).costo);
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
      case "sovraccarico":
        return `Sovraccarico: nel tuo prossimo turno hai ${e.quanto} mana in meno.`;
      case "togli-mana":
        return e.moneta
          ? "Lancia una moneta: se esce testa, l'avversario ha 1 mana in meno nel suo prossimo turno."
          : "L'avversario ha 1 mana in meno nel suo prossimo turno.";
      case "potenzia":
        return `Potenzia: spende il mana che ti resta (al massimo ${e.max}), ${e.danno} danni in più per ognuno.`;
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
  const cresce = a.effetti.some((e) => e.e === "moneta-extra" || e.e === "potenzia" || e.e === "per-danno-subito" || e.e === "bonus-condizione");
  if (a.danno === 0) return cresce ? "+" : "";
  return cresce ? `${a.danno}+` : String(a.danno);
}
