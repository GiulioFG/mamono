import type { Creatura } from "../dati/creature.ts";
import type { Tipo } from "../motore/tipi.ts";

/**
 * Ritratti PROVVISORI: una sagoma per creatura, gli occhi e il colore del tipo. Servono a giocare
 * finché non arriva la grafica vera (fase 4); per sostituirli basta cambiare questa funzione,
 * nessun'altra parte del gioco sa com'è fatto un ritratto.
 *
 * Le sagome sono volutamente generiche (gocce, sassi, stelle, nuvole): niente che ricordi creature
 * di altri giochi. Il tuono era nato giallo e con le orecchie a punta, e l'ombra a forma di
 * fantasmino a cupola: cambiati entrambi per questo. Chi aggiunge una sagoma controlli la stessa cosa.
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

/**
 * Sagome in un riquadro 100×100, per id di creatura. Gli occhi stanno sempre intorno a (40,60) e
 * (60,60), quindi ogni corpo deve coprire quella zona. `{chiaro}` diventa una tinta più chiara del
 * colore del tipo (per i dettagli).
 */
const SAGOMA: Record<string, string> = {
  favillo:
    '<path d="M50 8C62 28 82 40 80 64C78 84 64 94 50 94C36 94 22 84 20 64C18 44 36 36 40 22C44 34 48 30 50 8Z"/>',
  tizzone:
    '<rect x="16" y="30" width="68" height="62" rx="20"/>' +
    '<path d="M30 40L40 50L34 58M70 42L62 52L68 62M48 84L52 76L58 80" fill="none" stroke="{chiaro}" stroke-width="3"/>',
  muschietto: '<path d="M50 30C38 8 62 2 66 14C58 16 54 22 50 30Z"/><circle cx="50" cy="62" r="32"/>',
  felcina:
    '<path d="M50 34C46 20 36 12 26 12C30 22 38 30 50 34ZM50 34C50 18 50 8 50 2C56 12 56 24 50 34ZM50 34C54 20 64 12 74 12C70 22 62 30 50 34Z"/>' +
    '<ellipse cx="50" cy="64" rx="30" ry="28"/>',
  grevo: '<polygon points="50,12 84,30 88,70 62,92 28,88 12,58 24,24"/>',
  basaltino: '<polygon points="34,8 66,8 80,28 80,92 20,92 20,28"/><path d="M34 8L42 28H58L66 8" fill="none" stroke="{chiaro}" stroke-width="3"/>',
  scattino:
    '<polyline points="50,30 44,18 54,14 48,2" fill="none" stroke-width="4"/>' +
    '<polygon points="50,28 58,42 74,34 68,50 88,58 70,66 78,84 60,78 50,94 40,78 22,84 30,66 12,58 32,50 26,34 42,42"/>',
  volticchio:
    '<circle cx="50" cy="60" r="28"/>' +
    '<ellipse cx="50" cy="60" rx="46" ry="12" fill="none" stroke="{chiaro}" stroke-width="4" transform="rotate(-18 50 60)"/>',
  ondina: '<path d="M50 10C62 32 80 48 80 66C80 84 66 94 50 94C34 94 20 84 20 66C20 48 38 32 50 10Z"/>',
  corallina:
    '<path d="M30 40V22M30 30L22 22M50 40V12M50 24L58 16M70 40V22M70 30L78 24" fill="none" stroke="{chiaro}" stroke-width="5" stroke-linecap="round"/>' +
    '<ellipse cx="50" cy="66" rx="34" ry="28"/>',
  // Una macchia d'ombra con la coda arricciata (era un fantasmino a cupola: troppo simile a quelli
  // di un gioco famoso, cambiato).
  fosco:
    '<path d="M50 12C72 12 86 32 84 54C82 74 68 86 54 88C62 92 66 98 56 98C44 98 30 92 22 80C12 64 16 38 28 25C34 17 42 12 50 12Z"/>' +
    '<path d="M30 30L22 14L38 24M70 30L78 14L62 24"/>',
  nebbiolo:
    '<path d="M22 84C10 84 8 66 20 62C16 46 34 36 44 44C48 30 70 30 72 46C86 44 94 62 82 70C90 80 80 92 70 86C60 94 44 94 38 86C32 92 22 92 22 84Z"/>',
  vorago:
    '<polygon points="18,30 8,4 34,22" /><polygon points="82,30 92,4 66,22"/><circle cx="50" cy="56" r="40"/>' +
    '<path d="M50 56m-26 0a26 26 0 1 0 52 0a20 20 0 1 0 -40 0a14 14 0 1 0 28 0a8 8 0 1 0 -16 0" fill="none" stroke="{chiaro}" stroke-width="3" opacity=".55"/>',
};

/** Ripiego per una creatura nuova senza sagoma: un cerchio. Meglio di un buco. */
const SAGOMA_DI_RIPIEGO = '<circle cx="50" cy="60" r="32"/>';

export function ritratto(c: Creatura): string {
  const colore = c.ruolo === "boss" ? "#3b2a5c" : COLORE[c.tipo];
  const chiaro = c.ruolo === "boss" ? COLORE[c.tipo] : schiarisci(colore);
  const forma = (SAGOMA[c.id] ?? SAGOMA_DI_RIPIEGO).replaceAll("{chiaro}", chiaro);
  const pupille = c.ruolo === "boss" ? "#ff4d6d" : "#15171f";
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${c.nome}" class="sagoma">
    <g fill="${colore}" stroke="rgba(0,0,0,.35)" stroke-width="3" stroke-linejoin="round">${forma}</g>
    <g fill="#fff"><ellipse cx="40" cy="60" rx="7" ry="8"/><ellipse cx="60" cy="60" rx="7" ry="8"/></g>
    <g fill="${pupille}"><circle cx="41.5" cy="61.5" r="3.6"/><circle cx="61.5" cy="61.5" r="3.6"/></g>
  </svg>`;
}

/** Mescola il colore col bianco al 45%. Accetta solo «#rrggbb». */
function schiarisci(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const canale = (spostamento: number) => {
    const v = (n >> spostamento) & 255;
    return Math.round(v + (255 - v) * 0.45);
  };
  return `rgb(${canale(16)},${canale(8)},${canale(0)})`;
}
