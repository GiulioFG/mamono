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
  cenerino:
    '<circle cx="38" cy="30" r="9"/><circle cx="54" cy="24" r="11"/><circle cx="66" cy="33" r="8"/>' +
    '<circle cx="50" cy="62" r="31"/>' +
    '<path d="M28 74L36 70L34 80M66 76L72 70L74 78" fill="none" stroke="{chiaro}" stroke-width="3"/>',
  ghiandino:
    '<ellipse cx="50" cy="66" rx="28" ry="29"/>' +
    '<path d="M18 48C18 24 82 24 82 48Z" fill="{chiaro}"/><rect x="46" y="12" width="8" height="16" rx="3"/>' +
    '<path d="M28 40H72M34 32H66" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="2"/>',
  ciottolo:
    '<ellipse cx="50" cy="62" rx="38" ry="27"/><ellipse cx="14" cy="86" rx="8" ry="6"/><ellipse cx="86" cy="88" rx="7" ry="5"/>' +
    '<path d="M30 46Q50 38 70 46" fill="none" stroke="{chiaro}" stroke-width="3"/>',
  nembino:
    '<polygon points="46,76 58,76 52,86 62,86 42,100 48,88 38,88" fill="{chiaro}"/>' +
    '<path d="M24 78C12 78 10 60 22 56C22 40 40 32 50 40C58 28 80 32 80 50C92 52 92 78 78 78Z"/>',
  medusella:
    '<path d="M28 68Q24 80 30 90M40 68Q44 82 38 96M60 68Q56 82 62 96M72 68Q76 80 70 90" fill="none" stroke="{chiaro}" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M16 70C16 30 84 30 84 70Q67 64 50 70Q33 64 16 70Z"/>',
  penombra:
    '<polygon points="50,6 62,44 94,58 62,72 50,98 38,72 6,58 38,44"/>' +
    '<circle cx="50" cy="58" r="20" fill="none" stroke="{chiaro}" stroke-width="2" opacity=".5"/>',
  fornace:
    '<polygon points="10,96 34,28 66,28 90,96"/>' +
    '<path d="M34 28Q50 14 66 28M40 28L36 44M58 28L64 46M50 28V38" fill="none" stroke="#ffb347" stroke-width="4" stroke-linecap="round"/>',
  tempestra:
    '<polygon points="8,40 22,52 12,56 26,70 4,62 14,58" /><polygon points="92,40 78,52 88,56 74,70 96,62 86,58"/>' +
    '<circle cx="50" cy="58" r="38"/>' +
    '<path d="M50 58m-24 0a24 24 0 1 1 48 0a18 18 0 1 1 -36 0a12 12 0 1 1 24 0" fill="none" stroke="{chiaro}" stroke-width="3" opacity=".55"/>',
  vorago:
    '<polygon points="18,30 8,4 34,22" /><polygon points="82,30 92,4 66,22"/><circle cx="50" cy="56" r="40"/>' +
    '<path d="M50 56m-26 0a26 26 0 1 0 52 0a20 20 0 1 0 -40 0a14 14 0 1 0 28 0a8 8 0 1 0 -16 0" fill="none" stroke="{chiaro}" stroke-width="3" opacity=".55"/>',
};

/** Ripiego per una creatura nuova senza sagoma: un cerchio. Meglio di un buco. */
const SAGOMA_DI_RIPIEGO = '<circle cx="50" cy="60" r="32"/>';

/** Colore scuro del corpo dei boss, uno per boss (il dettaglio chiaro è il colore del tipo). */
const CORPO_BOSS: Record<string, string> = { vorago: "#3b2a5c", fornace: "#4a2418", tempestra: "#1d3a4a" };

/**
 * Le forme evolute non hanno una sagoma propria: usano quella da cui vengono, più scura, con un
 * alone e due scintille. Si riconoscono a colpo d'occhio, ed è un ritratto in meno da disegnare.
 */
const SEGNO_EVOLUZIONE =
  '<circle cx="50" cy="56" r="46" fill="{chiaro}" opacity=".16" stroke="none"/>' +
  '<path d="M14 8L17 17L26 20L17 23L14 32L11 23L2 20L11 17ZM86 4L88 11L95 13L88 15L86 22L84 15L77 13L84 11Z" fill="{chiaro}" stroke="none"/>';

export function ritratto(c: Creatura): string {
  const boss = c.ruolo === "boss";
  const evoluta = c.evoluzioneDi !== undefined;
  const colore = boss ? (CORPO_BOSS[c.id] ?? "#3b2a5c") : evoluta ? scurisci(COLORE[c.tipo]) : COLORE[c.tipo];
  const chiaro = boss ? COLORE[c.tipo] : schiarisci(COLORE[c.tipo]);
  const sagoma = SAGOMA[c.id] ?? (evoluta ? SAGOMA[c.evoluzioneDi!] : undefined) ?? SAGOMA_DI_RIPIEGO;
  const forma = ((evoluta ? SEGNO_EVOLUZIONE : "") + sagoma).replaceAll("{chiaro}", chiaro);
  const pupille = boss ? "#ff4d6d" : "#15171f";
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

/** Mescola il colore col nero al 30%, per il corpo delle forme evolute. Accetta solo «#rrggbb». */
function scurisci(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const canale = (spostamento: number) => Math.round(((n >> spostamento) & 255) * 0.7);
  return `rgb(${canale(16)},${canale(8)},${canale(0)})`;
}
