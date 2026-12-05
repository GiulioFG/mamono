import { immagine, quandoCambia, urlAsset } from "../asset/risorse.ts";
import { PERSONAGGI, spriteDi } from "../avventura/personaggi.ts";
import { LATO_SPRITE, foglioPersonaggio } from "./sprite.ts";

/**
 * Il ritratto di un personaggio per dialoghi e duelli: `asset/ritratti/<id>` se c'è; altrimenti
 * il riquadro di fronte dello sprite (il foglio in asset/ se c'è, se no quello del codice),
 * tagliato su testa e spalle e ingrandito a pixel netti.
 *
 * L'ingrandimento si fa su un canvas e diventa un data URL: così il ritratto è un <img> come gli
 * altri e chi lo mette in pagina non deve sapere niente di canvas. 96 pixel bastano per i
 * riquadri dei dialoghi; più grande lo scala il CSS, e `image-rendering: pixelated` lo tiene netto.
 */

const LATO_RITRATTO = 96;
const CACHE = new Map<string, string>();
quandoCambia(() => CACHE.clear());

function attr(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function volto(id: string): string {
  const noto = CACHE.get(id);
  if (noto) return noto;
  const c = document.createElement("canvas");
  c.width = c.height = LATO_RITRATTO;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const img = immagine(`personaggi/${id}`);
  // Se il file c'è ma non ha finito di caricarsi, si mostra il ripiego e non lo si ricorda:
  // la prossima volta il ritratto userà il file vero.
  const definitivo = img !== null || urlAsset(`personaggi/${id}`) === null;
  if (img && img.naturalWidth * 2 !== img.naturalHeight) {
    const s = Math.min(LATO_RITRATTO / img.naturalWidth, LATO_RITRATTO / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    ctx.drawImage(img, (LATO_RITRATTO - w) / 2, (LATO_RITRATTO - h) / 2, w, h);
  } else {
    const sorgente: CanvasImageSource = img ?? foglioPersonaggio(id);
    const f = img ? img.naturalWidth / 2 : LATO_SPRITE;
    // Testa e spalle: 12/16 del riquadro, dalla seconda riga, centrati.
    const m = f / LATO_SPRITE;
    ctx.drawImage(sorgente, 2 * m, 1 * m, 12 * m, 12 * m, 0, 0, LATO_RITRATTO, LATO_RITRATTO);
  }
  const url = c.toDataURL();
  if (definitivo) CACHE.set(id, url);
  return url;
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
