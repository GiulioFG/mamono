import { PRECEDENZA, catalogo, idDaPercorso, nomiDeiFile, type Asset, type NomiDeiFile } from "./catalogo.ts";
import { nomeTuo } from "../dati/nomi-tuoi.ts";

/**
 * Trova i file messi nella cartella `asset/` e li consegna al gioco.
 *
 * Vite elenca i file al momento della build (e, con `npm run dev`, si accorge da solo di un file
 * aggiunto o tolto e ricarica la pagina): niente manifesto da tenere aggiornato a mano. Ogni file
 * diventa un URL; se per lo stesso id ci sono più estensioni vince la prima di `PRECEDENZA`.
 *
 * Le PROVE: dall'Officina degli asset si può scegliere un file dal computer e vederlo subito nel
 * gioco, senza copiarlo. Vale fino alla chiusura della pagina (è un URL in memoria) ed è
 * pensato per decidere se un'immagine va bene prima di metterla nella cartella.
 */

/*
 * Fuori: i modelli da scaricare (non sono voci) e le cartelle di prima delle carte immagine
 * (`CARTELLE_DI_PRIMA` in `controllo.ts`, che `npm run asset` segnala una volta per cartella). I
 * loro file restano dove sono, ma senza questi «!» Vite li metterebbe tutti nella build, inutili.
 * Vite vuole i percorsi scritti per intero: un test controlla che l'elenco sia quello.
 */
const FILE = import.meta.glob(
  [
    "/asset/**/*.{png,webp,gif,jpg,jpeg,svg,avif,wav,mp3,ogg,m4a,woff2,woff,ttf,otf}",
    "!/asset/modelli/**",
    "!/asset/creature/**",
    "!/asset/aspetti/**",
    "!/asset/aiuti/**",
    "!/asset/energie/**",
    "!/asset/cornici/**",
    // I livelli del 3D: derivati dai disegni, li legge `strati.ts` (non sono voci del catalogo).
    "!/asset/strati/**",
  ],
  {
    eager: true,
    query: "?url",
    import: "default",
  },
) as Record<string, string>;

const CATALOGO = catalogo();
const PER_ID = new Map<string, Asset>(CATALOGO.map((a) => [a.id, a]));
/**
 * I nomi dei file, anche quelli col nome della creatura (`nomiDeiFile`): «carte/Neris.webp» è il
 * disegno di medusella. I nomi sono quelli di `nomi.txt`, letti quando la pagina parte: cambiarne
 * uno con `npm run dev` acceso ricarica la pagina, e con lei questo elenco.
 */
const NOMI_FILE = nomiDeiFile(CATALOGO, nomeTuo);

/** id → URL del file nella cartella (il migliore fra le estensioni presenti). */
const DALLA_CARTELLA = new Map<string, string>();
/** id → nome del file nella cartella, senza estensione: la chiave dei livelli del 3D (`strati.ts`). */
const NOME_FILE = new Map<string, string>();
/** Percorsi dentro `asset/` che non corrispondono a nessuna voce del catalogo. */
const SCONOSCIUTI: string[] = [];

(() => {
  const rango = new Map<string, number>();
  for (const [percorso, url] of Object.entries(FILE)) {
    const trovato = idDaPercorso(percorso);
    const a = trovato && NOMI_FILE.voce(trovato.id);
    if (!trovato || !a) {
      SCONOSCIUTI.push(percorso.replace(/^\/asset\//, ""));
      continue;
    }
    const r = PRECEDENZA[a.formato].indexOf(trovato.estensione);
    if (r < 0) {
      SCONOSCIUTI.push(percorso.replace(/^\/asset\//, ""));
      continue;
    }
    if (!rango.has(a.id) || r < rango.get(a.id)!) {
      rango.set(a.id, r);
      DALLA_CARTELLA.set(a.id, url);
      NOME_FILE.set(a.id, percorso.replace(/^.*\//, "").replace(/\.[^.]+$/, ""));
    }
  }
})();

const PROVE = new Map<string, string>();
const ascoltatori = new Set<() => void>();
const IMMAGINI = new Map<string, HTMLImageElement>();

function avvisa(): void {
  for (const f of ascoltatori) f();
}

/** L'URL da usare per un asset, o null se il gioco deve usare la sua grafica di ripiego. */
export function urlAsset(id: string): string | null {
  return PROVE.get(id) ?? DALLA_CARTELLA.get(id) ?? null;
}

/**
 * Il nome del file da cui viene l'asset `id` («Cinerio-aggro-2»), o null. Null anche per un file in
 * PROVA dall'Officina: i livelli del 3D sono di quel disegno lì, e su un altro non combacerebbero.
 */
export function fileAsset(id: string): string | null {
  return PROVE.has(id) ? null : (NOME_FILE.get(id) ?? null);
}

export function haAsset(id: string): boolean {
  return urlAsset(id) !== null;
}

/** Da dove viene l'asset: «prova» (scelto ora dall'Officina), «cartella», o «ripiego». */
export function origine(id: string): "prova" | "cartella" | "ripiego" {
  return PROVE.has(id) ? "prova" : DALLA_CARTELLA.has(id) ? "cartella" : "ripiego";
}

export function voceCatalogo(id: string): Asset | undefined {
  return PER_ID.get(id);
}

export function tuttoIlCatalogo(): Asset[] {
  return CATALOGO;
}

/** I nomi dei file come li usa il gioco, coi nomi di `nomi.txt`: vedi `nomiDeiFile`. */
export function nomiDeiFileDelGioco(): NomiDeiFile {
  return NOMI_FILE;
}

export function fileSconosciuti(): string[] {
  return [...SCONOSCIUTI];
}

/** Quanti asset sono personalizzati (dalla cartella o in prova), per cartella. */
export function conteggioPersonalizzati(): Map<string, { fatti: number; totale: number }> {
  const m = new Map<string, { fatti: number; totale: number }>();
  for (const a of CATALOGO) {
    const v = m.get(a.cartella) ?? { fatti: 0, totale: 0 };
    v.totale++;
    if (haAsset(a.id)) v.fatti++;
    m.set(a.cartella, v);
  }
  return m;
}

/**
 * L'immagine già caricata, per chi disegna su canvas. null se non c'è
 * un file o se non ha ancora finito di caricarsi: chi disegna usa il ripiego e riprova al
 * fotogramma dopo.
 */
export function immagine(id: string): HTMLImageElement | null {
  const url = urlAsset(id);
  if (!url) return null;
  const img = IMMAGINI.get(id);
  if (img && img.dataset.url === url) return img.complete && img.naturalWidth > 0 ? img : null;
  const nuova = new Image();
  nuova.dataset.url = url;
  nuova.decoding = "async";
  nuova.src = url;
  IMMAGINI.set(id, nuova);
  return null;
}

/**
 * Le immagini del duello in corso, già scaricate e DECODIFICATE: le tiene vive questo elenco, così
 * il browser non le butta prima che il duello le mostri. Si svuota a fine duello (`lasciaImmagini`)
 * e a ogni duello nuovo: una carta decodificata, 750×1050, pesa circa 3 MB.
 */
let pronte = new Map<string, HTMLImageElement>();
/**
 * Le forme che le creature in campo possono prendere (`preparaForme`), a parte da `pronte`: quelle
 * si tengono per tutto il duello, queste cambiano con chi è in campo.
 */
let formePronte = new Map<string, HTMLImageElement>();

/**
 * Scarica e decodifica le immagini di `urls` prima che servano (brief, sezione 7: «niente
 * lampi»): un'immagine che arriva solo quando la carta è già sullo schermo prima si vede vuota e
 * poi «salta» dentro. Finisce quando sono tutte pronte o dopo `limite` ms, quello che viene
 * prima: con un file lento o rotto il duello parte lo stesso. Un file che non si apre non è un
 * errore: la carta resta quella provvisoria, come sempre.
 */
export function precaricaImmagini(urls: Iterable<string>, limite = 2500): Promise<void> {
  // Sempre un'immagine nuova, e si aspetta sempre la sua decodifica: riusare quelle del duello di
  // prima voleva dire non aspettarle, anche se erano ancora a metà (un duello lasciato subito) o il
  // browser le aveva già buttate. Il file viene dalla cache; ridecodificarlo costa poco.
  pronte = new Map();
  formePronte = new Map();
  const attese: Promise<unknown>[] = [];
  for (const url of urls) {
    if (pronte.has(url)) continue;
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    attese.push(img.decode().catch(() => undefined));
    pronte.set(url, img);
  }
  if (!attese.length) return Promise.resolve();
  return new Promise<void>((fatto) => {
    const timer = setTimeout(fatto, limite);
    void Promise.all(attese).then(() => {
      clearTimeout(timer);
      fatto();
    });
  });
}

/**
 * Le immagini delle forme in cui le creature in campo possono evolversi, decodificate prima che
 * servano: le forme non sono nel mazzo, quindi `precaricaImmagini` non le conosce, e un'evoluzione
 * in una forma disegnata arrivava a lampo (brief delle partite veloci, §7). AGGIUNGE senza toccare
 * `pronte` e senza aspettare: il duello è già cominciato.
 *
 * Tiene SOLO quelle di `urls`: una forma che nessuno in campo può più prendere (la base è caduta o
 * è già passata alla fase 2) si lascia andare. Una carta decodificata pesa circa 3 MB: così il
 * conto segue chi è in campo adesso (e solo le forme che hanno un disegno), invece di crescere con
 * ogni base incontrata nel duello. Si chiama a ogni disegno del tavolo: le immagini già preparate
 * si tengono, solo le nuove si scaricano.
 */
export function preparaForme(urls: Iterable<string>): void {
  const tenute = new Map<string, HTMLImageElement>();
  for (const url of urls) {
    if (tenute.has(url)) continue;
    let img = formePronte.get(url);
    if (!img) {
      img = new Image();
      img.decoding = "async";
      img.src = url;
      void img.decode().catch(() => undefined);
    }
    tenute.set(url, img);
  }
  formePronte = tenute;
}

/** A fine duello: le immagini preparate non servono più a tenerle vive (vedi `pronte` e `preparaForme`). */
export function lasciaImmagini(): void {
  pronte = new Map();
  formePronte = new Map();
}

/** Prova un file scelto dal computer al posto di un asset, fino alla chiusura della pagina. */
export function provaFile(id: string, file: Blob): void {
  const vecchio = PROVE.get(id);
  if (vecchio) URL.revokeObjectURL(vecchio);
  PROVE.set(id, URL.createObjectURL(file));
  IMMAGINI.delete(id);
  if (id === "font/testo") void caricaCarattere();
  avvisa();
}

export function annullaProva(id: string): void {
  const vecchio = PROVE.get(id);
  if (!vecchio) return;
  URL.revokeObjectURL(vecchio);
  PROVE.delete(id);
  IMMAGINI.delete(id);
  if (id === "font/testo") void caricaCarattere();
  avvisa();
}

/** Chiamata quando un asset cambia (una prova aggiunta o tolta). Restituisce come smettere. */
export function quandoCambia(f: () => void): () => void {
  ascoltatori.add(f);
  return () => ascoltatori.delete(f);
}

let caratteAttuale: FontFace | null = null;

/**
 * Se c'è `asset/font/testo.*`, lo registra come «GiocoTesto»: il CSS lo mette in testa alla
 * lista dei caratteri, quindi appena è pronto tutto il gioco lo usa.
 */
export async function caricaCarattere(): Promise<void> {
  if (caratteAttuale) {
    document.fonts.delete(caratteAttuale);
    caratteAttuale = null;
  }
  const url = urlAsset("font/testo");
  if (!url) return;
  try {
    const f = new FontFace("GiocoTesto", `url(${url})`);
    await f.load();
    document.fonts.add(f);
    caratteAttuale = f;
  } catch {
    // Un carattere che non si carica non vale un errore: resta quello di ripiego.
  }
}
