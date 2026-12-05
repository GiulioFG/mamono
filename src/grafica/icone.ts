import type { Requisito } from "../carte/modello.ts";
import type { Tipo } from "../motore/tipi.ts";
import { COLORE } from "../ui/ritratto.ts";

/**
 * Le figure di ripiego disegnate dal codice in SVG: simboli delle energie, illustrazioni degli
 * aiuti, sigilli. Ognuna si sostituisce con un file in `asset/` (vedi `asset/catalogo.ts`): chi
 * le usa passa da `schermi/carta-vista.ts`, che sceglie fra il file e queste.
 */

export { COLORE };

/** Il colore di un tipo, con «incolore» grigio chiaro. */
export function coloreDi(t: Requisito): string {
  return t === "incolore" ? "#e6e2d6" : COLORE[t];
}

const GLIFO: Record<Requisito, string> = {
  brace: '<path d="M12 2.5c1.2 4 5.5 5.6 5.5 11.2a5.5 5.5 0 0 1-11 0c0-2.8 1.6-4.6 2.6-6.4.2 1.9 1 2.9 2.1 3.1-.4-3 .3-5.6.8-7.9z"/>',
  germoglio: '<path d="M5 19.5C4.6 10.4 10.6 4.3 20 4.2c.1 9.4-6.3 15.6-15 15.3z"/><path d="M5.5 18.8l8-8" stroke-width="1.6" fill="none"/>',
  pietra: '<path d="M3.5 16.5l3-8.5 6-4 6.5 5.2 1.2 7.8-7.4 3.2z"/><path d="M6.5 8l5 3.5 7.5-2.3M11.5 11.5l.8 8.7" stroke-width="1.2" fill="none"/>',
  tuono: '<path d="M13.5 2 5 13.6h6.2L9.2 22l9.3-13h-6.3l3.3-7z"/>',
  marea: '<path d="M12 2.5c3.9 5.7 6.8 8.8 6.8 12.6a6.8 6.8 0 0 1-13.6 0c0-3.8 2.9-6.9 6.8-12.6z"/>',
  ombra: '<path d="M15.2 3.2a9 9 0 1 0 5.6 13.3A7.6 7.6 0 0 1 15.2 3.2z"/>',
  incolore: '<path d="M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.2 6-5.4-3-5.4 3 1.2-6-4.4-4.1 6-.7z"/>',
};

/** Il simbolo di un'energia: glifo chiaro su un disco del colore del tipo. */
export function svgEnergia(t: Requisito): string {
  const scuro = t === "incolore" ? "#8a8578" : "#1b1a22";
  const glifo = t === "incolore" ? "#5e5a50" : "#fffaf0";
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="${coloreDi(t)}" stroke="${scuro}" stroke-width="1.6"/><g fill="${glifo}" stroke="${glifo}" stroke-linejoin="round" transform="translate(2.4 2.4) scale(.8)">${GLIFO[t]}</g></svg>`;
}

/** Illustrazioni degli aiuti (viewBox 100×100): oggetti semplici, contorno scuro. */
const AIUTO: Record<string, string> = {
  taccuino:
    '<rect x="24" y="16" width="52" height="68" rx="5" fill="#e9d8a6" stroke="#2a2430" stroke-width="3"/><rect x="24" y="16" width="12" height="68" rx="4" fill="#c0603a" stroke="#2a2430" stroke-width="3"/>' +
    '<path d="M44 32h24M44 44h24M44 56h18M44 68h22" stroke="#7a6a5a" stroke-width="3" stroke-linecap="round"/>',
  borraccia:
    '<rect x="42" y="10" width="16" height="12" rx="3" fill="#7a5a3a" stroke="#2a2430" stroke-width="3"/><path d="M36 26h28l6 14v40a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8V40z" fill="#5fb0e0" stroke="#2a2430" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M32 50h36v18H32z" fill="#e9d8a6" stroke="#2a2430" stroke-width="2.5"/><path d="M50 52v14M43 59h14" stroke="#d8433c" stroke-width="4" stroke-linecap="round"/>',
  erbe:
    '<path d="M50 90V40" stroke="#3d6a2a" stroke-width="4" stroke-linecap="round"/><path d="M50 60C30 58 22 42 24 26c16 2 26 14 26 34zM50 52c20-2 28-18 26-34-16 2-26 14-26 34zM50 74c-14 0-22-10-24-20 12-2 22 6 24 20z" fill="#7cc46a" stroke="#2a2430" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M42 86h16" stroke="#c0603a" stroke-width="6" stroke-linecap="round"/>',
  fischietto:
    '<path d="M18 46h44a20 20 0 1 1-20 22H26a8 8 0 0 1-8-8z" fill="#e8c84a" stroke="#2a2430" stroke-width="3" stroke-linejoin="round"/><circle cx="62" cy="64" r="8" fill="#2a2430"/>' +
    '<path d="M74 30l6-8M82 40l9-3M66 26l1-10" stroke="#2a2430" stroke-width="3" stroke-linecap="round"/><path d="M18 52H8" stroke="#d8433c" stroke-width="5" stroke-linecap="round"/>',
  bussola:
    '<circle cx="50" cy="52" r="34" fill="#e9d8a6" stroke="#2a2430" stroke-width="3"/><circle cx="50" cy="52" r="26" fill="#fff8e6" stroke="#b08a4a" stroke-width="2"/>' +
    '<path d="M50 28l7 24-7 24-7-24z" fill="#d8433c" stroke="#2a2430" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 52l7 0-7 24-7-24z" fill="#5e6a80"/><circle cx="50" cy="52" r="4" fill="#2a2430"/><rect x="45" y="12" width="10" height="8" rx="2" fill="#b08a4a" stroke="#2a2430" stroke-width="2.5"/>',
  rete:
    '<path d="M20 20h60v60H20z" fill="#c8e4f0" stroke="#7a5a3a" stroke-width="5"/><path d="M20 35h60M20 50h60M20 65h60M35 20v60M50 20v60M65 20v60" stroke="#2a2430" stroke-width="2"/>' +
    '<path d="M58 54c6-6 14-4 16 2-4 5-12 6-16-2zM58 54l-6-5v10z" fill="#3f8cf0" stroke="#2a2430" stroke-width="2"/>',
  ricordo:
    '<rect x="20" y="18" width="60" height="64" rx="4" fill="#fff8e6" stroke="#2a2430" stroke-width="3" transform="rotate(-6 50 50)"/><rect x="28" y="26" width="44" height="38" fill="#8fc4e8" stroke="#2a2430" stroke-width="2.5" transform="rotate(-6 50 50)"/>' +
    '<path d="M30 60l12-14 10 10 8-6 12 12z" fill="#5cc46b" stroke="#2a2430" stroke-width="2" stroke-linejoin="round" transform="rotate(-6 50 50)"/><circle cx="60" cy="36" r="5" fill="#ffd27a" transform="rotate(-6 50 50)"/>',
  fonte:
    '<path d="M18 70h64l-6 16H24z" fill="#9a8a7a" stroke="#2a2430" stroke-width="3" stroke-linejoin="round"/><path d="M24 70c0-8 52-8 52 0" fill="#5fb0e0" stroke="#2a2430" stroke-width="3"/>' +
    '<path d="M50 14c8 12 14 18 14 27a14 14 0 0 1-28 0c0-9 6-15 14-27z" fill="#8fd0f8" stroke="#2a2430" stroke-width="3"/><path d="M44 40a6 6 0 0 0 6 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  sabbia:
    '<path d="M12 82c10-28 26-40 38-40s28 12 38 40z" fill="#e0c080" stroke="#2a2430" stroke-width="3" stroke-linejoin="round"/>' +
    '<g fill="#b08a4a"><circle cx="34" cy="70" r="2.5"/><circle cx="52" cy="60" r="2.5"/><circle cx="64" cy="72" r="2.5"/><circle cx="44" cy="76" r="2"/></g><g fill="#e0c080" stroke="#2a2430" stroke-width="1.5"><circle cx="60" cy="24" r="4"/><circle cx="72" cy="16" r="3"/><circle cx="76" cy="30" r="3.5"/></g>',
  "vento-nuovo":
    '<path d="M14 40h46a10 10 0 1 0-10-10M14 56h62a10 10 0 1 1-10 10M14 72h30" fill="none" stroke="#2a2430" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M14 40h46a10 10 0 1 0-10-10M14 56h62a10 10 0 1 1-10 10M14 72h30" fill="none" stroke="#bfe8f0" stroke-width="5" stroke-linecap="round"/>',
  esca:
    '<path d="M50 88V52" stroke="#3d6a2a" stroke-width="4" stroke-linecap="round"/><g fill="#f07aa0" stroke="#2a2430" stroke-width="2.5"><circle cx="50" cy="30" r="10"/><circle cx="66" cy="40" r="10"/><circle cx="60" cy="58" r="10"/><circle cx="40" cy="58" r="10"/><circle cx="34" cy="40" r="10"/></g><circle cx="50" cy="46" r="8" fill="#ffd27a" stroke="#2a2430" stroke-width="2.5"/>' +
    '<path d="M18 26c4-4 8 4 12 0M74 16c4-4 8 4 12 0M78 70c4-4 8 4 12 0" fill="none" stroke="#a079f2" stroke-width="2.5" stroke-linecap="round"/>',
};

export function svgAiuto(id: string): string {
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="arte-svg">${AIUTO[id] ?? AIUTO.taccuino}</svg>`;
}

/** L'illustrazione di una carta Energia: il simbolo grande, con raggi. */
export function svgArteEnergia(t: Tipo): string {
  const raggi = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    return `<path d="M${50 + Math.cos(a) * 30} ${50 + Math.sin(a) * 30}L${50 + Math.cos(a) * 44} ${50 + Math.sin(a) * 44}" />`;
  }).join("");
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="arte-svg"><g stroke="${COLORE[t]}" stroke-width="5" stroke-linecap="round" opacity=".7">${raggi}</g><g transform="translate(22 22) scale(2.333)">${svgEnergia(t).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
}

/** Un sigillo: esagono dorato con il simbolo del tipo. */
export function svgSigillo(t: Tipo): string {
  const esagono = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    return `${50 + Math.cos(a) * 44},${50 + Math.sin(a) * 44}`;
  }).join(" ");
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="sigillo-svg"><polygon points="${esagono}" fill="#e8c84a" stroke="#5a4210" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="28" fill="${COLORE[t]}" stroke="#5a4210" stroke-width="4"/><g transform="translate(26 26) scale(2)" fill="#fffaf0" stroke="#fffaf0" stroke-linejoin="round">${GLIFO[t]}</g></svg>`;
}
