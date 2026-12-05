import { carta, potenziata } from "../dati/carte.ts";
import { ATTI, creatura } from "../dati/creature.ts";
import { evento, type EffettoEvento } from "../dati/eventi.ts";
import { ID_NINNOLI, ninnolo } from "../dati/ninnoli.ts";
import { intero, mescola } from "./casuale.ts";
import { generaMappa, nodo, type Mappa } from "./mappa.ts";
import {
  mazzoIniziale,
  membro,
  nuovoScontro,
  selvaticaAlPiano,
  type MembroSquadra,
  type StatoScontro,
} from "./scontro.ts";

/**
 * Una run: dalla scelta della creatura iniziale, attraverso tre atti, fino all'ultimo boss (o alla
 * sconfitta).
 *
 * È una macchina a stati: `fase` dice dove si trova il giocatore e quali azioni ha. Ogni funzione
 * qui è PURA come quelle dello scontro (stato vecchio → stato nuovo) e lancia un errore se viene
 * chiamata nella fase sbagliata: è un errore dell'interfaccia, non una mossa del giocatore.
 *
 * Tutto lo stato è JSON semplice: si salva con `JSON.stringify` e si riprende identico, dadi
 * compresi (il seme è dentro).
 */

/** Cambia quando cambia la forma dello stato: un salvataggio di un'altra versione si scarta. */
export const VERSIONE_RUN = 3;
export const SQUADRA_MASSIMA = 3;
/** Al riposo ogni creatura recupera questa frazione dei PV massimi (e chi era KO si rialza). */
export const CURA_RIPOSO = 0.3;
export const CURA_RIPOSO_COPERTA = 0.5;
export const CARTE_IN_RICOMPENSA = 3;
/** Vittorie in squadra per evolvere (una in meno con la Campanella). */
export const VITTORIE_PER_EVOLVERE = 4;
const CURA_ERBA_MEDICA = 4;
const PV_SEME_ANTICO = 12;

/** Monete per vittoria: [minimo, quante in più al massimo]. Il Borsello le moltiplica per 1,5. */
const MONETE = { scontro: [10, 6], elite: [28, 8], boss: [50, 0] } as const;
/** Prezzi PIENI del mercante (lo sconto di «Contrattare» si applica sopra, vedi `prezzo`). */
export const PREZZI = {
  carta: (id: string) => 35 + 15 * carta(id).costo + (id.endsWith("+") ? 25 : 0),
  ninnolo: (id: string) => (ninnolo(id).rarita === "raro" ? 120 : 80),
  dimentica: 50,
};

/**
 * I livelli dell'albero dei bonus con cui è partita la run (id → livello). Si copiano DENTRO la
 * run all'inizio: comprare un bonus a metà partita (da un'altra scheda) non cambia quella in corso.
 */
export type Bonus = Record<string, number>;

export interface Offerta {
  id: string;
  prezzo: number;
  venduta: boolean;
}

export type Fase =
  | { tipo: "mappa" }
  | { tipo: "scontro"; nodo: string; scontro: StatoScontro }
  /** La squadra è piena e hai appena catturato `nuova`: chi liberi? */
  | { tipo: "squadra-piena"; nodo: string; nuova: string; messaggi: string[] }
  /** `messaggi`: cosa è appena successo (monete, cattura, evoluzione…), da mostrare sopra le carte. */
  | { tipo: "ricompensa"; nodo: string; carte: string[]; messaggi: string[] }
  | { tipo: "riposo"; nodo: string }
  /** `esito`: null finché non hai scelto; poi il testo di com'è andata, e si va avanti. */
  | { tipo: "evento"; nodo: string; evento: string; esito: string | null }
  /** `dimentica`: il servizio «togli una carta dal mazzo», una volta per mercante. */
  | { tipo: "mercante"; nodo: string; carte: Offerta[]; ninnoli: Offerta[]; dimentica: boolean }
  /** Boss battuto (non l'ultimo): si sceglie un ninnolo raro e si passa all'atto dopo. */
  | { tipo: "fine-atto"; ninnoli: string[]; messaggi: string[] }
  | { tipo: "fine"; esito: "vinta" | "persa" };

export interface StatoRun {
  versione: typeof VERSIONE_RUN;
  seme: number;
  bonus: Bonus;
  /** Per il Bestiario: le creature incontrate, e quelle avute in squadra (catturate o evolute). */
  viste: string[];
  avute: string[];
  /** 0, 1 o 2. */
  atto: number;
  squadra: MembroSquadra[];
  mazzo: string[];
  ninnoli: string[];
  monete: number;
  mappa: Mappa;
  /** I nodi visitati nell'atto, in ordine. L'ultimo è dove ti trovi. */
  percorso: string[];
  fase: Fase;
  statistiche: { vittorie: number; elite: number; boss: number; catture: number; evoluzioni: number };
  /** Solo per la sfida del giorno: la data («AAAA-MM-GG»). Vedi `motore/sfida.ts`. */
  sfida?: string;
}

export function nuovaRun(seme: number, iniziale: string, bonus: Bonus = {}): StatoRun {
  const run: StatoRun = {
    versione: VERSIONE_RUN,
    seme,
    bonus: { ...bonus },
    viste: [iniziale],
    avute: [iniziale],
    atto: 0,
    squadra: [membro(iniziale)],
    mazzo: mazzoIniziale(iniziale),
    ninnoli: [],
    monete: 0,
    mappa: { nodi: [] },
    percorso: [],
    fase: { tipo: "mappa" },
    statistiche: { vittorie: 0, elite: 0, boss: 0, catture: 0, evoluzioni: 0 },
  };
  applicaBonusIniziali(run);
  run.mappa = generaMappa(run, 0);
  return run;
}

/** Il livello di un bonus dell'albero in questa run (0 se non comprato). */
export function livello(run: StatoRun, id: string): number {
  return run.bonus[id] ?? 0;
}

/** Il prezzo che il mercante chiede davvero, con lo sconto di «Contrattare». */
export function prezzo(run: StatoRun, pieno: number): number {
  return Math.round(pieno * (1 - 0.1 * livello(run, "tasche")));
}

/** I nodi su cui si può andare adesso: il primo piano all'inizio, poi i collegamenti dell'ultimo. */
export function raggiungibili(run: StatoRun): string[] {
  if (run.fase.tipo !== "mappa") return [];
  const ultimo = run.percorso.at(-1);
  if (ultimo === undefined) return run.mappa.nodi.filter((n) => n.piano === 0).map((n) => n.id);
  return nodo(run.mappa, ultimo).verso;
}

export function entra(stato: StatoRun, idNodo: string): StatoRun {
  if (!raggiungibili(stato).includes(idNodo)) throw new Error(`Non puoi andare su ${idNodo} adesso.`);
  const run = structuredClone(stato);
  const n = nodo(run.mappa, idNodo);
  run.percorso.push(n.id);

  switch (n.tipo) {
    case "riposo":
      run.fase = { tipo: "riposo", nodo: n.id };
      return run;
    case "evento":
      run.fase = { tipo: "evento", nodo: n.id, evento: n.evento!, esito: null };
      return run;
    case "mercante":
      run.fase = apriMercante(run, n.id);
      return run;
    default: {
      if (!run.viste.includes(n.creatura!)) run.viste.push(n.creatura!);
      const nemico = selvaticaAlPiano(n.creatura!, n.piano, run.atto, n.tipo === "elite");
      const scontro = nuovoScontro(intero(run, 2 ** 31), run.squadra, nemico, run.mazzo, run.ninnoli);
      run.fase = { tipo: "scontro", nodo: n.id, scontro };
      return run;
    }
  }
}

/** Durante lo scontro l'interfaccia aggiorna solo lo scontro: qui lo si rimette dentro la run. */
export function aggiornaScontro(stato: StatoRun, scontro: StatoScontro): StatoRun {
  if (stato.fase.tipo !== "scontro") throw new Error("Nessuno scontro in corso.");
  return { ...stato, fase: { ...stato.fase, scontro } };
}

/**
 * Chiamata quando lo scontro è finito e il giocatore ha visto com'è andata. Riporta i PV nella
 * squadra, paga monete ed esperienza, fa evolvere chi è pronto, e decide cosa viene dopo: la fine
 * della run, il passaggio d'atto, la scelta di chi liberare, o la ricompensa.
 */
export function concludiScontro(stato: StatoRun): StatoRun {
  const fase = stato.fase;
  if (fase.tipo !== "scontro") throw new Error("Nessuno scontro da concludere.");
  const sc = fase.scontro;
  if (sc.esito === "in-corso") throw new Error("Lo scontro non è ancora finito.");

  const run = structuredClone(stato);
  // Lo scontro non riordina la squadra: la posizione basta a ritrovare chi è chi.
  run.squadra.forEach((m, i) => (m.pv = sc.squadra[i].pv));

  if (sc.esito === "sconfitta") {
    run.fase = { tipo: "fine", esito: "persa" };
    return run;
  }

  const tipoNodo = nodo(run.mappa, fase.nodo).tipo;
  const messaggi: string[] = [];
  run.statistiche.vittorie += 1;
  if (tipoNodo === "elite") run.statistiche.elite += 1;
  if (tipoNodo === "boss") run.statistiche.boss += 1;

  const [minimo, scarto] = MONETE[tipoNodo === "elite" ? "elite" : tipoNodo === "boss" ? "boss" : "scontro"];
  const guadagno = Math.floor((minimo + intero(run, scarto + 1)) * (ha(run, "borsello") ? 1.5 : 1));
  run.monete += guadagno;
  messaggi.push(`+${guadagno} monete.`);

  if (ha(run, "erba-medica")) {
    for (const m of run.squadra) if (m.pv > 0) m.pv = Math.min(m.pvMax, m.pv + CURA_ERBA_MEDICA);
  }
  if (tipoNodo === "elite") {
    const trovato = ninnoloACaso(run, ["comune", "raro"]);
    if (trovato) messaggi.push(`L'élite lascia cadere un ninnolo: ${ninnolo(trovato).nome}.`);
  }
  messaggi.push(...cresci(run));

  if (tipoNodo === "boss") {
    if (run.atto === ATTI.length - 1) {
      run.fase = { tipo: "fine", esito: "vinta" };
      return run;
    }
    // Fra un atto e l'altro la squadra si rimette in piedi del tutto.
    for (const m of run.squadra) m.pv = m.pvMax;
    messaggi.push("La squadra si riposa e recupera tutti i PV.");
    const offerti = mescola(run, ID_NINNOLI.filter((id) => ninnolo(id).rarita === "boss" && !ha(run, id))).slice(0, 3);
    run.fase = { tipo: "fine-atto", ninnoli: offerti, messaggi };
    return run;
  }

  if (sc.esito === "vittoria") return versoRicompensa(run, fase.nodo, messaggi);

  // Catturata.
  run.statistiche.catture += 1;
  const nuova = sc.nemico.creatura;
  if (run.squadra.length >= SQUADRA_MASSIMA) {
    run.fase = { tipo: "squadra-piena", nodo: fase.nodo, nuova, messaggi };
    return run;
  }
  aggiungiInSquadra(run, nuova);
  messaggi.unshift(`${creatura(nuova).nome} entra nella squadra e porta le sue carte nel mazzo.`);
  return versoRicompensa(run, fase.nodo, messaggi);
}

/** `libera`: indice in squadra della creatura da lasciare andare, oppure null per tenere la squadra. */
export function decidiSquadraPiena(stato: StatoRun, libera: number | null): StatoRun {
  const fase = stato.fase;
  if (fase.tipo !== "squadra-piena") throw new Error("La squadra non è piena.");
  const run = structuredClone(stato);
  const nuova = creatura(fase.nuova);

  if (libera === null) return versoRicompensa(run, fase.nodo, [`Hai lasciato andare ${nuova.nome}.`, ...fase.messaggi]);

  const uscente = run.squadra[libera];
  if (!uscente) throw new Error(`Nessuna creatura in posizione ${libera}.`);
  run.squadra.splice(libera, 1);
  // Con la creatura se ne va UNA copia di ognuna delle sue carte (le altre copie sono ricompense,
  // scelte dal giocatore: restano).
  for (const id of creatura(uscente.creatura).carte) togliUna(run.mazzo, id);
  aggiungiInSquadra(run, nuova.id);
  return versoRicompensa(run, fase.nodo, [
    `${creatura(uscente.creatura).nome} torna libera; ${nuova.nome} entra nella squadra.`,
    ...fase.messaggi,
  ]);
}

/** `idCarta`: una delle carte offerte, oppure null per non prenderne nessuna. */
export function scegliRicompensa(stato: StatoRun, idCarta: string | null): StatoRun {
  const fase = stato.fase;
  if (fase.tipo !== "ricompensa") throw new Error("Nessuna ricompensa da scegliere.");
  if (idCarta !== null && !fase.carte.includes(idCarta)) throw new Error(`${idCarta} non è fra le carte offerte.`);
  const run = structuredClone(stato);
  if (idCarta !== null) run.mazzo.push(idCarta);
  run.fase = { tipo: "mappa" };
  return run;
}

export function curaRiposo(run: StatoRun): number {
  return (ha(run, "coperta") ? CURA_RIPOSO_COPERTA : CURA_RIPOSO) + 0.1 * livello(run, "riposo-profondo");
}

export function riposa(stato: StatoRun): StatoRun {
  if (stato.fase.tipo !== "riposo") throw new Error("Non sei a un riposo.");
  const run = structuredClone(stato);
  const frazione = curaRiposo(run);
  for (const m of run.squadra) m.pv = Math.min(m.pvMax, m.pv + Math.ceil(m.pvMax * frazione));
  run.fase = { tipo: "mappa" };
  return run;
}

// ─────────────────────────── eventi ───────────────────────────

/** Vero se la scelta `indice` dell'evento in corso si può fare (cioè se hai le monete). */
export function opzionePossibile(run: StatoRun, indice: number): boolean {
  if (run.fase.tipo !== "evento" || run.fase.esito !== null) return false;
  const o = evento(run.fase.evento).opzioni[indice];
  return o !== undefined && (o.costo ?? 0) <= run.monete;
}

export function scegliOpzione(stato: StatoRun, indice: number): StatoRun {
  if (!opzionePossibile(stato, indice)) throw new Error("Questa scelta non si può fare.");
  const run = structuredClone(stato);
  if (run.fase.tipo !== "evento") throw new Error("Nessun evento in corso.");
  const o = evento(run.fase.evento).opzioni[indice];
  run.monete -= o.costo ?? 0;
  const dettagli = o.effetti.map((e) => applicaEffetto(run, e)).filter((d): d is string => d !== null);
  run.fase = { ...run.fase, esito: [o.esito, ...dettagli].join(" ") };
  return run;
}

/** Dopo aver letto com'è andato l'evento, si torna sulla mappa. */
export function lasciaEvento(stato: StatoRun): StatoRun {
  if (stato.fase.tipo !== "evento" || stato.fase.esito === null) throw new Error("Prima si sceglie.");
  return { ...structuredClone(stato), fase: { tipo: "mappa" } };
}

// ─────────────────────────── mercante ───────────────────────────

export function compraCarta(stato: StatoRun, indice: number): StatoRun {
  return compra(stato, "carte", indice, (run, id) => run.mazzo.push(id));
}

export function compraNinnolo(stato: StatoRun, indice: number): StatoRun {
  return compra(stato, "ninnoli", indice, (run, id) => prendiNinnolo(run, id));
}

/** Il servizio del mercante: una copia della carta `idCarta` esce dal mazzo. */
export function dimenticaCarta(stato: StatoRun, idCarta: string): StatoRun {
  const fase = stato.fase;
  if (fase.tipo !== "mercante" || !fase.dimentica) throw new Error("Il servizio non è disponibile.");
  if (stato.monete < prezzo(stato, PREZZI.dimentica)) throw new Error("Non hai abbastanza monete.");
  if (!stato.mazzo.includes(idCarta)) throw new Error(`${idCarta} non è nel mazzo.`);
  if (stato.mazzo.length <= 5) throw new Error("Il mazzo è già al minimo.");
  const run = structuredClone(stato);
  togliUna(run.mazzo, idCarta);
  run.monete -= prezzo(run, PREZZI.dimentica);
  run.fase = { ...fase, dimentica: false };
  return run;
}

export function esciDalMercante(stato: StatoRun): StatoRun {
  if (stato.fase.tipo !== "mercante") throw new Error("Non sei dal mercante.");
  return { ...structuredClone(stato), fase: { tipo: "mappa" } };
}

// ─────────────────────────── fine atto ───────────────────────────

/** Prendi il ninnolo scelto (o nessuno) e parti per l'atto successivo, su una mappa nuova. */
export function prossimoAtto(stato: StatoRun, idNinnolo: string | null): StatoRun {
  const fase = stato.fase;
  if (fase.tipo !== "fine-atto") throw new Error("L'atto non è finito.");
  if (idNinnolo !== null && !fase.ninnoli.includes(idNinnolo)) throw new Error(`${idNinnolo} non è fra quelli offerti.`);
  const run = structuredClone(stato);
  if (idNinnolo !== null) prendiNinnolo(run, idNinnolo);
  run.atto += 1;
  run.mappa = generaMappa(run, run.atto);
  run.percorso = [];
  run.fase = { tipo: "mappa" };
  return run;
}

/** Il piano in cui ti trovi nell'atto (-1 prima di partire). */
export function pianoAttuale(run: StatoRun): number {
  const ultimo = run.percorso.at(-1);
  return ultimo === undefined ? -1 : nodo(run.mappa, ultimo).piano;
}

/** Quante vittorie mancano all'evoluzione di questo membro, o null se non evolve più. */
export function mancanoAllEvoluzione(run: StatoRun, m: MembroSquadra): number | null {
  if (!creatura(m.creatura).evolveIn) return null;
  return Math.max(0, sogliaEvoluzione(run) - m.esperienza);
}

/** Quante carte offre una ricompensa (4 con «Occhio fino»). */
export function carteInRicompensa(run: StatoRun): number {
  return CARTE_IN_RICOMPENSA + livello(run, "fortuna");
}

export function sogliaEvoluzione(run: StatoRun): number {
  return VITTORIE_PER_EVOLVERE - (ha(run, "campanella") ? 1 : 0);
}

// ─────────────────────────── interne ───────────────────────────

function ha(run: StatoRun, idNinnolo: string): boolean {
  return run.ninnoli.includes(idNinnolo);
}

/** L'albero dei bonus all'inizio della run: monete, PV, carte potenziate, ninnolo, esperienza. */
function applicaBonusIniziali(run: StatoRun): void {
  run.monete += 20 * livello(run, "scorte");
  const iniziale = run.squadra[0];
  iniziale.pvMax += 4 * livello(run, "vigore");
  iniziale.pv = iniziale.pvMax;
  iniziale.esperienza += livello(run, "esperienza");
  const cambia = (da: string, a: string) => {
    const i = run.mazzo.indexOf(da);
    if (i >= 0) run.mazzo[i] = a;
  };
  if (livello(run, "affilato") >= 1) cambia("colpo", "colpo+");
  if (livello(run, "affilato") >= 2) cambia("difesa", "difesa+");
  if (livello(run, "rete") >= 1) cambia("cattura", "cattura+");
  if (livello(run, "snello") >= 1) {
    togliUna(run.mazzo, "colpo");
    togliUna(run.mazzo, "difesa");
  }
  if (livello(run, "ninnolo-iniziale") >= 1) ninnoloACaso(run, ["comune"]);
}

function togliUna(mazzo: string[], id: string): boolean {
  const i = mazzo.indexOf(id);
  if (i >= 0) mazzo.splice(i, 1);
  return i >= 0;
}

/** Entra con metà dei PV: è appena stata battuta, ma un posto in squadra rimette in sesto. */
function aggiungiInSquadra(run: StatoRun, id: string): void {
  const c = creatura(id);
  run.squadra.push({ creatura: c.id, pv: Math.ceil(c.pv / 2), pvMax: c.pv, esperienza: 0 });
  run.mazzo.push(...c.carte);
  if (!run.avute.includes(c.id)) run.avute.push(c.id);
}

/**
 * Dopo una vittoria: +1 di esperienza a chi è ancora in piedi, poi evolve chi è arrivato alla
 * soglia. Restituisce i messaggi da mostrare. Un'evoluzione alla volta: chi arriva alla soglia
 * con esperienza per due (succede solo con gli eventi da +N) la seconda la fa alla vittoria dopo.
 */
function cresci(run: StatoRun, quanto = 1): string[] {
  for (const m of run.squadra) if (m.pv > 0) m.esperienza += quanto;
  const messaggi: string[] = [];
  for (const m of run.squadra) {
    const prima = creatura(m.creatura);
    if (!prima.evolveIn || m.esperienza < sogliaEvoluzione(run)) continue;
    messaggi.push(evolvi(run, m));
  }
  return messaggi;
}

/**
 * La creatura cambia forma: i PV massimi salgono della differenza fra le due forme (e i PV con
 * loro), e le sue tre carte nel mazzo diventano le versioni «+». Se il giocatore ne aveva già tolta
 * qualcuna dal mercante, quella non torna.
 *
 * La differenza, non il valore nuovo: i PV massimi guadagnati per strada (Vigore, Seme antico,
 * l'altare) restano. Fino alla fase 2 si azzeravano evolvendo.
 *
 * L'esperienza riparte dalla soglia: per la suprema (le tre iniziali evolvono due volte) servono
 * altre `sogliaEvoluzione` vittorie, non una sola. Le carte sono già «+» e restano quelle.
 */
function evolvi(run: StatoRun, m: MembroSquadra): string {
  const prima = creatura(m.creatura);
  const dopo = creatura(prima.evolveIn!);
  m.creatura = dopo.id;
  m.pv += dopo.pv - prima.pv;
  m.pvMax += dopo.pv - prima.pv;
  m.esperienza = Math.max(0, m.esperienza - sogliaEvoluzione(run));
  if (!run.avute.includes(dopo.id)) run.avute.push(dopo.id);
  if (!run.viste.includes(dopo.id)) run.viste.push(dopo.id);
  for (const id of prima.carte) {
    const piu = potenziata(id);
    if (piu && togliUna(run.mazzo, id)) run.mazzo.push(piu);
  }
  run.statistiche.evoluzioni += 1;
  const come = prima.carte.some((id) => potenziata(id)) ? "Le sue carte diventano più forti." : "I suoi PV salgono ancora.";
  return `${prima.nome} si evolve in ${dopo.nome}! ${come}`;
}

/** Le carte che si possono trovare in questo atto: quelle delle creature che lo abitano. */
function carteDellAtto(run: StatoRun): string[] {
  return [...new Set(ATTI[run.atto].abitanti.flatMap((id) => creatura(id).carte))];
}

function versoRicompensa(run: StatoRun, idNodo: string, messaggi: string[]): StatoRun {
  const carte = mescola(run, carteDellAtto(run)).slice(0, carteInRicompensa(run));
  carte.forEach(carta); // lancia subito se i dati citano una carta che non esiste
  run.fase = { tipo: "ricompensa", nodo: idNodo, carte, messaggi };
  return run;
}

function apriMercante(run: StatoRun, idNodo: string): Fase {
  const carte = mescola(run, carteDellAtto(run))
    .slice(0, 3)
    .map((id) => ({ id, prezzo: prezzo(run, PREZZI.carta(id)), venduta: false }));
  const ninnoli = mescola(run, ID_NINNOLI.filter((id) => ninnolo(id).rarita !== "boss" && !ha(run, id)))
    .slice(0, 2)
    .map((id) => ({ id, prezzo: prezzo(run, PREZZI.ninnolo(id)), venduta: false }));
  return { tipo: "mercante", nodo: idNodo, carte, ninnoli, dimentica: true };
}

function compra(
  stato: StatoRun,
  banco: "carte" | "ninnoli",
  indice: number,
  consegna: (run: StatoRun, id: string) => void,
): StatoRun {
  if (stato.fase.tipo !== "mercante") throw new Error("Non sei dal mercante.");
  const offerta = stato.fase[banco][indice];
  if (!offerta || offerta.venduta) throw new Error("Questa merce non c'è più.");
  if (offerta.prezzo > stato.monete) throw new Error("Non hai abbastanza monete.");
  const run = structuredClone(stato);
  if (run.fase.tipo !== "mercante") throw new Error("Non sei dal mercante.");
  run.fase[banco][indice].venduta = true;
  run.monete -= offerta.prezzo;
  consegna(run, offerta.id);
  return run;
}

/** Aggiunge il ninnolo, e applica subito quelli che agiscono una volta sola. */
function prendiNinnolo(run: StatoRun, id: string): void {
  if (ha(run, id)) return;
  run.ninnoli.push(id);
  if (id === "seme-antico") {
    for (const m of run.squadra) {
      m.pvMax += PV_SEME_ANTICO;
      m.pv += PV_SEME_ANTICO;
    }
  }
  if (id === "campanella") cresci(run, 0); // chi era a una vittoria dalla soglia evolve adesso
}

/** Un ninnolo che non hai, delle rarità indicate, aggiunto alla run. Null se li hai già tutti. */
function ninnoloACaso(run: StatoRun, rarita: Array<"comune" | "raro">): string | null {
  const possibili = ID_NINNOLI.filter((id) => rarita.includes(ninnolo(id).rarita as "comune" | "raro") && !ha(run, id));
  if (possibili.length === 0) return null;
  const id = possibili[intero(run, possibili.length)];
  prendiNinnolo(run, id);
  return id;
}

/** Esegue un effetto di un evento. Restituisce un dettaglio da aggiungere all'esito, o null. */
function applicaEffetto(run: StatoRun, e: EffettoEvento): string | null {
  switch (e.tipo) {
    case "cura":
      for (const m of run.squadra) if (m.pv > 0) m.pv = Math.min(m.pvMax, m.pv + Math.ceil(m.pvMax * e.frazione));
      return null;
    case "ferita":
      for (const m of run.squadra) if (m.pv > 0) m.pv = Math.max(1, m.pv - Math.ceil(m.pvMax * e.frazione));
      return null;
    case "monete":
      run.monete += e.valore;
      return null;
    case "pv-massimi":
      for (const m of run.squadra) {
        m.pvMax += e.valore;
        m.pv += e.valore;
      }
      return null;
    case "esperienza": {
      const evoluzioni = cresci(run, e.valore);
      return evoluzioni.length ? evoluzioni.join(" ") : null;
    }
    case "carta-casuale": {
      const tutte = carteDellAtto(run);
      const id = tutte[intero(run, tutte.length)];
      run.mazzo.push(id);
      return `Nel mazzo entra ${carta(id).nome}.`;
    }
    case "ninnolo-casuale": {
      const id = ninnoloACaso(run, ["comune", "raro"]);
      return id ? `Ottieni ${ninnolo(id).nome}.` : "Ma hai già tutto quello che poteva darti.";
    }
    case "potenzia-casuale": {
      const candidate = run.mazzo.map((id, i) => [id, i] as const).filter(([id]) => potenziata(id) !== null);
      if (candidate.length === 0) return null;
      const [id, i] = candidate[intero(run, candidate.length)];
      run.mazzo[i] = potenziata(id)!;
      return `${carta(id).nome} diventa ${carta(run.mazzo[i]).nome}.`;
    }
    case "dimentica-base": {
      const base = ["colpo", "difesa"].filter((id) => run.mazzo.includes(id));
      if (base.length === 0) return "Ma di carte base non te ne restano.";
      const id = base[intero(run, base.length)];
      togliUna(run.mazzo, id);
      return `Lasci ${carta(id).nome}.`;
    }
  }
}
