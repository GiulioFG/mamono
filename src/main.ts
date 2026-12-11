/**
 * Due giochi in una pagina:
 *   - l'AVVENTURA (il gioco di carte con le regioni dell'arcipelago): quello che parte normalmente;
 *   - la SPEDIZIONE (il roguelike delle fasi 0-5): solo con `?modo=spedizione` nell'indirizzo
 *     (la voce «Cronache antiche» del titolo è stata tolta l'11/12/2026).
 * Ognuno carica il suo foglio di stile, quindi i due non si pestano i piedi.
 */
const radice = document.querySelector<HTMLElement>("#app")!;
const modo = new URLSearchParams(location.search).get("modo");

if (modo === "spedizione") {
  await import("./stile.css");
  const { avvia } = await import("./ui/app.ts");
  avvia(radice);
} else {
  await import("./schermi/gioco.css");
  const { avviaGioco } = await import("./gioco.ts");
  await avviaGioco(radice);
}

export {};
