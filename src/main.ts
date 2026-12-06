/**
 * Due giochi in una pagina:
 *   - l'AVVENTURA (il gioco di carte con le regioni dell'arcipelago): quello che parte normalmente;
 *   - la SPEDIZIONE (il roguelike delle fasi 0-5): con `?modo=spedizione` nell'indirizzo, o dal
 *     titolo dell'avventura.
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
  // Dopo i fogli del gioco e delle schermate (arrivano con gioco.ts): così `asset/carte.css` vince.
  (await import("./asset/stile-carte.ts")).applicaStileCarte();
  await avviaGioco(radice);
}

export {};
