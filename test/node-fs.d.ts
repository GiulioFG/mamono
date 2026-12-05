/**
 * Il pezzetto di `node:fs` che serve ai test, dichiarato a mano: il progetto non ha i tipi di Node
 * (il gioco gira nel browser) e installarli tutti per una funzione sola non vale la pena.
 *
 * Serve perché Vitest consegna i file `.css` VUOTI, anche con `?raw`: per controllare il foglio
 * del gioco bisogna leggerlo dal disco.
 */
declare module "node:fs" {
  export function readFileSync(percorso: URL | string, codifica: "utf8"): string;
}
