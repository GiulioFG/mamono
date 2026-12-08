import { beforeAll } from "vitest";

/**
 * Il livello 3 nei test (brief del gameplay nuovo, §7): lo stesso del gioco, con un limite di nodi
 * più basso, circa 5 ms per turno invece di qualche centesimo di secondo. Senza, i test che fanno
 * giocare i campioni (`avventura.test.ts`) e gli altri duelli al livello 3 porterebbero la suite
 * oltre il minuto. Quanto è bravo il livello 3 del gioco lo misura lo script
 * (`scripts/misure-vie.ts`, sezioni `livelli` e `palestre`), non i test.
 *
 * Si carica prima di ogni file di test (`setupFiles` in `vite.config.ts`). L'import è dentro
 * `beforeAll`, e non in cima, perché alcuni file sostituiscono un modulo del gioco con `vi.mock`
 * (`tetto-bonus.test.ts` cambia il Focolare in `numeri.ts`): importato qui in cima, il livello 3
 * caricherebbe le regole con i numeri veri prima del file di test, e il file userebbe quelle.
 * In `beforeAll` il file di test ha già caricato le sue.
 */
beforeAll(async () => {
  const { LIMITI_GIOCO, limitaLivello3 } = await import("../src/duello/ia3.ts");
  limitaLivello3({ ...LIMITI_GIOCO, nodi: 100 });
});
