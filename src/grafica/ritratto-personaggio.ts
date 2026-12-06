import { quandoCambia, urlAsset } from "../asset/risorse.ts";
import { PERSONAGGI, spriteDi, type Aspetto } from "../avventura/personaggi.ts";

/**
 * Il ritratto di un personaggio, nella presentazione del duello e nelle schede delle palestre:
 * `asset/ritratti/<id>` se c'è; altrimenti un mezzo busto a pixel disegnato qui dal suo `aspetto`
 * (pelle, capelli, maglia, cappello), ingrandito a pixel netti.
 *
 * Il mezzo busto viene dalla figura di fronte degli sprite che camminavano nel mondo (tolti il
 * 06/12/2026 col movimento): è rimasto solo lui, perché un volto serve ancora e cambiare faccia a
 * tutti gli sfidanti non era fra le cose chieste. Lo disegna un modello a lettere ricolorato per
 * ognuno, col contorno aggiunto dal codice: così cappelli e capelli lunghi hanno il loro bordo
 * senza un disegno per ogni combinazione.
 *
 * Diventa un data URL: chi lo mette in pagina ha un <img> come gli altri. 96 pixel bastano; più
 * grande lo scala il CSS, e `image-rendering: pixelated` lo tiene netto.
 */

const LATO_RITRATTO = 96;
const LATO_MODELLO = 16;
/** Il contorno: quasi nero, con un filo di viola (il tono dei riquadri del gioco). */
const INCHIOSTRO = "#1b1626";
const SCARPE = "#3b2a24";

// Lettere della tavolozza (vedi `tavolozza`):
//   c C g  cima della testa: cappello se c'è, altrimenti capelli (C ombra, g riflesso)
//   B      fascia: l'ombra del cappello, o la frangia
//   b      tesa del cappello fuori dalla testa (senza cappello non c'è)
//   h      capelli;  l  capelli lunghi fuori dalla sagoma (senza capelli lunghi non ci sono)
//   n      sulle spalle: capelli lunghi in ombra, o la maglia in ombra
//   s S e  pelle, pelle in ombra, occhi
//   m M    maglia, maglia in ombra;  p pantaloni;  f scarpe
const DI_FRONTE = [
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

function rgb(colore: string): [number, number, number] {
  const n = parseInt(colore.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Il colore a metà strada verso `b` (t = 0 → a, t = 1 → b). Solo «#rrggbb». */
function verso(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
// Le ombre virano al viola notte invece che al nero: su colori saturi il nero «sporca» il pixel art.
const scuro = (c: string, t: number) => verso(c, "#1b1430", t);
const chiaro = (c: string, t: number) => verso(c, "#ffffff", t);

function tavolozza(a: Aspetto): Record<string, string | null> {
  const cima = a.cappello ?? a.capelli;
  return {
    c: cima,
    C: scuro(cima, 0.3),
    g: chiaro(cima, 0.35),
    B: a.cappello ? scuro(a.cappello, 0.35) : a.capelli,
    b: a.cappello ? scuro(a.cappello, 0.35) : null,
    h: a.capelli,
    l: a.lunghi ? a.capelli : null,
    n: a.lunghi ? scuro(a.capelli, 0.3) : scuro(a.maglia, 0.28),
    s: a.pelle,
    S: scuro(a.pelle, 0.22),
    e: INCHIOSTRO,
    m: a.maglia,
    M: scuro(a.maglia, 0.28),
    p: a.pantaloni,
    f: SCARPE,
  };
}

/**
 * La figura di fronte, 16×16, come colori per cella (null = trasparente), col contorno: ogni cella
 * vuota che tocca di lato una piena diventa inchiostro. Pura (niente canvas): la prova un test.
 */
export function figuraDiFronte(a: Aspetto): Array<string | null> {
  const tav = tavolozza(a);
  const celle: Array<string | null> = DI_FRONTE.flatMap((riga) => [...riga].map((k) => tav[k] ?? null));
  const pieno = (x: number, y: number) => x >= 0 && y >= 0 && x < LATO_MODELLO && y < LATO_MODELLO && celle[y * LATO_MODELLO + x] !== null;
  return celle.map((c, i) => {
    if (c) return c;
    const x = i % LATO_MODELLO;
    const y = Math.floor(i / LATO_MODELLO);
    return pieno(x - 1, y) || pieno(x + 1, y) || pieno(x, y - 1) || pieno(x, y + 1) ? INCHIOSTRO : null;
  });
}

/**
 * Il mezzo busto disegnato dal codice su un canvas `lato`×`lato`: testa e spalle, 12×12 celle dalla
 * seconda riga. I bordi delle celle sono arrotondati al pixel, così anche a una misura che non è
 * multipla di 12 (il modello dell'Officina è 128) i quadretti restano netti. `null` se `id` non è un
 * personaggio.
 */
export function canvasVolto(id: string, lato = LATO_RITRATTO): HTMLCanvasElement | null {
  const p = PERSONAGGI.find((x) => x.id === spriteDi(id));
  if (!p) return null;
  const figura = figuraDiFronte(p.aspetto);
  const c = document.createElement("canvas");
  c.width = c.height = lato;
  const ctx = c.getContext("2d")!;
  const bordo = (k: number) => Math.round((k * lato) / 12);
  for (let y = 1; y < 13; y++) {
    for (let x = 2; x < 14; x++) {
      const col = figura[y * LATO_MODELLO + x];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(bordo(x - 2), bordo(y - 1), bordo(x - 1) - bordo(x - 2), bordo(y) - bordo(y - 1));
    }
  }
  return c;
}

const CACHE = new Map<string, string>();
quandoCambia(() => CACHE.clear());

/** Il mezzo busto come data URL, fatto una volta per personaggio. */
function volto(id: string): string {
  const noto = CACHE.get(id);
  if (noto) return noto;
  const url = canvasVolto(id)?.toDataURL() ?? "";
  CACHE.set(id, url);
  return url;
}

function attr(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Il ritratto come HTML (un <img>, o l'iniziale per un id che non è un personaggio). */
export function htmlRitrattoPersonaggio(id: string, classe = ""): string {
  const sid = spriteDi(id);
  const p = PERSONAGGI.find((x) => x.id === sid);
  const nome = attr(p?.nome ?? sid);
  const url = urlAsset(`ritratti/${sid}`);
  if (url) return `<img class="ritratto-personaggio ${classe}" src="${url}" alt="${nome}" draggable="false">`;
  if (!p) return `<span class="ritratto-personaggio ${classe}" style="display:grid;place-items:center;font-weight:800">${nome.slice(0, 1)}</span>`;
  return `<img class="ritratto-personaggio ritratto-pixel ${classe}" src="${volto(sid)}" alt="${nome}" draggable="false" style="image-rendering:pixelated">`;
}
