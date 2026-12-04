import { defineConfig } from "vite";

/**
 * base "./": il gioco funziona da qualunque cartella, anche se un giorno finisce su GitHub Pages
 * sotto /<nome-repo>/. La PWA (installabile, offline) arriva con la pubblicazione: per ora no.
 */
export default defineConfig({
  base: "./",
  build: { target: "es2022" },
});
