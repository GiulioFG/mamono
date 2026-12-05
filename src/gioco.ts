import { caricaCarattere, precarica } from "./asset/risorse.ts";
import * as album from "./schermi/album.ts";
import { avvia, registra, type Schermata } from "./schermi/app.ts";
import * as bacheca from "./schermi/bacheca.ts";
import * as bottega from "./schermi/bottega.ts";
import * as buste from "./schermi/buste.ts";
import * as duello from "./schermi/duello.ts";
import * as luogo from "./schermi/luogo.ts";
import * as mazzi from "./schermi/mazzi.ts";
import * as mondo from "./schermi/mondo.ts";
import * as obiettivi from "./schermi/obiettivi.ts";
import * as officina from "./schermi/officina.ts";
import * as sceltaMazzo from "./schermi/scelta-mazzo.ts";
import * as titolo from "./schermi/titolo.ts";

/**
 * L'avventura: registra le schermate, carica gli asset personalizzati che servono subito (sprite,
 * tessere, mappa: chi disegna su canvas li vuole pronti) e parte dal titolo.
 *
 * Ogni modulo di schermata esporta `SCHERMATE` (nome → funzione). Una schermata nuova = un file
 * in `schermi/` e una riga qui sotto.
 */
const MODULI: Array<{ SCHERMATE: Record<string, Schermata> }> = [
  titolo,
  sceltaMazzo,
  luogo,
  mondo,
  duello,
  buste,
  mazzi,
  album,
  officina,
  bottega,
  bacheca,
  obiettivi,
];

export async function avviaGioco(el: HTMLElement): Promise<void> {
  for (const m of MODULI) for (const [nome, s] of Object.entries(m.SCHERMATE)) registra(nome, s);
  void caricaCarattere();
  // Al massimo un secondo e mezzo: se un'immagine è lenta, il gioco parte col ripiego e la
  // mostrerà appena arriva.
  await Promise.race([precarica(["personaggi", "tile", "mondo"]), new Promise((r) => setTimeout(r, 1500))]);
  avvia(el, "titolo");
}
