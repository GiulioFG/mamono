/**
 * Le evolute e le supreme di prima delle vie: la forma che sono diventate (brief delle vie, §9),
 * dall'id «a schema» (`<base>-<via>-<fase>`) a quello che hanno tenuto. Tengono l'id per i nomi
 * in `nomi.txt`, i disegni in `asset/carte/` e i salvataggi di prima.
 *
 * Sta in un file suo, SENZA DIPENDENZE, perché lo leggono anche i nomi di `nomi.txt`
 * (`asset/nomi.ts`), e le carte importano i nomi: preso da `forme.ts` farebbe un giro (carte →
 * nomi-tuoi → nomi → forme → carte). `forme.ts` lo riesporta.
 */
export const ID_DI_PRIMA: Record<string, string> = {
  "favillo-aggro-1": "fiammardo",
  "favillo-aggro-2": "fiammagno",
  "tizzone-aggro-1": "tizzonante",
  "cenerino-utility-1": "ceneraccio",
  "muschietto-control-1": "muschione",
  "muschietto-control-2": "selvarbo",
  "felcina-utility-1": "frondosa",
  "ghiandino-control-1": "quercione",
  "grevo-control-1": "grevone",
  "basaltino-utility-1": "basaltone",
  "ciottolo-aggro-1": "macigno",
  "scattino-aggro-1": "saettone",
  "volticchio-utility-1": "anellampo",
  "nembino-control-1": "nembone",
  "ondina-aggro-1": "ondalta",
  "ondina-aggro-2": "marosone",
  "corallina-control-1": "scogliera",
  "medusella-utility-1": "medusalta",
  "fosco-aggro-1": "foscuro",
  "nebbiolo-utility-1": "caligine",
  "penombra-control-1": "tenebrone",
};

/**
 * L'id vero di un id scritto «a schema» per una delle 21 forme che hanno tenuto quello di prima,
 * anche con `-cromatico` in coda: `tizzone-aggro-1` → `tizzonante`, `tizzone-aggro-1-cromatico` →
 * `tizzonante-cromatico`. Null per tutto il resto, compresi gli id già giusti.
 *
 * Serve perché chi dà un nome o salva un disegno costruisce l'id dalla regola del brief, e non
 * può sapere quali forme fanno eccezione. Il nome più vicino (`piuVicino`) qui sbaglia quasi
 * sempre: fra 278 id che differiscono di una lettera, `tizzone-aggro-1` è più vicino a
 * `tizzone-aggro-2` che a `tizzonante`.
 */
export function idDiPrima(id: string): string | null {
  const m = /^(.+?)(-cromatico)?$/.exec(id);
  if (!m || !Object.hasOwn(ID_DI_PRIMA, m[1])) return null;
  return ID_DI_PRIMA[m[1]] + (m[2] ?? "");
}
