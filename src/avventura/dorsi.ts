/**
 * I DORSI delle carte (12/12/2026, chiesti da Giulio: «altri dorsi da sbloccare piano piano con
 * degli obiettivi»). Quello di serie è il Sigillo; gli altri quattro si aprono ognuno con un
 * obiettivo difficile (`avventura/obiettivi.ts`, in fondo all'elenco), e chi li ha aperti sceglie
 * quale usare dallo schermo dei dorsi (`schermi/dorsi.ts`).
 *
 * Qui ci sono solo i DATI, e nessun import: questo file lo leggono il catalogo degli asset
 * (`asset/catalogo.ts`, perché senza una voce lì il gioco non legge l'immagine), il testo dei
 * premi (`economia.ts`) e gli obiettivi. Le regole (quale è aperto, quale è in uso) stanno in
 * `obiettivi.ts`, che conosce la partita: scritte qui farebbero un giro di import con `economia.ts`.
 *
 * Un dorso si vede solo sulle TUE carte (mazzo, premi, pescate, buste): l'avversario tiene il
 * Sigillo, come due giocatori seduti allo stesso tavolo con le loro bustine.
 */

export interface Dorso {
  id: string;
  nome: string;
  /** Una riga su cosa c'è disegnato: lo schermo dei dorsi la mette sotto il nome. */
  disegno: string;
}

/** Il dorso che hanno tutti dall'inizio, e quello dell'avversario. */
export const DORSO_DI_SERIE = "sigillo";

/**
 * In ordine di rarità: il Sigillo di serie, poi i quattro da sbloccare, dal meno al più difficile
 * (l'ordine degli obiettivi in `obiettivi.ts` è questo). I nomi sono quelli dei file mandati da
 * Giulio. L'immagine è `asset/interfaccia/dorso-<id>` (`idAssetDorso`), tranne quella di serie,
 * che resta `interfaccia/dorso` com'era.
 */
export const DORSI: readonly Dorso[] = [
  { id: DORSO_DI_SERIE, nome: "Sigillo", disegno: "Il cerchio dei sei sigilli attorno al cristallo." },
  { id: "draghi", nome: "Draghi", disegno: "Due draghi d'oro che si inseguono attorno alla perla." },
  { id: "grimorio", nome: "Grimorio", disegno: "La copertina di un libro antico, con l'opale al centro." },
  { id: "portale", nome: "Portale", disegno: "I sei elementi che girano dentro lo stesso vortice." },
  { id: "corona", nome: "Corona", disegno: "La corona alata, sopra e sotto come su una carta da gioco." },
];

/** Gli id dei dorsi da sbloccare, nell'ordine di `DORSI`. */
export const DORSI_DA_SBLOCCARE: readonly string[] = DORSI.filter((d) => d.id !== DORSO_DI_SERIE).map((d) => d.id);

export function eDorso(id: unknown): id is string {
  return typeof id === "string" && DORSI.some((d) => d.id === id);
}

export function dorso(id: string): Dorso {
  const d = DORSI.find((x) => x.id === id);
  if (!d) throw new Error(`Dorso sconosciuto: ${id}`);
  return d;
}

/** L'id dell'immagine nella cartella `asset/`: «interfaccia/dorso» per il Sigillo, «interfaccia/dorso-draghi» per gli altri. */
export function idAssetDorso(id: string): string {
  return id === DORSO_DI_SERIE ? "interfaccia/dorso" : `interfaccia/dorso-${id}`;
}
