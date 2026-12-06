import { leggiNomi } from "../asset/nomi.ts";

/**
 * I nomi scritti in `asset/nomi.txt` (vedi `asset/nomi.ts`): per le carte dell'avventura
 * (`carte/carte.ts`) e per le creature della Spedizione (`dati/creature.ts`).
 *
 * Il file lo legge Vite quando costruisce la pagina (`import.meta.glob`, come le immagini di
 * `asset/`), quindi con `npm run dev` una modifica ricarica la pagina da sola.
 *
 * Due casi in cui il file non si legge, di proposito:
 * - fuori da Vite (`npm run asset` gira con Node, dove `import.meta.env` non c'è e la chiamata a
 *   `import.meta.glob` non va nemmeno valutata): lo script il file lo legge da sé;
 * - nei test (`MODE === "test"`): non devono diventare rossi perché hai scritto un nome. Lì le
 *   carte si chiamano col loro id e le creature della Spedizione col nome del codice.
 */
const TESTO: string =
  import.meta.env && import.meta.env.MODE !== "test"
    ? ((Object.values(import.meta.glob("/asset/nomi.txt", { eager: true, query: "?raw", import: "default" })) as string[])[0] ?? "")
    : "";

/**
 * id → nome scritto, solo le righe col nome. Senza controllo degli id: le carte non si possono
 * importare da qui (`carte.ts` importa questo file), e il controllo vero lo fa `npm run asset`.
 */
const NOMI: ReadonlyMap<string, string> = (() => {
  if (!TESTO) return new Map();
  const { nomi, problemi } = leggiNomi(TESTO);
  for (const p of problemi) console.warn(`asset/nomi.txt, riga ${p.riga}: ${p.perche}`);
  return nomi;
})();

/** Il nome scritto in `nomi.txt` per una carta, o undefined se la riga è vuota (o manca). */
export function nomeTuo(id: string): string | undefined {
  return NOMI.get(id);
}

/**
 * Per la Spedizione: id → nome scritto, solo per le creature in `originali`. Chi non ha un nome
 * scritto tiene il suo (`originali`), quindi lì il file vuoto non cambia niente.
 */
export function nomiTuoi(originali: ReadonlyMap<string, string>): Map<string, string> {
  return new Map([...NOMI].filter(([id]) => originali.has(id)));
}
