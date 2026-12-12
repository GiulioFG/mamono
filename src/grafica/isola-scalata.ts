/**
 * L'isola della mappa della Scalata, disegnata a pixel (12/12/2026, giro «quasi finale»). Prima era
 * un'ellisse verde fatta con due sfumature del CSS: l'unica cosa liscia di tutto lo schermo.
 *
 * È un disegno solo di sfondo: le tappe e le strade ci stanno sopra, messe dallo schermo in
 * percentuale (`scalata.ts`), quindi qui non c'è niente che debba combaciare al pixel con loro.
 * La tela è piccola e il CSS la ingrandisce senza sfumarla (`.sc-mare` in scalata.css): un punto
 * della tela sono 4 px dello schermo (`PASSO_ISOLA`), sempre. Per questo le misure della tela si
 * prendono dal riquadro della mappa: su un telefono è alta e stretta, e una tela fissa stirata a
 * riempirla darebbe quadretti rettangolari.
 *
 * Tre terre, una per isola della run: il prato, l'autunno, la neve. Salendo cambia il paesaggio, e
 * si capisce a colpo d'occhio a che punto sei. Niente dado: il rumore è una funzione di x e y, così
 * la stessa isola è sempre lo stesso disegno (i test lo controllano su un contesto finto).
 */

/** Quanti px dello schermo è largo un punto della tela. */
export const PASSO_ISOLA = 4;
/** La tela quando il riquadro non ha ancora una misura (e nei test). */
export const LARGHEZZA_ISOLA = 170;
export const ALTEZZA_ISOLA = 140;

/**
 * Dove stanno le tappe nella mappa, in frazioni del riquadro: le tre colonne, la riga del boss in
 * cima e la partenza in fondo. Lo schermo (`posto` in scalata.ts) le mette qui, e il disegno ci
 * costruisce intorno: lo scoglio sotto il boss, il pontile sotto la partenza, niente alberi sotto
 * le colonne. Una fonte sola, così se si sposta una tappa si sposta anche la terra sotto.
 */
export const COLONNE_TAPPE = [0.23, 0.5, 0.77] as const;
export const ALTEZZA_BOSS = 0.12;
export const ALTEZZA_PARTENZA = 0.92;

/** Quel poco del contesto 2D che il disegno usa: i test ci passano un contesto finto. */
export interface PennelloIsola {
  fillStyle: string | CanvasGradient | CanvasPattern;
  fillRect(x: number, y: number, w: number, h: number): void;
}

interface Terra {
  nome: string;
  /** Il mare dall'alto al basso: tre fasce. */
  mare: [string, string, string];
  /** L'acqua bassa intorno all'isola e la schiuma sulla riva. */
  bassofondo: string;
  schiuma: string;
  /** La riva: in luce e in ombra. */
  riva: [string, string];
  /** Il suolo: in luce, di base, in ombra. */
  suolo: [string, string, string];
  /** Gli alberi (o i cristalli, sulla neve): chioma in luce, chioma in ombra, tronco. */
  chioma: [string, string];
  tronco: string;
  /** I sassi: in luce e in ombra. */
  sasso: [string, string];
}

const NERO = "#0a061e";

/** Le tre terre, nell'ordine delle isole della run. */
export const TERRE: readonly Terra[] = [
  {
    nome: "prato",
    mare: ["#241a52", "#1d1546", "#171039"],
    bassofondo: "#3a3f8c",
    schiuma: "#8f9fe0",
    riva: ["#ead9a4", "#c2a970"],
    suolo: ["#6fbf6a", "#4a9a55", "#357a48"],
    chioma: ["#3f8f4a", "#245f38"],
    tronco: "#6a4226",
    sasso: ["#c9c2d8", "#857c9c"],
  },
  {
    nome: "autunno",
    mare: ["#2a1a4c", "#211442", "#190f36"],
    bassofondo: "#4a3a86",
    schiuma: "#a79be0",
    riva: ["#e6c79a", "#b8935e"],
    suolo: ["#d9a04a", "#b97a34", "#8f5626"],
    chioma: ["#e0623a", "#a83a2a"],
    tronco: "#5a3320",
    sasso: ["#d6c8b8", "#8f7c6c"],
  },
  {
    nome: "neve",
    mare: ["#1c1a56", "#16144a", "#100e3c"],
    bassofondo: "#3a5aa8",
    schiuma: "#bfe0ff",
    riva: ["#dfe8f6", "#a9b8d6"],
    suolo: ["#f4f8ff", "#d3def2", "#a8b8dc"],
    chioma: ["#9fe0f0", "#5a9ac8"],
    tronco: "#4a5a8a",
    sasso: ["#b9a7dd", "#6a5a9a"],
  },
];

/** La terra di un'isola: oltre la terza si ricomincia (la Scalata del giorno ha un'isola sola). */
export function terraDi(isola: number): Terra {
  return TERRE[((Math.trunc(isola) % TERRE.length) + TERRE.length) % TERRE.length];
}

/** Un numero fra 0 e 1 che dipende solo da x, y e dal seme: sempre lo stesso. */
function rumore(x: number, y: number, seme: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seme, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** La tela su cui si disegna: le sue misure, il centro dell'isola e i suoi due raggi. */
interface Tela {
  larga: number;
  alta: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

function telaDi(larga: number, alta: number): Tela {
  // L'isola tiene dentro le tre colonne delle tappe con le loro scritte, e lascia mare in cima
  // (lo scoglio del boss) e in fondo (il pontile).
  return { larga, alta, cx: larga / 2, cy: alta * 0.52, rx: larga * 0.4, ry: alta * 0.34 };
}

/**
 * Quanto è lontano un punto dal centro dell'isola, in «raggi»: 1 è la riva. L'isola è un'ellisse
 * squadrata (esponente 3: più terra negli angoli, dove stanno le tappe di lato) e la riva non è
 * pulita: tre onde lungo il giro la fanno rientrare e sporgere, diverse per ogni isola.
 */
function distanza(x: number, y: number, isola: number, a: Tela): number {
  const dx = (x + 0.5 - a.cx) / a.rx;
  const dy = (y + 0.5 - a.cy) / a.ry;
  const giro = Math.atan2(dy, dx);
  const onda = 1 + 0.045 * Math.sin(3 * giro + isola * 1.7) + 0.03 * Math.sin(5 * giro + 1.1 + isola) + 0.02 * Math.sin(9 * giro + 2.3);
  return Math.cbrt(Math.abs(dx) ** 3 + Math.abs(dy) ** 3) / onda;
}

/** Il colore di un punto: mare, acqua bassa, schiuma, riva o suolo. */
function colore(x: number, y: number, isola: number, t: Terra, a: Tela): string {
  const d = distanza(x, y, isola, a);
  const scacco = (x + y) % 2 === 0;
  if (d > 1.3) {
    // Il mare: tre fasce col retino sul confine, e qualche trattino di onda.
    const f = y / a.alta;
    const fascia = f < 0.36 ? 0 : f < 0.7 ? 1 : 2;
    const vicino = (f > 0.33 && f < 0.36) || (f > 0.67 && f < 0.7);
    if (rumore(x >> 2, y, 7 + isola) > 0.972 && y % 3 === 0) return t.bassofondo;
    return t.mare[vicino && scacco ? Math.min(2, fascia + 1) : fascia];
  }
  if (d > 1.17) return d > 1.25 && scacco ? t.mare[1] : t.bassofondo;
  if (d > 1.1) return scacco || rumore(x, y, 3) > 0.7 ? t.schiuma : t.bassofondo;
  // In luce in alto a sinistra, in ombra in basso a destra: come tutto il resto del gioco.
  const inOmbra = (x - a.cx) / a.rx + (y - a.cy) / a.ry > 0;
  if (d > 1.03) return inOmbra ? t.riva[1] : t.riva[0];
  if (d > 0.99) return scacco ? t.riva[inOmbra ? 1 : 0] : t.suolo[2];
  // Il suolo a chiazze di 4 px: quasi tutto di base, un po' di luce e un po' d'ombra.
  const r = rumore(x >> 2, y >> 2, 11 + isola);
  if (r < 0.16) return t.suolo[0];
  if (r > 0.8) return t.suolo[2];
  return r > 0.7 && scacco ? t.suolo[2] : t.suolo[1];
}

/** Un albero (o un cristallo): chioma di 5×4 con gli angoli smussati, tronco e ombra a terra. */
function albero(c: PennelloIsola, x: number, y: number, t: Terra): void {
  c.fillStyle = NERO;
  c.fillRect(x, y - 1, 5, 6);
  c.fillRect(x - 1, y, 7, 4);
  c.fillStyle = t.chioma[1];
  c.fillRect(x, y, 5, 4);
  c.fillStyle = t.chioma[0];
  c.fillRect(x, y, 3, 2);
  c.fillRect(x + 1, y - 1 + 1, 1, 1);
  c.fillStyle = NERO;
  c.fillRect(x + 1, y + 4, 3, 3);
  c.fillStyle = t.tronco;
  c.fillRect(x + 2, y + 4, 1, 2);
}

/** Un sasso di 4×3 col suo riflesso. */
function sasso(c: PennelloIsola, x: number, y: number, t: Terra): void {
  c.fillStyle = NERO;
  c.fillRect(x, y, 5, 4);
  c.fillStyle = t.sasso[1];
  c.fillRect(x + 1, y + 1, 3, 2);
  c.fillStyle = t.sasso[0];
  c.fillRect(x + 1, y + 1, 2, 1);
}

/**
 * Sotto una colonna di tappe (tassello e scritte, una decina di punti per parte): lì niente alberi
 * né sassi, che finirebbero mezzi nascosti.
 */
function sottoUnaTappa(x: number, a: Tela): boolean {
  return COLONNE_TAPPE.some((cx) => Math.abs(x - cx * a.larga) < 11);
}

/**
 * Disegna l'isola su tutta la tela: mare, acqua bassa, riva, suolo, poi lo scoglio del boss in
 * cima, il pontile della partenza in fondo, alberi e sassi. `larga` e `alta` sono le misure della
 * tela in punti (quelle del riquadro divise per `PASSO_ISOLA`).
 */
export function disegnaIsolaScalata(c: PennelloIsola, isola: number, larga = LARGHEZZA_ISOLA, alta = ALTEZZA_ISOLA): void {
  const t = terraDi(isola);
  const n = ((Math.trunc(isola) % TERRE.length) + TERRE.length) % TERRE.length;
  const a = telaDi(larga, alta);
  const cx = Math.round(a.cx);
  // Il fondo, riga per riga, unendo i punti vicini dello stesso colore in un rettangolo solo.
  for (let y = 0; y < alta; y++) {
    let da = 0;
    let tinta = colore(0, y, n, t, a);
    for (let x = 1; x <= larga; x++) {
      const qui = x < larga ? colore(x, y, n, t, a) : "";
      if (qui === tinta) continue;
      c.fillStyle = tinta;
      c.fillRect(da, y, x - da, 1);
      da = x;
      tinta = qui;
    }
  }

  // L'isolotto del boss, in cima: una piccola terra a parte, con la sua riva e il suo suolo.
  // Sei fasce, strette ai capi e larghe in mezzo. (Tutto di sasso chiaro sembrava una nuvola.)
  const sy = Math.round(alta * ALTEZZA_BOSS) - 6;
  const scoglio: Array<[number, number]> = [
    [0, 22],
    [2, 30],
    [4, 34],
    [6, 34],
    [8, 30],
    [10, 22],
  ];
  c.fillStyle = NERO;
  for (const [dy, w] of scoglio) c.fillRect(cx - w / 2 - 1, sy + dy - 1, w + 2, 4);
  for (const [dy, w] of scoglio) {
    c.fillStyle = t.riva[1];
    c.fillRect(cx - w / 2, sy + dy, w, 2);
    c.fillStyle = t.riva[0];
    c.fillRect(cx - w / 2, sy + dy, Math.floor(w * 0.55), 2);
    if (dy === 0 || dy === 10) continue;
    c.fillStyle = dy === 8 ? t.suolo[2] : t.suolo[1];
    c.fillRect(cx - w / 2 + 3, sy + dy, w - 6, 2);
    if (dy === 2) {
      c.fillStyle = t.suolo[0];
      c.fillRect(cx - w / 2 + 3, sy + dy, Math.floor(w * 0.5), 1);
    }
  }
  // Il sentiero che ci sale: gradini chiari fra lo scoglio e la riva dell'isola.
  c.fillStyle = t.riva[0];
  for (let y = sy + 14; y < a.cy - a.ry; y += 2) c.fillRect(cx - 2, y, 4, 1);

  // Il pontile della partenza, in fondo: assi di legno dalla riva fin sotto la bandiera.
  const py = Math.round(a.cy + a.ry) - 1;
  const fine = Math.min(alta - 2, Math.round(alta * ALTEZZA_PARTENZA) + 6);
  // È più largo del tassello della bandiera che gli sta sopra (10 punti): sporge dai due lati.
  c.fillStyle = NERO;
  c.fillRect(cx - 9, py, 18, fine - py + 1);
  for (let y = py + 1; y < fine; y += 3) {
    c.fillStyle = "#a8703e";
    c.fillRect(cx - 8, y, 16, 2);
    c.fillStyle = "#c98a52";
    c.fillRect(cx - 8, y, 6, 1);
    c.fillStyle = "#6a4226";
    c.fillRect(cx - 8, y + 2, 16, 1);
  }

  // Alberi e sassi: una griglia larga, e in ogni casella il rumore decide se e cosa.
  for (let gy = Math.round(a.cy - a.ry); gy < a.cy + a.ry - 8; gy += 9) {
    for (let gx = Math.round(a.cx - a.rx); gx < a.cx + a.rx - 6; gx += 8) {
      const r = rumore(gx, gy, 23 + n);
      if (r > 0.6) continue;
      const x = gx + Math.floor(rumore(gx, gy, 31) * 4);
      const y = gy + Math.floor(rumore(gx, gy, 37) * 4);
      if (sottoUnaTappa(x + 2, a) || distanza(x + 2, y + 3, n, a) > 0.9) continue;
      if (r < 0.44) albero(c, x, y, t);
      else sasso(c, x, y, t);
    }
  }
}

// ── Nel browser ────────────────────────────────────────────────────────────────────────────────

/**
 * Mette la tela dell'isola in fondo alla mappa (`.sc-mappa`), sotto strade e tappe, e la ridisegna
 * quando il riquadro cambia misura (il telefono girato, la finestra allargata). La prima misura
 * arriva dallo stesso osservatore: quando la schermata si monta il riquadro è ancora largo zero.
 * L'osservatore non va staccato a mano: sparisce con la tela quando la schermata viene tolta.
 */
export function installaIsolaScalata(mappa: HTMLElement, isola: number): void {
  const tela = document.createElement("canvas");
  tela.className = "sc-mare pixel";
  tela.setAttribute("aria-hidden", "true");
  const ctx = tela.getContext("2d");
  if (!ctx) return;
  const disegna = (): void => {
    const larga = mappa.clientWidth ? Math.max(60, Math.round(mappa.clientWidth / PASSO_ISOLA)) : LARGHEZZA_ISOLA;
    const alta = mappa.clientHeight ? Math.max(80, Math.round(mappa.clientHeight / PASSO_ISOLA)) : ALTEZZA_ISOLA;
    if (tela.width === larga && tela.height === alta && tela.dataset.fatta) return;
    tela.width = larga;
    tela.height = alta;
    tela.dataset.fatta = "1";
    disegnaIsolaScalata(ctx, isola, larga, alta);
  };
  disegna();
  mappa.prepend(tela);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(disegna).observe(mappa);
}
