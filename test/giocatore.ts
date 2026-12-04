import { nodo } from "../src/motore/mappa.ts";
import {
  aggiornaScontro,
  compraCarta,
  compraNinnolo,
  concludiScontro,
  decidiSquadraPiena,
  entra,
  esciDalMercante,
  lasciaEvento,
  nuovaRun,
  opzionePossibile,
  prossimoAtto,
  raggiungibili,
  riposa,
  scegliOpzione,
  scegliRicompensa,
  type Bonus,
  type StatoRun,
} from "../src/motore/run.ts";
import { fineTurno, giocaCarta, puoGiocare } from "../src/motore/scontro.ts";

/**
 * Un giocatore automatico SENZA strategia, usato dai test della run e da quello dell'equilibrio.
 *
 * Gioca le carte da sinistra (Cattura per prima, se può), prende la prima carta offerta, sceglie la
 * prima opzione possibile negli eventi, dal mercante compra il primo ninnolo che si può permettere
 * (poi la prima carta), va a riposare quando la squadra è sotto il 50% dei PV, e altrimenti
 * preferisce gli scontri normali. A squadra piena lascia andare la nuova.
 *
 * Una persona gioca molto meglio: le sue vittorie sono un PAVIMENTO, non la difficoltà vera.
 */
export function giocaRun(seme: number, iniziale: string, passiMassimi = 30000, bonus: Bonus = {}): StatoRun {
  let run = nuovaRun(seme, iniziale, bonus);
  for (let passi = 0; passi < passiMassimi && run.fase.tipo !== "fine"; passi++) run = unPasso(run);
  return run;
}

export function unPasso(run: StatoRun): StatoRun {
  const f = run.fase;
  switch (f.tipo) {
    case "mappa": {
      const pv = run.squadra.reduce((t, m) => t + m.pv, 0) / run.squadra.reduce((t, m) => t + m.pvMax, 0);
      const voglia = pv < 0.5 ? "riposo" : "scontro";
      const scelte = raggiungibili(run);
      return entra(run, scelte.find((id) => nodo(run.mappa, id).tipo === voglia) ?? scelte[0]);
    }
    case "riposo":
      return riposa(run);
    case "ricompensa":
      return scegliRicompensa(run, f.carte[0]);
    case "squadra-piena":
      return decidiSquadraPiena(run, null);
    case "evento": {
      if (f.esito !== null) return lasciaEvento(run);
      const opzioni = [0, 1, 2, 3].filter((i) => opzionePossibile(run, i));
      return scegliOpzione(run, opzioni[0]);
    }
    case "mercante": {
      const ninnolo = f.ninnoli.findIndex((o) => !o.venduta && o.prezzo <= run.monete);
      if (ninnolo >= 0) return compraNinnolo(run, ninnolo);
      const carta = f.carte.findIndex((o) => !o.venduta && o.prezzo <= run.monete);
      if (carta >= 0) return compraCarta(run, carta);
      return esciDalMercante(run);
    }
    case "fine-atto":
      return prossimoAtto(run, f.ninnoli[0] ?? null);
    case "scontro": {
      let sc = f.scontro;
      if (sc.esito !== "in-corso") return concludiScontro(run);
      const cattura = sc.mano.findIndex((id, i) => id.startsWith("cattura") && puoGiocare(sc, i).ok);
      const i = cattura >= 0 ? cattura : sc.mano.findIndex((_, j) => puoGiocare(sc, j).ok);
      sc = i >= 0 ? giocaCarta(sc, i) : fineTurno(sc);
      return aggiornaScontro(run, sc);
    }
    case "fine":
      return run;
  }
}
