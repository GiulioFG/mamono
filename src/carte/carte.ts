import { creatura, radiceDi } from "../dati/creature.ts";
import { nomeTuo } from "../dati/nomi-tuoi.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import type { Abilita, Attacco, Carta, CartaAiuto, CartaCreatura, Condizione, Effetto, EffettoAiuto, Rarita, Ruolo, Serie } from "./modello.ts";
import {
  BASI_PER_RUOLO,
  CARTE_LENTE,
  COSTO_AIUTO,
  COSTO_EVOCARE,
  COSTO_LEGGENDARIA,
  CURA_BORRACCIA,
  DANNO_FIONDA,
  FOCOLARE,
  FOTOSINTESI,
  MANA_RETE,
  MANA_TOLTO_SABBIA,
  MANO_ZAINO,
  PESCA_BASE,
  PESCA_TACCUINO,
  PIOVE_SU_DI_TE,
  RIDUZIONE_SCUDO,
  ROCCIA_MADRE,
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
 * Dalla fase 2 del brief del gameplay nuovo (§4) ogni base ha un RUOLO, che segue la famiglia
 * (§4.2): l'umanoide cresce due volte, lo spirito una, la bestia non cresce ma si risveglia. PV e
 * danno delle basi vengono dalle fasce del ruolo (`BASI_PER_RUOLO` in `numeri.ts`): qui ogni carta
 * dice solo dove cade nella fascia dei PV, come si chiama l'attacco e che effetto ha. Le
 * leggendarie non hanno un ruolo e tengono i loro numeri scritti qui: 180–200 PV e un attacco che
 * fa 100–120 più il Sovraccarico, il loro prezzo insieme ai 6 mana per evocarle.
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
  /**
   * Dove cade la base nella fascia dei PV del suo ruolo: 0 in fondo (il default), 1 in cima. Le
   * sue forme la seguono: la base più robusta ha le forme più robuste (`pvForma`).
   */
  robustezza?: number;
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
 * Il mana per evocare una carta creatura dalla mano: per le basi lo dice il ruolo (1, 2 o 3, brief
 * del gameplay nuovo §4.1), le leggendarie (ruolo null) costano sempre `COSTO_LEGGENDARIA`.
 */
export function costoCreatura(ruolo: Ruolo | null): number {
  return ruolo ? COSTO_EVOCARE[ruolo] : COSTO_LEGGENDARIA;
}

/** Arrotonda alla decina: PV e danni del gioco sono tutti decine. */
function decina(x: number): number {
  return Math.round(x / 10) * 10;
}

const SERIE_ABISSO = new Set(["cenerino", "ghiandino", "ciottolo", "nembino", "medusella", "penombra"]);

/**
 * Una carta creatura. La serie si ricava dalla linea (le leggendarie stanno nella Corona); tutte
 * le basi sono comuni, le leggendarie rare. `linea` è la carta stessa: è lei che va negli scarti.
 * `ruolo` null vuol dire leggendaria.
 */
function cr(id: string, ruolo: Ruolo | null, pv: number, attacco: Attacco, descrizione: string, res: boolean): CartaCreatura {
  const c = creatura(id);
  if (radiceDi(id) !== id) throw new Error(`${id} non è una base: le evolute sono forme (forme.ts).`);
  const leggendaria = ruolo === null;
  return {
    id,
    nome: nomeCarta(id),
    genere: "creatura",
    tipo: c.tipo,
    fase: 0,
    via: null,
    ruolo,
    abilita: null,
    linea: id,
    costo: costoCreatura(ruolo),
    pv,
    attacco,
    debolezza: debolezzaDi(c.tipo),
    resistenza: res ? resistenzaDi(c.tipo) : null,
    leggendaria,
    rarita: leggendaria ? "rara" : "comune",
    serie: leggendaria ? "corona" : SERIE_ABISSO.has(id) ? "abisso" : "sorgente",
    descrizione,
  };
}

/**
 * Una base: PV e danno dalla fascia del suo ruolo. Il danno sta in fondo alla fascia se l'attacco
 * ha un effetto, in cima se non ne ha, come prima (le basi con Veleno o Pesca colpivano per 10, le
 * altre per 20 o 30): un effetto vale una decina di danni.
 */
function base(id: string, ruolo: Ruolo, nomeAttacco: string, effetto: Effetto | null, descrizione: string, o: Opzioni = {}): CartaCreatura {
  const f = BASI_PER_RUOLO[ruolo];
  const pv = decina(f.pv[0] + (o.robustezza ?? 0) * (f.pv[1] - f.pv[0]));
  return cr(id, ruolo, pv, att(nomeAttacco, effetto ? f.danno[0] : f.danno[1], effetto), descrizione, o.res ?? false);
}

/** Una leggendaria: niente ruolo, i suoi numeri scritti qui, sempre con la resistenza. */
function leggendaria(id: string, pv: number, attacco: Attacco, descrizione: string): CartaCreatura {
  return cr(id, null, pv, attacco, descrizione, true);
}

// I ruoli per famiglia (§4.2): in ogni tipo l'umanoide ha due evoluzioni, lo spirito una, la
// bestia è la solo base. Le robustezze rifanno l'ordine dei PV di prima dentro ogni ruolo (Favillo
// e Penombra erano gli umanoidi più robusti, Grevo e Corallina le bestie, Fosco la più leggera).
// Dal passo B della fase 2 le bestie hanno tutte 120 PV (`BASI_PER_RUOLO`): le loro robustezze
// restano scritte per quando la fascia si riaprirà, ma oggi non spostano niente.
const DUE: Ruolo = "due-evoluzioni";
const UNA: Ruolo = "una-evoluzione";
const SOLO: Ruolo = "solo-base";

const CREATURE_CARTE: CartaCreatura[] = [
  // ── brace ──
  base("favillo", DUE, "Graffio rovente", null,
    "Nasce dove una scintilla cade sul muschio secco, e da allora non sta ferma un attimo.", { robustezza: 1 }),
  base("tizzone", SOLO, "Morso ardente", null,
    "Un pezzo di legno che ha deciso di non spegnersi mai. Scalda le tasche d'inverno.", { robustezza: 0.5 }),
  base("cenerino", UNA, "Scintille", schizzo,
    "Lascia una scia grigia ovunque passi. Le braci sulla pancia si riaccendono quando ride."),

  // ── germoglio ──
  base("muschietto", SOLO, "Frustata", null,
    "Dorme al sole con la foglia aperta. Se lo svegli, la foglia si chiude di scatto.", { robustezza: 0.5 }),
  base("felcina", DUE, "Nube di spore", veleno,
    "Leggera come una foglia: il vento la sposta da un bosco all'altro."),
  base("ghiandino", UNA, "Seme nascosto", chiamata,
    "Sotterra semi ovunque e si dimentica dove. Metà dei boschi dell'isola li ha piantati lui.", { robustezza: 1 }),

  // ── pietra ──
  base("grevo", SOLO, "Rotola", null,
    "Un sasso che ha imparato a camminare. Ci mette un po', ma non si ferma.", { res: true, robustezza: 1 }),
  base("basaltino", UNA, "Spallata", null,
    "Nato dalla lava raffreddata, conserva un cuore tiepido sotto la crosta nera.", { robustezza: 1 }),
  base("ciottolo", DUE, "Sassata", null,
    "Liscio come un sasso di fiume, rimbalza sull'acqua per divertimento."),

  // ── tuono ──
  base("scattino", DUE, "Scossa", null,
    "Una stellina carica di elettricità: dove passa, i capelli si drizzano."),
  base("volticchio", UNA, "Scintilla", pesca,
    "Gira su se stesso per caricarsi. Se gira troppo, gli viene il capogiro.", { robustezza: 1 }),
  base("nembino", SOLO, "Nube carica", null,
    "Una nuvoletta che brontola. Se è di cattivo umore, piove solo su di te.", { robustezza: 0.5 }),

  // ── marea ──
  base("ondina", UNA, "Spruzzo", null,
    "Una goccia che non si asciuga mai. Lascia piccole pozzanghere dove dorme.", { robustezza: 1 }),
  base("corallina", SOLO, "Bolla", null,
    "I suoi rami ospitano pesciolini minuscoli che la puliscono in cambio di riparo.", { res: true, robustezza: 0.5 }),
  base("medusella", DUE, "Puntura", veleno,
    "Trasparente come il vetro: la vedi solo quando la luce la attraversa."),

  // ── ombra ──
  base("fosco", SOLO, "Morso", null,
    "Vive negli angoli delle stanze. Se ti giri di scatto, fa finta di essere un'ombra qualsiasi."),
  base("nebbiolo", UNA, "Tocco gelido", pesca,
    "Compare all'alba nelle valli e svanisce appena il sole scalda l'aria."),
  base("penombra", DUE, "Mano d'ombra", null,
    "Abita il confine fra luce e buio, dove le cose non sono né l'una né l'altro.", { robustezza: 1 }),

  // ── leggendarie: i tre boss della Spedizione, che qui si trovano solo nelle buste Corona ──
  leggendaria("vorago", 200, att("Voragine", 100, sovraccarico),
    "Un vortice di buio che inghiotte la luce. Si dice dorma sul fondo della valle."),
  leggendaria("fornace", 190, att("Eruzione", 110, sovraccarico),
    "Il cuore della montagna. Quando respira, le grotte si scaldano per giorni."),
  leggendaria("tempestra", 180, att("Tempesta perfetta", 120, sovraccarico),
    "Si vede solo dalla vetta, nei giorni di temporale: un lampo che non si spegne."),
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
    case "branco":
      return `Branco: ${e.danno} danni in più per ogni altra tua creatura in campo dello stesso tipo, fino a ${e.tetto}.`;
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

/**
 * Il nome e la riga sotto l'attacco di ogni abilità (brief del gameplay nuovo, §4.4), coi numeri di
 * `numeri.ts`. Il nome lo leggono anche le frasi del duello («Tizzone si risveglia: Focolare!»).
 */
const ABILITA: Record<Abilita, { nome: string; testo: string }> = {
  focolare: { nome: "Focolare", testo: `Le tue creature Brace fanno ${FOCOLARE} danni in più.` },
  fotosintesi: { nome: "Fotosintesi", testo: `Alla fine del tuo turno ognuna delle tue creature Germoglio recupera ${FOTOSINTESI} PV.` },
  "roccia-madre": { nome: "Roccia madre", testo: `Le tue creature Pietra subiscono ${ROCCIA_MADRE} danni in meno dagli attacchi.` },
  "piove-su-di-te": { nome: "Piove su di te", testo: `Alla fine di ogni tuo turno l'attiva avversaria prende ${PIOVE_SU_DI_TE} danni.` },
  "pesciolini-pulitori": { nome: "Pesciolini pulitori", testo: "Le tue creature Marea non prendono condizioni." },
  "ombra-qualsiasi": { nome: "Ombra qualsiasi", testo: "Le tue creature Ombra non hanno debolezza." },
};
export function nomeAbilita(a: Abilita): string {
  return ABILITA[a].nome;
}
/** Cosa fa un'abilità, in una frase: vale finché la forma risvegliata è in campo, anche in panchina. */
export function testoAbilita(a: Abilita): string {
  return ABILITA[a].testo;
}

/** Il danno come si scrive sulla carta: «30», o «30+» se un effetto può farlo crescere. */
export function scrittaDanno(a: Attacco): string {
  const e = a.effetto?.e;
  const cresce = e === "furia" || e === "grazia" || e === "sovraccarico" || e === "carica" || e === "branco";
  return cresce ? `${a.danno}+` : String(a.danno);
}
