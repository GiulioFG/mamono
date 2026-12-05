import { immagine } from "../asset/risorse.ts";
import type { Direzione } from "../avventura/partita.ts";
import { personaggio, spriteDi, type Aspetto } from "../avventura/personaggi.ts";

/**
 * Gli sprite dei personaggi nel mondo, e i pochi attrezzi da pixel art che servono anche alle
 * tessere (`tile.ts`) e alla mappa (`mappa-mondo.ts`).
 *
 * Foglio standard: 2 colonne × 4 righe (giù, su, sinistra, destra), riquadri LATO_SPRITE×
 * LATO_SPRITE. Colonna 1: in piedi; colonna 2: a metà passo. Chi cammina alterna le due, e su/giù
 * il passo si specchia ogni due caselle per cambiare gamba: così bastano due riquadri per riga.
 *
 * Un file in `asset/personaggi/<id>.png` alto il doppio di quanto è largo è un foglio così (con
 * riquadri di qualunque misura); con altre proporzioni è una figura ferma, uguale in tutte le
 * direzioni.
 *
 * Il foglio di ripiego nasce da UN solo modello disegnato a mano (le righe di lettere qui sotto),
 * ricolorato con l'`aspetto` di ognuno: pelle, capelli, maglia, pantaloni, capelli lunghi e
 * cappello. Il contorno scuro non è nel modello: lo aggiunge `contorna`, così un cappello o dei
 * capelli lunghi in più hanno il loro bordo senza disegnarne uno per ogni combinazione.
 */
export const LATO_SPRITE = 16;
export const RIGHE: Direzione[] = ["giu", "su", "sinistra", "destra"];

// ── Attrezzi da pixel art ───────────────────────────────────────────────────────────────────

const RGBA = new Map<string, [number, number, number, number]>();

/** «#rgb», «#rrggbb» o «#rrggbbaa» → [r, g, b, a] (0–255). */
export function rgba(colore: string): [number, number, number, number] {
  const noto = RGBA.get(colore);
  if (noto) return noto;
  let h = colore.replace("#", "");
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16);
  const v: [number, number, number, number] = [(n >> 16) & 255, (n >> 8) & 255, n & 255, h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255];
  RGBA.set(colore, v);
  return v;
}

/** Il colore a metà strada (t = 0 → a, t = 1 → b). */
export function mescola(a: string, b: string, t: number): string {
  const x = rgba(a);
  const y = rgba(b);
  const c = (i: number) => Math.round(x[i] + (y[i] - x[i]) * t).toString(16).padStart(2, "0");
  return `#${c(0)}${c(1)}${c(2)}`;
}

// Le ombre virano al viola notte invece che al nero: è il tono dei riquadri del gioco, e un'ombra
// nera pura su colori saturi «sporca» il pixel art.
export const scuro = (c: string, t = 0.3): string => mescola(c, "#1b1430", t);
export const chiaro = (c: string, t = 0.3): string => mescola(c, "#ffffff", t);

/** Il contorno di tutti i personaggi e degli oggetti: quasi nero, con un filo di viola. */
export const INCHIOSTRO = "#1b1626";

/** Un numero fra 0 e 1 che dipende solo da (x, y, s): grana e dettagli uguali a ogni avvio. */
export function caso(x: number, y: number, s = 0): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/**
 * Una griglia di pixel su cui si dipinge con colori in esadecimale (null = trasparente), e che
 * alla fine diventa un canvas. Più comoda di un contesto 2D per il pixel art: niente
 * anti-aliasing, si può rileggere un pixel già messo, e c'è il contorno automatico.
 */
export class Griglia {
  readonly celle: Array<string | null>;
  readonly larghezza: number;
  readonly altezza: number;

  constructor(larghezza: number, altezza: number, sfondo: string | null = null) {
    this.larghezza = larghezza;
    this.altezza = altezza;
    this.celle = new Array<string | null>(larghezza * altezza).fill(sfondo);
  }

  dentro(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.larghezza && y < this.altezza;
  }

  leggi(x: number, y: number): string | null {
    return this.dentro(x, y) ? this.celle[y * this.larghezza + x] : null;
  }

  px(x: number, y: number, c: string | null): this {
    x = Math.round(x);
    y = Math.round(y);
    if (this.dentro(x, y)) this.celle[y * this.larghezza + x] = c;
    return this;
  }

  /** Come `px`, ma chi esce da un lato rientra dall'altro: per le tessere che si affiancano. */
  pxGiro(x: number, y: number, c: string | null): this {
    const w = this.larghezza;
    const h = this.altezza;
    return this.px(((Math.round(x) % w) + w) % w, ((Math.round(y) % h) + h) % h, c);
  }

  rett(x: number, y: number, w: number, h: number, c: string | null): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
    return this;
  }

  /** Ellisse piena: un pixel è dentro se lo è il suo centro. */
  ellisse(cx: number, cy: number, rx: number, ry: number, c: string | null): this {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.px(x, y, c);
      }
    }
    return this;
  }

  /** Una linea di un pixel (Bresenham): niente buchi né doppioni sulle diagonali. */
  linea(x0: number, y0: number, x1: number, y1: number, c: string | null): this {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
    return this;
  }

  /**
   * Dipinge un modello scritto a righe di lettere. «.» e le lettere che la tavolozza non conosce
   * (o che valgono null) lasciano il pixel com'era: è così che le parti facoltative spariscono.
   */
  modello(righe: string[], tavolozza: Record<string, string | null | undefined>, ox = 0, oy = 0): this {
    righe.forEach((riga, y) => {
      for (let x = 0; x < riga.length; x++) {
        const c = tavolozza[riga[x]];
        if (c) this.px(ox + x, oy + y, c);
      }
    });
    return this;
  }

  /**
   * Il contorno: ogni pixel trasparente che tocca (di lato, non in diagonale) un pixel pieno
   * prende il colore `c`. Si guarda la griglia com'era prima, così il contorno è spesso uno.
   */
  contorna(c: string): this {
    const prima = [...this.celle];
    const pieno = (x: number, y: number) => this.dentro(x, y) && prima[y * this.larghezza + x] !== null;
    for (let y = 0; y < this.altezza; y++) {
      for (let x = 0; x < this.larghezza; x++) {
        if (pieno(x, y)) continue;
        if (pieno(x - 1, y) || pieno(x + 1, y) || pieno(x, y - 1) || pieno(x, y + 1)) this.celle[y * this.larghezza + x] = c;
      }
    }
    return this;
  }

  specchiata(): Griglia {
    const g = new Griglia(this.larghezza, this.altezza);
    for (let y = 0; y < this.altezza; y++) for (let x = 0; x < this.larghezza; x++) g.px(this.larghezza - 1 - x, y, this.leggi(x, y));
    return g;
  }

  /** La griglia su un canvas nuovo, alla misura vera (un pixel per cella). */
  tela(): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = this.larghezza;
    c.height = this.altezza;
    c.getContext("2d")!.putImageData(this.immagine(c.getContext("2d")!), 0, 0);
    return c;
  }

  /** La griglia sopra un disegno che c'è già (la trasparenza lascia vedere sotto). */
  disegnaSu(ctx: CanvasRenderingContext2D, ox: number, oy: number): void {
    // putImageData sostituisce invece di fondere: si passa da un canvas d'appoggio e drawImage.
    ctx.drawImage(this.tela(), ox, oy);
  }

  private immagine(ctx: CanvasRenderingContext2D): ImageData {
    const dati = ctx.createImageData(this.larghezza, this.altezza);
    this.celle.forEach((col, i) => {
      if (col) dati.data.set(rgba(col), i * 4);
    });
    return dati;
  }
}

// ── Il modello del personaggio ─────────────────────────────────────────────────────────────
//
// Lettere della tavolozza (vedi `tavolozza`):
//   c C g  cima della testa: cappello se c'è, altrimenti capelli (C ombra, g riflesso)
//   B      fascia: l'ombra del cappello, o la frangia
//   b      tesa del cappello fuori dalla testa (senza cappello non c'è)
//   h H    capelli, capelli in ombra
//   l      capelli lunghi fuori dalla sagoma (senza capelli lunghi non ci sono)
//   n      sulle spalle: capelli lunghi in ombra, o la maglia in ombra
//   q      sulla schiena: capelli lunghi, o la maglia
//   s S e  pelle, pelle in ombra, occhi
//   m M    maglia, maglia in ombra
//   p      pantaloni
//   f      scarpe

const GIU_FERMO = [
  "................",
  ".....cccccc.....",
  "...ccggcccccC...",
  "..cccccccccccC..",
  ".bBBBBBBBBBBBBb.",
  ".lhhsssssssshhl.",
  ".lhssessssesshl.",
  ".lhssessssesshl.",
  ".lhSsssSSsssShl.",
  ".ll.SssssssS.ll.",
  "..lnmmmmmmmmnl..",
  "...MmmmmmmmmM...",
  "...spppppppps...",
  "....ppp..ppp....",
  "....fff..fff....",
  "................",
];

const GIU_PASSO = [
  ...GIU_FERMO.slice(0, 13),
  "....ppp..fff....",
  "....fff.........",
  "................",
];

const SU_FERMO = [
  "................",
  ".....cccccc.....",
  "...ccggcccccC...",
  "..cccccccccccC..",
  ".bBBBBBBBBBBBBb.",
  ".lhhhhhhhhhhhhl.",
  ".lhhhhhhhhhhhHl.",
  ".lhhhhhhhhhhhHl.",
  ".lHhhhhhhhhhHHl.",
  ".ll.HHHHHHHH.ll.",
  "..lnmmqqqqmmnl..",
  "...MmmmqqmmmM...",
  "...spppppppps...",
  "....ppp..ppp....",
  "....fff..fff....",
  "................",
];

const SU_PASSO = [
  ...SU_FERMO.slice(0, 13),
  "....ppp..fff....",
  "....fff.........",
  "................",
];

const SINISTRA_FERMO = [
  "................",
  "......cccccc....",
  "....ccggcccccC..",
  "...ccccccccccCC.",
  "..bBBBBBBBBBBBB.",
  "...ssshhhhhhhhl.",
  "..ssesshhhhhhHl.",
  "..ssesshhhhhhHl.",
  "...sssShhhhhHHl.",
  "....SsssHHHH.ll.",
  ".....mmmmmmnl...",
  ".....mmMMmmm....",
  ".....ppsspp.....",
  "......pppp......",
  ".....ffff.......",
  "................",
];

const SINISTRA_PASSO = [
  ...SINISTRA_FERMO.slice(0, 11),
  ".....mmmmMMm....",
  ".....pppppss....",
  ".....pp..pp.....",
  "....ff....ff....",
  "................",
];

/** Le righe del foglio (giù, su, sinistra; destra è sinistra allo specchio), colonne fermo/passo. */
export const MODELLO_PERSONAGGIO: Array<[string[], string[]]> = [
  [GIU_FERMO, GIU_PASSO],
  [SU_FERMO, SU_PASSO],
  [SINISTRA_FERMO, SINISTRA_PASSO],
];

const SCARPE = "#3b2a24";

function tavolozza(a: Aspetto): Record<string, string | null> {
  const cima = a.cappello ?? a.capelli;
  return {
    c: cima,
    C: scuro(cima, 0.3),
    g: chiaro(cima, 0.35),
    B: a.cappello ? scuro(a.cappello, 0.35) : a.capelli,
    b: a.cappello ? scuro(a.cappello, 0.35) : null,
    h: a.capelli,
    H: scuro(a.capelli, 0.3),
    l: a.lunghi ? a.capelli : null,
    n: a.lunghi ? scuro(a.capelli, 0.3) : scuro(a.maglia, 0.28),
    q: a.lunghi ? a.capelli : a.maglia,
    s: a.pelle,
    S: scuro(a.pelle, 0.22),
    e: INCHIOSTRO,
    m: a.maglia,
    M: scuro(a.maglia, 0.28),
    p: a.pantaloni,
    f: SCARPE,
  };
}

function riquadro(righe: string[], tav: Record<string, string | null>): Griglia {
  return new Griglia(LATO_SPRITE, LATO_SPRITE).modello(righe, tav).contorna(INCHIOSTRO);
}

const FOGLI = new Map<string, HTMLCanvasElement>();

/**
 * Il foglio di ripiego disegnato dal codice (32×64), per il mondo e per «Scarica il modello».
 * Sempre quello del codice, anche se in asset/ c'è un file: serve proprio da modello.
 */
export function foglioPersonaggio(id: string): HTMLCanvasElement {
  const sid = spriteDi(id);
  const noto = FOGLI.get(sid);
  if (noto) return noto;
  const tav = tavolozza(personaggio(sid).aspetto);
  const c = document.createElement("canvas");
  c.width = LATO_SPRITE * 2;
  c.height = LATO_SPRITE * 4;
  const ctx = c.getContext("2d")!;
  MODELLO_PERSONAGGIO.forEach(([fermo, passo], r) => {
    riquadro(fermo, tav).disegnaSu(ctx, 0, r * LATO_SPRITE);
    riquadro(passo, tav).disegnaSu(ctx, LATO_SPRITE, r * LATO_SPRITE);
  });
  // Destra = sinistra allo specchio: il modello resta uno solo.
  const [fermoS, passoS] = MODELLO_PERSONAGGIO[2];
  riquadro(fermoS, tav).specchiata().disegnaSu(ctx, 0, 3 * LATO_SPRITE);
  riquadro(passoS, tav).specchiata().disegnaSu(ctx, LATO_SPRITE, 3 * LATO_SPRITE);
  FOGLI.set(sid, c);
  return c;
}

/**
 * Disegna un personaggio (file in asset/ se c'è, altrimenti il ripiego). `passo` 0 = fermo,
 * 1 = a metà passo. `specchio` gira il riquadro in orizzontale: chi cammina in su o in giù lo usa
 * a passi alterni per cambiare gamba; non vale per le figure ferme, che restano come sono.
 */
export function disegnaPersonaggio(
  ctx: CanvasRenderingContext2D,
  id: string,
  direzione: Direzione,
  passo: 0 | 1,
  x: number,
  y: number,
  lato: number,
  specchio = false,
): void {
  const sid = spriteDi(id);
  const riga = Math.max(0, RIGHE.indexOf(direzione));
  const img = immagine(`personaggi/${sid}`);
  if (img && img.naturalWidth * 2 !== img.naturalHeight) {
    // Figura ferma: entra nel riquadro senza deformarsi, coi piedi in basso.
    const s = Math.min(lato / img.naturalWidth, lato / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    ctx.drawImage(img, x + (lato - w) / 2, y + lato - h, w, h);
    return;
  }
  const sorgente: CanvasImageSource = img ?? foglioPersonaggio(sid);
  const f = img ? img.naturalWidth / 2 : LATO_SPRITE;
  if (!specchio) {
    ctx.drawImage(sorgente, passo * f, riga * f, f, f, x, y, lato, lato);
    return;
  }
  ctx.save();
  ctx.translate(x + lato, y);
  ctx.scale(-1, 1);
  ctx.drawImage(sorgente, passo * f, riga * f, f, f, 0, 0, lato, lato);
  ctx.restore();
}
