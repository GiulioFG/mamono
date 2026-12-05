import { Griglia, INCHIOSTRO, caso, chiaro, scuro } from "./sprite.ts";

/**
 * La mappa dell'Arcipelago: lo sfondo (mare, isole, sentieri e ponti) e i simboli dei luoghi,
 * tutto pixel art fatto dal codice. `asset/mondo/mappa.*` sostituisce lo sfondo,
 * `asset/mondo/<luogo>.*` il simbolo di un luogo: la scelta la fa la schermata del mondo.
 *
 * L'arcipelago è inventato: un'isola grande al centro con l'Osservatorio, la Fucina su un'isola
 * vulcanica a ovest, la Serra a sud-ovest, il Bosco della Biblioteca a nord-ovest, le Alture di
 * Cava e Torre a est, il Porto sulla punta sud-est e il Faro su uno scoglio a nord, raggiunto da
 * un ponte lungo. Le isole sono somme di ellissi con la costa increspata da un rumore fisso, così
 * il disegno è lo stesso a ogni avvio e chi ridisegna la mappa sa dove cadono i luoghi.
 */
export const MAPPA_LARGHEZZA = 320;
export const MAPPA_ALTEZZA = 240;

/** Dove sta ogni luogo sulla mappa (coordinate nella mappa 320×240): il centro del simbolo. */
export const POSIZIONI: Record<string, { x: number; y: number }> = {
  osservatorio: { x: 160, y: 136 },
  fucina: { x: 52, y: 148 },
  serra: { x: 80, y: 206 },
  cava: { x: 268, y: 152 },
  torre: { x: 256, y: 78 },
  porto: { x: 214, y: 200 },
  biblioteca: { x: 68, y: 66 },
  faro: { x: 160, y: 30 },
};

/** Una strada fra due luoghi: i punti intermedi, in ordine da `da` verso `a`. */
export interface Strada {
  da: string;
  a: string;
  punti: Array<[number, number]>;
}

export const STRADE: Strada[] = [
  { da: "osservatorio", a: "fucina", punti: [[122, 140], [86, 148]] },
  { da: "osservatorio", a: "serra", punti: [[140, 170], [104, 196]] },
  { da: "osservatorio", a: "porto", punti: [[182, 166], [204, 184]] },
  { da: "osservatorio", a: "cava", punti: [[200, 138], [238, 150]] },
  { da: "cava", a: "torre", punti: [[270, 122], [262, 100]] },
  { da: "fucina", a: "biblioteca", punti: [[48, 118], [60, 94]] },
  { da: "osservatorio", a: "faro", punti: [[160, 104], [160, 48]] },
];

/** I luoghi collegati a `id` da una strada. */
export function vicini(id: string): string[] {
  return STRADE.flatMap((s) => (s.da === id ? [s.a] : s.a === id ? [s.da] : []));
}

/** I punti (in pixel della mappa) per andare da `da` ad `a` lungo le strade; null se non c'è via. */
export function cammino(da: string, a: string): Array<{ x: number; y: number }> | null {
  if (da === a) return [{ ...POSIZIONI[da] }];
  const prima = new Map<string, string>([[da, da]]);
  const coda = [da];
  while (coda.length) {
    const qui = coda.shift()!;
    if (qui === a) break;
    for (const v of vicini(qui)) {
      if (prima.has(v)) continue;
      prima.set(v, qui);
      coda.push(v);
    }
  }
  if (!prima.has(a)) return null;
  const tappe = [a];
  while (tappe[0] !== da) tappe.unshift(prima.get(tappe[0])!);
  const punti: Array<{ x: number; y: number }> = [{ ...POSIZIONI[da] }];
  for (let i = 1; i < tappe.length; i++) {
    const s = STRADE.find((x) => (x.da === tappe[i - 1] && x.a === tappe[i]) || (x.a === tappe[i - 1] && x.da === tappe[i]))!;
    const mezzo = s.da === tappe[i - 1] ? s.punti : [...s.punti].reverse();
    for (const [x, y] of mezzo) punti.push({ x, y });
    punti.push({ ...POSIZIONI[tappe[i]] });
  }
  return punti;
}

/** Una direzione accetta un luogo solo se lo scarto di lato non supera questo multiplo dell'avanzamento. */
const APERTURA = 2.2;

/**
 * Il luogo più vicino nella direzione `d`: conta l'avanzamento più il doppio dello scarto di lato,
 * così «destra» preferisce ciò che sta davvero a destra a ciò che è vicino ma in diagonale.
 */
export function luogoVerso(da: string, d: "su" | "giu" | "sinistra" | "destra"): string | null {
  const o = POSIZIONI[da];
  let meglio: string | null = null;
  let punti = Infinity;
  for (const id of Object.keys(POSIZIONI)) {
    if (id === da) continue;
    const p = POSIZIONI[id];
    const dx = p.x - o.x;
    const dy = p.y - o.y;
    const avanti = d === "destra" ? dx : d === "sinistra" ? -dx : d === "giu" ? dy : -dy;
    const lato = Math.abs(d === "destra" || d === "sinistra" ? dy : dx);
    if (avanti <= 4 || lato > APERTURA * avanti) continue;
    const v = avanti + 2 * lato;
    if (v < punti) {
      punti = v;
      meglio = id;
    }
  }
  return meglio;
}

// ── Le isole ───────────────────────────────────────────────────────────────────────────────

type Bioma = "grande" | "brace" | "verde" | "bosco" | "alture" | "scoglio" | "isolotto";

interface Isola {
  bioma: Bioma;
  /** cx, cy, rx, ry */
  ellissi: Array<[number, number, number, number]>;
}

const ISOLE: Isola[] = [
  { bioma: "grande", ellissi: [[160, 140, 50, 36], [146, 166, 28, 18], [196, 180, 24, 16], [210, 196, 22, 16], [160, 108, 12, 10]] },
  { bioma: "brace", ellissi: [[50, 148, 30, 24], [38, 130, 16, 14], [64, 166, 14, 10]] },
  { bioma: "verde", ellissi: [[80, 210, 34, 20], [60, 200, 14, 12]] },
  { bioma: "bosco", ellissi: [[68, 66, 38, 28], [100, 52, 22, 15], [44, 86, 14, 10]] },
  { bioma: "alture", ellissi: [[266, 152, 34, 28], [254, 82, 32, 28], [266, 118, 20, 18], [288, 104, 12, 14]] },
  { bioma: "scoglio", ellissi: [[160, 30, 17, 14]] },
  { bioma: "isolotto", ellissi: [[22, 34, 10, 7]] },
  { bioma: "isolotto", ellissi: [[296, 24, 9, 7]] },
  { bioma: "isolotto", ellissi: [[300, 216, 8, 6]] },
  { bioma: "isolotto", ellissi: [[124, 226, 7, 5]] },
];

interface Tavolozza {
  riva: string;
  terra: string;
  ombra: string;
  cima: string;
}

const TAVOLOZZE: Record<Bioma, Tavolozza> = {
  grande: { riva: "#e8d48c", terra: "#6fbf5a", ombra: "#58a84c", cima: "#86cf6a" },
  brace: { riva: "#9a8a80", terra: "#6a5a5a", ombra: "#56484a", cima: "#7e6c68" },
  verde: { riva: "#ecd896", terra: "#5cc46b", ombra: "#48ac58", cima: "#7ad888" },
  bosco: { riva: "#dcc888", terra: "#3f8a4a", ombra: "#33763e", cima: "#4f9e58" },
  alture: { riva: "#dcc690", terra: "#a8946c", ombra: "#907c58", cima: "#bca880" },
  scoglio: { riva: "#a8a4a0", terra: "#8a8890", ombra: "#74727c", cima: "#9e9ca6" },
  isolotto: { riva: "#e8d48c", terra: "#7ac462", ombra: "#62ac52", cima: "#8ad470" },
};

/** Rumore a valori, interpolato su una griglia di 9 pixel: la costa increspata ma non sgranata. */
function rumore(x: number, y: number): number {
  const p = 9;
  const gx = Math.floor(x / p);
  const gy = Math.floor(y / p);
  const fx = x / p - gx;
  const fy = y / p - gy;
  const s = (t: number) => t * t * (3 - 2 * t);
  const a = caso(gx, gy, 71);
  const b = caso(gx + 1, gy, 71);
  const c = caso(gx, gy + 1, 71);
  const d = caso(gx + 1, gy + 1, 71);
  return (a + (b - a) * s(fx) + (c - a + (d - c - b + a) * s(fx)) * s(fy)) * 2 - 1;
}

/** Quanto «dentro» un'isola sta il punto (> 0 = terra): il massimo fra le sue ellissi. */
function altezza(isola: Isola, x: number, y: number): number {
  let v = -Infinity;
  for (const [cx, cy, rx, ry] of isola.ellissi) {
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    v = Math.max(v, 1 - Math.sqrt(dx * dx + dy * dy));
  }
  return v + rumore(x, y) * 0.09;
}

interface Punto {
  isola: number;
  v: number;
}

function analizza(): Punto[] {
  const punti: Punto[] = [];
  for (let y = 0; y < MAPPA_ALTEZZA; y++) {
    for (let x = 0; x < MAPPA_LARGHEZZA; x++) {
      let isola = -1;
      let v = -Infinity;
      ISOLE.forEach((is, i) => {
        const h = altezza(is, x + 0.5, y + 0.5);
        if (h > v) {
          v = h;
          isola = i;
        }
      });
      punti.push({ isola, v });
    }
  }
  return punti;
}

function biomaDi(p: Punto, y: number): Tavolozza {
  const b = ISOLE[p.isola].bioma;
  // Le Alture sono un'isola sola: verso nord (la Torre) l'erba alta, verso sud (la Cava) la roccia.
  if (b === "alture" && y < 112) return { riva: "#dcc690", terra: "#7aa86a", ombra: "#64905a", cima: "#8cbc7a" };
  return TAVOLOZZE[b];
}

const MARE = "#2a5a9a";
const MARE_FONDO = "#244e8a";
const BASSO = "#3f7fc0";
const SCHIUMA = "#cfe8f0";

let mappaCache: HTMLCanvasElement | null = null;

function disegnaMappa(): HTMLCanvasElement {
  const W = MAPPA_LARGHEZZA;
  const H = MAPPA_ALTEZZA;
  const punti = analizza();
  const g = new Griglia(W, H);
  const terra = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && punti[y * W + x].v > 0;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = punti[y * W + x];
      if (p.v > 0) {
        const t = biomaDi(p, y);
        let c = p.v < 0.1 ? t.riva : p.v < 0.3 ? t.terra : (x + y) % 2 && p.v < 0.34 ? t.terra : t.ombra;
        if (p.v > 0.55) c = t.cima;
        g.px(x, y, c);
      } else {
        // Il mare: più chiaro vicino alla costa, a bande come nei vecchi atlanti.
        const c = p.v > -0.1 ? BASSO : p.v > -0.16 && (x + y) % 2 === 0 ? BASSO : (Math.floor(y / 2) + Math.floor(x / 2)) % 2 && p.v < -0.6 ? MARE_FONDO : MARE;
        g.px(x, y, c);
      }
    }
  }
  // La schiuma: un filo chiaro dove l'acqua tocca la terra.
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (terra(x, y)) continue;
      if (terra(x - 1, y) || terra(x + 1, y) || terra(x, y - 1) || terra(x, y + 1)) g.px(x, y, SCHIUMA);
    }
  }
  // Le onde al largo: piccole creste dove il mare è profondo.
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(caso(i, 1, 81) * (W - 4));
    const y = Math.floor(caso(i, 2, 81) * (H - 2)) + 1;
    const p = punti[y * W + x];
    const p2 = punti[y * W + x + 3];
    if (p.v > -0.25 || p2.v > -0.25) continue;
    g.px(x, y, "#5a8ccc").px(x + 1, y - 1, "#5a8ccc").px(x + 2, y - 1, "#5a8ccc").px(x + 3, y, "#5a8ccc");
  }

  dettagli(g, punti);
  strade(g, punti);
  rosaDeiVenti(g, 22, 214);

  return g.tela();
}

/** Alberi nel Bosco, colline sulle Alture, lava sull'isola della Fucina, fiori sulla Serra. */
function dettagli(g: Griglia, punti: Punto[]): void {
  const W = MAPPA_LARGHEZZA;
  const libero = (x: number, y: number) => {
    // Lontano dai simboli dei luoghi, che ci vanno sopra.
    for (const p of Object.values(POSIZIONI)) if (Math.abs(p.x - x) < 20 && Math.abs(p.y - y) < 20) return false;
    return true;
  };
  for (let y = 4; y < MAPPA_ALTEZZA - 4; y += 7) {
    for (let x = 4; x < W - 4; x += 7) {
      const jx = x + Math.floor(caso(x, y, 91) * 5) - 2;
      const jy = y + Math.floor(caso(y, x, 92) * 5) - 2;
      const p = punti[jy * W + jx];
      if (!p || p.v < 0.2 || !libero(jx, jy)) continue;
      const b = ISOLE[p.isola].bioma;
      const r = caso(jx, jy, 93);
      if (b === "bosco" || (b === "grande" && r < 0.18) || (b === "verde" && r < 0.25) || (b === "alture" && jy < 112 && r < 0.3)) {
        // Un abete in miniatura: tre righe di chioma e il tronco.
        const verde = b === "bosco" ? "#2a6a36" : "#3a8a40";
        g.px(jx, jy - 3, verde).rett(jx - 1, jy - 2, 3, 1, verde).rett(jx - 2, jy - 1, 5, 1, verde);
        g.px(jx - 1, jy - 2, chiaro(verde, 0.25));
        g.px(jx, jy, "#5a3a20");
      } else if (b === "alture" && jy >= 112 && r < 0.55) {
        const roccia = "#7a6a50";
        g.px(jx, jy - 3, chiaro(roccia, 0.4)).rett(jx - 1, jy - 2, 3, 1, roccia).rett(jx - 2, jy - 1, 5, 1, roccia).rett(jx - 3, jy, 7, 1, scuro(roccia, 0.2));
        g.px(jx - 1, jy - 2, chiaro(roccia, 0.3));
      } else if (b === "brace" && r < 0.4) {
        g.px(jx, jy, "#ff7a3d").px(jx + 1, jy, "#ffb040").px(jx, jy + 1, "#c8401a");
      } else if (b === "verde" && r < 0.7) {
        g.px(jx, jy, ["#f28ab2", "#f8d848", "#f4f0f0"][Math.floor(r * 10) % 3]);
      } else if (b === "grande" && r < 0.5) {
        g.px(jx, jy, "#4f9a45").px(jx + 1, jy - 1, "#4f9a45");
      }
    }
  }
}

/** Sentieri sulla terra (puntini di sabbia), ponti di legno sull'acqua. */
function strade(g: Griglia, punti: Punto[]): void {
  const W = MAPPA_LARGHEZZA;
  const terra = (x: number, y: number) => punti[Math.round(y) * W + Math.round(x)]?.v > 0;
  const tratti: Array<Array<[number, number]>> = STRADE.map((s) => [[POSIZIONI[s.da].x, POSIZIONI[s.da].y], ...s.punti, [POSIZIONI[s.a].x, POSIZIONI[s.a].y]]);
  // Prima i ponti (larghi), poi i sentieri: dove si incontrano vince il sentiero.
  for (const fase of ["ponte", "sentiero"] as const) {
    for (const linea of tratti) {
      for (let i = 1; i < linea.length; i++) {
        const [x0, y0] = linea[i - 1];
        const [x1, y1] = linea[i];
        const lunga = Math.hypot(x1 - x0, y1 - y0);
        const orizzontale = Math.abs(x1 - x0) > Math.abs(y1 - y0);
        for (let k = 0; k <= lunga; k += 0.5) {
          const x = Math.round(x0 + ((x1 - x0) * k) / lunga);
          const y = Math.round(y0 + ((y1 - y0) * k) / lunga);
          if (fase === "ponte" && !terra(x, y)) {
            // Assi di traverso e due sponde scure: si legge «ponte» anche a un pixel per asse.
            for (let d = -2; d <= 2; d++) {
              const px = orizzontale ? x : x + d;
              const py = orizzontale ? y + d : y;
              const asse = (orizzontale ? x : y) % 3 === 0;
              g.px(px, py, Math.abs(d) === 2 ? "#4a2e18" : asse ? "#8a5a30" : "#b07a44");
            }
          } else if (fase === "sentiero" && terra(x, y)) {
            const passo = Math.floor(k);
            if (passo % 4 < 3) {
              g.px(x, y, "#e2cc94");
              g.px(orizzontale ? x : x + 1, orizzontale ? y + 1 : y, "#c4a870");
            }
          }
        }
      }
    }
  }
}

function rosaDeiVenti(g: Griglia, cx: number, cy: number): void {
  const oro = "#e8c84a";
  for (let a = 0; a < 72; a++) {
    const t = (a / 72) * Math.PI * 2;
    g.px(cx + Math.round(Math.cos(t) * 8), cy + Math.round(Math.sin(t) * 8), "#8a6a1a");
  }
  // Quattro punte a rombo: quella a nord rossa, le altre oro.
  for (let d = 0; d <= 7; d++) {
    const w = d < 3 ? 2 : d < 6 ? 1 : 0;
    g.rett(cx - w, cy - d, w * 2 + 1, 1, "#d8433c");
    g.rett(cx - w, cy + d, w * 2 + 1, 1, oro);
    g.rett(cx - d, cy - w, 1, w * 2 + 1, oro);
    g.rett(cx + d, cy - w, 1, w * 2 + 1, oro);
  }
  g.px(cx, cy, "#f4ecd6");
  const n = ["x...x", "xx..x", "x.x.x", "x..xx", "x...x"];
  n.forEach((r, j) => [...r].forEach((ch, i) => ch === "x" && g.px(cx - 2 + i, cy - 15 + j, "#f4ecd6")));
}

/** Lo sfondo di ripiego (320×240), per il mondo e per «Scarica il modello». */
export function canvasMappa(): HTMLCanvasElement {
  mappaCache ??= disegnaMappa();
  // Una copia: chi la riceve può disegnarci sopra senza sporcare quella in memoria.
  const c = document.createElement("canvas");
  c.width = MAPPA_LARGHEZZA;
  c.height = MAPPA_ALTEZZA;
  c.getContext("2d")!.drawImage(mappaCache, 0, 0);
  return c;
}

/** Lo sfondo di ripiego senza copia, per chi lo ridisegna a ogni fotogramma. */
export function mappaDiRipiego(): HTMLCanvasElement {
  mappaCache ??= disegnaMappa();
  return mappaCache;
}

// ── I simboli dei luoghi (32×32) ───────────────────────────────────────────────────────────

type Pennello = (g: Griglia) => void;

const ICONE: Record<string, Pennello> = {
  osservatorio(g) {
    // La cupola bianca su un basamento di pietra, con la fessura e il cannocchiale che ne esce.
    g.ellisse(16, 20, 10, 10, "#e8e8f0");
    g.ellisse(19, 18, 6, 6, "#cfd0e0");
    g.rett(5, 20, 22, 11, null);
    g.rett(6, 20, 20, 9, "#9a8a78");
    g.rett(6, 20, 20, 2, "#b4a490");
    g.rett(14, 23, 4, 6, "#4a3a30");
    g.rett(15, 11, 2, 9, "#3a3a52");
    g.linea(17, 13, 25, 5, "#5a5a70").linea(18, 13, 26, 5, "#5a5a70").linea(18, 14, 26, 6, "#3a3a4a");
    g.contorna(INCHIOSTRO);
    g.px(27, 1, "#fff4b0").px(26, 2, "#fff4b0").px(28, 2, "#fff4b0").px(27, 3, "#fff4b0");
  },
  fucina(g) {
    g.rett(5, 14, 22, 15, "#5e5664");
    for (let y = 16; y < 29; y += 3) g.rett(5, y, 22, 1, "#4a4450");
    g.rett(3, 11, 26, 4, "#8a2a24");
    g.rett(3, 11, 26, 1, "#b8443a");
    g.rett(21, 3, 5, 9, "#4a4450");
    g.rett(21, 3, 5, 1, "#6e6676");
    g.ellisse(15, 23, 5, 4, "#2a1410");
    g.rett(10, 23, 10, 6, "#2a1410");
    g.rett(11, 25, 8, 4, "#ff7a3d").rett(13, 26, 4, 3, "#ffd060");
    g.contorna(INCHIOSTRO);
    g.ellisse(25, 2, 2, 1.5, "#c8c4d0").ellisse(28, 1, 1.5, 1, "#a8a4b0");
  },
  serra(g) {
    g.rett(4, 13, 24, 16, "#b8e8f0");
    g.ellisse(16, 13, 12, 9, "#b8e8f0");
    g.rett(3, 13, 26, 1, null);
    for (const x of [4, 10, 16, 22, 27]) g.rett(x, 8, 1, 21, "#f4f4f0");
    g.rett(4, 19, 24, 1, "#f4f4f0");
    g.rett(4, 13, 24, 1, "#f4f4f0");
    g.ellisse(9, 25, 4, 3, "#4fa85a").ellisse(21, 24, 5, 4, "#3f8a4a").ellisse(15, 26, 3, 3, "#6cbf5a");
    g.px(9, 23, "#f28ab2").px(22, 22, "#f8d848");
    g.rett(4, 28, 24, 1, "#7a5a3a");
    g.px(8, 10, "#ffffff").px(9, 9, "#ffffff");
    g.contorna(INCHIOSTRO);
  },
  cava(g) {
    g.ellisse(16, 22, 15, 13, "#a89070");
    g.ellisse(12, 17, 8, 7, "#bca480");
    g.ellisse(22, 26, 9, 5, "#907858");
    g.rett(1, 28, 30, 4, null);
    g.ellisse(16, 24, 6, 6, "#2a2018");
    g.rett(10, 24, 12, 4, "#2a2018");
    g.rett(9, 18, 2, 10, "#7a5230").rett(21, 18, 2, 10, "#7a5230").rett(9, 18, 14, 2, "#9a6a40");
    g.rett(2, 28, 28, 1, "#6a5a40");
    g.px(26, 18, "#a079f2").px(26, 17, "#c8b0ff").px(5, 24, "#5fe0d8");
    g.contorna(INCHIOSTRO);
  },
  torre(g) {
    g.rett(11, 8, 10, 21, "#c87a3a");
    g.rett(11, 8, 3, 21, "#e0985a");
    g.rett(18, 8, 3, 21, "#9a5a28");
    for (const y of [13, 19, 25]) g.rett(11, y, 10, 1, "#7a4420");
    g.rett(14, 10, 4, 3, "#5fe0d8").rett(14, 16, 4, 2, "#5fe0d8");
    g.rett(14, 23, 4, 6, "#3a2a20");
    g.rett(9, 6, 14, 3, "#3aa8b0");
    g.rett(12, 3, 8, 3, "#3aa8b0");
    g.rett(15, 0, 2, 3, "#5a5a6a");
    g.rett(12, 1, 8, 1, "#5a5a6a");
    g.rett(8, 29, 16, 2, "#7a7a84");
    g.contorna(INCHIOSTRO);
    g.px(26, 6, "#fff070").px(25, 7, "#fff070").px(26, 8, "#fff070").px(25, 9, "#fff070");
  },
  porto(g) {
    g.rett(0, 22, 32, 10, null);
    g.rett(2, 12, 12, 12, "#e8dcc0");
    g.rett(1, 9, 14, 4, "#3f7ad8");
    g.rett(3, 7, 10, 2, "#3f7ad8");
    g.rett(6, 17, 4, 7, "#5a3a22");
    g.rett(3, 14, 2, 2, "#8fd3f2");
    g.rett(2, 24, 20, 3, "#a87444");
    for (let x = 3; x < 22; x += 3) g.rett(x, 24, 1, 3, "#7a5230");
    g.rett(19, 27, 12, 3, "#8a4a2a");
    g.rett(20, 26, 10, 1, "#a85a34");
    g.rett(25, 12, 1, 14, "#5a3a22");
    g.rett(22, 13, 3, 9, "#f4f0e0").rett(26, 14, 4, 8, "#f4f0e0");
    g.contorna(INCHIOSTRO);
    g.rett(0, 30, 32, 2, "#6ea8ea");
  },
  biblioteca(g) {
    g.rett(4, 14, 24, 15, "#d0c8b8");
    g.rett(2, 28, 28, 2, "#a8a090");
    for (const x of [6, 11, 20, 25]) g.rett(x, 15, 2, 13, "#f0ece0");
    g.rett(14, 19, 4, 9, "#3a2a40");
    g.rett(3, 12, 26, 2, "#b0a898");
    for (let k = 0; k < 7; k++) g.rett(16 - k * 2, 5 + k, k * 4 + 1, 1, "#6a4a8a");
    g.rett(3, 12, 26, 1, "#8a6aaa");
    g.px(16, 8, "#e8c84a");
    g.contorna(INCHIOSTRO);
  },
  faro(g) {
    g.ellisse(16, 29, 13, 4, "#8a8890");
    g.rett(2, 30, 28, 2, null);
    g.rett(11, 10, 10, 19, "#f4f0e8");
    g.rett(12, 8, 8, 2, "#f4f0e8");
    for (const y of [12, 19, 26]) g.rett(11, y, 10, 3, "#d8433c");
    g.rett(17, 10, 4, 19, "#c8c0b8");
    for (const y of [12, 19, 26]) g.rett(17, y, 4, 3, "#a8302a");
    g.rett(10, 7, 12, 2, "#3a3048");
    g.rett(12, 3, 8, 4, "#fff070");
    g.rett(14, 3, 1, 4, "#e8c84a").rett(17, 3, 1, 4, "#e8c84a");
    g.rett(11, 1, 10, 2, "#3a3048");
    g.px(16, 0, "#3a3048");
    g.contorna(INCHIOSTRO);
  },
};

const ICONE_CACHE = new Map<string, HTMLCanvasElement>();

/** Il simbolo di ripiego di un luogo (32×32). */
export function canvasIconaLuogo(id: string): HTMLCanvasElement {
  const noto = ICONE_CACHE.get(id);
  if (noto) return noto;
  const g = new Griglia(32, 32);
  const pennello = ICONE[id];
  if (pennello) pennello(g);
  else g.ellisse(16, 16, 10, 10, "#e8c84a").contorna(INCHIOSTRO);
  const c = g.tela();
  ICONE_CACHE.set(id, c);
  return c;
}
