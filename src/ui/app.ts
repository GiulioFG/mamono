import { carta, descrivi, type Carta } from "../dati/carte.ts";
import { ALBERO, RAMI } from "../dati/albero.ts";
import { ATTI, BOSS, DI_BASE, ID_CREATURE, creatura, lineaDi } from "../dati/creature.ts";
import { evento } from "../dati/eventi.ts";
import { ninnolo } from "../dati/ninnoli.ts";
import { PIANO_BOSS, nodo } from "../motore/mappa.ts";
import {
  COSTO_SBLOCCO,
  ORE_MASSIME_RIFUGIO,
  abbandonaSfida,
  iniziaSfida,
  recordSfide,
  serieSfide,
  POSTI_RIFUGIO,
  compraBonus,
  congeda,
  maturati,
  ospita,
  ospitabili,
  pienoAlle,
  raccogli,
  resaOraria,
  resaRifugio,
  riaccendiGuida,
  segnaConsiglio,
  spegniGuida,
  frammentiDellaRun,
  puoComprare,
  registraRun,
  sbloccaIniziale,
  sbloccabili,
  type Profilo,
} from "../motore/profilo.ts";
import {
  CURA_RIPOSO,
  PREZZI,
  VITTORIE_PER_EVOLVERE,
  prezzo,
  aggiornaScontro,
  compraCarta,
  compraNinnolo,
  concludiScontro,
  curaRiposo,
  decidiSquadraPiena,
  dimenticaCarta,
  entra,
  esciDalMercante,
  lasciaEvento,
  mancanoAllEvoluzione,
  nuovaRun,
  opzionePossibile,
  pianoAttuale,
  prossimoAtto,
  raggiungibili,
  riposa,
  scegliOpzione,
  scegliRicompensa,
  sogliaEvoluzione,
  type StatoRun,
} from "../motore/run.ts";
import {
  ENERGIA_PER_TURNO,
  catturabile,
  sogliaCattura,
  dannoPrevisto,
  fineTurno,
  giocaCarta,
  inCampo,
  intenzioneNemico,
  puoGiocare,
  type Combattente,
  type MembroSquadra,
  type StatoScontro,
} from "../motore/scontro.ts";
import { COLORE, ritratto } from "./ritratto.ts";
import { dataLeggibile, giornoPrima, inizialeDelGiorno, oggi, testoCondivisione, vociPunteggio } from "../motore/sfida.ts";
import { avvisoBreve, mostraEffetti } from "./effetti.ts";
import { cosaSuccede } from "./eventi.ts";
import { prossimoConsiglio } from "./guida.ts";
import { cambiaMuto, eMuto, suona } from "./suono.ts";
import {
  cancella,
  carica,
  caricaProfilo,
  esportaProfilo,
  leggiProfiloDaFile,
  salva,
  salvaProfilo,
} from "./salvataggio.ts";

/**
 * L'interfaccia. Una schermata per ogni fase della run, ridisegnata per intero a ogni cambio di
 * stato: per un gioco a turni è abbastanza veloce e toglie un'intera classe di errori (pezzi di
 * schermo rimasti indietro rispetto allo stato).
 *
 * Le regole stanno TUTTE in `motore/`: qui si leggono e si chiede di applicarle, mai si calcola un
 * danno a mano. Dopo ogni azione la run si salva (`salvataggio.ts`).
 *
 * `innerHTML` è sicuro finché tutto il testo arriva da `dati/` (scritto da noi). Il giorno in cui
 * entra testo scritto dal giocatore (per esempio un soprannome alla creatura) va fatto l'escape.
 */
export function avvia(radice: HTMLElement): void {
  let run: StatoRun | null = null;
  /** Lo scontro prima dell'ultima azione: serve a far «sussultare» chi ha appena perso PV. */
  let precedente: StatoScontro | null = null;
  let avviso: string | null = null;
  /** I progressi fra una run e l'altra. Si salvano a parte dalla run (vedi `salvataggio.ts`). */
  let profilo: Profilo = caricaProfilo();
  /** Fuori dalla run: la schermata iniziale, il Bestiario o l'albero dei bonus. */
  let schermata: "inizio" | "bestiario" | "albero" | "rifugio" = "inizio";
  /** Il consiglio della guida mostrato ora: alla prossima azione si segna come visto. */
  let consiglioMostrato: string | null = null;
  /** Una riga da mostrare sopra la schermata iniziale (esito di un'importazione). */
  let notizia: string | null = null;

  /** Quale schermata c'è: quando cambia, la nuova entra con una dissolvenza (vedi `.cambio`). */
  let chiaveSchermata = "";
  const disegna = () => {
    const chiave = run === null ? schermata : run.fase.tipo === "scontro" ? `scontro:${run.fase.nodo}` : run.fase.tipo;
    if (run !== null) radice.innerHTML = htmlRun(run, precedente, avviso, profilo);
    else if (schermata === "bestiario") radice.innerHTML = htmlBestiario(profilo);
    else if (schermata === "albero") radice.innerHTML = htmlAlbero(profilo);
    else if (schermata === "rifugio") radice.innerHTML = htmlRifugio(profilo, Date.now());
    else radice.innerHTML = htmlInizio(carica(), profilo, notizia);
    if (chiave !== chiaveSchermata) radice.firstElementChild?.classList.add("cambio");
    chiaveSchermata = chiave;
    const consiglio = run !== null ? prossimoConsiglio(run, profilo.guida) : null;
    consiglioMostrato = consiglio?.id ?? null;
    if (consiglio) radice.insertAdjacentHTML("beforeend", htmlConsiglio(consiglio.id, consiglio.testo));
    if (run?.fase.tipo === "mappa") {
      radice.querySelector(".nodo.raggiungibile")?.scrollIntoView({ block: "center" });
    }
  };

  const aggiornaProfilo = (nuovo: Profilo) => {
    profilo = nuovo;
    salvaProfilo(profilo);
  };

  /**
   * Ogni cambio della run passa da qui: salva, azzera l'avviso e ridisegna, poi suoni ed effetti di
   * quello che è appena successo (`eventi.ts`). Quando la run finisce
   * la incassa nel profilo (`registraRun` non la paga due volte, quindi ricaricare non duplica).
   */
  const imposta = (nuova: StatoRun) => {
    const eventi = cosaSuccede(run, nuova);
    if (consiglioMostrato) aggiornaProfilo(segnaConsiglio(profilo, consiglioMostrato));
    precedente = run?.fase.tipo === "scontro" && nuova.fase.tipo === "scontro" ? run.fase.scontro : null;
    run = nuova;
    avviso = null;
    salva(run);
    if (run.fase.tipo === "fine") aggiornaProfilo(registraRun(profilo, run));
    disegna();
    mostraEffetti(radice, eventi);
    suona(eventi);
  };

  /** Un'azione sul profilo che può essere rifiutata: l'errore diventa la notizia in cima. */
  const sulProfilo = (azione: () => Profilo) => {
    try {
      aggiornaProfilo(azione());
      notizia = null;
    } catch (e) {
      notizia = (e as Error).message;
    }
    disegna();
  };

  // L'importazione passa da un <input type="file"> nascosto, creato una volta sola.
  const scegliFile = document.createElement("input");
  scegliFile.type = "file";
  scegliFile.accept = "application/json,.json";
  scegliFile.addEventListener("change", async () => {
    const file = scegliFile.files?.[0];
    scegliFile.value = "";
    if (!file) return;
    const letto = await leggiProfiloDaFile(file);
    if (letto === null) notizia = "Quel file non contiene progressi di questo gioco.";
    else if (confirm(`Sostituire i progressi attuali con quelli del file (${letto.frammenti} frammenti, ${letto.record.run} run)?`)) {
      aggiornaProfilo(letto);
      notizia = "Progressi importati.";
    }
    disegna();
  });

  /**
   * Prima di cominciare una run nuova: se ce n'è una in corso si chiede, e se era la sfida del
   * giorno si segna come abbandonata (vale zero: un tentativo al giorno). false = la persona ci ha
   * ripensato.
   */
  const lasciaLaPartitaInCorso = (): boolean => {
    const salvata = carica();
    if (!salvata) return true;
    const avviso = salvata.sfida
      ? "C'è la sfida del giorno in corso: se la abbandoni vale zero e non si può rigiocare. Abbandonarla?"
      : "C'è una partita in corso: vuoi abbandonarla e ricominciare?";
    if (!confirm(avviso)) return false;
    if (salvata.sfida) aggiornaProfilo(abbandonaSfida(profilo, salvata.sfida));
    cancella();
    return true;
  };

  /** Condividere il risultato: il menu del telefono se c'è, altrimenti negli appunti. */
  const condividi = async (data: string) => {
    const e = profilo.sfide[data];
    if (!e) return;
    const testo = testoCondivisione(data, e, serieSfide(profilo, data));
    try {
      if (navigator.share) {
        await navigator.share({ text: testo });
        return;
      }
      await navigator.clipboard.writeText(testo);
      avvisoBreve("Risultato copiato: incollalo dove vuoi.");
    } catch (err) {
      // Chi chiude il menu di condivisione non ha sbagliato niente.
      if ((err as Error).name === "AbortError") return;
      prompt("Copia il risultato:", testo);
    }
  };

  const gioca = (indice: number) => {
    if (run?.fase.tipo !== "scontro") return;
    const sc = run.fase.scontro;
    const verifica = puoGiocare(sc, indice);
    if (verifica.ok) imposta(aggiornaScontro(run, giocaCarta(sc, indice)));
    else if (sc.mano[indice] !== undefined) {
      precedente = sc; // nessun sussulto: lo stato non è cambiato
      avviso = verifica.motivo;
      disegna();
    }
  };

  const passa = () => {
    if (run?.fase.tipo === "scontro" && run.fase.scontro.esito === "in-corso") {
      imposta(aggiornaScontro(run, fineTurno(run.fase.scontro)));
    }
  };

  const continua = () => {
    if (run?.fase.tipo === "scontro" && run.fase.scontro.esito !== "in-corso") imposta(concludiScontro(run));
  };

  radice.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-azione]");
    if (!el) return;
    const d = el.dataset;
    switch (d.azione) {
      case "scegli": {
        if (!lasciaLaPartitaInCorso()) return;
        // L'unico punto in cui si usa Math.random: il seme della run. Da qui in poi tutto il caso
        // passa dal seme dentro lo stato.
        imposta(nuovaRun(Math.floor(Math.random() * 2 ** 31), d.id!, profilo.bonus));
        break;
      }
      case "sfida": {
        if (!lasciaLaPartitaInCorso()) return;
        try {
          const inizio = iniziaSfida(profilo, oggi());
          aggiornaProfilo(inizio.profilo);
          notizia = null;
          imposta(inizio.run);
        } catch (e) {
          notizia = (e as Error).message;
          disegna();
        }
        break;
      }
      case "condividi":
        void condividi(d.id!);
        break;
      case "schermata":
        schermata = d.id as typeof schermata;
        notizia = null;
        disegna();
        scrollTo(0, 0);
        break;
      case "compra-bonus":
        sulProfilo(() => compraBonus(profilo, d.id!));
        break;
      case "sblocca":
        sulProfilo(() => sbloccaIniziale(profilo, d.id!));
        break;
      case "esporta":
        esportaProfilo(profilo);
        break;
      case "importa":
        scegliFile.click();
        break;
      case "consiglio-ok":
        aggiornaProfilo(segnaConsiglio(profilo, d.id!));
        disegna();
        break;
      case "consigli-via":
        aggiornaProfilo(spegniGuida(profilo));
        disegna();
        break;
      case "rivedi-consigli":
        aggiornaProfilo(riaccendiGuida(profilo));
        notizia = "I consigli torneranno nella prossima run.";
        disegna();
        break;
      case "ospita":
        sulProfilo(() => ospita(profilo, d.id!, Date.now()));
        break;
      case "congeda":
        sulProfilo(() => congeda(profilo, d.id!, Date.now()));
        break;
      case "raccogli": {
        const pronti = maturati(profilo, Date.now());
        sulProfilo(() => raccogli(profilo, Date.now()));
        if (pronti > 0) suona([{ tipo: "monete", quante: pronti }]);
        break;
      }
      case "audio":
        // Riaccendendo, un suono breve conferma che l'audio c'è.
        if (!cambiaMuto()) suona([{ tipo: "turno" }]);
        disegna();
        break;
      case "riprendi": {
        const salvata = carica();
        if (salvata) {
          precedente = null;
          run = salvata;
          // Se la scheda si era chiusa fra il salvataggio della run finita e l'incasso, si incassa ora.
          if (run.fase.tipo === "fine") aggiornaProfilo(registraRun(profilo, run));
          disegna();
        }
        break;
      }
      case "entra":
        if (run) imposta(entra(run, d.id!));
        break;
      case "gioca":
        gioca(Number(d.i));
        break;
      case "fine-turno":
        passa();
        break;
      case "continua":
        continua();
        break;
      case "prendi":
        if (run) imposta(scegliRicompensa(run, d.id!));
        break;
      case "salta":
        if (run) imposta(scegliRicompensa(run, null));
        break;
      case "libera":
        if (run) imposta(decidiSquadraPiena(run, Number(d.i)));
        break;
      case "lascia":
        if (run) imposta(decidiSquadraPiena(run, null));
        break;
      case "riposa":
        if (run) imposta(riposa(run));
        break;
      case "opzione":
        if (run && opzionePossibile(run, Number(d.i))) imposta(scegliOpzione(run, Number(d.i)));
        break;
      case "lascia-evento":
        if (run) imposta(lasciaEvento(run));
        break;
      case "compra-carta":
        if (run) imposta(compraCarta(run, Number(d.i)));
        break;
      case "compra-ninnolo":
        if (run) imposta(compraNinnolo(run, Number(d.i)));
        break;
      case "dimentica":
        if (run) imposta(dimenticaCarta(run, d.id!));
        break;
      case "esci-mercante":
        if (run) imposta(esciDalMercante(run));
        break;
      case "ninnolo-boss":
        if (run) imposta(prossimoAtto(run, d.id!));
        break;
      case "prossimo-atto":
        if (run) imposta(prossimoAtto(run, null));
        break;
      case "nuova-partita":
        cancella();
        run = null;
        schermata = "inizio";
        disegna();
        break;
    }
  });

  // Da computer: 1-9 giocano la carta in quella posizione, E (o spazio) chiude il turno,
  // Invio a scontro finito va avanti.
  document.addEventListener("keydown", (e) => {
    if (run?.fase.tipo !== "scontro" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (run.fase.scontro.esito !== "in-corso") {
      if (e.key === "Enter") continua();
      return;
    }
    if (/^[1-9]$/.test(e.key)) gioca(Number(e.key) - 1);
    else if (e.key === "e" || e.key === "E" || e.key === " ") {
      e.preventDefault();
      passa();
    }
  });

  // Il Rifugio matura col tempo: mentre lo guardi, i numeri si aggiornano da soli.
  setInterval(() => {
    if (run === null && schermata === "rifugio") disegna();
  }, 30_000);

  disegna();
}

// ─────────────────────────── inizio ───────────────────────────

function htmlInizio(salvata: StatoRun | null, profilo: Profilo, notizia: string | null): string {
  const riprendi = salvata
    ? `<section class="riprendi">
        <div>
          <h2>Partita in corso</h2>
          <p>${salvata.squadra.map((m) => creatura(m.creatura).nome).join(", ")} · ${dove(salvata)}</p>
        </div>
        <button class="primario" data-azione="riprendi">Continua</button>
      </section>`
    : "";

  const schede = profilo.iniziali
    .map((id) => {
      const c = creatura(id);
      const carte = c.carte
        .map((cid) => {
          const k = carta(cid);
          return `<li><b>${k.nome}</b> <span class="costo-mini">${k.costo}</span> ${descrivi(k)}</li>`;
        })
        .join("");
      return `<article class="iniziale" style="--tipo:${COLORE[c.tipo]}">
        <div class="ritratto">${ritratto(c)}</div>
        <h2>${c.nome}</h2>
        <p class="sotto"><span class="chip">${c.tipo}</span> ${c.pv} PV</p>
        <ul>${carte}</ul>
        <button class="${salvata ? "" : "primario"}" data-azione="scegli" data-id="${c.id}">Parti con ${c.nome}</button>
      </article>`;
    })
    .join("");

  const bonusAttivi = Object.values(profilo.bonus).reduce((t, l) => t + l, 0);
  const daSbloccare = sbloccabili(profilo).length;
  const pronti = maturati(profilo, Date.now());

  return `<div class="pagina">
    <header class="titolo">
      <h1>Creature</h1>
      <p>Tre atti, dalla valle alla vetta: cattura creature, falle evolvere, sconfiggi chi custodisce ogni passaggio.</p>
    </header>
    ${notizia ? `<p class="evento">${notizia}</p>` : ""}
    <nav class="progressi">
      <span class="frammenti" title="Frammenti: si guadagnano a fine run, si spendono nell'albero e negli sblocchi">${profilo.frammenti} ✦</span>
      <button data-azione="schermata" data-id="albero">Albero dei bonus${bonusAttivi ? ` · ${bonusAttivi}` : ""}</button>
      <button data-azione="schermata" data-id="rifugio">Rifugio${pronti > 0 ? ` <span class="pallino" title="Frammenti da raccogliere">+${pronti} ✦</span>` : ""}</button>
      <button data-azione="schermata" data-id="bestiario">Bestiario · ${profilo.bestiario.viste.length}/${ID_CREATURE.length}${daSbloccare ? ` <span class="pallino" title="Creature da sbloccare">${daSbloccare}</span>` : ""}</button>
      ${htmlAudio()}
    </nav>
    ${riprendi}
    ${htmlSfida(profilo, salvata)}
    <h2 class="sezione">${salvata ? "Oppure ricomincia" : "Oppure scegli la creatura con cui partire"}</h2>
    <div class="iniziali">${schede}</div>
    ${
      profilo.iniziali.length < DI_BASE.length
        ? `<p class="suggerimento">Altre creature iniziali si sbloccano dal Bestiario, dopo averle avute in squadra.</p>`
        : ""
    }
    <details class="regole">
      <summary>Come si gioca</summary>
      <ul>
        <li>La run ha <b>tre atti</b>, ognuno con la sua mappa: sali di piano in piano scegliendo la strada. Ogni nodo mostra già cosa c'è; in cima c'è il boss dell'atto.</li>
        <li>Sulla mappa: <b>scontri</b>, <b>élite</b> (più forti, ma lasciano un ninnolo), <b>eventi</b> «?», il <b>mercante</b> e i <b>riposi</b>.</li>
        <li>In scontro hai <b>${ENERGIA_PER_TURNO} di energia</b> a turno e peschi 5 carte. Ogni carta costa l'energia scritta nel cerchio.</li>
        <li>La creatura selvatica ti mostra <b>in anticipo</b> la sua prossima mossa: decidi se attaccare o difenderti. Il <b>blocco</b> para i danni fino al tuo turno successivo.</li>
        <li>I tipi girano in cerchio: brace → germoglio → pietra → tuono → marea → ombra → brace. Chi batte il successivo fa ×1,5, al contrario ×0,5.</li>
        <li>Porta la selvatica al <b>25% dei PV</b> o meno (la tacca sulla barra) e gioca <b>Cattura</b>: entra in squadra (al massimo 3) e porta le sue carte nel mazzo.</li>
        <li>Combatte una creatura alla volta: se va KO entra la successiva. I PV restano da uno scontro all'altro; il <b>riposo</b> cura il ${Math.round(CURA_RIPOSO * 100)}% e rialza chi è KO.</li>
        <li>Dopo ogni scontro vinto guadagni <b>monete</b> e scegli una carta da aggiungere al mazzo. Le monete si spendono dal mercante.</li>
        <li>Una creatura che vince <b>${VITTORIE_PER_EVOLVERE} scontri</b> in squadra (senza essere KO) <b>evolve</b>: più PV, e le sue carte diventano «+». Le tre iniziali, con altrettante vittorie, evolvono una seconda volta.</li>
        <li>I <b>ninnoli</b> valgono per tutta la run. Dopo ogni boss ne scegli uno raro, e la squadra recupera tutti i PV.</li>
        <li>A fine run, vinta o persa, guadagni <b>frammenti ✦</b>: si spendono nell'<b>albero dei bonus</b> (miglioramenti per tutte le run successive) e per sbloccare nuove creature iniziali.</li>
        <li>La <b>sfida del giorno</b> è la stessa run per tutti (stesso seme, stessa creatura, niente bonus dell'albero): un tentativo al giorno, un punteggio da confrontare con «Condividi».</li>
        <li>Nel <b>Rifugio</b> ospiti fino a ${POSTI_RIFUGIO} creature già avute in squadra: maturano frammenti anche a gioco chiuso, fino a ${ORE_MASSIME_RIFUGIO} ore. Poi va svuotato.</li>
        <li>Da computer: tasti <kbd>1</kbd>–<kbd>9</kbd> per le carte, <kbd>E</kbd> per finire il turno, <kbd>Invio</kbd> per andare avanti.</li>
      </ul>
      <p class="centro"><button data-azione="rivedi-consigli">Rivedi i consigli della prima run</button></p>
    </details>
    <p class="centro salvataggi">
      <button data-azione="esporta">Esporta i progressi</button>
      <button data-azione="importa">Importa da file</button>
    </p>
  </div>`;
}

/** Testata delle schermate fuori dalla run: titolo, frammenti, «indietro». */
function htmlFuori(titolo: string, profilo: Profilo, contenuto: string): string {
  return `<div class="pagina">
    <header class="testata fuori">
      <button data-azione="schermata" data-id="inizio">← Indietro</button>
      <h1>${titolo}</h1>
      <span class="frammenti">${profilo.frammenti} ✦</span>
    </header>
    ${contenuto}
  </div>`;
}

// ─────────────────────────── consigli ───────────────────────────

/** Il consiglio della guida: una nota sopra il gioco, che non blocca niente. */
function htmlConsiglio(id: string, testo: string): string {
  return `<aside class="consiglio" role="note">
    <p><span class="lampadina" aria-hidden="true">💡</span> ${testo}</p>
    <div>
      <button data-azione="consiglio-ok" data-id="${id}">Capito</button>
      <button class="leggero" data-azione="consigli-via">Niente consigli</button>
    </div>
  </aside>`;
}

// ─────────────────────────── rifugio ───────────────────────────

function htmlRifugio(profilo: Profilo, adesso: number): string {
  const ospiti = profilo.rifugio.ospiti;
  const pronti = maturati(profilo, adesso);
  const pieno = pienoAlle(profilo);
  const posti = Array.from({ length: POSTI_RIFUGIO }, (_, i) => {
    const id = ospiti[i];
    if (!id) return `<article class="posto libero"><p>Posto libero</p></article>`;
    const c = creatura(id);
    return `<article class="posto" style="--tipo:${COLORE[c.tipo]}">
      <div class="ritratto">${ritratto(c)}</div>
      <h3>${c.nome}</h3>
      <p class="sotto">${resaOraria(id)} ✦ l'ora</p>
      <button data-azione="congeda" data-id="${id}">Congeda</button>
    </article>`;
  }).join("");

  let stato = "Ospita una creatura per cominciare a maturare frammenti.";
  if (pieno !== null) {
    stato =
      pieno <= adesso
        ? `<b>Il Rifugio è pieno</b>: finché non raccogli non matura altro.`
        : `Matura ${resaRifugio(profilo)} ✦ l'ora · pieno fra ${durata(pieno - adesso)}.`;
  }

  const candidati = ospitabili(profilo);
  const pieni = ospiti.length >= POSTI_RIFUGIO;
  const elenco = candidati.length
    ? `<div class="bestiario">${candidati
        .map((id) => {
          const c = creatura(id);
          return `<article class="voce" style="--tipo:${COLORE[c.tipo]}">
            <div class="ritratto">${ritratto(c)}</div>
            <h3>${c.nome}</h3>
            <p class="sotto">${resaOraria(id)} ✦ l'ora</p>
            <button data-azione="ospita" data-id="${id}" ${pieni ? "disabled" : ""}>Ospita</button>
          </article>`;
        })
        .join("")}</div>`
    : `<p class="suggerimento">${
        profilo.bestiario.avute.length === 0
          ? "Le creature che avrai in squadra durante le run potranno venire qui."
          : "Tutte le creature che hai avuto in squadra sono già qui."
      }</p>`;

  return htmlFuori(
    "Rifugio",
    profilo,
    `<p class="suggerimento">Le creature che ospiti maturano frammenti anche a gioco chiuso: 1 l'ora una forma di base, 2 un'evoluta, 3 una suprema, per al massimo ${ORE_MASSIME_RIFUGIO} ore.</p>
    <div class="posti">${posti}</div>
    <div class="raccolta">
      <p>${stato}</p>
      <button class="primario" data-azione="raccogli" ${pronti > 0 ? "" : "disabled"}>Raccogli ${pronti} ✦</button>
    </div>
    ${candidati.length || profilo.bestiario.avute.length === 0 ? `<h2 class="sezione">${pieni ? "Il Rifugio è al completo" : "Chi vuoi ospitare?"}</h2>` : ""}
    ${elenco}`,
  );
}

/** «3 h 20 min», «45 min», «meno di un minuto». */
function durata(ms: number): string {
  const minuti = Math.ceil(ms / 60000);
  if (minuti < 1) return "meno di un minuto";
  const ore = Math.floor(minuti / 60);
  const resto = minuti % 60;
  return ore > 0 ? `${ore} h${resto ? ` ${resto} min` : ""}` : `${resto} min`;
}

// ─────────────────────────── bestiario ───────────────────────────

/**
 * Tutte le creature, nell'ordine dei dati: ogni forma di base seguita dalla sua linea, poi i
 * boss. Quelle mai viste sono un'ombra senza nome: scoprirle è metà del gioco.
 */
function htmlBestiario(profilo: Profilo): string {
  const viste = new Set(profilo.bestiario.viste);
  const avute = new Set(profilo.bestiario.avute);
  const ordine = [...DI_BASE.flatMap(lineaDi), ...BOSS];
  const schede = ordine
    .map((id) => {
      const c = creatura(id);
      if (!viste.has(id)) {
        return `<article class="voce ignota" aria-label="Creatura mai vista">
          <div class="ritratto">${ritratto(c)}</div>
          <h3>???</h3>
        </article>`;
      }
      const sblocco =
        sbloccabili(profilo).includes(id)
          ? `<button data-azione="sblocca" data-id="${id}" ${profilo.frammenti < COSTO_SBLOCCO ? "disabled" : ""}>Sblocca come iniziale · ${COSTO_SBLOCCO} ✦</button>`
          : profilo.iniziali.includes(id)
            ? `<span class="stato-voce">Iniziale</span>`
            : "";
      const ruolo = c.ruolo === "boss" ? "boss" : c.evoluzioneDi ? `evoluzione di ${creatura(c.evoluzioneDi).nome}` : "";
      return `<article class="voce ${avute.has(id) ? "avuta" : ""}" style="--tipo:${COLORE[c.tipo]}">
        <div class="ritratto">${ritratto(c)}</div>
        <h3>${c.nome}${avute.has(id) ? ` <span class="spunta" title="Avuta in squadra">✓</span>` : ""}</h3>
        <p class="sotto"><span class="chip">${c.tipo}</span> ${c.pv} PV</p>
        ${ruolo ? `<p class="ruolo">${ruolo}</p>` : ""}
        ${c.carte.length ? `<p class="carte-membro">${c.carte.map((k) => carta(k).nome).join(" · ")}</p>` : ""}
        ${sblocco}
      </article>`;
    })
    .join("");
  return htmlFuori(
    "Bestiario",
    profilo,
    `<p class="suggerimento">Viste <b>${viste.size}</b> su ${ordine.length} · avute in squadra <b>${avute.size}</b> su ${ordine.length - BOSS.length}.
      Le creature di base avute in squadra si possono sbloccare come iniziali.</p>
    <div class="bestiario">${schede}</div>`,
  );
}

// ─────────────────────────── albero dei bonus ───────────────────────────

function htmlAlbero(profilo: Profilo): string {
  const rami = RAMI.map((r) => {
    const nodi = ALBERO.filter((n) => n.ramo === r.id)
      .map((n) => {
        const livello = profilo.bonus[n.id] ?? 0;
        const massimo = n.costi.length;
        const verifica = puoComprare(profilo, n.id);
        const bloccato = !verifica.ok && verifica.motivo.startsWith("Serve prima");
        const tacche = Array.from({ length: massimo }, (_, i) => `<i class="${i < livello ? "piena" : ""}"></i>`).join("");
        const effetto = livello > 0 ? `<p class="effetto">Ora: ${n.testo(livello)}</p>` : "";
        const prossimo = livello < massimo ? `<p class="prossimo">${livello > 0 ? "Poi: " : ""}${n.testo(livello + 1)}</p>` : "";
        const azione =
          livello >= massimo
            ? `<span class="stato-voce">Completo</span>`
            : verifica.ok
              ? `<button class="primario" data-azione="compra-bonus" data-id="${n.id}">Compra · ${verifica.costo} ✦</button>`
              : `<button disabled title="${verifica.motivo}">${bloccato ? verifica.motivo : `${n.costi[livello]} ✦`}</button>`;
        return `<article class="bonus ${bloccato ? "bloccato" : ""} ${livello >= massimo ? "completo" : ""}">
          <h3>${n.nome}</h3>
          <div class="tacche" title="Livello ${livello} di ${massimo}">${tacche}</div>
          ${effetto}${prossimo}
          ${azione}
        </article>`;
      })
      .join('<div class="ramo-filo" aria-hidden="true"></div>');
    return `<section class="ramo"><h2>${r.nome}</h2>${nodi}</section>`;
  }).join("");
  return htmlFuori(
    "Albero dei bonus",
    profilo,
    `<p class="suggerimento">I bonus valgono dall'inizio di ogni run successiva. Ogni ramo si apre dall'alto.</p>
    <div class="albero">${rami}</div>`,
  );
}

// ─────────────────────────── la run ───────────────────────────

function htmlRun(run: StatoRun, precedente: StatoScontro | null, avviso: string | null, profilo: Profilo): string {
  const f = run.fase;
  switch (f.tipo) {
    case "mappa":
      return htmlMappa(run);
    case "scontro":
      return htmlScontro(run, f.scontro, precedente, avviso);
    case "ricompensa":
      return pagina(
        run,
        `${htmlMessaggi(f.messaggi)}
        <h2 class="sezione">Scegli una carta da aggiungere al mazzo</h2>
        <div class="offerta">${f.carte.map((id) => htmlFaccia(carta(id), { azione: "prendi", id })).join("")}</div>
        <p class="centro"><button data-azione="salta">Salta: non prendo niente</button></p>`,
      );
    case "squadra-piena": {
      const nuova = creatura(f.nuova);
      const membri = run.squadra
        .map(
          (m, i) => `<article class="scheda-membro" style="--tipo:${COLORE[creatura(m.creatura).tipo]}">
            ${htmlMembro(run, m)}
            <p class="carte-membro">${creatura(m.creatura).carte.map((c) => carta(c).nome).join(" · ")}</p>
            <button data-azione="libera" data-i="${i}">Libera ${creatura(m.creatura).nome}</button>
          </article>`,
        )
        .join("");
      return pagina(
        run,
        `${htmlMessaggi(f.messaggi)}
        <p class="evento">Hai catturato <b>${nuova.nome}</b>, ma la squadra è al completo.</p>
        <article class="scheda-membro nuova" style="--tipo:${COLORE[nuova.tipo]}">
          ${htmlMembro(run, { creatura: nuova.id, pv: Math.ceil(nuova.pv / 2), pvMax: nuova.pv, esperienza: 0 })}
          <p class="carte-membro">${nuova.carte.map((c) => carta(c).nome).join(" · ")}</p>
        </article>
        <h2 class="sezione">Chi liberi per farle posto? Con lei se ne vanno anche le sue carte.</h2>
        <div class="membri">${membri}</div>
        <p class="centro"><button data-azione="lascia">Lascia andare ${nuova.nome}</button></p>`,
      );
    }
    case "riposo": {
      const frazione = curaRiposo(run);
      const righe = run.squadra
        .map((m) => {
          const dopo = Math.min(m.pvMax, m.pv + Math.ceil(m.pvMax * frazione));
          return `<li>${creatura(m.creatura).nome}: ${m.pv} → <b>${dopo}</b> PV${m.pv === 0 ? " (si rialza)" : ""}</li>`;
        })
        .join("");
      return pagina(
        run,
        `<div class="riposo">
          <div class="fuoco" aria-hidden="true">☾</div>
          <h2>Un posto tranquillo</h2>
          <p>La squadra recupera il ${Math.round(frazione * 100)}% dei PV, e chi era fuori combattimento si rialza.</p>
          <ul>${righe}</ul>
          <button class="primario" data-azione="riposa">Riposa</button>
        </div>`,
      );
    }
    case "evento": {
      const e = evento(f.evento);
      const scelte =
        f.esito === null
          ? `<div class="opzioni">${e.opzioni
              .map((o, i) => {
                const possibile = opzionePossibile(run, i);
                const prezzo = o.costo ? ` <span class="prezzo">${o.costo} ◍</span>` : "";
                return `<button data-azione="opzione" data-i="${i}" ${possibile ? "" : "disabled"}
                  ${possibile ? "" : `title="Ti servono ${o.costo} monete"`}>${o.testo}${prezzo}</button>`;
              })
              .join("")}</div>`
          : `<p class="esito-evento">${f.esito}</p>
             <button class="primario" data-azione="lascia-evento">Prosegui</button>`;
      return pagina(
        run,
        `<div class="scena">
          <div class="icona-scena" aria-hidden="true">?</div>
          <h2>${e.titolo}</h2>
          <p>${e.testo}</p>
          ${scelte}
        </div>`,
      );
    }
    case "mercante": {
      const carte = f.carte
        .map((o, i) => {
          const c = carta(o.id);
          if (o.venduta) return `<div class="banco venduto"><span>Venduta</span></div>`;
          return `<div class="banco">
            ${htmlFaccia(c, { azione: "compra-carta", i, spenta: o.prezzo > run.monete })}
            <span class="prezzo ${o.prezzo > run.monete ? "caro" : ""}">${o.prezzo} ◍</span>
          </div>`;
        })
        .join("");
      const ninnoli = f.ninnoli
        .map((o, i) => {
          if (o.venduta) return `<div class="banco venduto"><span>Venduto</span></div>`;
          return `<div class="banco">
            ${htmlNinnolo(o.id, { azione: "compra-ninnolo", i, spento: o.prezzo > run.monete })}
            <span class="prezzo ${o.prezzo > run.monete ? "caro" : ""}">${o.prezzo} ◍</span>
          </div>`;
        })
        .join("");
      const contate = new Map<string, number>();
      for (const id of run.mazzo) contate.set(id, (contate.get(id) ?? 0) + 1);
      const costoDimentica = prezzo(run, PREZZI.dimentica);
      const puoDimenticare = f.dimentica && run.monete >= costoDimentica && run.mazzo.length > 5;
      const dimentica = f.dimentica
        ? `<details class="servizio">
            <summary>Dimentica una carta del mazzo · ${costoDimentica} ◍</summary>
            ${puoDimenticare ? "" : `<p class="nota-servizio">Ti servono ${costoDimentica} monete (e più di 5 carte nel mazzo).</p>`}
            <div class="elenco-dimentica">${[...contate]
              .sort((a, b) => carta(a[0]).nome.localeCompare(carta(b[0]).nome, "it"))
              .map(
                ([id, n]) =>
                  `<button data-azione="dimentica" data-id="${id}" ${puoDimenticare ? "" : "disabled"}
                    style="--tipo:${COLORE[carta(id).elemento]}">${n > 1 ? `${n}× ` : ""}${carta(id).nome}</button>`,
              )
              .join("")}</div>
          </details>`
        : `<p class="nota-servizio">Hai già usato il servizio di questo mercante.</p>`;
      return pagina(
        run,
        `<div class="mercante">
          <h2>Il mercante</h2>
          <p>«Tutto si paga in monete, niente si restituisce.» Hai <b>${run.monete} ◍</b>.</p>
          <h3 class="sezione">Carte</h3>
          <div class="offerta">${carte}</div>
          <h3 class="sezione">Ninnoli</h3>
          <div class="ninnoli-in-vendita">${ninnoli || '<p class="nota-servizio">Niente da offrirti: li hai già tutti.</p>'}</div>
          ${dimentica}
          <p class="centro"><button class="primario" data-azione="esci-mercante">Riparti</button></p>
        </div>`,
      );
    }
    case "fine-atto":
      return pagina(
        run,
        `${htmlMessaggi(f.messaggi)}
        <div class="fine-atto">
          <h2>${ATTI[run.atto].nome}: superata!</h2>
          <p>Prima di salire verso <b>${ATTI[run.atto + 1].nome.toLowerCase()}</b>, scegli un ninnolo raro.</p>
          <div class="ninnoli-in-vendita">${f.ninnoli.map((id) => htmlNinnolo(id, { azione: "ninnolo-boss", id })).join("")}</div>
          <p class="centro"><button data-azione="prossimo-atto">Parti senza prenderne nessuno</button></p>
        </div>`,
      );
    case "fine": {
      const vinta = f.esito === "vinta";
      return pagina(
        run,
        `<div class="fine-run ${vinta ? "vinta" : "persa"}">
          <h2>${vinta ? "Sei arrivato in vetta!" : "La run finisce qui"}</h2>
          <p>${vinta ? "Tutti e tre i custodi sono stati sconfitti." : `Ti sei fermato ${ATTI[run.atto].luogo}, al piano ${pianoAttuale(run) + 1} di ${PIANO_BOSS + 1}.`}</p>
          <dl>
            <div><dt>Scontri vinti</dt><dd>${run.statistiche.vittorie}</dd></div>
            <div><dt>Catture</dt><dd>${run.statistiche.catture}</dd></div>
            <div><dt>Evoluzioni</dt><dd>${run.statistiche.evoluzioni}</dd></div>
            <div><dt>Ninnoli</dt><dd>${run.ninnoli.length}</dd></div>
            <div><dt>Carte nel mazzo</dt><dd>${run.mazzo.length}</dd></div>
          </dl>
          ${run.sfida ? htmlPunteggio(run, profilo) : ""}
          ${htmlFrammenti(run, profilo)}
          <button class="primario" data-azione="nuova-partita">Nuova partita</button>
        </div>`,
      );
    }
  }
}

// ─────────────────────────── sfida del giorno ───────────────────────────

const ESITI = { vinta: "In vetta", persa: "Fermato", abbandonata: "Abbandonata", "in-corso": "Non conclusa" } as const;

/** Il riquadro della sfida nella schermata iniziale: da giocare, in corso o fatta, più la serie. */
function htmlSfida(profilo: Profilo, salvata: StatoRun | null): string {
  const data = oggi();
  const e = profilo.sfide[data];
  const c = creatura(e?.iniziale ?? inizialeDelGiorno(data));
  const serie = serieSfide(profilo, data);
  const inCorso = e?.esito === "in-corso" && salvata?.sfida === data;

  let corpo: string;
  if (!e) {
    corpo = `<p>Oggi si parte con <b>${c.nome}</b>. La stessa run per tutti, senza i bonus dell'albero: un solo tentativo.</p>
      <button class="primario" data-azione="sfida">Gioca la sfida</button>`;
  } else if (inCorso) {
    corpo = `<p>Sfida in corso: riprendila con «Continua» qui sopra.</p>`;
  } else {
    corpo = `<p><b>${ESITI[e.esito]}</b>${e.esito === "persa" ? ` ${ATTI[e.atto - 1].luogo}, piano ${e.piano}` : ""} · <b>${e.punti}</b> punti</p>
      <p class="sotto">La prossima sfida arriva domani.</p>
      <button data-azione="condividi" data-id="${data}">Condividi il risultato</button>`;
  }

  // Gli ultimi sette giorni, dal più vecchio a oggi: un colpo d'occhio sulla serie.
  const giorni: string[] = [data];
  for (let i = 0; i < 6; i++) giorni.unshift(giornoPrima(giorni[0]));
  const settimana = giorni
    .map((g) => {
      const x = profilo.sfide[g];
      const classe = !x ? "vuoto" : x.esito === "vinta" ? "vinta" : x.esito === "persa" ? "persa" : "saltata";
      return `<li class="${classe}" title="${dataLeggibile(g)}${x ? `: ${ESITI[x.esito]}, ${x.punti} punti` : ": non giocata"}">
        <span>${Number(g.slice(8))}</span><b>${x && x.esito !== "in-corso" ? x.punti : "–"}</b></li>`;
    })
    .join("");

  return `<section class="sfida" style="--tipo:${COLORE[c.tipo]}">
    <div class="ritratto">${ritratto(c)}</div>
    <div class="testo-sfida">
      <h2>Sfida del giorno <small>${dataLeggibile(data)}</small></h2>
      ${corpo}
    </div>
    <div class="storico">
      <ol aria-label="Ultimi sette giorni">${settimana}</ol>
      <p class="sotto">${serie > 0 ? `🔥 ${serie} ${serie === 1 ? "giorno" : "giorni di fila"} · ` : ""}record ${recordSfide(profilo)} punti</p>
    </div>
  </section>`;
}

/** Il punteggio della sfida a fine run, voce per voce, col tasto per condividerlo. */
function htmlPunteggio(run: StatoRun, profilo: Profilo): string {
  const voci = vociPunteggio(run);
  const totale = voci.reduce((t, v) => t + v.valore, 0);
  const serie = serieSfide(profilo, run.sfida!);
  return `<div class="conto-frammenti punteggio">
    <h3>Sfida del ${dataLeggibile(run.sfida!)}: ${totale} punti</h3>
    <ul>${voci.map((v) => `<li><span>${v.testo}</span><b>+${v.valore}</b></li>`).join("")}</ul>
    <p>${serie > 1 ? `🔥 ${serie} giorni di fila. ` : ""}<button data-azione="condividi" data-id="${run.sfida}">Condividi il risultato</button></p>
  </div>`;
}

/** Il conto dei frammenti guadagnati nella run, voce per voce, e il totale da spendere. */
function htmlFrammenti(run: StatoRun, profilo: Profilo): string {
  const voci = frammentiDellaRun(run);
  const totale = voci.reduce((t, v) => t + v.valore, 0);
  return `<div class="conto-frammenti">
    <h3>+${totale} frammenti ✦</h3>
    <ul>${voci.map((v) => `<li><span>${v.testo}</span><b>+${v.valore}</b></li>`).join("")}</ul>
    <p>Ne hai <b>${profilo.frammenti}</b> da spendere nell'albero dei bonus e negli sblocchi.</p>
  </div>`;
}

/** Dove sei: «La valle · piano 3 di 8». */
function dove(run: StatoRun): string {
  const piano = pianoAttuale(run);
  return `${run.sfida ? "Sfida del giorno · " : ""}Atto ${run.atto + 1}, ${ATTI[run.atto].nome.toLowerCase()} · ${piano < 0 ? "all'inizio" : `piano ${piano + 1} di ${PIANO_BOSS + 1}`}`;
}

function htmlMessaggi(messaggi: string[]): string {
  return messaggi.length ? `<ul class="messaggi">${messaggi.map((m) => `<li>${m}</li>`).join("")}</ul>` : "";
}

/** Un ninnolo come scheda: in vendita, in premio, o solo da guardare (senza `azione`). */
function htmlNinnolo(id: string, o: { azione?: string; i?: number; id?: string; spento?: boolean } = {}): string {
  const n = ninnolo(id);
  const attributi = o.azione
    ? `data-azione="${o.azione}" ${o.i !== undefined ? `data-i="${o.i}"` : ""} ${o.id ? `data-id="${o.id}"` : ""} ${o.spento ? "disabled" : ""}`
    : "disabled";
  return `<button class="ninnolo rarita-${n.rarita}" ${attributi}>
    <span class="simbolo" aria-hidden="true">${n.simbolo}</span>
    <span class="nome">${n.nome}</span>
    <span class="testo">${n.testo}</span>
  </button>`;
}

/** Il pulsante dell'audio: sta in ogni schermata dove si passa tempo (inizio, testata, scontro). */
function htmlAudio(): string {
  const muto = eMuto();
  return `<button class="audio" data-azione="audio" aria-pressed="${muto}" title="${muto ? "Accendi i suoni" : "Togli i suoni"}" aria-label="${muto ? "Accendi i suoni" : "Togli i suoni"}">${muto ? "🔇" : "🔊"}</button>`;
}

/** Le schermate fra uno scontro e l'altro: la squadra e il mazzo in alto, il contenuto sotto. */
function pagina(run: StatoRun, contenuto: string): string {
  return `<div class="pagina">${htmlTestata(run)}${contenuto}</div>`;
}

function htmlTestata(run: StatoRun): string {
  const conteggio = new Map<string, number>();
  for (const id of run.mazzo) conteggio.set(id, (conteggio.get(id) ?? 0) + 1);
  const elenco = [...conteggio]
    .sort((a, b) => carta(a[0]).nome.localeCompare(carta(b[0]).nome, "it"))
    .map(([id, n]) => {
      const c = carta(id);
      return `<li style="--tipo:${COLORE[c.elemento]}"><span class="costo-mini">${c.costo}</span> <b>${n}× ${c.nome}</b> — ${descrivi(c)}</li>`;
    })
    .join("");
  const ninnoli = run.ninnoli
    .map((id) => {
      const n = ninnolo(id);
      return `<li class="rarita-${n.rarita}" title="${n.nome}: ${n.testo}"><span aria-hidden="true">${n.simbolo}</span> ${n.nome}</li>`;
    })
    .join("");
  return `<header class="testata">
    <div class="squadra">${run.squadra.map((m) => htmlMembro(run, m)).join("")}</div>
    <div class="info-run">
      <span>${dove(run)}</span>
      <span class="monete" title="Monete">${run.monete} ◍</span>
      ${htmlAudio()}
      <details class="mazzo"><summary>Mazzo: ${run.mazzo.length} carte</summary><ul>${elenco}</ul></details>
      ${ninnoli ? `<ul class="ninnoli-posseduti" aria-label="Ninnoli">${ninnoli}</ul>` : ""}
    </div>
  </header>`;
}

function htmlMembro(run: StatoRun, m: MembroSquadra): string {
  const c = creatura(m.creatura);
  const pct = Math.round((m.pv / m.pvMax) * 100);
  const mancano = mancanoAllEvoluzione(run, m);
  const crescita =
    mancano === null
      ? c.evoluzioneDi
        ? `<span class="crescita evoluta" title="Forma evoluta">★</span>`
        : ""
      : `<span class="crescita" title="Vittorie verso l'evoluzione">★ ${sogliaEvoluzione(run) - mancano}/${sogliaEvoluzione(run)}</span>`;
  return `<div class="membro ${m.pv === 0 ? "ko" : ""}" style="--tipo:${COLORE[c.tipo]}" title="${c.nome}: ${m.pv}/${m.pvMax} PV">
    <div class="ritratto">${ritratto(c)}</div>
    <div>
      <b>${c.nome}</b> ${crescita}
      <div class="barra mini"><div class="riempimento" style="width:${pct}%"></div></div>
      <small>${m.pv === 0 ? "KO" : `${m.pv}/${m.pvMax} PV`}</small>
    </div>
  </div>`;
}

// ─────────────────────────── mappa ───────────────────────────

/** Distanza verticale fra un piano e l'altro, in pixel. */
const PASSO = 92;

function htmlMappa(run: StatoRun): string {
  const aperti = new Set(raggiungibili(run));
  const fatti = new Set(run.percorso);
  const ultimo = run.percorso.at(-1);
  const altezza = (PIANO_BOSS + 1) * PASSO;
  const y = (piano: number) => (PIANO_BOSS - piano) * PASSO + PASSO / 2;

  // Un tratto è «percorso» se l'hai fatto davvero (due nodi consecutivi del percorso).
  const tratti = new Set(run.percorso.slice(1).map((id, i) => `${run.percorso[i]}>${id}`));
  const linee = run.mappa.nodi
    .flatMap((a) =>
      a.verso.map((v) => {
        const b = nodo(run.mappa, v);
        const classe = tratti.has(`${a.id}>${b.id}`) ? "fatta" : a.id === ultimo && aperti.has(b.id) ? "aperta" : "";
        return `<line class="${classe}" x1="${a.x * 100}%" y1="${y(a.piano)}" x2="${b.x * 100}%" y2="${y(b.piano)}"/>`;
      }),
    )
    .join("");

  const nodi = run.mappa.nodi
    .map((n) => {
      const stato = aperti.has(n.id) ? "raggiungibile" : n.id === ultimo ? "corrente" : fatti.has(n.id) ? "visitato" : "";
      const cr = n.creatura ? creatura(n.creatura) : null;
      // Nodi senza creatura: un simbolo e una parola.
      const simboli = { riposo: ["☾", "Riposo"], evento: ["?", "Evento"], mercante: ["◍", "Mercante"] } as const;
      const nome = cr ? (n.tipo === "boss" ? `Boss · ${cr.nome}` : n.tipo === "elite" ? `Élite · ${cr.nome}` : cr.nome) : "";
      const dentro =
        cr === null
          ? `<span class="icona-nodo">${simboli[n.tipo as keyof typeof simboli][0]}</span><span class="etichetta">${simboli[n.tipo as keyof typeof simboli][1]}</span>`
          : `<span class="ritratto">${ritratto(cr)}</span><span class="etichetta">${nome}</span>`;
      return `<button class="nodo tipo-${n.tipo} ${stato}" style="left:${n.x * 100}%;top:${y(n.piano)}px;--tipo:${cr ? COLORE[cr.tipo] : "var(--testo-2)"}"
          data-azione="entra" data-id="${n.id}" ${aperti.has(n.id) ? "" : "disabled"}
          aria-label="${cr ? nome : simboli[n.tipo as keyof typeof simboli][1]}, piano ${n.piano + 1}">${dentro}</button>`;
    })
    .join("");

  return pagina(
    run,
    `<p class="suggerimento">${run.percorso.length === 0 ? `<b>${ATTI[run.atto].nome}</b>. Scegli da dove cominciare.` : "Scegli la prossima tappa."}</p>
    <div class="mappa" style="height:${altezza}px">
      <svg class="linee" width="100%" height="${altezza}" aria-hidden="true">${linee}</svg>
      ${nodi}
    </div>`,
  );
}

// ─────────────────────────── scontro ───────────────────────────

function htmlScontro(run: StatoRun, s: StatoScontro, p: StatoScontro | null, avviso: string | null): string {
  const attivo = inCampo(s);
  const primaAttivo = p ? p.squadra[s.attivo] : null;
  const elite = run.fase.tipo === "scontro" && nodo(run.mappa, run.fase.nodo).tipo === "elite";
  const tuo = htmlCombattente(s, attivo, "giocatore", primaAttivo !== null && attivo.pv < primaAttivo.pv, false);
  const suo = htmlCombattente(s, s.nemico, "nemico", p !== null && s.nemico.pv < p.nemico.pv, elite);

  const energia = Array.from({ length: ENERGIA_PER_TURNO }, (_, i) => `<i class="${i < s.energia ? "piena" : ""}"></i>`).join("");
  const mano = s.mano.map((id, i) => htmlCartaInMano(s, id, i)).join("");
  const registro = s.registro
    .slice(-7)
    .map((r) => `<li>${r}</li>`)
    .join("");

  return `<div class="scontro">
    ${suo}
    ${tuo}
    <ol class="registro" aria-live="polite">${registro}</ol>
    <div class="comandi">
      <div class="energia" title="Energia: ${s.energia} su ${ENERGIA_PER_TURNO}"><span>${s.energia}</span>${energia}</div>
      <div class="pile">Atto ${run.atto + 1} · Piano ${pianoAttuale(run) + 1} · Turno ${s.turno} · Mazzo ${s.mazzo.length} · Scarti ${s.scarti.length}</div>
      ${htmlAudio()}
      <button class="primario" data-azione="fine-turno">Fine turno <kbd>E</kbd></button>
    </div>
    <div class="mano">${mano || '<p class="vuota">Nessuna carta in mano.</p>'}</div>
    ${avviso ? `<div class="avviso" role="alert">${avviso}</div>` : ""}
    ${s.esito !== "in-corso" ? htmlFineScontro(s) : ""}
  </div>`;
}

function htmlCombattente(
  s: StatoScontro,
  c: Combattente,
  lato: "giocatore" | "nemico",
  colpito: boolean,
  elite: boolean,
): string {
  const cr = creatura(c.creatura);
  const percentuale = Math.round((c.pv / c.pvMax) * 100);
  const blocco = c.blocco > 0 ? `<span class="scudo" title="Blocco">🛡 ${c.blocco}</span>` : "";

  let extra = "";
  if (lato === "nemico" && s.esito === "in-corso") {
    const int = intenzioneNemico(s);
    const pezzi = [
      int.danno !== null ? `<span class="att">⚔ ${int.danno}</span>` : "",
      int.blocco !== null ? `<span class="dif">🛡 ${int.blocco}</span>` : "",
      int.forza !== null ? `<span class="pot" title="Si rinforza: i colpi successivi fanno più danni">↑ ${int.forza} forza</span>` : "",
    ].join(" ");
    extra = `<p class="intenzione">Prossima mossa: <b>${int.mossa.nome}</b> ${pezzi}</p>`;
    if (catturabile(s)) extra += `<p class="catturabile">Catturabile!</p>`;
  }
  if (lato === "giocatore" && s.squadra.length > 1) {
    // La panchina: le altre creature della squadra, in attesa del loro turno.
    extra = `<div class="panchina">${s.squadra
      .filter((_, i) => i !== s.attivo)
      .map((m) => {
        const x = creatura(m.creatura);
        return `<span class="riserva ${m.pv === 0 ? "ko" : ""}" title="${x.nome}: ${m.pv}/${m.pvMax} PV">
          <span class="ritratto">${ritratto(x)}</span>${m.pv === 0 ? "KO" : m.pv}</span>`;
      })
      .join("")}</div>`;
  }

  const etichetta =
    lato === "nemico" ? `<span class="selvatica">${cr.ruolo === "boss" ? "boss" : elite ? "élite" : "selvatica"}</span>` : "";
  // Sulla barra della selvatica, una tacca: è la soglia della cattura (il boss non ce l'ha).
  const tacca =
    lato === "nemico" && cr.ruolo !== "boss" ? `<i class="soglia" style="left:${sogliaCattura(s) * 100}%"></i>` : "";
  const forza =
    lato === "nemico" && s.nemico.forza > 0
      ? `<span class="forza" title="Danni in più su ogni colpo">+${s.nemico.forza} forza</span>`
      : "";

  return `<section class="lato ${lato} ${colpito ? "colpito" : ""} ${cr.ruolo === "boss" ? "boss" : ""} ${elite ? "elite" : ""}" style="--tipo:${COLORE[cr.tipo]}">
    <div class="ritratto">${ritratto(cr)}</div>
    <div class="info">
      <h2>${cr.nome} <span class="chip">${cr.tipo}</span> ${etichetta} ${forza}</h2>
      <div class="barra" role="meter" aria-valuemin="0" aria-valuemax="${c.pvMax}" aria-valuenow="${c.pv}" aria-label="PV">
        <div class="riempimento" style="width:${percentuale}%"></div>${tacca}
        <span>${c.pv} / ${c.pvMax} PV</span>
      </div>
      ${blocco}
      ${extra}
    </div>
  </section>`;
}

function htmlCartaInMano(s: StatoScontro, id: string, i: number): string {
  const c = carta(id);
  const verifica = puoGiocare(s, i);
  const previsto = dannoPrevisto(s, c);
  const base = c.effetti.reduce((t, e) => (e.tipo === "danno" ? t + e.valore : t), 0);
  // Se il tipo cambia il danno, la carta lo dice: il giocatore non deve fare i conti a mente.
  const nota =
    previsto !== null && previsto !== base
      ? `<span class="nota ${previsto > base ? "su" : "giu"}">Ora: ${previsto} danni</span>`
      : "";
  return htmlFaccia(c, {
    azione: "gioca",
    i,
    spenta: !verifica.ok,
    titolo: verifica.ok ? null : verifica.motivo,
    nota,
    tasto: i < 9 ? i + 1 : null,
  });
}

/** La faccia di una carta. Si usa in mano (giocabile) e fra le ricompense (da scegliere). */
function htmlFaccia(
  c: Carta,
  o: { azione: string; i?: number; id?: string; spenta?: boolean; titolo?: string | null; nota?: string; tasto?: number | null },
): string {
  return `<button class="carta ${o.spenta ? "spenta" : ""}" style="--tipo:${COLORE[c.elemento]}"
      data-azione="${o.azione}" ${o.i !== undefined ? `data-i="${o.i}"` : ""} ${o.id ? `data-id="${o.id}"` : ""}
      ${o.titolo ? `title="${o.titolo}"` : ""}>
    <span class="costo">${c.costo}</span>
    <span class="nome">${c.nome}</span>
    <span class="elemento">${c.elemento}</span>
    <span class="testo">${descrivi(c)}</span>
    ${o.nota ?? ""}
    ${o.tasto ? `<kbd class="tasto">${o.tasto}</kbd>` : ""}
  </button>`;
}

function htmlFineScontro(s: StatoScontro): string {
  const suo = creatura(s.nemico.creatura).nome;
  const testi = {
    vittoria: ["Vittoria", `${suo} è fuori combattimento.`],
    catturata: ["Catturata!", `${suo} vuole unirsi alla tua squadra.`],
    sconfitta: ["Sconfitta", "Nessuna creatura della squadra può più combattere."],
  } as const;
  const [titolo, testo] = testi[s.esito as keyof typeof testi];
  return `<div class="velo">
    <div class="finestra ${s.esito}">
      <h2>${titolo}</h2>
      <p>${testo}</p>
      <div class="bottoni"><button class="primario" data-azione="continua">Continua <kbd>Invio</kbd></button></div>
    </div>
  </div>`;
}
