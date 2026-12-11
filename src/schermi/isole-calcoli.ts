import { palestra } from "../avventura/avversari.ts";
import { POSTI, type Regione } from "../avventura/regioni.ts";
import { PIXEL, type Decoro, type Isola, type Mappa, type Tela } from "../grafica/isole.ts";

/**
 * I conti della regione (`regioni.ts`), senza DOM: dove stanno isole, etichette e zone da toccare,
 * il kanji e il colore di ogni etichetta, le frasi della riga in basso, la scala del palco.
 *
 * Due disposizioni. Quella ORIZZONTALE è il file di design «Mamono Isole» (palco 1280×720, tela
 * 320×180): palestre in basso a sinistra e a destra, campione in alto al centro. Quella VERTICALE
 * serve ai telefoni tenuti in piedi, dove il palco del file entrerebbe solo a un terzo della sua
 * misura e le scritte diventerebbero di sei pixel: un palco 600×1280 con le isole una sotto
 * l'altra, a zig-zag, e le rotte che girano attorno invece di passare sotto la prima isola.
 */

export type Verso = "orizzontale" | "verticale";

export interface Misura {
  larghezza: number;
  altezza: number;
}

/** Il palco di ogni disposizione, in pixel del palco (quattro per pixel della tela). */
export const PALCHI: Record<Verso, Misura> = {
  orizzontale: { larghezza: 1280, altezza: 720 },
  verticale: { larghezza: 600, altezza: 1280 },
};

/**
 * Il kanji di ogni isola. 森 (bosco) e 風 (vento) sono del file, sulla Serra e sulla Torre dei
 * Venti: nel gioco la Torre è la palestra del Tuono, quindi 風 va al tuono. Gli altri nello stesso
 * spirito: una cosa della natura per tipo. 灯 (lume, quello di 灯台, «faro») è Nico.
 */
export const KANJI: Record<Decoro, string> = {
  germoglio: "森",
  tuono: "風",
  brace: "炎",
  pietra: "岩",
  marea: "潮",
  ombra: "影",
  campione: "王",
  faro: "灯",
};

/** Il sigillo che chiude il campione, davanti a «servono i sigilli» (dal file). */
export const CHIUSO = "封";

/**
 * Il fondo del riquadro del kanji. Serra e Torre sono del file (la Torre un po' più chiara del suo
 * prato), gli altri sono il loro prato schiarito quanto basta perché il kanji scuro si legga.
 */
export const FONDO_KANJI: Record<Decoro, string> = {
  germoglio: "#5a9a5a",
  tuono: "#5ab8b0",
  brace: "#d0684e",
  pietra: "#b89b6c",
  marea: "#5a8ad0",
  ombra: "#8a6ac0",
  campione: "#c8a04a",
  faro: "#c8a04a",
};

/** Il riquadro del campione chiuso, come nel file: viola scuro e kanji lilla. */
export const KANJI_CHIUSO = { fondo: "#3a2a6e", inchiostro: "#c4b4e0" };

/** Da cosa si capisce che un posto è il campione e non una palestra. */
export const CAMPIONE = "campione";

export interface Posto {
  /** L'id della palestra, o `CAMPIONE`. */
  chi: string;
  /** Il centro del bordo alto dell'etichetta, in pixel del palco. */
  etichetta: { x: number; y: number };
  /** La zona che si tocca sopra l'isola, in pixel del palco. */
  area: { x: number; y: number; larghezza: number; altezza: number };
}

/** `posti[i]` è l'etichetta dell'isola `mappa.isole[i]`: prima le palestre, l'ultimo il campione. */
export interface Disposizione {
  verso: Verso;
  palco: Misura;
  mappa: Mappa;
  posti: Posto[];
}

/** Le isole in piedi, in pixel della tela (150 di larghezza): campione in cima, palestre a zig-zag. */
const IN_PIEDI = {
  palestre: [
    { x: 47, y: 165 },
    { x: 103, y: 250 },
  ],
  campione: { x: 75, y: 82 },
  faro: { x: 75, y: 160 },
  // La seconda rotta passerebbe sotto la prima isola: gira larga a destra. La prima, a sinistra.
  pance: [
    { dx: -12, dy: 0 },
    { dx: 26, dy: 0 },
  ],
};

/** Da percentuale della mappa (`POSTI`) a pixel della tela 320×180. */
function suTela(p: { x: number; y: number }): { x: number; y: number } {
  return { x: Math.round((p.x / 100) * 320), y: Math.round((p.y / 100) * 180) };
}

/**
 * Isole, rotte, etichette e zone da toccare della regione `r`. Le misure dell'orizzontale sono
 * quelle del file: l'etichetta di una palestra comincia 37 pixel di tela sotto il centro
 * dell'isola, quella del campione 23; la zona da toccare comincia 18 sopra il centro. Il Faro ha
 * un'isola sola, più grande, al centro, e niente rotte.
 */
export function disposizione(r: Regione, verso: Verso, campioneChiuso: boolean): Disposizione {
  const orizzontale = verso === "orizzontale";
  const isole: Isola[] = [];
  const posti: Posto[] = [];
  r.palestre.forEach((id, i) => {
    const c = orizzontale ? suTela(POSTI.palestre[i]) : IN_PIEDI.palestre[i];
    isole.push({ ...c, rx: 42, ry: 22, decoro: palestra(id).tipo });
    posti.push({
      chi: id,
      etichetta: { x: c.x * PIXEL, y: (c.y + 37) * PIXEL },
      area: { x: c.x * PIXEL - 176, y: (c.y - 18) * PIXEL, larghezza: 352, altezza: 200 },
    });
  });
  if (r.palestre.length) {
    const c = orizzontale ? suTela(POSTI.campione) : IN_PIEDI.campione;
    isole.push({ ...c, rx: 28, ry: 15, decoro: "campione", chiusa: campioneChiuso });
    posti.push({
      chi: CAMPIONE,
      etichetta: { x: c.x * PIXEL, y: (c.y + 23) * PIXEL },
      area: { x: c.x * PIXEL - 120, y: (c.y - 18) * PIXEL, larghezza: 240, altezza: 150 },
    });
  } else {
    const c = orizzontale ? suTela(POSTI.faro) : IN_PIEDI.faro;
    isole.push({ ...c, rx: 50, ry: 26, decoro: "faro", chiusa: campioneChiuso });
    posti.push({
      chi: CAMPIONE,
      etichetta: { x: c.x * PIXEL, y: (c.y + 41) * PIXEL },
      area: { x: c.x * PIXEL - 200, y: (c.y - 46) * PIXEL, larghezza: 400, altezza: 304 },
    });
  }
  const ultimo = isole.length - 1;
  // Un trattino ogni quattro pixel di tela: nel file 26 per rotta, ed è quello che viene.
  const rotte = r.palestre.map((_, i) => ({
    da: i,
    a: ultimo,
    n: Math.round(Math.hypot(isole[ultimo].x - isole[i].x, isole[ultimo].y - isole[i].y) / 4),
    ...(orizzontale ? { dx: 0, dy: -10 } : IN_PIEDI.pance[i]),
  }));
  return { verso, palco: PALCHI[verso], mappa: { isole, rotte }, posti };
}

/** La riga sotto il nome di una palestra. */
export function statoPalestra(battuti: number, totale: number, sigilloPreso: boolean): string {
  return sigilloPreso ? "sigillo preso" : `${battuti}/${totale} battuti`;
}

/**
 * La riga sotto il nome del campione. Chiuso, quella del file. Aperto, il suo nome (in cima al
 * Faro il nome sta già sopra, al posto di «Campione»: lì va il titolo).
 */
export function statoCampione(c: { nome: string; titolo: string }, faro: boolean, battuto: boolean, aperto: boolean): string {
  if (battuto) return "battuto ✓";
  if (!aperto) return `${CHIUSO} servono i sigilli`;
  return faro ? c.titolo : c.nome;
}

/** Che cosa fa Invio su quello che è scelto: la seconda metà della riga in basso. */
export type Cosa = "salpa" | "chiuso" | "apri" | "torna";

export const SUGGERIMENTO: Record<Cosa, string> = {
  salpa: "Invio per salpare",
  chiuso: "servono i sigilli per salpare",
  apri: "Invio per aprire",
  torna: "Invio per tornare alle regioni",
};

/** Dove sta il contenuto sul palco, in pixel del palco: i quattro bordi. */
export interface Riquadro {
  sinistra: number;
  destra: number;
  alto: number;
  basso: number;
}

/**
 * Quanto ingombra a occhio ogni disposizione, per scegliere quella giusta prima di averla
 * disegnata: in orizzontale dal pulsante «indietro» (a sinistra, 20) alla zona della seconda
 * isola, dalla barra alla riga in basso; in verticale le due zone delle palestre e l'ultima etichetta.
 */
export const INGOMBRO_STIMATO: Record<Verso, Riquadro> = {
  orizzontale: { sinistra: 20, destra: 1144, alto: 20, basso: 702 },
  verticale: { sinistra: 12, destra: 588, alto: 20, basso: 1262 },
};

/**
 * La scala del palco su uno schermo `w`×`h`: quella del file («cover») finché il contenuto ci sta
 * intero con `margine` pixel attorno, sennò quanto basta perché ci stia. Il palco è centrato,
 * quindi conta il bordo più lontano dal centro per ogni lato.
 */
export function scalaIsole(w: number, h: number, palco: Misura, c: Riquadro, margine = 12): number {
  const cx = palco.larghezza / 2;
  const cy = palco.altezza / 2;
  const limiti = [Math.max(w / palco.larghezza, h / palco.altezza)];
  if (c.sinistra < cx) limiti.push((w / 2 - margine) / (cx - c.sinistra));
  if (c.destra > cx) limiti.push((w / 2 - margine) / (c.destra - cx));
  if (c.alto < cy) limiti.push((h / 2 - margine) / (cy - c.alto));
  if (c.basso > cy) limiti.push((h / 2 - margine) / (c.basso - cy));
  return Math.max(0.1, Math.min(...limiti));
}

/**
 * In piedi o di traverso: quella in cui tutto si vede più grande. Con la mappa disegnata
 * dall'utente sempre orizzontale, perché è disegnata così e le isole stanno dove le ha messe lui.
 */
export function scegliVerso(w: number, h: number, conImmagine: boolean): Verso {
  if (conImmagine) return "orizzontale";
  const o = scalaIsole(w, h, PALCHI.orizzontale, INGOMBRO_STIMATO.orizzontale);
  const v = scalaIsole(w, h, PALCHI.verticale, INGOMBRO_STIMATO.verticale);
  return v > o ? "verticale" : "orizzontale";
}

/**
 * La tela che copre lo schermo intero alla scala `s`: il palco più il mare che avanza attorno,
 * in pixel di tela. Gli scarti `ox`/`oy` sono pari perché il retino del mare cada come nel file;
 * il centesimo tolto evita due colonne in più per un errore di arrotondamento quando lo schermo è
 * esattamente il palco.
 */
export function telaPer(w: number, h: number, s: number, palco: Misura): Tela {
  const l = palco.larghezza / PIXEL;
  const a = palco.altezza / PIXEL;
  const pari = (v: number) => 2 * Math.ceil(Math.max(0, v - 0.01) / 2);
  const ox = pari((w / s / PIXEL - l) / 2);
  const oy = pari((h / s / PIXEL - a) / 2);
  return { larghezza: l + 2 * ox, altezza: a + 2 * oy, ox, oy };
}
