import { suona } from "../audio/audio.ts";
import { aspettiPosseduti, aspettoMostrato, completezza, scegliAspetto } from "../avventura/partita.ts";
import { aspettiDi, eBase, type Aspetto } from "../carte/aspetti.ts";
import { ID_CARTE, carta, eBase as eCartaBase } from "../carte/carte.ts";
import { formeDellaLinea } from "../carte/forme.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlCarta } from "./carta-vista.ts";
import { gruppiAlbum, statoAlbum } from "./collezione-calcoli.ts";
import { ascoltaIndietro, cartaGrande, formeDellaBase, spostaInGriglia, testata } from "./collezione-comune.ts";
import { avviso } from "./menu.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * L'album: tutte le carte, nell'ordine dell'album, divise per serie. Tre stati: tua, vista ma non
 * tua (sbiadita: l'hai incontrata in un duello), mai vista (una sagoma). Una copia per carta dal
 * 06/12/2026, quindi niente numero di copie. Il numero sotto ogni carta è la sua posizione
 * nell'album: aiuta a dire «mi manca la 23».
 *
 * Le immagini si caricano solo quando stanno per entrare nello schermo (`pigra`): con tutte le
 * carte disegnate sono quasi cento immagini da 750×1050, e la prima riga deve arrivare subito.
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
  // Le cromatiche, contate a parte: non sono carte in più, e non spostano la completezza.
  const aspettiTotali = ID_CARTE.reduce((n, id) => n + aspettiDi(id).filter((a) => !eBase(a)).length, 0);
  const aspettiTrovati = ID_CARTE.reduce((n, id) => n + aspettiPosseduti(p, id).filter((a) => !eBase(a)).length, 0);
  sezione.append(testata("Album", () => torna(dopo), `<span class="album-totale"><b>${c.avute}</b>/${c.totale}</span>`));

  const numero = new Map(ID_CARTE.map((id, i) => [id, i + 1]));
  // Quante forme mostra la finestra di una base, contate dai dati e non scritte a mano: le forme
  // della sua linea (oggi 6, tre vie per due fasi) più la base stessa, che `formeDellaLinea` non
  // conta. Tutte le basi ne hanno lo stesso numero, quindi basta la prima.
  const formePerBase = formeDellaLinea(ID_CARTE.find(eCartaBase) ?? "").length + 1;
  const corpo = html(`<div class="album-corpo">
      <div class="album-progresso">
        <div class="album-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${c.totale}" aria-valuenow="${c.avute}"><span style="width:${(100 * c.avute) / c.totale}%"></span></div>
        <p>Hai <b>${c.avute}</b> carte diverse su ${c.totale}${viste > c.avute ? `; altre ${viste - c.avute} le hai viste in mano agli avversari` : ""}.</p>
        <p class="album-aspetti">✦ Cromatiche trovate: <b>${aspettiTrovati}</b> su ${aspettiTotali}${aspettiTrovati ? ". Tocca una carta per scegliere quale versione usare." : "."}</p>
        <p class="album-forme">Tocca una base per vedere le sue ${formePerBase} forme: le tre vie, con la fase 1 e la fase 2. Non sono carte da trovare: arrivano tutte con la base.</p>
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
                const nome = stato === "ignota" ? "Carta mai vista" : esc(carta(id).nome);
                return `<button type="button" class="album-carta ${stato}" data-id="${id}" aria-label="${nome}">
                  ${htmlCarta(id, { piccola: true, pigra: true, ignota: stato === "ignota" })}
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
    const ora = partita();
    const posseduti = stato === "posseduta" ? aspettiPosseduti(ora, id) : [];
    const nota = stato === "posseduta" ? `N. ${numero.get(id)} · è tua` : `N. ${numero.get(id)} · vista in un duello, ma non ancora tua`;
    const aspetti = posseduti.length > 1 ? { posseduti, scelto: aspettoMostrato(ora, id), scegli: (a: Aspetto) => aggiorna((q) => scegliAspetto(q, a)) } : undefined;
    // Una base apre le sue forme (con la scelta della cromatica sotto la base); una leggendaria
    // lo dice, perché è l'unica creatura che non ne ha; gli aiuti restano la carta in grande.
    const c = carta(id);
    const vista = eCartaBase(id)
      ? formeDellaBase(id, { nota, tua: stato === "posseduta", aspetti })
      : cartaGrande(id, c.genere === "creatura" && c.leggendaria ? `${nota}<br>Leggendaria: non si evolve, entra già a piena forza.` : nota, aspetti);
    void vista.then(() => {
      // La griglia mostra l'aspetto scelto: si ridisegna la carta appena chiusa.
      const vecchia = el.querySelector(".carta");
      if (vecchia && stato === "posseduta") vecchia.outerHTML = htmlCarta(id, { piccola: true });
    });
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
