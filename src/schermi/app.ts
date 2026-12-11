/**
 * Il gioco come insieme di SCHERMATE: ne è montata una alla volta dentro `#app`. Ogni schermata è
 * una funzione che riceve la sua sezione vuota (e dei dati), la riempie e restituisce, se serve,
 * come smontarsi (togliere ascoltatori di tasti, fermare animazioni e musica).
 *
 * Le schermate si registrano in `gioco.ts`. Per passare da una all'altra: `vai("nome", dati)`.
 * «dopo» è la convenzione per dire dove tornare: { schermo, dati }.
 */

export type Smonta = () => void;
export type Schermata = (sezione: HTMLElement, dati: any) => Smonta | void;

export interface Dopo {
  schermo: string;
  dati?: unknown;
}

const SCHERMATE = new Map<string, Schermata>();
let radice: HTMLElement | null = null;
let smonta: Smonta | null = null;
let attuale = "";
/** I dati con cui è stata montata la schermata attuale: servono a `ricarica`. */
let datiAttuali: unknown;

export function registra(nome: string, s: Schermata): void {
  SCHERMATE.set(nome, s);
}

export function schermataAttuale(): string {
  return attuale;
}

/** Monta la schermata `nome` al posto di quella di prima. */
export function vai(nome: string, dati?: unknown): void {
  if (!radice) throw new Error("Il gioco non è avviato.");
  const s = SCHERMATE.get(nome);
  if (!s) throw new Error(`Schermata sconosciuta: ${nome}`);
  try {
    smonta?.();
  } catch (e) {
    console.error(e);
  }
  smonta = null;
  radice.replaceChildren();
  const sezione = document.createElement("section");
  sezione.className = `schermo schermo-${nome}`;
  radice.append(sezione);
  attuale = nome;
  datiAttuali = dati;
  document.body.dataset.schermo = nome;
  smonta = s(sezione, dati) || null;
}

/**
 * Rimonta la schermata attuale con gli stessi dati: la modalità sviluppatore la usa dopo aver
 * cambiato la partita, così quello che si vede è già quello nuovo. Una schermata che ha uno stato
 * suo a metà (un duello) ricomincia: chi la chiama lo sa e non la chiama lì.
 */
export function ricarica(): void {
  vai(attuale, datiAttuali);
}

/** Torna dove dice `dopo`, o alla regione in cui sei (che, senza una regione, manda alla scelta). */
export function torna(dopo?: Dopo | null): void {
  vai(dopo?.schermo ?? "regione", dopo?.dati);
}

export function avvia(el: HTMLElement, prima: string): void {
  radice = el;
  radice.classList.add("gioco");
  vai(prima);
}

/** Crea un elemento da una stringa HTML (comodo per le schermate). */
export function html<T extends HTMLElement = HTMLElement>(testo: string): T {
  const t = document.createElement("template");
  t.innerHTML = testo.trim();
  return t.content.firstElementChild as T;
}

/** Protegge il testo che finisce dentro un HTML (nomi scritti dalla persona, per esempio). */
export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
