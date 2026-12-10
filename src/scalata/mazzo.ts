import { carta, eBase, ID_CARTE } from "../carte/carte.ts";
import { forma } from "../carte/forme.ts";
import { BASI_MINIME, CARTE_PER_MAZZO } from "../carte/mazzi.ts";
import { intero, mescola, type ConSeme } from "../motore/casuale.ts";
import { AIUTI_DEL_MAZZO } from "./numeri.ts";

/**
 * Il mazzo della run (brief §8.1): resta di 20 carte, perché è l'orologio del duello, e migliora
 * pezzo per pezzo. Ogni carta nuova prende il posto di una che scegli tu.
 */

/** Le basi dell'album: quelle fra cui si sceglie il compagno. Nell'ordine dell'album. */
export function basiDellAlbum(album: readonly string[]): string[] {
  const ce = new Set(album);
  return ID_CARTE.filter((id) => ce.has(id) && eBase(id));
}

/**
 * Il mazzo con cui comincia la run: il compagno, altre 5 basi dell'album (almeno una del suo tipo,
 * se l'album ne ha), e i 14 `AIUTI_DEL_MAZZO`: dieci dei mazzi iniziali e quattro rari.
 *
 * Gli aiuti li dà il gioco e non l'album, così il mazzo è sempre di 20 anche con un album che non
 * ne avesse. Fino al passo B erano i 14 dei mazzi iniziali, «i più semplici» del brief; quattro
 * rari al posto dei quattro più deboli sono la taratura delle soglie del §9 (in `numeri.ts` il
 * perché). Gli altri rari restano premi della run: si trovano nelle offerte e dal mercante.
 * Le 5 basi sono scelte col caso della run fra quelle dell'album, prima quella del tipo del
 * compagno: un mazzo «modesto» come vuole il brief, e diverso da una run all'altra.
 *
 * Lancia se il compagno non è una base dell'album o se l'album ha meno di 6 basi (non succede: chi
 * ha battuto un campione ha almeno le 6 del primo mazzo).
 */
export function mazzoDelCompagno(album: readonly string[], compagno: string, caso: ConSeme): string[] {
  const basi = basiDellAlbum(album);
  if (!basi.includes(compagno)) throw new Error(`${compagno} non è una base del tuo album.`);
  const altre = basi.filter((id) => id !== compagno);
  if (altre.length < 5) throw new Error("Per la Scalata servono almeno 6 basi nell'album.");
  const tipo = forma(compagno).tipo;
  const stessoTipo = altre.filter((id) => forma(id).tipo === tipo);
  const scelte: string[] = [];
  if (stessoTipo.length) scelte.push(stessoTipo[intero(caso, stessoTipo.length)]);
  const resto = mescola(caso, altre.filter((id) => !scelte.includes(id)));
  scelte.push(...resto.slice(0, 5 - scelte.length));
  // L'ordine dell'album: il mazzo si mescola comunque all'inizio di ogni duello.
  const nelMazzo = new Set([compagno, ...scelte, ...AIUTI_DEL_MAZZO]);
  const mazzo = ID_CARTE.filter((id) => nelMazzo.has(id));
  if (mazzo.length !== CARTE_PER_MAZZO) throw new Error(`Il mazzo del compagno ha ${mazzo.length} carte.`);
  return mazzo;
}

/**
 * Perché `entra` non può prendere il posto di `esce` nel mazzo, o null se può: il compagno non
 * si sostituisce, una carta che c'è già non entra (una copia per carta), e il mazzo non scende
 * sotto le `BASI_MINIME` basi. Il mazzo resta di 20 per costruzione: una carta entra, una esce.
 */
export function problemaSostituzione(mazzo: readonly string[], compagno: string, entra: string, esce: string): string | null {
  if (!mazzo.includes(esce)) return `${carta(esce).nome} non è nel mazzo.`;
  if (esce === compagno) return "Il compagno non si sostituisce.";
  if (mazzo.includes(entra)) return `${carta(entra).nome} è già nel mazzo.`;
  const basi = mazzo.filter(eBase).length - (eBase(esce) ? 1 : 0) + (eBase(entra) ? 1 : 0);
  if (basi < BASI_MINIME) return `Il mazzo resterebbe con ${basi} basi: ne servono almeno ${BASI_MINIME}.`;
  return null;
}

/** Il mazzo dopo la sostituzione (la carta nuova al posto di quella che esce), senza controlli. */
export function sostituisci(mazzo: readonly string[], entra: string, esce: string): string[] {
  return mazzo.map((id) => (id === esce ? entra : id));
}

/** Le carte dell'album che possono entrare nel mazzo: quelle che non ci sono già. */
export function carteOfferibili(album: readonly string[], mazzo: readonly string[]): string[] {
  const nel = new Set(mazzo);
  const ce = new Set(album);
  return ID_CARTE.filter((id) => ce.has(id) && !nel.has(id));
}
