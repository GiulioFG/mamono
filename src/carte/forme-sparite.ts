import { ID_DI_PRIMA, idDiPrima } from "./id-di-prima.ts";

/**
 * LE FORME CHE NON CI SONO PIÙ: le 54 forme evolute sparite col passo A della fase 2 del brief del
 * gameplay nuovo (§4.5, l'08/12/2026, commit 74d1511), quando ogni base ha cominciato a crescere
 * secondo il suo ruolo. Erano 108; ne restano 54 con una via, più le 6 risvegliate. Spariscono
 * tutte le forme delle sei bestie (36) e le fasi 2 dei sei spiriti (18).
 *
 * Perché un elenco scritto e non calcolato: il codice di oggi quelle forme non le costruisce più,
 * quindi non sa che sono esistite. Senza questo elenco un disegno o una riga di `nomi.txt` con uno
 * di quei nomi era «un nome che non corrisponde a niente», e il controllo proponeva il nome più
 * vicino: `cenerino-aggro-2` → `cenerino-aggro-1`, `tizzonante` → `tizzone`. Un consiglio sbagliato
 * due volte: il file andava a fare da carta a un'altra creatura, e chi disegna pensava di aver
 * sbagliato una lettera invece di sapere che quella forma non si disegna più (era già successo coi
 * nomi, «forse «grevo»?», nella revisione del passo A).
 *
 * Ricavato dalla storia di git: gli `ID_FORME` del commit c7b9a5f (l'ultimo prima del passo A)
 * meno quelli di oggi. Base per base, nell'ordine delle forme di allora (via Aggro, Control,
 * Utility, fase 1 e 2). Non cresce: se un giorno sparisce un'altra forma, va aggiunta qui, con la
 * data nella spiegazione di chi la usa (`percheSparita`).
 *
 * Otto di queste hanno un nome (tizzonante, muschione, selvarbo, grevone, nembone, marosone,
 * scogliera, foscuro): erano evolute di prima delle vie (`ID_DI_PRIMA`) e sono ancora creature
 * della Spedizione, che prende i nomi dallo stesso `nomi.txt`. Il loro DISEGNO non lo usa nessuno
 * (la Spedizione non mostra carte), ma la loro riga di `nomi.txt` resta buona.
 *
 * Senza dipendenze di proposito, come `id-di-prima.ts`: lo leggono anche i nomi di `nomi.txt`
 * (`asset/nomi.ts`), che le carte importano.
 */
export const FORME_SPARITE: Readonly<Record<string, readonly string[]>> = {
  tizzone: ["tizzonante", "tizzone-aggro-2", "tizzone-control-1", "tizzone-control-2", "tizzone-utility-1", "tizzone-utility-2"],
  cenerino: ["cenerino-aggro-2", "cenerino-control-2", "cenerino-utility-2"],
  muschietto: ["muschietto-aggro-1", "muschietto-aggro-2", "muschione", "selvarbo", "muschietto-utility-1", "muschietto-utility-2"],
  ghiandino: ["ghiandino-aggro-2", "ghiandino-control-2", "ghiandino-utility-2"],
  grevo: ["grevo-aggro-1", "grevo-aggro-2", "grevone", "grevo-control-2", "grevo-utility-1", "grevo-utility-2"],
  basaltino: ["basaltino-aggro-2", "basaltino-control-2", "basaltino-utility-2"],
  volticchio: ["volticchio-aggro-2", "volticchio-control-2", "volticchio-utility-2"],
  nembino: ["nembino-aggro-1", "nembino-aggro-2", "nembone", "nembino-control-2", "nembino-utility-1", "nembino-utility-2"],
  ondina: ["marosone", "ondina-control-2", "ondina-utility-2"],
  corallina: ["corallina-aggro-1", "corallina-aggro-2", "scogliera", "corallina-control-2", "corallina-utility-1", "corallina-utility-2"],
  fosco: ["foscuro", "fosco-aggro-2", "fosco-control-1", "fosco-control-2", "fosco-utility-1", "fosco-utility-2"],
  nebbiolo: ["nebbiolo-aggro-2", "nebbiolo-control-2", "nebbiolo-utility-2"],
};

export const ID_FORME_SPARITE: readonly string[] = Object.values(FORME_SPARITE).flat();

const LINEA = new Map(Object.entries(FORME_SPARITE).flatMap(([linea, ids]) => ids.map((id) => [id, linea] as const)));
const CON_UN_NOME = new Set(Object.values(ID_DI_PRIMA));

/**
 * Di quale base era la forma sparita `id`, o null se `id` non è una forma sparita. Vale anche per
 * la cromatica (`tizzone-control-1-cromatico`) e per l'id a schema di una sparita col nome
 * (`tizzone-aggro-1` è tizzonante): chi disegnava costruiva il nome del file dalla regola.
 */
export function lineaSparita(id: string): string | null {
  const senza = id.replace(/-cromatico$/, "");
  return LINEA.get(senza) ?? LINEA.get(idDiPrima(senza) ?? "") ?? null;
}

/**
 * Perché il gioco non usa il disegno di una forma sparita (`id` come in `lineaSparita`), in una
 * frase da mettere dopo il nome del file; null se non è una forma sparita. MAI un suggerimento
 * verso un altro id: non c'è un nome giusto, la forma non si disegna più. Per le otto col nome si
 * dice anche che la riga di `nomi.txt` resta buona, perché chi legge «non c'è più» la
 * cancellerebbe, e toglierebbe il nome a una creatura della Spedizione.
 */
export function percheSparita(id: string): string | null {
  const linea = lineaSparita(id);
  if (!linea) return null;
  const senza = id.replace(/-cromatico$/, "");
  const vero = CON_UN_NOME.has(senza) ? senza : (idDiPrima(senza) ?? senza);
  // «la riga» e non «il nome»: selvarbo e marosone un tuo nome non ce l'hanno (§4.5).
  const nome = CON_UN_NOME.has(vero) ? ` (la sua riga in nomi.txt resta buona: la usa la Spedizione)` : "";
  return `questa forma di ${linea} non c'è più dall'08/12/2026, quando ogni base ha cominciato a crescere secondo il suo ruolo: il gioco non usa il disegno, e non c'è un nome giusto da dargli${nome}`;
}
