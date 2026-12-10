import { suona } from "../audio/audio.ts";
import { aspettiPosseduti, aspettoMostrato, completezza, scegliAspetto } from "../avventura/partita.ts";
import { CORNICI, corniciDellaCarta, traversataAperta } from "../avventura/traversata.ts";
import { aspettiDi, eBase, type Aspetto } from "../carte/aspetti.ts";
import { ID_CARTE, carta, eBase as eCartaBase } from "../carte/carte.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlCarta } from "./carta-vista.ts";
import { gruppiAlbum, statoAlbum } from "./collezione-calcoli.ts";
import { ascoltaIndietro, cartaGrande, formeDellaBase, spostaInGriglia, testata } from "./collezione-comune.ts";
import { avviso } from "./menu.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";
import "./traversata.css";

/**
 * L'album: tutte le carte, nell'ordine dell'album, divise per serie. Tre stati: tua, vista ma non
 * tua (sbiadita: l'hai incontrata in un duello), mai vista (una sagoma). Una copia per carta dal
 * 06/12/2026, quindi niente numero di copie. Il numero sotto ogni carta è la sua posizione
 * nell'album: aiuta a dire «mi manca la 23».
 *
 * Le immagini si caricano solo quando stanno per entrare nello schermo (`pigra`): con tutte le
 * carte disegnate sono quasi cento immagini da 750×1050, e la prima riga deve arrivare subito.
 *
 * Le cornici della Seconda traversata (fase 7, `CORNICI` in `avventura/traversata.ts`) si vedono
 * sulle tue carte che le portano: per ora un bordo di madreperla disegnato dal CSS
 * (`.album-cornice`, con `data-cornice` = gli id), e il nome nella carta in grande. Le immagini
 * vere arriveranno con la grafica finale.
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
  // Le forme non si contano più qui: dal brief del gameplay nuovo (§4.1) ogni famiglia ne ha un
  // numero suo (7 l'umanoide, 4 lo spirito, 2 la bestia con la base), e la prima base avrebbe dato
  // un numero falso per due terzi dell'album. La finestra di ciascuna le mostra tutte.
  const corpo = html(`<div class="album-corpo">
      <div class="album-progresso">
        <div class="album-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${c.totale}" aria-valuenow="${c.avute}"><span style="width:${(100 * c.avute) / c.totale}%"></span></div>
        <p>Hai <b>${c.avute}</b> carte diverse su ${c.totale}${viste > c.avute ? `; altre ${viste - c.avute} le hai viste in mano agli avversari` : ""}.</p>
        <p class="album-aspetti">✦ Cromatiche trovate: <b>${aspettiTrovati}</b> su ${aspettiTotali}${aspettiTrovati ? ". Tocca una carta per scegliere quale versione usare." : "."}</p>
        <p class="album-forme">Tocca una base per vedere le sue forme: le vie che può prendere, o il suo Risveglio. Non sono carte da trovare: arrivano tutte con la base.</p>
        ${traversataAperta(p).si ? `<p class="album-cornici">◈ Cornici della Seconda traversata: <b>${CORNICI.filter((x) => p.traversata.cornici.includes(x.id)).length}</b> su ${CORNICI.length}. Le dà ogni maestro, ogni campione e Nico, la prima volta che li batti nella traversata.</p>` : ""}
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
                const cornici = stato === "posseduta" ? corniciDellaCarta(p, id) : [];
                const conCornice = cornici.length ? ` data-cornice="${cornici.map((x) => x.id).join(" ")}"` : "";
                return `<button type="button" class="album-carta ${stato}${cornici.length ? " album-cornice" : ""}" data-id="${id}"${conCornice} aria-label="${nome}">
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
    const cornici = stato === "posseduta" ? corniciDellaCarta(ora, id) : [];
    const nota =
      (stato === "posseduta" ? `N. ${numero.get(id)} · è tua` : `N. ${numero.get(id)} · vista in un duello, ma non ancora tua`) +
      (cornici.length ? ` · ◈ ${cornici.map((x) => esc(x.nome)).join(", ")} (Seconda traversata)` : "");
    const aspetti = posseduti.length > 1 ? { posseduti, scelto: aspettoMostrato(ora, id), scegli: (a: Aspetto) => aggiorna((q) => scegliAspetto(q, a)) } : undefined;
    // Una base apre le sue forme (con la scelta della cromatica sotto la base); una leggendaria
    // lo dice, perché è l'unica creatura che non ne ha; gli aiuti restano la carta in grande.
    const c = carta(id);
    const vista = eCartaBase(id)
      ? formeDellaBase(id, { nota, tua: stato === "posseduta", aspetti })
      : cartaGrande(id, c.genere === "creatura" && c.leggendaria ? `${nota}<br>Leggendaria: non si evolve e non si risveglia, entra già a piena forza.` : nota, aspetti);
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
