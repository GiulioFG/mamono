import { AVVERSARI, FINALE, MAESTRI, sfidantiDellaRegione } from "../avventura/avversari.ts";
import { LIVELLO_DEL_PORTALE } from "../avventura/obiettivi.ts";
import { nuovaPartita, scegliMazzoIniziale, traversataVuota, type Partita } from "../avventura/partita.ts";
import { SOGLIA_LEGAME_AIUTO, SOGLIE_LEGAME, contaCopie } from "../avventura/legami.ts";
import { REGIONI } from "../avventura/regioni.ts";
import { chiaveAspetto } from "../carte/aspetti.ts";
import type { SerieBusta } from "../carte/buste.ts";
import { ID_CARTE, ID_CREATURE_CARTE } from "../carte/carte.ts";
import { MAZZI_INIZIALI } from "../carte/mazzi.ts";
import { paginaVuota } from "../scalata/diario.ts";
import { BASI_DEL_GIOCO } from "../scalata/giorno.ts";
import { LIVELLO_MASSIMO } from "../scalata/maestria.ts";
import { QUOTA_MASSIMA, SOGLIE_MAESTRIA } from "../scalata/numeri.ts";
import { daiMaestria } from "../scalata/scalata.ts";
import type { Tipo } from "../motore/tipi.ts";

/**
 * La MODALITÀ SVILUPPATORE (11/12/2026, chiesta da Giulio: «una versione del gioco in cui posso
 * provare tutto»): lo stesso gioco, con un salvataggio suo e un pannello che apre, dà e azzera.
 * Qui la parte pura: come si riconosce, dove salva, e cosa fa ogni pulsante alla partita. Il
 * pannello (`sviluppo.ts`) chiama queste funzioni e non sa altro.
 *
 * Il salvataggio è A PARTE (`CHIAVE_SVILUPPATORE`): niente di quello che si fa qui tocca la partita
 * vera, che resta dov'era e si ritrova uscendo. Ogni pulsante è una funzione pura del motore che
 * prende una partita e ne dà un'altra, come quelle del gioco: si mette in `aggiorna` e si salva.
 *
 * Si entra con `?modo=sviluppatore` nell'indirizzo (dal titolo c'è la voce), e solo con
 * `npm run dev`: nella build per i tester non c'è la voce e l'indirizzo non apre niente (`stato.ts`).
 */

export const MODO_SVILUPPATORE = "sviluppatore";
/** Il salvataggio di prova. Quello vero è «gioco-creature:avventura» (`stato.ts`): non si toccano. */
export const CHIAVE_SVILUPPATORE = "gioco-creature:sviluppatore";
export const CHIAVE_VERA = "gioco-creature:avventura";

/** Dalla parte «?…» dell'indirizzo (`location.search`): si è in modalità sviluppatore? */
export function modalitaSviluppatore(cerca: string): boolean {
  return new URLSearchParams(cerca).get("modo") === MODO_SVILUPPATORE;
}

/** La chiave del salvataggio da usare. */
export function chiaveSalvataggio(sviluppo: boolean): string {
  return sviluppo ? CHIAVE_SVILUPPATORE : CHIAVE_VERA;
}

/** Le Monetine della partita di prova: tante da non doverci pensare, e un numero che si legge. */
export const CONCHIGLIE_DI_PROVA = 99_999;
/** Le buste da aprire che dà «Buste da aprire»: tre per serie. */
export const BUSTE_DI_PROVA: readonly SerieBusta[] = ["sorgente", "sorgente", "sorgente", "abisso", "abisso", "abisso", "corona", "corona", "corona"];

/** I sei sigilli, nell'ordine dei maestri. */
const SIGILLI: Tipo[] = [...new Set(MAESTRI.map((a) => a.sigillo!))];

// ── I pulsanti ───────────────────────────────────────────────────────────────────────────────

/** Tutte le carte (una copia, come nel gioco), tutte le cromatiche, tutte viste nell'album. */
export function collezioneCompleta(p0: Partita): Partita {
  const p = structuredClone(p0);
  for (const id of ID_CARTE) {
    p.collezione[id] = Math.max(1, p.collezione[id] ?? 0);
    p.viste[id] = true;
    // Una carta tua ne ha almeno una copia: senza, rileggendo il salvataggio gli aiuti la
    // prenderebbero dalla collezione (`leggiCopie`) e la partita non tornerebbe uguale.
    if (contaCopie(id)) p.copie[id] = Math.max(1, p.copie[id] ?? 0);
  }
  for (const id of ID_CREATURE_CARTE) {
    const k = chiaveAspetto({ carta: id, cromatico: true });
    p.aspetti[k] = Math.max(1, p.aspetti[k] ?? 0);
  }
  return p;
}

export function conConchiglie(p0: Partita, n = CONCHIGLIE_DI_PROVA): Partita {
  return { ...structuredClone(p0), conchiglie: n };
}

/** Tre buste per serie in più, da aprire dalla Bottega. */
/**
 * Copie per provare i Legami: le prime tre basi del gioco al Legame 2, le tre dopo al Legame 1, le
 * altre a una copia dal Legame 1, così la prossima busta che le contiene ne stringe uno. Le basi
 * diventano tue (una copia contata senza la carta non esiste). Copie già più alte restano. Per gli
 * aiuti lo stesso con la loro soglia: i primi due col Legame, gli altri a una copia.
 */
export function copiePerLegami(p0: Partita): Partita {
  const p = structuredClone(p0);
  BASI_DEL_GIOCO.forEach((id, i) => {
    const n = i < 3 ? SOGLIE_LEGAME[1] : i < 6 ? SOGLIE_LEGAME[0] : SOGLIE_LEGAME[0] - 1;
    p.collezione[id] = Math.max(1, p.collezione[id] ?? 0);
    p.viste[id] = true;
    p.copie[id] = Math.max(n, p.copie[id] ?? 0);
  });
  ID_CARTE.filter((id) => !ID_CREATURE_CARTE.includes(id)).forEach((id, i) => {
    p.collezione[id] = Math.max(1, p.collezione[id] ?? 0);
    p.viste[id] = true;
    p.copie[id] = Math.max(i < 2 ? SOGLIA_LEGAME_AIUTO : SOGLIA_LEGAME_AIUTO - 1, p.copie[id] ?? 0);
  });
  return p;
}

export function conBuste(p0: Partita): Partita {
  const p = structuredClone(p0);
  p.busteDaAprire.push(...BUSTE_DI_PROVA);
  return p;
}

/**
 * I sei sigilli d'oro: si aprono il Faro e la busta Corona, senza aver battuto nessuno. Serve a
 * provare la strada da un punto qualunque (Nico per la prima volta, per esempio).
 */
export function tuttiISigilli(p0: Partita): Partita {
  const p = structuredClone(p0);
  p.sigilli = [...SIGILLI];
  p.storia["faro-aperto"] = true;
  return p;
}

/**
 * Tutti battuti nella prima traversata, Nico compreso: con i sigilli, il Faro, i titoli di coda
 * già visti (`storia.finale`), la Scalata (si apre col primo campione) e la Seconda traversata
 * (si apre con Nico). Chi aveva già vittorie le tiene.
 */
export function battiTutti(p0: Partita): Partita {
  const p = tuttiISigilli(p0);
  for (const a of AVVERSARI) p.vittorie[a.id] = Math.max(1, p.vittorie[a.id] ?? 0);
  p.storia["finale"] = true;
  return p;
}

/**
 * La prima traversata da capo: nessuno battuto, nessun sigillo, Faro chiuso. Collezione, mazzi,
 * Monetine, Scalata e Seconda traversata restano: per provarle di nuovo dall'inizio ci sono i
 * loro pulsanti. Con Nico non battuto la Scalata e la traversata si chiudono (`scalataAperta`,
 * `traversataAperta`), anche se le loro cose restano salvate.
 */
export function nessunoBattuto(p0: Partita): Partita {
  const p = structuredClone(p0);
  p.vittorie = {};
  p.sconfitte = {};
  p.sigilli = [];
  delete p.storia["faro-aperto"];
  delete p.storia["finale"];
  return p;
}

/** La Seconda traversata fatta tutta: sigilli d'argento, tutti battuti. Si apre anche, se era chiusa. */
export function traversataCompleta(p0: Partita): Partita {
  const p = structuredClone(p0);
  p.vittorie[FINALE] = Math.max(1, p.vittorie[FINALE] ?? 0);
  p.traversata.sigilli = [...SIGILLI];
  for (const a of AVVERSARI) p.traversata.vittorie[a.id] = Math.max(1, p.traversata.vittorie[a.id] ?? 0);
  return p;
}

/** La Seconda traversata da capo (aperta, se Nico è battuto): nessun sigillo d'argento, nessuna cornice. */
export function traversataDaCapo(p0: Partita): Partita {
  return { ...structuredClone(p0), traversata: traversataVuota() };
}

/** Tutte le Quote della Scalata si possono scegliere. */
export function tutteLeQuote(p0: Partita): Partita {
  return { ...structuredClone(p0), quotaAperta: QUOTA_MASSIMA };
}

/** Toglie le due run in corso (la Scalata e quella del giorno), senza riscuoterle. */
export function senzaRun(p0: Partita): Partita {
  return { ...structuredClone(p0), scalata: null, scalataDelGiorno: null };
}

/**
 * Ogni base al livello di Maestria `livello`. Salendo si passa da `daiMaestria`, come una run vera,
 * quindi al livello 5 arriva anche il premio (la cromatica, o le Monetine se c'era già).
 * Scendendo i punti si abbassano e basta: quello che il livello aveva dato resta.
 */
export function maestriaATutte(p0: Partita, livello: number): Partita {
  const l = Math.max(0, Math.min(LIVELLO_MASSIMO, Math.trunc(livello)));
  const obiettivo = SOGLIE_MAESTRIA[l];
  const p = structuredClone(p0);
  const mancano: Record<string, number> = {};
  for (const base of BASI_DEL_GIOCO) {
    const ora = p.maestria[base] ?? 0;
    if (ora < obiettivo) mancano[base] = obiettivo - ora;
    else if (ora > obiettivo) p.maestria[base] = obiettivo;
  }
  return daiMaestria(p, mancano).partita;
}

/**
 * I quattro dorsi da sbloccare, tutti aperti. I dorsi non si salvano: si leggono dagli obiettivi
 * (`dorsoSbloccato`), quindi per aprirli la partita di prova deve averli raggiunti davvero. Qui
 * si fa il minimo per ognuno: tutte le carte e le cromatiche (Grimorio), la Seconda traversata
 * fatta (Draghi), ogni base almeno al livello di Maestria del Portale, senza abbassare chi è più
 * su, e nel diario una run vinta alla Quota più alta col primo compagno (Corona).
 */
export function tuttiIDorsi(p0: Partita): Partita {
  const completa = traversataCompleta(collezioneCompleta(p0));
  const soglia = SOGLIE_MAESTRIA[LIVELLO_DEL_PORTALE];
  const mancano: Record<string, number> = {};
  for (const base of BASI_DEL_GIOCO) {
    const ora = completa.maestria[base] ?? 0;
    if (ora < soglia) mancano[base] = soglia - ora;
  }
  const p = daiMaestria(completa, mancano).partita;
  const compagno = BASI_DEL_GIOCO[0];
  p.diario = { ...p.diario, [compagno]: { ...paginaVuota(), ...p.diario[compagno], quota: QUOTA_MASSIMA } };
  p.quotaAperta = QUOTA_MASSIMA;
  return p;
}

/** Le sfide del giorno da capo: alla prossima apertura della bacheca si estraggono di nuovo. */
export function sfideNuove(p0: Partita): Partita {
  return { ...structuredClone(p0), sfide: { giorno: "", avversari: [], vinte: [] } };
}

/** Gli obiettivi tornano da riscuotere (quelli raggiunti): per riprovare i premi. */
export function obiettiviDaCapo(p0: Partita): Partita {
  return { ...structuredClone(p0), obiettiviRiscossi: {} };
}

/**
 * La partita con cui si entra la prima volta: il primo mazzo iniziale scelto, tutte le carte e le
 * cromatiche, le Monetine e le buste, tutti battuti (sigilli, Faro, Scalata e Seconda traversata
 * aperti) e tutte le Quote. Maestria a zero, Seconda traversata da fare: si provano salendo.
 */
export function partitaSviluppatore(seme: number): Partita {
  let p = scegliMazzoIniziale(nuovaPartita(seme), MAZZI_INIZIALI[0].id);
  p = collezioneCompleta(p);
  p = conConchiglie(p);
  p = conBuste(p);
  p = battiTutti(p);
  return tutteLeQuote(p);
}

/** Un pulsante del pannello: cosa dice e cosa fa alla partita. */
export interface AzioneSviluppo {
  id: string;
  testo: string;
  nota: string;
  fa: (p: Partita) => Partita;
}

export interface GruppoSviluppo {
  titolo: string;
  azioni: AzioneSviluppo[];
}

/** I pulsanti del pannello, a gruppi, nell'ordine in cui si vedono. */
export const AZIONI_SVILUPPO: GruppoSviluppo[] = [
  {
    titolo: "Collezione",
    azioni: [
      { id: "carte", testo: "Tutte le carte", nota: "e tutte le cromatiche", fa: collezioneCompleta },
      { id: "conchiglie", testo: "Monetine a 99.999", nota: "per la Bottega", fa: (p) => conConchiglie(p) },
      { id: "buste", testo: "Buste da aprire", nota: "tre per serie, nella Bottega", fa: conBuste },
      { id: "legami", testo: "Copie per i Legami", nota: "3 basi al Legame 2, 3 al Legame 1, le altre a una copia; 2 aiuti col Legame, gli altri a una copia", fa: copiePerLegami },
      { id: "dorsi", testo: "Tutti i dorsi", nota: "i quattro obiettivi raggiunti: album, traversata, Maestria, Quota", fa: tuttiIDorsi },
    ],
  },
  {
    titolo: "Prima traversata",
    azioni: [
      { id: "batti-tutti", testo: "Batti tutti", nota: "sigilli, Faro, finale: si aprono Scalata e Seconda traversata", fa: battiTutti },
      { id: "sigilli", testo: "Solo i sei sigilli", nota: "il Faro aperto, Nico ancora da battere", fa: tuttiISigilli },
      { id: "nessuno", testo: "Nessuno battuto", nota: "la strada da capo, la collezione resta", fa: nessunoBattuto },
    ],
  },
  {
    titolo: "Seconda traversata",
    azioni: [
      { id: "traversata-tutta", testo: "Fatta tutta", nota: "sigilli d'argento, tutti battuti", fa: traversataCompleta },
      { id: "traversata-capo", testo: "Da capo", nota: "nessun sigillo d'argento", fa: traversataDaCapo },
    ],
  },
  {
    titolo: "Scalata",
    azioni: [
      { id: "quote", testo: "Tutte le Quote", nota: `fino alla ${QUOTA_MASSIMA}`, fa: tutteLeQuote },
      { id: "senza-run", testo: "Togli le run in corso", nota: "anche quella del giorno, senza riscuoterle", fa: senzaRun },
    ],
  },
  {
    titolo: "Ogni giorno",
    azioni: [
      { id: "sfide", testo: "Sfide del giorno nuove", nota: "si estraggono di nuovo", fa: sfideNuove },
      { id: "obiettivi", testo: "Obiettivi da riscuotere", nota: "i premi si riprendono", fa: obiettiviDaCapo },
    ],
  },
];

/** Le azioni per id (il pannello le cerca così; un test controlla che gli id siano diversi). */
export function azioneSviluppo(id: string): AzioneSviluppo {
  for (const g of AZIONI_SVILUPPO) for (const a of g.azioni) if (a.id === id) return a;
  throw new Error(`Azione sconosciuta: ${id}`);
}

/** Un posto dove saltare dal pannello: la schermata e i dati con cui aprirla. */
export interface Scorciatoia {
  testo: string;
  schermo: string;
  dati?: unknown;
}

/**
 * Dove si salta. Il ritorno di ognuna è la scelta della regione, che c'è sempre (con la partita
 * di prova il mazzo è già scelto). I nomi sono quelli registrati in `gioco.ts`.
 */
export const SCORCIATOIE: Scorciatoia[] = [
  { testo: "Titolo", schermo: "titolo" },
  { testo: "Le isole", schermo: "regioni" },
  ...REGIONI.map((r) => ({ testo: r.nome, schermo: "regione", dati: { id: r.id } })),
  { testo: "Seconda traversata", schermo: "traversata" },
  { testo: "Scalata", schermo: "scalata" },
  { testo: "Bottega", schermo: "bottega", dati: { dopo: { schermo: "regioni" } } },
  { testo: "Sfide del giorno", schermo: "sfide", dati: { dopo: { schermo: "regioni" } } },
  { testo: "Obiettivi", schermo: "obiettivi", dati: { dopo: { schermo: "regioni" } } },
  { testo: "Mazzi", schermo: "mazzi", dati: { dopo: { schermo: "regioni" } } },
  { testo: "Album", schermo: "album", dati: { dopo: { schermo: "regioni" } } },
  { testo: "Dorsi", schermo: "dorsi", dati: { dopo: { schermo: "regioni" } } },
  { testo: "Titoli di coda", schermo: "finale", dati: { dopo: { schermo: "regioni" } } },
  { testo: "Archivio degli Assets", schermo: "officina", dati: { dopo: { schermo: "regioni" } } },
];

/** Gli sfidanti del duello di prova, regione per regione (palestre, poi il campione; il Faro con Nico). */
export function sfidantiDiProva(): Array<{ regione: string; sfidanti: Array<{ id: string; nome: string; titolo: string }> }> {
  return REGIONI.map((r) => ({
    regione: r.nome,
    sfidanti: sfidantiDellaRegione(r).map((a) => ({ id: a.id, nome: a.nome, titolo: a.titolo })),
  }));
}
