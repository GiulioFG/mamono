import type { Direzione } from "../avventura/partita.ts";
import { personaggio } from "../avventura/personaggi.ts";

/**
 * SEGNAPOSTO (lo completa chi fa il mondo): gli sprite dei personaggi.
 *
 * Foglio standard: 2 colonne (passo 1, passo 2) × 4 righe (giù, su, sinistra, destra), riquadri
 * LATO_SPRITE×LATO_SPRITE. Un file in `asset/personaggi/<id>.png` con proporzioni 1:2 è un foglio
 * così; con altre proporzioni è una figura ferma uguale in tutte le direzioni.
 */
export const LATO_SPRITE = 16;
export const RIGHE: Direzione[] = ["giu", "su", "sinistra", "destra"];

/** Il foglio di ripiego disegnato dal codice (32×64), per il mondo e per «Scarica il modello». */
export function foglioPersonaggio(id: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = LATO_SPRITE * 2;
  c.height = LATO_SPRITE * 4;
  const ctx = c.getContext("2d")!;
  const a = personaggio(id).aspetto;
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = a.maglia;
      ctx.fillRect(k * 16 + 4, r * 16 + 6, 8, 8);
      ctx.fillStyle = a.pelle;
      ctx.fillRect(k * 16 + 5, r * 16 + 1, 6, 5);
    }
  }
  return c;
}

/** Disegna un personaggio (file in asset/ se c'è, altrimenti il ripiego). */
export function disegnaPersonaggio(
  ctx: CanvasRenderingContext2D,
  id: string,
  direzione: Direzione,
  passo: 0 | 1,
  x: number,
  y: number,
  lato: number,
): void {
  const f = foglioPersonaggio(id);
  ctx.drawImage(f, passo * LATO_SPRITE, RIGHE.indexOf(direzione) * LATO_SPRITE, LATO_SPRITE, LATO_SPRITE, x, y, lato, lato);
}
