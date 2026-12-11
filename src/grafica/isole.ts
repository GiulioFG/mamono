import type { Tipo } from "../motore/tipi.ts";

/**
 * Le isole di una regione a pixel, dal file di design «Mamono Isole» (11/12/2026): il mare di notte
 * su una tela 320×180 ingrandita quattro volte, un'isola per palestra col colore e l'edificio del
 * suo tipo, quella del campione in alto con le rotte tratteggiate che ci arrivano, la freccia rosa
 * che ondeggia sull'isola scelta. Qui c'è solo il disegno: dove stanno le isole lo dice
 * `schermi/isole-calcoli.ts`, che conosce le regioni.
 *
 * Il file disegna due isole: la Serra (erba) e la Torre dei Venti (tuono), più il campione. Le
 * altre (Fucina, Cava, Porto, Biblioteca e il Faro) sono inventate con la stessa tavolozza; quelle
 * del file sono copiate numero per numero, ordine dei tiri del dado compreso.
 *
 * Due strati come nella home: il mare fermo (`disegnaMare`, su una tela fuori schermo, fatto una
 * volta per misura) e il fotogramma (`disegnaFotogramma`), che ci incolla sopra onde, rotte e isole.
 * La tela può essere più grande del palco (`Tela`): sugli schermi più larghi o più alti del 16:9 il
 * mare continua oltre il palco invece di lasciare bande vuote. A 1280×720 coincide col file.
 */

/** Il lato del pixel della tela, in pixel del palco: 320×180 → 1280×720. */
export const PIXEL = 4;

/** L'istante del fotogramma fermo, per chi chiede meno movimento. */
export const ISTANTE_FERMO = 1.2;

/** Quello che serve di un contesto 2D: rettangoli pieni e un'immagine incollata. */
export interface Pennello {
  fillStyle: string | CanvasGradient | CanvasPattern;
  fillRect(x: number, y: number, w: number, h: number): void;
  drawImage(img: CanvasImageSource, x: number, y: number): void;
}

/** Che isola è: il tipo della palestra, il campione, o il Faro di Nico. */
export type Decoro = Tipo | "campione" | "faro";

/** Un'isola, in pixel della tela del palco (320 di larghezza in orizzontale). */
export interface Isola {
  x: number;
  y: number;
  rx: number;
  ry: number;
  decoro: Decoro;
  /** Il campione che non si può ancora sfidare: l'erba si spegne verso il viola. */
  chiusa?: boolean;
}

/** Una rotta tratteggiata fra due isole (indici in `isole`): `n` trattini, la pancia `dx`/`dy`. */
export interface Rotta {
  da: number;
  a: number;
  n: number;
  dx: number;
  dy: number;
}

export interface Mappa {
  isole: Isola[];
  rotte: Rotta[];
}

/** La tela vera: `larghezza`×`altezza` pixel, col palco che comincia a (`ox`, `oy`). */
export interface Tela {
  larghezza: number;
  altezza: number;
  ox: number;
  oy: number;
}

/**
 * Il colore del prato di ogni isola, e quello della macchia chiara. Serra, Torre e campione sono
 * quelli del file; gli altri stanno vicini al colore del tipo nel gioco, smorzati come quelli.
 */
export const PRATI: Record<Decoro, { erba: string; chiara: string }> = {
  germoglio: { erba: "#5a9a5a", chiara: "#7ec07a" },
  tuono: { erba: "#4aa8a4", chiara: "#7ad4c8" },
  brace: { erba: "#b0584e", chiara: "#e0886a" },
  pietra: { erba: "#a88a62", chiara: "#d0b48a" },
  marea: { erba: "#3e6ea8", chiara: "#6a9ad8" },
  ombra: { erba: "#6a4e9a", chiara: "#9a7ac8" },
  campione: { erba: "#c8a04a", chiara: "#e8c870" },
  faro: { erba: "#c8a04a", chiara: "#e8c870" },
};

/**
 * Quanto sta sopra la sponda la freccia: nel file 30 per la torre, alta, e 16 per il resto. Il
 * Faro ha la torre più alta di tutte.
 */
const SOPRA: Partial<Record<Decoro, number>> = { tuono: 30, faro: 26 };

const SCURO = "#2a1840";

/** Il dado del file (Park-Miller, seme 41): le onde e le scintille escono sempre uguali. */
function dado(seme: number): () => number {
  let s = seme;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canali(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

function mescola(a: string, b: string, f: number): string {
  const A = canali(a);
  const B = canali(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(",")})`;
}

/** Un'ellisse piena a righe di un pixel, come nel file. */
function ellisse(c: Pennello, cx: number, cy: number, rx: number, ry: number): void {
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) * (dy / ry))));
    c.fillRect(Math.round(cx) - w, Math.round(cy) + dy, 2 * w + 1, 1);
  }
}

// ── Il mare fermo ────────────────────────────────────────────────────────────────────────────

const STOP = ["#2e1a58", "#251650", "#1c1242", "#140d34", "#0e0a24"];
const GRADINI = 12;
const TINTE = Array.from({ length: GRADINI + 1 }, (_, i) => {
  const f = (i / GRADINI) * 4;
  const k = Math.min(3, Math.floor(f));
  return mescola(STOP[k], STOP[k + 1], f - k);
});

/**
 * Il mare: un bagliore viola attorno a (metà del palco, 40) che si spegne verso il bordo, a
 * gradini col retino del file. Il retino guarda la parità di x e y sulla tela, quindi `ox` e `oy`
 * devono essere pari perché sul palco cada come nel file (`telaPer` li fa pari). Le righe uguali
 * di fila diventano un rettangolo solo: lo stesso disegno con meno chiamate.
 */
export function disegnaMare(c: Pennello, tela: Tela, larghezzaPalco: number): void {
  const cx = tela.ox + larghezzaPalco / 2;
  const cy = tela.oy + 40;
  for (let y = 0; y < tela.altezza; y++) {
    let colore = "";
    let da = 0;
    for (let x = 0; x <= tela.larghezza; x++) {
      let tinta = "";
      if (x < tela.larghezza) {
        const f = Math.min(1, Math.hypot((x - cx) / 150, (y - cy) / 110)) * GRADINI;
        const b = Math.floor(f);
        const fr = f - b;
        const usa = fr > 0.66 ? ((x + y) % 2 ? b + 1 : b) : fr > 0.33 ? (x % 2 === 0 && y % 2 === 0 ? b + 1 : b) : b;
        tinta = TINTE[Math.min(GRADINI, usa)];
      }
      if (tinta === colore) continue;
      if (colore) {
        c.fillStyle = colore;
        c.fillRect(da, y, x - da, 1);
      }
      colore = tinta;
      da = x;
    }
  }
}

// ── Le cose che si muovono ───────────────────────────────────────────────────────────────────

interface Onda {
  x: number;
  y: number;
  l: number;
  ph: number;
  sp: number;
  c: string;
}

interface Punto {
  x: number;
  y: number;
  ph: number;
}

export interface Scena {
  onde: Onda[];
  vento: Punto[];
  petali: Punto[];
  scintille: Punto[];
  pagine: Punto[];
  nebbia: Punto[];
}

/**
 * Onde, vento e petali sono i tiri del file, nello stesso ordine; scintille (Fucina), pagine
 * (Biblioteca) e nebbia (Porto) vengono dopo, dallo stesso dado, così non spostano quelli.
 */
export function nuovaScena(): Scena {
  const r = dado(41);
  const onde = Array.from({ length: 150 }, () => ({
    x: r() * 320,
    y: Math.floor(r() * 180),
    l: 2 + Math.floor(r() * 6),
    ph: r() * 6,
    sp: 0.6 + r() * 1.6,
    c: r() < 0.25 ? "#ff9ab0" : r() < 0.5 ? "#6a5ac0" : "#3e2e78",
  }));
  const punti = (n: number, lx: number, ly: number) => Array.from({ length: n }, () => ({ x: r() * lx, y: r() * ly, ph: r() * 6 }));
  const vento = punti(10, 120, 50);
  const petali = punti(10, 90, 50);
  return { onde, vento, petali, scintille: punti(10, 12, 26), pagine: punti(9, 84, 44), nebbia: punti(6, 120, 34) };
}

/**
 * Le onde coprono la tela a mattonelle di 320×180 a partire dal palco: dentro il palco sono quelle
 * del file, fuori si ripetono con la stessa densità.
 */
function disegnaOnde(c: Pennello, scena: Scena, tela: Tela, t: number): void {
  const x0 = tela.ox - Math.ceil(tela.ox / 320) * 320;
  const y0 = tela.oy - Math.ceil(tela.oy / 180) * 180;
  for (const w of scena.onde) {
    if (Math.sin(t * w.sp + w.ph) <= 0.2) continue;
    c.fillStyle = w.c;
    const x = Math.round((w.x + t * 2) % 320);
    for (let ty = y0; ty < tela.altezza; ty += 180) for (let tx = x0; tx < tela.larghezza; tx += 320) c.fillRect(x + tx, w.y + ty, w.l, 1);
  }
}

function disegnaRotta(c: Pennello, a: Isola, b: Isola, r: Rotta, t: number): void {
  for (let i = 1; i < r.n; i++) {
    if ((i + Math.floor(t * 3)) % 3 !== 0) continue;
    const f = i / r.n;
    const s = Math.sin(Math.PI * f);
    const x = a.x + (b.x - a.x) * f + s * r.dx;
    const y = a.y + (b.y - a.y) * f + s * r.dy;
    c.fillStyle = "#c4b4e0";
    c.fillRect(Math.round(x), Math.round(y), 2, 1);
  }
}

// ── Le isole ─────────────────────────────────────────────────────────────────────────────────

type Albero = (tx: number, ty: number, r: number, col: string, hi: string) => void;

function alberello(c: Pennello): Albero {
  return (tx, ty, r, col, hi) => {
    c.fillStyle = SCURO;
    ellisse(c, tx, ty + 2, r, r - 1);
    c.fillStyle = col;
    ellisse(c, tx, ty, r, r - 1);
    c.fillStyle = hi;
    c.fillRect(tx - 1, ty - r + 2, 2, 1);
  };
}

/** La Serra del file: ciliegi e alberi verdi, la serra di vetro coi vasi, i petali nel vento. */
function serra(c: Pennello, x: number, y: number, t: number, scena: Scena): void {
  const tree = alberello(c);
  tree(x - 26, y - 2, 5, "#f5a3c0", "#ffd6e4");
  tree(x - 18, y + 9, 4, "#3e7a4a", "#7ec07a");
  tree(x + 26, y + 4, 5, "#f5a3c0", "#ffd6e4");
  tree(x + 20, y - 10, 4, "#3e7a4a", "#7ec07a");
  c.fillStyle = SCURO;
  c.fillRect(x - 11, y - 6, 22, 14);
  c.fillStyle = "#9ee0e8";
  c.fillRect(x - 10, y - 5, 20, 12);
  c.fillStyle = "#d8f6f8";
  c.fillRect(x - 10, y - 5, 20, 3);
  c.fillStyle = SCURO;
  for (let k = -5; k <= 5; k += 5) c.fillRect(x + k, y - 5, 1, 12);
  c.fillRect(x - 10, y + 1, 20, 1);
  c.fillStyle = "#ff9eb0";
  c.fillRect(x - 7, y + 3, 2, 2);
  c.fillRect(x + 2, y + 3, 2, 2);
  c.fillStyle = "#7ec07a";
  c.fillRect(x - 3, y + 3, 2, 2);
  c.fillRect(x + 6, y + 3, 2, 2);
  for (const p of scena.petali) {
    const px = Math.round(x - 45 + ((p.x + t * 6) % 90));
    const py = Math.round(y - 25 + ((p.y + t * 4) % 50));
    c.fillStyle = "#ffc0d4";
    c.fillRect(px, py, Math.sin(t * 3 + p.ph) > 0 ? 2 : 1, 1);
  }
}

/** La Torre dei Venti del file: la torre, il mulino che gira, le folate. */
function torre(c: Pennello, x: number, y: number, t: number, scena: Scena): void {
  c.fillStyle = SCURO;
  ellisse(c, x, y + 4, 9, 4);
  c.fillStyle = SCURO;
  c.fillRect(x - 6, y - 26, 12, 30);
  c.fillStyle = "#c8c0e0";
  c.fillRect(x - 5, y - 25, 10, 29);
  c.fillStyle = "#9a8ec0";
  c.fillRect(x + 1, y - 25, 4, 29);
  c.fillStyle = SCURO;
  c.fillRect(x - 1, y - 6, 3, 5);
  c.fillRect(x - 2, y - 18, 2, 3);
  c.fillStyle = "#5a3466";
  c.fillRect(x - 7, y - 30, 14, 5);
  c.fillStyle = "#ff8fa0";
  c.fillRect(x - 7, y - 30, 14, 1);
  const hx = x;
  const hy = y - 28;
  for (let k = 0; k < 4; k++) {
    const a = t * 2.2 + (k * Math.PI) / 2;
    for (let d = 2; d <= 10; d++) {
      c.fillStyle = d > 7 ? "#fff0f5" : "#e6dcf6";
      c.fillRect(Math.round(hx + Math.cos(a) * d), Math.round(hy + Math.sin(a) * d * 0.8), 2, 2);
    }
  }
  c.fillStyle = SCURO;
  c.fillRect(hx - 1, hy - 1, 3, 3);
  for (const w of scena.vento) {
    const wx = Math.round(x - 60 + ((w.x + t * 30) % 120));
    const wy = Math.round(y - 30 + w.y + Math.sin(t * 2 + w.ph) * 2);
    c.fillStyle = "rgba(230,240,255,0.7)";
    c.fillRect(wx, wy, 6, 1);
    c.fillRect(wx + 6, wy - 1, 2, 1);
  }
}

/**
 * Il campione del file: la casa col portale rosso, l'anello di luci che gira e il lucchetto rosa
 * che ondeggia sopra. Nel file il campione è sempre chiuso; qui il lucchetto sparisce quando si
 * può sfidare.
 */
function campione(c: Pennello, I: Isola, x: number, y: number, t: number): void {
  const red = "#9a3a4a";
  c.fillStyle = SCURO;
  c.fillRect(x - 9, y - 10, 18, 12);
  c.fillStyle = "#7a5a6a";
  c.fillRect(x - 8, y - 9, 16, 10);
  c.fillStyle = red;
  c.fillRect(x - 12, y - 13, 24, 3);
  c.fillRect(x - 13, y - 12, 1, 1);
  c.fillRect(x + 12, y - 12, 1, 1);
  c.fillStyle = SCURO;
  c.fillRect(x - 2, y - 5, 4, 6);
  c.fillStyle = red;
  c.fillRect(x - 6, y + 5, 1, 6);
  c.fillRect(x + 5, y + 5, 1, 6);
  c.fillRect(x - 8, y + 4, 16, 1);
  anello(c, I, x, y, t);
  if (!I.chiusa) return;
  const ly = Math.round(y - 26 + Math.sin(t * 2) * 1.5);
  c.fillStyle = SCURO;
  c.fillRect(x - 5, ly - 1, 10, 9);
  c.fillStyle = "#f4a3c0";
  c.fillRect(x - 3, ly - 5, 6, 1);
  c.fillRect(x - 3, ly - 5, 1, 5);
  c.fillRect(x + 2, ly - 5, 1, 5);
  c.fillStyle = "#ff8fb0";
  c.fillRect(x - 4, ly, 8, 7);
  c.fillStyle = "#ffd6e4";
  c.fillRect(x - 4, ly, 8, 1);
  c.fillStyle = SCURO;
  c.fillRect(x - 1, ly + 2, 2, 3);
}

/** L'anello di luci rosa attorno al campione (e a Nico), che gira piano all'indietro. */
function anello(c: Pennello, I: Isola, x: number, y: number, t: number): void {
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * Math.PI * 2 - t * 0.6;
    if (k % 3 === 0) continue;
    c.fillStyle = Math.sin(t * 3 + k) > 0 ? "#f4a3c0" : "#c86a9a";
    c.fillRect(Math.round(x + Math.cos(a) * (I.rx + 2)), Math.round(y - 1 + Math.sin(a) * (I.ry + 1)), 1, 1);
  }
}

/** La Fucina (brace): la bottega col tetto rosso, la bocca del forno che pulsa, le scintille dal camino. */
function fucina(c: Pennello, x: number, y: number, t: number, scena: Scena): void {
  const tree = alberello(c);
  tree(x - 25, y - 1, 5, "#e0705a", "#ffc0a0");
  tree(x + 26, y + 5, 4, "#e0705a", "#ffc0a0");
  tree(x - 17, y + 10, 3, "#7a5a6a", "#c4b4e0");
  c.fillStyle = SCURO;
  ellisse(c, x, y + 4, 13, 4);
  c.fillRect(x - 11, y - 9, 22, 14);
  c.fillRect(x + 3, y - 21, 6, 12);
  c.fillStyle = "#7a5a6a";
  c.fillRect(x - 10, y - 8, 20, 12);
  c.fillRect(x + 4, y - 20, 4, 11);
  c.fillStyle = "#5a3466";
  c.fillRect(x + 4, y - 8, 6, 12);
  c.fillStyle = "#9a3a4a";
  c.fillRect(x - 12, y - 11, 24, 3);
  c.fillStyle = "#ff8fa0";
  c.fillRect(x - 12, y - 11, 24, 1);
  c.fillStyle = SCURO;
  c.fillRect(x - 7, y - 4, 8, 7);
  c.fillStyle = Math.sin(t * 9) > 0 ? "#ffb070" : "#ff8a5a";
  c.fillRect(x - 6, y - 3, 6, 6);
  c.fillStyle = "#ffd08a";
  c.fillRect(x - 6, y - 3, 6, 1);
  // L'incudine accanto alla porta.
  c.fillStyle = SCURO;
  c.fillRect(x + 13, y + 1, 8, 2);
  c.fillRect(x + 15, y + 3, 4, 3);
  for (const p of scena.scintille) {
    if (Math.sin(t * 3 + p.ph) < -0.3) continue;
    const sx = Math.round(x + 6 + (p.x - 6) * 0.4 + Math.sin(t * 2 + p.ph) * 2);
    const sy = Math.round(y - 22 - ((p.y + t * 8) % 26));
    c.fillStyle = p.ph > 3 ? "#ffb070" : "#ff8fa0";
    c.fillRect(sx, sy, 1, 1);
  }
}

/** La Cava (pietra): i gradoni di roccia, i blocchi tagliati, il carrello, un luccichio nella pietra. */
function cava(c: Pennello, x: number, y: number, t: number): void {
  const blocco = (bx: number, by: number, w: number, h: number) => {
    c.fillStyle = SCURO;
    c.fillRect(bx - 1, by - 1, w + 2, h + 2);
    c.fillStyle = "#9a8ec0";
    c.fillRect(bx, by, w, h);
    c.fillStyle = "#c8c0e0";
    c.fillRect(bx, by, w, 2);
    c.fillStyle = "#6a5a9a";
    c.fillRect(bx + w - 3, by + 2, 3, h - 2);
  };
  blocco(x - 18, y - 14, 15, 16);
  blocco(x - 5, y - 7, 12, 10);
  blocco(x - 26, y - 2, 9, 7);
  // I conci già tagliati, a pila, color sabbia.
  for (const [bx, by] of [
    [x + 12, y - 2],
    [x + 18, y - 2],
    [x + 15, y - 6],
  ] as const) {
    c.fillStyle = SCURO;
    c.fillRect(bx - 1, by - 1, 7, 5);
    c.fillStyle = "#e8b48a";
    c.fillRect(bx, by, 5, 3);
  }
  c.fillStyle = SCURO;
  c.fillRect(x + 9, y + 6, 12, 5);
  c.fillStyle = "#7a5a6a";
  c.fillRect(x + 10, y + 6, 10, 3);
  c.fillStyle = SCURO;
  c.fillRect(x + 11, y + 10, 2, 2);
  c.fillRect(x + 17, y + 10, 2, 2);
  const luci: Array<[number, number]> = [
    [x - 12, y - 9],
    [x - 1, y - 3],
    [x - 23, y + 1],
  ];
  luci.forEach(([lx, ly], k) => {
    if (Math.sin(t * 2.5 + k * 2.1) <= 0.6) return;
    c.fillStyle = "#ffe4ee";
    c.fillRect(lx, ly, 2, 1);
    c.fillRect(lx + 1, ly - 1, 1, 3);
  });
}

/** Il Porto (marea): il magazzino, il pontile, la barca che dondola, un lampione, la nebbia. */
function porto(c: Pennello, x: number, y: number, t: number, scena: Scena): void {
  c.fillStyle = SCURO;
  c.fillRect(x - 17, y - 11, 20, 15);
  c.fillStyle = "#c8c0e0";
  c.fillRect(x - 16, y - 8, 18, 11);
  c.fillStyle = "#9a8ec0";
  c.fillRect(x - 4, y - 8, 6, 11);
  c.fillStyle = "#5a3466";
  c.fillRect(x - 18, y - 12, 22, 4);
  c.fillStyle = "#ff8fa0";
  c.fillRect(x - 18, y - 12, 22, 1);
  c.fillStyle = SCURO;
  c.fillRect(x - 10, y - 3, 5, 6);
  // Il pontile: assi chiare con le fughe scure, sui pali.
  c.fillStyle = SCURO;
  c.fillRect(x + 12, y + 4, 34, 4);
  c.fillStyle = "#c8946a";
  c.fillRect(x + 12, y + 4, 34, 3);
  c.fillStyle = SCURO;
  for (let k = 15; k < 46; k += 4) c.fillRect(x + k, y + 4, 1, 3);
  for (const k of [16, 28, 40]) c.fillRect(x + k, y + 8, 1, 3);
  const b = Math.round(Math.sin(t * 2) * 1);
  c.fillStyle = SCURO;
  c.fillRect(x + 31, y + 10 + b, 14, 4);
  c.fillStyle = "#9a3a4a";
  c.fillRect(x + 32, y + 10 + b, 12, 3);
  c.fillStyle = SCURO;
  c.fillRect(x + 37, y - 2 + b, 1, 12);
  c.fillStyle = "#e6dcf6";
  for (let k = 0; k < 9; k++) c.fillRect(x + 38, y - 1 + b + k, Math.ceil((k + 1) * 0.6), 1);
  c.fillStyle = SCURO;
  c.fillRect(x + 7, y - 14, 1, 16);
  c.fillRect(x + 6, y - 16, 3, 3);
  c.fillStyle = Math.sin(t * 1.5) > -0.5 ? "#ffe4ee" : "#ffd6e4";
  c.fillRect(x + 7, y - 15, 1, 1);
  for (const n of scena.nebbia) {
    const nx = Math.round(x - 60 + ((n.x + t * 5) % 120));
    const ny = Math.round(y - 20 + n.y + Math.sin(t + n.ph) * 1.5);
    c.fillStyle = "rgba(214,204,246,0.32)";
    c.fillRect(nx, ny, 12, 1);
    c.fillRect(nx + 3, ny - 1, 6, 1);
  }
}

/** La Biblioteca (ombra): il palazzo senza finestre con la cupola, la porta accesa, le pagine in volo. */
function biblioteca(c: Pennello, x: number, y: number, t: number, scena: Scena): void {
  const tree = alberello(c);
  tree(x - 24, y + 3, 4, "#3e2e78", "#9a7ac8");
  tree(x + 24, y - 2, 5, "#3e2e78", "#9a7ac8");
  c.fillStyle = SCURO;
  ellisse(c, x, y + 4, 12, 4);
  c.fillRect(x - 11, y - 17, 22, 21);
  c.fillStyle = "#5a4a8a";
  c.fillRect(x - 10, y - 16, 20, 20);
  c.fillStyle = "#3e2e78";
  c.fillRect(x + 4, y - 16, 6, 20);
  c.fillStyle = "#9a8ec0";
  c.fillRect(x - 11, y - 17, 22, 2);
  c.fillStyle = SCURO;
  ellisse(c, x, y - 18, 8, 5);
  c.fillStyle = "#c4b4e0";
  ellisse(c, x, y - 18, 7, 4);
  c.fillStyle = "#e6dcf6";
  c.fillRect(x - 4, y - 21, 3, 1);
  c.fillStyle = SCURO;
  c.fillRect(x, y - 26, 1, 5);
  c.fillStyle = "#f4a3c0";
  c.fillRect(x, y - 27, 1, 1);
  c.fillStyle = SCURO;
  c.fillRect(x - 3, y - 5, 6, 9);
  c.fillStyle = Math.sin(t * 1.2) > 0 ? "#ffd6e4" : "#f4a3c0";
  c.fillRect(x - 2, y - 3, 4, 7);
  for (const k of [-7, 6]) {
    c.fillStyle = SCURO;
    c.fillRect(x + k, y - 1, 1, 5);
    c.fillStyle = "#ffe4ee";
    c.fillRect(x + k, y - 2, 1, 1);
  }
  for (const p of scena.pagine) {
    const px = Math.round(x - 42 + ((p.x + t * 3) % 84));
    const py = Math.round(y - 34 + ((p.y + 44 - ((t * 2) % 44)) % 44));
    c.fillStyle = p.ph > 3 ? "#e6dcf6" : "#c4b4e0";
    c.fillRect(px, py, Math.sin(t * 2 + p.ph) > 0 ? 2 : 1, 1);
  }
}

/** Il Faro (Nico): la torre a righe rosa, la lanterna accesa, il fascio di luce che gira, gli scogli. */
function faro(c: Pennello, I: Isola, x: number, y: number, t: number): void {
  for (const [sx, sy, r] of [
    [x - 30, y + 6, 4],
    [x + 31, y - 2, 3],
    [x + 24, y + 12, 3],
  ] as const) {
    c.fillStyle = SCURO;
    ellisse(c, sx, sy + 1, r, r - 1);
    c.fillStyle = "#9a8ec0";
    ellisse(c, sx, sy, r, r - 1);
    c.fillStyle = "#c8c0e0";
    c.fillRect(sx - 1, sy - r + 2, 2, 1);
  }
  anello(c, I, x, y, t);
  // Il fascio: due raggi opposti, schiacciati come visti dall'alto, che sfumano allontanandosi.
  const lx = x;
  const ly = y - 35;
  for (const giro of [0, Math.PI]) {
    const a = t * 1.1 + giro;
    for (let d = 5; d <= 62; d++) {
      const v = 0.55 * (1 - d / 62);
      c.fillStyle = `rgba(255,236,244,${v.toFixed(2)})`;
      c.fillRect(Math.round(lx + Math.cos(a) * d), Math.round(ly + Math.sin(a) * d * 0.3), 2, 1);
    }
  }
  c.fillStyle = SCURO;
  ellisse(c, x, y + 4, 10, 4);
  c.fillRect(x - 6, y - 31, 12, 35);
  c.fillStyle = "#e6dcf6";
  c.fillRect(x - 5, y - 30, 10, 34);
  c.fillStyle = "#c4b4e0";
  c.fillRect(x + 1, y - 30, 4, 34);
  c.fillStyle = "#f4a3c0";
  c.fillRect(x - 5, y - 23, 10, 4);
  c.fillRect(x - 5, y - 11, 10, 4);
  c.fillStyle = "#c86a9a";
  c.fillRect(x + 1, y - 23, 4, 4);
  c.fillRect(x + 1, y - 11, 4, 4);
  c.fillStyle = SCURO;
  c.fillRect(x - 1, y - 3, 3, 7);
  c.fillStyle = "#5a3466";
  c.fillRect(x - 8, y - 33, 16, 3);
  c.fillStyle = SCURO;
  c.fillRect(x - 5, y - 39, 10, 6);
  c.fillStyle = Math.sin(t * 3) > 0 ? "#fff0f5" : "#ffd6e4";
  c.fillRect(x - 4, y - 38, 8, 4);
  c.fillStyle = "#9a3a4a";
  c.fillRect(x - 6, y - 42, 12, 3);
  c.fillStyle = SCURO;
  c.fillRect(x, y - 45, 1, 3);
}

/** Un'isola intera: sponda, schiuma, terra a strati, prato, poi quello che ci sta sopra. */
function disegnaIsola(c: Pennello, I: Isola, x: number, y: number, t: number, scena: Scena): void {
  const { rx, ry } = I;
  const prato = PRATI[I.decoro];
  c.fillStyle = "#4a3a7a";
  ellisse(c, x, y + 2, rx + 5, ry + 4);
  c.fillStyle = "#e6dcf6";
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2 + t * 0.15;
    if (Math.sin(t * 2 + k * 1.7) > 0.2) c.fillRect(Math.round(x + Math.cos(a) * (rx + 5)), Math.round(y + 2 + Math.sin(a) * (ry + 4)), 2, 1);
  }
  c.fillStyle = SCURO;
  ellisse(c, x, y + 5, rx, ry);
  c.fillStyle = "#5a3466";
  ellisse(c, x, y + 3, rx, ry);
  c.fillStyle = "#e8b48a";
  ellisse(c, x, y, rx, ry);
  c.fillStyle = I.chiusa ? mescola(prato.erba, "#2e1a58", 0.35) : prato.erba;
  ellisse(c, x, y - 1, rx - 3, ry - 3);
  c.fillStyle = I.chiusa ? mescola(prato.chiara, "#2e1a58", 0.35) : prato.chiara;
  ellisse(c, x - rx * 0.25, y - ry * 0.35, rx * 0.45, ry * 0.35);
  switch (I.decoro) {
    case "germoglio":
      return serra(c, x, y, t, scena);
    case "tuono":
      return torre(c, x, y, t, scena);
    case "campione":
      return campione(c, I, x, y, t);
    case "brace":
      return fucina(c, x, y, t, scena);
    case "pietra":
      return cava(c, x, y, t);
    case "marea":
      return porto(c, x, y, t, scena);
    case "ombra":
      return biblioteca(c, x, y, t, scena);
    case "faro":
      return faro(c, I, x, y, t);
  }
}

/** La freccia rosa che ondeggia sopra l'isola scelta. */
function freccia(c: Pennello, I: Isola, x: number, y: number, t: number): void {
  const py = Math.round(y - I.ry - (SOPRA[I.decoro] ?? 16) + Math.sin(t * 4) * 2);
  c.fillStyle = SCURO;
  for (let k = 0; k < 5; k++) c.fillRect(x - 4 + k, py + k + 1, 9 - 2 * k, 1);
  c.fillStyle = "#f4a3c0";
  for (let k = 0; k < 4; k++) c.fillRect(x - 3 + k, py + k, 7 - 2 * k, 1);
  c.fillStyle = "#ffe4ee";
  c.fillRect(x - 3, py, 2, 1);
}

/**
 * Un fotogramma: il mare fermo (`fondo`, grande quanto `tela`), le onde, le rotte, le isole, e la
 * freccia sull'isola `scelta` (indice in `mappa.isole`; -1 per nessuna, quando il cursore è sulle
 * voci in alto). Le isole sono in coordinate del palco: qui si spostano di `ox`/`oy`.
 */
export function disegnaFotogramma(c: Pennello, fondo: CanvasImageSource, scena: Scena, mappa: Mappa, tela: Tela, t: number, scelta: number): void {
  c.drawImage(fondo, 0, 0);
  disegnaOnde(c, scena, tela, t);
  const sulla = mappa.isole.map((I) => ({ ...I, x: I.x + tela.ox, y: I.y + tela.oy }));
  for (const r of mappa.rotte) disegnaRotta(c, sulla[r.da], sulla[r.a], r, t);
  sulla.forEach((I) => disegnaIsola(c, I, I.x, I.y, t, scena));
  if (sulla[scelta]) freccia(c, sulla[scelta], sulla[scelta].x, sulla[scelta].y, t);
}
