import { creatura, radiceDi } from "../dati/creature.ts";
import { nomeTuo } from "../dati/nomi-tuoi.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import type { Attacco, Carta, CartaAiuto, CartaCreatura, Condizione, Effetto, EffettoAiuto, Rarita, Serie } from "./modello.ts";
import {
  CARTE_LENTE,
  COSTO_AIUTO,
  COSTO_BASE_LEGGERA,
  COSTO_BASE_ROBUSTA,
  COSTO_LEGGENDARIA,
  CURA_BORRACCIA,
  DANNO_FIONDA,
  MANA_RETE,
  MANA_TOLTO_SABBIA,
  MANO_ZAINO,
  PESCA_BASE,
  PESCA_TACCUINO,
  PV_BASE_LEGGERA,
  RIDUZIONE_SCUDO,
  BONUS_TAMBURO,
  SCARTI_NEBBIA,
  SCHIZZO,
  SOVRACCARICO,
  SOVRACCARICO_FONTE,
} from "./numeri.ts";

/**
 * Il nome di una carta (o di una forma) nell'avventura: quello scritto in `asset/nomi.txt` o,
 * finché la riga è vuota, l'id. Le carte sono immagini disegnate da chi gioca, nome compreso
 * (brief delle partite veloci, §5): il gioco non ne inventa uno. La Spedizione invece tiene i
 * nomi del codice.
 */
export function nomeCarta(id: string): string {
  return nomeTuo(id) ?? id;
}

/**
 * Le carte dell'avventura dal 06/12/2026 (brief delle vie): 18 basi, 3 leggendarie e 20 aiuti,
 * 41 in tutto. Le evolute e le supreme di prima non sono più carte: sono FORME che una base prende
 * in partita (`forme.ts`), e qui non compaiono.
 *
 * Le creature sono le STESSE della Spedizione (nome e tipo vengono da `dati/creature.ts`): qui si
 * aggiunge solo come combattono sul tavolo. Così una creatura ha un nome solo in tutto il gioco, e
 * un ritratto solo (l'id della carta è l'id della creatura).
 *
 * Scala delle basi (brief delle vie, §4): 50–90 PV; le leggere (si evocano con 1 mana) attaccano
 * per 10–20 danni, le robuste (2 mana) per 30, con un effetto piccolo o nessuno. Le leggendarie:
 * 180–200 PV e un attacco che fa 100–120 più il Sovraccarico, il loro prezzo insieme ai 6 mana per
 * evocarle. Gli attacchi sono gratis (brief del gameplay nuovo, §1): prima le basi pagavano 1 o 2
 * mana per colpire, e il danno seguiva quel costo. Tutti i numeri che si tarano stanno in
 * `numeri.ts`, tranne PV e attacco di ogni singola carta, che sono qui.
 */

function att(nome: string, danno: number, effetto: Effetto | null = null): Attacco {
  return { nome, danno, effetto };
}
const veleno: Effetto = { e: "condizione", condizione: "avvelenato" };
const pesca: Effetto = { e: "pesca", quante: PESCA_BASE };
const chiamata: Effetto = { e: "chiamata" };
const schizzo: Effetto = { e: "panchina", quanto: SCHIZZO };
const sovraccarico: Effetto = { e: "sovraccarico", danno: SOVRACCARICO.danno, mana: SOVRACCARICO.mana };

interface Opzioni {
  /** Ha la resistenza (sempre al tipo che batte, vedi `resistenzaDi`). */
  res?: boolean;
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
 * Il mana per evocare una carta creatura dalla mano: le basi leggere 1, le robuste 2, le
 * leggendarie sempre `COSTO_LEGGENDARIA` (brief delle vie, §2).
 */
export function costoCreatura(pv: number, leggendaria: boolean): number {
  if (leggendaria) return COSTO_LEGGENDARIA;
  return pv <= PV_BASE_LEGGERA ? COSTO_BASE_LEGGERA : COSTO_BASE_ROBUSTA;
}

const SERIE_ABISSO = new Set(["cenerino", "ghiandino", "ciottolo", "nembino", "medusella", "penombra"]);

/**
 * Una carta creatura. La serie si ricava dalla linea (le leggendarie stanno nella Corona); tutte
 * le basi sono comuni, le leggendarie rare. `linea` è la carta stessa: è lei che va negli scarti.
 */
function cr(id: string, pv: number, attacco: Attacco, descrizione: string, o: Opzioni = {}): CartaCreatura {
  const c = creatura(id);
  if (radiceDi(id) !== id) throw new Error(`${id} non è una base: le evolute sono forme (forme.ts).`);
  const leggendaria = o.leggendaria ?? false;
  return {
    id,
    nome: nomeCarta(id),
    genere: "creatura",
    tipo: c.tipo,
    fase: 0,
    via: null,
    linea: id,
    costo: costoCreatura(pv, leggendaria),
    pv,
    attacco,
    debolezza: debolezzaDi(c.tipo),
    resistenza: o.res ? resistenzaDi(c.tipo) : null,
    leggendaria,
    rarita: leggendaria ? "rara" : "comune",
    serie: leggendaria ? "corona" : SERIE_ABISSO.has(id) ? "abisso" : "sorgente",
    descrizione,
  };
}

const CREATURE_CARTE: CartaCreatura[] = [
  // ── brace ──
  cr("favillo", 60, att("Graffio rovente", 20),
    "Nasce dove una scintilla cade sul muschio secco, e da allora non sta ferma un attimo."),
  cr("tizzone", 70, att("Morso ardente", 30),
    "Un pezzo di legno che ha deciso di non spegnersi mai. Scalda le tasche d'inverno."),
  cr("cenerino", 50, att("Scintille", 10, schizzo),
    "Lascia una scia grigia ovunque passi. Le braci sulla pancia si riaccendono quando ride."),

  // ── germoglio ──
  cr("muschietto", 70, att("Frustata", 30),
    "Dorme al sole con la foglia aperta. Se lo svegli, la foglia si chiude di scatto."),
  cr("felcina", 50, att("Nube di spore", 10, veleno),
    "Leggera come una foglia: il vento la sposta da un bosco all'altro."),
  cr("ghiandino", 60, att("Seme nascosto", 10, chiamata),
    "Sotterra semi ovunque e si dimentica dove. Metà dei boschi dell'isola li ha piantati lui."),

  // ── pietra ──
  cr("grevo", 90, att("Rotola", 30),
    "Un sasso che ha imparato a camminare. Ci mette un po', ma non si ferma.", { res: true }),
  cr("basaltino", 60, att("Spallata", 20),
    "Nato dalla lava raffreddata, conserva un cuore tiepido sotto la crosta nera."),
  cr("ciottolo", 50, att("Sassata", 20),
    "Liscio come un sasso di fiume, rimbalza sull'acqua per divertimento."),

  // ── tuono ──
  cr("scattino", 50, att("Scossa", 20),
    "Una stellina carica di elettricità: dove passa, i capelli si drizzano."),
  cr("volticchio", 60, att("Scintilla", 10, pesca),
    "Gira su se stesso per caricarsi. Se gira troppo, gli viene il capogiro."),
  cr("nembino", 70, att("Nube carica", 30),
    "Una nuvoletta che brontola. Se è di cattivo umore, piove solo su di te."),

  // ── marea ──
  cr("ondina", 60, att("Spruzzo", 20),
    "Una goccia che non si asciuga mai. Lascia piccole pozzanghere dove dorme."),
  cr("corallina", 80, att("Bolla", 30),
    "I suoi rami ospitano pesciolini minuscoli che la puliscono in cambio di riparo.", { res: true }),
  cr("medusella", 50, att("Puntura", 10, veleno),
    "Trasparente come il vetro: la vedi solo quando la luce la attraversa."),

  // ── ombra ──
  cr("fosco", 60, att("Morso", 20),
    "Vive negli angoli delle stanze. Se ti giri di scatto, fa finta di essere un'ombra qualsiasi."),
  cr("nebbiolo", 50, att("Tocco gelido", 10, pesca),
    "Compare all'alba nelle valli e svanisce appena il sole scalda l'aria."),
  cr("penombra", 70, att("Mano d'ombra", 30),
    "Abita il confine fra luce e buio, dove le cose non sono né l'una né l'altro."),

  // ── leggendarie: i tre boss della Spedizione, che qui si trovano solo nelle buste Corona ──
  cr("vorago", 200, att("Voragine", 100, sovraccarico),
    "Un vortice di buio che inghiotte la luce. Si dice dorma sul fondo della valle.",
    { res: true, leggendaria: true }),
  cr("fornace", 190, att("Eruzione", 110, sovraccarico),
    "Il cuore della montagna. Quando respira, le grotte si scaldano per giorni.",
    { res: true, leggendaria: true }),
  cr("tempestra", 180, att("Tempesta perfetta", 120, sovraccarico),
    "Si vede solo dalla vetta, nei giorni di temporale: un lampo che non si spegne.",
    { res: true, leggendaria: true }),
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

/**
 * `_nomeCodice` è il nome che la carta aveva prima della fase 3: resta scritto qui per dire a chi
 * legge cos'è (`rete` è la Rete da pesca), ma nel gioco si chiama come in `nomi.txt`, o col suo id.
 * Il costo viene da `COSTO_AIUTO` (dipende da cosa fa, non dalla rarità).
 */
function aiuto(id: string, _nomeCodice: string, effetto: EffettoAiuto, testo: string, rarita: Rarita, serie: Serie): CartaAiuto {
  const costo = COSTO_AIUTO[id];
  if (costo === undefined) throw new Error(`Manca il costo dell'aiuto ${id} in numeri.ts.`);
  return { id, nome: nomeCarta(id), genere: "aiuto", effetto, testo, rarita, serie, costo };
}

/**
 * I 20 aiuti della tabella del brief delle vie (§8), nello stesso ordine (per mana). Gli 11 di
 * prima tengono il loro id, così le collezioni salvate restano buone. Nessuno rimette carte nel
 * mazzo per sempre: il mazzo fa da orologio (§7), e il Vento nuovo ne ripesca tante quante ne
 * rimette.
 */
const AIUTI: CartaAiuto[] = [
  aiuto("taccuino", "Taccuino", "pesca-2", `Pesca ${PESCA_TACCUINO} carte.`, "comune", "sorgente"),
  aiuto("bussola", "Bussola", "cerca-creatura", "Cerca nel tuo mazzo una creatura e prendila in mano. Poi rimescola il mazzo.", "noncomune", "sorgente"),
  aiuto("fischietto", "Fischietto", "scambia", "Scambia la tua creatura attiva con una della tua panchina.", "noncomune", "sorgente"),
  aiuto("erbe", "Erbe amare", "guarisci", "La tua creatura attiva guarisce da veleno, sonno e confusione.", "comune", "sorgente"),
  aiuto("borraccia", "Borraccia", "cura", `Togli ${CURA_BORRACCIA} danni da una tua creatura. Una cura sola per turno.`, "comune", "sorgente"),
  aiuto("rete", "Rete da pesca", "mana-2", `In questo turno hai ${MANA_RETE} mana in più, ma non per evolvere.`, "noncomune", "abisso"),
  aiuto("lente", "Lente", "lente", `Guarda le prime ${CARTE_LENTE} carte del tuo mazzo e rimettile nell'ordine che vuoi.`, "comune", "sorgente"),
  aiuto("ancora", "Ancora", "ancora", "Fino al tuo prossimo turno l'avversario non può spostare la tua creatura attiva.", "comune", "sorgente"),
  aiuto("amuleto", "Amuleto", "amuleto", "Fino al tuo prossimo turno la tua creatura attiva ignora gli effetti degli attacchi avversari (i danni no).", "noncomune", "abisso"),
  aiuto("fionda", "Fionda", "fionda", `${DANNO_FIONDA} danni a una creatura della panchina avversaria.`, "noncomune", "sorgente"),
  aiuto("ricordo", "Ricordo", "recupera-creatura", "Riprendi in mano una creatura dalla tua pila degli scarti.", "noncomune", "abisso"),
  aiuto("sabbia", "Pugno di sabbia", "togli-mana", `Nel suo prossimo turno l'avversario ha ${MANA_TOLTO_SABBIA} mana in meno.`, "rara", "abisso"),
  aiuto("vento-nuovo", "Vento nuovo", "rimescola", "Rimescola la tua mano nel mazzo e pesca altrettante carte.", "rara", "abisso"),
  aiuto("scudo", "Scudo", "scudo", `Fino al tuo prossimo turno la tua creatura attiva subisce ${RIDUZIONE_SCUDO} danni in meno.`, "noncomune", "sorgente"),
  aiuto("seme", "Seme", "seme", "Cerca nel tuo mazzo una creatura base e mettila in panchina. Poi rimescola il mazzo.", "noncomune", "abisso"),
  aiuto("tamburo", "Tamburo", "tamburo", `In questo turno l'attacco della tua creatura attiva fa ${BONUS_TAMBURO} danni in più.`, "rara", "sorgente"),
  aiuto("zaino", "Zaino", "zaino", `Pesca finché hai ${MANO_ZAINO} carte in mano.`, "rara", "sorgente"),
  aiuto("nebbia", "Nebbia", "nebbia", `L'avversario scarta ${SCARTI_NEBBIA} carte della sua mano, scelte da lui.`, "rara", "sorgente"),
  aiuto("fonte", "Acqua di fonte", "cura-tutto", `Togli tutti i danni da una tua creatura. Nel tuo prossimo turno hai ${SOVRACCARICO_FONTE} mana in meno. Una cura sola per turno.`, "noncomune", "abisso"),
  aiuto("esca", "Esca profumata", "richiama", "Scegli una creatura nella panchina avversaria: prende il posto della sua creatura attiva.", "rara", "abisso"),
];

const TUTTE: Carta[] = [...CREATURE_CARTE, ...AIUTI];

export const CARTE: Record<string, Carta> = Object.fromEntries(TUTTE.map((c) => [c.id, c]));
/** Tutti gli id, nell'ordine dell'album: creature (per tipo), leggendarie, poi aiuti. */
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
/**
 * Una carta base: una creatura che si può scegliere come attiva iniziale e che si evolve. Le
 * leggendarie sono creature ma NON basi (brief delle vie, §1): non evitano il rimescolamento e
 * gli effetti che cercano basi non le trovano.
 */
export function eBase(id: string): boolean {
  const c = CARTE[id];
  return c?.genere === "creatura" && !c.leggendaria;
}

const CONDIZIONE: Record<Condizione, string> = {
  avvelenato: "avvelenato",
  addormentato: "addormentato",
  confuso: "confuso",
};

/** Cosa fa un attacco, in una frase. Vuota se l'attacco fa solo il danno scritto. */
export function testoAttacco(a: Attacco): string {
  const e = a.effetto;
  if (!e) return "";
  switch (e.e) {
    case "pesca":
      return `Pesca ${e.quante === 1 ? "una carta" : `${e.quante} carte`}.`;
    case "chiamata":
      return "Chiamata: cerca nel tuo mazzo una creatura base e mettila in panchina.";
    case "panchina":
      return `Anche ${e.quanto} danni a una creatura della panchina avversaria, a tua scelta.`;
    case "condizione":
      return `Il difensore è ${CONDIZIONE[e.condizione]}.`;
    case "furia":
      return `Furia: ${e.danno} danni in più se questa creatura ha già danni addosso.`;
    case "grazia":
      return `Colpo di grazia: ${e.danno} danni in più se il difensore ha metà dei PV o meno.`;
    case "carica":
      return `Carica: ${e.danno} danni in più se questa creatura è entrata in campo o si è evoluta in questo turno.`;
    case "sfondamento":
      return "Sfondamento: ignora Corazza, Scudo e resistenza.";
    case "sovraccarico":
      return `Sovraccarico: ${e.danno} danni in più, ma nel tuo prossimo turno hai ${e.mana === 1 ? "un mana" : `${e.mana} mana`} in meno.`;
    case "corazza":
      return `Corazza: fino al tuo prossimo turno questa creatura subisce ${e.quanto} danni in meno.`;
    case "rigenera":
      return `Rigenera: togli ${e.quanto} danni da questa creatura.`;
    case "gelo":
      return `Gelo: l'avversario ha ${e.mana === 1 ? "un mana" : `${e.mana} mana`} in meno nel suo prossimo turno.`;
    case "radici":
      return "Radici: l'attiva avversaria non può ritirarsi nel suo prossimo turno.";
    case "contraccolpo":
      return `Contraccolpo: chi attacca questa creatura nel prossimo turno subisce ${e.quanto} danni.`;
    case "peso":
      return `Peso: nel suo prossimo turno l'avversario paga ${e.mana === 1 ? "un mana" : `${e.mana} mana`} in più per ogni evoluzione.`;
    case "richiamo":
      return "Richiamo: prima di colpire scegli tu l'attiva avversaria fra quelle in panchina.";
    case "regressione":
      return "Regressione: l'attiva avversaria torna alla forma di prima. Non la manda KO.";
    case "colpisci-e-torna":
      return "Colpisci e torna: dopo il colpo questa creatura si scambia, gratis, con una della tua panchina.";
    case "furto":
      return "Furto: guarda la mano avversaria e scarta un aiuto.";
    case "studio":
      return `Studio: pesca finché hai ${e.finche} carte in mano.`;
  }
}

/** Il danno come si scrive sulla carta: «30», o «30+» se un effetto può farlo crescere. */
export function scrittaDanno(a: Attacco): string {
  const e = a.effetto?.e;
  const cresce = e === "furia" || e === "grazia" || e === "sovraccarico" || e === "carica";
  return cresce ? `${a.danno}+` : String(a.danno);
}
