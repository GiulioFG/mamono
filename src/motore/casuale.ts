/**
 * Casualità con seme (mulberry32).
 *
 * Lo stato del generatore è un solo numero intero e vive DENTRO lo stato della partita: così una
 * partita salvata riprende con gli stessi «dadi», e un test con lo stesso seme dà sempre lo stesso
 * risultato. Per questo il motore non chiama mai Math.random(): solo l'interfaccia lo usa, una
 * volta, per scegliere il seme di una partita nuova.
 */
export interface ConSeme {
  seme: number;
}

/** Numero in [0, 1). Fa avanzare il seme: chiamarla due volte dà due numeri diversi. */
export function casuale(s: ConSeme): number {
  s.seme = (s.seme + 0x6d2b79f5) | 0;
  let t = s.seme;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Intero in [0, n). */
export function intero(s: ConSeme, n: number): number {
  return Math.floor(casuale(s) * n);
}

/**
 * Mescola sul posto (Fisher-Yates) e restituisce lo stesso array. Mutare va bene: il motore lavora
 * sempre su una copia dello stato, mai su quello che l'interfaccia sta mostrando.
 */
export function mescola<T>(s: ConSeme, v: T[]): T[] {
  for (let i = v.length - 1; i > 0; i--) {
    const j = intero(s, i + 1);
    [v[i], v[j]] = [v[j], v[i]];
  }
  return v;
}
