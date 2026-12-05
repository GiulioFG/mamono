import { TILE_PER_ID } from "./tile-elenco.ts";

/** SEGNAPOSTO (lo completa chi fa il mondo): il disegno di ripiego delle tessere. */
export const LATO_TILE = 16;

/** La tessera di ripiego disegnata dal codice, per il mondo e per «Scarica il modello». */
export function canvasTile(id: string, lato = LATO_TILE): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = lato;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = TILE_PER_ID[id]?.solido ? "#4a4058" : "#c8b890";
  ctx.fillRect(0, 0, lato, lato);
  return c;
}

/** Disegna una tessera (file in asset/ se c'è, altrimenti il ripiego). */
export function disegnaTile(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, lato: number, _fotogramma = 0): void {
  ctx.drawImage(canvasTile(id), x, y, lato, lato);
}
