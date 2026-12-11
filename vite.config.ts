import { defineConfig } from "vitest/config";

/**
 * base "./": il gioco funziona da qualunque cartella; su GitHub Pages sta sotto /mamono/ (vedi
 * «Pubblicazione» nel README). Installabile e offline (PWA) ancora no.
 *
 * `test.setupFiles`: prima di ogni file di test, il limite di nodi del livello 3 dei test
 * (`test/limiti-ia.ts`). `defineConfig` viene da `vitest/config`, che è quello di Vite con in più
 * il campo `test`.
 */
export default defineConfig({
  base: "./",
  build: { target: "es2022" },
  test: { setupFiles: ["test/limiti-ia.ts"] },
});
