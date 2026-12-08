import { defineConfig } from "vitest/config";

/**
 * base "./": il gioco funziona da qualunque cartella, anche se un giorno finisce su GitHub Pages
 * sotto /<nome-repo>/. La PWA (installabile, offline) arriva con la pubblicazione: per ora no.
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
