import { leggiSalvataggio, partitaValida, partitaVecchia, type Partita } from "../avventura/partita.ts";
import { scalataPersaAllaLettura } from "./scalata-calcoli.ts";
import { CHIAVE_VERA, chiaveSalvataggio, modalitaSviluppatore } from "./sviluppo-calcoli.ts";

/**
 * La partita dell'avventura e le impostazioni, in localStorage (chiavi separate da quelle della
 * Spedizione). La partita si riscrive a ogni `aggiorna`: chiudere la scheda in qualunque momento
 * perde al massimo l'ultima mossa del duello in corso. I duelli dell'avventura non si salvano a
 * metà (se chiudi, il duello non conta); quello della Scalata sì, dentro la run, a ogni mossa.
 */

/**
 * In modalità sviluppatore (`?modo=sviluppatore`, vedi `sviluppo-calcoli.ts`) la partita sta in un
 * salvataggio suo, e quella vera non si legge né si scrive. Si decide una volta, all'apertura della
 * pagina: entrare e uscire ricaricano la pagina. Nei test (niente `location`) è la partita vera.
 *
 * Solo con `npm run dev` (`import.meta.env.DEV`): dall'11/12/2026 è di Giulio e basta. Nella build
 * per i tester l'indirizzo non apre niente, e quindi niente linguetta, niente «Vinci subito» e
 * niente voce per uscire: tutto passa da qui (`inSviluppo`).
 */
const SVILUPPO = import.meta.env.DEV && typeof location !== "undefined" && modalitaSviluppatore(location.search);
const CHIAVE = chiaveSalvataggio(SVILUPPO);
const CHIAVE_IMPOSTAZIONI = "gioco-creature:impostazioni";

/** C'era un salvataggio delle regole di prima: il titolo lo dice una volta (vedi `salvataggioVecchio`). */
let vecchio = false;
/**
 * Le Monetine di un salvataggio di prima, cambiate alla lettura (vedi `doppioniCambiati`): le
 * copie in più e, dal 06/12/2026, le evolute che sono diventate forme.
 */
let cambiati = 0;
/**
 * Gli avvisi che il salvataggio porta con sé finché non sono stati letti, per id: il campo
 * `avvisi` del JSON salvato (assente in un salvataggio di prima: vale nessuno). Stanno nel
 * salvataggio e non in RAM perché la run scartata è già sparita dal disco: chi chiude prima di
 * vedere il messaggio non lo rivedrebbe mai. Non fanno parte di `Partita`, che è del motore.
 */
let avvisi: string[] = [];
const AVVISO_SCALATA_PERSA = "scalata-persa";
let corrente: Partita | null = leggi();
// La conversione delle copie in più si scrive subito: sennò chi chiude senza giocare la rivede
// (con lo stesso avviso) a ogni avvio, finché un `aggiorna` qualunque non salva. Per la run
// scartata il segno è nel salvataggio e si toglie solo quando il messaggio è stato letto.
if (cambiati > 0 || avvisi.length) scrivi();

function leggi(): Partita | null {
  try {
    const t = localStorage.getItem(CHIAVE);
    if (!t) return null;
    const p = JSON.parse(t) as unknown;
    vecchio = partitaVecchia(p);
    if (!partitaValida(p)) return null;
    const letta = leggiSalvataggio(p);
    cambiati = letta.conchiglie;
    const portati = (p as { avvisi?: unknown }).avvisi;
    avvisi = Array.isArray(portati) ? portati.filter((x): x is string => typeof x === "string") : [];
    if (scalataPersaAllaLettura(p, letta.partita) && !avvisi.includes(AVVISO_SCALATA_PERSA)) avvisi.push(AVVISO_SCALATA_PERSA);
    // La lettura del motore lascia passare i campi che non conosce: qui non devono restare sulla partita.
    delete (letta.partita as { avvisi?: unknown }).avvisi;
    return letta.partita;
  } catch {
    return null;
  }
}

function scrivi(): void {
  try {
    if (corrente) localStorage.setItem(CHIAVE, JSON.stringify(avvisi.length ? { ...corrente, avvisi } : corrente));
    else localStorage.removeItem(CHIAVE);
  } catch {
    // Spazio pieno o modalità privata: si gioca lo stesso, senza salvare.
  }
}

/**
 * Se all'avvio c'era una partita delle regole di prima, che non si può continuare. Risponde sì
 * UNA volta sola: l'avviso serve a non far sparire la partita in silenzio, non a ripeterlo. Il
 * vecchio salvataggio resta in localStorage finché non se ne comincia una nuova.
 */
export function salvataggioVecchio(): boolean {
  const v = vecchio;
  vecchio = false;
  return v;
}

/**
 * Le Monetine avute alla lettura per le copie in più di un salvataggio di prima della collezione
 * a una copia, e per le evolute che non sono più carte (entrambe 06/12/2026). Come
 * `salvataggioVecchio`, risponde UNA volta: poi zero. Senza avviso, chi riprendeva la partita si
 * trovava Monetine in più senza sapere da dove.
 */
export function doppioniCambiati(): number {
  const n = cambiati;
  cambiati = 0;
  return n;
}

/**
 * Se c'era una run della Scalata che non si è potuta riaprire (`leggiSalvataggio` la toglie quando
 * non passa `runValida`) e nessuno ha ancora letto l'avviso. Non lo consuma: lo fa
 * `scalataScartataVista`, quando il messaggio è stato davvero letto, così chi chiude prima lo
 * rivede alla prossima apertura.
 */
export function scalataScartata(): boolean {
  return avvisi.includes(AVVISO_SCALATA_PERSA);
}

/** L'avviso della run scartata è stato letto: si toglie dal salvataggio. */
export function scalataScartataVista(): void {
  if (!avvisi.includes(AVVISO_SCALATA_PERSA)) return;
  avvisi = avvisi.filter((x) => x !== AVVISO_SCALATA_PERSA);
  scrivi();
}

/** Se la pagina è aperta in modalità sviluppatore (salvataggio di prova, pannello degli strumenti). */
export function inSviluppo(): boolean {
  return SVILUPPO;
}

/**
 * La partita VERA, letta dal suo salvataggio senza toccarlo: la modalità sviluppatore la copia in
 * quella di prova. Null se non c'è o non si legge. Gli avvisi che si porta dietro restano là.
 */
export function partitaVera(): Partita | null {
  try {
    const t = localStorage.getItem(CHIAVE_VERA);
    if (!t) return null;
    const p = JSON.parse(t) as unknown;
    if (!partitaValida(p)) return null;
    const letta = leggiSalvataggio(p).partita;
    delete (letta as { avvisi?: unknown }).avvisi;
    return letta;
  } catch {
    return null;
  }
}

/** Un seme a 31 bit per una partita nuova: lo stesso dado per buste e duelli per tutta la partita. */
export function semeNuovo(): number {
  const v = new Uint32Array(1);
  crypto.getRandomValues(v);
  return v[0] & 0x7fffffff;
}

export function haPartita(): boolean {
  return corrente !== null;
}

/** La partita in corso. Chiamarla senza partita è un errore di programmazione. */
export function partita(): Partita {
  if (!corrente) throw new Error("Nessuna partita in corso.");
  return corrente;
}

export function impostaPartita(p: Partita | null): void {
  corrente = p;
  avvisi = []; // una partita nuova o caricata non eredita gli avvisi di quella di prima
  scrivi();
}

/** Cambia la partita con una funzione pura del motore e salva. */
export function aggiorna(f: (p: Partita) => Partita): Partita {
  corrente = f(partita());
  scrivi();
  return corrente;
}

export function esportaPartita(): void {
  if (!corrente) return;
  const blob = new Blob([JSON.stringify(corrente, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `partita-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/**
 * Legge un salvataggio da file. null se il file non è una partita valida. `doppioni`: le Monetine
 * avute per le copie in più e per le evolute di prima, se il file è di prima della collezione a una
 * copia o delle vie (da dire, come all'avvio: vedi `doppioniCambiati`).
 */
export async function leggiPartitaDaFile(file: File): Promise<{ partita: Partita; doppioni: number } | null> {
  try {
    const p = JSON.parse(await file.text()) as unknown;
    if (!partitaValida(p)) return null;
    const letta = leggiSalvataggio(p);
    return { partita: letta.partita, doppioni: letta.conchiglie };
  } catch {
    return null;
  }
}

export interface Impostazioni {
  /** 0–1. */
  musica: number;
  /** 0–1. */
  effetti: number;
  /** Velocità delle mosse dell'avversario nel duello. */
  ritmo: "calmo" | "normale" | "svelto";
  /**
   * Le carte cromatiche seguono il telefono quando lo inclini (`inclina.ts`). Acceso di partenza:
   * i salvataggi delle impostazioni di prima, che questa chiave non ce l'hanno, lo prendono da
   * `PREDEFINITE`. Sul computer non conta (nessun sensore, e la voce nelle Opzioni non c'è).
   */
  telefono: boolean;
}

const PREDEFINITE: Impostazioni = { musica: 0.5, effetti: 0.7, ritmo: "normale", telefono: true };
let impostazioniCorrenti: Impostazioni = leggiImpostazioni();

function leggiImpostazioni(): Impostazioni {
  try {
    const t = localStorage.getItem(CHIAVE_IMPOSTAZIONI);
    return t ? { ...PREDEFINITE, ...(JSON.parse(t) as Partial<Impostazioni>) } : { ...PREDEFINITE };
  } catch {
    return { ...PREDEFINITE };
  }
}

export function impostazioni(): Impostazioni {
  return impostazioniCorrenti;
}

const ascoltatori = new Set<(i: Impostazioni) => void>();

export function cambiaImpostazioni(parziali: Partial<Impostazioni>): void {
  impostazioniCorrenti = { ...impostazioniCorrenti, ...parziali };
  try {
    localStorage.setItem(CHIAVE_IMPOSTAZIONI, JSON.stringify(impostazioniCorrenti));
  } catch {
    // vale per questa sessione
  }
  for (const f of ascoltatori) f(impostazioniCorrenti);
}

export function quandoCambianoImpostazioni(f: (i: Impostazioni) => void): () => void {
  ascoltatori.add(f);
  return () => ascoltatori.delete(f);
}

/**
 * Millisecondi fra una mossa e l'altra dell'avversario. Il 13/12/2026 ogni ritmo è sceso di un
 * gradino (Giulio: «le animazioni lente rovinano il ritmo»): il «normale» di oggi è lo «svelto» di
 * prima, il «calmo» è il normale di prima, per chi vuole leggere tutto con calma. Chi aveva scelto
 * un ritmo lo ritrova col nome di sempre, più svelto.
 */
export function ritardoMosse(): number {
  return { calmo: 700, normale: 350, svelto: 200 }[impostazioniCorrenti.ritmo];
}

/**
 * Il ritmo su cui sono scritte tutte le durate del duello (`durataVoce`, la presentazione), in ms:
 * era il «normale» fino al 13/12/2026, oggi è il «calmo». Lasciarlo fermo e cambiare solo
 * `ritardoMosse` voleva dire non riscrivere una tabella di venti numeri tarati uno per uno.
 */
export const RITMO_DI_RIFERIMENTO = 700;

/** Quanto scalare una durata del duello scritta al `RITMO_DI_RIFERIMENTO`: 0,5 col ritmo normale. */
export function scalaRitmo(): number {
  return ritardoMosse() / RITMO_DI_RIFERIMENTO;
}
