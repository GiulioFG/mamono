import { caricaCarattere } from "./asset/risorse.ts";
import { installaCielo } from "./grafica/cielo.ts";
import * as album from "./schermi/album.ts";
import { avvia, registra, type Schermata } from "./schermi/app.ts";
import * as bacheca from "./schermi/bacheca.ts";
import * as bottega from "./schermi/bottega.ts";
import * as dorsi from "./schermi/dorsi.ts";
import * as buste from "./schermi/buste.ts";
import * as duello from "./schermi/duello.ts";
import * as finale from "./schermi/finale.ts";
import { installaAnteprima } from "./schermi/anteprima.ts";
import { installaInclinazione } from "./schermi/inclina.ts";
import * as mazzi from "./schermi/mazzi.ts";
import * as obiettivi from "./schermi/obiettivi.ts";
import * as officina from "./schermi/officina.ts";
import * as regioni from "./schermi/regioni.ts";
import * as scalata from "./schermi/scalata.ts";
import { installaSviluppo } from "./schermi/sviluppo.ts";
import * as sceltaMazzo from "./schermi/scelta-mazzo.ts";
import * as titolo from "./schermi/titolo.ts";

/**
 * L'avventura: registra le schermate e parte dal titolo. Il percorso, dal 06/12/2026: titolo →
 * scelta del mazzo → scelta della regione → regione (palestre e campione) → duello → di nuovo la
 * regione.
 *
 * Ogni modulo di schermata esporta `SCHERMATE` (nome → funzione). Una schermata nuova = un file
 * in `schermi/` e una riga qui sotto.
 */
const MODULI: Array<{ SCHERMATE: Record<string, Schermata> }> = [
  titolo,
  sceltaMazzo,
  regioni,
  scalata,
  duello,
  finale,
  buste,
  mazzi,
  album,
  dorsi,
  officina,
  bottega,
  bacheca,
  obiettivi,
];

export async function avviaGioco(el: HTMLElement): Promise<void> {
  for (const m of MODULI) for (const [nome, s] of Object.entries(m.SCHERMATE)) registra(nome, s);
  void caricaCarattere();
  installaInclinazione();
  installaAnteprima();
  installaSviluppo();
  installaCielo();
  avvia(el, "titolo");
}
