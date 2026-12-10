import type { Tipo } from "../motore/tipi.ts";
import { COLORE } from "../ui/ritratto.ts";

/**
 * Le figure disegnate dal codice in SVG: i simboli dei tipi (sulle carte provvisorie, nei
 * filtri e nelle palestre) e i sigilli, che si sostituiscono con un file in `asset/interfaccia/`
 * (vedi `asset/catalogo.ts` e `schermi/carta-vista.ts`). Le carte, aiuti compresi, non hanno più
 * un disegno del gioco: sono le immagini di chi gioca.
 */

export { COLORE };

/** Il colore di un tipo. */
export function coloreDi(t: Tipo): string {
  return COLORE[t];
}

const GLIFO: Record<Tipo, string> = {
  brace: '<path d="M12 2.5c1.2 4 5.5 5.6 5.5 11.2a5.5 5.5 0 0 1-11 0c0-2.8 1.6-4.6 2.6-6.4.2 1.9 1 2.9 2.1 3.1-.4-3 .3-5.6.8-7.9z"/>',
  germoglio: '<path d="M5 19.5C4.6 10.4 10.6 4.3 20 4.2c.1 9.4-6.3 15.6-15 15.3z"/><path d="M5.5 18.8l8-8" stroke-width="1.6" fill="none"/>',
  pietra: '<path d="M3.5 16.5l3-8.5 6-4 6.5 5.2 1.2 7.8-7.4 3.2z"/><path d="M6.5 8l5 3.5 7.5-2.3M11.5 11.5l.8 8.7" stroke-width="1.2" fill="none"/>',
  tuono: '<path d="M13.5 2 5 13.6h6.2L9.2 22l9.3-13h-6.3l3.3-7z"/>',
  marea: '<path d="M12 2.5c3.9 5.7 6.8 8.8 6.8 12.6a6.8 6.8 0 0 1-13.6 0c0-3.8 2.9-6.9 6.8-12.6z"/>',
  ombra: '<path d="M15.2 3.2a9 9 0 1 0 5.6 13.3A7.6 7.6 0 0 1 15.2 3.2z"/>',
};

/** Il simbolo di un tipo: glifo chiaro su un disco del colore del tipo. */
export function svgTipo(t: Tipo): string {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="${coloreDi(t)}" stroke="#1b1a22" stroke-width="1.6"/><g fill="#fffaf0" stroke="#fffaf0" stroke-linejoin="round" transform="translate(2.4 2.4) scale(.8)">${GLIFO[t]}</g></svg>`;
}

/**
 * I due metalli dei sigilli: [riempimento, bordo]. L'oro è quello della prima traversata; l'argento
 * della Seconda (fase 7, 10/12/2026) è un segno provvisorio, finché non arrivano le immagini.
 */
const METALLO = { oro: ["#e8c84a", "#5a4210"], argento: ["#d3dbe4", "#3f4a58"] } as const;

/** Un sigillo: esagono dorato (o d'argento, quelli della Seconda traversata) con il simbolo del tipo. */
export function svgSigillo(t: Tipo, metallo: keyof typeof METALLO = "oro"): string {
  const [pieno, bordo] = METALLO[metallo];
  const esagono = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    return `${50 + Math.cos(a) * 44},${50 + Math.sin(a) * 44}`;
  }).join(" ");
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="sigillo-svg"><polygon points="${esagono}" fill="${pieno}" stroke="${bordo}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="28" fill="${COLORE[t]}" stroke="${bordo}" stroke-width="4"/><g transform="translate(26 26) scale(2)" fill="#fffaf0" stroke="#fffaf0" stroke-linejoin="round">${GLIFO[t]}</g></svg>`;
}
