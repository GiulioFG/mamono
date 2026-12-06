import { musica } from "../audio/audio.ts";
import { completezza } from "../avventura/partita.ts";
import { TIPI } from "../motore/tipi.ts";
import { torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlSigillo } from "./carta-vista.ts";
import "./finale.css";
import { ascolta } from "./input.ts";
import { haPartita, partita } from "./stato.ts";

/**
 * I titoli di coda: `vai("finale", { dopo })`, la prima volta che batti Nico in cima al Faro (lo
 * decide `duello.ts`, dopo le buste). Scorrono piano; un tocco salta alla fine, e «Continua» torna
 * dove dice `dopo` (la regione del Faro).
 */

/** Quanto scorrono i titoli: pixel al secondo (abbastanza piano da leggerli). */
const VELOCITA_TITOLI = 34;

const finale: Schermata = (sezione, dati: { dopo?: Dopo } | undefined) => {
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  musica("finale");
  const p = partita();
  const vinte = Object.values(p.vittorie).reduce((a, b) => a + b, 0);
  const album = completezza(p);
  sezione.innerHTML = `<div class="finale-cielo">
      <div class="finale-rullo">
        <h2>Il Faro si riaccende</h2>
        <p>Dalla cima, la luce scavalca il mare e arriva fino all'ultima isola.</p>
        <p>Alla Fucina, Brunilde alza lo sguardo dal martello. Alla Serra, Silvano sorride fra le foglie.</p>
        <p>Alla Cava, Ardesio si toglie il cappello. Sulla Torre dei Venti, Folco sente il vento cambiare.</p>
        <p>Al Porto, Marina segue il fascio di luce sull'acqua. In Biblioteca, Corvina chiude il libro: «Questo finale mi piace».</p>
        <p>Dalle loro isole, Gaspare, Selene e Aurelio guardano il Faro acceso.</p>
        <p>E Nico? Sta già mescolando il mazzo. «La prossima volta vinco io».</p>
        <h3>Il tuo viaggio</h3>
        <dl class="finale-numeri">
          <div><dt>Duelli vinti</dt><dd>${vinte}</dd></div>
          <div><dt>Buste aperte</dt><dd>${p.busteAperte}</dd></div>
          <div><dt>Carte trovate</dt><dd>${album.avute} su ${album.totale}</dd></div>
        </dl>
        <div class="finale-sigilli">${TIPI.map((t) => htmlSigillo(t, p.sigilli.includes(t) ? "" : "finale-sigillo--manca")).join("")}</div>
        <p class="finale-grazie">Grazie per aver giocato.</p>
      </div>
      <div class="finale-fine riquadro">
        <p><strong>Fine</strong></p>
        <p>L'arcipelago resta aperto: rivincite, buste e carte da trovare ti aspettano.</p>
        <button type="button" class="bottone primario">Continua</button>
      </div>
    </div>`;
  const cielo = sezione.querySelector<HTMLElement>(".finale-cielo")!;
  const rullo = sezione.querySelector<HTMLElement>(".finale-rullo")!;
  let finito = false;
  const fine = () => {
    if (finito) return;
    finito = true;
    cielo.classList.add("finito");
  };
  const avanti = () => {
    smetti();
    torna(dati?.dopo ?? { schermo: "regione" });
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // Niente scorrimento: i titoli sono fermi (vedi finale.css) e il bottone c'è da subito.
    fine();
  } else requestAnimationFrame(() => {
    const da = cielo.clientHeight;
    const a = -rullo.offsetHeight;
    rullo.style.setProperty("--da", `${da}px`);
    rullo.style.setProperty("--a", `${a}px`);
    rullo.style.animationDuration = `${(da - a) / VELOCITA_TITOLI}s`;
    rullo.classList.add("scorre");
  });
  rullo.addEventListener("animationend", fine);
  sezione.querySelector(".finale-fine button")!.addEventListener("click", avanti);
  // Un tocco durante lo scorrimento salta alla fine; dopo, si esce solo dal bottone.
  cielo.addEventListener("click", () => {
    if (!finito) fine();
  });
  const smetti = ascolta((t, ripetuto) => {
    if (ripetuto || (t !== "a" && t !== "b" && t !== "start")) return;
    if (!finito) fine();
    else avanti();
  });
  return smetti;
};

export const SCHERMATE: Record<string, Schermata> = { finale };
