import { nuovaPartita, type Partita } from "../avventura/partita.ts";
import { LIVELLO_MASSIMO } from "../scalata/maestria.ts";
import { esc, html, ricarica, schermataAttuale, vai } from "./app.ts";
import { ascolta, type Tasto } from "./input.ts";
import { aggiorna, haPartita, impostaPartita, inSviluppo, partitaVera, semeNuovo } from "./stato.ts";
import {
  AZIONI_SVILUPPO,
  MODO_SVILUPPATORE,
  SCORCIATOIE,
  azioneSviluppo,
  maestriaATutte,
  partitaSviluppatore,
  sfidantiDiProva,
} from "./sviluppo-calcoli.ts";
import { continua } from "./titolo-calcoli.ts";
import "./sviluppo.css";

/**
 * Il PANNELLO della modalità sviluppatore (i conti stanno in `sviluppo-calcoli.ts`): una linguetta
 * sul bordo sinistro, sempre visibile, che apre gli strumenti sopra qualunque schermata. Saltare in
 * ogni posto, un duello contro chiunque, aprire e azzerare pezzi della partita, la Maestria a un
 * livello, e il salvataggio di prova da capo o copiato da quello vero.
 *
 * Il pannello sta in `body`, fuori da `#app`: così una schermata rimontata (`ricarica`) non lo
 * porta via. Dopo un cambio alla partita la schermata si rimonta, perché quello che mostra è già
 * vecchio; nel duello no (ricomincerebbe da capo): il cambio vale dal duello dopo, e lo dice.
 *
 * Con la tastiera: frecce fra i pulsanti, A (Invio, Z, spazio) preme, B o Esc chiude. I tasti
 * non arrivano alla schermata sotto: il pannello si mette in cima alla pila di `input.ts`.
 */

/** Entra in modalità sviluppatore: la pagina si ricarica col suo salvataggio (vedi `stato.ts`). */
export function entraInSviluppo(): void {
  location.href = `?modo=${MODO_SVILUPPATORE}`;
}

/** Esce: la pagina si ricarica senza `?modo`, con la partita vera. */
export function esciDaSviluppo(): void {
  location.href = location.pathname;
}

/** La prima volta in modalità sviluppatore non c'è una partita: si parte con tutto aperto. */
function assicuraPartita(): void {
  if (!haPartita()) impostaPartita(partitaSviluppatore(semeNuovo()));
}

function htmlPannello(): string {
  const posti = SCORCIATOIE.map((s, i) => `<button type="button" class="bottone piccolo sv-tasto" data-vai="${i}">${esc(s.testo)}</button>`).join("");
  const sfidanti = sfidantiDiProva()
    .map((g) => `<optgroup label="${esc(g.regione)}">${g.sfidanti.map((a) => `<option value="${esc(a.id)}">${esc(a.nome)} · ${esc(a.titolo)}</option>`).join("")}</optgroup>`)
    .join("");
  const gruppi = AZIONI_SVILUPPO.map(
    (g) => `<section class="sv-gruppo"><h3>${esc(g.titolo)}</h3><div class="sv-griglia">${g.azioni
      .map((a) => `<button type="button" class="bottone piccolo sv-tasto sv-azione" data-azione="${esc(a.id)}"><b>${esc(a.testo)}</b><small>${esc(a.nota)}</small></button>`)
      .join("")}</div></section>`,
  ).join("");
  const livelli = Array.from({ length: LIVELLO_MASSIMO + 1 }, (_, l) => `<button type="button" class="bottone piccolo sv-tasto" data-maestria="${l}">${l}</button>`).join("");
  return `<div class="sv-pannello" hidden>
      <div class="sv-velo"></div>
      <div class="sv-box riquadro" role="dialog" aria-modal="true" aria-labelledby="sv-titolo">
        <header class="sv-testa">
          <h2 id="sv-titolo">Modalità sviluppatore</h2>
          <button type="button" class="bottone piccolo sv-tasto sv-chiudi">Chiudi</button>
        </header>
        <p class="sv-nota">Un salvataggio a parte: qui puoi rompere tutto, la tua partita vera non cambia.</p>
        <p class="sv-esito" role="status" aria-live="polite"></p>
        <section class="sv-gruppo"><h3>Vai a</h3><div class="sv-griglia sv-griglia--fitta">${posti}</div></section>
        <section class="sv-gruppo">
          <h3>Duello di prova</h3>
          <div class="sv-duello">
            <label class="sv-campo"><span>Contro</span><select class="sv-sfidante">${sfidanti}</select></label>
            <label class="sv-spunta"><input type="checkbox" class="sv-traversata"> Seconda traversata</label>
            <button type="button" class="bottone primario sv-tasto sv-gioca">Gioca</button>
          </div>
          <p class="sv-nota">Col tuo mazzo attivo. Nella pausa del duello ci sono «Vinci subito» e «Perdi subito».</p>
        </section>
        ${gruppi}
        <section class="sv-gruppo"><h3>Maestria di tutte le basi</h3><div class="sv-griglia sv-griglia--livelli">${livelli}</div>
          <p class="sv-nota">Salendo arrivano anche i premi, come con le run (al 5 la cromatica); scendendo restano.</p></section>
        <section class="sv-gruppo">
          <h3>Salvataggio di prova</h3>
          <div class="sv-griglia">
            <button type="button" class="bottone piccolo sv-tasto sv-azione" data-salva="aperto"><b>Riparti con tutto aperto</b><small>com'era la prima volta qui</small></button>
            <button type="button" class="bottone piccolo sv-tasto sv-azione" data-salva="zero"><b>Ricomincia da zero</b><small>come un giocatore nuovo</small></button>
            <button type="button" class="bottone piccolo sv-tasto sv-azione" data-salva="copia"><b>Copia qui la partita vera</b><small>per provare dal tuo punto, senza rischi</small></button>
            <button type="button" class="bottone piccolo pericolo sv-tasto sv-azione" data-salva="esci"><b>Esci</b><small>torni alla tua partita vera</small></button>
          </div>
        </section>
      </div>
    </div>`;
}

/** Mette linguetta e pannello nella pagina. Fuori dalla modalità sviluppatore non fa niente. */
export function installaSviluppo(): void {
  if (!inSviluppo()) return;
  assicuraPartita();
  document.body.classList.add("in-sviluppo");
  const linguetta = html<HTMLButtonElement>(`<button type="button" class="sv-linguetta" aria-label="Apri gli strumenti della modalità sviluppatore" aria-expanded="false">Sviluppo</button>`);
  const pannello = html(htmlPannello());
  document.body.append(linguetta, pannello);
  const box = pannello.querySelector<HTMLElement>(".sv-box")!;
  const esito = pannello.querySelector<HTMLElement>(".sv-esito")!;
  let smetti: (() => void) | null = null;

  const tasti = () => [...box.querySelectorAll<HTMLElement>("button, select, input")].filter((b) => !(b as HTMLButtonElement).disabled);
  const apri = () => {
    if (!pannello.hidden) return;
    pannello.hidden = false;
    linguetta.setAttribute("aria-expanded", "true");
    esito.textContent = "";
    box.querySelector<HTMLElement>(".sv-chiudi")!.focus({ preventScroll: true });
    smetti = ascolta((t: Tasto) => {
      if (t === "b" || t === "start") return chiudi();
      const tutti = tasti();
      const i = tutti.indexOf(document.activeElement as HTMLElement);
      if (t === "a") (document.activeElement as HTMLElement | null)?.click();
      else if (t === "giu" || t === "destra") tutti[(i + 1) % tutti.length]?.focus();
      else if (t === "su" || t === "sinistra") tutti[(i - 1 + tutti.length) % tutti.length]?.focus();
    });
  };
  const chiudi = () => {
    if (pannello.hidden) return;
    pannello.hidden = true;
    linguetta.setAttribute("aria-expanded", "false");
    smetti?.();
    smetti = null;
  };
  /** Dopo un cambio alla partita: la schermata si rimonta, tranne il duello (vedi sopra). */
  const fatto = (testo: string) => {
    if (schermataAttuale() === "duello") esito.textContent = `${testo} Vale dal prossimo duello.`;
    else {
      ricarica();
      esito.textContent = testo;
    }
  };
  const cambia = (testo: string, f: (p: Partita) => Partita) => {
    assicuraPartita();
    aggiorna(f);
    fatto(`Fatto: ${testo}.`);
  };
  const vaiA = (schermo: string, dati?: unknown) => {
    assicuraPartita();
    chiudi();
    vai(schermo, dati);
  };

  linguetta.addEventListener("click", () => (pannello.hidden ? apri() : chiudi()));
  pannello.querySelector(".sv-velo")!.addEventListener("click", chiudi);
  box.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("button");
    if (!b) return;
    if (b.classList.contains("sv-chiudi")) return chiudi();
    if (b.dataset.vai !== undefined) {
      const s = SCORCIATOIE[Number(b.dataset.vai)];
      return vaiA(s.schermo, s.dati);
    }
    if (b.classList.contains("sv-gioca")) {
      const id = box.querySelector<HTMLSelectElement>(".sv-sfidante")!.value;
      const traversata = box.querySelector<HTMLInputElement>(".sv-traversata")!.checked;
      return vaiA("duello", { avversario: id, dopo: { schermo: "regioni" }, ...(traversata ? { traversata: true } : {}) });
    }
    if (b.dataset.azione) {
      const a = azioneSviluppo(b.dataset.azione);
      return cambia(a.testo, a.fa);
    }
    if (b.dataset.maestria !== undefined) {
      const l = Number(b.dataset.maestria);
      return cambia(`Maestria di tutte le basi al livello ${l}`, (p) => maestriaATutte(p, l));
    }
    switch (b.dataset.salva) {
      case "aperto":
        impostaPartita(partitaSviluppatore(semeNuovo()));
        return vaiA("regioni");
      case "zero":
        impostaPartita(nuovaPartita(semeNuovo()));
        return vaiA("scelta-mazzo");
      case "copia": {
        const vera = partitaVera();
        if (!vera) {
          esito.textContent = "Non c'è una partita vera da copiare (o non si legge).";
          return;
        }
        impostaPartita(vera);
        chiudi();
        return continua();
      }
      case "esci":
        return esciDaSviluppo();
    }
  });
}
