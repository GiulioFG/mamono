import { suona } from "../audio/audio.ts";
import { completezza } from "../avventura/partita.ts";
import { ID_CARTE, carta } from "../carte/carte.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlCarta } from "./carta-vista.ts";
import { gruppiAlbum, statoAlbum } from "./collezione-calcoli.ts";
import { ascoltaIndietro, cartaGrande, spostaInGriglia, testata } from "./collezione-comune.ts";
import { avviso } from "./menu.ts";
import { haPartita, partita } from "./stato.ts";

/**
 * L'album: tutte le carte, nell'ordine dell'album, divise per serie. Tre stati: tua (con quante
 * copie), vista ma non tua (sbiadita: l'hai incontrata in un duello), mai vista (una sagoma).
 * Il numero sotto ogni carta è la sua posizione nell'album: aiuta a dire «mi manca la 23».
 */

const album: Schermata = (sezione, dati) => {
  if (!haPartita()) {
    // Mai `vai` dentro il montaggio: `app.ts` perderebbe lo smontaggio della schermata nuova.
    setTimeout(() => vai("titolo"));
    return;
  }
  const dopo: Dopo | undefined = dati?.dopo;
  const p = partita();
  const c = completezza(p);
  const viste = ID_CARTE.filter((id) => statoAlbum(id, p.collezione, p.viste) !== "ignota").length;
  sezione.append(testata("Album", () => torna(dopo), `<span class="album-totale"><b>${c.avute}</b>/${c.totale}</span>`));

  const numero = new Map(ID_CARTE.map((id, i) => [id, i + 1]));
  const corpo = html(`<div class="album-corpo">
      <div class="album-progresso">
        <div class="album-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${c.totale}" aria-valuenow="${c.avute}"><span style="width:${(100 * c.avute) / c.totale}%"></span></div>
        <p>Hai <b>${c.avute}</b> carte diverse su ${c.totale}${viste > c.avute ? `; altre ${viste - c.avute} le hai viste in mano agli avversari` : ""}.</p>
      </div>
      ${gruppiAlbum()
        .map((g) => {
          const avute = g.ids.filter((id) => (p.collezione[id] ?? 0) > 0).length;
          return `<section class="album-serie">
            <h2>${g.titolo} <small>${avute}/${g.ids.length}</small></h2>
            <p class="album-descrizione">${g.descrizione}</p>
            <div class="album-griglia">${g.ids
              .map((id) => {
                const stato = statoAlbum(id, p.collezione, p.viste);
                const n = p.collezione[id] ?? 0;
                const nome = stato === "ignota" ? "Carta mai vista" : esc(carta(id).nome);
                return `<button type="button" class="album-carta ${stato}" data-id="${id}" aria-label="${nome}">
                  ${htmlCarta(id, { piccola: true, ignota: stato === "ignota", ...(stato === "posseduta" ? { quante: n } : {}) })}
                  <span class="album-numero">${String(numero.get(id)).padStart(2, "0")}</span>
                </button>`;
              })
              .join("")}</div>
          </section>`;
        })
        .join("")}
    </div>`);
  sezione.append(corpo);

  const elementi = [...corpo.querySelectorAll<HTMLElement>(".album-carta")];
  let cursore = -1;
  const apri = (el: HTMLElement) => {
    const id = el.dataset.id!;
    const stato = statoAlbum(id, p.collezione, p.viste);
    if (stato === "ignota") {
      suona("annulla");
      avviso("Questa non l'hai ancora vista: chissà chi ce l'ha nel mazzo.");
      return;
    }
    const n = p.collezione[id] ?? 0;
    void cartaGrande(id, stato === "posseduta" ? `N. ${numero.get(id)} · ne hai ${n}` : `N. ${numero.get(id)} · vista in un duello, ma non ancora tua`);
  };
  corpo.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".album-carta");
    if (!el) return;
    cursore = elementi.indexOf(el);
    apri(el);
  });
  const smetti = ascoltaIndietro(
    () => torna(dopo),
    (t, ripetuto) => {
      if (t === "a") {
        if (!ripetuto && elementi[cursore]) apri(elementi[cursore]);
        return;
      }
      if (t !== "su" && t !== "giu" && t !== "sinistra" && t !== "destra") return;
      const nuovo = spostaInGriglia(elementi, cursore, t);
      if (nuovo < 0 || nuovo === cursore) return;
      cursore = nuovo;
      elementi.forEach((x, i) => x.classList.toggle("cursore", i === cursore));
      elementi[cursore].scrollIntoView({ block: "nearest" });
      suona("cursore");
    },
  );
  return smetti;
};

export const SCHERMATE: Record<string, Schermata> = {
  "album": album,
};
