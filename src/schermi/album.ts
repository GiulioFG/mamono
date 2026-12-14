import { suona } from "../audio/audio.ts";
import { htmlIconaMenu } from "../grafica/icone-menu.ts";
import { livelloDi } from "../avventura/legami.ts";
import { aspettiPosseduti, aspettoMostrato, completezza, scegliAspetto } from "../avventura/partita.ts";
import { CORNICI, corniciDellaCarta, traversataAperta } from "../avventura/traversata.ts";
import { aspettiDi, eBase, type Aspetto } from "../carte/aspetti.ts";
import { ID_CARTE, carta, eBase as eCartaBase } from "../carte/carte.ts";
import { scalataAperta } from "../scalata/scalata.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlCarta } from "./carta-vista.ts";
import { gruppiAlbum, notaLegameAlbum, statoAlbum } from "./collezione-calcoli.ts";
import { ascoltaIndietro, cartaGrande, formeDellaBase, spostaInGriglia, testata } from "./collezione-comune.ts";
import { avviso } from "./menu.ts";
import { maestriaDellaBase, type MaestriaVista } from "./scalata-calcoli.ts";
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
 *
 * La MAESTRIA della Scalata (brief §8.3) sta sulla carta della base: la cornice del suo metallo,
 * e sotto il livello con una barretta verso il prossimo, solo per le basi che hanno dei punti. Il
 * foglio delle forme di una base ha in cima il riquadro della Maestria: livello, premi (cornice,
 * titolo, dorso, cromatica) e quanti punti mancano al livello dopo.
 */

/** La cornice e il livello di Maestria sotto la carta della griglia (la barretta verso il prossimo livello). */
function htmlMaestriaGriglia(m: MaestriaVista): string {
  return `<span class="album-maestria" title="Maestria: livello ${m.livello}, ${m.punti} punti">Maestria ${m.livello}<span class="album-maestria-barra"><span style="width:${Math.round(m.avanzamento * 100)}%"></span></span></span>`;
}

/**
 * Il riquadro della Maestria nel foglio delle forme: il livello e i punti, la barra, il titolo, i
 * premi presi, il dorso disegnato (dal livello 4: solo CSS, l'immagine vera non c'è ancora) e cosa
 * dà il livello dopo, coi punti che mancano.
 */
function htmlMaestriaScheda(id: string, m: MaestriaVista): string {
  const nome = esc(carta(id).nome);
  const prossimo = m.prossimo
    ? `<p>Mancano <b>${m.prossimo.mancano} punti</b> al livello ${m.prossimo.livello}: ${m.prossimo.premi.map(esc).join(" · ")}.</p>`
    : "<p><b>Livello massimo.</b> La Maestria di questa base è completa.</p>";
  const dorso = m.dorso ? `<span class="maestria-dorso" aria-hidden="true"><span>${nome}</span></span>` : "";
  return `<section class="maestria-scheda${m.cornice ? ` maestria-scheda--${m.cornice}` : ""}" aria-label="Maestria">
      <h3>Maestria · livello ${m.livello} <small>${m.punti} punti</small></h3>
      <div class="maestria-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(m.avanzamento * 100)}"><span style="width:${Math.round(m.avanzamento * 100)}%"></span></div>
      <div class="maestria-premi">${dorso}<div>
        ${m.titolo ? `<p class="maestria-titolo">«${esc(m.titolo)}»</p>` : ""}
        <p>${m.premi.length ? `Hai: ${m.premi.map(esc).join(" · ")}.` : "Nessun premio, per ora."}</p>
        ${prossimo}
      </div></div>
      <p class="maestria-nota">Sale con le run della Scalata in cui porti ${nome}, anche perse.</p>
    </section>`;
}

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
  const testa = testata("Album", () => torna(dopo), `<button type="button" class="bottone piccolo album-dorsi">${htmlIconaMenu("dorsi")}Dorsi</button><span class="album-totale"><b>${c.avute}</b>/${c.totale}</span>`, "album");
  // I dorsi delle carte hanno uno schermo loro (`dorsi.ts`): da qui ci si va e si torna all'album.
  testa.querySelector(".album-dorsi")!.addEventListener("click", () => vai("dorsi", { dopo: { schermo: "album", dati: { dopo } } }));
  sezione.append(testa);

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
                // La Maestria solo dove ci sono punti: una base mai portata in una run resta com'era.
                const m = stato !== "ignota" && (p.maestria[id] ?? 0) > 0 ? maestriaDellaBase(id, p.maestria[id]) : null;
                // Il Legame accanto al numero: si vede da lontano quali carte si possono portare nella Scalata.
                const legame = stato === "posseduta" ? livelloDi(id, p.copie[id] ?? 0) : 0;
                // Un aiuto ha un Legame solo: «✦», senza un numero che faccia aspettare un 2.
                const segno = carta(id).genere === "aiuto" ? "✦" : `✦${legame}`;
                return `<button type="button" class="album-carta ${stato}${cornici.length ? " album-cornice" : ""}${m?.cornice ? ` album-carta--${m.cornice}` : ""}" data-id="${id}"${conCornice} aria-label="${nome}${m ? `, Maestria ${m.livello}` : ""}">
                  ${htmlCarta(id, { piccola: true, pigra: true, ignota: stato === "ignota" })}
                  <span class="album-numero">${String(numero.get(id)).padStart(2, "0")}${legame ? ` <span class="album-legame" title="Legame ${legame}">${segno}</span>` : ""}</span>
                  ${m ? htmlMaestriaGriglia(m) : ""}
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
      (cornici.length ? ` · ◈ ${cornici.map((x) => esc(x.nome)).join(", ")} (Seconda traversata)` : "") +
      (stato === "posseduta" ? notaLegameAlbum(ora.copie[id] ?? 0, id) : "");
    const aspetti = posseduti.length > 1 ? { posseduti, scelto: aspettoMostrato(ora, id), scegli: (a: Aspetto) => aggiorna((q) => scegliAspetto(q, a)) } : undefined;
    // Una base apre le sue forme (con la scelta della cromatica sotto la base); una leggendaria
    // lo dice, perché è l'unica creatura che non ne ha; gli aiuti restano la carta in grande.
    const c = carta(id);
    // La Maestria di una base: se ha dei punti, o se è tua e la Scalata è aperta (livello 0, e
    // come si sale). Prima della Scalata un riquadro «livello 0» non direbbe niente.
    const punti = ora.maestria[id] ?? 0;
    const extra = eCartaBase(id) && (punti > 0 || (stato === "posseduta" && scalataAperta(ora).si)) ? htmlMaestriaScheda(id, maestriaDellaBase(id, punti)) : undefined;
    const vista = eCartaBase(id)
      ? formeDellaBase(id, { nota, tua: stato === "posseduta", aspetti, extra })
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
