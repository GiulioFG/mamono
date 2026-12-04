import type { Creatura } from "../dati/creature.ts";
import type { Tipo } from "../motore/tipi.ts";

/**
 * Ritratti PROVVISORI: una sagoma per tipo, gli occhi e il colore del tipo. Servono a giocare
 * finché non arriva la grafica vera (fase 4); per sostituirli basta cambiare questa funzione,
 * nessun'altra parte del gioco sa com'è fatto un ritratto.
 *
 * Le sagome sono volutamente generiche: niente che ricordi creature di altri giochi (il tuono era
 * nato giallo e con le orecchie a punta, ed è stato cambiato per questo).
 */
export const COLORE: Record<Tipo | "neutro", string> = {
  brace: "#ff7a3d",
  germoglio: "#5cc46b",
  pietra: "#b89b6c",
  tuono: "#5fe0d8",
  marea: "#3f8cf0",
  ombra: "#a079f2",
  neutro: "#8a90a2",
};

/** Sagome in un riquadro 100×100. Gli occhi stanno sempre intorno a (40,60) e (60,60). */
const SAGOMA: Record<Tipo, string> = {
  brace:
    '<path d="M50 8C62 28 82 40 80 64C78 84 64 94 50 94C36 94 22 84 20 64C18 44 36 36 40 22C44 34 48 30 50 8Z"/>',
  germoglio: '<path d="M50 30C38 8 62 2 66 14C58 16 54 22 50 30Z"/><circle cx="50" cy="62" r="32"/>',
  pietra: '<polygon points="50,12 84,30 88,70 62,92 28,88 12,58 24,24"/>',
  // Una scintilla: corpo a stella con un'antenna a zig-zag.
  tuono:
    '<polyline points="50,30 44,18 54,14 48,2" fill="none" stroke-width="4"/>' +
    '<polygon points="50,28 58,42 74,34 68,50 88,58 70,66 78,84 60,78 50,94 40,78 22,84 30,66 12,58 32,50 26,34 42,42"/>',
  marea: '<path d="M50 10C62 32 80 48 80 66C80 84 66 94 50 94C34 94 20 84 20 66C20 48 38 32 50 10Z"/>',
  ombra: '<path d="M18 92L18 50C18 26 33 12 50 12C67 12 82 26 82 50L82 92L71 83L61 92L50 83L39 92L29 83Z"/>',
};

export function ritratto(c: Creatura): string {
  const colore = COLORE[c.tipo];
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${c.nome}" class="sagoma">
    <g fill="${colore}" stroke="rgba(0,0,0,.35)" stroke-width="3" stroke-linejoin="round">${SAGOMA[c.tipo]}</g>
    <g fill="#fff"><ellipse cx="40" cy="60" rx="7" ry="8"/><ellipse cx="60" cy="60" rx="7" ry="8"/></g>
    <g fill="#15171f"><circle cx="41.5" cy="61.5" r="3.6"/><circle cx="61.5" cy="61.5" r="3.6"/></g>
  </svg>`;
}
