import { musica, suona } from "../audio/audio.ts";
import { urlAsset } from "../asset/risorse.ts";
import { conchiglie } from "../avventura/economia.ts";
import { nuovaPartita } from "../avventura/partita.ts";
import { fondale, disegnaFotogramma, ISTANTE_FERMO, LARGHEZZA, ALTEZZA } from "../grafica/sfondo-titolo.ts";
import { html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlLogo } from "./carta-vista.ts";
import { ascoltaIndietro, conferma, messaggio } from "./collezione-comune.ts";
import { chiediTelefono } from "./inclina.ts";
import type { Tasto } from "./input.ts";
import { avviso, menu, type Voce } from "./menu.ts";
import {
  cambiaImpostazioni,
  esportaPartita,
  haPartita,
  impostaPartita,
  impostazioni,
  inSviluppo,
  leggiPartitaDaFile,
  partita,
  doppioniCambiati,
  salvataggioVecchio,
  semeNuovo,
  type Impostazioni,
} from "./stato.ts";
import { entraInSviluppo, esciDaSviluppo } from "./sviluppo.ts";
import { copertura, DESTINAZIONI, notaRiprendi, scalaContenuto, vociTitolo, type Ingombro } from "./titolo-calcoli.ts";
import "./titolo.css";

/**
 * La schermata iniziale (dall'11/12/2026 quella di «Mamono», rifatta sul file di design «Mamono
 * Home») e le opzioni. Niente nome da scrivere (dal 06/12/2026): «Nuova Run» porta dritto alla
 * scelta del mazzo.
 *
 * Lo sfondo è `asset/interfaccia/sfondo-titolo` se c'è; altrimenti il tramonto sulle maree col
 * drago (`grafica/sfondo-titolo.ts`), un canvas 320×180 ingrandito senza sfumare. Come nel file,
 * tutto è pensato per un palco di 1280×720 che si ingrandisce a coprire lo schermo; titolo e menu
 * stanno su un palco loro, che segue lo sfondo finché ci stanno interi (vedi `scalaContenuto`).
 */

/**
 * Mette lo sfondo del titolo in fondo a `sezione` (immagine della cartella o scena animata) e
 * restituisce come fermarlo. Con «riduci movimento» la scena è ferma.
 */
function montaSfondo(sezione: HTMLElement): () => void {
  const url = urlAsset("interfaccia/sfondo-titolo");
  if (url) {
    sezione.prepend(html(`<img class="titolo-sfondo" src="${url}" alt="" draggable="false">`));
    return () => {};
  }
  const strato = html(`<div class="titolo-fondale" aria-hidden="true"><canvas width="${LARGHEZZA}" height="${ALTEZZA}"></canvas></div>`);
  sezione.prepend(strato);
  const copri = () => strato.style.setProperty("--copri", String(copertura(sezione.clientWidth, sezione.clientHeight)));
  copri();
  const osserva = new ResizeObserver(copri);
  osserva.observe(sezione);
  const ctx = strato.querySelector("canvas")!.getContext("2d");
  if (!ctx) return () => osserva.disconnect();
  ctx.imageSmoothingEnabled = false;
  const { tela, scena } = fondale();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    disegnaFotogramma(ctx, tela, scena, ISTANTE_FERMO);
    return () => osserva.disconnect();
  }
  // Il primo fotogramma subito, non al prossimo giro: sennò per un attimo si vede il fondo vuoto.
  disegnaFotogramma(ctx, tela, scena, 0);
  const inizio = performance.now();
  let raf = 0;
  const giro = (ora: number) => {
    disegnaFotogramma(ctx, tela, scena, Math.max(0, ora - inizio) / 1000);
    raf = requestAnimationFrame(giro);
  };
  raf = requestAnimationFrame(giro);
  return () => {
    cancelAnimationFrame(raf);
    osserva.disconnect();
  };
}

/**
 * Tiene `palco` (titolo, menu, piede) alla scala giusta per lo schermo. Le misure del contenuto
 * si leggono dal DOM, non si scrivono qui: cambiano quando arrivano i caratteri, quando il piede
 * sparisce sui telefoni e quando il menu si riapre. `offsetTop`/`offsetWidth` non sentono la
 * trasformazione, quindi sono già in pixel del palco.
 */
function adattaPalco(sezione: HTMLElement, palco: HTMLElement): () => void {
  const adatta = () => {
    const figli = [...palco.children].filter((f): f is HTMLElement => f instanceof HTMLElement && f.offsetParent !== null);
    if (!figli.length) return;
    const ingombro: Ingombro = {
      larghezza: Math.max(...figli.map((f) => f.offsetWidth)),
      alto: Math.min(...figli.map((f) => f.offsetTop)),
      basso: Math.max(...figli.map((f) => f.offsetTop + f.offsetHeight)),
    };
    palco.style.setProperty("--scala", String(scalaContenuto(sezione.clientWidth, sezione.clientHeight, ingombro)));
  };
  adatta();
  const osserva = new ResizeObserver(adatta);
  osserva.observe(sezione);
  for (const f of palco.children) osserva.observe(f);
  return () => osserva.disconnect();
}

// ── Titolo ─────────────────────────────────────────────────────────────────────────────────

/**
 * La voce della modalità sviluppatore in fondo al menu: per uscirne quando ci sei, per entrarci
 * se no. Solo con `npm run dev`, cioè solo per chi fa il gioco: nella build per i tester non c'è
 * la voce e non funziona nemmeno l'indirizzo (`inSviluppo`, in `stato.ts`).
 */
function voceSviluppo(): Voce | undefined {
  if (inSviluppo()) return { testo: "Esci dalla Modalità Sviluppatore", nota: "torni alla tua partita vera", azione: esciDaSviluppo };
  if (import.meta.env.DEV) return { testo: "Modalità Sviluppatore", nota: "tutto aperto, su un salvataggio a parte", azione: entraInSviluppo };
  return undefined;
}

const titolo: Schermata = (sezione) => {
  musica("titolo");
  const ferma = montaSfondo(sezione);
  const strato = html(`<div class="titolo-strato">
      <div class="titolo-palco">
        <div class="titolo-logo">${htmlLogo()}</div>
        <nav class="titolo-menu" aria-label="Menu principale"></nav>
        <p class="titolo-piede">frecce per muoversi · [Z]/[Invio] conferma · [X] indietro</p>
      </div>
    </div>`);
  sezione.append(strato);
  const palco = strato.querySelector<HTMLElement>(".titolo-palco")!;
  const smettiDiAdattare = adattaPalco(sezione, palco);

  const riprendi = haPartita() ? notaRiprendi(partita()) : null;
  let chiudiMenu: () => void = () => {};
  const nuovo = async () => {
    if (haPartita()) {
      chiudiMenu();
      const si = await conferma(
        `C'è già una partita salvata. Una nuova la cancella: collezione, mazzi e sigilli spariscono.<br><small>Per tenerla, prima esportala dalle Impostazioni.</small>`,
        { si: "Ricomincia da capo", no: "No, tienila", pericolo: true },
      );
      if (!si) {
        apriMenu(1);
        return;
      }
    }
    suona("conferma");
    impostaPartita(nuovaPartita(semeNuovo()));
    vai("scelta-mazzo");
  };
  const apriMenu = (scelta: number) => {
    chiudiMenu = menu(palco.querySelector<HTMLElement>(".titolo-menu")!, vociTitolo(riprendi, { ...DESTINAZIONI, nuovo: () => void nuovo() }, voceSviluppo()), {
      scelta,
      classe: "titolo-voci",
    });
  };
  apriMenu(riprendi === null ? 1 : 0);
  if (salvataggioVecchio()) avviso("La partita salvata era delle regole di prima (energie, mazzi da 40): non si può continuare. Si ricomincia da capo.");
  const cambiate = doppioniCambiati();
  if (cambiate) avviso(`Le tue copie in più, e le evolute di prima (adesso si prendono in partita, evolvendo), sono diventate ${conchiglie(cambiate)}.`);
  return () => {
    chiudiMenu();
    smettiDiAdattare();
    ferma();
  };
};

// ── Opzioni ────────────────────────────────────────────────────────────────────────────────

const RITMO: Array<[Impostazioni["ritmo"], string]> = [
  ["calmo", "Calmo"],
  ["normale", "Normale"],
  ["svelto", "Svelto"],
];

const TELEFONO: Array<[string, string]> = [
  ["si", "Seguono il telefono"],
  ["no", "Ferme"],
];

/**
 * La voce «Cromatiche» (le carte che seguono il telefono, `inclina.ts`) c'è solo dove si tocca con
 * un dito: telefoni e tablet. Sul computer non c'è nessun sensore, e una voce che non fa niente
 * farebbe solo chiedere perché.
 */
function conTelefono(): boolean {
  return typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
}

const opzioni: Schermata = (sezione, dati) => {
  const dopo: Dopo = dati?.dopo ?? { schermo: "titolo" };
  const ferma = montaSfondo(sezione);
  const i = impostazioni();
  const scelte = (nome: string, voci: Array<[string, string]>, attuale: string, chiave: string) =>
    `<div class="opz-scelte" role="radiogroup" aria-label="${nome}" data-chiave="${chiave}">${voci
      .map(([v, t]) => `<button type="button" role="radio" class="opz-scelta" data-valore="${v}" aria-checked="${v === attuale}">${t}</button>`)
      .join("")}</div>`;
  const box = html(`<div class="opz-box riquadro">
      <h2>Opzioni</h2>
      <div class="opz-riga" data-riga="musica"><label for="opz-musica">Musica</label><input id="opz-musica" type="range" min="0" max="100" step="5" value="${Math.round(i.musica * 100)}"><output>${Math.round(i.musica * 100)}%</output></div>
      <div class="opz-riga" data-riga="effetti"><label for="opz-effetti">Effetti</label><input id="opz-effetti" type="range" min="0" max="100" step="5" value="${Math.round(i.effetti * 100)}"><output>${Math.round(i.effetti * 100)}%</output></div>
      <div class="opz-riga opz-riga--alta" data-riga="ritmo"><span class="opz-etichetta">Avversario</span>${scelte("Ritmo dell'avversario", RITMO, i.ritmo, "ritmo")}<p class="opz-nota">quanto aspetta fra una mossa e l'altra nel duello</p></div>
      ${conTelefono() ? `<div class="opz-riga opz-riga--alta" data-riga="telefono"><span class="opz-etichetta">Cromatiche</span>${scelte("Le carte cromatiche e il telefono", TELEFONO, i.telefono ? "si" : "no", "telefono")}<p class="opz-nota">inclinando il telefono si muovono in 3D; su iPhone Safari chiede il permesso</p></div>` : ""}
      <h3>Salvataggio</h3>
      <p class="opz-nota opz-chi"></p>
      <div class="opz-salvataggio">
        <button type="button" class="bottone piccolo opz-riga" data-riga="esporta">Esporta in un file</button>
        <button type="button" class="bottone piccolo opz-riga" data-riga="importa">Carica da un file…</button>
        <button type="button" class="bottone piccolo pericolo opz-riga" data-riga="cancella">Cancella la partita</button>
        <input type="file" accept=".json,application/json" hidden>
      </div>
      <div class="opz-fondo"><button type="button" class="bottone opz-riga" data-riga="indietro">◀ Indietro</button></div>
    </div>`);
  const centro = html(`<div class="titolo-contenuto titolo-contenuto--centro"></div>`);
  centro.append(box);
  sezione.append(centro);

  const righe = [...box.querySelectorAll<HTMLElement>("[data-riga]")];
  let cursore = 0;
  const mostraCursore = () => righe.forEach((r, k) => r.classList.toggle("scelta", k === cursore));

  // I volumi valgono subito; al rilascio degli effetti, un suono di prova.
  for (const chiave of ["musica", "effetti"] as const) {
    const input = box.querySelector<HTMLInputElement>(`#opz-${chiave}`)!;
    const uscita = input.nextElementSibling as HTMLOutputElement;
    // Quanto è piena la barra lo dice `--pieno` (titolo.css): Chrome e Safari non sanno colorare
    // da soli la parte a sinistra del cursore.
    const riempi = () => input.style.setProperty("--pieno", `${input.value}%`);
    riempi();
    input.addEventListener("input", () => {
      riempi();
      uscita.textContent = `${input.value}%`;
      cambiaImpostazioni({ [chiave]: Number(input.value) / 100 });
    });
    input.addEventListener("change", () => {
      if (chiave === "effetti") suona("conferma");
    });
  }

  const scegli = (gruppo: HTMLElement, valore: string) => {
    gruppo.querySelectorAll<HTMLElement>(".opz-scelta").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.valore === valore)));
    if (gruppo.dataset.chiave === "telefono") {
      cambiaImpostazioni({ telefono: valore === "si" });
      // Siamo dentro il tocco: è il momento in cui Safari lascia chiedere il permesso.
      if (valore === "si") chiediTelefono(true);
    } else cambiaImpostazioni({ ritmo: valore as Impostazioni["ritmo"] });
  };
  box.querySelectorAll<HTMLElement>(".opz-scelte").forEach((g) =>
    g.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>(".opz-scelta");
      if (!b) return;
      suona("cursore");
      scegli(g, b.dataset.valore!);
    }),
  );

  const aggiornaSalvataggio = () => {
    const c = haPartita();
    box.querySelector<HTMLElement>(".opz-chi")!.innerHTML = c
      ? "La partita si salva da sola a ogni passo. Qui puoi farne una copia in un file, o caricarne una."
      : "Nessuna partita salvata. Puoi caricarne una da un file esportato prima.";
    box.querySelector<HTMLButtonElement>('[data-riga="esporta"]')!.disabled = !c;
    box.querySelector<HTMLButtonElement>('[data-riga="cancella"]')!.disabled = !c;
  };
  aggiornaSalvataggio();

  const file = box.querySelector<HTMLInputElement>('input[type="file"]')!;
  file.addEventListener("change", async () => {
    const f = file.files?.[0];
    file.value = "";
    if (!f) return;
    const letta = await leggiPartitaDaFile(f);
    if (!letta) {
      await messaggio("Questo file non è un salvataggio dell'avventura, o è rovinato, o è delle regole di prima (con le energie). La partita attuale non è cambiata.");
      return;
    }
    if (haPartita()) {
      const si = await conferma("Sostituire la partita salvata con quella del file?", {
        si: "Sì, carica",
        no: "No",
        pericolo: true,
      });
      if (!si) return;
    }
    impostaPartita(letta.partita);
    aggiornaSalvataggio();
    avviso(letta.doppioni ? `Partita caricata. Le copie in più e le evolute di prima sono diventate ${conchiglie(letta.doppioni)}.` : "Partita caricata.");
  });

  const indietro = () => {
    // Senza partita (appena cancellata) non c'è una regione in cui tornare: si va al titolo.
    if (!haPartita() && dopo.schermo !== "titolo" && dopo.schermo !== "officina") vai("titolo");
    else torna(dopo);
  };
  const azioni: Record<string, () => void | Promise<void>> = {
    esporta: () => {
      esportaPartita();
      avviso("Salvataggio esportato nei download.");
    },
    importa: () => file.click(),
    cancella: async () => {
      if (!haPartita()) return;
      if (!(await conferma("Cancellare la partita? Collezione, mazzi e sigilli spariscono.", { si: "Cancella", no: "No", pericolo: true }))) return;
      const sicuro = await conferma("Proprio sicuro? Non si torna indietro.<br><small>Se vuoi tenerne una copia, prima «Esporta in un file».</small>", {
        si: "Sì, cancella per sempre",
        no: "No, aspetta",
        pericolo: true,
      });
      if (!sicuro) return;
      impostaPartita(null);
      avviso("Partita cancellata.");
      vai("titolo");
    },
    indietro: () => {
      suona("annulla");
      indietro();
    },
  };
  for (const r of righe) {
    const a = azioni[r.dataset.riga!];
    if (a && r.tagName === "BUTTON") r.addEventListener("click", () => void a());
  }

  // Con la tastiera: su/giù fra le righe, sinistra/destra cambiano il valore, A preme.
  const smetti = ascoltaIndietro(indietro, (t: Tasto) => {
    const riga = righe[cursore];
    if (t === "su" || t === "giu") {
      do cursore = (cursore + (t === "su" ? righe.length - 1 : 1)) % righe.length;
      while ((righe[cursore] as HTMLButtonElement).disabled);
      suona("cursore");
      mostraCursore();
      righe[cursore].scrollIntoView({ block: "nearest" });
    } else if (t === "sinistra" || t === "destra") {
      const d = t === "destra" ? 1 : -1;
      const cursoreVolume = riga.querySelector<HTMLInputElement>('input[type="range"]');
      if (cursoreVolume) {
        cursoreVolume.value = String(Math.max(0, Math.min(100, Number(cursoreVolume.value) + d * 10)));
        cursoreVolume.dispatchEvent(new Event("input"));
        cursoreVolume.dispatchEvent(new Event("change"));
        return;
      }
      const gruppo = riga.querySelector<HTMLElement>(".opz-scelte");
      if (gruppo) {
        const voci = [...gruppo.querySelectorAll<HTMLElement>(".opz-scelta")];
        const k = voci.findIndex((b) => b.getAttribute("aria-checked") === "true");
        const nuovo = Math.max(0, Math.min(voci.length - 1, k + d));
        if (nuovo !== k) {
          suona("cursore");
          scegli(gruppo, voci[nuovo].dataset.valore!);
        }
      }
    } else if (t === "a" && riga.tagName === "BUTTON") {
      suona("conferma");
      void azioni[riga.dataset.riga!]?.();
    }
  });
  mostraCursore();
  return () => {
    smetti();
    ferma();
  };
};

export const SCHERMATE: Record<string, Schermata> = {
  "titolo": titolo,
  "opzioni": opzioni,
};
