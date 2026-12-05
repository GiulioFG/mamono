import { TIPI } from "../motore/tipi.ts";
import { esc, vai, type Dopo } from "./app.ts";
import { htmlSigillo } from "./carta-vista.ts";
import "./luogo.css";
import { avviso, menu } from "./menu.ts";
import { partita } from "./stato.ts";

/**
 * Il menu di pausa (START) del mondo e dei luoghi: mazzi, album, officina, opzioni, salva, titolo.
 * Sopra, chi gioca e i sigilli presi: è il colpo d'occhio sui progressi.
 *
 * La partita si salva da sola a ogni passo (`aggiorna` scrive subito): «Salva» lo dice e basta,
 * dopo aver chiesto alla schermata di fissare la posizione. Prima di andare altrove si chiama
 * `primaDiUscire`, così tornando si riparte dalla casella giusta.
 */
export interface OpzioniPausa {
  /** L'elemento sopra cui compare (la scena). */
  dentro: HTMLElement;
  /** Dove tornare dalle altre schermate. */
  dopo: Dopo;
  primaDiUscire?: () => void;
  /** Chiamata quando la pausa si chiude restando qui. */
  chiusa?: () => void;
}

export function apriPausa(o: OpzioniPausa): () => void {
  const p = partita();
  const vinte = Object.values(p.vittorie).reduce((a, b) => a + b, 0);
  const velo = document.createElement("div");
  velo.className = "pausa-velo";
  velo.innerHTML = `<div class="pausa riquadro" role="dialog" aria-label="Pausa">
    <div class="pausa-chi"><strong>${esc(p.nome)}</strong><span>${vinte} ${vinte === 1 ? "vittoria" : "vittorie"}</span></div>
    <div class="pausa-sigilli" title="Sigilli: ${p.sigilli.length} su 6">${TIPI.map((t) =>
      htmlSigillo(t, p.sigilli.includes(t) ? "pausa-sigillo" : "pausa-sigillo pausa-sigillo--manca"),
    ).join("")}</div>
    <div class="pausa-menu"></div>
  </div>`;
  o.dentro.append(velo);

  let chiusa = false;
  const chiudi = () => {
    if (chiusa) return;
    chiusa = true;
    smetti();
    velo.remove();
  };
  const esci = (schermo: string) => {
    o.primaDiUscire?.();
    chiudi();
    vai(schermo, { dopo: o.dopo });
  };
  const resta = () => {
    chiudi();
    o.chiusa?.();
  };
  const smetti = menu(
    velo.querySelector<HTMLElement>(".pausa-menu")!,
    [
      { testo: "Riprendi", azione: resta },
      { testo: "Mazzi", azione: () => esci("mazzi") },
      { testo: "Album", azione: () => esci("album") },
      { testo: "Officina degli asset", azione: () => esci("officina") },
      { testo: "Opzioni", azione: () => esci("opzioni") },
      {
        testo: "Salva",
        nota: "Il gioco salva anche da solo",
        azione: () => {
          o.primaDiUscire?.();
          avviso("Partita salvata");
        },
      },
      {
        testo: "Torna al titolo",
        azione: () => {
          o.primaDiUscire?.();
          chiudi();
          vai("titolo");
        },
      },
    ],
    { indietro: resta },
  );
  velo.addEventListener("click", (e) => {
    if (e.target === velo) resta();
  });
  return chiudi;
}
