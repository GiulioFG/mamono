import { suona } from "../audio/audio.ts";
import { POSTI_MAZZO, completezza, salvaMazzo, svuotaMazzo, usaMazzo } from "../avventura/partita.ts";
import { CARTE, carta, cartaCreatura, eBase, nomeTipo } from "../carte/carte.ts";
import { BASI_MINIME, CARTE_PER_MAZZO, problemiMazzo } from "../carte/mazzi.ts";
import { COSTO_EVOCARE, COSTO_LEGGENDARIA } from "../carte/numeri.ts";
import { coloreDi } from "../grafica/icone.ts";
import { htmlIconaMenu } from "../grafica/icone-menu.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { RUOLO_IN_BREVE, htmlArte, htmlCarta, htmlMana, htmlTipo } from "./carta-vista.ts";
import {
  basiPerTipo,
  carteDellaCollezione,
  copertinaMazzo,
  filtraCarte,
  puoAggiungere,
  raggruppaMazzo,
  stesseCarte,
  tipiPresenti,
  togliUna,
  type GenereFiltro,
} from "./collezione-calcoli.ts";
import { ascoltaIndietro, cartaGrande, conferma, formeDellaBase, messaggio, spostaInGriglia, testata } from "./collezione-comune.ts";
import { avviso } from "./menu.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * I mazzi: l'elenco dei quattro posti e l'editor.
 *
 * L'editor tiene il mazzo in lavorazione in memoria e scrive nella partita solo con «Salva»:
 * `salvaMazzo` rifiuta un mazzo non valido, quindi il mazzo in uso resta sempre giocabile. Sul
 * telefono collezione e mazzo sono due schede; da 760 px in su stanno affiancati.
 */

/** Mai `vai` dentro il montaggio di una schermata: `app.ts` perderebbe lo smontaggio di quella nuova. */
function alTitoloSenzaPartita(): boolean {
  if (haPartita()) return false;
  setTimeout(() => vai("titolo"));
  return true;
}

// ── Elenco dei mazzi ────────────────────────────────────────────────────────────────────────

interface DatiMazzi {
  dopo?: Dopo;
  /** Il posto da evidenziare al ritorno dall'editor. */
  posto?: number;
}

const mazzi: Schermata = (sezione, dati: DatiMazzi) => {
  if (alTitoloSenzaPartita()) return;
  const dopo = dati?.dopo;
  const qui: Dopo = { schermo: "mazzi", dati: { dopo } };
  sezione.append(
    testata("I tuoi mazzi", () => torna(dopo), `<button type="button" class="bottone piccolo mazzi-album">${htmlIconaMenu("album")}Album</button>`, "mazzi"),
  );
  sezione.querySelector(".mazzi-album")!.addEventListener("click", () => vai("album", { dopo: qui }));
  const corpo = html(`<div class="mazzi-corpo">
      <p class="mazzi-collezione"></p>
      <div class="mazzi-posti"></div>
    </div>`);
  sezione.append(corpo);
  const posti = corpo.querySelector<HTMLElement>(".mazzi-posti")!;
  let scelto = Math.min(POSTI_MAZZO - 1, Math.max(0, dati?.posto ?? partita().mazzoAttivo));

  const modifica = (i: number) => vai("editor", { posto: i, dopo: { schermo: "mazzi", dati: { dopo, posto: i } } });

  const disegna = () => {
    const p = partita();
    const c = completezza(p);
    // Una copia per carta (brief, sezione 8): le carte che hai sono le carte diverse.
    corpo.querySelector(".mazzi-collezione")!.innerHTML = `Collezione: <b>${c.avute}</b>/${c.totale} carte.`;
    posti.innerHTML = p.mazzi
      .map((m, i) => {
        const n = m.carte.length;
        const problemi = problemiMazzo(m.carte, p.collezione);
        const valido = n > 0 && problemi.length === 0;
        const attivo = i === p.mazzoAttivo;
        const cop = copertinaMazzo(m.carte);
        const tipi = tipiPresenti(m.carte);
        const stato = !n ? "Posto vuoto" : valido ? "Pronto per i duelli" : esc(problemi[0]) + (problemi.length > 1 ? ` <small>(e altri ${problemi.length - 1})</small>` : "");
        return `<article class="mazzi-posto riquadro ${attivo ? "attivo" : ""} ${n ? "" : "vuoto"}" data-posto="${i}" style="--tipo:${cop ? coloreDi(cartaCreatura(cop).tipo) : "#8a90a2"}">
            <button type="button" class="mazzi-copertina" aria-label="${n ? "Modifica" : "Crea"} ${esc(m.nome)}">${cop ? htmlArte(cop) : '<span class="mazzi-piu">+</span>'}</button>
            <div class="mazzi-info">
              <h2>${attivo ? '<span class="mazzi-stella" title="Il mazzo che usi nei duelli">★</span>' : ""}${esc(m.nome)}</h2>
              <p class="mazzi-conto"><span><b>${n}</b>/${CARTE_PER_MAZZO}</span> <span class="mazzi-tipi">${tipi.map((t) => htmlTipo(t)).join("")}</span></p>
              <p class="mazzi-stato ${valido ? "ok" : n ? "ko" : ""}">${stato}</p>
            </div>
            <div class="mazzi-azioni">
              <button type="button" class="bottone piccolo ${attivo ? "" : "primario"}" data-azione="usa" ${!valido || attivo ? "disabled" : ""}>${attivo ? "In uso" : "Usa"}</button>
              <button type="button" class="bottone piccolo" data-azione="modifica">${n ? "Modifica" : "Crea"}</button>
              <button type="button" class="bottone piccolo" data-azione="svuota" ${attivo || !n ? "disabled" : ""}>Svuota</button>
            </div>
          </article>`;
      })
      .join("");
    mostra(false);
  };
  const mostra = (scorri = true) => {
    posti.querySelectorAll<HTMLElement>(".mazzi-posto").forEach((el, i) => el.classList.toggle("scelto", i === scelto));
    if (scorri) posti.children[scelto]?.scrollIntoView({ block: "nearest" });
  };

  posti.addEventListener("click", async (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-posto]");
    if (!el) return;
    const i = Number(el.dataset.posto);
    scelto = i;
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-azione], .mazzi-copertina");
    if (!b) {
      mostra(false);
      return;
    }
    const azione = b.classList.contains("mazzi-copertina") ? "modifica" : b.dataset.azione;
    if (azione === "modifica") {
      suona("conferma");
      modifica(i);
    } else if (azione === "usa") {
      aggiorna((p) => usaMazzo(p, i));
      suona("conferma");
      avviso(`Ora usi «${partita().mazzi[i].nome}».`);
      disegna();
    } else if (azione === "svuota") {
      const nome = esc(partita().mazzi[i].nome);
      if (!(await conferma(`Svuotare <b>${nome}</b>? Le carte restano nella collezione.`, { si: "Svuota", no: "No", pericolo: true }))) return;
      aggiorna((p) => svuotaMazzo(p, i));
      disegna();
    }
  });

  const smetti = ascoltaIndietro(
    () => torna(dopo),
    (t, ripetuto) => {
      if (t === "su" || t === "sinistra") scelto = (scelto + POSTI_MAZZO - 1) % POSTI_MAZZO;
      else if (t === "giu" || t === "destra") scelto = (scelto + 1) % POSTI_MAZZO;
      else if (t === "a" && !ripetuto) {
        suona("conferma");
        modifica(scelto);
        return;
      } else return;
      suona("cursore");
      mostra();
    },
  );
  disegna();
  return smetti;
};

// ── Editor ─────────────────────────────────────────────────────────────────────────────────

interface DatiEditor {
  posto: number;
  dopo?: Dopo;
}

const GENERI: Array<[GenereFiltro, string]> = [
  ["tutte", "Tutte"],
  ["creatura", "Creature"],
  ["aiuto", "Aiuti"],
];
const NOME_MAZZO_MASSIMO = 20;

const editor: Schermata = (sezione, dati: DatiEditor) => {
  if (alTitoloSenzaPartita()) return;
  const posto = Math.min(POSTI_MAZZO - 1, Math.max(0, dati?.posto ?? 0));
  const dopo: Dopo = dati?.dopo ?? { schermo: "mazzi" };
  const salvato = partita().mazzi[posto];
  const collezione = partita().collezione;
  let carte = [...salvato.carte];
  let nome = salvato.nome;
  let genere: GenereFiltro = "tutte";
  let tipo: Tipo | null = null;

  sezione.innerHTML = `
    <header class="editor-testa">
      <button type="button" class="bottone piccolo editor-esci" aria-label="Esci (B)">◀ <span>Esci</span></button>
      <input class="editor-nome" type="text" maxlength="${NOME_MAZZO_MASSIMO}" value="${esc(nome)}" aria-label="Nome del mazzo" spellcheck="false">
      <span class="editor-conto" aria-live="polite"></span>
      <button type="button" class="bottone primario editor-salva">Salva</button>
    </header>
    <nav class="editor-schede" role="tablist">
      <button type="button" role="tab" data-scheda="collezione" aria-selected="true">Collezione</button>
      <button type="button" role="tab" data-scheda="mazzo" aria-selected="false">Mazzo <span class="editor-conto-scheda"></span></button>
    </nav>
    <div class="editor-corpo" data-scheda="collezione">
      <section class="editor-collezione" aria-label="La tua collezione">
        <div class="editor-filtri">
          <div class="editor-chips" role="group" aria-label="Genere">${GENERI.map(([g, t]) => `<button type="button" class="col-chip" data-genere="${g}" aria-pressed="${g === genere}">${t}</button>`).join("")}</div>
          <div class="editor-chips editor-chips-tipo" role="group" aria-label="Tipo">${TIPI.map((t) => `<button type="button" class="col-chip col-chip-tipo" data-tipo="${t}" aria-pressed="false" title="${nomeTipo(t)}">${htmlTipo(t)}</button>`).join("")}</div>
        </div>
        <p class="editor-suggerimento">Tocca una carta per vederla e metterla nel mazzo · <b>+</b> per metterla subito</p>
        <div class="editor-griglia"></div>
      </section>
      <section class="editor-mazzo" aria-label="Il mazzo">
        <ul class="editor-regole" aria-label="Le regole del mazzo">
          <li><b>${CARTE_PER_MAZZO} carte</b>, una copia per carta.</li>
          <li><b>Almeno ${BASI_MINIME} basi</b>; meglio 7 o 8. Con 4 basi una mano su quattro va rimescolata, e ogni volta l'avversario pesca una carta in più; e se in campo hai una creatura sola, un KO ti fa perdere.</li>
          <li><b>Una base costa</b> secondo il suo ruolo: con 2 evoluzioni ${htmlMana(COSTO_EVOCARE["due-evoluzioni"])}, con 1 evoluzione ${htmlMana(COSTO_EVOCARE["una-evoluzione"])}, col Risveglio ${htmlMana(COSTO_EVOCARE["solo-base"])}.</li>
          <li><b>Le leggendarie</b> non sono basi: non partono in campo, si giocano dalla mano a ${htmlMana(COSTO_LEGGENDARIA)}.</li>
          <li><b>Le evoluzioni e il Risveglio</b> non sono carte: li scegli in partita. Guarda una base per vederli.</li>
        </ul>
        <div class="editor-stato"></div>
        <div class="editor-strumenti">
          <button type="button" class="bottone piccolo editor-togli-tutto">Togli tutto</button>
        </div>
        <div class="editor-elenco"></div>
      </section>
    </div>`;

  const griglia = sezione.querySelector<HTMLElement>(".editor-griglia")!;
  const elenco = sezione.querySelector<HTMLElement>(".editor-elenco")!;
  const corpo = sezione.querySelector<HTMLElement>(".editor-corpo")!;
  const tessere = new Map<string, HTMLElement>();
  let cursore = -1;

  const modificato = () => !stesseCarte(carte, salvato.carte) || nome.trim() !== salvato.nome;

  /** Le tessere della collezione si ridisegnano solo quando cambiano i filtri; i contatori ogni volta. */
  const disegnaGriglia = () => {
    const ids = filtraCarte(carteDellaCollezione(collezione, carte), genere, tipo);
    tessere.clear();
    griglia.innerHTML = ids.length
      ? ids
          .map(
            // Toccare la carta la fa vedere, con le sue regole e «Metti nel mazzo» (`guarda`): con
            // le carte disegnate, da qui non si sapeva cosa facessero. Il «+» sotto la mette subito.
            (id) => `<div class="editor-tessera" data-id="${id}">
              <button type="button" class="editor-carta" aria-label="Guarda ${esc(carta(id).nome)}">${htmlCarta(id, { piccola: true })}<span class="editor-dentro" title="Nel mazzo"></span></button>
              <div class="editor-info">
                <button type="button" class="editor-piu" aria-label="Metti ${esc(carta(id).nome)} nel mazzo">+</button>
                <span class="editor-nel-mazzo"></span>
              </div>
            </div>`,
          )
          .join("")
      : `<p class="editor-vuoto">Nessuna carta con questi filtri.</p>`;
    griglia.querySelectorAll<HTMLElement>(".editor-tessera").forEach((el) => tessere.set(el.dataset.id!, el));
    cursore = -1;
    aggiornaGriglia();
  };

  const aggiornaGriglia = () => {
    for (const [id, el] of tessere) {
      // Una copia per carta: o è nel mazzo o no. Niente numeri di copie (brief, sezione 15).
      const dentro = carte.includes(id);
      const puo = puoAggiungere(id, collezione, carte).si;
      el.querySelector(".editor-nel-mazzo")!.textContent = dentro ? "nel mazzo" : "";
      el.querySelector(".editor-dentro")!.textContent = dentro ? "✓" : "";
      el.classList.toggle("esaurita", !puo);
      el.classList.toggle("usata", dentro);
    }
  };

  const disegnaMazzo = () => {
    const n = carte.length;
    sezione.querySelector(".editor-conto")!.innerHTML = `<b class="${n === CARTE_PER_MAZZO ? "pieno" : ""}">${n}</b>/${CARTE_PER_MAZZO}`;
    sezione.querySelector(".editor-conto-scheda")!.textContent = `${n}/${CARTE_PER_MAZZO}`;
    const problemi = problemiMazzo(carte, collezione);
    const gruppi = raggruppaMazzo(carte);
    // Le basi contano per il minimo del mazzo, le leggendarie no: si dicono separate.
    const basi = carte.filter((id) => Object.hasOwn(CARTE, id) && eBase(id)).length;
    const creature = gruppi[0].totale;
    // Le basi per tipo (brief del gameplay nuovo, §6), subito sotto il riassunto: il segno del tipo
    // e il numero, che stanno su una riga anche sul telefono. Le sinergie (Branco, le abilità)
    // premiano tre creature dello stesso tipo, e qui si vede quanti ne hai senza contarli.
    const perTipo = basiPerTipo(carte)
      .map(({ tipo, n }) => `<span class="editor-tipo" role="img" aria-label="${n} ${n === 1 ? "base" : "basi"} ${nomeTipo(tipo)}">${htmlTipo(tipo)}<b>${n}</b></span>`)
      .join("");
    const riassunto = `<p class="editor-riassunto">Basi ${basi}/${BASI_MINIME} · Leggendarie ${creature - basi} · Aiuti ${gruppi[1].totale}</p>${perTipo ? `<p class="editor-tipi"><small>Basi per tipo</small>${perTipo}</p>` : ""}`;
    sezione.querySelector(".editor-stato")!.innerHTML = problemi.length
      ? `${riassunto}<ul class="editor-problemi">${problemi
          .slice(0, 4)
          .map((x) => `<li>${esc(x)}</li>`)
          .join("")}${problemi.length > 4 ? `<li>…e altri ${problemi.length - 4}.</li>` : ""}</ul>`
      : `${riassunto}<p class="editor-ok">✓ Il mazzo è pronto: puoi salvarlo.</p>`;
    sezione.querySelector<HTMLButtonElement>(".editor-togli-tutto")!.disabled = n === 0;
    elenco.innerHTML = n
      ? gruppi
          .filter((g) => g.righe.length)
          .map(
            (g) => `<section class="editor-gruppo">
              <h3>${g.titolo} <small>${g.totale}</small></h3>
              <ul>${g.righe
                .map(({ id }) => {
                  const c = carta(id);
                  const colore = c.genere === "aiuto" ? "#c9b48a" : coloreDi(c.tipo);
                  // Una base dice il suo ruolo: è lui che fa il costo accanto (vedi le regole sopra).
                  const sotto = c.genere === "creatura" ? (c.leggendaria ? "leggendaria" : `base · ${c.ruolo ? RUOLO_IN_BREVE[c.ruolo] : ""}`) : "";
                  return `<li class="editor-riga" data-id="${id}" style="--tipo:${colore}">
                    <button type="button" class="editor-riga-vedi" data-anteprima="${id}" aria-label="Guarda ${esc(c.nome)}"><span class="editor-mini">${htmlArte(id)}</span><span class="editor-riga-nome">${esc(c.nome)}${sotto ? `<small>${sotto}</small>` : ""}</span></button>
                    ${htmlMana(c.costo, "editor-costo")}
                    <button type="button" class="editor-meno" aria-label="Togli ${esc(c.nome)}">−</button>
                  </li>`;
                })
                .join("")}</ul>
            </section>`,
          )
          .join("")
      : `<p class="editor-vuoto">Il mazzo è vuoto. Tocca una carta della collezione per vederla e metterla dentro, o il suo «+» per metterla subito: servono ${CARTE_PER_MAZZO} carte tutte diverse e almeno ${BASI_MINIME} creature Base.</p>`;
  };

  const aggiorna1 = () => {
    aggiornaGriglia();
    disegnaMazzo();
  };

  const aggiungi = (id: string) => {
    const permesso = puoAggiungere(id, collezione, carte);
    if (!permesso.si) {
      suona("annulla");
      avviso(permesso.perche);
      return;
    }
    carte = [...carte, id];
    suona("carta");
    aggiorna1();
    const scheda = sezione.querySelector<HTMLElement>('[data-scheda="mazzo"]')!;
    scheda.classList.remove("pulsa");
    void scheda.offsetWidth;
    scheda.classList.add("pulsa");
  };
  const togli = (id: string) => {
    carte = togliUna(carte, id);
    suona("annulla");
    aggiorna1();
  };
  // Una base apre subito le sue forme, come nell'album: la base in cima con PV e attacco, sotto
  // dove arriva (Giulio, 12/12/2026: passare dalla carta grande a «Le sue forme» era un tocco di
  // troppo). Aiuti e leggendarie restano la carta in grande. Il pulsante principale mette la carta
  // nel mazzo, o la toglie se c'è già (una copia per carta).
  const guarda = (id: string) => {
    const dentro = carte.includes(id);
    const nota = dentro ? "È nel mazzo." : "Non è nel mazzo.";
    const azione = dentro ? { testo: "Togli dal mazzo", fai: () => togli(id) } : { testo: "Metti nel mazzo", fai: () => aggiungi(id) };
    if (eBase(id)) void formeDellaBase(id, { nota, tua: (collezione[id] ?? 0) > 0, azione });
    else void cartaGrande(id, nota, undefined, { azione });
  };

  griglia.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const tessera = t.closest<HTMLElement>(".editor-tessera");
    if (!tessera) return;
    const id = tessera.dataset.id!;
    cursore = [...tessere.keys()].indexOf(id);
    if (t.closest(".editor-piu")) aggiungi(id);
    else guarda(id);
  });
  elenco.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const riga = t.closest<HTMLElement>(".editor-riga");
    if (!riga) return;
    const id = riga.dataset.id!;
    if (t.closest(".editor-meno")) togli(id);
    else if (t.closest(".editor-riga-vedi")) guarda(id);
  });

  sezione.querySelector(".editor-filtri")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>(".col-chip");
    if (!b) return;
    suona("cursore");
    if (b.dataset.genere) {
      genere = b.dataset.genere as GenereFiltro;
      // Gli aiuti non hanno tipo: sceglierli toglie il filtro del tipo.
      if (genere === "aiuto") tipo = null;
    } else if (b.dataset.tipo) {
      tipo = tipo === b.dataset.tipo ? null : (b.dataset.tipo as Tipo);
      if (tipo && genere === "aiuto") genere = "tutte";
    }
    sezione.querySelectorAll<HTMLElement>("[data-genere]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.genere === genere)));
    sezione.querySelectorAll<HTMLElement>("[data-tipo]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.tipo === tipo)));
    disegnaGriglia();
  });

  sezione.querySelector(".editor-schede")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-scheda]");
    if (!b) return;
    suona("cursore");
    corpo.dataset.scheda = b.dataset.scheda;
    sezione.querySelectorAll<HTMLElement>(".editor-schede [data-scheda]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
  });

  sezione.querySelector(".editor-togli-tutto")!.addEventListener("click", async () => {
    if (!(await conferma("Togliere tutte le carte dal mazzo? Restano nella collezione.", { si: "Togli tutto", no: "No", pericolo: true }))) return;
    carte = [];
    aggiorna1();
  });

  const campoNome = sezione.querySelector<HTMLInputElement>(".editor-nome")!;
  campoNome.addEventListener("input", () => (nome = campoNome.value));
  campoNome.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === "Escape") campoNome.blur();
  });

  const salva = async () => {
    let problemi: string[] = [];
    aggiorna((p) => {
      const r = salvaMazzo(p, posto, nome, carte);
      problemi = r.problemi;
      return r.partita;
    });
    if (problemi.length) {
      suona("annulla");
      await messaggio(`<b>Non si può ancora salvare:</b><ul class="col-elenco">${problemi.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`);
      return;
    }
    suona("conferma");
    avviso(`«${partita().mazzi[posto].nome}» salvato.`);
    torna(dopo);
  };
  const esci = async () => {
    if (modificato() && !(await conferma("Uscire senza salvare? Le modifiche a questo mazzo si perdono.", { si: "Esci senza salvare", no: "Resta", pericolo: true }))) return;
    torna(dopo);
  };
  sezione.querySelector(".editor-salva")!.addEventListener("click", () => void salva());
  sezione.querySelector(".editor-esci")!.addEventListener("click", () => {
    suona("annulla");
    void esci();
  });

  // Tastiera: le frecce muovono il cursore nella collezione, A apre la carta come il tocco, e lì
  // A di nuovo la mette nel mazzo («Metti nel mazzo» è il pulsante principale di `cartaGrande`).
  const smetti = ascoltaIndietro(
    () => void esci(),
    (t, ripetuto) => {
      const el = [...tessere.values()];
      if (t === "a") {
        if (!ripetuto && cursore >= 0 && el[cursore]) guarda(el[cursore].dataset.id!);
        return;
      }
      if (t !== "su" && t !== "giu" && t !== "sinistra" && t !== "destra") return;
      const nuovo = spostaInGriglia(el, cursore, t);
      if (nuovo === cursore || nuovo < 0) return;
      cursore = nuovo;
      el.forEach((x, i) => x.classList.toggle("cursore", i === cursore));
      el[cursore].scrollIntoView({ block: "nearest" });
      suona("cursore");
    },
  );

  disegnaGriglia();
  disegnaMazzo();
  return smetti;
};

export const SCHERMATE: Record<string, Schermata> = {
  "mazzi": mazzi,
  "editor": editor,
};
