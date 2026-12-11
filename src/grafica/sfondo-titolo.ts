/**
 * Lo sfondo della schermata iniziale: il tramonto sulle maree, col drago marino a pelo d'acqua e
 * il ciliegio sull'isola a sinistra. È la scena `b` del file di design «Mamono Home», portata qui
 * riga per riga: stessi numeri, stesso dado, stesso ordine dei tiri, così il disegno coincide con
 * quello del file pixel per pixel.
 *
 * Due strati, come nel file: il FONDALE (cielo, stelle, sole, mare, isole) si disegna una volta;
 * il FOTOGRAMMA ci copia sopra il fondale e aggiunge quello che si muove (nuvole, riflesso del
 * sole, luccichii, drago, lanterne). Il canvas è 320×180 e il CSS lo ingrandisce senza sfumare:
 * 4 volte a 1280×720. Lo stesso disegno, fermo, è il «modello» che l'Officina fa scaricare.
 */

export const LARGHEZZA = 320;
export const ALTEZZA = 180;
const ORIZZONTE = 112;

/**
 * L'istante (in secondi) della scena ferma: con «riduci movimento» e nel modello dell'Officina.
 * Scelto a occhio: il drago ha la testa fuori dall'acqua e le nuvole non coprono il sole.
 */
export const ISTANTE_FERMO = 2.1;

/** Quel poco del contesto 2D che il disegno usa: i test ci passano un contesto finto. */
export interface Pennello {
  fillStyle: string | CanvasGradient | CanvasPattern;
  fillRect(x: number, y: number, w: number, h: number): void;
  drawImage(immagine: CanvasImageSource, x: number, y: number): void;
}

interface Onda {
  x: number;
  y: number;
  l: number;
  ph: number;
  sp: number;
  c: number;
}

interface Nuvola {
  x: number;
  y: number;
  w: number;
  sp: number;
}

/** Quello che si muove, tirato col dado insieme al fondale. */
export interface Scena {
  onde: Onda[];
  nuvole: Nuvola[];
}

const V = {
  cielo: ["#120d2e", "#2e1a58", "#6a2c74", "#c4507a", "#ff8a7a"],
  sole: "#ffb38a",
  soleX: 70,
  soleR: 14,
  soleY: 112,
  mare: ["#4a2460", "#2e1a4c", "#1a1036", "#0e0a24"],
  luccichii: ["#ff9ab0", "#c86a9a", "#6a5ac0"],
  lontano: "#6a3070",
  vicino: "#1e1034",
  orlo: "#ff8fa0",
  nuvolaLuce: "#ff9a9a",
  nuvolaOmbra: "#6a2c74",
};

/**
 * Da «#rrggbb» ai tre canali. Un colore già mescolato («rgb(…)») qui vale NERO, perché `parseInt`
 * dà NaN e gli operatori sui bit lo fanno 0: nel file è così, e i riflessi scuri delle isole
 * lontane vengono proprio da lì. Si tiene apposta, sennò il mare sotto le isole cambierebbe.
 */
function canali(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

function mescola(a: string, b: string, f: number): string {
  const A = canali(a);
  const B = canali(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(",")})`;
}

/** Un disco a righe di un pixel; con `tagliaY` niente sotto quella riga (il sole che tramonta). */
function disco(c: Pennello, cx: number, cy: number, r: number, tagliaY?: number): void {
  for (let dy = -r; dy <= r; dy++) {
    const y = Math.round(cy + dy);
    if (tagliaY !== undefined && y > tagliaY) continue;
    const w = Math.floor(Math.sqrt(r * r - dy * dy));
    c.fillRect(Math.round(cx) - w, y, 2 * w + 1, 1);
  }
}

/** Il dado del file (Park-Miller): col seme 5 dà le stesse stelle e le stesse onde del disegno. */
function dado(seme: number): () => number {
  let s = seme;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Disegna il fondale su `c` (320×180) e restituisce le onde e le nuvole che il fotogramma muove. */
export function disegnaFondale(c: Pennello): Scena {
  const W = LARGHEZZA;
  const H = ALTEZZA;
  const HZ = ORIZZONTE;
  const r = dado(5);

  // Il cielo a fasce, col retino a scacchi dove una fascia passa nell'altra.
  const N = 14;
  const fasce: string[] = [];
  for (let i = 0; i <= N; i++) {
    const f = (i / N) * (V.cielo.length - 1);
    const k = Math.min(V.cielo.length - 2, Math.floor(f));
    fasce.push(mescola(V.cielo[k], V.cielo[k + 1], f - k));
  }
  for (let y = 0; y < HZ; y++) {
    const f = (y / HZ) * N;
    const b = Math.floor(f);
    const fr = f - b;
    for (let x = 0; x < W; x++) {
      const usa = fr > 0.66 ? ((x + y) % 2 === 0 ? b + 1 : b) : fr > 0.33 ? (x % 2 === 0 && y % 2 === 0 ? b + 1 : b) : b;
      c.fillStyle = fasce[Math.min(N, usa)];
      c.fillRect(x, y, 1, 1);
    }
  }
  for (let i = 0; i < 70; i++) {
    c.fillStyle = r() < 0.2 ? "#ffffff" : "#c8b8f0";
    c.fillRect(Math.floor(r() * W), Math.floor(r() * 50), 1, 1);
  }

  c.fillStyle = mescola(V.sole, V.cielo[3], 0.55);
  disco(c, V.soleX, V.soleY, V.soleR + 7, HZ - 1);
  c.fillStyle = mescola(V.sole, V.cielo[3], 0.3);
  disco(c, V.soleX, V.soleY, V.soleR + 3, HZ - 1);
  c.fillStyle = V.sole;
  disco(c, V.soleX, V.soleY, V.soleR, HZ - 1);
  c.fillStyle = mescola(V.sole, V.cielo[3], 0.25);
  for (let k = 0; k < 3; k++) c.fillRect(V.soleX - V.soleR, V.soleY + 4 + k * 4 - 8, V.soleR * 2 + 1, 1);

  for (let y = HZ; y < H; y++) {
    const f = ((y - HZ) / (H - HZ)) * (V.mare.length - 1);
    const k = Math.min(V.mare.length - 2, Math.floor(f));
    c.fillStyle = mescola(V.mare[k], V.mare[k + 1], f - k);
    c.fillRect(0, y, W, 1);
  }

  /** Un'isola sull'orizzonte, col filo di luce sulla cima e il riflesso a righe; dà l'altezza della costa a ogni x. */
  const isola = (x0: number, w: number, h: number, colore: string, orlo: string, fase: number) => {
    const cime: number[] = [];
    for (let i = 0; i < w; i++) {
      const f = i / w;
      const hh = Math.max(0, Math.round(h * Math.pow(Math.sin(Math.PI * f), 0.7) + Math.sin(f * 11 + fase) * 1.5 + Math.sin(f * 27 + fase) * 0.8));
      cime.push(hh);
      c.fillStyle = colore;
      c.fillRect(x0 + i, HZ - hh, 1, hh + 1);
      if (hh > 1) {
        c.fillStyle = orlo;
        c.fillRect(x0 + i, HZ - hh, 1, 1);
      }
      c.fillStyle = mescola(colore, V.mare[0], 0.45);
      for (let y = 1; y < hh * 0.5; y += 2) c.fillRect(x0 + i, HZ + y, 1, 1);
    }
    return (x: number) => HZ - cime[Math.max(0, Math.min(w - 1, x - x0))];
  };
  isola(-10, 70, 14, mescola(V.lontano, V.cielo[3], 0.35), mescola(V.orlo, V.lontano, 0.5), 1);
  isola(118, 46, 9, mescola(V.lontano, V.cielo[3], 0.45), mescola(V.orlo, V.lontano, 0.5), 3);
  isola(268, 70, 18, mescola(V.lontano, V.cielo[3], 0.3), mescola(V.orlo, V.lontano, 0.5), 5);
  const sinistra = isola(-20, 96, 34, V.vicino, mescola(V.orlo, V.vicino, 0.3), 2);
  const destra = isola(232, 74, 22, mescola(V.vicino, V.lontano, 0.25), mescola(V.orlo, V.vicino, 0.35), 4);
  const albero = (x: number, y: number, sz: number) => {
    c.fillStyle = mescola(V.vicino, "#000000", 0.25);
    disco(c, x, y - sz, sz);
    disco(c, x + sz - 1, y - sz + 2, sz - 1);
    disco(c, x - sz + 1, y - sz + 2, sz - 1);
  };
  albero(4, sinistra(4), 5);
  albero(14, sinistra(14), 4);
  albero(250, destra(250), 4);

  // Il ciliegio in fiore a sinistra e il piccolo portale rosa sull'isola a destra.
  const x = 44;
  const y = sinistra(44);
  c.fillStyle = "#2a1428";
  c.fillRect(x, y - 10, 2, 10);
  c.fillRect(x - 3, y - 12, 4, 1);
  c.fillRect(x + 2, y - 13, 4, 1);
  c.fillStyle = "#c86a95";
  disco(c, x + 1, y - 17, 8);
  disco(c, x - 7, y - 13, 5);
  disco(c, x + 9, y - 13, 6);
  c.fillStyle = "#f5a3c0";
  disco(c, x, y - 19, 6);
  disco(c, x - 7, y - 15, 3);
  disco(c, x + 9, y - 15, 4);
  c.fillStyle = "#ffd6e4";
  disco(c, x - 1, y - 21, 2);
  const sx = 268;
  const sy = destra(268);
  c.fillStyle = "#ff9eb0";
  c.fillRect(sx, sy - 5, 1, 5);
  c.fillRect(sx + 6, sy - 5, 1, 5);
  c.fillRect(sx - 2, sy - 7, 11, 1);

  // Nell'ordine del file: prima le onde, poi le nuvole (il dado va tirato in quest'ordine).
  const onde = Array.from({ length: 170 }, () => ({
    x: Math.floor(r() * W),
    y: HZ + 2 + (Math.floor(r() * r() * (H - HZ - 2) * 1.4) % (H - HZ - 2)),
    l: 2 + Math.floor(r() * 7),
    ph: r() * 6,
    sp: 0.8 + r() * 2,
    c: Math.floor(r() * 3),
  }));
  const nuvole = Array.from({ length: 6 }, (_, i) => ({ x: r() * W, y: 14 + i * 10 + r() * 6, w: 4 + Math.floor(r() * 5), sp: 1.2 + r() * 2.4 }));
  return { onde, nuvole };
}

/** Un fotogramma a `t` secondi: il fondale (già disegnato in `fondale`) e sopra quello che si muove. */
export function disegnaFotogramma(c: Pennello, fondale: CanvasImageSource, scena: Scena, t: number): void {
  const W = LARGHEZZA;
  const H = ALTEZZA;
  const HZ = ORIZZONTE;
  c.drawImage(fondale, 0, 0);

  for (const nv of scena.nuvole) {
    const x = ((nv.x + t * nv.sp) % (W + 80)) - 40;
    for (let k = 0; k < nv.w; k++) {
      c.fillStyle = V.nuvolaOmbra;
      disco(c, x + k * 5, nv.y + 1, 3 + ((k * 7) % 4));
    }
    for (let k = 0; k < nv.w; k++) {
      c.fillStyle = V.nuvolaLuce;
      disco(c, x + k * 5, nv.y + 2, 3 + ((k * 7) % 4) - 1);
    }
    c.fillStyle = V.nuvolaOmbra;
    c.fillRect(Math.round(x) - 3, Math.round(nv.y) + 4, nv.w * 5 + 2, 2);
  }

  // Il riflesso del sole: trattini che tremano e ogni tanto si spengono.
  c.fillStyle = V.sole;
  for (let y = HZ + 1; y < H; y += 2) {
    const f = (y - HZ) / (H - HZ);
    const w = Math.round(V.soleR * (1.8 - f * 0.9) * (0.7 + 0.3 * Math.sin(t * 3 + y)));
    if (Math.sin(t * 4 + y * 1.7) < -0.6) continue;
    c.fillRect(Math.round(V.soleX - w / 2 + Math.sin(t * 2 + y * 0.4) * 2), y, w, 1);
  }
  for (const o of scena.onde) {
    if (Math.sin(t * o.sp + o.ph) > 0.25) {
      c.fillStyle = V.luccichii[o.c];
      c.fillRect(Math.round(o.x + Math.sin(t * 0.5 + o.ph) * 2), o.y, o.l, 1);
    }
  }

  // Il drago: 111 dischi lungo un'onda, tagliati all'orizzonte (quello che sta sotto è nell'acqua).
  const x0 = 150 + Math.round(Math.sin(t * 0.3) * 4);
  const ph = Math.PI / 2 + Math.sin(t * 0.7) * 0.35;
  const punti: Array<[number, number, number]> = [];
  for (let i = 0; i <= 110; i++) {
    const f = i / 110;
    punti.push([x0 + i, HZ + 4 - 16 * Math.sin(Math.PI * f * 2.6 + ph) * (1 - f * 0.35), Math.max(2, 4.5 - f * 2.5)]);
  }
  c.fillStyle = "#2a1840";
  for (const [x, y, rr] of punti) disco(c, x, y, Math.round(rr), HZ);
  punti.forEach(([x, y, rr], i) => {
    const ty = Math.round(y - rr);
    if (ty < HZ) {
      c.fillStyle = "#ff8fa0";
      c.fillRect(Math.round(x), ty, 1, 1);
      if (i % 6 === 0) {
        c.fillStyle = "#5ad1d8";
        c.fillRect(Math.round(x), ty - 1, 1, 1);
      }
    }
  });
  const [hx, hy] = punti[0];
  c.fillStyle = "#2a1840";
  disco(c, hx - 3, hy - 2, 5);
  c.fillRect(Math.round(hx) - 13, Math.round(hy) - 1, 8, 4);
  c.fillStyle = "#ff8fa0";
  c.fillRect(Math.round(hx) - 13, Math.round(hy) - 1, 8, 1);
  c.fillStyle = "#2a1840";
  c.fillRect(Math.round(hx) - 1, Math.round(hy) - 10, 1, 4);
  c.fillRect(Math.round(hx), Math.round(hy) - 12, 1, 3);
  c.fillRect(Math.round(hx) + 2, Math.round(hy) - 9, 1, 3);
  c.fillStyle = "#5ad1d8";
  c.fillRect(Math.round(hx) - 6, Math.round(hy) - 3, 2, 1);
  // La schiuma dove il corpo taglia l'acqua.
  c.fillStyle = "#ffffff";
  for (let i = 0; i < 110; i++) {
    const [x, y] = punti[i];
    if (Math.abs(y - HZ) < 1.2 && Math.sin(t * 5 + i) > 0) c.fillRect(Math.round(x) - 3, HZ + 1, 7, 1);
  }
  // Le lanterne galleggianti.
  for (let i = 0; i < 12; i++) {
    const lx = Math.round((i * 29 + 7 + t * 2) % W);
    const ly = HZ + 8 + ((i * 17) % 50) + Math.round(Math.sin(t * 1.4 + i) * 1);
    c.fillStyle = "#ffe7a0";
    c.fillRect(lx, ly - 1, 2, 1);
    c.fillStyle = "#ffb04a";
    c.fillRect(lx, ly, 2, 2);
    if (Math.sin(t * 3 + i) > -0.3) {
      c.fillStyle = "#c86a4a";
      c.fillRect(lx, ly + 3, 2, 1);
    }
  }
}

let fatto: { tela: HTMLCanvasElement; scena: Scena } | null = null;

/** Il fondale su un canvas fuori schermo, fatto la prima volta e poi ricordato (titolo e opzioni lo rimontano spesso). */
export function fondale(): { tela: HTMLCanvasElement; scena: Scena } {
  if (fatto) return fatto;
  const tela = document.createElement("canvas");
  tela.width = LARGHEZZA;
  tela.height = ALTEZZA;
  const scena = disegnaFondale(tela.getContext("2d")!);
  fatto = { tela, scena };
  return fatto;
}

/** La scena intera a `t` su un contesto 320×180: per il modello e l'anteprima dell'Officina. */
export function disegnaScena(c: Pennello, t = ISTANTE_FERMO): void {
  const f = fondale();
  disegnaFotogramma(c, f.tela, f.scena, t);
}
