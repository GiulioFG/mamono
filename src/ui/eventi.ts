import { creatura } from "../dati/creature.ts";
import type { StatoRun } from "../motore/run.ts";

/**
 * Cosa è appena successo, ricavato confrontando lo stato di prima con quello di dopo. Suoni ed
 * effetti visivi leggono da qui: il motore non sa niente di loro, e l'interfaccia non deve
 * spargere «suona qui» in ogni pulsante. Funzione PURA, quindi si prova senza browser.
 *
 * Il confronto è sui numeri (PV, blocco, monete, contatori), non sul registro di testo: il testo
 * può cambiare, i numeri dicono sempre la verità.
 */
export type Evento =
  | { tipo: "incontro"; boss: boolean }
  | { tipo: "carta" }
  | { tipo: "turno" }
  | { tipo: "colpo-dato"; danni: number }
  | { tipo: "colpo-subito"; danni: number }
  | { tipo: "parato"; blocco: number }
  | { tipo: "cura"; quanto: number }
  | { tipo: "vittoria" }
  | { tipo: "catturata" }
  | { tipo: "ko" }
  | { tipo: "sconfitta" }
  | { tipo: "evoluzione"; da: string; a: string }
  | { tipo: "monete"; quante: number }
  | { tipo: "spesa" }
  | { tipo: "ninnolo" }
  | { tipo: "atto" }
  | { tipo: "run-vinta" }
  | { tipo: "run-persa" };

export function cosaSuccede(prima: StatoRun | null, dopo: StatoRun): Evento[] {
  const ev: Evento[] = [];
  if (prima === null) return ev;
  const a = prima.fase;
  const b = dopo.fase;

  if (b.tipo === "scontro" && (a.tipo !== "scontro" || a.nodo !== b.nodo)) {
    ev.push({ tipo: "incontro", boss: creatura(b.scontro.nemico.creatura).ruolo === "boss" });
  }

  if (a.tipo === "scontro" && b.tipo === "scontro" && a.nodo === b.nodo) {
    const p = a.scontro;
    const s = b.scontro;
    const stessoTurno = s.turno === p.turno;
    if (stessoTurno && s.mano.length < p.mano.length) ev.push({ tipo: "carta" });

    const dato = p.nemico.pv - s.nemico.pv;
    if (dato > 0) ev.push({ tipo: "colpo-dato", danni: dato });

    // Squadra: i PV si confrontano membro per membro (chi entra in campo cambia l'indice attivo).
    const pvPrima = p.squadra.reduce((t, m) => t + m.pv, 0);
    const pvDopo = s.squadra.reduce((t, m) => t + m.pv, 0);
    if (pvDopo < pvPrima) ev.push({ tipo: "colpo-subito", danni: pvPrima - pvDopo });
    if (pvDopo > pvPrima) ev.push({ tipo: "cura", quanto: pvDopo - pvPrima });
    if (s.squadra.filter((m) => m.pv === 0).length > p.squadra.filter((m) => m.pv === 0).length && s.esito !== "sconfitta") {
      ev.push({ tipo: "ko" });
    }

    // Il blocco si azzera a inizio turno: conta solo quello guadagnato nello stesso turno.
    const bloccoPrima = p.squadra[p.attivo]?.blocco ?? 0;
    const bloccoDopo = s.squadra[s.attivo]?.blocco ?? 0;
    if (stessoTurno && s.attivo === p.attivo && bloccoDopo > bloccoPrima) ev.push({ tipo: "parato", blocco: bloccoDopo - bloccoPrima });

    if (s.turno > p.turno && s.esito === "in-corso") ev.push({ tipo: "turno" });
    if (p.esito === "in-corso" && s.esito !== "in-corso") {
      ev.push({ tipo: s.esito === "vittoria" ? "vittoria" : s.esito === "catturata" ? "catturata" : "sconfitta" });
    }
  } else {
    // Fuori dallo scontro (riposo, eventi, fine atto): la squadra può solo guarire o ferirsi.
    const pvPrima = prima.squadra.reduce((t, m) => t + m.pv, 0);
    const pvDopo = dopo.squadra.reduce((t, m) => t + m.pv, 0);
    if (a.tipo !== "scontro" && pvDopo > pvPrima) ev.push({ tipo: "cura", quanto: pvDopo - pvPrima });
    if (a.tipo !== "scontro" && pvDopo < pvPrima) ev.push({ tipo: "colpo-subito", danni: pvPrima - pvDopo });
  }

  if (dopo.statistiche.evoluzioni > prima.statistiche.evoluzioni) {
    for (const m of dopo.squadra) {
      const da = creatura(m.creatura).evoluzioneDi;
      if (da && prima.squadra.some((x) => x.creatura === da)) ev.push({ tipo: "evoluzione", da, a: m.creatura });
    }
  }

  if (dopo.monete > prima.monete) ev.push({ tipo: "monete", quante: dopo.monete - prima.monete });
  if (dopo.monete < prima.monete) ev.push({ tipo: "spesa" });
  if (dopo.ninnoli.length > prima.ninnoli.length) ev.push({ tipo: "ninnolo" });
  if (dopo.atto > prima.atto) ev.push({ tipo: "atto" });
  if (a.tipo !== "fine" && b.tipo === "fine") ev.push({ tipo: b.esito === "vinta" ? "run-vinta" : "run-persa" });
  return ev;
}
