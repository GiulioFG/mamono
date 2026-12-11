/**
 * I conti di `npm run webp` (lo script è `scripts/webp.ts`): quali disegni vanno convertiti in WebP
 * e dove si trova l'immagine dentro un SVG. PURO, senza disco e senza sharp, così lo provano i test.
 *
 * Perché esiste (11/12/2026, la pubblicazione su GitHub Pages): i disegni delle carte sono PNG da
 * ~3 MB l'uno (109 MB in tutto). Nel repo e sul sito vanno i WebP (82 di qualità, risoluzione
 * piena: ~14 MB in tutto, a occhio uguali); i PNG restano sul computer di chi disegna, fuori da git
 * (`.gitignore`). Il gioco preferisce il WebP quando ci sono tutti e due (`PRECEDENZA` in
 * `catalogo.ts`): così in locale si vede quello che vede chi gioca online.
 */

/** Le cartelle dei disegni che si convertono. `modelli/` no: sono i fogli da ridisegnare, restano PNG. */
export const CARTELLE_DISEGNI = ["carte", "ritratti", "regioni", "interfaccia"] as const;

/** Le estensioni degli originali, in ordine: se per lo stesso nome ce n'è più d'uno, vince il primo. */
export const ORIGINALI = ["png", "jpg", "jpeg", "svg"] as const;

/** La qualità del WebP: sotto 80 sui contorni neri delle carte si vedono le sbavature, sopra pesa il doppio. */
export const QUALITA_WEBP = 82;

export interface FileDisegno {
  /** Il percorso dentro `asset/`, con le barre «/». */
  percorso: string;
  /** Quando è stato modificato l'ultima volta, in millisecondi. */
  modificato: number;
}

export interface Conversione {
  sorgente: string;
  destinazione: string;
}

/** «carte/favillo.png» → { base: "carte/favillo", estensione: "png" }; null senza estensione. */
function dividi(percorso: string): { base: string; estensione: string } | null {
  const punto = percorso.lastIndexOf(".");
  if (punto <= percorso.lastIndexOf("/")) return null;
  return { base: percorso.slice(0, punto), estensione: percorso.slice(punto + 1).toLowerCase() };
}

/**
 * I disegni da convertire: un originale (`ORIGINALI`) senza il suo WebP, o con un WebP più vecchio
 * di lui (il disegno è stato rifatto dopo la conversione). Un WebP già nuovo si lascia stare, così
 * il comando si rilancia quante volte si vuole e rifà solo quello che è cambiato.
 */
export function daConvertire(file: readonly FileDisegno[]): Conversione[] {
  const webp = new Map<string, number>();
  const originali = new Map<string, FileDisegno & { rango: number }>();
  for (const f of file) {
    const d = dividi(f.percorso);
    if (!d) continue;
    if (d.estensione === "webp") {
      webp.set(d.base, f.modificato);
      continue;
    }
    const rango = (ORIGINALI as readonly string[]).indexOf(d.estensione);
    if (rango < 0) continue;
    const prima = originali.get(d.base);
    if (!prima || rango < prima.rango) originali.set(d.base, { ...f, rango });
  }
  const fuori: Conversione[] = [];
  for (const [base, o] of originali) {
    const fatto = webp.get(base);
    if (fatto !== undefined && fatto >= o.modificato) continue;
    fuori.push({ sorgente: o.percorso, destinazione: `${base}.webp` });
  }
  return fuori.sort((a, b) => a.sorgente.localeCompare(b.sorgente));
}

/**
 * L'immagine dentro un SVG che è solo una cornice attorno a un'immagine (come `favillo.svg`, un
 * PNG in base64 dentro un `<image>`): i suoi byte, da convertire come un PNG. Null per un SVG
 * disegnato davvero (tracciati, forme) o con più di un'immagine: quello resta SVG, è già leggero.
 */
export function immagineDentroSvg(testo: string): Uint8Array | null {
  const immagini = [...testo.matchAll(/data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/=\s]+)/g)];
  if (immagini.length !== 1) return null;
  if (/<(path|rect|circle|ellipse|polygon|polyline|line|text)\b/i.test(testo)) return null;
  // `atob` e non `Buffer`: questo file è puro e si compila coi tipi del browser.
  return Uint8Array.from(atob(immagini[0][1].replace(/\s+/g, "")), (c) => c.charCodeAt(0));
}
