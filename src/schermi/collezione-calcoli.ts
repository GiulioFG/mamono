import { ESTENSIONI, idDaPercorso, piuVicino, type Asset, type Formato } from "../asset/catalogo.ts";
import { CARTE, ID_CARTE, carta, energiaDi } from "../carte/carte.ts";
import { CARTE_PER_MAZZO, COPIE_MASSIME, conteggi } from "../carte/mazzi.ts";
import type { Carta, Serie } from "../carte/modello.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";

/**
 * I conti PURI delle schermate della collezione (editor dei mazzi, album, buste) e dell'Officina:
 * niente DOM qui, così si provano in `test/collezione.test.ts` senza browser.
 */

const POSIZIONE = new Map(ID_CARTE.map((id, i) => [id, i]));
const ordineAlbum = (a: string, b: string) => (POSIZIONE.get(a) ?? 1e9) - (POSIZIONE.get(b) ?? 1e9);

// ── Editor dei mazzi ────────────────────────────────────────────────────────────────────────

/**
 * Le copie di una carta ancora libere per il mazzo: possedute meno quelle già dentro. Le energie
 * di base sono illimitate (vedi `problemiMazzo`): Infinity.
 */
export function copieLibere(id: string, collezione: Record<string, number>, mazzo: string[]): number {
  if (CARTE[id]?.genere === "energia") return Infinity;
  let dentro = 0;
  for (const x of mazzo) if (x === id) dentro++;
  return Math.max(0, (collezione[id] ?? 0) - dentro);
}

export type PermessoCarta = { si: true } | { si: false; perche: string };

/** Si può aggiungere una copia di `id`? Il «perché no» è una frase da mostrare così com'è. */
export function puoAggiungere(id: string, collezione: Record<string, number>, mazzo: string[]): PermessoCarta {
  const c = carta(id);
  if (mazzo.length >= CARTE_PER_MAZZO) return { si: false, perche: `Il mazzo è pieno: ${CARTE_PER_MAZZO} carte. Togline una prima.` };
  if (c.genere === "energia") return { si: true };
  const dentro = mazzo.filter((x) => x === id).length;
  if (dentro >= COPIE_MASSIME) return { si: false, perche: `${c.nome}: al massimo ${COPIE_MASSIME} copie per mazzo.` };
  if (copieLibere(id, collezione, mazzo) <= 0) return { si: false, perche: `Non hai altre copie di ${c.nome}.` };
  return { si: true };
}

/** Toglie UNA copia (l'ultima aggiunta), senza toccare l'ordine delle altre. */
export function togliUna(mazzo: string[], id: string): string[] {
  const i = mazzo.lastIndexOf(id);
  if (i < 0) return mazzo;
  return [...mazzo.slice(0, i), ...mazzo.slice(i + 1)];
}

/**
 * Riempie i posti liberi del mazzo con energie dei tipi delle sue creature, in proporzione a
 * quante creature ci sono di ogni tipo. Le energie già nel mazzo contano: si punta a una
 * DISTRIBUZIONE FINALE proporzionale (chi ha già 10 energie Brace non ne riceve altre 5 se il
 * Germoglio è a zero). I resti si danno col metodo dei resti più grandi; a parità vince il tipo
 * con più creature, poi l'ordine del ciclo. Senza creature non aggiunge niente: non c'è un tipo
 * da seguire.
 */
export function riempiConEnergie(mazzo: string[]): string[] {
  const spazio = CARTE_PER_MAZZO - mazzo.length;
  if (spazio <= 0) return mazzo;
  const pesi = new Map<Tipo, number>();
  const energie = new Map<Tipo, number>();
  let energieTotali = 0;
  for (const id of mazzo) {
    const c = CARTE[id];
    if (!c) continue;
    if (c.genere === "creatura") pesi.set(c.tipo, (pesi.get(c.tipo) ?? 0) + 1);
    if (c.genere === "energia") {
      energie.set(c.tipo, (energie.get(c.tipo) ?? 0) + 1);
      energieTotali++;
    }
  }
  const tipi = TIPI.filter((t) => pesi.has(t));
  if (!tipi.length) return mazzo;
  const pesoTotale = tipi.reduce((s, t) => s + pesi.get(t)!, 0);
  const finale = energieTotali + spazio;
  // Quanto manca a ogni tipo per arrivare alla sua quota; se nessuno è sotto quota, si divide
  // lo spazio secondo i pesi e basta.
  let bisogni = tipi.map((t) => Math.max(0, (finale * pesi.get(t)!) / pesoTotale - (energie.get(t) ?? 0)));
  if (bisogni.every((b) => b === 0)) bisogni = tipi.map((t) => pesi.get(t)!);
  const sommaBisogni = bisogni.reduce((s, b) => s + b, 0);
  const quote = bisogni.map((b) => (spazio * b) / sommaBisogni);
  const parti = quote.map(Math.floor);
  let resto = spazio - parti.reduce((s, n) => s + n, 0);
  const ordine = tipi
    .map((t, i) => ({ i, frazione: quote[i] - parti[i], peso: pesi.get(t)! }))
    .sort((a, b) => b.frazione - a.frazione || b.peso - a.peso || a.i - b.i);
  for (const o of ordine) {
    if (resto <= 0) break;
    parti[o.i]++;
    resto--;
  }
  const aggiunte: string[] = [];
  tipi.forEach((t, i) => {
    for (let k = 0; k < parti[i]; k++) aggiunte.push(energiaDi(t));
  });
  return [...mazzo, ...aggiunte];
}

export interface RigaMazzo {
  id: string;
  n: number;
}

export interface GruppoMazzo {
  genere: Carta["genere"];
  titolo: string;
  totale: number;
  righe: RigaMazzo[];
}

/** Le carte del mazzo come le legge una persona: creature, aiuti, energie; dentro, l'ordine dell'album. */
export function raggruppaMazzo(mazzo: string[]): GruppoMazzo[] {
  const gruppi: GruppoMazzo[] = [
    { genere: "creatura", titolo: "Creature", totale: 0, righe: [] },
    { genere: "aiuto", titolo: "Aiuti", totale: 0, righe: [] },
    { genere: "energia", titolo: "Energie", totale: 0, righe: [] },
  ];
  const ids = [...conteggi(mazzo).entries()].sort(([a], [b]) => ordineAlbum(a, b));
  for (const [id, n] of ids) {
    const c = CARTE[id];
    if (!c) continue;
    const g = gruppi.find((x) => x.genere === c.genere)!;
    g.righe.push({ id, n });
    g.totale += n;
  }
  return gruppi;
}

/** I tipi presenti nel mazzo (creature ed energie), nell'ordine del ciclo. */
export function tipiPresenti(mazzo: string[]): Tipo[] {
  const visti = new Set<Tipo>();
  for (const id of mazzo) {
    const c = CARTE[id];
    if (c && c.genere !== "aiuto") visti.add(c.tipo);
  }
  return TIPI.filter((t) => visti.has(t));
}

const PESO_RARITA = { comune: 0, noncomune: 1, rara: 2 } as const;

/**
 * La creatura «in copertina» di un mazzo: quella con più copie; a parità la più rara, poi la
 * prima dell'album. null se il mazzo non ha creature.
 */
export function copertinaMazzo(mazzo: string[]): string | null {
  let meglio: string | null = null;
  let punti = -1;
  const ids = [...conteggi(mazzo).entries()].sort(([a], [b]) => ordineAlbum(a, b));
  for (const [id, n] of ids) {
    const c = CARTE[id];
    if (c?.genere !== "creatura") continue;
    const p = n * 10 + PESO_RARITA[c.rarita];
    if (p > punti) {
      punti = p;
      meglio = id;
    }
  }
  return meglio;
}

export type GenereFiltro = "tutte" | Carta["genere"];

/**
 * Le carte da mostrare nel riquadro della collezione: le possedute, quelle già nel mazzo (anche
 * se per qualche ragione non le possiedi più: così si vedono e si possono togliere) e tutte le
 * energie, che sono illimitate. Ordine dell'album.
 */
export function carteDellaCollezione(collezione: Record<string, number>, mazzo: string[]): string[] {
  const nelMazzo = new Set(mazzo);
  return ID_CARTE.filter((id) => (collezione[id] ?? 0) > 0 || nelMazzo.has(id) || CARTE[id].genere === "energia");
}

/** Filtra per genere e per tipo. Con un tipo scelto gli aiuti spariscono: non ne hanno uno. */
export function filtraCarte(ids: string[], genere: GenereFiltro, tipo: Tipo | null): string[] {
  return ids.filter((id) => {
    const c = CARTE[id];
    if (!c) return false;
    if (genere !== "tutte" && c.genere !== genere) return false;
    if (tipo && (c.genere === "aiuto" || c.tipo !== tipo)) return false;
    return true;
  });
}

/** Stesse carte nelle stesse quantità, in qualunque ordine (per «hai modifiche non salvate?»). */
export function stesseCarte(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const ca = conteggi(a);
  const cb = conteggi(b);
  if (ca.size !== cb.size) return false;
  for (const [id, n] of ca) if (cb.get(id) !== n) return false;
  return true;
}

// ── Album e buste ───────────────────────────────────────────────────────────────────────────

export const SERIE_ALBUM: Array<{ serie: Serie; titolo: string; descrizione: string }> = [
  { serie: "sorgente", titolo: "Sorgente", descrizione: "Le creature delle isole e gli aiuti di tutti i giorni." },
  { serie: "abisso", titolo: "Abisso", descrizione: "Fondali, grotte e aiuti per chi gioca d'astuzia." },
  { serie: "corona", titolo: "Corona", descrizione: "Le leggendarie." },
  { serie: "energie", titolo: "Energie", descrizione: "Le sei energie di base." },
];

/** Tutte le carte divise per serie, ciascuna nell'ordine dell'album. */
export function gruppiAlbum(): Array<{ serie: Serie; titolo: string; descrizione: string; ids: string[] }> {
  return SERIE_ALBUM.map((s) => ({ ...s, ids: ID_CARTE.filter((id) => CARTE[id].serie === s.serie) }));
}

export type StatoAlbum = "posseduta" | "vista" | "ignota";

export function statoAlbum(id: string, collezione: Record<string, number>, viste: Record<string, true> | undefined): StatoAlbum {
  if ((collezione[id] ?? 0) > 0) return "posseduta";
  return viste?.[id] ? "vista" : "ignota";
}

/**
 * Quali carte di una busta sono «nuove»: non le avevi prima di aprirla. Se nella stessa busta
 * ne escono due copie, solo la prima è nuova.
 */
export function segnaNuove(carte: string[], primaDellaBusta: Record<string, number>): boolean[] {
  const gia = new Set(Object.keys(primaDellaBusta).filter((id) => (primaDellaBusta[id] ?? 0) > 0));
  return carte.map((id) => {
    if (gia.has(id)) return false;
    gia.add(id);
    return true;
  });
}

// ── Officina degli asset ────────────────────────────────────────────────────────────────────

/** Minuscole e senza accenti: «città» trova «Citta» e viceversa. */
export function normalizza(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** La voce corrisponde alla ricerca? Ogni parola cercata deve comparire da qualche parte. */
export function corrisponde(a: Asset, ricerca: string): boolean {
  const parole = normalizza(ricerca).split(/\s+/).filter(Boolean);
  if (!parole.length) return true;
  const dove = normalizza(`${a.etichetta} ${a.nome} ${a.cartella} ${a.id}`);
  return parole.every((p) => dove.includes(p));
}

/** Il percorso da usare per il file, con l'estensione consigliata per quel formato. */
export function percorsoAsset(a: Asset): string {
  return `asset/${a.cartella}/${a.nome}.${ESTENSIONI[a.formato][0]}`;
}

export interface Diagnosi {
  /** Il file com'è nella cartella (senza «asset/»). */
  percorso: string;
  problema: string;
  /** Il percorso giusto, se si riesce a indovinarlo. */
  suggerimento: string | null;
}

/**
 * Perché un file in `asset/` non viene usato, e come si chiamerebbe se fosse giusto. I casi:
 * posto sbagliato (non è «cartella/nome.estensione»), formato che quella voce non accetta, nome
 * scritto male (il più vicino del catalogo, con la stessa distanza massima di `npm run asset`).
 */
export function diagnosi(percorso: string, voci: Asset[]): Diagnosi {
  const trovato = idDaPercorso(percorso);
  if (!trovato) {
    return { percorso, problema: "non è nella forma cartella/nome.estensione (niente sottocartelle in più)", suggerimento: null };
  }
  const per = new Map(voci.map((a) => [a.id, a]));
  const esatto = per.get(trovato.id);
  if (esatto) {
    const ammesse = ESTENSIONI[esatto.formato];
    return {
      percorso,
      problema: `il formato .${trovato.estensione} non va per questa voce (vanno: ${ammesse.join(", ")})`,
      suggerimento: `asset/${esatto.id}.${ammesse[0]}`,
    };
  }
  const vicino = piuVicino(trovato.id, [...per.keys()]);
  if (!vicino) return { percorso, problema: "nessuna voce del catalogo ha questo nome", suggerimento: null };
  const voce = per.get(vicino)!;
  const ammesse = ESTENSIONI[voce.formato];
  const estensione = ammesse.includes(trovato.estensione) ? trovato.estensione : ammesse[0];
  return { percorso, problema: "il nome non corrisponde a nessuna voce", suggerimento: `asset/${vicino}.${estensione}` };
}

/**
 * Le proporzioni (larghezza / altezza) che una voce si aspetta, per avvisare chi mette
 * un'immagine storta. null = nessuna attesa (suoni, caratteri, logo).
 */
export function proporzioneAttesa(a: Asset): number | null {
  if (a.formato === "foglio") return 1 / 2;
  if (a.formato !== "immagine") return null;
  if (a.cartella === "mondo") return a.nome === "mappa" ? 4 / 3 : 1;
  if (a.cartella === "cornici") return 5 / 7;
  if (a.cartella === "interfaccia") {
    if (a.nome === "dorso" || a.nome.startsWith("busta-")) return 5 / 7;
    if (a.nome.startsWith("sfondo-")) return 16 / 9;
    if (a.nome.startsWith("sigillo-")) return 1;
    return null;
  }
  return 1;
}

/** Le proporzioni di un'immagine vanno bene? Il 4% di scarto non si vede. */
export function proporzioniGiuste(a: Asset, larghezza: number, altezza: number): boolean {
  const attesa = proporzioneAttesa(a);
  if (attesa === null || !larghezza || !altezza) return true;
  return Math.abs(larghezza / altezza / attesa - 1) <= 0.04;
}

/** Il file scelto ha un'estensione che quel formato accetta? */
export function estensioneAccettata(nomeFile: string, formato: Formato): boolean {
  const m = /\.([a-z0-9]+)$/i.exec(nomeFile);
  return !!m && ESTENSIONI[formato].includes(m[1].toLowerCase());
}
