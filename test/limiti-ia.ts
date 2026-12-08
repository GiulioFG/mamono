import { beforeAll } from "vitest";

/**
 * Il livello 3 nei test (brief del gameplay nuovo, §7, che lo chiede): lo stesso del gioco, con 100
 * nodi invece di 6000, cioè le giocate e la risposta nel primo mondo soltanto, circa 5 ms per turno.
 * Senza (misurato l'08/12/2026, la revisione del passo B) la suite non passa il minuto: dura circa
 * 32 s come con il limite, perché le palestre di `avventura.test.ts` salgono da 25 a 32 s ma girano
 * accanto agli altri file. Tre test ci mettono più dei 5 secondi di default (i 48 duelli col Proxy
 * di `evento-nascosto.test.ts`, 5,7 s, e due di `duello-vista.test.ts`, 13,6 e 5,7 s), ma hanno un
 * tempo massimo di 20 s. Il motivo vero è un altro: uno di `duello-vista.test.ts`, che vuole vedere
 * tutte e sei le abilità in pochi duelli interi, in quei duelli ne vede cinque: i duelli dei test
 * sono scelti con questo limite. I mondi dal secondo al
 * sesto li prova un test apposta, coi limiti del gioco (`livello3.test.ts`). Quanto è bravo il
 * livello 3 del gioco lo misura lo script (`scripts/misure-vie.ts`, sezioni `livelli` e
 * `palestre`), non i test.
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
