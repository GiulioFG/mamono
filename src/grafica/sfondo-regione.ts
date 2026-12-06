import { quandoCambia } from "../asset/risorse.ts";
import { POSTI, type Regione } from "../avventura/regioni.ts";
import { coloreDi } from "./icone.ts";

/**
 * Lo sfondo di ripiego della mappa di una regione, finché in `asset/regioni/` non c'è il disegno
 * vero: il mare di notte e un'isola per ogni palestra, col colore del suo tipo, più quella del
 * campione in oro. Le isole stanno sotto i pulsanti (`POSTI` di `regioni.ts`), così il modello che
 * l'Officina fa scaricare dice già dove va ogni cosa.
 *
 * Lo stesso disegno serve due volte: in piccolo come immagine della schermata (`urlSfondoRegione`,
 * fatto una volta e ricordato) e alla misura consigliata come modello da ridisegnare.
 */

/** Un dado col seme: onde e scogli uguali a ogni disegno. */
function dado(seme: number): () => number {
  let s = seme >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function isola(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, colore: string): void {
  // L'alone sull'acqua, poi la costa scura e la cima chiara un po' più in su.
  const alone = ctx.createRadialGradient(x, y, 0, x, y, rx * 1.7);
  alone.addColorStop(0, `${colore}66`);
  alone.addColorStop(1, `${colore}00`);
  ctx.fillStyle = alone;
  ctx.fillRect(x - rx * 1.7, y - rx * 1.7, rx * 3.4, rx * 3.4);
  ctx.fillStyle = "#0c0f26";
  ctx.beginPath();
  ctx.ellipse(x, y + ry * 0.12, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colore;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(x, y - ry * 0.05, rx * 0.88, ry * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(x - rx * 0.2, y - ry * 0.3, rx * 0.45, ry * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Disegna lo sfondo di `r` su un contesto `w`×`h` (meglio in 4:3, come la mappa vera). */
export function disegnaSfondoRegione(ctx: CanvasRenderingContext2D, w: number, h: number, r: Regione): void {
  const mare = ctx.createLinearGradient(0, 0, 0, h);
  mare.addColorStop(0, "#1d2556");
  mare.addColorStop(1, "#080a1c");
  ctx.fillStyle = mare;
  ctx.fillRect(0, 0, w, h);

  // Le onde: trattini chiari sparsi, sempre negli stessi posti.
  const caso = dado(r.id.length * 97 + r.id.charCodeAt(0));
  ctx.fillStyle = "rgba(140,170,240,0.18)";
  const lato = Math.max(1, Math.round(w / 300));
  for (let i = 0; i < 140; i++) {
    const x = caso() * w;
    const y = caso() * h;
    ctx.fillRect(Math.round(x), Math.round(y), lato * (3 + Math.round(caso() * 6)), lato);
  }

  const k = Math.min(w, h);
  r.palestre.forEach((_, i) => {
    const p = POSTI.palestre[i];
    isola(ctx, (p.x / 100) * w, (p.y / 100) * h, k * 0.24, k * 0.15, coloreDi(r.tipi[i]));
  });
  const c = POSTI.campione;
  isola(ctx, (c.x / 100) * w, (c.y / 100) * h, k * (r.palestre.length ? 0.18 : 0.26), k * (r.palestre.length ? 0.11 : 0.16), "#e8c84a");
}

const CACHE = new Map<string, string>();
quandoCambia(() => CACHE.clear());

/**
 * Lo sfondo come immagine (data URL), largo quanto lo schermo in pixel VERI (larghezza per
 * densità), fra 600 e 1600. A 600×450 fisso, come prima, sugli schermi ad alta densità la mappa si
 * allargava quattro volte e veniva sfocata. In JPEG: è tutto opaco (il mare copre la tela), e un
 * PNG così grande si codificava in un tempo che si vedeva. Uno per regione e per misura: se la
 * finestra cambia, la regione dopo si ridisegna alla misura nuova.
 */
export function urlSfondoRegione(r: Regione): string {
  const w = Math.round(Math.min(1600, Math.max(600, innerWidth * (devicePixelRatio || 1))));
  const chiave = `${r.id}@${w}`;
  const noto = CACHE.get(chiave);
  if (noto) return noto;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = Math.round((w * 3) / 4);
  disegnaSfondoRegione(c.getContext("2d")!, c.width, c.height, r);
  const url = c.toDataURL("image/jpeg", 0.9);
  CACHE.set(chiave, url);
  return url;
}
