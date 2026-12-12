/**
 * Il cielo dei menu (12/12/2026, il giro quasi finale): la notte sulle maree dietro a tutti gli
 * schermi che non hanno una scena loro. Prima c'erano sette puntini fermi nel fondo del `body`;
 * adesso è una scena a pixel che vive: le stelle battono, le nuvole passano, ogni tanto cade una
 * stella, in fondo il mare luccica sotto le isole lontane e il faro lampeggia.
 *
 * Fatto come lo sfondo del titolo (`sfondo-titolo.ts`), di cui è il seguito a notte fonda: un
 * canvas 320×180 che il CSS ingrandisce senza sfumare, un FONDALE disegnato una volta (cielo,
 * luna, isole, mare) e un FOTOGRAMMA che ci copia sopra quello che si muove. Tutto scuro apposta:
 * sopra ci si scrive, e il testo sciolto sopra il cielo deve leggersi. Le cose da guardare stanno
 * ai bordi (la luna in alto a destra, il mare in basso), dove i riquadri non arrivano.
 *
 * Il disegno è puro (un `Pennello`, il tempo in secondi): lo prova un test con un pennello finto.
 * Quello che tocca il browser sta in fondo, in `installaCielo`.
 */

export const LARGHEZZA = 320;
export const ALTEZZA = 180;
/** La riga dell'orizzonte: sotto c'è il mare. */
const ORIZZONTE = 150;
/** I fotogrammi al secondo: pochi apposta, è pixel art (e costa poco anche su un telefono). */
export const FOTOGRAMMI = 8;
/** L'istante della scena ferma (con «riduci movimento»): la stella cadente non c'è. */
export const ISTANTE_FERMO = 3;

/** Quel poco del contesto 2D che il disegno usa: i test ci passano un contesto finto. */
export interface Pennello {
  fillStyle: string | CanvasGradient | CanvasPattern;
  fillRect(x: number, y: number, w: number, h: number): void;
  drawImage(immagine: CanvasImageSource, x: number, y: number): void;
}

interface Stella {
  x: number;
  y: number;
  /** 0 = puntino fioco, 1 = puntino chiaro, 2 = stella a croce quando è al massimo. */
  taglia: 0 | 1 | 2;
  /** Dove comincia nel suo ciclo (0–1) e quanto dura il ciclo, in secondi. */
  fase: number;
  periodo: number;
  rosa: boolean;
}

interface Nuvola {
  x: number;
  y: number;
  w: number;
  /** Pixel al secondo: lente, e ognuna alla sua velocità. */
  passo: number;
}

interface Luccichio {
  x: number;
  y: number;
  l: number;
  fase: number;
  periodo: number;
}

interface Lanterna {
  x: number;
  y: number;
  fase: number;
}

/** Quello che si muove, tirato col dado una volta per tutte. */
export interface Scena {
  stelle: Stella[];
  nuvole: Nuvola[];
  luccichii: Luccichio[];
  lanterne: Lanterna[];
}

const C = {
  cielo: ["#0d0924", "#120d2e", "#18103a", "#1f1446", "#291a56"],
  mare: ["#1c1240", "#150e34", "#100b2a", "#0c0822"],
  stella: ["#6a5a9a", "#c4b4e0", "#fff0f5"],
  stellaRosa: ["#7a4a78", "#f4a3c0", "#ffd9e6"],
  luna: "#f4e6c8",
  lunaOmbra: "#cdbb9c",
  alone: "#241a4e",
  isola: "#0c0822",
  orlo: "#3a2a72",
  nuvola: "#1a1240",
  nuvolaLuce: "#241a50",
  luccichio: ["#3a2a72", "#6a5a9a"],
  faro: "#ffcf7a",
  lanterna: "#ffb86a",
  scia: ["#fff0f5", "#c4b4e0", "#6a5a9a"],
};

/** Il dado di `sfondo-titolo.ts` (Park-Miller): stesso seme, stessa scena. */
function dado(seme: number): () => number {
  let s = seme;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** La scena di un seme: dove stanno le stelle, le nuvole, i luccichii del mare e le lanterne. */
export function nuovaScena(seme = 11): Scena {
  const r = dado(seme);
  const stelle: Stella[] = [];
  for (let i = 0; i < 96; i++) {
    const t = r();
    stelle.push({
      x: Math.floor(r() * LARGHEZZA),
      // Più fitte in alto: verso l'orizzonte il cielo si schiarisce e le stelle si perdono.
      y: Math.floor(r() * r() * (ORIZZONTE - 14)) + 2,
      taglia: t < 0.55 ? 0 : t < 0.9 ? 1 : 2,
      fase: r(),
      periodo: 2.5 + r() * 5,
      rosa: r() < 0.14,
    });
  }
  const nuvole: Nuvola[] = [];
  for (let i = 0; i < 5; i++) nuvole.push({ x: r() * LARGHEZZA, y: 24 + Math.floor(r() * 90), w: 34 + Math.floor(r() * 46), passo: 1.2 + r() * 2.2 });
  const luccichii: Luccichio[] = [];
  for (let i = 0; i < 26; i++) luccichii.push({ x: Math.floor(r() * LARGHEZZA), y: ORIZZONTE + 3 + Math.floor(r() * (ALTEZZA - ORIZZONTE - 4)), l: 2 + Math.floor(r() * 6), fase: r(), periodo: 1.5 + r() * 3 });
  const lanterne: Lanterna[] = [];
  for (let i = 0; i < 6; i++) lanterne.push({ x: 14 + Math.floor(r() * (LARGHEZZA - 28)), y: ORIZZONTE + 6 + Math.floor(r() * (ALTEZZA - ORIZZONTE - 10)), fase: r() });
  return { stelle, nuvole, luccichii, lanterne };
}

/** Un disco a righe di un pixel. */
function disco(c: Pennello, cx: number, cy: number, r: number): void {
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.floor(Math.sqrt(r * r - dy * dy));
    c.fillRect(cx - w, cy + dy, 2 * w + 1, 1);
  }
}

/** Un'isola lontana: una gobba scura con l'orlo appena in luce, appoggiata sull'orizzonte. */
function gobba(c: Pennello, cx: number, larga: number, alta: number): void {
  for (let dx = -larga; dx <= larga; dx++) {
    const h = Math.round(alta * Math.sqrt(Math.max(0, 1 - (dx * dx) / (larga * larga))));
    if (h <= 0) continue;
    c.fillStyle = C.isola;
    c.fillRect(cx + dx, ORIZZONTE - h, 1, h);
    // La luna è a destra: l'orlo in luce è quello che guarda da quella parte.
    if (dx > -larga / 3) {
      c.fillStyle = C.orlo;
      c.fillRect(cx + dx, ORIZZONTE - h, 1, 1);
    }
  }
}

/** Dove sta la lampada del faro: serve al fotogramma per farla lampeggiare. */
const FARO = { x: 262, y: ORIZZONTE - 21 };

/** Il fondale: cielo a fasce col retino, la luna col suo alone, le isole e il mare. */
export function disegnaFondale(c: Pennello): void {
  // Il cielo: cinque fasce, e fra una e l'altra quattro righe a scacchi che le sfumano a pixel.
  const fasce = C.cielo.length;
  for (let y = 0; y < ORIZZONTE; y++) {
    const f = (y / ORIZZONTE) * (fasce - 1);
    const k = Math.min(fasce - 2, Math.floor(f));
    const dentro = f - k;
    c.fillStyle = C.cielo[k];
    c.fillRect(0, y, LARGHEZZA, 1);
    if (dentro > 0.72) {
      c.fillStyle = C.cielo[k + 1];
      for (let x = y % 2; x < LARGHEZZA; x += 2) c.fillRect(x, y, 1, 1);
    }
  }
  // La luna: l'alone a scacchi, il disco, due crateri e la falce in ombra.
  const lx = 286;
  const ly = 36;
  c.fillStyle = C.alone;
  for (let dy = -16; dy <= 16; dy++) {
    for (let dx = -16; dx <= 16; dx++) {
      const d = dx * dx + dy * dy;
      if (d <= 256 && d > 100 && (dx + dy) % 2 === 0) c.fillRect(lx + dx, ly + dy, 1, 1);
    }
  }
  c.fillStyle = C.luna;
  disco(c, lx, ly, 9);
  c.fillStyle = C.lunaOmbra;
  c.fillRect(lx - 4, ly - 3, 3, 2);
  c.fillRect(lx + 2, ly + 2, 2, 2);
  c.fillRect(lx - 2, ly + 5, 2, 1);
  for (let dy = -9; dy <= 9; dy++) {
    const w = Math.floor(Math.sqrt(81 - dy * dy));
    if (w > 1) c.fillRect(lx - w, ly + dy, 2, 1);
  }
  // Il mare, a fasce anche lui, e la riga chiara dell'orizzonte.
  const quanti = C.mare.length;
  for (let y = ORIZZONTE; y < ALTEZZA; y++) {
    const k = Math.min(quanti - 1, Math.floor(((y - ORIZZONTE) / (ALTEZZA - ORIZZONTE)) * quanti));
    c.fillStyle = C.mare[k];
    c.fillRect(0, y, LARGHEZZA, 1);
  }
  c.fillStyle = C.orlo;
  c.fillRect(0, ORIZZONTE, LARGHEZZA, 1);
  // Il riflesso della luna sull'acqua: righe che si accorciano.
  c.fillStyle = "#4a3a82";
  for (let y = ORIZZONTE + 2; y < ALTEZZA; y += 3) {
    const meta = Math.max(1, 9 - Math.floor((y - ORIZZONTE) / 4));
    c.fillRect(lx - meta + ((y * 5) % 5) - 2, y, meta * 2, 1);
  }
  // Le isole lontane: una a sinistra con l'arco, due a destra, e il faro sull'ultima.
  gobba(c, 38, 34, 13);
  gobba(c, 92, 16, 6);
  gobba(c, 212, 22, 8);
  gobba(c, 262, 30, 12);
  c.fillStyle = C.isola;
  // L'arco (il torii del titolo, in controluce).
  c.fillRect(24, ORIZZONTE - 21, 13, 1);
  c.fillRect(25, ORIZZONTE - 19, 11, 1);
  c.fillRect(27, ORIZZONTE - 20, 1, 9);
  c.fillRect(33, ORIZZONTE - 20, 1, 9);
  // Il faro: la torre e la lanterna spenta (la luce la accende il fotogramma).
  c.fillRect(FARO.x - 1, FARO.y + 2, 3, 10);
  c.fillRect(FARO.x - 2, FARO.y, 5, 2);
  c.fillRect(FARO.x - 1, FARO.y - 2, 3, 2);
}

/** Quanto brilla una stella all'istante `t`: 0, 1 o 2 (a scatti, non una sfumatura). */
function luce(s: Stella, t: number): number {
  const f = (t / s.periodo + s.fase) % 1;
  const onda = f < 0.5 ? f * 2 : (1 - f) * 2;
  return onda > 0.82 ? 2 : onda > 0.38 ? 1 : 0;
}

/** Ogni quanti secondi cade una stella, e quanto dura la caduta. */
const OGNI = 11;
const CADUTA = 0.75;

/** Un fotogramma: il fondale e sopra stelle, nuvole, stella cadente, faro, luccichii e lanterne. */
export function disegnaFotogramma(c: Pennello, fondale: CanvasImageSource | null, scena: Scena, t: number): void {
  if (fondale) c.drawImage(fondale, 0, 0);
  else disegnaFondale(c);

  for (const s of scena.stelle) {
    const v = luce(s, t);
    const colori = s.rosa ? C.stellaRosa : C.stella;
    const tono = Math.min(2, v + (s.taglia === 0 ? 0 : 1)) as 0 | 1 | 2;
    if (s.taglia === 0 && v === 0) continue;
    c.fillStyle = colori[s.taglia === 0 ? v - 1 : tono];
    c.fillRect(s.x, s.y, 1, 1);
    if (s.taglia === 2 && v === 2) {
      c.fillStyle = colori[1];
      c.fillRect(s.x - 1, s.y, 1, 1);
      c.fillRect(s.x + 1, s.y, 1, 1);
      c.fillRect(s.x, s.y - 1, 1, 1);
      c.fillRect(s.x, s.y + 1, 1, 1);
    }
  }

  // Le nuvole: strisce scure che passano davanti alle stelle, con la schiena appena in luce.
  for (const n of scena.nuvole) {
    const x = Math.floor(((n.x + t * n.passo) % (LARGHEZZA + n.w * 2)) - n.w);
    c.fillStyle = C.nuvola;
    c.fillRect(x + 4, n.y, n.w - 8, 1);
    c.fillRect(x, n.y + 1, n.w, 2);
    c.fillRect(x + 6, n.y + 3, n.w - 14, 1);
    c.fillStyle = C.nuvolaLuce;
    c.fillRect(x + 8, n.y, Math.floor(n.w / 3), 1);
  }

  // La stella cadente: una scia di tre toni che scende in diagonale, ogni `OGNI` secondi.
  const giro = Math.floor(t / OGNI);
  const dentro = t - giro * OGNI;
  if (giro > 0 && dentro < CADUTA) {
    const r = dado(giro * 7919 + 3);
    const x0 = 40 + r() * 200;
    const y0 = 8 + r() * 40;
    const passo = Math.floor((dentro / CADUTA) * 22);
    for (let k = 0; k < 7; k++) {
      c.fillStyle = C.scia[k < 2 ? 0 : k < 4 ? 1 : 2];
      c.fillRect(Math.round(x0 + (passo - k) * 2), Math.round(y0 + (passo - k)), 2, 1);
    }
  }

  // Il faro: due lampi e una pausa.
  const lampo = t % 4;
  if (lampo < 0.5 || (lampo > 1 && lampo < 1.5)) {
    c.fillStyle = C.faro;
    c.fillRect(FARO.x - 1, FARO.y - 1, 3, 2);
    c.fillRect(FARO.x - 4, FARO.y, 2, 1);
    c.fillRect(FARO.x + 3, FARO.y, 2, 1);
  }

  for (const l of scena.luccichii) {
    const f = (t / l.periodo + l.fase) % 1;
    if (f > 0.55) continue;
    c.fillStyle = C.luccichio[f < 0.2 ? 1 : 0];
    c.fillRect(l.x, l.y, l.l, 1);
  }

  // Le lanterne sull'acqua: salgono e scendono di un pixel, col riflesso sotto.
  for (const la of scena.lanterne) {
    const su = Math.floor((t * 0.6 + la.fase) % 1 < 0.5 ? 0 : 1);
    c.fillStyle = C.lanterna;
    c.fillRect(la.x, la.y - su, 2, 2);
    c.fillStyle = "#7a4a3a";
    c.fillRect(la.x, la.y - su + 3, 2, 1);
  }
}

// ── Nel browser ────────────────────────────────────────────────────────────────────────────────

/**
 * Gli schermi che hanno una scena loro a tutto schermo (il tramonto del titolo, il mare delle
 * isole) o che coprono tutto (il duello): lì il cielo non si vede, e non si disegna. L'officina
 * dei mazzi («editor») è un banco di lavoro con le carte fuori dal mazzo in trasparenza: le stelle
 * ci passavano attraverso, quindi lì il cielo è anche nascosto (gioco.css).
 */
const SENZA_CIELO = new Set(["titolo", "opzioni", "regione", "duello", "editor"]);

/**
 * Monta il cielo dietro al gioco: un canvas fisso sotto `#app`. Si ferma da solo dove non si vede
 * (`SENZA_CIELO`, o la scheda nascosta) e con «riduci movimento» resta un fotogramma fermo.
 */
export function installaCielo(): void {
  const tela = document.createElement("canvas");
  tela.className = "cielo pixel";
  tela.width = LARGHEZZA;
  tela.height = ALTEZZA;
  tela.setAttribute("aria-hidden", "true");
  const ctx = tela.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const fondale = document.createElement("canvas");
  fondale.width = LARGHEZZA;
  fondale.height = ALTEZZA;
  const cf = fondale.getContext("2d");
  if (!cf) return;
  disegnaFondale(cf);
  const scena = nuovaScena();
  document.body.prepend(tela);
  disegnaFotogramma(ctx, fondale, scena, ISTANTE_FERMO);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const inizio = performance.now();
  setInterval(() => {
    if (document.hidden || SENZA_CIELO.has(document.body.dataset.schermo ?? "")) return;
    disegnaFotogramma(ctx, fondale, scena, (performance.now() - inizio) / 1000);
  }, 1000 / FOTOGRAMMI);
}
