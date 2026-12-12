import { quandoCambia, urlAsset } from "../asset/risorse.ts";
import { PERSONAGGI, spriteDi } from "../avventura/personaggi.ts";
import { celleRitratto, LATO_GRIGLIA } from "./volto-pixel.ts";

/**
 * Il ritratto di un personaggio, nella presentazione del duello e nelle schede delle palestre:
 * `asset/ritratti/<id>` se c'è; altrimenti il mezzo busto a pixel 32×32 che `volto-pixel.ts`
 * calcola dal suo `aspetto` (dal 12/12/2026: prima era un 12×12 a tinte piatte, lo stesso modello
 * ricolorato per tutti), ingrandito a pixel netti.
 *
 * Diventa un data URL a 128 pixel (4 per cella): chi lo mette in pagina ha un <img> come gli altri,
 * e `image-rendering: pixelated` lo tiene netto alle misure multiple di 32.
 */

const N = LATO_GRIGLIA;
/** Il lato del data URL: 4 pixel per cella. */
const LATO_RITRATTO = 128;

/**
 * Il mezzo busto disegnato dal codice su un canvas `lato`×`lato`. I bordi delle celle sono
 * arrotondati al pixel, così anche a una misura che non è multipla di 32 i quadretti restano
 * netti. `null` se `id` non è un personaggio.
 */
export function canvasVolto(id: string, lato = LATO_RITRATTO): HTMLCanvasElement | null {
  const p = PERSONAGGI.find((x) => x.id === spriteDi(id));
  if (!p) return null;
  const celle = celleRitratto(p.aspetto);
  const c = document.createElement("canvas");
  c.width = c.height = lato;
  const ctx = c.getContext("2d")!;
  const bordo = (k: number) => Math.round((k * lato) / N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      ctx.fillStyle = celle[y * N + x];
      ctx.fillRect(bordo(x), bordo(y), bordo(x + 1) - bordo(x), bordo(y + 1) - bordo(y));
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
