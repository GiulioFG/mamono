/**
 * `asset/carte.css`: le regole CSS tue per le carte (bordi, angoli, colori, impaginazione).
 *
 * Il file si legge come TESTO e finisce in un `<style>` messo dopo il foglio del gioco, così le
 * sue regole vincono a parità di selettore. Come testo e non come foglio di Vite di proposito:
 * Vite controlla la sintassi del CSS che importa, e un punto e virgola dimenticato in un file
 * tuo fermerebbe tutto il gioco (in `npm run build` addirittura la costruzione). Il browser,
 * invece, salta la regola sbagliata e tiene le altre.
 *
 * Con `npm run dev`, salvare il file ricarica la pagina. Il modello con tutte le manopole lo
 * crea `npm run asset` (vedi `modelloCss` in `asset/stile-carte-modello.ts`).
 */

const TESTO: string =
  import.meta.env && import.meta.env.MODE !== "test"
    ? ((Object.values(import.meta.glob("/asset/carte.css", { eager: true, query: "?raw", import: "default" })) as string[])[0] ?? "")
    : "";

/** Mette il CSS di `asset/carte.css` nella pagina (una volta sola: chiamarla di nuovo lo sostituisce). */
export function applicaStileCarte(): void {
  if (typeof document === "undefined") return;
  document.querySelector("style[data-asset='carte.css']")?.remove();
  if (!TESTO.trim()) return;
  const el = document.createElement("style");
  el.dataset.asset = "carte.css";
  el.textContent = TESTO;
  document.head.append(el);
}
