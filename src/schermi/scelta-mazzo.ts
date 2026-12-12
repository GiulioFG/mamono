import { suona } from "../audio/audio.ts";
import { scegliMazzoIniziale } from "../avventura/partita.ts";
import { carta, nomeTipo } from "../carte/carte.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI } from "../carte/mazzi.ts";
import { coloreDi } from "../grafica/icone.ts";
import { esc, html, vai, type Schermata } from "./app.ts";
import { RUOLO_IN_BREVE, htmlArte, htmlMana, htmlTipo } from "./carta-vista.ts";
import { ascoltaIndietro, conferma, messaggio, testata } from "./collezione-comune.ts";
import { avviso } from "./menu.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * La scelta del primo mazzo: tre «scatole», ognuna con la creatura di copertina, i due tipi, una
 * riga di descrizione e le creature che contiene. I tre mazzi stanno in un ciclo (ognuno ne batte
 * uno e soffre l'altro): lo diciamo, così la scelta è di gusto e non una trappola.
 *
 * È il primo passo di una partita nuova (dal titolo, senza nome da scrivere); dopo si va alla
 * scelta della regione. «Indietro» riporta al titolo: senza mazzo non c'è altro dove andare.
 */

const sceltaMazzo: Schermata = (sezione) => {
  const indietro = () => vai("titolo");
  if (!haPartita()) {
    // Mai `vai` dentro il montaggio: `app.ts` perderebbe lo smontaggio della schermata nuova.
    setTimeout(() => vai("titolo"));
    return;
  }
  if (partita().storia["mazzo-scelto"]) {
    void messaggio("Il primo mazzo l'hai già scelto. Gli altri tipi li trovi nelle buste.").then(() => vai("regioni"));
    return;
  }

  sezione.append(testata("Scegli il tuo primo mazzo", indietro, "", "mazzi"));
  const corpo = html(`<div class="scelta-corpo">
      <p class="scelta-intro">Ogni mazzo ha due tipi e ${CARTE_PER_MAZZO} carte tutte diverse, pronte per duellare. Ognuno ha il vantaggio su uno degli altri due e soffre il terzo: nessuno è più forte, cambia lo stile.</p>
      <div class="scelta-scatole"></div>
    </div>`);
  sezione.append(corpo);
  const scatole = corpo.querySelector<HTMLElement>(".scelta-scatole")!;

  scatole.innerHTML = MAZZI_INIZIALI.map((m, i) => {
    const creature = m.carte.filter((id) => carta(id).genere === "creatura");
    const nAiuti = m.carte.length - creature.length;
    const elenco = creature
      .map((id) => {
        const c = carta(id);
        if (c.genere !== "creatura") return "";
        // Sotto il nome il ruolo (o «leggendaria»): dice perché le basi costano 1, 2 o 3, e che
        // ogni mazzo ha i tre modi di crescere.
        const evol = `<small>${c.leggendaria || !c.ruolo ? "leggendaria" : RUOLO_IN_BREVE[c.ruolo]}</small>`;
        return `<li style="--tipo:${coloreDi(c.tipo)}"><span class="scelta-mini">${htmlArte(id)}</span><span class="scelta-cr-nome">${esc(c.nome)}${evol}</span>${htmlMana(c.costo)}</li>`;
      })
      .join("");
    return `<article class="scelta-scatola" data-i="${i}" style="--t1:${coloreDi(m.tipi[0])};--t2:${coloreDi(m.tipi[1])}">
        <div class="scelta-coperchio">
          <div class="scelta-finestra">${htmlArte(m.copertina)}</div>
          <div class="scelta-tipi">${m.tipi.map((t) => htmlTipo(t)).join("")}</div>
        </div>
        <h2 class="scelta-nome">${esc(m.nome)}</h2>
        <p class="scelta-tipi-nomi">${m.tipi.map(nomeTipo).join(" · ")}</p>
        <p class="scelta-descrizione">${esc(m.descrizione)}</p>
        <ul class="scelta-creature">${elenco}</ul>
        <p class="scelta-conto">${creature.length} creature · ${nAiuti} aiuti</p>
        <button type="button" class="bottone primario scelta-prendi">Scegli questo</button>
      </article>`;
  }).join("");

  const elementi = [...scatole.querySelectorAll<HTMLElement>(".scelta-scatola")];
  let scelta = 0;
  let occupato = false;
  const mostra = (scorri = true) => {
    elementi.forEach((el, i) => el.classList.toggle("scelta", i === scelta));
    if (scorri) elementi[scelta].scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };
  const prendi = async (i: number) => {
    if (occupato) return;
    occupato = true;
    const m = MAZZI_INIZIALI[i];
    suona("conferma");
    const si = await conferma(
      `Prendi <b>${esc(m.nome)}</b>?<br><small>Le sue ${CARTE_PER_MAZZO} carte entrano nella tua collezione e diventano il mazzo che usi. Le carte degli altri tipi le troverai nelle buste.</small>`,
      { si: "Sì, questo!", no: "Ci penso ancora" },
    );
    occupato = false;
    if (!si) return;
    aggiorna((p) => scegliMazzoIniziale(p, m.id));
    avviso(`Hai il ${m.nome}!`);
    vai("regioni");
  };
  elementi.forEach((el, i) => {
    el.addEventListener("pointerenter", () => {
      if (scelta !== i) {
        scelta = i;
        mostra(false);
      }
    });
    el.querySelector(".scelta-prendi")!.addEventListener("click", () => void prendi(i));
    el.querySelector(".scelta-coperchio")!.addEventListener("click", () => {
      scelta = i;
      mostra(false);
    });
  });
  const smetti = ascoltaIndietro(
    indietro,
    (t, ripetuto) => {
      if (occupato) return;
      if (t === "sinistra" || t === "su") scelta = Math.max(0, scelta - 1);
      else if (t === "destra" || t === "giu") scelta = Math.min(elementi.length - 1, scelta + 1);
      else if (t === "a" && !ripetuto) {
        void prendi(scelta);
        return;
      } else return;
      suona("cursore");
      mostra();
    },
  );
  mostra(false);
  return smetti;
};

export const SCHERMATE: Record<string, Schermata> = {
  "scelta-mazzo": sceltaMazzo,
};
