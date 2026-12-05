import { leggiNomi } from "../asset/nomi.ts";

/**
 * I nomi delle creature presi da `asset/nomi.txt` (vedi `asset/nomi.ts`), per `dati/creature.ts`.
 *
 * Il file lo legge Vite quando costruisce la pagina (`import.meta.glob`, come le immagini di
 * `asset/`), quindi con `npm run dev` una modifica ricarica la pagina da sola.
 *
 * Due casi in cui si usano i nomi del codice, di proposito:
 * - fuori da Vite (`npm run asset` gira con Node, dove `import.meta.env` non c'è e la chiamata a
 *   `import.meta.glob` non va nemmeno valutata): lo script il file lo legge da sé;
 * - nei test (`MODE === "test"`): i test parlano di «Favillo» e «Muschietto», e non devono
 *   diventare rossi perché hai rinominato una creatura.
 */
const TESTO: string =
  import.meta.env && import.meta.env.MODE !== "test"
    ? ((Object.values(import.meta.glob("/asset/nomi.txt", { eager: true, query: "?raw", import: "default" })) as string[])[0] ?? "")
    : "";

/** id → nome scelto, per le creature che ne hanno uno. Gli errori del file finiscono in console. */
export function nomiTuoi(originali: ReadonlyMap<string, string>): Map<string, string> {
  if (!TESTO) return new Map();
  const { nomi, problemi } = leggiNomi(TESTO, originali);
  for (const p of problemi) console.warn(`asset/nomi.txt, riga ${p.riga}: ${p.perche}`);
  return nomi;
}
