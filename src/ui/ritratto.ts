import { CREATURE, type Creatura } from "../dati/creature.ts";
import type { Tipo } from "../motore/tipi.ts";

/**
 * I ritratti delle creature, disegnati dal codice in SVG. Nessun'altra parte del gioco sa com'è fatto
 * un ritratto: per cambiare la grafica si cambia solo questo file.
 *
 * Ogni ritratto è fatto di strati, dal fondo:
 *   ombra a terra → aureola e cresta della suprema → ornamento d'evoluzione (dietro) → corpo con
 *   gradiente → dettagli → riflesso → occhi e bocca → ornamento d'evoluzione (davanti).
 * Il corpo sta nel gruppo `.corpo` (respira) e gli occhi in `.occhi` (sbattono le palpebre): le
 * animazioni sono in `stile.css`, così si spengono da sole con «riduci movimento».
 *
 * ORIGINALITÀ. Le sagome sono volutamente cose (gocce, sassi, stelle, nuvole, ghiande), non animali
 * riconoscibili, e niente deve ricordare creature di altri giochi. Il tuono era nato giallo con le
 * orecchie a punta e l'ombra un fantasmino a cupola: cambiati entrambi per questo. Chi aggiunge o
 * ritocca una sagoma controlli la stessa cosa.
 *
 * Coordinate: un riquadro 100×100 con il suolo a y≈96. Gli occhi stanno intorno a (40,60) e (60,60),
 * quindi ogni corpo deve coprire quella zona. Segnaposto nelle stringhe:
 *   {chiaro} tinta chiara del tipo · {scuro} tinta scura · {base} il colore del tipo ·
 *   {caldo} giallo-brace per braci e lava · {contorno} il colore del contorno.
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

interface Disegno {
  /** Le forme del corpo: prendono il gradiente e il contorno. */
  corpo: string;
  /** Disegnati sopra il corpo, con i colori scritti a mano. */
  dettagli?: string;
  /** Disegnati sotto il corpo (la metà posteriore di un anello, una coda). */
  dietro?: string;
  /** Dove cade il riflesso di luce; null per non metterlo. */
  luce?: [number, number] | null;
  /** Altezza della bocca; null per non metterla. */
  bocca?: number | null;
}

const DISEGNO: Record<string, Disegno> = {
  // ── brace ──
  favillo: {
    corpo: '<path d="M50 6C62 28 82 40 80 64C78 84 64 94 50 94C36 94 22 84 20 64C18 44 36 36 40 20C44 32 48 28 50 6Z"/>',
    dettagli:
      '<path d="M50 42C57 54 67 62 65 75C63 85 57 89 50 89C43 89 37 85 36 77C35 66 46 58 50 42Z" fill="{caldo}" opacity=".55"/>' +
      '<path d="M40 20C38 30 30 36 28 46" fill="none" stroke="{chiaro}" stroke-width="2" stroke-linecap="round" opacity=".7"/>',
    luce: [34, 52],
  },
  tizzone: {
    corpo: '<rect x="16" y="30" width="68" height="62" rx="20"/>',
    dettagli:
      '<path d="M50 30C45 22 49 14 54 10C54 18 61 21 57 30Z" fill="{caldo}"/>' +
      '<path d="M26 42L36 50L31 58M74 44L65 53L71 62M44 86L50 78L57 83M24 74L30 80" fill="none" stroke="{caldo}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M20 52H28M72 72H80" stroke="{scuro}" stroke-width="2" stroke-linecap="round" opacity=".6"/>',
    luce: [30, 40],
  },
  cenerino: {
    corpo:
      '<circle cx="36" cy="30" r="9"/><circle cx="53" cy="22" r="11"/><circle cx="67" cy="32" r="8"/>' +
      '<circle cx="50" cy="62" r="31"/>',
    dettagli:
      '<circle cx="30" cy="76" r="2.4" fill="{caldo}"/><circle cx="70" cy="74" r="2" fill="{caldo}"/><circle cx="62" cy="86" r="1.6" fill="{caldo}"/>' +
      '<circle cx="53" cy="22" r="4" fill="{chiaro}" opacity=".5"/>',
    luce: [36, 46],
  },

  // ── germoglio ──
  muschietto: {
    corpo: '<path d="M50 32C38 10 60 2 68 13C60 15 55 22 50 32Z"/><circle cx="50" cy="63" r="32"/>',
    dettagli:
      '<path d="M51 30C54 22 60 15 66 13" fill="none" stroke="{scuro}" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M30 82Q40 90 50 90" fill="none" stroke="{scuro}" stroke-width="2" opacity=".35" stroke-linecap="round"/>',
  },
  felcina: {
    corpo:
      '<path d="M50 36C46 22 36 13 24 12C28 23 37 31 50 36ZM50 36C49 21 49 9 50 1C57 11 57 25 50 36ZM50 36C54 22 64 13 76 12C72 23 63 31 50 36Z"/>' +
      '<ellipse cx="50" cy="65" rx="30" ry="28"/>',
    dettagli:
      '<path d="M50 34L32 16M50 34V6M50 34L68 16" fill="none" stroke="{scuro}" stroke-width="1.5" opacity=".7"/>' +
      '<ellipse cx="50" cy="80" rx="15" ry="9" fill="{chiaro}" opacity=".45"/>',
  },
  ghiandino: {
    corpo:
      '<ellipse cx="50" cy="67" rx="28" ry="29"/>' + '<path d="M17 50C17 24 83 24 83 50Z"/>' + '<rect x="46" y="10" width="8" height="18" rx="3"/>',
    dettagli:
      '<path d="M17 50C17 24 83 24 83 50Z" fill="{scuro}" opacity=".55"/>' +
      '<path d="M26 44L34 34M38 46L46 32M50 46L58 32M62 46L70 34M74 44L78 38" stroke="{chiaro}" stroke-width="2" stroke-linecap="round" opacity=".6"/>',
    luce: [36, 62],
  },

  // ── pietra ──
  grevo: {
    corpo: '<polygon points="50,12 84,30 88,70 62,92 28,88 12,58 24,24"/>',
    dettagli:
      '<polygon points="50,12 84,30 58,38 30,32 24,24" fill="{chiaro}" opacity=".4"/>' +
      '<path d="M70 70L78 62L80 52M28 74L36 80" fill="none" stroke="{scuro}" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="22" cy="52" rx="5" ry="3" fill="#6fae5c" opacity=".8"/>',
    luce: null,
  },
  basaltino: {
    corpo: '<polygon points="34,8 66,8 80,28 80,92 20,92 20,28"/>',
    dettagli:
      '<polygon points="34,8 66,8 80,28 20,28" fill="{chiaro}" opacity=".45"/>' +
      '<path d="M34 28V92M66 28V92" stroke="{scuro}" stroke-width="2" opacity=".55"/>' +
      '<path d="M24 80L30 84M72 40L76 46" stroke="{scuro}" stroke-width="2" stroke-linecap="round"/>',
    luce: null,
  },
  ciottolo: {
    corpo: '<ellipse cx="50" cy="63" rx="38" ry="27"/><ellipse cx="13" cy="87" rx="8" ry="6"/><ellipse cx="87" cy="89" rx="7" ry="5"/>',
    dettagli:
      '<path d="M18 62Q50 50 82 62" fill="none" stroke="{chiaro}" stroke-width="3" opacity=".7"/>' +
      '<path d="M20 74Q50 86 80 74" fill="none" stroke="{scuro}" stroke-width="2.4" opacity=".5"/>',
    luce: [32, 46],
    bocca: 73,
  },

  // ── tuono ──
  scattino: {
    corpo: '<polygon points="50,28 58,42 74,34 68,50 88,58 70,66 78,84 60,78 50,94 40,78 22,84 30,66 12,58 32,50 26,34 42,42"/>',
    dietro: '<polyline points="50,32 44,18 54,14 47,1" fill="none" stroke="{scuro}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    dettagli: '<polygon points="50,44 55,52 64,50 60,58 68,62 58,66 60,76 50,70 40,76 42,66 32,62 40,58 36,50 45,52" fill="{chiaro}" opacity=".5"/>',
    luce: null,
    bocca: 70,
  },
  volticchio: {
    corpo: '<circle cx="50" cy="60" r="28"/>',
    dietro: '<path d="M6 69A46 12 -18 0 1 94 51" fill="none" stroke="{scuro}" stroke-width="4" transform="rotate(-18 50 60)" opacity=".8"/>',
    dettagli:
      '<path d="M4 60A46 12 0 0 0 96 60" fill="none" stroke="{chiaro}" stroke-width="4" transform="rotate(-18 50 60)"/>' +
      '<circle cx="88" cy="40" r="2.4" fill="{chiaro}"/><circle cx="14" cy="76" r="2" fill="{chiaro}"/>',
  },
  nembino: {
    corpo: '<path d="M24 78C12 78 10 60 22 56C22 40 40 32 50 40C58 28 80 32 80 50C92 52 92 78 78 78Z"/>',
    dietro: '<polygon points="46,74 60,74 53,85 64,85 40,100 48,88 37,88" fill="{chiaro}" stroke="{scuro}" stroke-width="1.5" stroke-linejoin="round"/>',
    dettagli: '<path d="M30 56Q36 50 44 54M60 44Q68 40 74 48" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>',
    luce: null,
  },

  // ── marea ──
  ondina: {
    corpo: '<path d="M50 8C62 32 80 48 80 66C80 84 66 94 50 94C34 94 20 84 20 66C20 48 38 32 50 8Z"/>',
    dettagli: '<path d="M24 78Q32 72 40 78T56 78T72 78" fill="none" stroke="{chiaro}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>',
    luce: [38, 44],
  },
  corallina: {
    corpo: '<ellipse cx="50" cy="67" rx="34" ry="27"/>',
    dietro:
      '<path d="M30 44V22M30 31L21 22M50 42V11M50 24L59 15M70 44V22M70 31L79 24" fill="none" stroke="#ff8fa3" stroke-width="5.5" stroke-linecap="round"/>',
    dettagli:
      '<circle cx="22" cy="18" r="2.6" fill="none" stroke="{chiaro}" stroke-width="1.4"/><circle cx="82" cy="12" r="3.4" fill="none" stroke="{chiaro}" stroke-width="1.4"/>' +
      '<path d="M26 80Q50 90 74 80" fill="none" stroke="{chiaro}" stroke-width="2.4" opacity=".55"/>',
  },
  medusella: {
    corpo: '<path d="M16 70C16 30 84 30 84 70Q67 64 50 70Q33 64 16 70Z"/>',
    dietro:
      '<path d="M28 68Q23 80 30 90M40 68Q45 82 38 96M60 68Q55 82 62 96M72 68Q77 80 70 90" fill="none" stroke="{chiaro}" stroke-width="4" stroke-linecap="round"/>',
    dettagli: '<circle cx="34" cy="46" r="3" fill="{chiaro}" opacity=".7"/><circle cx="62" cy="42" r="2.4" fill="{chiaro}" opacity=".7"/><circle cx="72" cy="54" r="2" fill="{chiaro}" opacity=".7"/>',
    luce: [30, 50],
    bocca: null,
  },

  // ── ombra ──
  // Una macchia d'ombra con la coda arricciata (era un fantasmino a cupola: troppo simile a quelli
  // di un gioco famoso, cambiato).
  fosco: {
    corpo:
      '<path d="M50 12C72 12 86 32 84 54C82 74 68 86 54 88C62 92 66 98 56 98C44 98 30 92 22 80C12 64 16 38 28 25C34 17 42 12 50 12Z"/>' +
      '<path d="M30 30L22 14L38 24M70 30L78 14L62 24"/>',
    dettagli: '<path d="M70 44Q78 52 74 62" fill="none" stroke="{chiaro}" stroke-width="2" stroke-linecap="round" opacity=".5"/>',
  },
  nebbiolo: {
    corpo:
      '<path d="M22 84C10 84 8 66 20 62C16 46 34 36 44 44C48 30 70 30 72 46C86 44 94 62 82 70C90 80 80 92 70 86C60 94 44 94 38 86C32 92 22 92 22 84Z"/>',
    dettagli:
      '<path d="M26 74Q34 68 42 74M58 80Q66 74 74 78M56 42Q62 38 66 44" fill="none" stroke="{chiaro}" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>',
    luce: null,
  },
  penombra: {
    corpo: '<polygon points="50,4 62,44 94,58 62,72 50,98 38,72 6,58 38,44"/>',
    dettagli:
      '<circle cx="50" cy="58" r="21" fill="none" stroke="{chiaro}" stroke-width="2" opacity=".5"/>' +
      '<path d="M84 18L86 23L91 25L86 27L84 32L82 27L77 25L82 23Z M16 84L17.5 88L21 89L17.5 90.5L16 94L14.5 90.5L11 89L14.5 88Z" fill="{chiaro}"/>',
    luce: null,
    bocca: 70,
  },

  // ── boss ──
  vorago: {
    corpo: '<polygon points="20,32 8,2 36,22"/><polygon points="80,32 92,2 64,22"/><circle cx="50" cy="56" r="40"/>',
    dettagli:
      '<path d="M50 56m-27 0a27 27 0 1 0 54 0a21 21 0 1 0 -42 0a15 15 0 1 0 30 0a9 9 0 1 0 -18 0" fill="none" stroke="{base}" stroke-width="3" opacity=".6"/>',
    luce: null,
  },
  fornace: {
    corpo: '<polygon points="8,96 34,28 66,28 92,96"/>',
    dietro: '<path d="M38 26C34 14 44 10 42 2M56 26C60 16 52 10 58 0" fill="none" stroke="#6b6b78" stroke-width="5" stroke-linecap="round" opacity=".55"/>',
    dettagli:
      '<path d="M34 28Q50 18 66 28Z" fill="{caldo}"/>' +
      '<path d="M40 28L35 46L38 52M58 28L64 48M50 28V40" fill="none" stroke="{base}" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M20 88L28 84L36 90M66 86L76 82L82 88" fill="none" stroke="{base}" stroke-width="3" stroke-linecap="round" opacity=".7"/>',
    luce: null,
  },
  tempestra: {
    corpo:
      '<polygon points="8,38 22,52 12,56 26,70 2,62 13,58"/><polygon points="92,38 78,52 88,56 74,70 98,62 87,58"/>' +
      '<circle cx="50" cy="58" r="38"/>',
    dettagli:
      '<path d="M50 58m-24 0a24 24 0 1 1 48 0a18 18 0 1 1 -36 0a12 12 0 1 1 24 0" fill="none" stroke="{base}" stroke-width="3" opacity=".6"/>' +
      '<polygon points="8,38 22,52 12,56 26,70 2,62 13,58" fill="{base}" opacity=".7"/><polygon points="92,38 78,52 88,56 74,70 98,62 87,58" fill="{base}" opacity=".7"/>',
    luce: null,
  },
};

/** Ripiego per una creatura nuova senza disegno: un cerchio. Meglio di un buco. */
const DI_RIPIEGO: Disegno = { corpo: '<circle cx="50" cy="60" r="32"/>' };

/** Colore scuro del corpo dei boss, uno per boss (i dettagli prendono il colore del tipo). */
const CORPO_BOSS: Record<string, string> = { vorago: "#3b2a5c", fornace: "#4a2418", tempestra: "#1d3a4a" };

/**
 * Le forme evolute non hanno un disegno proprio: prendono quello da cui vengono, più grande e più
 * scuro, con un ornamento del loro TIPO (dietro e davanti) e lo sguardo deciso. Così ogni forma
 * evoluta è diversa dalle altre (sagoma della base × ornamento del tipo) e si riconosce di chi è.
 */
const ORNAMENTO: Record<Tipo, { dietro: string; davanti?: string }> = {
  brace: {
    dietro:
      '<path d="M22 74C4 60 8 36 18 22C20 38 28 46 32 54Z M78 74C96 60 92 36 82 22C80 38 72 46 68 54Z" fill="{chiaro}" stroke="{scuro}" stroke-width="1.5"/>' +
      '<path d="M22 66C14 58 14 46 18 38C20 48 24 52 28 56Z M78 66C86 58 86 46 82 38C80 48 76 52 72 56Z" fill="{caldo}" opacity=".8"/>',
  },
  germoglio: {
    dietro:
      '<path d="M24 60C6 56 2 40 8 30C18 34 26 46 24 60Z M76 60C94 56 98 40 92 30C82 34 74 46 76 60Z M28 82C12 86 4 78 4 70C14 68 24 72 28 82Z M72 82C88 86 96 78 96 70C86 68 76 72 72 82Z" fill="{base}" stroke="{scuro}" stroke-width="1.5"/>',
    davanti:
      '<g transform="translate(78 26)"><circle r="4" cx="0" cy="-5" fill="#ffd6e7"/><circle r="4" cx="5" cy="0" fill="#ffd6e7"/><circle r="4" cx="0" cy="5" fill="#ffd6e7"/><circle r="4" cx="-5" cy="0" fill="#ffd6e7"/><circle r="3" fill="#ffd166"/></g>',
  },
  pietra: {
    dietro:
      '<polygon points="16,58 6,30 22,42" fill="#9fd8e8" stroke="#5a8a9a" stroke-width="1.5"/><polygon points="24,48 20,18 32,38" fill="#c4ecf5" stroke="#5a8a9a" stroke-width="1.5"/>' +
      '<polygon points="84,58 94,30 78,42" fill="#9fd8e8" stroke="#5a8a9a" stroke-width="1.5"/><polygon points="76,48 80,18 68,38" fill="#c4ecf5" stroke="#5a8a9a" stroke-width="1.5"/>',
  },
  tuono: {
    dietro: '<ellipse cx="50" cy="56" rx="48" ry="16" fill="none" stroke="{chiaro}" stroke-width="1.6" stroke-dasharray="4 5" opacity=".7"/>',
    davanti:
      '<path d="M6 40L9 48L17 51L9 54L6 62L3 54L-5 51L3 48Z M94 66L96.5 72L103 74.5L96.5 77L94 83L91.5 77L85 74.5L91.5 72Z" fill="{chiaro}"/>' +
      '<polyline points="88,20 82,28 90,30 84,40" fill="none" stroke="{chiaro}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>',
  },
  marea: {
    dietro:
      '<path d="M22 62C8 58 2 44 4 34C14 40 22 48 26 56Z M78 62C92 58 98 44 96 34C86 40 78 48 74 56Z" fill="{chiaro}" stroke="{scuro}" stroke-width="1.5"/>' +
      '<path d="M8 92Q20 84 32 92T56 92T80 92T104 92" fill="none" stroke="{chiaro}" stroke-width="2.4" opacity=".6"/>',
  },
  ombra: {
    dietro:
      '<path d="M30 30C22 18 24 6 32 -2C32 10 38 18 40 24Z M70 30C78 18 76 6 68 -2C68 10 62 18 60 24Z" fill="{scuro}" stroke="{base}" stroke-width="1.5"/>' +
      '<path d="M10 70Q2 60 8 50M90 70Q98 60 92 50M14 86Q4 82 6 72M86 86Q96 82 94 72" fill="none" stroke="{chiaro}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>',
  },
};

/**
 * Il terzo stadio (le SUPREME delle tre iniziali) tiene tutto quello dell'evoluta e aggiunge, dietro
 * la testa, una cresta del suo tipo e un'aureola: chi la vede accanto all'evoluta capisce che è
 * la stessa linea, un passo più in là. Solo tre tipi ne hanno una; un tipo senza cresta ha solo
 * l'aureola, così una suprema futura di un altro tipo non resta identica alla sua evoluta.
 * Le creste sono cose (tre lingue di fuoco, una chioma d'albero, un'onda che si rompe), come le
 * sagome: niente corna, ali o pinne che ricordino altri giochi.
 */
const CRESTA: Partial<Record<Tipo, string>> = {
  brace:
    '<path d="M30 28C22 16 26 4 34 -2C32 10 40 16 40 24Z M50 22C42 10 46 0 50 -5C54 0 58 10 50 22Z M70 28C78 16 74 4 66 -2C68 10 60 16 60 24Z" fill="{caldo}" stroke="{base}" stroke-width="1.5"/>' +
    '<path d="M50 16C47 10 48 4 50 1C52 4 53 10 50 16Z" fill="#fff4d6" opacity=".8"/>',
  germoglio:
    '<g fill="{base}" stroke="{scuro}" stroke-width="1.5"><circle cx="28" cy="18" r="12"/><circle cx="72" cy="18" r="12"/><circle cx="50" cy="7" r="12"/></g>' +
    '<g fill="#ffb4c8"><circle cx="24" cy="14" r="2.4"/><circle cx="54" cy="3" r="2.4"/><circle cx="75" cy="13" r="2.4"/><circle cx="44" cy="9" r="2"/></g>',
  marea:
    '<path d="M18 34Q12 14 30 10Q34 -2 50 0Q66 -2 70 10Q88 14 82 34Z" fill="{chiaro}" stroke="{scuro}" stroke-width="1.5"/>' +
    '<g fill="#fff" opacity=".85"><circle cx="30" cy="12" r="2.6"/><circle cx="50" cy="2" r="2.6"/><circle cx="70" cy="12" r="2.6"/><circle cx="40" cy="5" r="1.8"/><circle cx="60" cy="5" r="1.8"/></g>',
};
const AUREOLA = '<circle cx="50" cy="54" r="47" fill="none" stroke="{chiaro}" stroke-width="2" stroke-dasharray="2 6" opacity=".55"/>';

/** Contatore per gli id dei gradienti: due ritratti sulla stessa pagina non devono condividerli. */
let progressivo = 0;

export function ritratto(c: Creatura): string {
  const boss = c.ruolo === "boss";
  // Da chi viene, risalendo la linea fino alla forma di base: il disegno è il suo.
  const avi: string[] = [];
  for (let su = c.evoluzioneDi; su; su = CREATURE[su]?.evoluzioneDi) avi.push(su);
  const evoluta = avi.length > 0;
  const suprema = avi.length > 1 && !boss;
  const d = DISEGNO[c.id] ?? avi.map((id) => DISEGNO[id]).find(Boolean) ?? DI_RIPIEGO;

  const base = COLORE[c.tipo];
  const corpo = boss ? (CORPO_BOSS[c.id] ?? "#3b2a5c") : suprema ? mescola(base, "#000000", 0.28) : evoluta ? mescola(base, "#000000", 0.18) : base;
  const colori: Record<string, string> = {
    base,
    chiaro: mescola(base, "#ffffff", 0.45),
    scuro: mescola(base, "#000000", 0.45),
    caldo: "#ffd27a",
    contorno: boss ? "#0d0d14" : mescola(base, "#000000", 0.62),
  };
  const riempi = (s: string) => s.replace(/\{(chiaro|scuro|base|caldo|contorno)\}/g, (_, k: string) => colori[k]);

  const id = `g${++progressivo}`;
  const lucePiena = boss ? mescola(corpo, "#ffffff", 0.25) : mescola(corpo, "#ffffff", 0.4);
  const ombraPiena = mescola(corpo, "#000000", 0.4);
  const orn = evoluta && !boss ? ORNAMENTO[c.tipo] : null;
  // Il corpo dell'evoluta cresce verso l'alto, tenendo i piedi a terra; quello della suprema di più.
  const cresci = evoluta && !boss ? ` transform="translate(50 94) scale(${suprema ? 1.18 : 1.1}) translate(-50 -94)"` : "";
  const cresta = suprema ? AUREOLA + (CRESTA[c.tipo] ?? "") : "";
  const luce = d.luce === undefined ? [36, 46] : d.luce;
  const boccaY = d.bocca === undefined ? 72 : d.bocca;
  // Un ritardo diverso per ogni creatura, così una squadra non sbatte le palpebre all'unisono.
  const ritardo = (hash(c.id) % 40) / 10;

  const occhi = boss
    ? '<g fill="#ff4d6d"><path d="M31 56L48 60L46 66L33 64Z"/><path d="M69 56L52 60L54 66L67 64Z"/></g>' +
      '<g fill="#ffe0e6"><circle cx="43" cy="61.5" r="1.6"/><circle cx="57" cy="61.5" r="1.6"/></g>'
    : '<g fill="#fff"><ellipse cx="40" cy="60" rx="7" ry="8"/><ellipse cx="60" cy="60" rx="7" ry="8"/></g>' +
      '<g fill="#15171f"><circle cx="41.5" cy="61.5" r="4"/><circle cx="61.5" cy="61.5" r="4"/></g>' +
      '<g fill="#fff"><circle cx="43" cy="59.4" r="1.4"/><circle cx="63" cy="59.4" r="1.4"/></g>';
  const sopracciglia = evoluta && !boss ? `<path d="M31 50L47 54M69 50L53 54" stroke="${colori.contorno}" stroke-width="3" stroke-linecap="round"/>` : "";
  const bocca =
    boccaY === null
      ? ""
      : boss
        ? `<path d="M38 ${boccaY + 2}L42 ${boccaY + 6}L46 ${boccaY + 2}L50 ${boccaY + 6}L54 ${boccaY + 2}L58 ${boccaY + 6}L62 ${boccaY + 2}" fill="none" stroke="#ff4d6d" stroke-width="2" stroke-linejoin="round"/>`
        : `<path d="M46 ${boccaY}Q50 ${boccaY + 3.5} 54 ${boccaY}" fill="none" stroke="${colori.contorno}" stroke-width="2" stroke-linecap="round"/>`;

  return `<svg viewBox="-6 -8 112 110" role="img" aria-label="${c.nome}" class="sagoma" style="--ritardo:${ritardo}s">
    <defs><radialGradient id="${id}" cx="36%" cy="32%" r="78%">
      <stop offset="0" stop-color="${lucePiena}"/><stop offset=".55" stop-color="${corpo}"/><stop offset="1" stop-color="${ombraPiena}"/>
    </radialGradient></defs>
    <ellipse cx="50" cy="97" rx="30" ry="4" fill="rgba(0,0,0,.3)"/>
    <g class="corpo">
      ${cresta ? riempi(cresta) : ""}
      ${orn ? riempi(orn.dietro) : ""}
      <g${cresci}>
        ${d.dietro ? riempi(d.dietro) : ""}
        <g fill="url(#${id})" stroke="${colori.contorno}" stroke-width="2.4" stroke-linejoin="round">${riempi(d.corpo)}</g>
        ${d.dettagli ? riempi(d.dettagli) : ""}
        ${luce ? `<ellipse cx="${luce[0]}" cy="${luce[1]}" rx="7" ry="4" fill="#fff" opacity=".35" transform="rotate(-35 ${luce[0]} ${luce[1]})"/>` : ""}
        <g class="occhi">${occhi}</g>
        ${sopracciglia}${bocca}
      </g>
      ${orn?.davanti ? riempi(orn.davanti) : ""}
    </g>
  </svg>`;
}

/** Mescola `hex` con `verso` (tutti «#rrggbb») nella quota `t` (0 = hex, 1 = verso). */
function mescola(hex: string, verso: string, t: number): string {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(verso.slice(1), 16);
  const canale = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return "#" + [16, 8, 0].map((s) => canale(s).toString(16).padStart(2, "0")).join("");
}

/** Un numero stabile da una stringa (per il ritardo del battito di ciglia). */
function hash(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}
