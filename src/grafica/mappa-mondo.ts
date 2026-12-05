/** SEGNAPOSTO (lo completa chi fa il mondo): la mappa dell'arcipelago. */
export const MAPPA_LARGHEZZA = 320;
export const MAPPA_ALTEZZA = 240;

/** Dove sta ogni luogo sulla mappa (coordinate nella mappa 320×240). */
export const POSIZIONI: Record<string, { x: number; y: number }> = {};

/** Lo sfondo di ripiego (320×240), per il mondo e per «Scarica il modello». */
export function canvasMappa(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = MAPPA_LARGHEZZA;
  c.height = MAPPA_ALTEZZA;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#2a5a9a";
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/** Il simbolo di ripiego di un luogo (32×32). */
export function canvasIconaLuogo(_id: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e8c84a";
  ctx.fillRect(8, 8, 16, 16);
  return c;
}
