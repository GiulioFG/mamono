/**
 * Il nome più vicino in un elenco (per suggerire la correzione di un nome scritto male:
 * «favilo» → «favillo»). Sta da solo, senza dipendenze, perché lo usano sia il catalogo degli
 * asset sia i nomi delle creature, e i dati delle creature non possono importare il catalogo
 * (il catalogo importa loro).
 */

/** Null se nessuno è abbastanza vicino: un suggerimento sbagliato confonde più di nessuno. */
export function piuVicino(id: string, ids: readonly string[]): string | null {
  let meglio: string | null = null;
  let distanza = Infinity;
  for (const altro of ids) {
    const d = levenshtein(id, altro);
    if (d < distanza) {
      distanza = d;
      meglio = altro;
    }
  }
  return distanza <= Math.max(2, Math.floor(id.length / 4)) ? meglio : null;
}

function levenshtein(a: string, b: string): number {
  const riga = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonale = riga[0];
    riga[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const sopra = riga[j];
      riga[j] = Math.min(riga[j] + 1, riga[j - 1] + 1, diagonale + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonale = sopra;
    }
  }
  return riga[b.length];
}
