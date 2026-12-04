/**
 * I sei tipi elementali, in ORDINE DI CICLO: ognuno batte il successivo e soffre il precedente
 * (l'ultimo batte il primo). L'ordine qui sotto È la tabella dei vantaggi: spostare una voce cambia
 * chi batte chi.
 *
 *   brace → germoglio → pietra → tuono → marea → ombra → brace
 *   (la brace brucia il germoglio, le radici spaccano la pietra, la pietra scarica il tuono,
 *    il tuono elettrizza la marea, la marea dissolve l'ombra, l'ombra soffoca la brace)
 */
export const TIPI = ["brace", "germoglio", "pietra", "tuono", "marea", "ombra"] as const;
export type Tipo = (typeof TIPI)[number];

export const SUPER_EFFICACE = 1.5;
export const POCO_EFFICACE = 0.5;

/** Quanto pesa un colpo di tipo `attacco` su una creatura di tipo `difesa`. */
export function moltiplicatore(attacco: Tipo, difesa: Tipo): number {
  const a = TIPI.indexOf(attacco);
  const d = TIPI.indexOf(difesa);
  if ((a + 1) % TIPI.length === d) return SUPER_EFFICACE;
  if ((d + 1) % TIPI.length === a) return POCO_EFFICACE;
  return 1;
}
