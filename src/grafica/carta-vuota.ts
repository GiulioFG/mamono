/**
 * LA CARTA VUOTA: le misure di una carta e il modello da cui partire per disegnarla (brief delle
 * partite veloci, §5). Un posto solo per i numeri, perché li usano in tre: il modello che si
 * scarica (Officina e `asset/modelli/`), le guide, e il ritaglio dell'illustrazione che il
 * duello mostra sul campo (`schermi/carta-vista.ts`).
 *
 * Il formato è quello delle carte collezionabili: 63×88 mm, cioè 750×1050 px a 300 dpi (5:7).
 * Il MARGINE DI SICUREZZA (36 px dal bordo) è dove il gioco mette le sue cose durante il duello
 * (danni, condizioni, «evolvi a N», i contrassegni di album e buste): dentro, la carta è tua e il
 * gioco non ci copre niente.
 *
 * Le ZONE sono un consiglio, non un vincolo: dentro il margine si impagina come si vuole. Una sola
 * conta davvero, l'illustrazione: sul campo del duello lo spazio è poco e si vede solo quella.
 */

export const CARTA = { larghezza: 750, altezza: 1050, margine: 36, angolo: 40 } as const;

export interface Zona {
  nome: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const DENTRO = CARTA.larghezza - 2 * CARTA.margine;

/** Dall'alto: nome e costo, illustrazione, attacchi, e in basso PV, debolezza, resistenza. */
export const ZONE: readonly Zona[] = [
  { nome: "Nome e costo", x: CARTA.margine, y: CARTA.margine, w: DENTRO, h: 84 },
  { nome: "Illustrazione", x: CARTA.margine, y: 132, w: DENTRO, h: 430 },
  { nome: "Attacchi", x: CARTA.margine, y: 574, w: DENTRO, h: 306 },
  { nome: "PV · debolezza · resistenza · ritirata", x: CARTA.margine, y: 892, w: DENTRO, h: CARTA.altezza - CARTA.margine - 892 },
];

export const ZONA_ILLUSTRAZIONE = ZONE[1];

/**
 * Lo stile che ritaglia la zona dell'illustrazione da una carta intera, per un `<img>` dentro un
 * contenitore di misura (`.arte-ritaglio` in `gioco.css`: `container-type: size`, `overflow: hidden`).
 * La zona COPRE il contenitore, come `object-fit: cover`: nel campo del duello (largo) prende
 * tutta la larghezza, in una miniatura quadrata tutta l'altezza e perde i lati (ne resta circa
 * il 63%). Mai un vuoto e mai un pezzo di nome o di attacchi: dentro il contenitore c'è sempre e
 * solo la zona, o la sua parte centrale.
 *
 * Come: l'immagine è larga quanto basta perché la zona riempia la larghezza (cqw) E l'altezza
 * (cqh), cioè il massimo dei due; poi il centro della zona va al centro del contenitore.
 */
export function stileRitaglio(): string {
  const z = ZONA_ILLUSTRAZIONE;
  const perLarghezza = (CARTA.larghezza / z.w) * 100;
  const perAltezza = (CARTA.larghezza / z.h) * 100;
  const cx = ((z.x + z.w / 2) / CARTA.larghezza) * 100;
  const cy = ((z.y + z.h / 2) / CARTA.altezza) * 100;
  return `position:absolute;left:50%;top:50%;width:max(${perLarghezza.toFixed(3)}cqw,${perAltezza.toFixed(3)}cqh);max-width:none;height:auto;transform:translate(-${cx.toFixed(3)}%,-${cy.toFixed(3)}%)`;
}

function rettangoloTondo(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Il modello da scaricare. Senza `guide`: la carta vuota, color crema con un filo scuro sul bordo e
 * gli angoli arrotondati (fuori dagli angoli è trasparente): ci si disegna sopra.
 *
 * Con `guide`: un livello TRASPARENTE da tenere SOPRA il disegno e spegnere prima di salvare, col
 * bordo della carta, la fascia del margine di sicurezza (velata di rosso), le zone (solo il
 * contorno e un velo leggero) e i loro nomi. Fino al 06/12/2026 aveva sotto il fondo crema: sopra
 * il disegno lo copriva tutto, sotto spariva al primo colpo di pennello.
 */
export function disegnaCartaVuota(guide: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = CARTA.larghezza;
  c.height = CARTA.altezza;
  const ctx = c.getContext("2d")!;
  if (!guide) {
    rettangoloTondo(ctx, 0, 0, CARTA.larghezza, CARTA.altezza, CARTA.angolo);
    ctx.fillStyle = "#f7f1e1";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#cfc19c";
    rettangoloTondo(ctx, 2, 2, CARTA.larghezza - 4, CARTA.altezza - 4, CARTA.angolo - 2);
    ctx.stroke();
    return c;
  }

  // La fascia fuori dal margine: un velo rosso, dove il gioco può mettere le sue cose. Dentro resta vuoto.
  ctx.save();
  rettangoloTondo(ctx, 0, 0, CARTA.larghezza, CARTA.altezza, CARTA.angolo);
  ctx.clip();
  ctx.fillStyle = "rgba(214, 76, 76, 0.22)";
  ctx.fillRect(0, 0, CARTA.larghezza, CARTA.altezza);
  ctx.clearRect(CARTA.margine, CARTA.margine, DENTRO, CARTA.altezza - 2 * CARTA.margine);
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(120, 96, 48, 0.75)";
  rettangoloTondo(ctx, 2, 2, CARTA.larghezza - 4, CARTA.altezza - 4, CARTA.angolo - 2);
  ctx.stroke();
  ctx.setLineDash([12, 8]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#c0392b";
  ctx.strokeRect(CARTA.margine, CARTA.margine, DENTRO, CARTA.altezza - 2 * CARTA.margine);
  ctx.setLineDash([]);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const z of ZONE) {
    const illustrazione = z === ZONA_ILLUSTRAZIONE;
    ctx.fillStyle = illustrazione ? "rgba(61, 123, 224, 0.1)" : "rgba(61, 123, 224, 0.05)";
    ctx.fillRect(z.x + 6, z.y, z.w - 12, z.h);
    ctx.strokeStyle = "rgba(29, 63, 138, 0.7)";
    ctx.lineWidth = 2;
    ctx.strokeRect(z.x + 6, z.y, z.w - 12, z.h);
    ctx.fillStyle = "#1d3f8a";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(z.nome, CARTA.larghezza / 2, z.y + z.h / 2 - (illustrazione ? 16 : 0));
    if (illustrazione) {
      ctx.font = "20px sans-serif";
      ctx.fillText("sul campo del duello si vede solo questa", CARTA.larghezza / 2, z.y + z.h / 2 + 18);
    }
  }
  ctx.fillStyle = "#c0392b";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(`${CARTA.larghezza}×${CARTA.altezza} · margine di sicurezza ${CARTA.margine} px`, CARTA.larghezza / 2, CARTA.altezza - CARTA.margine / 2);
  return c;
}
