import { impostaTemi } from "../carte/aspetti.ts";
import { ID_CREATURE_CARTE } from "../carte/carte.ts";
import { leggiTemi } from "../asset/temi.ts";

/**
 * I temi degli aspetti presi da `asset/aspetti.txt` (vedi `asset/temi.ts`). Si importa una volta
 * all'avvio (`main.ts`): da lì `temi()` di `carte/aspetti.ts` restituisce quelli del file.
 *
 * Come per i nomi (`nomi-tuoi.ts`), fuori da Vite e nei test valgono i temi del codice: i test
 * contano gli aspetti dei temi predefiniti, e lo script degli asset il file lo legge da sé.
 *
 * Un file che non c'è lascia i temi predefiniti; un file che c'è ma non ha temi validi vuol dire
 * «solo i cromatici».
 */
const FILE: string[] =
  import.meta.env && import.meta.env.MODE !== "test"
    ? (Object.values(import.meta.glob("/asset/aspetti.txt", { eager: true, query: "?raw", import: "default" })) as string[])
    : [];

if (FILE.length) {
  const { temi, problemi } = leggiTemi(FILE[0], ID_CREATURE_CARTE);
  for (const p of problemi) console.warn(`asset/aspetti.txt, riga ${p.riga}: ${p.perche}`);
  impostaTemi(temi);
}
